// What came back from a work item's pull request on its way back (#72, H4):
// the handed sections of the batch records of `trail/comments/` that the
// commits of a way back added, each a failed check or a comment handed from
// the pull request (`comment-batch.ts`, H2 of #72 and H4 of #71), with its
// close. The daemon reads it where it reads the inspection at a branch's head
// (`daemon-reads.ts#ReadsSubject.readBranch`), and the inspection sheet's
// reader reads the way back of each earlier inspection through
// `handedBetween`, each event with the commit that fixed it or the crafter's
// answer (H5). The worktree gives one thing, the place of the work item's
// directory, which `decision-record.ts#workItemDirectory` finds, as
// `inspection-state.ts` finds it; every record is read as a commit holds it,
// so a record written and not committed says nothing. A batch of the
// person's own line comments holds no handed section, and a commit by hand
// holds no batch, so neither gives an event.
//
// It stores nothing.
import { join, relative } from "node:path";
import type { CameBackEvent, CameBackFix } from "../shared/protocol-back-records";
import type { Inspection } from "../shared/protocol-chain";
import type { CameBack } from "../shared/protocol-work-item";
import { COMMENTS_FOLDER, batchNumber } from "./chain/record-names";
import { INSPECTION_FILE, readInspection } from "./inspection-records";
import { type BatchCommentRead, handedAuthor, readBatchRecord } from "./comment-batch";
import { commitNamed, commitsNamed, fileAt, filesAt, holdsCommit } from "./commit-reads";

/** A path of git's, from the worktree's top, with `/` between its parts. */
function gitPath(...parts: string[]): string {
  return join(...parts).split("\\").join("/");
}

/** The batch records a commit holds in the folder, the lowest batch first, each by its number and its path. */
async function batchFiles(worktree: string, commit: string, folder: string): Promise<{ batch: number; path: string }[]> {
  const numbered = (await filesAt(worktree, commit, folder)).flatMap((path) => {
    const batch = batchNumber(path.slice(path.lastIndexOf("/") + 1));
    return batch === null ? [] : [{ batch, path }];
  });
  return numbered.sort((a, b) => a.batch - b.batch);
}

/** A handed section as an event of what came back with its fix, or null where the section is one of the person's own line comments. A close other than `fixed` reads as `rejected`, with its answer. */
function fixOf(comment: BatchCommentRead, batch: number): CameBackFix | null {
  if (!comment.handed) return null;
  const { close } = comment;
  const fixed = close?.verdict === "fixed";
  const fix = { batch, close: close === null ? "open" : fixed ? "fixed" : "rejected", commit: fixed ? close.commit : null, answer: close !== null && !fixed ? close.answer : null } as const;
  if (comment.check !== null) return { kind: "check", name: comment.check.name, ...fix };
  return { kind: "comment", name: handedAuthor(comment.body), ...fix };
}

/** An event of what came back without its fix, as a work item carries it (H4). */
function eventOf({ kind, name, batch, close }: CameBackFix): CameBackEvent {
  return { kind, name, batch, close };
}

/**
 * The handed sections of the batch records of the work item's directory,
 * `place` from the worktree's top, that the commit `to` holds and the commit
 * `from` does not, so the records a commit after `from` up to `to` added, each
 * read as `at` holds it, with its close and its fix there: the lowest batch
 * first, each batch in its record's order. A record `at` does not hold is read
 * as `to` holds it. A record the reader refuses a line of gives no section,
 * and the log says which record and why. It throws what git throws.
 */
export async function handedBetween(worktree: string, place: string, from: string, to: string, at: string = to): Promise<CameBackFix[]> {
  const folder = gitPath(place, COMMENTS_FOLDER);
  const before = new Set((await batchFiles(worktree, from, folder)).map(({ path }) => path));
  const events: CameBackFix[] = [];
  for (const { batch, path } of await batchFiles(worktree, to, folder)) {
    if (before.has(path)) continue;
    const record = readBatchRecord((await fileAt(worktree, at, path)) ?? (await fileAt(worktree, to, path)) ?? "");
    const [refused] = record.refusals;
    if (refused !== undefined) {
      console.error(`the batch record ${path} at ${at.slice(0, 7)} gives nothing that came back: the reader refuses line ${String(refused.line)}: ${refused.why}`);
      continue;
    }
    events.push(...record.comments.flatMap((comment) => fixOf(comment, batch) ?? []));
  }
  return events;
}

/**
 * The commit of the cleared verdict before the newest of the inspection the
 * commit `head` holds in the directory: of the verdict blocks before the
 * newest, the newest that clears and names a commit the repository holds and
 * the head holds, whole. Null where the head holds no inspection, the reader
 * refuses a line of it, or no such block stands.
 */
async function clearedBefore(worktree: string, place: string, head: string): Promise<string | null> {
  const text = await fileAt(worktree, head, gitPath(place, INSPECTION_FILE));
  const inspection = text === null ? null : readInspection(text);
  if (inspection === null || inspection.refusals.length > 0) return null;
  const earlier = inspection.verdicts.slice(0, -1).filter((verdict) => verdict.is === "cleared");
  const named = await commitsNamed(worktree, earlier.map(({ commit }) => commit));
  for (const verdict of earlier.reverse()) {
    const commit = named.get(verdict.commit) ?? null;
    if (commit !== null && (await holdsCommit(worktree, head, commit))) return commit;
  }
  return null;
}

/**
 * What came back on the way back of the work item's directory, a folder of
 * the worktree, at the commit `head`, given the inspection the daemon read
 * there (`inspection-state.ts#workItemInspection`), read by the first of
 * these that holds (#72, H4, W5):
 *
 * - No inspection stands, as where the newest verdict withheld or left
 *   undecided: the handed sections of the batch records a commit added after
 *   the commit that the newest of the earlier verdicts clearing a commit the
 *   head holds names (`clearedBefore`), and `cleared` null, so the line of a
 *   way back whose new inspection stopped its chain still names what came
 *   back (W11). Null where no such verdict stands, as where the head holds no
 *   inspection or no verdict before the newest cleared.
 * - The inspection lapsed: the handed sections of the batch records a commit
 *   after its cleared commit added (`handedBetween`), and `cleared` null.
 *   Null where the repository or the head does not hold that commit.
 * - The inspection is cleared: the handed sections of the batch records a
 *   commit added that the cleared commit holds and that stands after the
 *   commit of the cleared verdict before it (`clearedBefore`), read at the
 *   head, and `cleared` the cleared commit. Null where no such verdict stands,
 *   so a first inspection had no way back.
 *
 * Null as well where no handed section stands. It throws what git throws.
 */
export async function cameBackAt(worktree: string, directory: string, head: string, inspection: Inspection | null): Promise<CameBack | null> {
  const place = relative(worktree, directory);
  if (inspection === null) {
    const from = await clearedBefore(worktree, place, head);
    if (from === null) return null;
    const events = (await handedBetween(worktree, place, from, head)).map(eventOf);
    return events.length === 0 ? null : { events, cleared: null };
  }
  const commit = await commitNamed(worktree, inspection.commit);
  if (commit === null || !(await holdsCommit(worktree, head, commit))) return null;
  if (inspection.state === "lapsed") {
    const events = (await handedBetween(worktree, place, commit, head)).map(eventOf);
    return events.length === 0 ? null : { events, cleared: null };
  }
  const before = await clearedBefore(worktree, place, head);
  if (before === null) return null;
  const events = (await handedBetween(worktree, place, before, commit, head)).map(eventOf);
  return events.length === 0 ? null : { events, cleared: commit };
}
