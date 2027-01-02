// The folder of one run of a command Owlery starts: a check's command, the
// broad gate's or another check's of a work item's inspector module, which
// the daemon's chain (`daemon-gate.ts#GateSubject.runGate`) and the chain
// command a pane's session runs (`chain-command-stages.ts#gate`) make for
// each run, and a heavy command, which the runner makes one for
// (`chain-command-own-ends.ts#run`). It stands outside every worktree, under
// `/tmp`, and holds the folder the command's programs make their temporary
// files in, so a process the run left names the run's folder in its
// arguments, and a check's run's folder holds the file the command may leave
// its notes in and the one it may tell its waits for the machine in too. This module holds which runs of its own process have not
// ended, which `run-makers.ts#runState` reads. The caller removes the folder
// once the run has ended, however it ended, and the removal first renames it,
// so one that is cut leaves a name that says a removal had begun. A run's
// folder whose maker ended before that removal goes at the removal of the
// folders earlier runs left (`gate-folders-left.ts`). A heavy command goes on
// where its runner is killed, so its run's folder also holds the file
// `command`, which tells that removal whether the command may still run.
// Starting a check's command is `gate.ts#startGate`'s
// (docs/architecture.md, "Code runs the order, the orchestrator judges").
import { mkdirSync, mkdtempSync, realpathSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { rename, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { repositoryFileText } from "./repository-file";

/** The variable that names to a check's command the file it may leave its notes in, which a run that passes places above its run block (`inspection-records.ts#gateText`). */
export const GATE_NOTES_VARIABLE = "OWLERY_GATE_NOTES";

/**
 * The variable that names to a check's command the file a program of it may
 * tell its waits for the machine in, which the run's time limit leaves out
 * (`gate-limit.ts#gateLimit`). A program that waits and does nothing else adds
 * a line `<from> <to>` with a newline in one write, at least every 10 s and
 * once as its wait ends: two times in milliseconds since 1970-01-01 UTC, in
 * decimal digits, from where its line before ended. It hands the variable to
 * no program it starts, and goes on where it cannot write.
 */
export const GATE_WAITS_VARIABLE = "OWLERY_GATE_WAITS";

/** The folder each run's folder is made in where the caller names none. Its real path is shorter than the system's folder of temporary files on macOS, so a socket's path a program makes under the run's folder stays within the system's limit wherever it did before. */
export const GATE_FOLDER_PARENT = "/tmp";

/** How the name of each check's run's folder begins: the id of the process that made the folder, a hyphen and the characters the system picks follow it. */
export const GATE_FOLDER_PREFIX = "owlery-gate-";

/** How the name of each heavy command's run's folder begins, which the runner makes: the id of the process that made the folder, a hyphen and the characters the system picks follow it, as they follow `GATE_FOLDER_PREFIX`. */
export const HEAVY_FOLDER_PREFIX = "owlery-heavy-";

/** The file of a heavy command's run's folder that says whether the command was started: `NOT_RUNNING` from the folder's making; empty from directly before the start of the command's shell; that shell's process id in decimal digits and a newline from directly after it; and `NOT_RUNNING` again where the runner's own removal failed, or a later removal failed once the file had gone. */
export const COMMAND_FILE = "command";

/** What `COMMAND_FILE` holds where it says that the run's command does not run. */
export const NOT_RUNNING = "none\n";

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
  /** The variables the command runs with: `OWLERY_GATE_NOTES`, naming the file `notes.md` of the folder, and `OWLERY_GATE_WAITS`, naming its file `waits`, neither of which stands when the run starts, and `TMPDIR`, naming the folder's empty folder `tmp`. Each is a real path. */
  variables: Record<string, string>;
  /** The text the command left in its notes file, or null where it left no file Owlery can read. It never throws. */
  notes(): string | null;
  /** What the command's programs told of their waits for the machine, or nothing where they left no file Owlery can read. It never throws. */
  waits(): string;
  /** Removes the folder with all it holds, off the event loop, and logs a removal that failed. It never rejects. */
  remove(): Promise<void>;
}

/** The folder of one run of a heavy command. */
export interface HeavyFolder {
  /** The folder's real path. */
  folder: string;
  /** The one variable the command runs with: `TMPDIR`, naming the folder's empty folder `tmp` by its real path. */
  variables: { TMPDIR: string };
  /** Empties the folder's file `COMMAND_FILE`, for the moment directly before the command's start, and removes the file where it cannot be emptied, so it stops saying that the command does not run. Where it can be neither emptied nor removed, it stays as it was. It never throws. */
  starting(): void;
  /** Writes `pid`, the id of the command's shell, into that file. It never throws. */
  started(pid: number): void;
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

/** The name a removal by this process gives a run's folder before it deletes anything in it: `prefix`, this process's id, `-removing-` and what followed the prefix in `name`. */
export function removingName(prefix: string, name: string): string {
  return `${prefix}${String(process.pid)}-removing-${name.slice(prefix.length)}`;
}

/** Writes `text` into the file `COMMAND_FILE` of the folder at `at`, and says whether it was written. */
function writeCommand(at: string, text: string): boolean {
  try {
    writeFileSync(join(at, COMMAND_FILE), text);
    return true;
  } catch {
    return false;
  }
}

/**
 * The removal of a run's folder named from `prefix`, which never rejects. It
 * first notes that the run has ended (`runEnded`), and renames the folder
 * (`removingName`), so a later removal takes what a process that ends inside
 * this one leaves. Where the rename fails, it removes the folder under the
 * name it has. Where the removal fails, it writes `NOT_RUNNING` into the
 * file `COMMAND_FILE` of a heavy command's run's folder, gives the folder its
 * name back and logs one line that names the folder, with `whose` naming the
 * run. A call while a removal is under way gives the end of that one, since a
 * signal's end of a run and the run itself both call it, and neither may go
 * on while the folder still stands under the other name.
 */
function removal(folder: string, prefix: string, whose: string): () => Promise<void> {
  const remove = async (): Promise<void> => {
    runEnded(folder);
    let at = join(dirname(folder), removingName(prefix, basename(folder)));
    try {
      await rename(folder, at);
    } catch {
      // The folder is gone, or keeps its name.
      at = folder;
    }
    try {
      await rm(at, { recursive: true, force: true });
    } catch (error) {
      // Written before the name comes back, so no kill between the two leaves the first name without the file.
      if (prefix === HEAVY_FOLDER_PREFIX) writeCommand(at, NOT_RUNNING);
      if (at !== folder) {
        at = await rename(at, folder).then(
          () => folder,
          () => at,
        );
      }
      console.error(`the folder of ${whose}, ${at}, was not removed: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  let under: Promise<void> | undefined;
  return () =>
    (under ??= remove().finally(() => {
      under = undefined;
    }));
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
  const waits = join(folder, "waits");
  // A program of the command can put anything at these paths, so the read waits for no pipe's writer and takes a plain file alone. It has no bound on the size, since a long wait writes a long file.
  const read = (file: string): string | null => {
    try {
      return repositoryFileText(file, "followed", Infinity);
    } catch {
      return null;
    }
  };
  return {
    folder,
    variables: { [GATE_NOTES_VARIABLE]: notes, [GATE_WAITS_VARIABLE]: waits, TMPDIR: join(folder, "tmp") },
    notes: () => read(notes),
    waits: () => read(waits) ?? "",
    remove: removal(folder, GATE_FOLDER_PREFIX, "a check's run"),
  };
}

/**
 * Makes the folder of one run of a heavy command in `parent`,
 * `GATE_FOLDER_PARENT` where none is named, as a check's run's folder is
 * made, named from `HEAVY_FOLDER_PREFIX` and handing the command `TMPDIR`
 * alone (`madeFolder`). It holds the file `COMMAND_FILE`, which the runner
 * keeps through `starting` and `started`, and a run whose file cannot be
 * written goes on without it. It throws an `Error` whose message is the
 * second half of a sentence where the folder was not made, and leaves no
 * folder then.
 */
export function heavyFolder(parent: string = GATE_FOLDER_PARENT): HeavyFolder {
  const folder = madeFolder(parent, HEAVY_FOLDER_PREFIX);
  writeCommand(folder, NOT_RUNNING);
  return {
    folder,
    variables: { TMPDIR: join(folder, "tmp") },
    starting: () => {
      if (writeCommand(folder, "")) return;
      try {
        rmSync(join(folder, COMMAND_FILE), { force: true });
      } catch {
        // The file stays as it was, and the run goes on.
      }
    },
    started: (pid) => void writeCommand(folder, `${String(pid)}\n`),
    remove: removal(folder, HEAVY_FOLDER_PREFIX, "a heavy command's run"),
  };
}
