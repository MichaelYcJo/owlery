// The decisions made for a work item without asking, the steps left for the
// person, and a word or a route of the person's that no commit holds yet, as
// a line, the preview and a view say them. Like every module of this
// folder, it draws nothing.
import { asksInspectors, asksUnruled, filesIssue, isKeptFinding } from "../../shared/finding-step";
import type { Look } from "../../shared/protocol";
import type { Decision, DecisionKind, LeftStep, Unread } from "../../shared/protocol-decisions";
import { madeButSays, type WorkItem } from "../../shared/protocol-work-item";
import { heavyUnread } from "../../shared/heavy-decision";
import { opensReturned, reversible } from "../../shared/returned-step";
import { ageOf } from "./words";
import { mergedWorkItem } from "../../shared/work-item-reads";
import { lookedAt } from "./work-item";

/** The decisions made for a work item in place of asking, in the order they were recorded: the ones the daemon sends, or none for a daemon of an earlier build, which sends no such field. */
export function decisionsOf(workItem: WorkItem): readonly Decision[] {
  return (workItem.decisions as Decision[] | undefined) ?? [];
}

/**
 * The mark a work item's line carries for the steps left for the person and
 * the decisions made for it in place of asking: first how many heavy
 * decisions the person has not read, "1 heavy", then how many steps of its
 * record but the kept findings (`shared/finding-step.ts#isKeptFinding`) stand
 * `left`, "1 step for you", then how many other decisions the person
 * has not seen, and how many reversals wait for a stage, with the words of
 * `wordOwedMark` after them. `text` is what the line shows, each a count with
 * words after it as the window counts, "1 heavy, 1 step for you, 2 decided, 1
 * reversed", and `title` is what it says to a pointer, "1 heavy decision, 1 step for you, 2
 * decisions without asking, 1 reversed": on a crowded line the shown words
 * are cut from their end. A step `taken` is in no count. A heavy decision is one whose record holds a `heavy:` line, and it is unread
 * by the mark the daemon sends with it, the one a delegated merge is held on
 * (`shared/heavy-decision.ts#heavyUnread`), whatever the look holds. Another
 * decision the person has not seen is one that
 * stands as made, its state `decided`, and that the look does not hold for
 * the work item, told by its id; where no look is recorded the person has
 * seen none. A reversal waits while its decision's state is `reversed`,
 * whatever the look holds. A decision that is `applied`, `returned` or
 * `carried` is in neither count; the step beside a returned one counts among
 * the steps. No count where all are zero. A work item whose pull request
 * merged counts no decision, which its view still lists, and still counts the
 * steps left, since a merge made by hand waits for none of them; `text`
 * and `title` are empty where there is no count and no such words. No
 * step and no decision changes the line's state or its group by itself: a
 * merge the person delegated that waits for the read of a heavy one, for them
 * after a reversal no fix pass answered, or for a step left for them, does
 * (`PullRequest.personHold`).
 */
export function decisionMark(workItem: WorkItem, look: Look | null): { text: string; title: string } {
  const owed = wordOwedMark(workItem);
  const joined = (...words: string[]): string => [...words, owed].filter((word) => word !== "").join(", ");
  if (mergedWorkItem(workItem)) {
    const left = joined(stepsForYou(stepsOf(workItem)));
    return { text: left, title: left };
  }
  const before = lookedAt(workItem, look);
  const seen = new Set(before ? decisionsOf(before).map((decision) => decision.id) : []);
  const weighed = decisionsOf(workItem).filter(heavyUnread).length;
  const unseen = decisionsOf(workItem).filter((decision) => decision.state === "decided" && (decision.heavy ?? null) === null && !seen.has(decision.id)).length;
  const reversed = decisionsOf(workItem).filter((decision) => decision.state === "reversed").length;
  const waits = reversed === 0 ? "" : `${reversed} reversed`;
  const steps = stepsForYou(stepsOf(workItem));
  return {
    text: joined(weighed === 0 ? "" : `${weighed} heavy`, steps, unseen === 0 ? "" : `${unseen} decided`, waits),
    title: joined(weighed === 0 ? "" : `${weighed} heavy ${weighed === 1 ? "decision" : "decisions"}`, steps, unseen === 0 ? "" : `${unseen} ${unseen === 1 ? "decision" : "decisions"} without asking`, waits),
  };
}

/** How many of the steps stand left, but for the kept findings, which no line counts, in the words of a line's mark, "1 step for you", or nothing where none does. */
function stepsForYou(steps: readonly LeftStep[]): string {
  const left = steps.filter((step) => step.state === "left" && !isKeptFinding(step)).length;
  return left === 0 ? "" : `${left} ${left === 1 ? "step" : "steps"} for you`;
}

