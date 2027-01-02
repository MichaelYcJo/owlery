// The path of a work item: each step its committed records give, in the order
// the work took. The daemon composes it at each ask (`daemon/work-path.ts`)
// and stores none of it. Whatever shows the path draws this one reading,
// through the words of `path-words.ts` and the short form of
// `path-short.ts`: the strip under the approval line, in a work item's view
// and in the previews of the lists, the lanes of the board of a milestone, and
// the drawing in a pull request's body.
//
// A step holds what its record says and no word of its own: the words stand in
// `path-words.ts`. A client reads past a kind it does not know, which a daemon
// of a later build sends.

/** What every step holds: the path of its record from the work item's directory, with `/` between its parts. */
interface OfRecord {
  record: string;
}

/**
 * A link of a review's problem back to an earlier review: `problem`, its
 * number in its own review, and the review and the problem it goes back to,
 * `number` null where the record names that review alone. `how` is `again`
 * for a problem that came back though it was closed, `by-fix` for a new one
 * that a change made after that review brought, and `same-place` for one that
 * stands where the earlier one stood and says neither of the two. A daemon of
 * a later build may send another word, which a client says it does not know.
 */
export interface PathReturn {
  problem: number;
  how: "again" | "by-fix" | "same-place";
  round: number;
  number: number | null;
}

/** A problem that a later review found again though it was closed: its number in its own review, and that later review. */
export interface CameBack {
  problem: number;
  round: number;
}

/** How what a person or a review asked for ended: `fixed`, `putOff`, `rejected` and `open` sum to all there was, and `putOffTo` names each place one was put off to, once. */
interface Ended {
  fixed: number;
  putOff: number;
  putOffTo: string[];
  rejected: number;
  open: number;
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
 * empty too where the answer neither is nor opens with an option's name,
 * since the record then does not say which option that is.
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

/** A change of the plan, with the review it came after, or null where the record names none by its number. */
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
 * neither. The counts of `Ended` say how each ended and sum to the count of
 * `problems`, their titles in the record's order. `returns` holds a member
 * for each link of a problem back to an earlier review, and `cameBack` one
 * for each link of a later review that says that a problem of this one came
 * back.
 */
export interface ReviewStep extends OfRecord, Ended {
  kind: "review";
  number: number;
  must: number;
  should: number;
  problems: string[];
  returns: PathReturn[];
  cameBack: CameBack[];
}

/** Which kind of step fixes answer: a review, a failed run of a check, or what was sent back. */
export type Answers = "review" | "tests" | "sent-back";

/**
 * Fixes: what they answer, with `number` the review's, or the number in the
 * name of the failure's or the batch's record; how many were fixed, with the
 * title of each, which are the failing cases for a failed run; the commits
 * that closed them, which no word of a step says; and, for a review, which of
 * them a later review found again.
 */
export interface FixesStep extends OfRecord {
  kind: "fixes";
  answers: Answers;
  number: number;
  fixed: number;
  problems: string[];
  commits: string[];
  cameBack: CameBack[];
}

/** Comments, or failed checks of the pull request, sent back to be answered: who they came from, how many, how many of them are failed checks, and how each ended. */
export interface SentBackStep extends OfRecord, Ended {
  kind: "sent-back";
  from: "person" | "pull request";
  count: number;
  checks: number;
}

/**
 * A run of the tests. `check` is null for the run of all the tests, the broad
 * gate, and names another check of the work item's workflow. `onBase` says
 * that the run failed only in tests that fail on the base branch too, and
 * `rerun` that it passed once what had failed at first ran again. `failedIn`
 * is how many test files it failed in, at first for a `rerun`, or null where
 * no record says. `answer` is how the record of a failed run was closed, or
 * null for a run no such record tells of. `notes` says that the record holds
 * words above the run that are in no form Owlery reads. `ignoredChanged`
 * says that it names files git ignores that changed while an agent worked,
 * which the run may have loaded and no review shows, and `ignoredUnread` that
 * it names stages around which Owlery did not read those files.
 */
export interface TestsStep extends OfRecord {
  kind: "tests";
  outcome: "passed" | "failed";
  check: string | null;
  onBase: boolean;
  rerun: boolean;
  failedIn: number | null;
  answer: "fixed" | "rejected" | "open" | null;
  notes: boolean;
  ignoredChanged: boolean;
  ignoredUnread: boolean;
  /** The commit it ran on, as its record names it, whole or shortened. One record holds every run, so a client finds the run's own line of the inspection sheet by it. No word of a step says it. */
  commit: string;
}

/** An inspection: its outcome, with the reason of a withheld one and the question of an undecided one, and null for a cleared one. */
export interface InspectionStep extends OfRecord {
  kind: "inspection";
  outcome: "cleared" | "withheld" | "undecided";
  says: string | null;
  /** The commit it ran on, as its record names it, whole or shortened. One record holds every run, so a client finds the run's own line of the inspection sheet by it. No word of a step says it. */
  commit: string;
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
  /** The steps of a part of the work that merged before: questions, phases, reviews, tests, inspections and comments sent back, each kind by its number, with no order between two kinds. Fixes that answer one of them are no step there, since that step says what was fixed. */
  earlier: PathStep[];
  /** The steps for which no commit of the branch is found, so no order is known. */
  unplaced: PathStep[];
  /** The records that stand and do not read whole, each by its path from the work item's directory. None of them gives a step, but for the plan, which gives the phases that read, and a gate record with words below its last run, whose runs stand. */
  unread: string[];
  /** Each phase of the plan, in the plan's order. */
  phases: PathPhase[];
  /** The newest fixes that neither a later review nor a cleared inspection read, by what they answer, or null, which it also is where a later review or a cleared inspection of no known order may have read them. */
  unverified: { answers: Answers; number: number } | null;
  /** The issues whose work the build waits for: none where the plan says so, and null where it says nothing of it, or where that does not read. */
  buildAfter: number[] | null;
  /** The orders of two merges the plan names by number. */
  order: PathOrder[];
  /** How many more orders the plan states in words that are read as no order here. A row that says that either may merge first states none. */
  orderInWords: number;
}
