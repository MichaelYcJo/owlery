// The findings a public text names and gives no word of: each finding of a
// review round that was put off while it `exposes` something (a word of
// `record-blocks.ts#COSTS`), and that no round record says is fixed since. In
// the place of such a finding's title, places and grounds a public text says
// that the person reads it in Owlery. So it does in the place of a decision, a
// step, a question, an answer or a part of a Markdown text whose own words name
// it, since nothing says where the words on the finding end. The work
// item's records and the window keep its words, and the records stand on the
// pull request's branch: a public text stops leading a reader to the finding,
// and hides it from nobody who opens its record.
//
// A composer of a text that can be public asks none of this itself. It takes
// the records told already from `public-records.ts`, and the list of a
// release, which reads a working tree with no native module, takes them from
// `settle.ts#readSettle`. A text made of words no work item's records stand
// beside, as the body of a settle's pull request, is told against `ANY_FINDING`.
//
// What a finding costs a person is the word an orchestrator said, and the end
// of a decision's `grounds:` line keeps it (`chain/costs-told.ts`). No other
// record marks a finding, so these rules say what each state of that mark is:
//
// - One `exposes` counts, whichever decision says it and whatever word another
//   decision says of the same finding.
// - An end that does not read withholds each finding its decision put off,
//   since the word `exposes` may stand in it, and so does a decision that a
//   finding is closed to and that the record does not hold.
// - A finding no decision said a cost of stands with its words.
// - A reversal of the decision that a fix pass carried out (`applied`) keeps
//   the finding withheld, since the person's words may have asked for anything
//   and the record does not say which finding the pass fixed. What these
//   texts say of the finding is then that the decision was reversed, and no
//   longer that it is put off.
//
// The defect, and not the number it was given, is what is withheld. So the
// findings a `reopens:` line joins to a withheld one are withheld with it, in
// both directions, and so is a finding a `recurs:` line joins to one where
// neither is fixed. This module starts no process and reads no file, and it
// imports nothing that loads a native module, since the settle's command runs
// with none (`settle.ts`).
import type { BackFinding, BackRecords } from "../shared/protocol-back-records";
import { FILES_OUTSIDE_OPENS, KEPT_OPENS, KEPT_OUTSIDE_OPENS, UNRULED_OPENS } from "../shared/finding-step";
import { FILING_STEP_OPENS } from "../shared/filing-step";
import { returnedOf } from "../shared/returned-step";
import { COSTS_TOLD, costsTaken } from "./chain/costs-told";
import { ownDecided, ownHeavy } from "./chain/own-lines";
import { findingsNamed } from "./finding-names";
import { rulesOn } from "./chain/stage-rulings";
import type { DecisionBlock, DecisionRecord, DecisionState, QuestionBlock, StageQuestion, StepBlock } from "./decision-record-text";
import { gfmLines, walk } from "./markdown-walk";
import type { Finding } from "./round-record";

/** One round's findings, as its record holds them. */
export interface RoundFindings {
  round: number;
  findings: readonly Pick<Finding, "number" | "close" | "reopens" | "recurs">[];
}

/** The withheld findings, each under its name `round-<N>#<n>`: `reversed` where the decision it is closed to was reversed and a fix pass carried the reversal out, and `put off` for each other. */
export type Withheld = Pick<ReadonlyMap<string, "put off" | "reversed">, "has" | "get" | "size">;

/** Every finding as a withheld one, for a text that stands beside no work item's records: which finding of which work item a name in it means, nothing there says. */
export const ANY_FINDING: Withheld = { has: () => true, get: () => "put off", size: Infinity };

/** What a public text says in the place of a withheld finding's title. */
const PUT_OFF = "This finding is put off to the person, who reads it in Owlery.";
/** What it says of a `reversed` one, which is no longer put off and which no record says is fixed. */
const REVERSED = "The person reversed the decision that put this finding off, and a fix pass carried the reversal out. The person reads the finding in Owlery.";
/** What it says of one joined to a withheld finding, whose own close put nothing off, as where a fix of it did not hold. */
const TELLS = "This finding tells of one that the person reads in Owlery.";
/** The first and the last in a decision's grounds, after a finding's name. */
const GROUNDS_PUT_OFF = "put off to the person, who reads it in Owlery";
const GROUNDS_TELL = "these grounds tell of a finding that the person reads in Owlery";
/** What it says in the place of a line that names a withheld finding in a role's own words. `says` opens with what the line is. */
const tellsOf = (says: string): string => `${says} of a finding that the person reads in Owlery.`;

