// The person's word on a chain that waits (`Chain.waits`), decided from what
// the word's subject (`daemon-wait-word.ts#WaitWordSubject`) reads. For a
// build's start without work it waits for: whether the word is taken at its
// worktree's turn, and what it writes into the plan's block and into
// `routing.md`. For a stop of a chain that rests on that work or on its
// request's hold: the chain it stores. Each function takes what the subject read. None of them
// writes, commits, starts a chain or sends a message: the subject keeps each
// of those acts, and their order.
import type { Chain } from "../shared/protocol-chain";
import type { PullRequest } from "../shared/protocol-github";
import { endingMerge } from "../shared/work-item-reads";
import { FRAME_FOLDER, PLAN_FILE } from "./chain/record-names";
import { cutText, joinedWithAnd } from "./daemon-text";
import { ROUTING_FILE } from "./decision-record";
import { restsOnWork } from "./prerequisite-hold";
import { PrerequisitesUnread, planUnreadSays, readPrerequisites, withoutPrerequisites } from "./prerequisites-record";
import { restingOnHold, waitedSays } from "./request-hold";
import { withWordInView } from "./routing-declaration";
import type { Refused } from "./word-taken";
import { type WhatRuns, owedWaits } from "./word-tries";

/** What every refusal opens with: a word refused leaves the files, the branch and the chain as they stood. */
const NOTHING_WRITTEN = "Nothing was written";

/** Why a word on a chain that does not rest on the work its build is built after is refused, as on one that started while the person wrote it. */
export const NOT_WAITING_SAYS = `${NOTHING_WRITTEN}: the chain does not wait for the work its build is built after.`;

/** A person's word that a build starts without work it waits for, as a client asks it: each issue once, in the order given, and the grounds, their ends trimmed and cut at the length the lists carry. */
export interface StartWithout {
  workItemId: number;
  issues: number[];
  grounds: string;
}

/** The word a client's `startBuildWithout` asks, or the sentence it is refused with: where it names no work item, where its grounds are empty once their ends are trimmed, and where it names no issue, or a value that is no issue's number. */
export function startWithoutAsked(message: { workItemId: unknown; issues: unknown; grounds: unknown }): Refused | StartWithout {
  const { workItemId, issues, grounds } = message;
  if (typeof workItemId !== "number") return { refused: `${NOTHING_WRITTEN}: the word names no work item.` };
  const said = typeof grounds === "string" ? cutText(grounds.trim()) : "";
  if (said === "") return { refused: `${NOTHING_WRITTEN}: say why the build starts without that work.` };
  const named: unknown[] = Array.isArray(issues) ? issues : [];
  if (named.length === 0 || !named.every((issue): issue is number => Number.isSafeInteger(issue) && (issue as number) > 0)) return { refused: `${NOTHING_WRITTEN}: name each issue the build starts without.` };
  return { workItemId, issues: [...new Set(named)], grounds: said };
}

/** A work item as a word on its chain's wait reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface WaitItem {
  archivedAt: number | null;
  chain: Chain | null;
  pullRequest: Pick<PullRequest, "number" | "state"> | null;
}

/** The number of the pull request whose merge ended a work item's wait (`work-item-reads.ts#endingMerge`), the reading the window draws the place of the wait by, or null where none did, and for an archived work item, which each word refuses with a sentence of its own. */
function mergedNumber(item: WaitItem | undefined): number | null {
  return item?.archivedAt === null ? (endingMerge(item)?.number ?? null) : null;
}

/** What the word's turn reads of its work item, each where `startWithoutTurn` asks for it. */
export interface WaitTurnReads<H extends { item: WaitItem & { branch: string | null } }> {
  /** Why nothing runs in the work item now, or null where something can (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), which names an id the store lists none under. */
  whyNoRun: () => string | null;
  /** The work item with its repository, as the store holds it now. */
  workItem: () => H | undefined;
  /** Whether a run of the work item's chain stands. */
  chainRuns: () => boolean;
  /** What runs in the work item (`daemon-work-items.ts#WorkItemsSubject.whatRuns`). */
  whatRuns: (item: H["item"]) => WhatRuns;
}

