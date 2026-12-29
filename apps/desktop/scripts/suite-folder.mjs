// The folder of one run of the launcher `test-in-electron.mjs`. It holds the
// run's git configuration, its template folder, the stand-ins' wrapper, the
// run's app folder (`test/run-app.ts`) and, on macOS, the links to git. Where
// the launcher was handed the person's shared temporary folder, the folder
// stands under `/tmp` and also holds the folder `tmp` the launcher hands
// vitest as `TMPDIR`, so a process a case left names the run's folder in its
// arguments. Where the launcher was handed any other folder, such as a gate
// run's, a heavy command's or a role session's scratch folder, the folder
// stands inside it and vitest keeps that `TMPDIR`, so a leftover is named by
// the folder the launcher was handed. The folder's name holds the launcher's
// process id, and its file `command` says whether vitest was started and
// under which id, so a later run of the launcher tells a folder it may remove
// (`suite-folders-left.mjs`). The launcher removes its own folder once vitest
// has ended and, where a signal ended the run, once it has ended what the run
// left (`suite-ends.mjs`), or at an interrupt, a `SIGTERM` or a `SIGHUP`
// before vitest starts, under the name that says a removal has begun, so what a launcher
// killed inside that removal leaves goes at a later one too (docs/testing.md,
// "The runs of a work item").
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, renameSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

/** The folder a run's folder is made in where the launcher was handed the person's shared temporary folder, as a gate run's is (`src/daemon/gate-folder.ts`). Its real path is shorter than the shared folder's on macOS, so a socket's path a case makes under the run's folder stays within the system's limit wherever it did before. */
export const SHARED_PARENT = "/tmp";

/** How the name of each run's folder begins: the id of the launcher's process, a hyphen and the six characters the system picks follow it. */
export const SUITE_FOLDER_PREFIX = "owlery-suite-";

/** The file of a run's folder that says whether vitest was started: `NOT_RUNNING` from the folder's making; empty from directly before vitest's start; vitest's process id in decimal digits and a newline from directly after it; and `NOT_RUNNING` again where the launcher's own removal failed, or a later launcher's removal failed once the file had gone. */
export const COMMAND_FILE = "command";

/** What `COMMAND_FILE` holds where it says that no vitest of the run runs. */
export const NOT_RUNNING = "none\n";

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
 * @property {() => void} starting Empties the folder's file `COMMAND_FILE`, for the moment directly before vitest's start, and removes the file where it cannot be emptied, so it stops saying that vitest does not run. Where it can be neither emptied nor removed, it stays as it was. It never throws.
 * @property {(pid: number) => void} started Writes `pid`, the id of vitest's process, into that file. It never throws.
 * @property {() => void} remove Removes the folder with all it holds. It first renames it to a name that holds this process's id and says that a removal has begun, which a later launcher takes with no file `COMMAND_FILE` once this process has ended. Where the rename fails, it removes the folder under the name it has. Where the removal fails, it writes `NOT_RUNNING` into that file, gives the folder its name back and writes one line naming the folder to the error output. The launcher calls it where vitest was not started or has ended. It never throws.
 */

/**
 * Makes the folder of one run of the launcher: under `parent`, `SHARED_PARENT`
 * where none is named, holding an empty folder `tmp`, where `shared` says the
 * launcher was handed the person's shared temporary folder, and in `handed`,
 * holding no `tmp`, where it does not. The folder is named `SUITE_FOLDER_PREFIX`,
 * this process's id, a hyphen and the characters the system picks, readable by
 * the person alone, and so is its `tmp`. In both places it holds the file
 * `COMMAND_FILE`, and a run whose file cannot be written goes on without it.
 * Each run has its own folder, so two runs at once never share one. It throws
 * an `Error` whose message is the second half of a sentence where the folder
 * was not made, and leaves no folder then.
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
    made = mkdtempSync(join(within, `${SUITE_FOLDER_PREFIX}${process.pid}-`));
    folder = realpathSync(made);
    if (shared) mkdirSync(join(folder, "tmp"), { mode: 0o700 });
  } catch (error) {
    // The folder holds nothing yet, and a folder made with no mode cannot be read for a recursive removal.
    if (made !== undefined) rmdirSync(made);
    throw new Error(`the run's folder was not made in ${within}: ${error instanceof Error ? error.message : String(error)}`);
  }
  /** Writes `text` into the file `COMMAND_FILE` of the folder, which stands at `at`, and says whether it was written. */
  const writeCommand = (/** @type {string} */ text, at = folder) => {
    try {
      writeFileSync(join(at, COMMAND_FILE), text);
      return true;
    } catch {
      return false;
    }
  };
  writeCommand(NOT_RUNNING);
  return {
    folder,
    variables: shared ? { TMPDIR: join(folder, "tmp") } : {},
    starting: () => {
      if (writeCommand("")) return;
      try {
        rmSync(join(folder, COMMAND_FILE), { force: true });
      } catch {
        // The file stays as it was, and the run goes on.
      }
    },
    started: (pid) => void writeCommand(`${pid}\n`),
    remove: () => {
      // A removal can delete the file `COMMAND_FILE` before the rest of the folder, so a launcher killed inside one under the folder's first name would leave a folder that says nothing of its vitest and stays.
      let at = join(dirname(folder), `${SUITE_FOLDER_PREFIX}${process.pid}-removing-${basename(folder).slice(SUITE_FOLDER_PREFIX.length)}`);
      try {
        renameSync(folder, at);
      } catch {
        // The folder is gone, or keeps its name.
        at = folder;
      }
      try {
        rmSync(at, { recursive: true, force: true });
      } catch (error) {
        // Written before the name comes back, so no kill between the two leaves the first name without the file.
        writeCommand(NOT_RUNNING, at);
        try {
          renameSync(at, folder);
          at = folder;
        } catch {
          // The folder keeps the name a later launcher takes it by.
        }
        process.stderr.write(`The launcher's folder of its run, ${at}, was not removed: ${error instanceof Error ? error.message : String(error)}\n`);
      }
    },
  };
}
