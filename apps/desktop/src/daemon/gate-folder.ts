// The folder of one run of a command Owlery starts: a check's command, the
// broad gate's or another check's of a work item's inspector module, which
// the daemon's chain (`daemon-gate.ts#GateSubject.runGate`) and the chain
// command a pane's session runs (`chain-command-stages.ts#gate`) make for
// each run, and a heavy command, which the runner makes one for
// (`chain-command-own-ends.ts#run`). It stands outside every worktree, under
// `/tmp`, and holds the folder the command's programs make their temporary
// files in, so a process the run left names the run's folder in its
// arguments, and a check's run's folder holds the file the command may leave
// its notes in too. This module holds which runs of its own process have not
// ended, which `run-makers.ts#runState` reads. The caller removes the folder
// once the run has ended, however it ended. A check's run's folder whose
// maker ended before that removal goes at the removal of the folders earlier
// runs left (`gate-folders-left.ts`), which removes no heavy command's
// folder. Starting a check's command is `gate.ts#startGate`'s
// (docs/architecture.md, "Code runs the order, the orchestrator judges").
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmdirSync } from "node:fs";
import { rm } from "node:fs/promises";
import { basename, join } from "node:path";

/** The variable that names to a check's command the file it may leave its notes in, which a run that passes places above its run block (`inspection-records.ts#gateText`). */
export const GATE_NOTES_VARIABLE = "OWLERY_GATE_NOTES";

/** The folder each run's folder is made in where the caller names none. Its real path is shorter than the system's folder of temporary files on macOS, so a socket's path a program makes under the run's folder stays within the system's limit wherever it did before. */
export const GATE_FOLDER_PARENT = "/tmp";

/** How the name of each check's run's folder begins: the id of the process that made the folder, a hyphen and the characters the system picks follow it. */
export const GATE_FOLDER_PREFIX = "owlery-gate-";

/** How the name of each heavy command's run's folder begins, which the runner makes: the id of the process that made the folder, a hyphen and the characters the system picks follow it, as they follow `GATE_FOLDER_PREFIX`. */
export const HEAVY_FOLDER_PREFIX = "owlery-heavy-";

/** The names of the folders of this process's runs that have not ended. A name holds the process's id and the characters the system picked, so it tells the run by either path macOS gives the folder. */
const held = new Set<string>();

/** Whether this process holds the run whose folder has this name as not ended. */
export function runHeld(name: string): boolean {
  return held.has(name);
}

/** Notes that the run of this folder, a path whose last name is the folder's, has ended, as it has once its command has. A run this process does not hold changes nothing. */
export function runEnded(folder: string): void {
  held.delete(basename(folder));
}

/** The folder of one run of a check's command. */
export interface GateFolder {
  /** The folder's real path. */
  folder: string;
  /** The variables the command runs with: `OWLERY_GATE_NOTES`, naming the file `notes.md` of the folder, which no file holds when the run starts, and `TMPDIR`, naming the folder's empty folder `tmp`. Both are real paths. */
  variables: Record<string, string>;
  /** The text the command left in its notes file, or null where it left no file Owlery can read. It never throws. */
  notes(): string | null;
  /** Removes the folder with all it holds, off the event loop, and logs a removal that failed. It never rejects. */
  remove(): Promise<void>;
}

/** The folder of one run of a heavy command. */
export interface HeavyFolder {
  /** The folder's real path. */
  folder: string;
  /** The one variable the command runs with: `TMPDIR`, naming the folder's empty folder `tmp` by its real path. */
  variables: { TMPDIR: string };
  /** Removes the folder with all it holds, off the event loop, and logs a removal that failed. It never rejects. */
  remove(): Promise<void>;
}

/**
 * Makes the folder of one run in `parent`: `prefix`, this process's id, a
 * hyphen and the characters the system picks, readable by the user alone,
 * holding an empty folder `tmp`, readable by the user alone too, and gives
 * its real path. This process holds the run as not ended from then until
 * `runEnded` or the folder's removal. It throws an `Error` whose message is
 * the second half of a sentence where the folder was not made, and leaves no
 * folder then.
 */
function madeFolder(parent: string, prefix: string): string {
  let made: string | undefined;
  try {
    made = mkdtempSync(join(parent, `${prefix}${String(process.pid)}-`));
    const folder = realpathSync(made);
    mkdirSync(join(folder, "tmp"), { mode: 0o700 });
    held.add(basename(folder));
    return folder;
  } catch (error) {
    // The folder holds nothing yet, and a folder made with no mode cannot be read for a recursive removal.
    if (made !== undefined) rmdirSync(made);
    throw new Error(`the run's folder was not made: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** The removal of a run's folder, which first notes that the run has ended (`runEnded`), logs a removal that failed with `whose` naming the run, and never rejects. */
function removal(folder: string, whose: string): () => Promise<void> {
  return async () => {
    runEnded(folder);
    try {
      await rm(folder, { recursive: true, force: true });
    } catch (error) {
      console.error(`the folder of ${whose}, ${folder}, was not removed: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
}

/**
 * Makes the folder of one run of a check's command in `parent`,
 * `GATE_FOLDER_PARENT` where none is named, named from `GATE_FOLDER_PREFIX`
 * (`madeFolder`). Each run has its own, so two runs on the machine never
 * share one, and a run that fails leaves nothing for the next to read. The
 * id names the folder's maker, so a removal of the folders earlier runs left
 * tells one whose maker ended (`gate-folders-left.ts#removeLeftFolders`).
 * It throws an `Error` whose message is the second half of a sentence where
 * the folder was not made, and leaves no folder then.
 */
export function gateFolder(parent: string = GATE_FOLDER_PARENT): GateFolder {
  const folder = madeFolder(parent, GATE_FOLDER_PREFIX);
  const notes = join(folder, "notes.md");
  return {
    folder,
    variables: { [GATE_NOTES_VARIABLE]: notes, TMPDIR: join(folder, "tmp") },
    notes: () => {
      try {
        return readFileSync(notes, "utf8");
      } catch {
        return null;
      }
    },
    remove: removal(folder, "a check's run"),
  };
}

/**
 * Makes the folder of one run of a heavy command in `parent`,
 * `GATE_FOLDER_PARENT` where none is named, as a check's run's folder is
 * made, named from `HEAVY_FOLDER_PREFIX` and handing the command `TMPDIR`
 * alone (`madeFolder`). It throws an `Error` whose message is the second half
 * of a sentence where the folder was not made, and leaves no folder then.
 */
export function heavyFolder(parent: string = GATE_FOLDER_PARENT): HeavyFolder {
  const folder = madeFolder(parent, HEAVY_FOLDER_PREFIX);
  return { folder, variables: { TMPDIR: join(folder, "tmp") }, remove: removal(folder, "a heavy command's run") };
}
