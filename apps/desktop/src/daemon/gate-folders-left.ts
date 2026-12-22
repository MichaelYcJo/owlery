// The folders of runs of a check's command that earlier runs left: a run's
// folder (`gate-folder.ts#gateFolder`) whose maker, the daemon or a chain
// command, ended before its own removal did, as a `SIGKILL`, a signal the
// chain command caught too late or a daemon that exited before its removal
// leaves one. The name of a run's folder holds its maker's process id, so a
// removal over the place runs' folders are made in tells a leftover from a
// live run's folder by whether its maker still runs (`run-makers.ts`), and
// leaves every entry whose name holds no maker. The daemon's start and each
// making of a run's folder, the daemon chain's and the chain command's
// `gate`'s, begin it (docs/architecture.md, "Code runs the order, the
// orchestrator judges").
import { lstat, readdir, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { GATE_FOLDER_PARENT, GATE_FOLDER_PREFIX } from "./gate-folder";
import { makerGone, makerOf } from "./run-makers";

/** The line a removal of a run's folder whose maker no longer runs logs. */
export function leftRemovedSays(folder: string, maker: number): string {
  return `the folder of a check's run, ${folder}, was removed: the process ${String(maker)} that made it no longer runs`;
}

/**
 * Removes from `parent`, `GATE_FOLDER_PARENT` where none is named, each
 * folder an earlier run left: an entry read directly in `parent`, with no
 * link followed, that is a folder, whose name is a check's run's and holds its
 * maker's id (`run-makers.ts#makerOf`) and whose maker no process holds
 * (`run-makers.ts#makerGone`), with all it holds. It leaves every other
 * entry, a heavy command's run's folder among them. It first renames the
 * folder to a name that holds this process's own id, so of two removals at
 * once one takes each folder and the other passes it by as gone, and a removal ended
 * meanwhile leaves the folder named for a maker that no longer runs. It logs
 * one line for each folder it removed, with the folder's path and its maker's
 * id (`leftRemovedSays`), and one for each failure, with the path, and gives
 * the renamed folder its name back where its removal failed. It runs off the
 * event loop, and never rejects.
 */
export async function removeLeftFolders(parent: string = GATE_FOLDER_PARENT, log: (line: string) => void = console.error): Promise<void> {
  let names: string[];
  try {
    names = await readdir(parent);
  } catch (error) {
    log(`the folders earlier checks' runs left in ${parent} were not read: ${error instanceof Error ? error.message : String(error)}`);
    return;
  }
  await Promise.all(
    names.map(async (name) => {
      const maker = name.startsWith(GATE_FOLDER_PREFIX) ? makerOf(name) : null;
      if (maker === null || !makerGone(maker)) return;
      const folder = join(parent, name);
      const failed = (error: unknown): void => log(`the folder of a check's run, ${folder}, was not removed: ${error instanceof Error ? error.message : String(error)}`);
      const taken = join(parent, `${GATE_FOLDER_PREFIX}${String(process.pid)}-removing-${name.slice(GATE_FOLDER_PREFIX.length)}`);
      try {
        if (!(await lstat(folder)).isDirectory()) return;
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
        await rename(taken, folder).catch(() => undefined);
        return;
      }
      log(leftRemovedSays(folder, maker));
    }),
  );
}