/**
 * Whether a word is taken now, with the work item and its branch. It refuses
 * with the first of these that holds: the pull request of a work item that is
 * not archived merged and its chain does not run, which leaves no build to
 * start (`mergedNumber`); nothing can run in the work item, with why; its
 * chain does not rest on the work its build is built after, or a run
 * of it stands (`prerequisite-hold.ts#restsOnWork`, the test the hold's own
 * turn takes a chain by); the work item has no branch; and what holds a change
 * of the work item's route holds (`word-tries.ts#owedWaits`), a working
 * session or an agent it started, a pane's stage or a gate of the worktree. The subject asks it at
 * the word's turn and again after its last read of git, since each can change
 * while git answers.
 */
export function startWithoutTurn<H extends { item: WaitItem & { branch: string | null } }>(reads: WaitTurnReads<H>): Refused | { held: H; branch: string; chain: Chain } {
  const held = reads.workItem();
  const merged = mergedNumber(held?.item);
  if (merged !== null) return { refused: `${NOTHING_WRITTEN}: the work item's pull request #${String(merged)} merged, so no build of it is left to start.` };
  const gone = reads.whyNoRun();
  if (gone !== null) return { refused: `${NOTHING_WRITTEN}: ${gone}.` };
  const chain = held?.item.chain ?? null;
  if (held === undefined || chain === null || !restsOnWork(held.item) || reads.chainRuns()) return { refused: NOT_WAITING_SAYS };
  const { branch } = held.item;
  if (branch === null) return { refused: `${NOTHING_WRITTEN}: the work item has no branch yet.` };
  const holds = owedWaits("route", reads.whatRuns(held.item), undefined);
  if (holds !== null) return { refused: `${NOTHING_WRITTEN}: ${holds.why}. Start the build without that work once that has ended.` };
  return { held, branch, chain };
}

/** Why the worktree takes no commit of the word now (`worktree-stands.ts#whyNoCommit`), or null where it does. */
export function noCommitForWord(why: string | null): string | null {
  return why === null ? null : `${NOTHING_WRITTEN}: ${why}.`;
}

/** The refusal of a word where the plan or the routing, each by its path from the worktree's top, holds a change no commit holds: the word's commit would take that change with it. */
export function looseSays(paths: readonly string[]): string {
  return `${NOTHING_WRITTEN}: ${joinedWithAnd(paths)} ${paths.length === 1 ? "holds" : "hold"} a change no commit holds. Commit it or take it back first.`;
}

/**
 * The refusal of a word whose commit git refused, with git's reason. Each file
 * stands as it stood before the word but for those of `left`: a file another
 * program or a person wrote in while the commit ran, as a hook that rewrites
 * it before it refuses, and one that could not be written back. Such a file
 * can still hold the word's change, so the refusal names it with that change
 * (`wordWritten`), which the person undoes.
 */
export function commitRefusedSays(why: string, left: readonly { path: string; holds: string }[] = []): string {
  if (left.length === 0) return `The build was not started without that work, since the commit that records it failed: ${why.trim()}`;
  const [them, stand, files] = left.length === 1 ? ["it", "it stands", "the file"] : ["them", "they stand", "the files"];
  // Git's reason stands last, since it can take several lines and end with no full stop.
  return `The build was not started without that work. ${joinedWithAnd(left.map(({ path }) => path))} changed while the commit that records it ran, or could not be written back, so Owlery left ${them} as ${stand}. Owlery's own change can still stand there: ${left.map(({ path, holds }) => `in ${path}, ${holds}`).join("; ")}. Undo that change, or take ${files} back, before you commit. The commit failed: ${why.trim()}`;
}

/** The two files of a work item's directory a word writes, each with its path from the worktree's top. */
export interface WordFiles {
  plan: { path: string; text: string };
  routing: { path: string; text: string };
}

/**
 * The two texts a word writes, from the texts the branch's head holds: the
 * plan with the issues taken out of its block, whose other issues stay, one
 * that merged among them (`prerequisites-record.ts#withoutPrerequisites`), and
 * the routing with one line under *Why this way* that names the issues taken
 * out, in the block's order, the day and the grounds
 * (`routing-declaration.ts#withWordInView`). It refuses where the plan's block
 * does not read; where the word names an issue the block does not name; where
 * it names one the chain's list (`Chain.waitsFor`) no longer holds, as one
 * that merged since the person read the list, since the record would then say
 * that the build did not wait for work it holds; and where the routing cannot
 * take the line. `holds` says of each file what the word changes in it, in
 * the file's own words.
 */
