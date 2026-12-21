// The folder of one run of the launcher `test-in-electron.mjs`. It holds the
// run's git configuration, its template folder, the stand-ins' wrapper, the
// run's app folder (`test/run-app.ts`) and, on macOS, the links to git. Where
// the launcher was handed the person's shared temporary folder, the folder
// stands under `/tmp` and also holds the folder `tmp` the launcher hands
// vitest as `TMPDIR`, so a process a case left names the run's folder in its
// arguments. Where the launcher was handed any other folder, such as a gate
// run's, a heavy command's or a role session's scratch folder, the folder
// stands inside it and vitest keeps that `TMPDIR`, so a leftover is named by
// the folder the launcher was handed. The launcher removes the folder once
// vitest has ended, or at an interrupt, a `SIGTERM` or a `SIGHUP` before
// vitest starts (docs/testing.md, "The runs of a work item").
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmdirSync, rmSync } from "node:fs";
import { join } from "node:path";

/** The folder a run's folder is made in where the launcher was handed the person's shared temporary folder, as a gate run's is (`src/daemon/gate-folder.ts`). Its real path is shorter than the shared folder's on macOS, so a socket's path a case makes under the run's folder stays within the system's limit wherever it did before. */
export const SHARED_PARENT = "/tmp";

/** How the name of each run's folder begins: the characters the system picks follow it. */
export const SUITE_FOLDER_PREFIX = "owlery-suite-";

/** The real path of `path`, or null where nothing stands there. */
function realPath(/** @type {string} */ path) {
  try {
    return realpathSync(path);
  } catch {
    return null;
  }
}

/**
 * Runs `command` with `args` and gives what it printed, throwing where it
 * exits with a code other than 0 or cannot start.
 *
 * @param {string} command
 * @param {string[]} args
 * @returns {string}
 */
function printed(command, args) {
  return execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
}

/**
 * The folder `getconf DARWIN_USER_TEMP_DIR` prints, the person's own
 * temporary folder on macOS, run through `run`, or null where it exits with
 * a code other than 0 or prints nothing.
 *
 * @param {(command: string, args: string[]) => string} [run]
 * @returns {string | null}
 */
export function darwinUserTemp(run = printed) {
  let answer;
  try {
    answer = run("getconf", ["DARWIN_USER_TEMP_DIR"]).trim();
  } catch {
    return null;
  }
  return answer === "" ? null : answer;
}

/**
 * Whether `handed`, the `TMPDIR` the launcher was handed, names the person's
 * shared temporary folder: where it is unset or empty, where its real path is
 * the real path of `/tmp`, or, on the platform `darwin`, the real path of the
 * folder `userTemp` names, which it asks only there. Any other folder, a
 * folder that does not stand among them, is handed, and so is every folder
 * but `/tmp` where `userTemp` names none.
 *
 * @param {string | undefined} handed
 * @param {string} platform
 * @param {() => string | null} userTemp
 * @returns {boolean}
 */
export function sharedTemporary(handed, platform, userTemp) {
  if (handed === undefined || handed === "") return true;
  const real = realPath(handed);
  if (real === null) return false;
  if (real === realPath(SHARED_PARENT)) return true;
  if (platform !== "darwin") return false;
  const user = userTemp();
  return user !== null && real === realPath(user);
}

/**
 * @typedef {object} SuiteFolder
 * @property {string} folder The folder's real path.
 * @property {Record<string, string>} variables What vitest's environment takes from the folder: `TMPDIR`, naming the folder's empty folder `tmp` by its real path, where the folder stands under `/tmp`, and nothing where it stands in the folder the launcher was handed.
 * @property {() => void} remove Removes the folder with all it holds, and writes one line naming the folder to the error output where that fails. It never throws.
 */

/**
 * Makes the folder of one run of the launcher: under `parent`, `SHARED_PARENT`
 * where none is named, holding an empty folder `tmp`, where `shared` says the
 * launcher was handed the person's shared temporary folder, and in `handed`,
 * holding no `tmp`, where it does not. The folder is named `SUITE_FOLDER_PREFIX`
 * followed by the characters the system picks, readable by the person alone,
 * and so is its `tmp`. Each run has its own, so two runs at once never share
 * one. It throws an `Error` whose message is the second half of a sentence
 * where the folder was not made, and leaves no folder then.
 *
 * @param {{ handed: string | undefined, shared: boolean, parent?: string }} where
 * @returns {SuiteFolder}
 */
export function suiteFolder({ handed, shared, parent = SHARED_PARENT }) {
  const within = shared ? parent : (handed ?? "");
  /** @type {string | undefined} */
  let made;
  /** @type {string} */
  let folder;
  try {
    made = mkdtempSync(join(within, SUITE_FOLDER_PREFIX));
    folder = realpathSync(made);
    if (shared) mkdirSync(join(folder, "tmp"), { mode: 0o700 });
  } catch (error) {
    // The folder holds nothing yet, and a folder made with no mode cannot be read for a recursive removal.
    if (made !== undefined) rmdirSync(made);
    throw new Error(`the run's folder was not made in ${within}: ${error instanceof Error ? error.message : String(error)}`);
  }
  return {
    folder,
    variables: shared ? { TMPDIR: join(folder, "tmp") } : {},
    remove: () => {
      try {
        rmSync(folder, { recursive: true, force: true });
      } catch (error) {
        process.stderr.write(`The launcher's folder of its run, ${folder}, was not removed: ${error instanceof Error ? error.message : String(error)}\n`);
      }
    },
  };
}
