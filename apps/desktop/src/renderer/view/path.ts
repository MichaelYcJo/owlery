// The path of a work item under its approval line, apart from the page that
// draws it: when the path is asked for, the nodes the strip holds with the
// mark of each, which of them a press opens, what the strip says where it
// holds none, and the line of the inspection sheet a step stands at. A step's
// words are `path-words.ts`'s, and the nodes of a long path
// `path-short.ts`'s. Like every module of this folder, it draws nothing.
import type { Back, StageLine } from "../../shared/inspection-sheet";
import { everyNode, isLong, type PathNode, shortNodes } from "../../shared/path-short";
import { counted, shortened, stepWords } from "../../shared/path-words";
import type { ChainStageKind } from "../../shared/protocol-chain";
import type { PathStep, WorkPath } from "../../shared/protocol-path";
import type { WorkItem } from "../../shared/protocol-work-item";
import { mergedWorkItem } from "../../shared/work-item-reads";
import { approvalPlaces } from "./approval-line";

/** What the strip's list is named to a screen reader. */
export const PATH_NAME = "The steps of this work so far, in their order";

/** The button under a long path, while its short form stands and while every step does. */
export const EVERY_STEP = "Show every step";
export const FEWER_STEPS = "Show fewer steps";

/** What the strip says of a work item that ended and holds no records. One that has not ended says nothing, since the approval line says how far it came. */
export const NO_RECORDS_SAYS = "Owlery has no records to read for this work item.";

/** Whether a work item's path is asked for: where it has an approval line for the strip to stand under. */
export const asksPath = (workItem: WorkItem): boolean => approvalPlaces(workItem) !== null;

/**
 * What the path was asked at, as one key: the head of the branch, whose
 * records alone the path is read from. The window asks again where a later
 * list gives another key. Where the lists name no head, as for an archived
 * work item and before the daemon read the branch, the newest commit and what
 * the records say stand for it.
 */
export function pathKey({ branch, branchHead, commits, recorded, baseBranch, baseCommit }: WorkItem): string {
  return JSON.stringify([branch, baseBranch, baseCommit, branchHead ?? [commits?.[0]?.hash ?? null, recorded ?? null]]);
}

/** How many work items a strip keeps the path of: the last ones the person looked at. */
const KEPT_PATHS = 20;

/** Keeps `value` for a work item in `kept`, as the one looked at last, and lets go of what was looked at before the last `KEPT_PATHS`. */
export function keepLast<T>(kept: Map<number, T>, workItemId: number, value: T): void {
  kept.delete(workItemId);
  kept.set(workItemId, value);
  for (const id of [...kept.keys()].slice(0, -KEPT_PATHS)) kept.delete(id);
}

/** The mark of a node, by the class the page's style draws it from: a state's, or one of the three shapes of the path alone. */
export type PathMark = "finished" | "failed" | "waiting" | "question" | "return" | "stack";

/** The most characters of a question and of its answer the strip draws, since a frame can ask in a whole paragraph and a node never grows for it. The whole line holds all of both. */
const ASKS_DRAWN = 80;
const ANSWER_DRAWN = 40;

/** A node as the strip draws it. */
export interface StripNode {
  /** What names the node from one drawing to the next: the step, or the group with its first step. No position, since a path grows. */
  id: string;
  mark: PathMark;
  keyword: string;
  /** Its short note, or null, which it is too for a question with its answer. */
  note: string | null;
  /** The answer of a question, which stands on the joint after it. */
  answer: string | null;
  /** The line the pointer, a screen reader and the keyboard's focus get. */
  whole: string;
  /** The steps it stands for. */
  steps: readonly PathStep[];
  /** Null for a node of one step. A group is open where its steps stand under it, and `ordered` says that they stand in the order the work took. */
  group: { open: boolean; ordered: boolean; inside: StripNode[] } | null;
}

/** The person's choice in the strip of an open view: whether it shows every step, and the groups they opened or closed since, by their nodes' ids. */
export interface PathChoice {
  every: boolean;
  turned: ReadonlySet<string>;
}

/** What the strip shows of a work item. */
export interface StripShown {
  nodes: StripNode[];
  /** The words of the button under a long path, or null for one that is not long. */
  button: string | null;
  /** The records that did not read whole: how many, in words, and their paths. */
  unread: { says: string; paths: readonly string[] } | null;
  /** The sentence in place of the nodes, or null. */
  says: string | null;
}

/** What the daemon answered: the path, null where the work item has no records, or its refusal in words. */
export type PathRead = { path: WorkPath | null } | { refusal: string };

const NOTHING: StripShown = { nodes: [], button: null, unread: null, says: null };

