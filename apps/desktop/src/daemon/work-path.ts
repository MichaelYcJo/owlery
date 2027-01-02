// The path of a work item, composed from the texts of its committed records
// and the commits of its branch (`shared/protocol-path.ts#WorkPath`): each step
// that ended, in the order the work took. A picture that says something false
// costs more than one that is missing, so a step stands where git puts the
// commit its record names, and a step git gives no place is set apart and
// never placed by a guess:
//
// - A step stands at its commit on the line, the commits the head reaches and
//   the base does not, parents before children. Where two steps name one
//   commit, the order is a question of the frame's table, phase, fixes,
//   review, tests, inspection, and last the comments sent back, which were
//   sent on what that commit held.
// - Fixes answer a review, a failed run of a check or comments sent back. They
//   never stand before the step they answer.
// - A phase stands at the latest commit its Status cell names that closes no
//   problem, since a cell may name a later fix beside the commit that built it.
// - The route comes first, then the questions asked at the outset, the plan,
//   and the questions the plan left. A stage's question stands after the step
//   it was asked at, and a changed plan after the fixes of its review, or
//   after that review where it has none. A question of the frame's table stands
//   at the commit that added its row, since a run adds rows late, and with the
//   part that merged where no commit of the line did.
// - A step whose commit the line does not hold, and whose record a copy of the
//   base holds with the same answer, belongs to a part that merged before (`earlier`).
// - Any other step has no known order (`unplaced`).
//
// A record its reader refuses gives no step and is named, as the readers of
// the chain take none of its other lines: a picture that drew the rest of an
// inspection could show the work cleared where the unread verdict withheld it.
// A record that stands and gives nothing is named too: a gate record with no
// run, an inspection with no verdict, and a file of the numbered folders under
// a name no reader knows. A gate record with words below its last run is named
// beside its runs (`gate-lines.ts`).
// The chain's own reading of the records (`chain/standing.ts`) throws there
// instead, since a chain must not go on over such a record.
//
// It reads no file and no git (`work-path-reads.ts` does).
import type { Answers, CameBack, FixesStep, PathReturn, PathStep, QuestionStep, ReviewStep, TestsStep, WorkPath } from "../shared/protocol-path";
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
import { readGateLines } from "./gate-lines";
import { GATE_FILE, INSPECTION_FILE, readGate, readInspection } from "./inspection-records";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import { type PathPlan, readPathPlan, unmarked } from "./path-plan";
import { PLAN_PATH } from "./plan-parts";
import { type Finding, readRoundRecord } from "./round-record";
import { routeRows } from "./routing-declaration";
import { ROW_GONE, type Withheld, findingSays, recordTold, rowTells } from "./withheld-findings";
import { BROAD_GATE_CHECK } from "./workflow";

const slashed = (path: string): string => path.split("\\").join("/");
const DESIGN_PATH = `${FRAME_FOLDER}/${DESIGN_FILE}`;
/** The frame's table of questions, from the work item's directory. */
export const QUESTIONS_PATH = `${FRAME_FOLDER}/${QUESTIONS_FILE}`;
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
const RANK = { question: 0, phase: 1, fixes: 2, review: 3, tests: 4, inspection: 5, "sent-back": 6 } as const;

/** A step as its record gives it: how a step that stands after it names it (`named`), the commits it names, its order at one commit, its number among the steps of its kind, and the words by which a record of the base is known to say the same. A step with no commit names none. */
interface Placed {
  step: PathStep;
  name: string;
  commits: string[];
  rank: number;
  number: number;
  same: string;
  /** The name of the step fixes answer, and the numbers of the problems of a review they closed. */
  answers?: string;
  closes?: number[];
}

/** A question of the frame's table, by the number of its row, or null where the table numbers none. */
interface Asked {
  step: QuestionStep;
  row: string | null;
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
  /** The questions the plan left, as the record of decisions holds them. */
  left: QuestionStep[];
  /** The questions of the frame's table a person answers. */
  asked: Asked[];
  placed: Placed[];
  following: Following[];
  /** The steps whose record names nothing they stand at. */
  nowhere: PathStep[];
  unread: string[];
  planned: PathPlan | null;
}

