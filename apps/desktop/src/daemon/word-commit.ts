// The commit of the person's words, decided from what the word's subject
// (`daemon-word.ts#WordSubject.commitOwed`) reads: what the commit's turn does
// before the record is read and after it, and what the commit writes once git
// has said whether the routing is owed: its paths, its subject and its
// trailer. Each function takes what the subject read, and each read it takes
// later as a function it calls at the point and in the order the subject read
// it before the decisions stood here. None of them writes, commits, starts a
// command or sends a message: the subject keeps each of those acts, and their
// order.
import { basename, join, relative } from "node:path";
import { FRAME_FOLDER, ROUTING_TRAILER } from "./chain/record-names";
import { RECORD_FILE, ROUTING_FILE } from "./decision-record";
import type { OwedWords } from "./decision-record-text";
import { QUESTIONS_FILE } from "./frame-answers";
import { type WhatRuns, tryHeld } from "./word-tries";

/** The subject of the commit of the person's words a record owes: one reversal alone names its decision, answers alone are the answers, with the work item's routing where the commit holds it too, one step taken alone names its step, and anything else is the person's word. The routing is named, and not a route the person chose, since the commit carries it wherever it differs from HEAD (`daemon-word.ts#WordSubject.routingOwed`): after a route answer, after a person's own edit of its rows, and after a rename whose commit of the `Branch` row failed. */
export function wordSubject({ reversed, answered, taken }: OwedWords, routed = false): string {
  const [only] = reversed;
  const [step] = taken;
  if (answered.length === 0 && taken.length === 0 && reversed.length === 1 && only !== undefined && !routed) return `chore: record the person's reversal of decision ${String(only)}`;
  if (reversed.length === 0 && taken.length === 0) return routed ? "chore: record the person's answers and the work item's routing" : "chore: record the person's answers";
  if (reversed.length === 0 && answered.length === 0 && taken.length === 1 && step !== undefined && !routed) return `chore: record that the person took step ${String(step)}`;
  return "chore: record the person's word";
}

/** The work item the commit's turn reads what is owed of, given the work item as the store holds it at the turn: null, with nothing read, where the store holds none, where it is archived, and where nothing starts in it, which `whyNoRun` says (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`) and which is asked only of a work item that is not archived. */
export function wordTurnOpens<H extends { item: { archivedAt: number | null } }>(held: H | undefined, whyNoRun: () => string | null): H | null {
  if (!held || held.item.archivedAt !== null || whyNoRun() !== null) return null;
  return held;
}

/**
 * What the commit's turn does once it read what the record owes: `none`
 * where nothing is owed, where the work item has no directory of its own and
 * where it has no branch yet, which has no directory either
 * (`decision-record.ts#workItemDirectory`); `held` where its chain runs or a
 * session of it works (`word-tries.ts#tryHeld`), so the words wait for a
 * session; and `due` otherwise, with the reading, the directory and the
 * branch. What runs is read only where something is owed and the work item
 * has a directory and a branch.
 */
export type WordTurn<R> = { is: "none" } | { is: "held" } | { is: "due"; read: R; directory: string; branch: string };

/** What the commit's turn does once it read what the record owes (`WordTurn`), from that reading, or null where nothing is owed, the work item's branch, the directory of its own as the turn read it after the reading, and what runs in it. */
export function wordTurn<R extends { words: OwedWords }>(read: R | null, branch: string | null, directory: string | null, runs: () => WhatRuns): WordTurn<R> {
  if (read === null || directory === null || branch === null) return { is: "none" };
  if (tryHeld("words", runs())) return { is: "held" };
  return { is: "due", read, directory, branch };
}

/** What the commit of the owed words writes, once git has said whether the routing is owed (`daemon-word.ts#WordSubject.routingOwed`). */
export interface WordCommit {
  /** The paths it commits, relative to the worktree: the record, the directory's `routing.md` after it where the routing is owed, and the frame's `questions.md` after that where the rows of the framer's answers were written (`frame-answers.ts#writeFrameAnswers`). */
  paths: [string, ...string[]];
  /** Its subject (`wordSubject`). */
  subject: string;
  /** Its trailer, `AICD-Routing:` with the name of the work item's directory. */
  trailer: string;
}

/** What the commit of the owed words writes (`WordCommit`), from the worktree, the work item's directory, the words owed, whether the routing is owed and whether the frame's `questions.md` is carried. */
export function wordCommit(worktree: string, directory: string, words: OwedWords, routed: boolean, framed = false): WordCommit {
  const record = relative(worktree, join(directory, RECORD_FILE));
  const paths: [string, ...string[]] = [record, ...(routed ? [relative(worktree, join(directory, ROUTING_FILE))] : []), ...(framed ? [relative(worktree, join(directory, FRAME_FOLDER, QUESTIONS_FILE))] : [])];
  return { paths, subject: wordSubject(words, routed), trailer: `${ROUTING_TRAILER}: ${basename(directory)}` };
}
