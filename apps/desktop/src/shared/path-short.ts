// The nodes the path is drawn as (`protocol-path.ts#WorkPath`), every step of
// it or, for a long one, its short form, which keeps to about five rows of the
// window's right column. The strip in a work item's view and in the previews
// of the lists takes its nodes from here, and so do the lanes of the board of a
// milestone and the drawing in a pull request's body (`daemon/path-section.ts`).
//
// The short form keeps what a person asks about: the plan, the newest steps,
// each inspection that did not clear and each change of the plan. Where
// only questions stand between two kept steps, each keeps a node of its own.
// Otherwise what stands there becomes one node or two: the phases with the
// questions among them, and the reviews with the fixes, the runs of the tests,
// the comments sent back and the inspections that cleared. A question joins
// the reviews where no phase stands there. Where more than `NODES` are left,
// the oldest after the plan become one, "Earlier steps", the kept ones among
// them. Where a part that merged before stands among the steps, those before it
// give way first, to a node of their own. The note of a group names the
// questions nobody answered and the runs of the tests that failed in it, and
// its whole line says what each step was.
import { type StepWords, counted, failedRun, inProse, stepWords } from "./path-words";
import type { PathStep, WorkPath } from "./protocol-path";

/** The steps a path shows before it takes its short form, the route left out of the count. */
export const LONG_PATH = 12;
/** The newest steps the short form keeps. */
const KEPT = 6;
/** The nodes the short form has at most, the route left out of the count. */
const NODES = 14;

/**
 * A node of the path: its words, and the steps it stands for, in their order,
 * one for a node of a step. `group` says what a node of more than one stands
 * for, or is null: `steps` for those the short form joins, `earlier` for the
 * part of the work that merged before, and `unplaced` for the steps whose
 * order is not known. A press on such a node opens its steps. `own` is a
 * group's note without the counts `noteOf` adds to it, for a reader that
 * words them otherwise, and a node of one step holds none.
 */
export interface PathNode extends StepWords {
  steps: readonly PathStep[];
  group: "steps" | "earlier" | "unplaced" | null;
  own?: string | null;
}

/** The node of one step, or none for a step of a kind this build does not know. */
const nodeOf = (step: PathStep): PathNode[] => {
  const words = stepWords(step);
  return words === null ? [] : [{ ...words, steps: [step], group: null }];
};

const wholeOf = (steps: readonly PathStep[]): string => steps.flatMap((step) => stepWords(step)?.whole ?? []).join(" ");

/** Whole numbers as a person reads a list of them, the lowest first, each run of them by its ends: "1–4, 6". A number that is missing is named by no run. */
export function rangesOf(numbers: readonly number[]): string {
  const runs: [number, number][] = [];
  for (const number of [...new Set(numbers)].sort((a, b) => a - b)) {
    const last = runs.at(-1);
    if (last !== undefined && number === last[1] + 1) last[1] = number;
    else runs.push([number, number]);
  }
  return runs.map(([from, to]) => (from === to ? String(from) : `${String(from)}–${String(to)}`)).join(", ");
}

const isOpen = (step: PathStep): boolean => step.kind === "question" && step.answer === null;
const isFailed = (step: PathStep): boolean => step.kind === "tests" && failedRun(step);

/** The note of a group: its own words, then how many of its questions nobody answered and how many of its runs of the tests failed, so no group hides one. `unanswered` is what it says of a question nobody answered. */
export function noteOf(note: string | null, steps: readonly PathStep[], unanswered = "open"): string | null {
  const [open, failed] = [steps.filter(isOpen).length, steps.filter(isFailed).length];
  const says = [...(note === null ? [] : [note]), ...(open === 0 ? [] : [`${counted(open, "question")} ${unanswered}`]), ...(failed === 0 ? [] : [`${counted(failed, "run")} failed`])];
  return says.length === 0 ? null : says.join(", ");
}

/** The node of steps the short form joins: a step alone as itself, and more than one under the words given. */
function joined(steps: readonly PathStep[], keyword: string, note: string | null): PathNode[] {
  const [only, second] = steps;
  if (only === undefined) return [];
  return second === undefined ? nodeOf(only) : [{ keyword, note: noteOf(note, steps), whole: wholeOf(steps), steps, group: "steps", own: note }];
}

/** The node of phases joined with the questions among them, which its keyword leaves out: "Phases 1–4". */
function phasesNode(steps: readonly PathStep[]): PathNode[] {
  const numbers = steps.flatMap((step) => (step.kind === "phase" ? [step.number] : []));
  return joined(steps, `${numbers.length === 1 ? "Phase" : "Phases"} ${rangesOf(numbers)}`, null);
}

