// One app on a user data folder. An app that starts takes Electron's
// single-instance lock, which stands in the user data folder, so two apps
// on two folders know nothing of each other, unless one folder is a copy made
// while an app ran on the other: the copy holds that app's lock, and a start
// on it reaches that app while it runs. An app that is not given the lock exits. Where a
// running app has it, Electron hands that one the open, and it brings its
// window forward. Electron answers the same where it could make no lock, as
// in a folder nothing can be written into, and then the app says so before it
// exits. The lock, the window and the app's quit are passed in, and the
// module imports nothing of Electron, so the cases run without the app.
import { existsSync, readlinkSync } from "node:fs";
import { join } from "node:path";
import { comeForward, type ForwardWindow } from "./forward";

/** What an app that opens hands the running one, as the additional data of Electron's lock. A running app of another build reads it too. */
export interface Open {
  /** Whether the app that opened was started in the background, by a test or an agent (./background). */
  background: boolean;
}

/** The part of Electron's `app` that takes the lock, lets it go and says that another app asked for it. */
export interface InstanceLock {
  /** Takes the lock, or answers false where it was not given. Where a running app has it, Electron hands `open` to that one, and kills it where its main process answers nothing for 20 s and gives the lock here. */
  requestSingleInstanceLock(open: Open): boolean;
  releaseSingleInstanceLock(): void;
  /** Hears each app that was refused the lock this one has. Electron gives what that app handed over as the fourth argument. */
  on(event: "second-instance", heard: (event: unknown, argv: string[], folder: string, open: unknown) => void): unknown;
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
 * It listens for opens from the moment it is made. An open shows the window
 * in front, restored where it was minimized, shown where a close hid it and
 * made anew where none is left. An open that waits on the running app's start
 * shows the window that start makes. Nothing is shown for an open made in the
 * background, nor in an app started there.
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
  lock.on("second-instance", async (_event, _argv, _folder, open) => {
    if (app.background || inBackground(open)) return;
    await app.ready();
    if (quitting()) return;
    comeForward(app.window() ?? app.makeWindow(), false, () => app.activate());
  });
  return {
    take,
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

/**
 * What a start that was refused the lock says: the line it writes to its
 * standard error, and the text of the dialog it shows, or null where it shows
 * none. Electron answers a lock another app has and a lock it could not make
 * alike, so the cause is read from what its lock leaves in the folder. An app
 * that has the lock is named by `SingletonLock`, a link to `<host>-<process id>`,
 * and listens at the socket the link `SingletonSocket` leads to. Where no
 * process of this person's has that id, or nothing stands at the socket's
 * path, no running app of theirs has the lock, and a person who opened Owlery
 * is told in a dialog. A start in the background shows none. The text says
 * what to check and names no cause, since a folder that takes no file and an
 * app that ended just then can leave the same. A killed app's links are read
 * as a running one's where its socket's file still stands and its id has gone
 * to another process of this person's.
 */
export function refusedSays(userData: string, pid: number, background: boolean): { line: string; dialog: string | null } {
  const held = (): boolean => {
    try {
      const holder = Number(/-([1-9]\d*)$/.exec(readlinkSync(join(userData, "SingletonLock")))?.[1]);
      // Throws where no such process runs, where it is another user's and where the link names none.
      return holder !== pid && process.kill(holder, 0) && existsSync(join(userData, "SingletonSocket"));
    } catch {
      return false;
    }
  };
  if (held()) {
    return {
      line: `Owlery opens once on a user data folder, and a running one has the lock on ${userData}, so process ${pid} opens no window of its own. A start with its own window passes --user-data-dir with another folder. A copy made of a folder while Owlery ran on it holds the lock of that Owlery: remove SingletonLock, SingletonCookie and SingletonSocket from the copy first.`,
      dialog: null,
    };
  }
  const line = `Owlery could not take its lock on the folder ${userData}, and found no running Owlery of yours that has it. Check that you can write into the folder and that its disk has space left, then open Owlery again.`;
  return { line, dialog: background ? null : line };
}