/** How a step is named to one that stands after it: by its kind and its number, and fixes by what they answer. */
const named = (kind: Exclude<PathStep["kind"], "fixes"> | `fixes ${Answers}`, number: number): string => `${kind} ${String(number)}`;

/** The option an answer is, or opens with, the longest of them, or undefined for an open question and for an answer in other words, whose record does not say which option that is. */
const optionOf = (answer: string | null, options: readonly { label: string }[]): string | undefined =>
  answer === null ? undefined : options.map(({ label }) => label).filter((label) => answer === label || (answer.startsWith(label) && /^[\s:.,;]/u.test(answer.slice(label.length)))).sort((a, b) => b.length - a.length)[0];

/** The options an answer passes over: every option but the one it is or opens with, and none where it is or opens with none of them. */
function others(answer: string | null, options: readonly { label: string }[]): string[] {
  const taken = optionOf(answer, options);
  return taken === undefined ? [] : options.map(({ label }) => label).filter((label) => label !== taken);
}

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
  const standsAfter = ({ stage, number }: AskingStage): string[] => (stage === "build" ? [named("phase", number)] : stage === "round" ? [named("review", number)] : [named("fixes review", number), named("review", number)]);
  for (const { id, asks, options, default: fallback, at } of record.stageQuestions) {
    const ruling = rulingOn(record, id);
    const says = ruling === null ? null : (ruling.says ?? DECIDED_ELSEWHERE);
    steps.following.push({ step: { kind: "question", record: RECORD_FILE, asks, answer: optionOf(says, options) ?? says, fallback, others: others(says, options) }, after: standsAfter(at) });
  }
  return steps;
}

/** The answer a row's Status cell gives: null while it is empty or opens with `open`, in any letters, and otherwise the name it writes in bold, or its words after who answered. */
function rowAnswer(status: string): string | null {
  if (status === "" || /^open\b/iu.test(status)) return null;
  const bold = /\*\*(.+?)\*\*/u.exec(status)?.[1];
  return unmarked(bold ?? status.replace(/^answered\b[^:]*:\s*/u, ""));
}

/** The answer of a row that gives way. */
const ROW_ANSWERED = "Answered";

/** The questions a person answers in the tables of the frame, but for those `known` holds, which the record of decisions tells of. One whose row names a finding of `withheld` has the words that stand in its place, and neither its answer's, nor its default's, nor its options'. Where that record stands and does not read, no open row is given, since its answer may stand there. It throws what the reader of the tables throws. */
function tableQuestions(text: string, known: ReadonlySet<string> | null, withheld: Withheld): Asked[] {
  return tableRows(text).flatMap((row) => {
    const { number, answerer, status, summary, question, options, fallback } = row;
    const answer = rowAnswer(status);
    const asks = oneLine(summary === "" ? question : summary);
    if (answerer !== "a person" || asks === "" || (known === null ? answer === null : known.has(asks) || known.has(oneLine(question)))) return [];
    if (rowTells(row, withheld)) return [{ row: number, step: { kind: "question", record: QUESTIONS_PATH, asks: ROW_GONE, answer: answer === null ? null : ROW_ANSWERED, fallback: null, others: [] } }];
    const labels = [...options.matchAll(/\*\*(.+?)\*\*/gu)].map(([, label]) => ({ label: unmarked(label ?? "") }));
    const taken = /^\*\*(.+?)\*\*/u.exec(fallback)?.[1];
    return [{ row: number, step: { kind: "question", record: QUESTIONS_PATH, asks: unmarked(asks), answer, fallback: taken === undefined ? null : unmarked(taken), others: others(answer, labels) } }];
  });
}

