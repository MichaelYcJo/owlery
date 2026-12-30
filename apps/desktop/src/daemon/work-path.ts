// The path of a work item, composed from the texts of its committed records
// and the commits of its branch (`shared/protocol-path.ts#WorkPath`): each step
// that ended, in the order the work took. A picture that says something false
// costs more than one that is missing, so a step stands where git puts the
// commit its record names, and a step git gives no place is set apart and
// never placed by a guess:
//
// - A step stands at its commit on the line, the commits the head reaches and
//   the base does not, parents before children. Where two steps name one
//   commit, the order is phase, fixes, review, tests, inspection, and last the
//   comments sent back, which were sent on what that commit held.
// - The route comes first, then the questions asked at the outset, the plan,
//   and the questions the plan left. A stage's question stands after the step
//   it was asked at, and a changed plan after the fixes of its review, or
//   after that review where it has none.
// - A step whose commit the line does not hold, and whose record a copy of the
//   base holds with the same answer, belongs to a part that merged before (`earlier`).
// - Any other step has no known order (`unplaced`).
//
// A record its reader refuses gives no step and is named, as the readers of
// the chain take none of its other lines: a picture that drew the rest of an
// inspection could show the work cleared where the unread verdict withheld it.
// The chain's own reading of the records (`chain/standing.ts`) throws there
// instead, since a chain must not go on over such a record.
//
// It reads no file and no git (`work-path-reads.ts` does).
import type { InspectionStep, PathStep, QuestionStep, ReviewStep, WorkPath } from "../shared/protocol-path";
import { JUDGED_LABEL } from "../shared/protocol-route";
import { COMMENTS_FOLDER, DESIGN_FILE, FRAME_FOLDER, GATE_FAILURES_FOLDER, PHASES_FOLDER, ROUNDS_FOLDER, batchNumber, failureNumber, frameFoot, phaseFile, roundNumber } from "./chain/record-names";
import { routeChoiceOf } from "./chain/routing";
import { rulingOn } from "./chain/stage-rulings";
import { readBatchRecord } from "./comment-batch";
import { RECORD_FILE, ROUTING_FILE } from "./decision-record";
import { type AskingStage, type DecisionRecord, oneLine, readDecisionRecord } from "./decision-record-text";
import { QUESTIONS_FILE } from "./frame-answers";
import { tableRows } from "./frame-questions";
import { readFailureRecord } from "./gate-failure-record";
import { GATE_FILE, INSPECTION_FILE, readGate, readInspection } from "./inspection-records";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import { type PathPlan, readPathPlan, unmarked } from "./path-plan";
import { PLAN_PATH } from "./plan-parts";
import { type Finding, readRoundRecord } from "./round-record";
import { routeRows } from "./routing-declaration";
import { BROAD_GATE_CHECK } from "./workflow";

const slashed = (path: string): string => path.split("\\").join("/");
const DESIGN_PATH = `${FRAME_FOLDER}/${DESIGN_FILE}`;
const QUESTIONS_PATH = `${FRAME_FOLDER}/${QUESTIONS_FILE}`;
const GATE_PATH = slashed(GATE_FILE);
/** The folders whose records the path reads, each with what says that a file's name is a record of it. */
const NUMBERED = [
  { folder: slashed(ROUNDS_FOLDER), number: roundNumber },
  { folder: slashed(COMMENTS_FOLDER), number: batchNumber },
  { folder: slashed(GATE_FAILURES_FOLDER), number: failureNumber },
] as const;

/** Whether the path reads the text of the file at `path`, from the work item's directory. */
export function pathReads(path: string): boolean {
  if ([ROUTING_FILE, RECORD_FILE, ISSUE_FILE, DESIGN_PATH, PLAN_PATH, QUESTIONS_PATH, GATE_PATH, INSPECTION_FILE].includes(path)) return true;
  return NUMBERED.some(({ folder, number }) => path.startsWith(`${folder}/`) && number(path.slice(folder.length + 1)) !== null);
}

