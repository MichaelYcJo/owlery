// The person's own git acts in a work item's Changes tab, and the person's
// save of a file in its Files tab, decided from what the subject of those
// acts (`daemon-hand-git.ts#HandGitSubject`) reads: whether a request to
// stage or unstage is taken, whether a commit's message is taken, whether an
// act is taken at its worktree's turn from why nothing runs in the work
// item, its branch and what runs there, why a hand act is held now as the
// lists carry it, and the sentence of why the worktree cannot take a commit
// in the act's words. Each function
// takes what the subject read, and each read it takes in the worktree's turn
// as a function it calls at the point and in the order the subject read it
// before the decisions stood here. None of them reads git, writes the index,
// commits, pushes or sends a message: the subject keeps each of those acts,
// the worktree's turn they run in, and their order.
import type { DiffHunk, DiffLine } from "../shared/protocol-diff";
import type { IndexAct } from "../shared/protocol-hand-git";
import { type WhatRuns, owedWaits } from "./word-tries";

/** A person's git act: a file or one hunk staged or unstaged, the index committed, the branch pushed, or a file of the Files tab saved. */
export type HandAct = IndexAct | "commit" | "push" | "save";

/** The words of what each act did not do, and of the act in a sentence that asks for it again once what holds it has ended, or null for the push, which nothing that runs holds. */
export const ACT_WORDS: Readonly<Record<HandAct, { notDone: string; again: string | null }>> = {
  stage: { notDone: "Nothing was staged", again: "Stage it" },
  unstage: { notDone: "Nothing was unstaged", again: "Unstage it" },
  commit: { notDone: "Nothing was committed", again: "Commit" },
  push: { notDone: "Nothing was pushed", again: null },
  save: { notDone: "Nothing was saved", again: "Save it" },
};

/** A clause as a sentence of its own: its first letter upper-cased, and a period after it. */
export function sentenceOf(clause: string): string {
  return `${clause.charAt(0).toUpperCase()}${clause.slice(1)}.`;
}

/** What a hunk's line is read as, its numbers aside, which the act does not compare. */
const LINE_KINDS: ReadonlySet<unknown> = new Set<DiffLine["kind"]>(["context", "added", "removed"]);

/** Whether a client's path names a place inside a worktree by its path from the worktree's top, as a read of the Changes tab takes one (`daemon-diffs.ts`). */
function insideWorktree(path: unknown): path is string {
  return typeof path === "string" && path !== "" && !path.split("/").some((part) => part === "" || part === "." || part === "..");
}

/** A count of a hunk's `@@` line: a whole number, not negative. */
const counted = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;

/** The hunk a client named, as whatever arrived: a hunk of the Changes tab's form (`protocol-diff.ts#DiffHunk`), null for the whole file, or undefined for anything else. */
function hunkOf(value: unknown): DiffHunk | null | undefined {
  if (value === null) return null;
  if (typeof value !== "object") return undefined;
  const { header, oldStart, oldLines, newStart, newLines, lines } = value as Record<string, unknown>;
  if (typeof header !== "string" || !counted(oldStart) || !counted(oldLines) || !counted(newStart) || !counted(newLines) || !Array.isArray(lines)) return undefined;
  const read: DiffLine[] = [];
  for (const line of lines as unknown[]) {
    if (typeof line !== "object" || line === null) return undefined;
    const { kind, text, noNewline } = line as Record<string, unknown>;
    if (!LINE_KINDS.has(kind) || typeof text !== "string" || (noNewline !== undefined && noNewline !== true)) return undefined;
    read.push({ kind: kind as DiffLine["kind"], text, old: null, new: null, ...(noNewline === true ? { noNewline: true as const } : {}) });
  }
  return { header, oldStart, oldLines, newStart, newLines, lines: read };
}

/** A request to stage or unstage, taken with its act, its path and its hunk, or null for the whole file, or refused with the sentence the client is sent. */
export type IndexRequestTaken = { refused: string } | { act: IndexAct; path: string; hunk: DiffHunk | null };

/**
 * Whether a client's `changeIndex` request is taken: its act, its path and
 * its hunk, each as whatever arrived. It refuses with the first of these
 * that holds: an act that is neither `stage` nor `unstage`; a path that names
 * no place inside the worktree by its path from the worktree's top, as an
 * empty path, an absolute one or one with an empty, `.` or `..` part does
 * not; and a hunk that is neither null nor of the Changes tab's form, whose
 * line numbers the hunk taken leaves out.
 */
export function indexRequestTaken(request: { act: unknown; path: unknown; hunk: unknown }): IndexRequestTaken {
  const { act, path } = request;
  if (act !== "stage" && act !== "unstage") return { refused: `Owlery knows no index act ${JSON.stringify(act)}: it stages and unstages.` };
  if (!insideWorktree(path)) return { refused: `Owlery stages a file only by its path inside the work item's worktree, and \`${String(path)}\` is no such path.` };
  const hunk = hunkOf(request.hunk);
  if (hunk === undefined) return { refused: "The request names no hunk as the Changes tab reads one, nor null for the whole file." };
  return { act, path, hunk };
}