/** The steps left for the person on a work item, as the daemon read them in its record, and none where a daemon of an earlier build sent no such field. */
function stepsOf(workItem: WorkItem): readonly LeftStep[] {
  return workItem.steps ?? [];
}

/** The head the preview and a work item's view list the steps left for the person under. */
export const STEPS_HEAD = "Steps for you";

export interface StepLine {
  /** The step's id, which "Mark taken" sends. */
  id: number;
  /** What the step asks of the person. */
  does: string;
  /** How the person takes it. */
  how: string;
  /** Why it is left to the person, after "Grounds: ". */
  grounds: string;
  /** Whether the person marked it taken: a step taken reads "Taken", and one left offers "Mark taken". */
  taken: boolean;
}

/** The lines of the steps left for the person on a work item, every one of them but the kept findings, which stand under a head of their own (./kept-findings), taken or not, in the order of its record. */
export function stepLines(workItem: WorkItem): StepLine[] {
  return stepsOf(workItem).filter((step) => !isKeptFinding(step)).map(stepLine);
}

/** The line of one step. */
export function stepLine({ id, does, how, grounds, state }: LeftStep): StepLine {
  return { id, does, how, grounds: `Grounds: ${grounds}`, taken: state === "taken" };
}

/** What a view says under a step that files an issue and is left once its work item merged (issue #2023): "Mark taken" there writes in the work item's worktree, which no settle reads. The sentence says which commit the settle's dialog reads, and not that the dialog holds the step: the main checkout can stand behind the merge, or the step can have ended there already. */
export const TAKEN_AFTER_MERGE_SAYS = "The work item has merged, and no settle reads a mark made here. A step that still keeps a directory is marked taken in \"Settle the records…\" of the repository's menu, which reads the commit the main checkout stands at.";

/** What it says under the step beside a returned decision (issue #2048), whose own words name the next fix pass, and none comes after the merge. */
export const RETURNED_AFTER_MERGE_SAYS = `${TAKEN_AFTER_MERGE_SAYS} No fix pass gets a reversal said again after the merge. Where you say it in other words, the decision's row then offers to carry it to an issue.`;

/** What a view says by the press of the step Owlery leaves over a stage's question nothing ruled on (issue #2013): a settle asks the same question from the main checkout's record, and its answer is written here too, where a mark made here is not read there. The step over an inspector's question has no such sentence, since no settle asks it. */
export const UNRULED_AFTER_MERGE_SAYS = "No settle reads a mark made here. Where the question still keeps a directory, answer it in \"Settle the records…\" of the repository's menu: an answer there marks this step taken too, where the worktree still stands on its branch with no merge or rebase under way.";

/** The sentence a view says by the press of a step of any of the three kinds, or empty. `settles` is whether the repository's menu holds "Settle the records…" (./settle, `offersSettle`). */
export function takenAfterMergeSays(workItem: WorkItem, stepId: number, settles: boolean): string {
  const step = stepsOf(workItem).find(({ id, state }) => id === stepId && state === "left");
  if (!settles || step === undefined || !mergedWorkItem(workItem)) return "";
  if (opensReturned(step.grounds)) return RETURNED_AFTER_MERGE_SAYS;
  return filesIssue(step) ? TAKEN_AFTER_MERGE_SAYS : asksUnruled(step) && !asksInspectors(step) ? UNRULED_AFTER_MERGE_SAYS : "";
}

/** The head the preview and a work item's view list the decisions under. */
export const DECISIONS_HEAD = "Decided without asking";

/** Each kind of decision as its line says it. */
const DECISION_KIND: Record<DecisionKind, string> = { route: "Route", default: "Default taken", scope: "Scope chosen", answered: "Answered from the tree", chosen: "Chosen, easiest to undo", fold: "Fold judged", local: "Changed on the machine" };
/** A decision of the kind `local` that holds no `heavy:` line marks no change of the machine: it says of a stage that its first answer was not committed, and why (`src/daemon/cut-commit.ts`). */
const NOT_COMMITTED = "Answer not committed";

/** What a heavy decision says under its grounds of the person's read, in the words the hold of a merge counts it by. Each takes one line, so the read moves no line under the person's eyes. */
export const READ_SAYS = { unread: "Not read yet", read: "Read" } as const;

