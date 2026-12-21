// The folder of one run of a check's command, the broad gate's or another
// check's of a work item's inspector module, which the daemon's chain
// (`daemon-gate.ts#GateSubject.runGate`) and the chain command a pane's
// session runs (`chain-command-stages.ts#gate`) make for each run. It stands
// outside every worktree, under `/tmp`, and holds the file the command may
// leave its notes in and the folder its programs make their temporary files
// in, so a process the run left names the run's folder in its arguments.
// The caller removes it once the run has ended, however it ended, and one
// whose maker ended before that removal goes at the removal of the folders
// earlier runs left (`gate-folders-left.ts`). Starting
// the command is `gate.ts#startGate`'s
// (docs/architecture.md, "Code runs the order, the orchestrator judges").
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmdirSync } from "node:fs";
import { rm } from "node:fs/promises";
import { join } from "node:path";

/** The variable that names to a check's command the file it may leave its notes in, which a run that passes places above its run block (`inspection-records.ts#gateText`). */
export const GATE_NOTES_VARIABLE = "OWLERY_GATE_NOTES";

/** The folder each run's folder is made in where the caller names none. Its real path is shorter than the system's folder of temporary files on macOS, so a socket's path a program makes under the run's folder stays within the system's limit wherever it did before. */
export const GATE_FOLDER_PARENT = "/tmp";

/** How the name of each run's folder begins: the id of the process that made the folder, a hyphen and the characters the system picks follow it. */
export const GATE_FOLDER_PREFIX = "owlery-gate-";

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

/**
 * Makes the folder of one run in `parent`, `GATE_FOLDER_PARENT` where none
 * is named: `GATE_FOLDER_PREFIX`, this process's id, a hyphen and the
 * characters the system picks, readable by the user alone, holding an empty
 * folder `tmp`, readable by the user alone too. Each run has its own, so two
 * runs on the machine never share one, and a run that fails leaves nothing
 * for the next to read. The id names the folder's maker, so a removal of the
 * folders earlier runs left tells one whose maker ended
 * (`gate-folders-left.ts#removeLeftFolders`).
 * It throws an `Error` whose message is the second half of a sentence where
 * the folder was not made, and leaves no folder then.
 */
export function gateFolder(parent: string = GATE_FOLDER_PARENT): GateFolder {
  let made: string | undefined;
  let folder: string;
  try {
    made = mkdtempSync(join(parent, `${GATE_FOLDER_PREFIX}${String(process.pid)}-`));
    folder = realpathSync(made);
    mkdirSync(join(folder, "tmp"), { mode: 0o700 });
  } catch (error) {
    // The folder holds nothing yet, and a folder made with no mode cannot be read for a recursive removal.
    if (made !== undefined) rmdirSync(made);
    throw new Error(`the run's folder was not made: ${error instanceof Error ? error.message : String(error)}`);
  }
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
    remove: async () => {
      try {
        await rm(folder, { recursive: true, force: true });
      } catch (error) {
        console.error(`the folder of a check's run, ${folder}, was not removed: ${error instanceof Error ? error.message : String(error)}`);
      }
    },
  };
}