/** The title of a finding as a person reads it: its heading after its number. */
const titleOf = ({ heading }: Pick<Finding, "heading">): string => unmarked(heading.replace(/^### [0-9]+\. /u, ""));

/** What closed something a record asks for: how, at which commit and where it was put off to. */
interface Closed {
  close: { verdict: "fixed" | "rejected" | "deferred"; commit: string | null; home: string | null } | null;
}

/** How each of the things a record asks for ended, and those that were fixed. */
function endedOf<T extends Closed>(asked: readonly T[]): { ended: Pick<ReviewStep, "fixed" | "putOff" | "putOffTo" | "rejected" | "open">; fixed: T[]; commits: string[] } {
  const as = (verdict: "fixed" | "deferred" | "rejected"): T[] => asked.filter(({ close }) => close?.verdict === verdict);
  const [fixed, putOff] = [as("fixed"), as("deferred")];
  return {
    ended: { fixed: fixed.length, putOff: putOff.length, putOffTo: [...new Set(putOff.flatMap(({ close }) => (close?.home ? [unmarked(close.home)] : [])))], rejected: as("rejected").length, open: asked.filter(({ close }) => close === null).length },
    fixed,
    commits: [...new Set(fixed.flatMap(({ close }) => close?.commit ?? []))],
  };
}

/** The fixes of the step `answered`, as its record's closes give them. */
function fixesOf(answered: Placed, answers: Answers, number: number, problems: string[], commits: string[]): Placed {
  const step: FixesStep = { kind: "fixes", record: answered.step.record, answers, number, fixed: problems.length, problems, commits, cameBack: [] };
  const name = named(`fixes ${answers}`, number);
  return { step, name, commits, rank: RANK.fixes, number, same: `${name} ${commits.join(" ")}`, answers: answered.name };
}

/** The links of a problem back to earlier reviews, in the order the record's form gives their lines. */
const linksOf = ({ number: problem, reopens, regression, recurs }: Finding): PathReturn[] =>
  ([["again", reopens], ["by-fix", regression], ["same-place", recurs]] as const).flatMap(([how, to]) => (to === null ? [] : [{ problem, how, round: to.round, number: to.finding }]));

/** A review and its fixes, as the record of round `number` gives them, with what stands in the place of the title of a problem of `withheld`, or null where its reader refuses a line of it. */
function roundSteps(record: string, number: number, text: string, withheld: Withheld): Placed[] | null {
  const problemOf = (finding: Finding): string => findingSays(number, finding, [finding.heading], withheld) ?? titleOf(finding);
  const { target, findings, refusals } = readRoundRecord(text);
  if (target === null || refusals.length > 0) return null;
  const { ended, fixed, commits } = endedOf(findings);
  const grave = (word: string): number => findings.filter(({ severity }) => severity === word).length;
  const step: ReviewStep = { kind: "review", record, number, must: grave("must"), should: grave("should"), ...ended, problems: findings.map(problemOf), returns: findings.flatMap(linksOf), cameBack: [] };
  const name = named("review", number);
  const review: Placed = { step, name, commits: [target.commit], rank: RANK.review, number, same: `${name} ${target.commit}` };
  return [review, ...(fixed.length === 0 ? [] : [{ ...fixesOf(review, "review", number, fixed.map(problemOf), commits), closes: fixed.map(({ number: each }) => each) }])];
}

/** Comments sent back with their fixes, as the record of batch `number` gives them, or null where its reader refuses a line of it. */
function batchSteps(record: string, number: number, text: string): Placed[] | null {
  const { batch, comments, refusals } = readBatchRecord(text);
  if (batch === null || refusals.length > 0) return null;
  const { ended, fixed, commits } = endedOf(comments);
  const step: PathStep = { kind: "sent-back", record, from: comments.some(({ handed }) => handed) ? "pull request" : "person", count: comments.length, checks: comments.filter(({ check }) => check !== null).length, ...ended };
  const name = named("sent-back", number);
  const sent: Placed = { step, name, commits: [batch.head], rank: RANK["sent-back"], number, same: `${name} ${batch.head}` };
  return [sent, ...(fixed.length === 0 ? [] : [fixesOf(sent, "sent-back", number, fixed.map(titleOf), commits)])];
}

/** The number of a failure's run among the runs at one commit: before every run of a gate record, whose numbers start at 0. A failure is handed to a pass before the check runs again. */
const beforeRuns = (failure: number): number => failure - 1_000_000;

/** A failed run of a check with the fixes that answered it, as its failure's record gives them, or null where its reader refuses a line of it. */
function failureSteps(record: string, number: number, text: string): Placed[] | null {
  const { failure, close, refusals } = readFailureRecord(text);
  if (failure === null || refusals.length > 0) return null;
  const check = failure.check === BROAD_GATE_CHECK.name ? null : failure.check;
  const step: TestsStep = { kind: "tests", record, outcome: "failed", check, onBase: false, rerun: false, failedIn: null, answer: close?.verdict ?? "open", notes: false, ignoredChanged: false, ignoredUnread: false, commit: failure.head };
  const run: Placed = { step, name: `failure ${String(number)}`, commits: [failure.head], rank: RANK.tests, number: beforeRuns(number), same: `failure ${String(number)} ${failure.head}` };
  return [run, ...(close?.verdict === "fixed" ? [fixesOf(run, "tests", number, close.cases.map(unmarked), [close.commit])] : [])];
}

/** The runs a gate record holds, of its blocks and of its lines, with whether words stand below the last of them, or null where its reader refuses a line of it or it holds no run. A run the records of `failures` tell of too is the one step they give, which takes the count of the files from it. */
function gateSteps(text: string, failures: readonly Placed[]): { steps: Placed[]; wordsBelow: boolean } | null {
  const { runs: blocks, refusals } = readGate(text);
  if (refusals.length > 0) return null;
  const { runs, wordsBelow } = readGateLines(text, blocks);
  if (runs.length === 0) return null;
  const told = new Set(failures.filter(({ step }) => step.kind === "tests" && step.check === null));
  const steps = runs.flatMap((run, at): Placed[] => {
    const { block, failedIn } = run;
    const commit = block === null ? run.commit : block.commit;
    const known = block === null ? [...told].find(({ commits: [head = ""] }) => head.startsWith(commit) || commit.startsWith(head)) : undefined;
    if (known !== undefined) {
      told.delete(known);
      (known.step as TestsStep).failedIn = failedIn;
      return [];
    }
    const [check, base] = [block?.check ?? null, block?.failedAtBase ?? null];
    const failed = block === null || base !== null;
    const step: TestsStep = { kind: "tests", record: GATE_PATH, outcome: failed ? "failed" : "passed", check, onBase: base !== null, rerun: block !== null && run.rerun, failedIn, answer: null, notes: block !== null && run.notes, ignoredChanged: block !== null && run.ignoredChanged, ignoredUnread: block !== null && run.ignoredUnread, commit };
    return [{ step, name: `run ${String(at)}`, commits: [commit], rank: RANK.tests, number: at, same: `run ${commit} ${check ?? ""} ${base ?? ""}${block === null ? "failed" : ""}` }];
  });
  return { steps, wordsBelow };
}

/** The verdicts an inspection holds, or null where its reader refuses a line of it or it holds none. */
function inspectionSteps(text: string): Placed[] | null {
  const { verdicts, refusals } = readInspection(text);
  if (verdicts.length === 0 || refusals.length > 0) return null;
  return verdicts.map(({ commit, is, says }, at) => ({ step: { kind: "inspection", record: INSPECTION_FILE, outcome: is, says: says === null ? null : unmarked(says), commit }, name: `inspection ${String(at)}`, commits: [commit], rank: RANK.inspection, number: at, same: `inspection ${commit} ${is}` }));
}

/** Says on each review, and on the fixes that closed the problem, which later review found a problem of it again. A link that names no problem of the review says of none. */
function cameBack(placed: readonly Placed[]): void {
  const reviews = placed.flatMap(({ step }) => (step.kind === "review" ? [step] : []));
  for (const { step, closes } of placed) {
    if (step.kind !== "review" && !(step.kind === "fixes" && closes !== undefined)) continue;
    const back = reviews.flatMap(({ number: round, returns }) => returns.flatMap(({ how, round: to, number }): CameBack[] => (how === "again" && to === step.number && round > step.number && number !== null ? [{ problem: number, round }] : [])));
    step.cameBack = back.filter(({ problem }) => closes === undefined || closes.includes(problem)).sort((a, b) => a.round - b.round);
  }
}

/** What the records of a work item say of its path, with no word on a finding of `withheld`. */
function readPathRecords(texts: PathTexts, withheld: Withheld): PathRecords {
  const unread = new Set<string>();
  const records: PathRecords = { outset: [], plan: null, left: [], asked: [], placed: [], following: [], nowhere: [], unread: [], planned: null };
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
    const { outset, left, following, nowhere } = decisionSteps(recordTold(decided, withheld));
    records.outset.push(...outset);
    records.left.push(...left);
    records.following.push(...following);
    records.nowhere.push(...nowhere);
  }
  const known = decided === null && texts.has(RECORD_FILE) ? null : new Set((decided?.questions ?? []).map(({ asks }) => asks));
  records.asked.push(...(taken(QUESTIONS_PATH, (text) => tableQuestions(text, known, withheld)) ?? []));

  const planned = taken(PLAN_PATH, (text) => readPathPlan(text, readIssueRecord(texts.get(ISSUE_FILE) ?? "")?.number ?? null));
  if (planned?.unread) unread.add(PLAN_PATH);
  records.planned = planned;
  const design = taken(DESIGN_PATH, (text) => text);
  if (planned !== null || design !== null) records.plan = { kind: "plan", record: planned === null ? DESIGN_PATH : PLAN_PATH, phases: planned?.phases.length ?? 0 };
  for (const { number, says, state, commits } of planned?.phases ?? []) {
    if (state !== "built") continue;
    const left = `${slashed(PHASES_FOLDER)}/${phaseFile(number)}`;
    records.placed.push({ step: { kind: "phase", record: texts.has(left) ? left : PLAN_PATH, number, says }, name: named("phase", number), commits, rank: RANK.phase, number, same: `${named("phase", number)} ${commits.join(" ")}` });
  }
  for (const { round } of design === null ? [] : frameFoot(design).reframes) {
    const after = /^[1-9][0-9]*$/u.test(round) ? Number(round) : null;
    records.following.push({ step: { kind: "plan-changed", record: DESIGN_PATH, round: after }, after: after === null ? [] : [named("fixes review", after), named("review", after)] });
  }

  for (const { folder, number } of NUMBERED) {
    const read = folder === NUMBERED[0].folder ? roundSteps : folder === NUMBERED[1].folder ? batchSteps : failureSteps;
    const files = [...texts.keys()].flatMap((path) => {
      if (!path.startsWith(`${folder}/`)) return [];
      const at = number(path.slice(folder.length + 1));
      // Each file there stands since something was recorded, and under another name no reader says what.
      if (at === null) unread.add(path);
      return at === null ? [] : [{ path, at }];
    });
    for (const { path, at } of files.sort((a, b) => a.at - b.at)) records.placed.push(...(taken(path, (text) => read(path, at, text, withheld)) ?? []));
  }
  const gate = taken(GATE_PATH, (text) => gateSteps(text, records.placed));
  if (gate?.wordsBelow) unread.add(GATE_PATH);
  records.placed.push(...(gate?.steps ?? []), ...(taken(INSPECTION_FILE, inspectionSteps) ?? []));
  cameBack(records.placed);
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

/**
 * The newest fixes that neither a later review nor a cleared inspection read,
 * by what they answer, or null. Only fixes that stand on the line are asked
 * for, since of the others nothing says what came after them. A later review
 * or a cleared inspection that has no place may have read them, so none is
 * named then. One of the part that merged before, `earlier`, may have read
 * them too on a branch cut before that part was done: a review whose number is
 * higher than that of the review they answer, which the path draws after them
 * (`shared/path-short.ts`), and, where the part held the fixes (`inPart`), a
 * cleared inspection, and a review where they answer none.
 */
function unverifiedOf(held: readonly Placed[], records: readonly Placed[], at: ReadonlyMap<Placed, number>, earlier: readonly Placed[], inPart: (fixes: Placed) => boolean): WorkPath["unverified"] {
  for (const placed of held.toReversed()) {
    const { step: fixes } = placed;
    if (fixes.kind !== "fixes") continue;
    const own = at.get(placed) ?? 0;
    const reads = records.filter(({ step }) => (step.kind === "review" && (fixes.answers !== "review" || step.number > fixes.number)) || (step.kind === "inspection" && step.outcome === "cleared"));
    const mayHaveRead = (each: Placed): boolean => {
      const place = at.get(each);
      if (place !== undefined) return place >= own;
      return !earlier.includes(each) || (each.step.kind === "review" && fixes.answers === "review") || inPart(placed);
    };
    if (!reads.some(mayHaveRead)) return { answers: fixes.answers, number: fixes.number };
  }
  return null;
}

/** What the path is read from: the commit the records were read at, their texts there and the commits of the line, parents before children. */
export interface PathRead {
  head: string;
  texts: PathTexts;
  line: readonly string[];
  /** The findings the path is to give no word of, as one a public text draws (`public-records.ts`), and none for the window's. */
  withheld?: Withheld;
}

/** The order of the kinds in the group of a part that merged. */
const KIND_ORDER: readonly PathStep["kind"][] = ["question", "phase", "review", "fixes", "tests", "inspection", "sent-back"];

/** What git says besides the line: the texts of `PathReading.ofBase` at each copy of the base, and the commit of the line that added each row of the frame's table, by the row's number. */
export interface PathGit {
  onBase?: readonly PathTexts[];
  added?: ReadonlyMap<string, string>;
}

/** A reading of the records at the head. `ofBase` names, by their paths from the work item's directory, the records whose texts on the base `path` takes, once for each copy of the base. They are those that give a step whose commit the line does not hold, whose texts there say whether the step belongs to a part that merged, and beside them those that give fixes on the line, whose texts there say whether that part held the fixes. It is empty where every step has its place. `asks` says that a step is a question of the frame's table, whose rows `path` takes the commits of. */
export interface PathReading {
  ofBase: string[];
  asks: boolean;
  path: (git?: PathGit) => WorkPath;
}

/** Reads the path of the work item (`shared/protocol-path.ts#WorkPath`) from its records and the line. */
export function readPath({ head, texts, line, withheld = new Map() }: PathRead): PathReading {
  const records = readPathRecords(texts, withheld);
  const placeOf = placesOn(line);
  const placesOf = ({ commits }: Placed): number[] => commits.flatMap((commit) => placeOf(commit) ?? []);
  const closing = new Set(records.placed.filter(({ step }) => step.kind === "fixes").flatMap(placesOf));
  const at = new Map<Placed, number>();
  for (const placed of records.placed) {
    const places = placesOf(placed);
    const built = placed.step.kind === "phase" ? places.filter((place) => !closing.has(place)) : [];
    if (places.length > 0) at.set(placed, Math.max(...(built.length > 0 ? built : places)));
  }
  const off = records.placed.filter((placed) => !at.has(placed));
  // What says that a phase was built is the plan, whose Status cell names its commit, and not the file the phase left.
  const offLine = off.filter(({ commits }) => commits.length > 0);
  const fixed = offLine.length === 0 ? [] : [...at.keys()].filter(({ step }) => step.kind === "fixes");
  const ofBase = [...new Set([...offLine, ...fixed].map(({ step }) => (step.kind === "phase" ? PLAN_PATH : step.record)))];
  const path = ({ onBase = [], added = new Map() }: PathGit = {}): WorkPath => {
    const asked = records.asked.map(({ step, row }, number): Placed => ({ step, name: named("question", number), commits: row === null ? [] : [added.get(row) ?? []].flat(), rank: RANK.question, number, same: "" }));
    const all = new Map([...at, ...asked.flatMap((each) => placesOf(each).map((place) => [each, place] as const))]);
    // A row no commit of the line added is older than the line, as one of a part that merged. A row with no number is one git cannot be asked for.
    const older = asked.filter((each, index) => !all.has(each) && records.asked[index]?.row !== null);
    const bases = onBase.map((each) => readPathRecords(each, withheld));
    const merged = new Set(bases.flatMap(({ placed }) => placed.map(({ same }) => same)));
    // The part held fixes where the base's record closes a problem by a commit of theirs. A record there that does not read may close one.
    const inPart = ({ step, commits }: Placed): boolean => bases.some(({ placed, unread }) => unread.includes(step.record) || placed.some((each) => each.step.kind === "fixes" && each.step.record === step.record && each.commits.some((commit) => commits.includes(commit))));
    const placed = [...asked, ...records.placed];
    return composed(head, { ...records, placed }, all, new Set(placed.filter((each) => older.includes(each) || (!all.has(each) && each.commits.length > 0 && merged.has(each.same)))), inPart);
  };
  return { ofBase, asks: records.asked.some(({ row }) => row !== null), path };
}

/** The path of the records whose steps stand on the line at the places `at` gives, with `merged` those of a part that merged before, and `inPart` whether that part held fixes of the line. */
function composed(head: string, records: PathRecords, at: ReadonlyMap<Placed, number>, merged: ReadonlySet<Placed>, inPart: (fixes: Placed) => boolean): WorkPath {
  // Fixes never stand before the step they answer, though a problem can be closed by a commit its review had read. Fixes that share a commit stand in the order of what they answer.
  const byName = new Map(records.placed.map((placed) => [placed.name, placed]));
  const place = (placed: Placed): readonly number[] => {
    const own = at.get(placed) ?? 0;
    const answered = placed.answers === undefined ? undefined : byName.get(placed.answers);
    const found = answered === undefined ? undefined : at.get(answered);
    if (answered === undefined || found === undefined) return [own, placed.rank, placed.number];
    return found >= own ? [found, answered.rank, answered.number, 1] : [own, placed.rank, found, placed.number];
  };
  const byPlace = (a: Placed, b: Placed): number => {
    const [one, other] = [place(a), place(b)];
    return one.map((part, index) => part - (other[index] ?? 0)).find((apart) => apart !== 0) ?? one.length - other.length;
  };
  const held = [...at.keys()].sort(byPlace);
  const off = records.placed.filter((placed) => !at.has(placed));
  const earlier = off.filter((placed) => merged.has(placed)).sort((a, b) => KIND_ORDER.indexOf(a.step.kind) - KIND_ORDER.indexOf(b.step.kind) || a.number - b.number);
  const apart = off.filter((placed) => !earlier.includes(placed));

  /** The steps of a group, each with those that stand after it. Fixes in the part that merged give their place to the step they answer, which counts them. */
  const waiting = new Set(records.following);
  const withFollowing = (group: readonly Placed[], leavesOut: (placed: Placed) => boolean = () => false): PathStep[] =>
    group.flatMap((placed) => {
      const after = [...waiting].filter(({ after }) => after.find((each) => byName.has(each)) === placed.name);
      for (const each of after) waiting.delete(each);
      return [...(leavesOut(placed) ? [] : [placed.step]), ...after.map(({ step }) => step)];
    });
  const counted = ({ answers }: Placed): boolean => earlier.some(({ name }) => name === answers);
  const steps = [...records.outset, ...(records.plan === null ? [] : [records.plan]), ...records.left, ...withFollowing(held)];
  const group = withFollowing(earlier, counted);
  const unplaced = [...withFollowing(apart), ...[...waiting].map(({ step }) => step), ...records.nowhere];
  const unverified = unverifiedOf(held, records.placed, at, earlier, inPart);
  const { phases = [], buildAfter = null, order = [], orderInWords = 0 } = records.planned ?? {};
  return { head, steps, earlier: group, unplaced, unread: records.unread, phases: phases.map(({ number, state, says }) => ({ number, state, says })), unverified, buildAfter, order, orderInWords };
}
