// The path of a work item: each step its committed records give, in the order
// the work took. The daemon composes it at each ask (`daemon/work-path.ts`)
// and stores none of it. The strip under the approval line, the pull request's
// body and a release's board draw this one reading, through the words of
// `path-words.ts` and the short form of `path-short.ts`.
//
// A step holds what its record says and no word of its own: the words stand in
// `path-words.ts`. A client reads past a kind it does not know, which a daemon
// of a later build sends.

/** What every step holds: the path of its record from the work item's directory, with `/` between its parts. */
interface OfRecord {
  record: string;
}

/** What of an earlier review a problem goes back to: that review, the number of its problem there, or null where the record names the review alone, and how. `again` says that the earlier problem itself came back though it was closed, and `by-fix` that a fix of it made this new one. */
export interface PathReturn {
  how: "again" | "by-fix";
  round: number;
  number: number | null;
}

/** The route the work item takes, by the words the window names a route with. */
export interface RouteStep extends OfRecord {
  kind: "route";
  label: string;
}

/**
 * A question and its answer. `answer` is null while nobody answered it.
 * `fallback` is the option the record names as its default, or null where it
 * names none. `others` holds the options not taken: every option but the
 * answer once the question is answered, and none while it is open. It is
 * empty too where a ruling in free words answers the question, since the
 * record then does not say which option that is.
 */
export interface QuestionStep extends OfRecord {
  kind: "question";
  asks: string;
  answer: string | null;
  fallback: string | null;
  others: string[];
}

/** The plan, with the count of its phases, 0 where it names none. */
export interface PlanStep extends OfRecord {
  kind: "plan";
  phases: number;
}

/** A change of the plan after a review, or null where the record names the review by no number. */
export interface PlanChangedStep extends OfRecord {
  kind: "plan-changed";
  round: number | null;
}

/** A built phase of the plan, and what it delivers as `PathPhase.says` gives it. */
export interface PhaseStep extends OfRecord {
  kind: "phase";
  number: number;
  says: string | null;
}

/**
 * A review. `must` and `should` count its problems by how grave the record
 * says they are, and a problem whose record says another word counts in
 * neither. `fixed`, `putOff`, `rejected` and `open` count them by how each
 * ended and sum to the count of `problems`, their titles in the record's
 * order. `putOffTo` names each place a problem was put off to, once.
 * `returns` holds a member for each problem that goes back to an earlier
 * review.
 */
export interface ReviewStep extends OfRecord {
  kind: "review";
  number: number;
  must: number;
  should: number;
  fixed: number;
  putOff: number;
  putOffTo: string[];
  rejected: number;
  open: number;
  problems: string[];
  returns: PathReturn[];
}

/** The fixes of a review's problems, with the titles of the problems fixed. */
export interface FixesStep extends OfRecord {
  kind: "fixes";
  round: number;
  fixed: number;
  problems: string[];
}

/** Comments, or failed checks of the pull request, sent back to be answered: who they came from, how many, and how many of them are failed checks. */
export interface SentBackStep extends OfRecord {
  kind: "sent-back";
  from: "person" | "pull request";
  count: number;
  checks: number;
}

/** A run of the tests. `check` is null for the run of all the tests, the broad gate, and names another check of the work item's workflow. `onBase` says that the run failed only in tests that fail on the base branch too. */
export interface TestsStep extends OfRecord {
  kind: "tests";
  outcome: "passed" | "failed";
  check: string | null;
  onBase: boolean;
}

/** An inspection: its outcome, with the reason of a withheld one and the question of an undecided one, and null for a cleared one. */
export interface InspectionStep extends OfRecord {
  kind: "inspection";
  outcome: "cleared" | "withheld" | "undecided";
  says: string | null;
}

/** One step of the path. */
export type PathStep = RouteStep | QuestionStep | PlanStep | PlanChangedStep | PhaseStep | ReviewStep | FixesStep | SentBackStep | TestsStep | InspectionStep;

/** A phase of the plan. `says` is the first sentence of what the plan says it delivers, or null where that sentence only cites the plan's other parts. */
export interface PathPhase {
  number: number;
  state: "built" | "deferred" | "open";
  says: string | null;
}

/** An order of two merges the plan names: the issue of the other work item, and which of the two merges first, `it` or `this` one. */
export interface PathOrder {
  issue: number;
  first: "it" | "this";
}

/** The path of a work item, read from its records at one commit. */
export interface WorkPath {
  /** The commit every record was read at. */
  head: string;
  /** The steps whose order is known, in the order the work took. */
  steps: PathStep[];
  /** The steps of a part of the work that merged before: phases, then reviews, tests and inspections, each kind by its number, with no order between two kinds. The fixes of a review among them stand in no step of their own, since the review counts them. */
  earlier: PathStep[];
  /** The steps for which no commit of the branch is found, so no order is known. */
  unplaced: PathStep[];
  /** The records that stand and do not read whole, each by its path from the work item's directory. None of them gives a step, but for the plan, which gives the phases that read. */
  unread: string[];
  /** Each phase of the plan, in the plan's order. */
  phases: PathPhase[];
  /** The newest review with fixes that neither a later review nor a cleared inspection read, or null. */
  unverified: number | null;
  /** The issues whose work the build waits for: none where the plan says so, and null where it says nothing of it, or where that does not read. */
  buildAfter: number[] | null;
  /** The orders of two merges the plan names by number. */
  order: PathOrder[];
  /** How many more orders the plan states in words that are read as no order here. A row that says that either may merge first states none. */
  orderInWords: number;
}