/** A commit's message taken, or refused with the sentence the client is sent. */
export type CommitMessageTaken = { refused: string } | { message: string };

/** Whether a client's `commitStaged` request carries a message: text, whatever it holds, since an empty one is the commit's own refusal (`hand-commit.ts#commitStaged`). */
export function commitMessageTaken(message: unknown): CommitMessageTaken {
  return typeof message === "string" ? { message } : { refused: `${ACT_WORDS.commit.notDone}: the request carries no message.` };
}

/** What an act's turn reads, each where `actTurn` asks for it, so a read follows every check before it as it did in the subject. */
export interface TurnReads<H extends { item: { branch: string | null } }> {
  /** Why nothing runs in the work item now, or null where something can (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), which names an id the store lists none under. */
  whyNoRun: () => string | null;
  /** The work item with its repository, as the store holds it now (`repositories.ts#RepositoryStore.workItem`). */
  workItem: () => H | undefined;
  /** What runs in the work item, as a try of a person's change of its route weighs it (`daemon-work-items.ts#WorkItemsSubject.whatRuns`). */
  whatRuns: (item: H["item"]) => WhatRuns;
}

/** An act taken at its worktree's turn, with the work item and its branch, or refused with the sentence the client is sent. */
export type ActTurn<H> = { refused: string } | { held: H & { item: { branch: string } } };

/**
 * Whether an act is taken at its worktree's turn, which came after every act
 * and commit asked for there before it. It refuses, in the act's words, with
 * the first of these that holds: nothing runs in the work item, with why;
 * the work item has no branch; and, for every act but the push, what holds a
 * change of the work item's route holds (`word-tries.ts#owedWaits`), with
 * the act in a sentence that asks for it again once that has ended. A push
 * sends commits that stand, so it reads nothing of what runs.
 */
export function actTurn<H extends { item: { branch: string | null } }>(act: Exclude<HandAct, "save">, reads: TurnReads<H>): ActTurn<H> {
  const { notDone, again } = ACT_WORDS[act];
  const why = reads.whyNoRun();
  if (why !== null) return { refused: `${notDone}: ${why}.` };
  const held = reads.workItem();
  // `whyNoRun` names an id the store does not list, so only a work item with no branch is left here.
  if (held?.item.branch == null) return { refused: `${notDone}: the work item has no branch yet.` };
  if (again !== null) {
    const holds = owedWaits("route", reads.whatRuns(held.item), undefined);
    if (holds !== null) return { refused: `${notDone}: ${holds.why}. ${again} once that has ended.` };
  }
  return { held: held as H & { item: { branch: string } } };
}

/**
 * Whether a save of a file is taken at its worktree's turn, which came after
 * every act and commit asked for there before it. It refuses, in the save's
 * words, with the first of these that holds: nothing runs in the work item,
 * with why; and what holds a change of the work item's route holds
 * (`word-tries.ts#owedWaits`), with the save in a sentence that asks for it
 * again once that has ended. A work item with no branch is taken: only a
 * save that commits needs one (`hand-save.ts#saveFile`). The reason is the
 * one `handHeldWhy` gives the lists.
 */
export function saveTurn<H extends { item: { branch: string | null } }>(reads: TurnReads<H>): { refused: string } | { held: H } {
  const { notDone, again } = ACT_WORDS.save;
  const why = reads.whyNoRun();
  if (why !== null) return { refused: `${notDone}: ${why}.` };
  const held = reads.workItem();
  // `whyNoRun` names an id the store does not list, so the store lists this one.
  if (held === undefined) return { refused: `${notDone}: the work item is gone.` };
  const holds = owedWaits("route", reads.whatRuns(held.item), undefined);
  if (holds !== null) return { refused: `${notDone}: ${holds.why}. ${again ?? ""} once that has ended.` };
  return { held };
}

/**
 * Why a hand act that changes the worktree is held now, as the lists carry
 * it (`WorkItem.handHeld`), or null where none is: why nothing runs in the
 * work item, and otherwise what holds a change of its route
 * (`word-tries.ts#owedWaits`), each the reason `saveTurn` refuses a save
 * with, as a sentence of its own. What runs is read only where something
 * can run.
 */
export function handHeldWhy(whyNoRun: string | null, runs: () => WhatRuns): string | null {
  const why = whyNoRun ?? owedWaits("route", runs(), undefined)?.why ?? null;
  return why === null ? null : sentenceOf(why);
}

/** The sentence of why the worktree cannot take a commit on its branch (`worktree-stands.ts#whyNoCommit`), in the act's words, or null where it can. */
export function whyNoCommitSays(act: HandAct, stands: string | null): string | null {
  return stands === null ? null : `${ACT_WORDS[act].notDone}: ${stands}.`;
}
