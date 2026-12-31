// Whether the screen of this Mac is locked, for the launcher
// (`test-in-electron.mjs`), which says so before it starts vitest where its
// run holds a file of the layer `app`. While the screen is locked, macOS opens
// no menu of the system's, so a built-app case can fail though the code is
// right, and its failure does not name the lock (issue #496). The state is
// read from what `ioreg` prints of the root of the system's registry, and
// nothing is written there or changed. A state that could not be read is said
// nowhere, and the reading holds no run back for longer than its bound. The
// cases stand in `test/screen-lock.test.ts` and read the text `ioreg` prints
// for each state, since none of them locks the screen of a person at the Mac.
import { execFile } from "node:child_process";

/** The line the launcher prints. */
export const LOCKED_SAYS =
  "This Mac's screen is locked, so a case of the built app that needs macOS itself to open something, such as a menu, can fail for that alone (issue #496). The run goes on. Where a built-app file fails, unlock the screen and run that file again.";

/** How long the reading may take. It took under 0.1 s on the owner's Mac on 2026-12-31. */
export const READ_MS = 2_000;

/** What `ioreg` is asked: the properties of the registry's root alone, each on one line. */
const ROOT = ["-r", "-n", "Root", "-d", "1", "-w", "0"];

/** More than the root's properties take, which was 90 KB on the owner's Mac on 2026-12-31. */
const READ_BYTES = 16 * 1024 * 1024;

/**
 * Whether the text `ioreg` printed of the registry's root says that the screen
 * in use is locked. `IOConsoleLocked` is `Yes` at the login window too, as the
 * system goes to sleep, and where a person who is off the console locked
 * theirs. So the session that stands on the console with its login done has to
 * say itself that its screen is locked. That alone is not enough either: the
 * kernel leaves `IOConsoleLocked` at `No` until the time of the lock has come.
 */
export function lockedIn(/** @type {string} */ printed) {
  if (!/^[\s|]*"IOConsoleLocked" = Yes\s*$/mu.test(printed)) return false;
  const sessions = /^[\s|]*"IOConsoleUsers" = \((.*)\)\s*$/mu.exec(printed)?.[1] ?? "";
  return sessions.split("},{").some((session) => session.includes('"kCGSSessionOnConsoleKey"=Yes') && session.includes('"kCGSessionLoginDoneKey"=Yes') && session.includes('"CGSSessionScreenIsLocked"=Yes'));
}

/**
 * Whether the screen is locked now, read by `program`, the `ioreg` that
 * `env.PATH` holds where none is given. It is false on a system other than macOS,
 * where nothing is started, and where the program is missing, fails or has not
 * answered within `ms`, which ends it. It never rejects.
 *
 * @param {{ platform?: string, env?: NodeJS.ProcessEnv, program?: string, ms?: number }} [on]
 * @returns {Promise<boolean>}
 */
export function screenLocked({ platform = process.platform, env = process.env, program = "ioreg", ms = READ_MS } = {}) {
  if (platform !== "darwin") return Promise.resolve(false);
  return new Promise((give) => {
    /** @type {NodeJS.Timeout | undefined} */
    let bound;
    try {
      const child = execFile(program, ROOT, { encoding: "utf8", maxBuffer: READ_BYTES, env }, (error, printed) => {
        clearTimeout(bound);
        give(error === null && lockedIn(printed));
      });
      // The bound ends the wait itself, since a program that does not end at a kill gives no answer either.
      bound = setTimeout(() => {
        child.kill("SIGKILL");
        give(false);
      }, ms);
    } catch {
      // A start a sandbox refuses throws here in place of an answer.
      give(false);
    }
  });
}
