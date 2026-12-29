// The folders under `/tmp` that earlier runs of the launcher
// `test-in-electron.mjs` left: a run's folder (`suite-folder.mjs`) whose
// launcher ended before its own removal did, as a `SIGKILL` leaves one, or
// whose own removal failed. A launcher that made its own folder under `/tmp`
// begins this removal directly before it starts vitest, after it has ended
// what killed runs left where it asked for slots (`suite-ends.mjs`), starts
// vitest without waiting for it, and waits for it before it exits at vitest's
// end. A launcher whose run measures begins none (docs/testing.md, "The runs
// of a work item").
// A folder goes only where nothing is left to doubt, since a running vitest
// loses its files with it: it is a folder of the person's own and no link,
// its whole name is one that `suiteFolder` or a removal gives, no process
// holds the id of its maker, and its file `command` says that vitest was
// never started or has ended, or its name says that a removal had begun, which
// begins only once that is so. Every other entry stays. One whose vitest was
// started goes only at a launcher that has read the machine's processes and
// ended what killed runs left, since an app and a daemon can outlive that
// vitest, and only the folder tells whose they are.
// The launcher runs this module, so a launcher that reads a break of it, such
// as a mutant, removes by that break what stands under the machine's `/tmp`.
// A run over a break therefore names a folder of its own in `TMPDIR`, for
// which the launcher begins no removal, and runs
// `test/suite-folders-left.test.ts` alone, since `suite-folder-runs.test.ts`
// and `suite-environment.test.ts` start launchers that read `/tmp`.
import { lstat, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { COMMAND_FILE, NOT_RUNNING, SHARED_PARENT, SUITE_FOLDER_PREFIX } from "./suite-folder.mjs";

/** A process's id, as a name and the file `command` write one: decimal digits with no leading zero. */
const ID = "[1-9][0-9]*";

/** What `suiteFolder` puts after the prefix: its process's id, a hyphen and the six characters the system picks. */
const MADE = `${ID}-[A-Za-z0-9]{6}`;

/** The whole name of a run's folder as `suiteFolder` made it, with its maker's id. */
const MADE_NAME = new RegExp(`^${SUITE_FOLDER_PREFIX}(${ID})-[A-Za-z0-9]{6}$`, "u");

/** The whole name of a run's folder a removal took, the launcher's own at its run's end among them: the id of the process that took it, `-removing-` and what followed the prefix before, which may be such a name's rest again. */
const TAKEN_NAME = new RegExp(`^${SUITE_FOLDER_PREFIX}(${ID})-removing-(?:${ID}-removing-)*${MADE}$`, "u");

/** The file `command` of a folder whose vitest was started: that process's id and a newline. */
const STARTED = new RegExp(`^(${ID})\n$`, "u");

/** Whether no process holds the id `id`, as the system answers a signal 0 with `ESRCH`. Any other answer reads as held, such as the `EPERM` for another user's process and the refusal of a number that is no id. */
export function unheld(/** @type {string} */ id) {
  try {
    process.kill(Number(id), 0);
    return false;
  } catch (error) {
    return /** @type {NodeJS.ErrnoException} */ (error).code === "ESRCH";
  }
}

/** Whether the file `command` of `folder` says that its vitest does not run: it holds `none` and a newline or, where `started` says that such a folder may go, the id of a process that has ended and a newline. An absent file, one that cannot be read, an entry of the name that is no file, a link among them, and any other content say nothing. */
async function commandNotRunning(/** @type {string} */ folder, /** @type {boolean} */ started) {
  const file = join(folder, COMMAND_FILE);
  let text;
  try {
    if (!(await lstat(file)).isFile()) return false;
    text = await readFile(file, "utf8");
  } catch {
    return false;
  }
  if (text === NOT_RUNNING) return true;
  const vitest = started ? STARTED.exec(text) : null;
  return vitest !== null && unheld(vitest[1] ?? "");
}

/** What an error says. */
function why(/** @type {unknown} */ error) {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Removes from `parent`, `SHARED_PARENT` where none is named, each folder an
 * earlier run of the launcher left, with all it holds: an entry read directly
 * in `parent`, with no link followed, that is a folder `user` owns, the user
 * of this process where none is named, whose whole name is a run's folder's
 * and whose maker no longer runs, as no process holds the first id of the
 * name: the id of the launcher that made the folder, or of the process that
 * last began to remove it, which stands for the maker. A folder named as
 * `suiteFolder` named it goes only where its file `command` says its vitest
 * does not run. One a removal took goes without the file, since a removal
 * begins only where vitest was not started or has ended. A folder of `kept`
 * stays, a run's of which a process still runs. Where `kept` is null, the
 * launcher has ended nothing of what killed runs left, since it takes no slot
 * or could not read the processes, and each folder whose vitest was started
 * stays for the next launcher that ends it (`suite-ends.mjs#endKilledRuns`).
 * It says nothing of an entry it leaves so.
 *
 * It first renames the folder to a name that holds this process's own id, so
 * of two removals at once one takes each folder and the other passes it by as
 * gone, and a removal ended meanwhile leaves the folder named for a process
 * that no longer runs. It says one line for each folder it removed, with the
 * folder's path and that id, named as the maker's or as that of the process
 * that was removing the folder, and one for each failure, with the path and
 * why. Where a removal failed, it gives the folder its name back and, where
 * the file `command` went before the failure, writes it again as `none`, so a
 * later removal takes the folder. It runs off the event loop, and never
 * rejects.
 *
 * @param {{ parent?: string, user?: number | undefined, kept?: readonly string[] | null, say?: (line: string) => void }} [where]
 * @returns {Promise<void>}
 */
export async function removeLeftSuiteFolders({ parent = SHARED_PARENT, user = process.getuid?.(), kept = [], say = (line) => process.stderr.write(`${line}\n`) } = {}) {
  const keeps = new Set((kept ?? []).map((folder) => basename(folder)));
  /** @type {string[]} */
  let names;
  try {
    names = await readdir(parent);
  } catch (error) {
    say(`The folders earlier runs of the launcher left in ${parent} were not read: ${why(error)}`);
    return;
  }
  await Promise.all(
    names.map(async (name) => {
      const made = MADE_NAME.exec(name);
      const maker = (made ?? TAKEN_NAME.exec(name))?.[1];
      // The maker is read before the file it writes: once it has ended, the file changes no more.
      if (maker === undefined || keeps.has(name) || !unheld(maker)) return;
      const folder = join(parent, name);
      const failed = (/** @type {unknown} */ error) => say(`The folder of an earlier run of the launcher, ${folder}, was not removed: ${why(error)}`);
      const taken = join(parent, `${SUITE_FOLDER_PREFIX}${process.pid}-removing-${name.slice(SUITE_FOLDER_PREFIX.length)}`);
      try {
        const entry = await lstat(folder);
        if (!entry.isDirectory() || entry.uid !== user) return;
        if (made !== null && !(await commandNotRunning(folder, kept !== null))) return;
        await rename(folder, taken);
      } catch (error) {
        // An entry another removal took first is gone, which is no failure.
        if (/** @type {NodeJS.ErrnoException} */ (error).code !== "ENOENT") failed(error);
        return;
      }
      try {
        await rm(taken, { recursive: true, force: true });
      } catch (error) {
        failed(error);
        // `wx` writes over no file and through no link that stands.
        await writeFile(join(taken, COMMAND_FILE), NOT_RUNNING, { flag: "wx" }).catch(() => undefined);
        await rename(taken, folder).catch(() => undefined);
        return;
      }
      say(`The folder of an earlier run of the launcher, ${folder}, was removed: the process ${maker} that ${made === null ? "was removing" : "made"} it no longer runs`);
    }),
  );
}
