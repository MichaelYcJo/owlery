// What the daemon read in a work item's record: the decisions made in
// place of asking the person, the questions, the steps left for the
// person, and what the reader did not read.
import type { QuestionSets } from "./protocol-roles";

/** Why the orchestrator decided without asking: it chose a route, took a default, chose a scope, found the question answered in the tree, took the choice easiest to undo where no document and no default answers, or judged before a fix pass whether a round's open findings change the design; or Owlery marked a change a stage made on the machine, an edit of a `.env` file that the repository does not name as one it commits on purpose or that git ignores, whether or not a commit carries it, or said why a stage runs again whose first answer was not committed. */
export type DecisionKind = "route" | "default" | "scope" | "answered" | "chosen" | "fold" | "local";

/** Where a decision stands: as made, reversed by the person with no fix pass's answer yet, applied where a fix pass said which commit holds what the person asked for, returned where the pass did not carry the reversal out, or carried to another home after the merge. */
export type DecisionState = "decided" | "reversed" | "applied" | "returned" | "carried";

/** One decision made for a work item in place of asking the person, as the daemon read it in the work item's record. */
export interface Decision {
  /** The block's id, given once over the work item's record. Two work items may each hold the same id. */
  id: number;
  kind: DecisionKind;
  /** What was decided. */
  says: string;
  /** Why, with the coordinate the decision stands on. */
  grounds: string;
  /** Why the decision is costly to undo. The daemon sends it on a decision whose block holds a `heavy:` line alone, and a client reads its absence as null, as it reads every decision a daemon of an earlier build sends. */
  heavy?: string | null;
  /** Whether the person read the heavy decision, with the texts it holds now (`daemon/heavy-reads.ts#HeavyReads`). The daemon sends it on a decision whose block holds a `heavy:` line alone, and a client reads its absence on such a decision, as a daemon of an earlier build sends it, as unread (`heavy-decision.ts#heavyUnread`). */
  read?: boolean;
  /** Who decided, where the block says it. */
  by: string | null;
  state: DecisionState;
  /** The person's message, where the state is not `decided`. */
  reversal: string | null;
  /** The commit the fix pass said holds the reversal where `applied`, the home it went to where `carried`, and null otherwise. */
  landed: string | null;
  /** Why the fix pass that got the reversal did not carry it out. The daemon sends it on a decision that is `returned` alone. */
  why?: string;
  /** The daemon's clock when it first read the block in its state, or null where it has none. */
  since: number | null;
}

/** A heavy decision as the person read it: its id, and its `says` and `heavy` as they stood, so a decision whose text changed is read again. */
export interface HeavyRead {
  id: number;
  says: string;
  heavy: string;
}

/** One question of a work item's batch, or one it is or was parked with, as the daemon read it in the work item's record. The work item is parked while one of its questions has no answer. */
export interface Question {
  /** The block's id, of the same count as a decision's. */
  id: number;
  asks: string;
  /** Why the code and the policy do not answer it and the session cannot give it itself. */
  grounds: string;
  /** Who asks, where the block says it. */
  by: string | null;
  /** `batch` for a question asked in the batch at the outset, which `answerBatch` answers with its request's. The daemon sends it on a question of the batch alone, and a client reads its absence as `park`: a question the work item is parked with, which `answerQuestions` answers, as every question a daemon of an earlier build sends. */
  asked?: "batch" | "park";
  /** What the answer of a question of the batch rewrites: `route` for the work item's route and `model <stage>` for the model a stage runs on, whose answer is one of the options' labels, and null for nothing. The daemon sends it beside `asked: "batch"` alone, and a client reads its absence as null. */
  sets?: QuestionSets | null;
  /** The answers the asker names, each with what it implies. It may be empty. */
  options: { label: string; implies: string }[];
  /** The label of the option taken where the person gives none, or null. */
  default: string | null;
  /** The person's answer, an option's label or their own words, or null while the question is open. */
  answer: string | null;
  /** The daemon's clock when it first read the block in its state, or null where it has none. */
  since: number | null;
}

/** One step left for the person on a work item, as the daemon read it in the work item's record: what it does, how the person takes it, why it is theirs and who left it, and whether the person marked it taken. */
export interface LeftStep {
  /** The block's id, of the same count as a decision's. */
  id: number;
  does: string;
  how: string;
  grounds: string;
  by: string | null;
  state: "left" | "taken";
}

/** One block or line of a work item's record that the reader did not read, at its 1-based line of `decisions.md`, with the reader's reason, or a `route` block of its `routing.md` that the reader did not read, at its line of that file, with `file` naming that file. Nothing is decided on it. */
export interface Unread {
  line: number;
  why: string;
  /** The file of the work item's directory the line is of, `routing.md` for a `route` block, and absent for a line of `decisions.md`, as a daemon of an earlier build sends every line. */
  file?: "routing.md";
}