/** The mark of a step. It says of a step no more than its words do: a run that failed only where the base fails too ended without a new failure, so its mark is that of a step that ended. */
export function markOf(step: PathStep): PathMark {
  switch (step.kind) {
    case "question":
      return "question";
    case "fixes":
    case "sent-back":
    case "plan-changed":
      return "return";
    case "tests":
      return step.outcome === "failed" && !step.onBase ? "failed" : "finished";
    case "inspection":
      return ({ cleared: "finished", withheld: "failed", undecided: "waiting" } as const)[step.outcome];
    default:
      return "finished";
  }
}

/** What names a step within a path, but for others of its kind in the same record. */
function stepName(step: PathStep): string {
  const which = "number" in step ? String(step.number) : step.kind === "question" ? step.asks : "";
  return `${step.kind} ${step.record} ${which}`;
}

/** Names each step of a path, one that shares its name with earlier ones by how many stand before it, as each run of the tests does, whose record is one. */
function namesOf({ steps, earlier, unplaced }: WorkPath): Map<PathStep, string> {
  const names = new Map<PathStep, string>();
  const seen = new Map<string, number>();
  for (const step of [...earlier, ...steps, ...unplaced]) {
    const name = stepName(step);
    const before = seen.get(name) ?? 0;
    seen.set(name, before + 1);
    names.set(step, `${name} ${String(before)}`);
  }
  return names;
}

/** What the strip of a work item shows of the daemon's answer under the person's choice. */
export function pathShown(workItem: WorkItem, read: PathRead, choice: PathChoice): StripShown {
  if (!asksPath(workItem)) return NOTHING;
  if ("refusal" in read) return { ...NOTHING, says: read.refusal };
  const { path } = read;
  if (path === null) return workItem.archivedAt !== null || mergedWorkItem(workItem) ? { ...NOTHING, says: NO_RECORDS_SAYS } : NOTHING;
  const names = namesOf(path);
  const drawn = (node: PathNode): StripNode => {
    const [first] = node.steps;
    const name = (first && names.get(first)) ?? "";
    if (node.group === null && first !== undefined) {
      const answer = first.kind === "question" ? first.answer : null;
      return { id: name, mark: markOf(first), keyword: shortened(node.keyword, ASKS_DRAWN), note: answer === null ? node.note : null, answer: answer === null ? null : shortened(answer, ANSWER_DRAWN), whole: node.whole, steps: node.steps, group: null };
    }
    const id = `${node.group ?? "steps"} ${name}`;
    const open = choice.every !== choice.turned.has(id);
    const inside = node.steps.flatMap((step) => {
      const words = stepWords(step);
      return words === null ? [] : [drawn({ ...words, steps: [step], group: null })];
    });
    return { id, mark: "stack", keyword: node.keyword, note: node.note, answer: null, whole: node.whole, steps: node.steps, group: { open, ordered: node.group === "steps", inside } };
  };
  // The heading over the strip names the route.
  const nodes = (choice.every ? everyNode(path) : shortNodes(path)).filter(({ steps }) => steps[0]?.kind !== "route").map(drawn);
  const count = path.unread.length;
  return {
    nodes,
    button: isLong(path) ? (choice.every ? FEWER_STEPS : EVERY_STEP) : null,
    unread: count === 0 ? null : { says: `Owlery could not read ${counted(count, "record")} of this work whole.`, paths: path.unread },
    says: null,
  };
}

/** Whether two names of a commit, each whole or shortened, name one. */
const sameCommit = (one: string, other: string): boolean => one.startsWith(other) || other.startsWith(one);

/** The kind of the stage whose line of the inspection sheet a step stands at. A question, comments sent back and what answered them have none. */
const LINE_KINDS: Partial<Record<PathStep["kind"], ChainStageKind>> = { plan: "frame", "plan-changed": "frame", phase: "build", review: "round", fixes: "fix-pass", tests: "gate", inspection: "inspection" };

/** Every stage's line of the inspection sheet, from its top. */
export const sheetLines = ({ before, rounds, after }: Back): StageLine[] => [...before, ...rounds.flatMap(({ stages }) => stages), ...after];

/**
 * The line of the inspection sheet a step stands at: the newest stage of the
 * step's kind that left the step's record, among those that read the step's
 * commit where a run of the tests or an inspection names one, since one
 * record holds every run. Where no stage read that commit it is the newest
 * of the record. Null where the sheet has none, as for a question or for the
 * record of a failed run.
 */
export function stepLine(step: PathStep, sheet: Back): StageLine | null {
  const kind = LINE_KINDS[step.kind];
  const left = sheetLines(sheet).filter((line) => line.kind === kind && line.record.includes(step.record));
  const own = "commit" in step ? left.filter(({ read }) => read !== null && sameCommit(read, step.commit)) : left;
  return own.at(-1) ?? left.at(-1) ?? null;
}