export function wordWritten(word: Pick<StartWithout, "issues" | "grounds">, files: WordFiles, waitsFor: Chain["waitsFor"], day: string): Refused | { plan: string; routing: string; holds: { plan: string; routing: string } } {
  let named: number[];
  try {
    named = readPrerequisites(files.plan.text);
  } catch (error) {
    if (!(error instanceof PrerequisitesUnread)) throw error;
    return { refused: `${NOTHING_WRITTEN}: ${planUnreadSays(files.plan.path, error)}.` };
  }
  const listed = (issues: readonly number[]): string => joinedWithAnd(issues.map((issue) => `#${String(issue)}`));
  const unnamed = word.issues.filter((issue) => !named.includes(issue));
  if (unnamed.length > 0) return { refused: `${NOTHING_WRITTEN}: ${files.plan.path} does not name ${listed(unnamed)} among the work its build is built after.` };
  const passed = waitsFor === undefined ? [] : word.issues.filter((issue) => !waitsFor.some((each) => each.issue === issue));
  if (passed.length > 0) return { refused: `${NOTHING_WRITTEN}: the build does not wait for ${listed(passed)}.` };
  const freed = named.filter((issue) => word.issues.includes(issue));
  const words = `the build starts without waiting for ${listed(freed)}`;
  const block = (issues: readonly number[]): string => `"build-after: ${issues.length === 0 ? "none" : issues.map((issue) => `#${String(issue)}`).join(" ")}"`;
  const holds = {
    plan: `the line ${block(named.filter((issue) => !freed.includes(issue)))}, which read ${block(named)} before`,
    routing: `the line that opens "Changed ${day} by the person, in the work item's view: ${words}."`,
  };
  try {
    return { plan: withoutPrerequisites(files.plan.text, freed), routing: withWordInView(files.routing.text, words, word.grounds, day), holds };
  } catch (error) {
    return { refused: `${NOTHING_WRITTEN}: ${files.routing.path} cannot take the word: ${(error instanceof Error ? error.message : String(error)).replace(/[.\s]+$/u, "")}.` };
  }
}

/** The paths of the plan and the routing of a work item's directory, from the worktree's top, given the directory's own. */
export function wordPaths(inside: string): { plan: string; routing: string } {
  return { plan: `${inside}/${FRAME_FOLDER}/${PLAN_FILE}`, routing: `${inside}/${ROUTING_FILE}` };
}

/** Why a stop of a chain that rests on neither wait is refused, as of one that started while the person pressed. */
export const NOTHING_TO_STOP_SAYS = "Nothing was stopped: the chain waits neither for its request nor for the work its build is built after.";

/**
 * The chain a person's stop stores, or the sentence the stop is refused with,
 * from the work item as the store holds it and whether a run of its chain
 * stands. It takes a chain of a work item that is not archived, that no run
 * works, and that rests on the work its build is built after
 * (`prerequisite-hold.ts#restsOnWork`) or on its request's hold
 * (`request-hold.ts#restingOnHold`). The chain is `stopped`, at the time
 * given, and keeps its stages, the mark of a person's stop
 * (`Chain.stoppedByPerson`) and no mark of the rest, so neither hold's turn
 * finds it. Its sentence says that a person stopped it, the day, and what it
 * waited for: each issue of `Chain.waitsFor`, or what the request's hold
 * said. Where a merge ended the wait (`mergedNumber`), the stop is refused
 * with the merge, since the end of that wait starts nothing. What works in the
 * worktree is not asked, since the stop writes the
 * store alone and no session reads the chain there.
 */
export function waitStopped(item: WaitItem | undefined, runs: boolean, now: number, day: string): Refused | Chain {
  const merged = mergedNumber(item);
  if (merged !== null) return { refused: `Nothing was stopped: the work item's pull request #${String(merged)} merged, so no chain of it waits to start.` };
  const chain = item?.chain ?? null;
  if (item === undefined || chain === null || runs || item.archivedAt !== null) return { refused: NOTHING_TO_STOP_SAYS };
  const onWork = restsOnWork(item);
  if (!onWork && restingOnHold(chain) === undefined) return { refused: NOTHING_TO_STOP_SAYS };
  const issues = (chain.waitsFor ?? []).map(({ issue }) => `#${String(issue)}`);
  const waited = onWork ? `It waited for the work its build is built after${issues.length === 0 ? "" : `: ${joinedWithAnd(issues)}`}.` : waitedSays(chain.says);
  return { state: "stopped", says: `A person stopped the chain on ${day}. ${waited}`, stages: chain.stages, since: now, stoppedByPerson: true };
}
