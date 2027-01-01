// The records the cases of a work item's path stand on (`src/daemon/work-path.ts`):
// texts a case writes itself, and those of two work items of this repository.
//
// A file of `fixtures/work-path/` holds one of the two: the commits of its
// line at the head named, and the records the path reads there, with those
// the base branch held of the part that merged before. Only what the path is
// composed from is kept: each heading, each `aicd` block without its
// `evidence:` and `answer:` lines, the rows of the tables the path reads,
// the last lines of a frame and the whole gate record, whose lines the path
// reads too. The rest of the prose is left out, and a phase's
// record is named with no text, since the path reads none.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type PathTexts, readPath } from "../src/daemon/work-path";
import { stepWords } from "../src/shared/path-words";
import type { FixesStep, PathStep, ReviewStep, SentBackStep, TestsStep, WorkPath } from "../src/shared/protocol-path";
import { closedRecord, inspectionRecord, runSection } from "./chain-roles";
import { NAME } from "./chain-work-item";

interface Held {
  item: string;
  head: string;
  line: string[];
  records: Record<string, string[]>;
  onBase: Record<string, string[]>;
}

/** A work item merged whole, with one phase and two reviews (#1225). */
export const SHORT_WORK = "1798317026";
/** A work item whose first part merged by a squash, read as its twelfth review was recorded (#2037). */
export const LONG_WORK = "1798318086";

const textsOf = (records: Record<string, string[]>): PathTexts => new Map(Object.entries(records).map(([path, lines]) => [path, path.startsWith("trail/phases/") ? undefined : lines.join("\n")]));

/** One of the two work items of `fixtures/work-path/`, by its number. */
const heldWork = (number: string): Held => JSON.parse(readFileSync(join(import.meta.dirname, "fixtures", "work-path", `${number}.json`), "utf8")) as Held;

/** The path of one of the two. */
export function heldPath(number: string): WorkPath {
  const { head, line, records, onBase } = heldWork(number);
  return readPath({ head, line, texts: textsOf(records) }).path({ onBase: [textsOf(onBase)] });
}

/** The commit of a line the number names: forty letters and digits, no two of which open alike. */
export const commit = (number: number): string => `${number.toString(16).padStart(7, "0")}${"c".repeat(33)}`;
/** The first commits of a line, the oldest first: `commit(1)` to `commit(count)`. */
export const lineOf = (count: number): string[] => Array.from({ length: count }, (_, at) => commit(at + 1));

/** The path of the records on a line of twenty commits, with the texts of the base's records where a part of the work merged, and the commit that added each row of the frame's table, by its number. */
export function pathOf(records: Record<string, string | null | undefined>, onBase: Record<string, string> = {}, line = lineOf(20), added: Record<string, string> = {}): WorkPath {
  return readPath({ head: line.at(-1) ?? commit(1), line, texts: new Map(Object.entries(records)) }).path({ onBase: [new Map(Object.entries(onBase))], added: new Map(Object.entries(added)) });
}

/** The record of a review of commit `at`, with the verdict of each finding by its number, or null while it is open. */
export const reviewOf = (number: number, at: string, findings: Record<number, string | null> = {}): Record<string, string> => ({ [`trail/rounds/round-${String(number)}.md`]: closedRecord(number, `${at} against main`, findings) });

/** A step of each kind with counts, as a record that says nothing more gives it. */
export const reviewStep = (number: number, more: Partial<ReviewStep> = {}): ReviewStep => ({ kind: "review", record: "x.md", number, must: 0, should: 0, fixed: 0, putOff: 0, putOffTo: [], rejected: 0, open: 0, problems: [], returns: [], cameBack: [], ...more });
export const fixesStep = (number: number, fixed: number, more: Partial<FixesStep> = {}): FixesStep => ({ kind: "fixes", record: "x.md", answers: "review", number, fixed, problems: [], commits: [], cameBack: [], ...more });
export const sentBackStep = (count: number, more: Partial<SentBackStep> = {}): SentBackStep => ({ kind: "sent-back", record: "x.md", from: "person", count, checks: 0, fixed: 0, putOff: 0, putOffTo: [], rejected: 0, open: count, ...more });
export const testsStep = (more: Partial<TestsStep> = {}): TestsStep => ({ kind: "tests", record: "x.md", outcome: "passed", check: null, onBase: false, rerun: false, failedIn: null, answer: null, notes: false, ignoredChanged: false, ignoredUnread: false, commit: commit(1), ...more });

/** An inspection with one run for each commit and verdict given. */
export const inspectionsOf = (...runs: [at: string, verdict: string][]): Record<string, string> => ({ "inspection.md": inspectionRecord(NAME, runs.map(([at, verdict], run) => runSection({ heading: `## Run ${String(run + 1)}`, target: `${at} against main` }, verdict))) });

/** The steps by their keywords and notes, as a node shows them. */
export const shown = (steps: readonly PathStep[]): string[] =>
  steps.map((step) => {
    const words = stepWords(step);
    return words === null ? step.kind : [words.keyword, ...(words.note === null ? [] : [words.note])].join(": ");
  });