/** The node of reviews joined with the fixes, the runs of the tests and the comments sent back among them: "Reviews 1–8" with the sum of their problems. Steps with no review among them take the words of the last of them, which is where they left the work, and its note where `noteOf` does not count that step. */
function reviewsNode(steps: readonly PathStep[]): PathNode[] {
  const reviews = steps.flatMap((step) => (step.kind === "review" ? [step] : []));
  if (reviews.length === 0) {
    const last = steps.at(-1);
    const words = last === undefined ? null : stepWords(last);
    return last === undefined || words === null ? [] : joined(steps, words.keyword, isOpen(last) || isFailed(last) ? null : words.note);
  }
  const problems = reviews.reduce((sum, { problems }) => sum + problems.length, 0);
  return joined(steps, `${reviews.length === 1 ? "Review" : "Reviews"} ${rangesOf(reviews.map(({ number }) => number))}`, problems === 0 ? "no problem" : counted(problems, "problem"));
}

/** What stands between two kept steps: each question as a node of its own where only questions stand there, and otherwise one node or two, in which a question joins the phases, or the reviews where no phase stands among the steps. */
function betweenNodes(steps: readonly PathStep[]): PathNode[] {
  const has = (kind: PathStep["kind"]): boolean => steps.some((step) => step.kind === kind);
  if (steps.every(({ kind }) => kind === "question")) return steps.flatMap(nodeOf);
  const ofPhases = (step: PathStep): boolean => step.kind === "phase" || (step.kind === "question" && has("phase"));
  return [...phasesNode(steps.filter(ofPhases)), ...reviewsNode(steps.filter((step) => !ofPhases(step)))];
}

/** The node of the part of the work that merged before, whose steps have no order between two kinds, or none. */
const earlierNode = ({ earlier }: WorkPath): PathNode[] => (earlier.length === 0 ? [] : [{ keyword: "Earlier part", note: noteOf("merged", earlier), whole: `An earlier part of this work merged. The records do not say in which order its steps of different kinds stood to each other. ${wholeOf(earlier)}`, steps: earlier, group: "earlier", own: "merged" }]);

/** The node of the steps whose order is not known, or none. */
const unplacedNode = ({ unplaced }: WorkPath): PathNode[] => (unplaced.length === 0 ? [] : [{ keyword: "Order unknown", note: noteOf(counted(unplaced.length, "step"), unplaced), whole: `Owlery does not know when these steps happened, since it found no commit of this branch for them. ${wholeOf(unplaced)}`, steps: unplaced, group: "unplaced", own: counted(unplaced.length, "step") }]);

/** The frame's table of questions, whose rows stand where git first shows them. */
const FRAME_TABLE = "frame/questions.md";

/** Whether the step is a question the record of decisions holds, which stands after the step it was asked at. */
const isLeft = (step: PathStep | undefined): boolean => step?.kind === "question" && step.record !== FRAME_TABLE;

/**
 * How many steps of the path stand before the part that merged before, where
 * the branch was cut from that part before it was done and holds reviews of a
 * lower number than the part's last, and 0 where it holds none. A work's
 * reviews are numbered on over its parts, so a lower number is an older review.
 * With the last of them stand its fixes, unless a newer review stands before
 * those, and the change of the plan and the questions that follow. Fixes the
 * part holds alone answer a review of the branch, which is older then too.
 * Where the part holds neither a review nor such fixes, nothing in the path
 * says which reviews it came after.
 */
function olderThanPart({ steps, earlier }: WorkPath): number {
  const below = Math.max(0, ...earlier.map((step) => (step.kind === "review" ? step.number : step.kind === "fixes" && step.answers === "review" ? step.number + 1 : 0)));
  const review = steps.findLastIndex((step) => step.kind === "review" && step.number < below);
  if (review < 0) return 0;
  const newer = steps.findIndex((step, at) => at > review && step.kind === "review");
  const fixes = steps.slice(0, newer < 0 ? steps.length : newer).findLastIndex((step) => step.kind === "fixes" && step.answers === "review" && step.number < below);
  let at = Math.max(review, fixes) + 1;
  while (steps[at]?.kind === "plan-changed" || isLeft(steps[at])) at += 1;
  return at;
}

/** The steps of the path before the part that merged before, and those after it. The part stands after the older reviews the branch holds (`olderThanPart`). Where the branch holds none, it stands after the plan with the questions it left, and a question of the frame's table that stands on the branch was asked after that part merged. */
function atPart(path: WorkPath): { upTo: PathStep[]; after: PathStep[] } {
  const { steps } = path;
  let at = olderThanPart(path);
  if (at === 0) {
    at = steps.findIndex(({ kind }) => kind === "plan") + 1;
    if (at === 0) at = steps.findIndex(({ kind }) => kind !== "route" && kind !== "question");
    if (at < 0) at = steps.length;
    while (isLeft(steps[at])) at += 1;
  }
  return { upTo: steps.slice(0, at), after: steps.slice(at) };
}