/** The records of a work item as a commit holds them, each by its path from the work item's directory: the text of each file the path reads, null where it could not be read, and undefined for a file it reads no text of. */
export type PathTexts = ReadonlyMap<string, string | null | undefined>;

/** The order of the steps at one commit. */
const RANK = { phase: 1, fixes: 2, review: 3, tests: 4, inspection: 5, "sent-back": 6 } as const;

/** A step as its record gives it: the commits it names, its order at one commit, its number among the steps of its kind, and the words by which a record of the base is known to say the same. A step with no commit names none. */
interface Placed {
  step: PathStep;
  commits: string[];
  rank: number;
  number: number;
  same: string;
}

/** A step that stands after another: a question of a stage, or a changed plan. `after` names the steps it can stand after, the first of them that is on the path. */
interface Following {
  step: PathStep;
  after: string[];
}

/** What the records of a work item say of its path, before a step has its place. */
interface PathRecords {
  /** The route and the questions asked at the outset. */
  outset: PathStep[];
  plan: PathStep | null;
  /** The questions the plan left. */
  left: QuestionStep[];
  placed: Placed[];
  following: Following[];
  /** The steps whose record names nothing they stand at. */
  nowhere: PathStep[];
  unread: string[];
  planned: PathPlan | null;
}

/** How a step is named to one that stands after it. */
const named = (kind: PathStep["kind"], number: number): string => `${kind} ${String(number)}`;

/** A question's options but the one its answer names, and none while it is open. */
const others = (answer: string | null, options: readonly { label: string }[]): string[] => (answer === null ? [] : options.map(({ label }) => label).filter((label) => label !== answer));

/** The answer of a stage's question whose ruling holds no words: the person took the step that asked them to decide. */
const DECIDED_ELSEWHERE = "Decided, and not written here";

/** The steps the record of decisions gives. */
function decisionSteps(record: DecisionRecord): Pick<PathRecords, "outset" | "left" | "following" | "nowhere"> {
  const steps = { outset: [] as PathStep[], left: [] as QuestionStep[], following: [] as Following[], nowhere: [] as PathStep[] };
  // An answered question that rules on a stage's question is that question's answer, and no question of its own.
  const rules = (grounds: string): boolean => record.stageQuestions.some(({ id }) => rulingOn({ decisions: [], steps: [], questions: record.questions.filter((each) => each.grounds === grounds) }, id) !== null);
  for (const { asks, by, asked, options, default: fallback, state, grounds } of record.questions) {
    if (state.is === "answered" && rules(grounds)) continue;
    const answer = state.is === "answered" ? state.answer : null;
    const step: QuestionStep = { kind: "question", record: RECORD_FILE, asks, answer, fallback, others: others(answer, options) };
    // A question the work was parked with names no step it was asked at.
    if (asked !== "batch") steps.nowhere.push(step);
    else if (by === "framer") steps.left.push(step);
    else steps.outset.push(step);
  }
  const standsAfter = ({ stage, number }: AskingStage): string[] => (stage === "build" ? [named("phase", number)] : stage === "round" ? [named("review", number)] : [named("fixes", number), named("review", number)]);
  for (const { id, asks, options, default: fallback, at } of record.stageQuestions) {
    const ruling = rulingOn(record, id);
    const says = ruling === null ? null : (ruling.says ?? DECIDED_ELSEWHERE);
    // A ruling is prose. Where it opens with an option's name that option is the answer, and otherwise the record does not say which were passed over.
    const taken = says === null ? undefined : options.map(({ label }) => label).filter((label) => says === label || (says.startsWith(label) && /^[\s:.,;]/u.test(says.slice(label.length)))).sort((a, b) => b.length - a.length)[0];
    steps.following.push({ step: { kind: "question", record: RECORD_FILE, asks, answer: taken ?? says, fallback, others: taken === undefined ? [] : others(taken, options) }, after: standsAfter(at) });
  }
  return steps;
}

