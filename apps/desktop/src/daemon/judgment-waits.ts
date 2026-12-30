// What Owlery holds of a judgment of the route it wrote into a work item's
// `routing.md` until a commit holds that judgment: which head's routing it was
// written over and what it says (`route-left.ts#JudgmentWaits`), and no copy
// of the file. A judgment that stands loose in the file is Owlery's only where
// it says what is held here, so one that a hand or a pane's session wrote
// there is somebody else's change, in whatever form it is written.
//
// It is one file in the worktree's own git directory, which the daemon's chain
// and a pane's chain command both reach from the worktree, which outlives the
// daemon, and which git removes with the worktree. No commit holds it, and a
// role session's commands are refused a write of it
// (`role-grants.ts#commandPlaces`). `stages-before-build.ts` writes it before
// it writes the judgment and removes it once its commit stands. Where another
// commit takes the judgment, the file stays and counts for nothing, since the
// head's routing is then another text than the one it names.
import { rmSync } from "node:fs";
import { join } from "node:path";
import { gitDirectoryOf } from "./commit-reads";
import { isRecord } from "./json-values";
import { repositoryFileText } from "./repository-file";
import type { JudgmentWaits } from "./route-left";
import { writeWholeFile } from "./whole-file";

/** The name of the file in a worktree's git directory. */
export const JUDGMENT_WAITS_FILE = "owlery-route-judgment.json";

/** The number of the file's form. A build holds no judgment by a file of a form it does not read. */
const FORM = 1;

/** The place of the file for a worktree. It throws git's words where git names no git directory. */
export async function judgmentWaitsFile(worktree: string): Promise<string> {
  return join(await gitDirectoryOf(worktree), JUDGMENT_WAITS_FILE);
}

/** Writes what is held of a judgment in place of what was held before it, whole and readable by the user alone. It throws what refused the write. */
export function holdJudgment(file: string, waits: JudgmentWaits): void {
  writeWholeFile(file, JSON.stringify({ form: FORM, ...waits }));
}

/** What the worktree holds of a judgment that waits, or null where it holds nothing. A file that does not read holds nothing either, and the log says so. It throws git's words where git names no git directory. */
export async function heldJudgment(worktree: string): Promise<JudgmentWaits | null> {
  const file = await judgmentWaitsFile(worktree);
  try {
    const text = repositoryFileText(file);
    if (text === null) return null;
    const read: unknown = JSON.parse(text);
    if (!isRecord(read) || read.form !== FORM || typeof read.over !== "string" || typeof read.says !== "string") throw new Error("it is not in the form this build reads");
    return { over: read.over, says: read.says };
  } catch (error) {
    console.error(`what ${worktree} holds of a judgment of the route was not read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

/** Removes what was held of a judgment, once its commit stands. A removal that fails is logged: the head's routing is another text by then, so what stays counts for nothing. */
export function letJudgmentGo(file: string): void {
  try {
    rmSync(file, { force: true });
  } catch (error) {
    console.error(`${file} was not removed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
