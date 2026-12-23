// One app on a user data folder. An app that starts takes Electron's
// single-instance lock once Electron is ready. The lock stands in the user data
// folder, so two apps on two folders know nothing of each other, unless one
// folder is a copy made while an app ran on the other: the copy holds that
// app's lock, and a start on it reaches that app while it runs. An app that is
// not given the lock exits. Where a running app has it, Electron hands that one
// the open, and it brings its window forward. Electron answers the same where
// it could make no lock, as in a folder nothing can be written into, and then
// the app says so before it exits. The lock, the window and the app's quit are passed in, and the
// module imports nothing of Electron, so the cases run without the app.
import { readlinkSync } from "node:fs";
import { createConnection } from "node:net";
import { join } from "node:path";
import { comeForward, type ForwardWindow } from "./forward";

/** What an app that opens hands the running one, as the additional data of Electron's lock. A running app of another build reads it too. */
export interface Open {
  /** Whether the app that opened was started in the background, by a test or an agent (./background). */
  background: boolean;
}

/** The part of Electron's `app` that takes the lock, lets it go and says that another app asked for it. */
export interface InstanceLock {
  /** Takes the lock, or answers false where it was not given. Where a running app has it, Electron hands `open` to that one, and kills it where its main process answers nothing, and gives the lock here. It waits 20 s for that answer, and begins that wait anew when a helper process of this app ends, as the one for the network does after 15 s, since the call holds this app's main thread. So a frozen app was replaced after 35 s (probed 2026-12-24 on Electron 45.3.3). */
  requestSingleInstanceLock(open: Open): boolean;
  releaseSingleInstanceLock(): void;
  /** Hears each app that was refused the lock this one has. Electron gives what that app handed over as the fourth argument. */
  on(event: "second-instance", heard: (event: unknown, argv: string[], folder: string, open: unknown) => void): unknown;
}

/** What the running app does with an open. */
export interface RunningApp {
  /** Whether this app was started in the background. */
  background: boolean;
  /** The window, shown or not, or null where none is left. */
  window(): ForwardWindow | null;
  makeWindow(): ForwardWindow;
  /** Makes the app the active one. */
  activate(): void;
}

/** The app's hold on its user data folder, from its start to its quit. */
export interface SingleInstance {
  /** Asks for the lock, once Electron is ready (./main says why). Where it answers false the app exits and sets nothing up. */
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
 * made anew where none is left. Nothing is shown for an open made in the
 * background, nor in an app started there.
 *
 * The lock is let go as the quit begins and not at the process's end, so an
 * app opened while this one ends is not refused and starts whole. An open
 * heard once the quit has begun makes no window in an app that is going. A
 * restart into an update that failed leaves the app running, so it asks for the
 * lock again, unless the app has begun to quit since. "Quit
 * Owlery Completely…" stops the daemon first and begins the quit after it
 * (./daemon-control), so until the daemon has stopped the app has the lock and
 * a start is refused.
 */
export function singleInstance(lock: InstanceLock, app: RunningApp): SingleInstance {
  let quit = false;
  let updating = false;
  const quitting = (): boolean => quit || updating;
  const take = (): boolean => lock.requestSingleInstanceLock({ background: app.background });
  lock.on("second-instance", (_event, _argv, _folder, open) => {
    if (app.background || inBackground(open) || quitting()) return;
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
 * alike, so the start asks whether an app answers at the lock's socket, which
 * the link `SingletonSocket` in the folder leads to. A running app listens
 * there while it has the lock. `SingletonLock` is not read: a start that meets
 * another at the same moment can take it away from the one that got the lock,
 * and a killed app leaves it, as it leaves its socket's file, at which nobody
 * answers. The connection carries nothing, and the running app drops it and
 * shows nothing for it.
 *
 * An app that has just started may not listen yet, so the start asks again
 * until `waitMs` has passed. A connection takes no limit of its own, since
 * macOS opens or refuses one to such a socket at once, also where the listener
 * stands still with its queue full (probed 2026-12-24). Where no app answered,
 * a person who opened Owlery is told in a dialog. A start in the background
 * shows none. The text says what to check and names no cause, since a folder
 * that takes no file and an app that ended just then can leave the same.
 */
export async function refusedSays(userData: string, pid: number, background: boolean, waitMs = 1000): Promise<{ line: string; dialog: string | null }> {
  const until = Date.now() + waitMs;
  const answers = (): Promise<boolean> =>
    new Promise((resolve) => {
      try {
        // The socket's own path, since the link's can be longer than a socket's may be.
        const socket = createConnection(readlinkSync(join(userData, "SingletonSocket")));
        const done = (answered: boolean): void => {
          socket.destroy();
          resolve(answered);
        };
        socket.on("connect", () => done(true));
        socket.on("error", () => done(false));
      } catch {
        // No link stands there.
        resolve(false);
      }
    });
  let answered = await answers();
  while (!answered && Date.now() < until) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    answered = await answers();
  }
  if (answered) {
    return {
      line: `Owlery opens once on a user data folder, and a running one has the lock on ${userData}, so process ${pid} opens no window of its own. A start with its own window passes --user-data-dir with another folder. A copy made of a folder while Owlery ran on it holds the lock of that Owlery, the address of its background process and the list of what that process runs: remove SingletonLock, SingletonCookie, SingletonSocket and the folder run from the copy first.`,
      dialog: null,
    };
  }
  const line = `Owlery could not take its lock on the folder ${userData}, and found no running Owlery of yours that has it. Check that you can write into the folder and that its disk has space left, then open Owlery again.`;
  return { line, dialog: background ? null : line };
}
