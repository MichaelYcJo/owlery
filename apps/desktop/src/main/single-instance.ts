// One app on a user data folder. An app that starts takes Electron's
// single-instance lock, which stands in the user data folder, so two apps
// on two folders know nothing of each other. An app that is not given the
// lock exits. Where a running app has it, Electron hands that one the open,
// and it brings its window forward. A user data folder nothing can be
// written into gives no lock either. The lock, the window and the app's quit are passed in, and
// the module imports nothing of Electron, so the cases run without the app.
import { comeForward, type ForwardWindow } from "./forward";

/** What an app that opens hands the running one, as the additional data of Electron's lock. A running app of another build reads it too. */
export interface Open {
  /** Whether the app that opened was started in the background, by a test or an agent (./background). */
  background: boolean;
}

/** The part of Electron's `app` that takes the lock and lets it go. */
export interface InstanceLock {
  /** Takes the lock, or answers false where it was not given. Where a running app has it, Electron hands `open` to that one, and kills it where its main process answers nothing for 20 s and gives the lock here. */
  requestSingleInstanceLock(open: Open): boolean;
  releaseSingleInstanceLock(): void;
}

/** What the running app does with an open. */
export interface RunningApp {
  /** Whether this app was started in the background. */
  background: boolean;
  /** Settles once the app is ready and has made its first window. */
  ready(): Promise<unknown>;
  /** The window, shown or not, or null where none is left. */
  window(): ForwardWindow | null;
  makeWindow(): ForwardWindow;
  /** Makes the app the active one. */
  activate(): void;
}

/** The app's hold on its user data folder, from its start to its quit. */
export interface SingleInstance {
  /** Asks for the lock. Where it answers false the app exits and sets nothing up. */
  take(): boolean;
  /** An app opened on this one's folder, with what it handed over. */
  opened(open: unknown): Promise<void>;
  /** The app begins to quit. */
  quits(): void;
  /** The app begins to quit into an update, which `stays` takes back. */
  quitsIntoUpdate(): void;
  /** The restart into an update failed, and the app goes on. */
  stays(): void;
  /** Whether the app is quitting. */
  quitting(): boolean;
}

/** Whether what an app handed over says that it was started in the background. A value of another shape is read as an open of a person's. */
function inBackground(open: unknown): boolean {
  return typeof open === "object" && open !== null && (open as Partial<Open>).background === true;
}

/**
 * An open shows the window in front, restored where it was minimized, shown
 * where a close hid it and made anew where none is left. An open that waits
 * on the running app's start shows the window that start makes. Nothing is
 * shown for an open made in the background, nor in an app started there.
 *
 * The lock is let go as the quit begins and not at the process's end, so an
 * app opened while this one ends is not refused and starts whole. An open
 * that arrived just before and is read after makes no window in an app that
 * is going. A restart into an update that failed leaves the app running, so
 * it asks for the lock again, unless the app has begun to quit since.
 */
export function singleInstance(lock: InstanceLock, app: RunningApp): SingleInstance {
  let quit = false;
  let updating = false;
  const quitting = (): boolean => quit || updating;
  const take = (): boolean => lock.requestSingleInstanceLock({ background: app.background });
  return {
    take,
    async opened(open) {
      if (app.background || inBackground(open)) return;
      await app.ready();
      if (quitting()) return;
      comeForward(app.window() ?? app.makeWindow(), false, () => app.activate());
    },
    quits() {
      quit = true;
      lock.releaseSingleInstanceLock();
    },
    quitsIntoUpdate() {
      updating = true;
      lock.releaseSingleInstanceLock();
    },
    stays() {
      if (!updating || quit) return;
      updating = false;
      take();
    },
    quitting,
  };
}

/** The line a start that was refused the lock writes to its standard error, for a person who started it in a terminal. */
export function refusedSays(userData: string, pid: number): string {
  return `Owlery opens once on a user data folder, and the lock on ${userData} was not given, so process ${pid} opens no window of its own. A start with its own window passes --user-data-dir with another folder.`;
}
