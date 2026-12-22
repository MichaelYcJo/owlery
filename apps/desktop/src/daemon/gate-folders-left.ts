// The folders that earlier runs left where runs' folders are made: a check's
// run's (`gate-folder.ts#gateFolder`) and a heavy command's
// (`gate-folder.ts#heavyFolder`), whose maker, the daemon, a chain command or
// the runner, ended before its own removal did, as a `SIGKILL`, a signal the
// chain command caught too late or a daemon that exited before its removal
// leaves one, or whose own removal failed. A folder goes only where nothing is
// left to doubt, since a command that runs loses its files with it: it is a
// folder of the person's own and no link, its whole name is one that a maker
// or a removal gives, and no process holds the id of its maker
// (`run-makers.ts#makerGone`). A heavy command goes on where its runner is
// killed, so its run's folder goes only where its file `command` says too
// that the command was never started or has ended, or its name says that a
// removal had begun, which begins only once that is so. Every other entry
// stays. The daemon's start and each making of a run's folder, the daemon
// chain's, the chain command's `gate`'s and the runner's, begin it
// (docs/architecture.md, "Code runs the order, the orchestrator judges").
// Without a place named, the removal reads the machine's `/tmp`, so a run
// over a break of this module, such as a mutant, takes only cases that name a
// place of their own, those of `test/gate-folders-left.test.ts`.
import { lstat, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { COMMAND_FILE, GATE_FOLDER_PARENT, GATE_FOLDER_PREFIX, HEAVY_FOLDER_PREFIX, NOT_RUNNING, removingName } from "./gate-folder";
import { makerGone } from "./run-makers";

/** A process's id, as a name and the file `COMMAND_FILE` write one: decimal digits with no leading zero. */
const ID = "[1-9][0-9]*";

/** The whole name of a run's folder. Its first id is that of the process that made the folder, or, where `-removing-` follows it, of the process that last began to remove it; what followed the prefix before follows then, which may hold such ids again. */
const RUN_FOLDER_NAME = new RegExp(`^(${GATE_FOLDER_PREFIX}|${HEAVY_FOLDER_PREFIX})(${ID})-(removing-(?:${ID}-removing-)*${ID}-)?[A-Za-z0-9]{6}$`, "u");

/** The file `COMMAND_FILE` of a folder whose command was started: the id of that command's shell and a newline. */
const STARTED = new RegExp(`^(${ID})\n$`, "u");

/** What the name of a run's folder says: how it begins, the id of the process that made the folder or last began to remove it, and which of the two that process did. */
interface NamedFolder {
  prefix: string;
  maker: number;
  did: "made" | "was removing";
}

/** What the name says, or null where it is no run's folder's in every character. */
function namedFolder(name: string): NamedFolder | null {
  const [, prefix, id, taken] = RUN_FOLDER_NAME.exec(name) ?? [];
  return prefix === undefined ? null : { prefix, maker: Number(id), did: taken === undefined ? "made" : "was removing" };
}

/** How a line names the run of a folder whose name begins with `prefix`. */
const whoseRun = (prefix: string): string => (prefix === HEAVY_FOLDER_PREFIX ? "a heavy command's run" : "a check's run");

/** The line a removal of a run's folder whose maker no longer runs logs, with what the folder's name says (`namedFolder`): a check's run's folder that `maker` made where no `prefix` and no `did` are given. */
export function leftRemovedSays(folder: string, maker: number, prefix: string = GATE_FOLDER_PREFIX, did: NamedFolder["did"] = "made"): string {
  return `the folder of ${whoseRun(prefix)}, ${folder}, was removed: the process ${String(maker)} that ${did} it no longer runs`;
}

/** What an error says. */
const why = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** Whether the file `COMMAND_FILE` of `folder` says that its run's command does not run: it holds `NOT_RUNNING`, or the id of a process that has ended and a newline. An absent file, one that cannot be read, an entry of the name that is no file, a link among them, and any other content say nothing. */
async function commandNotRunning(folder: string): Promise<boolean> {
  const file = join(folder, COMMAND_FILE);
  let text: string;
  try {
    if (!(await lstat(file)).isFile()) return false;
    text = await readFile(file, "utf8");
  } catch {
    return false;
  }
  if (text === NOT_RUNNING) return true;
  const started = STARTED.exec(text);
  return started !== null && makerGone(Number(started[1]));
}

/**
 * Removes from `parent`, `GATE_FOLDER_PARENT` where none is named, each
 * folder an earlier run left, with all it holds: an entry read directly in
 * `parent`, with no link followed, that is a folder `user` owns, the user of
 * this process where none is named, whose whole name is a run's folder's and
 * whose maker no process holds (`run-makers.ts#makerGone`), as the first id
 * of the name gives it: that of the process that made the folder, or of the
 * one that last began to remove it, which stands for the maker. A check's
 * run's folder goes so. A heavy command's run's folder under the name its
 * runner gave it goes only where its file `COMMAND_FILE` says too that its
 * command does not run, and one a removal renamed goes without the file, since
 * a removal begins only where the command was not started or has ended. It
 * logs nothing of an entry it leaves so.
 *
 * It first renames the folder to a name that holds this process's own id
 * (`gate-folder.ts#removingName`), so of two removals at once one takes each
 * folder and the other passes it by as gone, and a removal ended meanwhile
 * leaves the folder named for a process that no longer runs. It logs one line
 * for each folder it removed, with the folder's path and that id
 * (`leftRemovedSays`), and one for each failure, with the path and why. Where
 * a removal failed, it gives the folder its name back and, where a heavy
 * command's file `COMMAND_FILE` went before the failure, writes it again as
 * `NOT_RUNNING`, so a later removal takes the folder. It runs off the event
 * loop, and never rejects.
 */
export async function removeLeftFolders(parent: string = GATE_FOLDER_PARENT, log: (line: string) => void = console.error, user: number | undefined = process.getuid?.()): Promise<void> {
  let names: string[];
  try {
    names = await readdir(parent);
  } catch (error) {
    log(`the folders earlier runs left in ${parent} were not read: ${why(error)}`);
    return;
  }
  await Promise.all(
    names.map(async (name) => {
      const named = namedFolder(name);
      // The maker is read before the file it writes: once it has ended, the file changes no more.
      if (named === null || !makerGone(named.maker)) return;
      const { prefix, maker, did } = named;
      const heavy = prefix === HEAVY_FOLDER_PREFIX;
      const folder = join(parent, name);
      const failed = (error: unknown): void => log(`the folder of ${whoseRun(prefix)}, ${folder}, was not removed: ${why(error)}`);
      const taken = join(parent, removingName(prefix, name));
      try {
        const entry = await lstat(folder);
        if (!entry.isDirectory() || entry.uid !== user) return;
        if (heavy && did === "made" && !(await commandNotRunning(folder))) return;
        await rename(folder, taken);
      } catch (error) {
        // An entry another removal took first is gone, which is no failure.
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") failed(error);
        return;
      }
      try {
        await rm(taken, { recursive: true, force: true });
      } catch (error) {
        failed(error);
        // Written before the name comes back, and `wx` writes over no file and through no link that stands.
        if (heavy) await writeFile(join(taken, COMMAND_FILE), NOT_RUNNING, { flag: "wx" }).catch(() => undefined);
        await rename(taken, folder).catch(() => undefined);
        return;
      }
      log(leftRemovedSays(folder, maker, prefix, did));
    }),
  );
}
