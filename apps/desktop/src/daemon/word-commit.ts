// The commit of the person's words, and of the branch's new name in the work
// item's `routing.md`, decided from what the word's subject
// (`daemon-word.ts#WordSubject.commitOwed`, `byChain`) reads: whether the name is owed,
// what the commit's turn does before what is owed is read and after it, what
// the chain does with the name and the words it commits itself, and what the commit writes once git has said whether the routing is owed: its
// paths, its subject and its trailer. Each function takes what the subject read, and each read it takes
// later as a function it calls at the point and in the order the subject read
// it before the decisions stood here. None of them writes, commits, starts a
// command or sends a message: the subject keeps each of those acts, and their
// order.
import { basename, join, relative } from "node:path";
import { FRAME_FOLDER, ROUTING_TRAILER } from "./chain/record-names";
import { RECORD_FILE, ROUTING_FILE } from "./decision-record";
import type { OwedWords } from "./decision-record-text";
import { QUESTIONS_FILE } from "./frame-answers";
import { declaredBranch } from "./routing-declaration";
import { type WhatRuns, tryHeld } from "./word-tries";

/** The subject of the commit of the branch's new name in the work item's `routing.md`, where no word of the person's is owed beside it. */
export const RENAMED_ROUTING_SUBJECT = "chore: name the renamed branch in the work item's routing";

/** Whether the commit of the branch's new name is owed, from the `routing.md` of the work item's directory as HEAD holds it, or null where HEAD holds none, and the work item's branch: where that file declares another branch. The caller finds the directory by the branch its `routing.md` in the worktree names (`decision-record.ts#workItemDirectory`), so that file names the work item's. */
export function nameOwed(committed: string | null, branch: string | null): boolean {
  const declared = committed === null ? null : declaredBranch(committed);
  return declared !== null && branch !== null && declared !== branch;
}

/** The subject of the commit of the person's words a record owes: one reversal alone names its decision, answers alone are the answers, with the work item's routing where the commit holds it too, one step taken alone names its step, and anything else is the person's word. The routing is named, and not a route the person chose, since the commit carries every change of it that Owlery itself made (`own-routing.ts#routingStands`): a route answer, and a judgment of the route or a rename's `Branch` row that no commit holds yet. */
export function wordSubject({ reversed, answered, taken }: OwedWords, routed = false): string {
  const [only] = reversed;
  const [step] = taken;
  if (answered.length === 0 && taken.length === 0 && reversed.length === 1 && only !== undefined && !routed) return `chore: record the person's reversal of decision ${String(only)}`;
  if (reversed.length === 0 && taken.length === 0) return routed ? "chore: record the person's answers and the work item's routing" : "chore: record the person's answers";
  if (reversed.length === 0 && answered.length === 0 && taken.length === 1 && step !== undefined && !routed) return `chore: record that the person took step ${String(step)}`;
  return "chore: record the person's word";
}

/** How many words of the person's a record owes. */
export function owedCount({ reversed, answered, taken }: OwedWords): number {
  return reversed.length + answered.length + taken.length;
}

/** The work item the commit's turn reads what is owed of, given the work item as the store holds it at the turn: null, with nothing read, where the store holds none, where it is archived, and where nothing starts in it, which `whyNoRun` says (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`) and which is asked only of a work item that is not archived. */
export function wordTurnOpens<H extends { item: { archivedAt: number | null } }>(held: H | undefined, whyNoRun: () => string | null): H | null {
  if (!held || held.item.archivedAt !== null || whyNoRun() !== null) return null;
  return held;
}

/**
 * What the commit's turn does once it read what the work item owes: `none`
 * where nothing is owed, where the work item has no directory of its own and
 * where it has no branch yet, which has no directory either
 * (`decision-record.ts#workItemDirectory`); `held` where its chain runs or a
 * session of it, or an agent it started, works (`word-tries.ts#tryHeld`), so what is owed waits: a
 * running chain commits the name itself at the top of its turn and the words
 * before a build (`nameTurn`), and each stage's commit carries the record; and `due` otherwise, with the reading, the directory and the
 * branch. What runs is read only where something is owed and the work item
 * has a directory and a branch.
 */