/** The answer a row's Status cell gives: null while it is `open`, and otherwise the name it writes in bold, or its words after who answered. */
function rowAnswer(status: string): string | null {
  if (status === "" || status === "open") return null;
  const bold = /\*\*(.+?)\*\*/u.exec(status)?.[1];
  return unmarked(bold ?? status.replace(/^answered\b[^:]*:\s*/u, ""));
}

/** The questions a person answers in the tables of the frame, but for those `known` holds, which the record of decisions tells of. Where that record stands and does not read, no open row is given, since its answer may stand there. It throws what the reader of the tables throws. */
function tableQuestions(text: string, known: ReadonlySet<string> | null): QuestionStep[] {
  return tableRows(text).flatMap(({ answerer, status, summary, question, options, fallback }) => {
    const answer = rowAnswer(status);
    const asks = oneLine(summary === "" ? question : summary);
    if (answerer !== "a person" || asks === "" || (known === null ? answer === null : known.has(asks) || known.has(oneLine(question)))) return [];
    const labels = [...options.matchAll(/\*\*(.+?)\*\*/gu)].map(([, label]) => ({ label: unmarked(label ?? "") }));
    const taken = /^\*\*(.+?)\*\*/u.exec(fallback)?.[1];
    return [{ kind: "question", record: QUESTIONS_PATH, asks: unmarked(asks), answer, fallback: taken === undefined ? null : unmarked(taken), others: others(answer, labels) }];
  });
}