/** Each finding of a decision's list with its value, as `chain/own-lines.ts#settlementDecided` writes them. */
const ITEM = /(round-[1-9][0-9]*#[1-9][0-9]*) (fix|reject|defer|follow-up)(?![\w-])/gu;

const nameOf = (round: number, finding: number): string => `round-${String(round)}#${String(finding)}`;
const putsOff = (value: string): boolean => value === "defer" || value === "follow-up";

/** The findings a decision's grounds mark: each whose cost is `exposes`, and where the end that says the costs does not read, each that end names and each the decision put off. */
function marked({ decided, grounds }: Pick<DecisionBlock, "decided" | "grounds">): string[] {
  const at = grounds.lastIndexOf(COSTS_TOLD);
  if (at === -1) return [];
  const { costs } = costsTaken(grounds);
  if (costs.size > 0) return [...costs].flatMap(([name, cost]) => (cost === "exposes" ? [name] : []));
  return [...findingsNamed(grounds.slice(at)), ...[...decided.matchAll(ITEM)].flatMap(([, name = "", value = ""]) => (putsOff(value) ? [name] : []))];
}

/**
 * The withheld findings of a work item, by the rules this module's head
 * gives, from the decisions of its `decisions.md` and the findings of its
 * round records. A marked finding is fixed since where its own close reads
 * `fixed` and no later finding reopens it, or where each finding that reopens
 * it is fixed in the same sense. One that reopens it and was rejected is not counted. A finding a decision marks and no round
 * record holds is withheld too, for the decision's grounds.
 */
export function findingsWithheld(decisions: readonly Pick<DecisionBlock, "id" | "decided" | "grounds" | "state">[], rounds: readonly RoundFindings[]): ReadonlyMap<string, "put off" | "reversed"> {
  const findings = new Map(rounds.flatMap(({ round, findings: each }) => each.map((finding) => [nameOf(round, finding.number), finding] as const)));
  const named = (reference: Finding["reopens"]): string | null => (reference === null || reference.finding === null ? null : nameOf(reference.round, reference.finding));
  const reopeners = new Map<string, string[]>();
  for (const [name, { reopens }] of findings) {
    const earlier = named(reopens);
    if (earlier !== null) reopeners.set(earlier, [...(reopeners.get(earlier) ?? []), name]);
  }
  const verdictOf = (name: string): string | undefined => findings.get(name)?.close?.verdict;
  /** The findings that reopen one and stand: a rejected one reopens nothing, unless a finding that stands reopens it in its turn. */
  const standing = (name: string, seen: readonly string[] = []): string[] =>
    seen.includes(name) ? [] : (reopeners.get(name) ?? []).filter((each) => verdictOf(each) !== "rejected" || standing(each, [...seen, name]).length > 0);
  const mended = (name: string, seen: readonly string[] = []): boolean => {
    if (seen.includes(name)) return false;
    const later = standing(name);
    return later.length === 0 ? verdictOf(name) === "fixed" : later.every((each) => mended(each, [...seen, name]));
  };
  const held = new Set(decisions.map(({ id }) => `decision ${String(id)}`));
  const unheld = [...findings].flatMap(([name, { close }]) => (close?.verdict === "deferred" && (close.home ?? "").startsWith("decision ") && !held.has(close.home ?? "") ? [name] : []));
  const withheld = new Set([...decisions.flatMap(marked), ...unheld].filter((name) => !mended(name)));
  // Each finding is taken with those it is joined to, until a pass over the findings takes none.
  for (let size = -1; size !== withheld.size; ) {
    size = withheld.size;
    for (const [name, { reopens, recurs }] of findings) {
      const joined = [named(reopens), ...[named(recurs)].filter((earlier) => earlier !== null && !mended(earlier) && !mended(name))].filter((earlier) => earlier !== null);
      for (const earlier of joined) {
        if (withheld.has(earlier)) withheld.add(name);
        else if (withheld.has(name)) withheld.add(earlier);
      }
    }
  }
  const applied = new Set(decisions.flatMap(({ id, state }) => (state.is === "applied" ? [`decision ${String(id)}`] : [])));
  return new Map([...withheld].map((name) => [name, applied.has(findings.get(name)?.close?.home ?? "") ? "reversed" : "put off"]));
}

/** Whether a text names a withheld finding, in any spelling `finding-names.ts` reads. `round` is the round of a finding it names with none. */
const tells = (text: string, withheld: Withheld, round: number | null = null): boolean => findingsNamed(text, round).some((name) => withheld.has(name));

/** What a `grounds:` line opens with that ties its block to another: to the stage's question it rules on (`chain/stage-rulings.ts`), or to the returned decision it stands beside (`shared/returned-step.ts`). The words that give way leave it, so the two are still read as one matter. */
const TIES = /^On (?:question|the reversal of decision) [1-9][0-9]*: /u;
/** What a step's `does:` line opens with that says which kind it is of, the longer before the shorter. */
const KINDS = [FILES_OUTSIDE_OPENS, KEPT_OUTSIDE_OPENS, KEPT_OPENS, UNRULED_OPENS, `${FILING_STEP_OPENS} `];

/** What stands in the place of a `grounds:` line that gives way. */
const groundsGone = (grounds: string): string => `${TIES.exec(grounds)?.[0] ?? ""}${tellsOf("These grounds tell")}`;
/** What stands in the place of any other line of a block. */
const LINE_GONE = tellsOf("This line tells");

/** The person's words on a decision and the crafter's on why a reversal did not hold, as the state of a decision keeps them. */
const stateWords = (state: DecisionState): string[] => (state.is === "decided" ? [] : state.is === "returned" ? [state.message, state.why] : [state.message]);

/** The state without those words. */
function stateGone(state: DecisionState): DecisionState {
  if (state.is === "decided") return state;
  return state.is === "returned" ? { ...state, message: LINE_GONE, why: LINE_GONE } : { ...state, message: LINE_GONE };
}

/** A decision's grounds without the end that says what the findings it put off cost. */
function groundsAlone(grounds: string): string {
  const at = grounds.lastIndexOf(COSTS_TOLD);
  return at === -1 ? grounds : grounds.slice(0, at);
}

/** Whether a decision tells of a withheld finding: one of its lines or the words on its state name it, or it is a fold that takes it by its number. */
function decisionTells({ decided, grounds, heavy, state }: Pick<DecisionBlock, "decided" | "grounds" | "heavy" | "state">, withheld: Withheld): boolean {
  return (ownDecided(decided) ?? []).some((name) => withheld.has(name)) || [decided, groundsAlone(grounds), heavy ?? "", ...stateWords(state)].some((line) => tells(line, withheld));
}

/**
 * A decision as a public text gives it, `told` where it tells of a withheld
 * finding or stands in one matter with a block that does (`recordTold`). One
 * whose `decided:` line is Owlery's own (`chain/own-lines.ts`) keeps that
 * line, and its grounds give way by `groundsTold`. Any other decision is taken
 * for a role's words, and its three lines give way, since the line beside the
 * one that names the finding says what was decided of the same thing. The
 * words on the state of either give way with them: a person reverses such a
 * decision in words on the finding it put off.
 */
function decisionTold(decision: DecisionBlock, told: boolean, withheld: Withheld): DecisionBlock {
  const { id, decided, grounds, heavy, state } = decision;
  const folds = ownDecided(decided);
  if (!told) return { ...decision, grounds: groundsAlone(grounds) };
  const gone = { ...decision, heavy: heavy === null ? null : LINE_GONE, state: stateGone(state) };
  if (folds === null) return { ...gone, decided: tellsOf(`Decision ${String(id)} tells`), grounds: groundsGone(grounds) };
  return { ...gone, heavy: heavy !== null && ownHeavy(heavy) ? heavy : gone.heavy, grounds: folds.some((name) => withheld.has(name)) ? groundsGone(grounds) : groundsTold({ decided, grounds }, withheld) };
}

/** A step that gives way: its three lines, but for what its `does:` opens with where that says its kind. */
function stepGone(step: StepBlock): StepBlock {
  const kind = KINDS.find((opens) => step.does.startsWith(opens)) ?? "";
  return { ...step, does: `${kind}${tellsOf(`Step ${String(step.id)} tells`)}`, how: LINE_GONE, grounds: groundsGone(step.grounds) };
}

/** A question that gives way, one of a stage or one the person is asked: its words, its options, its default and its answer. */
function questionGone<Q extends QuestionBlock | StageQuestion>(question: Q): Q {
  const gone = { ...question, asks: tellsOf(`Question ${String(question.id)} tells`), grounds: groundsGone(question.grounds), options: [], default: null };
  return "state" in question && question.state.is === "answered" ? { ...gone, state: { is: "answered", answer: tellsOf("This answer tells") } } : gone;
}

/** Every word a question holds. */
const questionWords = (question: QuestionBlock | StageQuestion): string[] => [question.asks, question.grounds, question.default ?? "", ...question.options.flatMap(({ label, implies }) => [label, implies]), ...("state" in question && question.state.is === "answered" ? [question.state.answer] : [])];

/**
 * A work item's record of decisions as a public text gives it, every line of
 * it that a role or a person wrote among them, its ids, its kinds and its
 * order as they stand. A block that names a withheld finding gives way, and so
 * does each block of one matter with it, which seldom names it again: a
 * stage's question with each ruling on it, and a returned decision with the
 * step beside it. Every other block stands as it was, without the end of a
 * decision's grounds that says what the findings put off cost.
 */
export function recordTold(record: DecisionRecord, withheld: Withheld): DecisionRecord {
  const { decisions, questions, stageQuestions, steps } = record;
  const words = (...lines: string[]): boolean => lines.some((line) => tells(line, withheld));
  const blocks = [
    ...decisions.map((decision) => ({ block: decision as object, tells: decisionTells(decision, withheld), ties: [`decision ${String(decision.id)}`, rulesOn(decision.grounds)] })),
    ...questions.map((question) => ({ block: question, tells: words(...questionWords(question)), ties: [rulesOn(question.grounds)] })),
    // A review and a fix pass ask of the findings of their round, and a build of none.
    ...stageQuestions.map((question) => ({ block: question, tells: questionWords(question).some((line) => tells(line, withheld, question.at.stage === "build" ? null : question.at.number)), ties: [question.id] })),
    ...steps.map((step) => ({ block: step, tells: words(step.does, step.how, step.grounds), ties: [rulesOn(step.grounds), returnedOf(step.grounds) === null ? null : `decision ${String(returnedOf(step.grounds))}`] })),
  ];
  const told = new Set<object>();
  const matters = new Set<string | number | null>();
  // A block joins the matter of each block it is tied to, until a pass over the blocks takes none.
  for (let size = -1; size !== told.size; ) {
    size = told.size;
    for (const { block, tells: own, ties } of blocks) {
      if (!own && !ties.some((tie) => tie !== null && matters.has(tie))) continue;
      told.add(block);
      for (const tie of ties) if (tie !== null) matters.add(tie);
    }
  }
  const said = (lines: DecisionRecord["refusals"]): DecisionRecord["refusals"] => lines.map((line) => (words(line.why) ? { ...line, why: LINE_GONE } : line));
  return {
    decisions: decisions.map((decision) => decisionTold(decision, told.has(decision), withheld)),
    questions: questions.map((question) => (told.has(question) ? questionGone(question) : question)),
    noBatch: record.noBatch === null ? null : lineTold(record.noBatch, withheld),
    stageQuestions: stageQuestions.map((question) => (told.has(question) ? questionGone(question) : question)),
    steps: steps.map((step) => (told.has(step) ? stepGone(step) : step)),
    refusals: said(record.refusals),
    notices: said(record.notices),
  };
}

/** One line of a role's or a person's words, which stands in no block, as a public text gives it: whole, or none of it where it names a withheld finding. */
export function lineTold(line: string, withheld: Withheld): string {
  return tells(line, withheld) ? LINE_GONE : line;
}

/** A value with each text in it told by `lineTold`, for a value whose texts each stand alone. */
export function valueTold<T>(value: T, withheld: Withheld): T {
  const told = (each: unknown): unknown => {
    if (typeof each === "string") return lineTold(each, withheld);
    if (Array.isArray(each)) return each.map(told);
    return typeof each === "object" && each !== null ? Object.fromEntries(Object.entries(each).map(([key, one]) => [key, told(one)])) : each;
  };
  return told(value) as T;
}

/** A line of a block that holds a finding's name and no word on it, as a verdict's `confirms:` line does. */
const BARE = /^[A-Za-z][a-z -]*: round-[1-9][0-9]*#[1-9][0-9]*$/u;

/** The lines of a record's block as a public text copies them, as many as they were, the key of a line that gives way kept. A line that holds the name alone stays. */
export function linesTold(lines: readonly string[], withheld: Withheld): string[] {
  return lines.map((line) => (tells(line, withheld) && !BARE.test(line) ? `${/^[A-Za-z][a-z -]*: /u.exec(line)?.[0] ?? ""}${LINE_GONE}` : line));
}

/** Whether a row of the frame's table of questions tells of a withheld finding: one of its cells names it. */
export const rowTells = (cells: object, withheld: Withheld): boolean => Object.values(cells).some((cell) => typeof cell === "string" && tells(cell, withheld));
/** What stands in the place of such a row's question. */
export const ROW_GONE = tellsOf("This question tells");

/** How deep a heading stands, from 1, or 0 for a line that is none. */
const depthOf = (line: string): number => /^(#{1,6})(?:[ \t]|$)/u.exec(line)?.[1]?.length ?? 0;

/**
 * A Markdown text a role or a person wrote, as a public text gives it. What
 * names a withheld finding gives way with what stands beside it, since the
 * sentences around the name go on with the finding and seldom name it again:
 * the whole section under the nearest heading of the second level or a deeper
 * one, with the sections under that, and where no such heading stands above
 * it, its paragraph, its list item with what the item holds, its table, or its
 * fence with the paragraph before it. Every other line stands as it was.
 */
export function textTold(text: string, withheld: Withheld): string {
  return partsTold(text, withheld).text;
}

/** The text of `textTold` with how many of its parts gave way. */
export function partsTold(text: string, withheld: Withheld): { text: string; gone: number } {
  if (!tells(text, withheld)) return { text, gone: 0 };
  const lines = gfmLines(text);
  const { kinds } = walk(lines);
  const parts: { depth: number; lines: string[] }[] = [];
  for (const [at, line] of lines.entries()) {
    const last = parts.at(-1);
    const [live, before] = [kinds[at] === "live", lines[at - 1] ?? ""];
    const depth = live ? depthOf(line) : 0;
    // Under a heading of the second level or a deeper one, a part ends at the next heading alone.
    const sectioned = (last?.depth ?? 0) > 1;
    const starts = depth > 0 || (!sectioned && live && /^\S/u.test(line) && (before.trim() === "" || last?.depth === 1 || /^(?:[-+*]|[0-9]{1,9}[.)])[ \t]/u.test(line)));
    if (last === undefined || starts) parts.push({ depth, lines: [line] });
    else last.lines.push(line);
  }
  const told: string[] = [];
  let [under, gone] = [0, 0];
  for (const { depth, lines: part } of parts) {
    if (under > 0 && depth > under) continue;
    under = 0;
    // Read whole, since a name may run over a line's end.
    if (!tells(part.join("\n"), withheld)) {
      told.push(...part);
      continue;
    }
    if (depth > 1) under = depth;
    gone += 1;
    // The item of a list stays one, and the blank lines at the part's end still set the next part off.
    const end = part.findLastIndex((line) => line.trim() !== "") + 1;
    told.push(`${/^(?:[-+*]|[0-9]{1,9}[.)])[ \t]+/u.exec(part[0] ?? "")?.[0] ?? ""}${tellsOf("This part tells")}`, ...part.slice(end));
  }
  return { text: `${told.join("\n")}${/[\r\n]$/u.test(text) ? "\n" : ""}`, gone };
}

/**
 * A decision's grounds as a public text gives them: without the end that says
 * what the findings put off cost, whether or not that end reads, and with no
 * word of a withheld finding. Where the decision settles or weighs findings
 * and each one's part can be told apart, the part of a withheld finding, and
 * that of another finding whose part names one, gives way alone. In any other
 * grounds that name a withheld finding, all of them give way, since nothing
 * says where the words on it end.
 */
function groundsTold({ decided, grounds }: Pick<DecisionBlock, "decided" | "grounds">, withheld: Withheld): string {
  const line = groundsAlone(grounds);
  if (!tells(line, withheld)) return line;
  const items = [...decided.matchAll(ITEM)].map(([, name = "", value = ""]) => ({ name, value }));
  const opens = /^On round [1-9][0-9]*'s record at blob [0-9a-f]+: /u.exec(line)?.[0] ?? "";
  const parts = partsOf(line.slice(opens.length), items.map(({ name }) => name));
  if (parts === null) return groundsGone(line);
  const told = items.map(({ name, value }, each) => {
    const part = parts[each] ?? "";
    if (withheld.get(name) === "put off" && putsOff(value)) return `${name}: ${GROUNDS_PUT_OFF}`;
    return withheld.has(name) || tells(part, withheld) ? `${name}: ${GROUNDS_TELL}` : `${name}: ${part}`;
  });
  return `${opens}${told.join("; ")}`;
}

/** The text after each name of `names` in grounds written `<name>: <text>; <name>: <text>`, in the order of the names, or null where the text is not in that shape or opens a name's part twice, so that no part's end is certain. */
function partsOf(text: string, names: readonly string[]): string[] | null {
  const whole = `; ${text}`;
  const openers = names.map((name) => `; ${name}: `);
  const starts = openers.map((opener) => whole.indexOf(opener));
  const certain = openers.every((opener, at) => starts[at] === whole.lastIndexOf(opener) && (starts[at] ?? -1) > (at === 0 ? -1 : (starts[at - 1] ?? -1)));
  if (names.length === 0 || !certain || starts[0] !== 0) return null;
  return openers.map((opener, at) => whole.slice((starts[at] ?? 0) + opener.length, starts[at + 1] ?? whole.length));
}

/** What a public text says in the place of a finding's title, or null for one whose title stands: a withheld one, by its state and by how it was closed, and another whose own words name a withheld one. */
export function findingSays(round: number, { number, close }: { number: number; close: { verdict: string } | null }, words: readonly string[], withheld: Withheld): string | null {
  const state = withheld.get(nameOf(round, number));
  if (state === undefined) return words.some((each) => tells(each, withheld)) ? TELLS : null;
  return state === "reversed" ? REVERSED : close?.verdict === "deferred" ? PUT_OFF : TELLS;
}

/**
 * The records an inspection sheet is composed from, as a public text gives
 * them: each withheld finding, and each other one whose words name one,
 * without its title, its places and the commit of a fix that did not hold, and
 * with its number, its severity, its close and the finding it names. Of every
 * other record, a text that names a withheld finding gives way (`valueTold`).
 */
export function backTold(records: BackRecords, withheld: Withheld): BackRecords {
  if (withheld.size === 0) return records;
  const given = (round: number, finding: BackFinding): BackFinding => {
    const says = findingSays(round, finding, [finding.says, finding.close?.answer ?? ""], withheld);
    return says === null ? finding : { ...finding, says, places: [], close: finding.close === null ? null : { ...finding.close, commit: null, answer: null } };
  };
  return valueTold({ ...records, rounds: records.rounds.map((round) => ({ ...round, findings: round.findings.map((finding) => given(round.round, finding)) })) }, withheld);
}