/** Every step of the path, the two groups each as one node. */
export function everyNode(path: WorkPath): PathNode[] {
  const { upTo, after } = atPart(path);
  return [...upTo.flatMap(nodeOf), ...earlierNode(path), ...after.flatMap(nodeOf), ...unplacedNode(path)];
}

const isRoute = ({ steps }: PathNode): boolean => steps[0]?.kind === "route";

/** Whether the path is long enough to have a short form: more than `LONG_PATH` nodes, the route left out of the count and each group counted as one. */
export const isLong = (path: WorkPath): boolean => everyNode(path).filter((node) => !isRoute(node)).length > LONG_PATH;

/** The path as it is drawn at first: every step of a path that is not long (`isLong`), and otherwise its short form. */
export function shortNodes(path: WorkPath): PathNode[] {
  if (!isLong(path)) return everyNode(path);
  const isKnown = (step: PathStep): boolean => stepWords(step) !== null;
  const known = path.steps.filter(isKnown);
  /** How many of them stand before the part that merged where the branch holds older reviews, and 0 where the part follows the plan. */
  const older = path.steps.slice(0, olderThanPart(path)).filter(isKnown).length;
  const newest = known.length - KEPT;
  const keeps = (step: PathStep, at: number): boolean => at >= newest || step.kind === "route" || step.kind === "plan" || step.kind === "plan-changed" || (step.kind === "inspection" && step.outcome !== "cleared");
  const nodes: PathNode[] = [];
  /** The steps since the last kept one. The route and the plan close no such stretch, so a question before the plan joins the phases after it. */
  let between: PathStep[] = [];
  let planned = 0;
  let beforePart = 0;
  for (const [at, step] of known.entries()) {
    if (at === older) {
      nodes.push(...betweenNodes(between));
      between = [];
      beforePart = nodes.length;
    }
    if (!keeps(step, at)) {
      between.push(step);
      continue;
    }
    if (step.kind === "route" || step.kind === "plan") {
      nodes.push(...nodeOf(step));
      planned = nodes.length;
      continue;
    }
    nodes.push(...betweenNodes(between), ...nodeOf(step));
    between = [];
  }
  nodes.push(...betweenNodes(between));
  beforePart = older === known.length ? nodes.length : Math.max(beforePart, planned);
  const [first, before, after] = [nodes.slice(0, planned), nodes.slice(planned, beforePart), nodes.slice(beforePart)];
  const groups = [earlierNode(path), unplacedNode(path)] as const;
  const room = NODES - first.filter((node) => !isRoute(node)).length - groups[0].length - groups[1].length;
  // The oldest nodes give way to one, which leaves the count at `NODES`. The part that merged before stays a node of its own, since its steps have no order, so the nodes before it give way first and then the oldest after it.
  const over = Math.max(0, before.length + after.length - room);
  const overBefore = Math.min(over, Math.max(0, before.length - 1));
  return [...first, ...giveWay(before, overBefore, "the plan"), ...groups[0], ...giveWay(after, over - overBefore, before.length === 0 ? "the plan" : "the part that merged"), ...groups[1]];
}

/** The nodes with the oldest of them as one, so that `over` fewer are left. `behind` names what they stand after. */
const giveWay = (nodes: readonly PathNode[], over: number, behind: string): readonly PathNode[] => (over === 0 ? nodes : [earlierSteps(nodes.slice(0, over + 1).flatMap(({ steps }) => steps), behind), ...nodes.slice(over + 1)]);

/** The node the oldest steps of a path with too many nodes become, where `behind` names what they stand after. */
function earlierSteps(steps: readonly PathStep[], behind: string): PathNode {
  const numbers = (kind: "phase" | "review"): string => rangesOf(steps.flatMap((step) => (step.kind === kind ? [step.number] : [])));
  const [phases, reviews] = [numbers("phase"), numbers("review")];
  const held = [...(phases === "" ? [] : [`phases ${phases}`]), ...(reviews === "" ? [] : [`reviews ${reviews}`])];
  return { keyword: "Earlier steps", note: noteOf(counted(steps.length, "step"), steps), whole: `The oldest ${counted(steps.length, "step")} after ${behind}${held.length === 0 ? "" : `, with ${inProse(held)}`}. ${wholeOf(steps)}`, steps, group: "steps", own: counted(steps.length, "step") };
}