/** The title of a finding as a person reads it: its heading after its number. */
const titleOf = ({ heading }: Finding): string => unmarked(heading.replace(/^### [0-9]+\. /u, ""));

/** A review and its fixes, as the record of round `number` gives them, or null where its reader refuses a line of it. */
function roundSteps(record: string, number: number, text: string): Placed[] | null {
  const { target, findings, refusals } = readRoundRecord(text);
  if (target === null || refusals.length > 0) return null;
  const ended = (verdict: "fixed" | "deferred" | "rejected"): Finding[] => findings.filter(({ close }) => close?.verdict === verdict);
  const fixed = ended("fixed");
  const review: ReviewStep = {
    kind: "review",
    record,
    number,
    must: findings.filter(({ severity }) => severity === "must").length,
    should: findings.filter(({ severity }) => severity === "should").length,
    fixed: fixed.length,
    putOff: ended("deferred").length,
    putOffTo: [...new Set(ended("deferred").flatMap(({ close }) => (close?.home ? [close.home] : [])))],
    rejected: ended("rejected").length,
    open: findings.filter(({ close }) => close === null).length,
    problems: findings.map(titleOf),
    returns: findings.flatMap(({ reopens, regression }) => [...(reopens === null ? [] : [{ how: "again" as const, round: reopens.round, number: reopens.finding }]), ...(regression === null ? [] : [{ how: "by-fix" as const, round: regression.round, number: regression.finding }])]),
  };
  const commits = fixed.flatMap(({ close }) => close?.commit ?? []);
  return [
    { step: review, commits: [target.commit], rank: RANK.review, number, same: `${named("review", number)} ${target.commit}` },
    ...(fixed.length === 0 ? [] : [{ step: { kind: "fixes" as const, record, round: number, fixed: fixed.length, problems: fixed.map(titleOf) }, commits, rank: RANK.fixes, number, same: `${named("fixes", number)} ${commits.join(" ")}` }]),
  ];
}

/** Comments sent back, as the record of batch `number` gives them, or null where its reader refuses a line of it. */
function batchSteps(record: string, number: number, text: string): Placed[] | null {
  const { batch, comments, refusals } = readBatchRecord(text);
  if (batch === null || refusals.length > 0) return null;
  const step: PathStep = { kind: "sent-back", record, from: comments.some(({ handed }) => handed) ? "pull request" : "person", count: comments.length, checks: comments.filter(({ check }) => check !== null).length };
  return [{ step, commits: [batch.head], rank: RANK["sent-back"], number, same: `${named("sent-back", number)} ${batch.head}` }];
}

/** A failed run of a check, as its failure's record gives it, or null where its reader refuses a line of it. */
function failureSteps(record: string, number: number, text: string): Placed[] | null {
  const { failure, refusals } = readFailureRecord(text);
  if (failure === null || refusals.length > 0) return null;
  const check = failure.check === BROAD_GATE_CHECK.name ? null : failure.check;
  // A failure is handed to a pass before the check runs again, so it stands before a run at the same commit.
  return [{ step: { kind: "tests", record, outcome: "failed", check, onBase: false }, commits: [failure.head], rank: RANK.tests, number: number - Number.MAX_SAFE_INTEGER, same: `failure ${String(number)} ${failure.head}` }];
}

/** The runs a gate record holds, or null where its reader refuses a line of it. */
function gateSteps(text: string): Placed[] | null {
  const { runs, refusals } = readGate(text);
  if (refusals.length > 0) return null;
  return runs.map(({ commit, check, failedAtBase }, at) => ({
    step: { kind: "tests", record: GATE_PATH, outcome: failedAtBase === null ? "passed" : "failed", check, onBase: failedAtBase !== null },
    commits: [commit],
    rank: RANK.tests,
    number: at,
    same: `run ${commit} ${check ?? ""} ${failedAtBase ?? ""}`,
  }));
}

/** The verdicts an inspection holds, or null where its reader refuses a line of it. */
function inspectionSteps(text: string): Placed[] | null {
  const { verdicts, refusals } = readInspection(text);
  if (refusals.length > 0) return null;
  return verdicts.map(({ commit, is, says }, at) => ({ step: { kind: "inspection", record: INSPECTION_FILE, outcome: is, says: says === null ? null : unmarked(says) }, commits: [commit], rank: RANK.inspection, number: at, same: `inspection ${commit} ${is}` }));
}

/** What the records of a work item say of its path. */
function readPathRecords(texts: PathTexts): PathRecords {
  const unread = new Set<string>();
  const records: PathRecords = { outset: [], plan: null, left: [], placed: [], following: [], nowhere: [], unread: [], planned: null };
  /** What `read` gives of a record that stands, and null, with the record named as not read, where its text could not be read or `read` gives null or throws. */
  const taken = <T>(path: string, read: (text: string) => T | null): T | null => {
    const text = texts.get(path);
    if (text === undefined) return null;
    let got: T | null = null;
    try {
      got = text === null ? null : read(text);
    } catch {
      // A reader of a table throws at the line it refuses.
    }
    if (got === null) unread.add(path);
    return got;
  };

  const route = taken(ROUTING_FILE, routeRows);
  if (route !== null) records.outset.push({ kind: "route", record: ROUTING_FILE, label: route.left !== null && route.left.judged === null ? "Left to the orchestrator" : JUDGED_LABEL[routeChoiceOf(route).route] });

  const decided = taken(RECORD_FILE, (text) => {
    const record = readDecisionRecord(text);
    return record.refusals.length > 0 ? null : record;
  });
  if (decided !== null) {
    const { outset, left, following, nowhere } = decisionSteps(decided);
    records.outset.push(...outset);
    records.left.push(...left);
    records.following.push(...following);
    records.nowhere.push(...nowhere);
  }
  const known = decided === null && texts.has(RECORD_FILE) ? null : new Set((decided?.questions ?? []).map(({ asks }) => asks));
  records.left.push(...(taken(QUESTIONS_PATH, (text) => tableQuestions(text, known)) ?? []));

  const planned = taken(PLAN_PATH, (text) => readPathPlan(text, readIssueRecord(texts.get(ISSUE_FILE) ?? "")?.number ?? null));
  if (planned?.unread) unread.add(PLAN_PATH);
  records.planned = planned;
  const design = taken(DESIGN_PATH, (text) => text);
  if (planned !== null || design !== null) records.plan = { kind: "plan", record: planned === null ? DESIGN_PATH : PLAN_PATH, phases: planned?.phases.length ?? 0 };
  for (const { number, says, state, commits } of planned?.phases ?? []) {
    if (state !== "built") continue;
    const left = `${slashed(PHASES_FOLDER)}/${phaseFile(number)}`;
    records.placed.push({ step: { kind: "phase", record: texts.has(left) ? left : PLAN_PATH, number, says }, commits, rank: RANK.phase, number, same: `${named("phase", number)} ${commits.join(" ")}` });
  }
  for (const { round } of design === null ? [] : frameFoot(design).reframes) {
    const after = /^[1-9][0-9]*$/u.test(round) ? Number(round) : null;
    records.following.push({ step: { kind: "plan-changed", record: DESIGN_PATH, round: after }, after: after === null ? [] : [named("fixes", after), named("review", after)] });
  }

  for (const { folder, number } of NUMBERED) {
    const read = folder === NUMBERED[0].folder ? roundSteps : folder === NUMBERED[1].folder ? batchSteps : failureSteps;
    const files = [...texts.keys()].flatMap((path) => {
      const at = path.startsWith(`${folder}/`) ? number(path.slice(folder.length + 1)) : null;
      return at === null ? [] : [{ path, at }];
    });
    for (const { path, at } of files.sort((a, b) => a.at - b.at)) records.placed.push(...(taken(path, (text) => read(path, at, text)) ?? []));
  }
  records.placed.push(...(taken(GATE_PATH, gateSteps) ?? []), ...(taken(INSPECTION_FILE, inspectionSteps) ?? []));
  records.unread = [...unread].sort();
  return records;
}

/** Where a commit of the line stands, found by a name a record gives it, whole or shortened, and null for a name of none or of more than one of them. */
function placesOn(line: readonly string[]): (name: string) => number | null {
  // Every name a record gives holds seven characters or more.
  const opening = (name: string): string => name.slice(0, 7);
  const places = new Map<string, number[]>();
  for (const [at, commit] of line.entries()) places.set(opening(commit), [...(places.get(opening(commit)) ?? []), at]);
  return (name) => {
    const [at, second] = (places.get(opening(name)) ?? []).filter((each) => line[each]?.startsWith(name));
    return at === undefined || second !== undefined ? null : at;
  };
}

/** The newest review whose fixes neither a later review nor a cleared inspection read, or null. Only fixes that stand on the line are asked for, since of the others nothing says what came after them. A later review or a cleared inspection that has no place may have read them, so none is named then, but for one of the part that merged before, `earlier`. */
function unverifiedOf(records: readonly Placed[], at: ReadonlyMap<Placed, number>, earlier: readonly Placed[]): number | null {
  const reviews = records.filter(({ step }) => step.kind === "review");
  const cleared = records.filter(({ step }) => step.kind === "inspection" && (step as InspectionStep).outcome === "cleared");
  for (const fixes of records.filter(({ step }) => step.kind === "fixes").sort((a, b) => b.number - a.number)) {
    const place = at.get(fixes);
    if (place === undefined) continue;
    const later = reviews.some((review) => review.number > fixes.number && (at.get(review) ?? place) >= place);
    if (!later && !cleared.some((inspection) => (at.get(inspection) ?? (earlier.includes(inspection) ? -1 : place)) >= place)) return fixes.number;
  }
  return null;
}

/** What the path is read from: the commit the records were read at, their texts there and the commits of the line, parents before children. */
export interface PathRead {
  head: string;
  texts: PathTexts;
  line: readonly string[];
}

/** The order of the kinds in the group of a part that merged. */
const KIND_ORDER: readonly PathStep["kind"][] = ["phase", "review", "fixes", "tests", "inspection", "sent-back"];

/** A reading of the records at the head. `offLine` names, by their paths from the work item's directory, the records that give a step whose commit the line does not hold: their texts on the base say whether the step belongs to a part that merged, and `path` takes those texts, once for each copy of the base. It is empty where every step has its place. */
export interface PathReading {
  offLine: string[];
  path: (onBase?: readonly PathTexts[]) => WorkPath;
}

/** Reads the path of the work item (`shared/protocol-path.ts#WorkPath`) from its records and the line. */
export function readPath({ head, texts, line }: PathRead): PathReading {
  const records = readPathRecords(texts);
  const placeOf = placesOn(line);
  const at = new Map<Placed, number>();
  for (const placed of records.placed) {
    const places = placed.commits.flatMap((commit) => placeOf(commit) ?? []);
    if (places.length > 0) at.set(placed, Math.max(...places));
  }
  const off = records.placed.filter((placed) => !at.has(placed));
  // What says that a phase was built is the plan, whose Status cell names its commit, and not the file the phase left.
  const offLine = [...new Set(off.filter(({ commits }) => commits.length > 0).map(({ step }) => (step.kind === "phase" ? PLAN_PATH : step.record)))];
  return { offLine, path: (onBase = []) => composed(head, records, at, new Set(onBase.flatMap((texts) => readPathRecords(texts).placed.map(({ same }) => same)))) };
}

/** The path of the records whose steps stand on the line at the places `at` gives, with `merged` the steps the records of any copy of the base give, each as `Placed.same` spells it. */
function composed(head: string, records: PathRecords, at: ReadonlyMap<Placed, number>, merged: ReadonlySet<string>): WorkPath {
  // Fixes never stand before the review whose problems they close, though a problem can be closed by a commit the review had read.
  const review = (fixes: Placed): Placed | undefined => records.placed.find(({ step, number }) => step.kind === "review" && number === fixes.number);
  const place = (placed: Placed): readonly [number, number, number] => {
    const own = at.get(placed) ?? 0;
    const found = placed.step.kind === "fixes" ? at.get(review(placed) ?? placed) : undefined;
    return found !== undefined && found >= own ? [found, RANK.review, placed.number + 0.5] : [own, placed.rank, placed.number];
  };
  const byPlace = (a: Placed, b: Placed): number => {
    const [one, other] = [place(a), place(b)];
    return one[0] - other[0] || one[1] - other[1] || one[2] - other[2];
  };
  const held = [...at.keys()].sort(byPlace);
  const off = records.placed.filter((placed) => !at.has(placed));
  const earlier = off.filter(({ commits, same }) => commits.length > 0 && merged.has(same)).sort((a, b) => KIND_ORDER.indexOf(a.step.kind) - KIND_ORDER.indexOf(b.step.kind) || a.number - b.number);
  const apart = off.filter((placed) => !earlier.includes(placed));

  /** The steps of a group, each with those that stand after it. The fixes of a review of the part that merged give their place to the review, which counts them. */
  const waiting = new Set(records.following);
  const withFollowing = (group: readonly Placed[], leavesOut: (placed: Placed) => boolean = () => false): PathStep[] =>
    group.flatMap((placed) => {
      const name = named(placed.step.kind, placed.number);
      const after = [...waiting].filter(({ after }) => after.find((each) => records.placed.some(({ step, number }) => named(step.kind, number) === each)) === name);
      for (const each of after) waiting.delete(each);
      return [...(leavesOut(placed) ? [] : [placed.step]), ...after.map(({ step }) => step)];
    });
  const counted = (placed: Placed): boolean => placed.step.kind === "fixes" && earlier.some(({ step, number }) => step.kind === "review" && number === placed.number);
  const steps = [...records.outset, ...(records.plan === null ? [] : [records.plan]), ...records.left, ...withFollowing(held)];
  const group = withFollowing(earlier, counted);
  const unplaced = [...withFollowing(apart), ...[...waiting].map(({ step }) => step), ...records.nowhere];
  const unverified = unverifiedOf(records.placed, at, earlier);
  const { phases = [], buildAfter = null, order = [], orderInWords = 0 } = records.planned ?? {};
  return { head, steps, earlier: group, unplaced, unread: records.unread, phases: phases.map(({ number, state, says }) => ({ number, state, says })), unverified, buildAfter, order, orderInWords };
}