export type WordTurn<R> = { is: "none" } | { is: "held" } | { is: "due"; read: R; directory: string; branch: string };

/** What the commit's turn does once it read what the work item owes (`WordTurn`), from that reading, or null where nothing is owed, the work item's branch, the directory of its own as the turn read it after the reading, and what runs in it. */
export function wordTurn<R extends { words: OwedWords }>(read: R | null, branch: string | null, directory: string | null, runs: () => WhatRuns): WordTurn<R> {
  if (read === null || directory === null || branch === null) return { is: "none" };
  if (tryHeld("words", runs())) return { is: "held" };
  return { is: "due", read, directory, branch };
}

/** What the chain does with what it commits itself, the branch's new name at the top of its turn or the person's words before a build: it goes on where none waits, reads its turn again where a session of the work item, or an agent it started, works, which it then waits for, or makes the commit. */
export type NameTurn = { is: "goes on" } | { is: "turns" } | { is: "due"; directory: string; branch: string };

/** What the chain does with the branch's new name or the person's words (`NameTurn`), from whether what it asks for is owed, the work item's branch, the directory of its own, and what runs in it, read only where it is owed. The chain's own run holds nothing here, since the chain is what asks. */
export function nameTurn(owed: boolean, branch: string | null, directory: string | null, runs: () => WhatRuns): NameTurn {
  if (!owed || directory === null || branch === null) return { is: "goes on" };
  return tryHeld("words", { ...runs(), chain: false }) ? { is: "turns" } : { is: "due", directory, branch };
}

/** Why the chain stops where the commit of the branch's new name failed, from the worktree, the work item's directory and what git said. */
export function nameRefusedSays(worktree: string, directory: string, said: string): string {
  return `the branch's new name in ${relative(worktree, join(directory, ROUTING_FILE))} was not committed: ${said}`;
}

/** What the commit of what the work item owes writes, once git has said whether the routing holds a change of Owlery's own (`daemon-word.ts#WordSubject.routingCarried`). */
export interface WordCommit {
  /** The paths it commits, relative to the worktree: the directory's `routing.md` alone where no word is owed, and otherwise the record, the `routing.md` after it where the routing is owed, and the frame's `questions.md` after that where it holds the rows of the framer's answers and no other change (`frame-answers.ts#writeFrameAnswers`). */
  paths: [string, ...string[]];
  /** Its subject: `RENAMED_ROUTING_SUBJECT` where no word is owed, and `wordSubject`'s otherwise. */
  subject: string;
  /** Its trailer, `AICD-Routing:` with the name of the work item's directory. */
  trailer: string;
}

/** What the commit of what the work item owes writes (`WordCommit`), from the worktree, the work item's directory, the words owed, whether the routing is owed and whether the frame's `questions.md` is carried. The caller asks for one only where something is owed, so where it owes no word, it owes the branch's new name, and neither of the last two is read. */
export function wordCommit(worktree: string, directory: string, words: OwedWords, routed: boolean, framed = false): WordCommit {
  const routing = relative(worktree, join(directory, ROUTING_FILE));
  const trailer = `${ROUTING_TRAILER}: ${basename(directory)}`;
  if (owedCount(words) === 0) return { paths: [routing], subject: RENAMED_ROUTING_SUBJECT, trailer };
  const paths: [string, ...string[]] = [relative(worktree, join(directory, RECORD_FILE)), ...(routed ? [routing] : []), ...(framed ? [relative(worktree, join(directory, FRAME_FOLDER, QUESTIONS_FILE))] : [])];
  return { paths, subject: wordSubject(words, routed), trailer };
}