export interface DecisionLine {
  id: number;
  /** The decision's kind in words. */
  kind: string;
  /** What was decided. */
  says: string;
  /** Why, after "Grounds: ". */
  grounds: string;
  /** Who decided, after "Decided by ", or empty where the record does not say. */
  by: string;
  /** Why the decision is costly to undo, after "Heavy: ", or empty where its record holds no `heavy:` line. */
  heavy: string;
  /** Whether the person read a heavy decision that stands as made, in words, or empty. A merge given to Owlery waits for that read, so the view names the decision the hold counts (`daemon/chain/says.ts#heavyUnreadSays`). Empty for a daemon of an earlier build, which does not say. */
  read: string;
  /** How long the decision has been in its state, in the words of an age: since the daemon first read it as made, or as reversed, applied, returned or carried. Empty where the daemon sent no time. */
  age: string;
  /** For a decision the person reversed: in `head` what became of the reversal, that nothing did yet, which commit holds it by the fix pass's word, that it was not carried out, or which home it went to; the message the person gave; and in `says`, under the message, that no fix pass has answered the reversal yet, or that none runs on the work item's route, while the work has not merged, or why it was not carried out, and empty otherwise. `stands` says that the tree still does what was decided, as beside a reversal not carried out, so its line is not struck through. Null while nobody reversed it. */
  reversed: { head: string; message: string; says: string; stands: boolean } | null;
  /** Whether a work item's view offers "Reverse" on the line, by the rule the daemon takes a reversal by (`shared/returned-step.ts#reversible`). */
  reversible: boolean;
  /** For a reversal the daemon lists as late (`WorkItem.lateReversals`): what its row says of who reads it, and the work item's directory, which its carry to an issue names. Null for every other decision, and for a daemon of an earlier build, which sends no such field. A work item's view offers the carry on such a line. */
  late: { says: string; directory: string } | null;
}

/** What the row of a reversal says while its work has not merged and no fix pass has answered it. */
export const UNANSWERED_SAYS = "No fix pass has answered this reversal yet.";
/** What it says in place of that on a route with no review, whose chain runs no fix pass (`daemon/chain/step.ts#stepOwed`), with the way to one: on a route with a review the chain runs a round, where none has run, and then the pass. */
export const NO_PASS_SAYS = "No fix pass answers this reversal, since the work item's route has no review. Choose a route with a review with \"Route…\" in the work item's menu, and a fix pass gets it once the chain runs on that route.";

/** What the row of a decision that stands `reversed` says: nothing once the work merged, where the row of a late reversal says who reads it, and otherwise that no fix pass has answered it, by the route the branch's head names (`WorkItem.route`), which is the one the chain's order reads. A route left to the orchestrator and not judged yet may have a review, and so may one the daemon does not send. */
function unansweredSays(workItem: WorkItem): string {
  if (mergedWorkItem(workItem)) return "";
  const route = workItem.route?.route;
  return route === "inspection" || route === "direct" ? NO_PASS_SAYS : UNANSWERED_SAYS;
}

/** What became of a reversal, as its row's head says it. */
function reversalHead({ state, landed }: Pick<Decision, "state" | "landed">): string {
  if (state === "applied") return `Applied in ${landed ?? ""}`;
  if (state === "carried") return `Carried to ${landed ?? ""}`;
  return state === "returned" ? "Reversed, and not carried out" : "Reversed";
}

/** What the row of a reversal says that the commit that merged does not hold. The person may have made it before the merge, on a branch that was not pushed again, so it does not say when they did. */
export const LATE_SAYS = "The commit that merged does not hold this reversal, so nothing that merged takes it in and no settle reads it.";
/** What the row says where the clone does not hold the commit that merged. */
export const LATE_UNKNOWN_SAYS = "This clone does not hold the commit that merged, so Owlery cannot tell whether a settle reads this reversal. Where one does, the dialog of the settle offers to carry it too.";

/** The lines of the decisions made for a work item in place of asking, every one of them, whatever its state: the heavy ones first, then the others, each group the last of the record first. */
export function decisionLines(workItem: WorkItem, now: number): DecisionLine[] {
  const latest = [...decisionsOf(workItem)].reverse();
  const late = workItem.lateReversals;
  const weighs = (decision: Decision): boolean => (decision.heavy ?? null) !== null;
  return [...latest.filter(weighs), ...latest.filter((decision) => !weighs(decision))].map(({ id, kind, says, grounds, heavy, by, state, reversal, landed, why, since, read }) => ({
    id,
    kind: kind === "local" && (heavy ?? null) === null ? NOT_COMMITTED : (DECISION_KIND[kind] ?? kind),
    says,
    grounds: `Grounds: ${grounds}`,
    by: by ? `Decided by ${by}` : "",
    heavy: heavy ? `Heavy: ${heavy}` : "",
    read: heavy && state === "decided" && read !== undefined ? READ_SAYS[read ? "read" : "unread"] : "",
    age: since === null ? "" : ageOf(since, now),
    reversed: state === "decided" ? null : { head: reversalHead({ state, landed }), message: reversal ?? "", says: state === "returned" ? `Why: ${why ?? ""}` : state === "reversed" ? unansweredSays(workItem) : "", stands: state === "returned" },
    reversible: reversible(state),
    late: state === "reversed" && late?.decisions.includes(id) ? { says: late.known ? LATE_SAYS : LATE_UNKNOWN_SAYS, directory: late.directory } : null,
  }));
}

