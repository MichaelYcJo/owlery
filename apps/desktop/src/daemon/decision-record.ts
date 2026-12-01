// A work item's directory and its record of decisions on disk. This module
// finds the work item's directory by the branch its `routing.md` names, and
// reads the record of that directory, applies a write and puts the whole file
// back, through the writer of a work item's records (`record-writer.ts`).
//
// The record's text is `decision-record-text.ts`'s, and the routing's text
// `routing-declaration.ts`'s. This module exports again each name that moved
// from it into those two, so an import of one from this path resolves as it
// did.
import { readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { type DecisionRecord, readDecisionRecord } from "./decision-record-text";
import { rootOf } from "./records-place";
import { repositoryFileText } from "./repository-file";
import { writeRecordFile } from "./record-writer";
import { declaredBranch } from "./routing-declaration";

export {
  type DecisionBlock,
  type DecisionKind,
  type DecisionRecord,
  type DecisionState,
  type NewBatchQuestion,
  type NewDecision,
  type NewQuestion,
  type OwedWords,
  type QuestionBlock,
  RECORD_KINDS,
  holdsWords,
  owedWords,
  readDecisionRecord,
  withAnswer,
  withApplied,
  withBatchQuestion,
  withCarried,
  withDecision,
  withNoBatch,
  withQuestion,
  withReversal,
  withStep,
  withStepTaken,
} from "./decision-record-text";
export {
  type ModelsRow,
  type RecommendsLine,
  type RouteChange,
  type RouteJudgment,
  type RouteRows,
  ModelsRowRefusal,
  chosenModels,
  declaredBranch,
  groundsSaid,
  modelsOf,
  modelsValue,
  routeRecommends,
  routeRows,
  routeUnread,
  routingAnswer,
  withBranch,
  withModels,
  withRoute,
  withRouteJudgment,
} from "./routing-declaration";

/** The record's file name, in the work item's directory. */
export const RECORD_FILE = "decisions.md";
/** The file name of a work item's routing declaration, in its directory. */
export const ROUTING_FILE = "routing.md";

// ---------------------------------------------------------------------------
// The work item's directory.

/** A file's text, or null where it is not read: where none stands, and where `repositoryFileText` refuses what stands, a link and a file over its bound among it. */
function textOf(file: string): string | null {
  try {
    return repositoryFileText(file);
  } catch {
    return null;
  }
}

/**
 * Every directory under a worktree's `<root>/threads/` whose `routing.md`
 * names the branch in its `Branch` row, in the order of their names. None
 * where the worktree holds no records root, and none where `branch` is null,
 * for a work item with no branch yet: `declaredBranch` gives null for a
 * routing it refuses, and such a routing is no work item's. It reads the
 * working tree, committed or not. A `routing.md` that is a link, that is no
 * plain file, or that holds more than `REPOSITORY_FILE_BYTES` names no branch here, though
 * the check reads it: the daemon reads each one in its pass, from a checkout
 * it did not write.
 */
export function workItemDirectories(worktree: string, branch: string | null): string[] {
  if (branch === null) return [];
  const root = rootOf(worktree);
  if (root === null) return [];
  const threads = join(worktree, root, "threads");
  let names: string[];
  try {
    names = readdirSync(threads).sort();
  } catch {
    return [];
  }
  return names
    .filter((name) => {
      const text = textOf(join(threads, name, ROUTING_FILE));
      return text !== null && declaredBranch(text) === branch;
    })
    .map((name) => join(threads, name));
}

/**
 * The work item's directory in a worktree: the one of `workItemDirectories`.
 * Null where none names the branch, where more than one does, and where the
 * worktree holds no records root, which is how the pull request check reads
 * it (`pr-check/lib/routing.py#item_dir`).
 */
export function workItemDirectory(worktree: string, branch: string | null): string | null {
  const naming = workItemDirectories(worktree, branch);
  const [only] = naming;
  return naming.length === 1 && only !== undefined ? only : null;
}

/** What a record the module creates opens with. */
function head(workItem: string): string {
  return [
    `# Decisions and questions: ${workItem}`,
    "",
    "Each `iadd` block below is one decision made for this work item without asking the person, one question of its batch or one it was parked with, one step left for the person, or the one block that says its batch held no question. A line outside a block is prose.",
    "",
  ].join("\n");
}

/**
 * The text of the record of the work item's directory as the change leaves
 * it, beside the text that stood, or null where none stood, and writes
 * nothing. Where no record stands, the change is given the head of a new
 * one. A record that stands and cannot be read throws: one that is a link,
 * one that is no plain file and one over `REPOSITORY_FILE_BYTES` among them,
 * as `repositoryFileText` refuses each. It throws what the change throws.
 */
export function changedRecord(directory: string, change: (text: string) => string): { before: string | null; after: string } {
  const before = repositoryFileText(join(directory, RECORD_FILE));
  return { before, after: change(before ?? head(basename(directory))) };
}

/**
 * Reads the record of the work item's directory, a folder of the worktree,
 * applies the change and puts the whole file back, then returns the record
 * as it now reads (`changedRecord`). A record that stands and cannot be read
 * throws, and is left as it is, so a write never replaces a link it read
 * with a file. The write goes
 * through `record-writer.ts#writeRecordFile`, which throws, with nothing
 * written, where the directory or a folder above it is a link or a link
 * stands at the partial file's path. The write's rename does replace a link
 * put at the record's path after the writer's check. A change that throws
 * leaves the file as it is, and creates none.
 */
export function writeRecord(worktree: string, directory: string, change: (text: string) => string): DecisionRecord {
  const { before, after } = changedRecord(directory, change);
  if (after !== before) writeRecordFile(worktree, join(directory, RECORD_FILE), after);
  return readDecisionRecord(after);
}