/**
 * What the preview and a work item's view say, under the list of the
 * decisions, of each block and line the daemon's reader did not read: its
 * line in the file it stands in, `decisions.md` for the work item's record
 * and `routing.md` for a `route` block of its routing (`Unread.file`), and
 * the reader's reason, in the order the daemon sends them. Nothing was
 * decided on such a line, and no decision, question or judgment of the
 * route was read from it. None for a daemon of an earlier build, which
 * sends no such field.
 */
export function unreadLines(workItem: WorkItem): string[] {
  return ((workItem.unread as Unread[] | undefined) ?? []).map(({ line, why, file }) => `Line ${line} of ${file ?? "decisions.md"} was not read: ${why}`);
}

/**
 * What the preview and a work item's view say, above the decisions, of a
 * word of the person's, a reversal, an answer or a step marked taken, that the work item's
 * record holds and no commit holds yet (`WorkItem.wordOwed`), or of the
 * branch's new name in its `routing.md` where that is all that waits
 * (`WordOwed.of`), and whether it is a failure. While the commit waits for a session: why, and that
 * Owlery commits it once that has ended. Where its commit failed: git's
 * reason, and that Owlery tries again. Null where nothing is owed, and for
 * a daemon of an earlier build, which sends no such field.
 */
export function wordOwedSays(workItem: WorkItem): { text: string; failed: boolean } | null {
  const owed = workItem.wordOwed ?? null;
  if (owed === null) return null;
  if (owed.of === "branch") {
    return owed.waits === "retry"
      ? { text: `The branch's new name in routing.md was not committed: ${owed.why}. Owlery tries again.`, failed: true }
      : { text: `The branch's new name in routing.md is in no commit yet: ${owed.why}. Owlery commits it once that has ended.`, failed: false };
  }
  return owed.waits === "retry"
    ? { text: `The record holds a word of yours that was not committed: ${owed.why}. Owlery tries again.`, failed: true }
    : { text: `The record holds a word of yours that no commit holds yet: ${owed.why}. Owlery commits it once that has ended.`, failed: false };
}

/**
 * What the preview and a work item's view say, beside the sentence of a
 * word of the person's (`wordOwedSays`), of the person's change of the
 * work item's route in its view that no commit of its `routing.md` holds
 * yet (`WorkItem.routeOwed`), and whether it is a failure. While the change
 * waits: why, and that Owlery commits it once that has ended, or sooner, at
 * the next step a pane's session asks for
 * (`daemon-route.ts#RouteSubject.routeCommits`). Where its commit failed: the
 * reason, and that Owlery tries again. Null where no
 * change waits, and for a daemon of an earlier build, which sends no such
 * field. The inbox's line carries no mark of it.
 */
export function routeOwedSays(workItem: WorkItem): { text: string; failed: boolean } | null {
  const owed = workItem.routeOwed ?? null;
  if (owed === null) return null;
  return owed.waits === "retry"
    ? { text: `Your change of the route was not committed: ${owed.why}. Owlery tries again.`, failed: true }
    : { text: `Your change of the route is not in routing.md yet: ${owed.why}. Owlery commits it once that has ended, or sooner, when a session in a pane asks for its next step of the Owl Chain and nothing else holds the commit.`, failed: false };
}

/**
 * What the preview and a work item's view say, above the sentence of a word
 * of the person's (`wordOwedSays`), of a branch that is gone, or where git
 * did not finish making the work item's branch at the first commit. A branch
 * that is gone has the daemon's sentence (`WorkItem.branchGone`), which
 * stands in place of any word of its making. Where the work item has no branch,
 * because git was ended (`WorkItem.branchOwed`): why, and when Owlery tries
 * again. Where it has one (`WorkItem.branchUnfinished`): that the branch was
 * made, and git's words. Null where neither is so, and for a daemon of an
 * earlier build, which sends none of the fields. The inbox's line carries no mark
 * of it.
 */
export function branchOwedSays(workItem: WorkItem): string | null {
  const gone = workItem.branchGone ?? null;
  if (gone !== null) return gone;
  const unfinished = workItem.branchUnfinished ?? null;
  if (workItem.branch !== null && unfinished !== null) return madeButSays(workItem.branch, unfinished);
  const owed = workItem.branchOwed ?? null;
  return owed === null ? null : `The work item's branch was not made: ${owed}. Owlery tries again at the next commit and when you rename the work item with its branch.`;
}

/** The words a work item's line carries after the count of its decisions where the commit of a word of the person's failed, and nothing otherwise: a word that waits for a working session, or an agent it started, is the usual case and marks no line, and neither does the branch's new name where it is all that waits. */
export function wordOwedMark(workItem: WorkItem): string {
  return workItem.wordOwed?.waits === "retry" && workItem.wordOwed.of !== "branch" ? "word not committed" : "";
}
