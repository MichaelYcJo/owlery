// The suite's figures derived from records of measured runs, run at the
// repository's top (issue #1142):
//
//   node apps/desktop/scripts/derive-limits.mjs [--state-ms=<ms>] <machine>=<record> …
//
// Each `<record>` is a file the reporter `case-times.mjs` wrote for a run
// where `OWLERY_CASE_TIMES` named it, and `<machine>` is `mac` or `hosted`,
// the machine the run ran on. Each record is one run. A member is a case, a
// hook, or the calls of a wait at one site, of one kind, under one bound. The
// command applies the derivation `docs/testing.md` *Waits* states once the
// settle writes it:
//
// - A file that failed or cut a case or a hook in a run gives that run no
//   time, since its later cases read the failure and not the machine. A
//   wait's record names its site and not the file that called it, so in a
//   run where a file failed, a wait gives time only where its site stands in
//   a test file of the run that failed nothing.
// - `ROOM`, the room, is the largest ratio between one member's longest time
//   and its median on one machine, over the members whose median is a second
//   or more, rounded up to hundredths.
// - `STATE_MS`, the bound for a state, is the longest time a wait under that
//   bound took for its state to come, times the room. A wait is under it
//   where it took the bound, or named the bound the runs took: `STATE_MS` of
//   `state-bound.mjs`, or the `--state-ms` the call names, since a record
//   does not hold it.
// - A layer's case limit, `CASE_MS`, is the longest time a case under the
//   layer's limit took, times the room, plus the bound for a state, and its
//   hook limit, `HOOK_MS`, is the same for its hooks. The layer of a file is
//   the one its first line names, read as `layers.mjs` reads it. A case is
//   under its layer's limit where its record's limit is the limit most cases
//   of its layer had in that run, the smaller where two are as many. A hook
//   names a limit of its own where its file's source gives it one; the
//   source's hooks of a kind in a suite are the last of those the record
//   holds there, since the setup files' hooks are registered first.
// - A case or a hook that names a limit of its own gets a figure of its own
//   the same way, and a wait that names a bound of its own gets its longest
//   time, times the room.
// - A case or a hook a run failed or cut is read before any figure, against
//   the time it ran to in that run, which the record holds where it holds no
//   bound that ran out. Where it passed in each other run of its machine
//   that did not fail it, one at least, within that time divided by the
//   room, it hung, and it enters no figure; a run that failed it too is read
//   as a failure of its own, so two hangs of one case are both hangs.
//   Otherwise the run was slow, and its member's figure is no less than that
//   time, times the room.
//
// It prints, one tab-separated line each: `ROOM`; `STATE_MS`; `CASE_MS` and
// `HOOK_MS` for each layer; `own` for each member that names a limit of its
// own, with its figure, in the order of the members' names; `hang` or `slow`
// for each failure, with its record, in the order the records are named;
// and `no layer` for each test file whose first line names no layer, whose
// members enter no figure of a layer. Each figure line names the member and
// the machine that gave it, or `none` where no member gave one: `ROOM` is
// then 1.00, `STATE_MS` 0, and a layer's limits the bound for a state. A case
// a run skipped enters nothing, and a member no run gave a time, as a wait
// none of whose calls came, gets a figure only from a slow run of its own. It
// exits 0, or 1 where a record cannot be read or an argument names no
// machine, after naming each on its error stream and printing nothing. The
// cases stand in `apps/desktop/test/derive-limits.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import { LAYERS, layerOf } from "./layers.mjs";
import { limitsOf, rootName } from "./limits.mjs";
import { STATE_MS } from "./state-bound.mjs";

/** The machines a record is taken on. */
export const MACHINES = ["mac", "hosted"];

/** The least median of a member that enters the room: a member under a second spends its time in starts and the scheduler's turns. */
const LEAST_MEDIAN_MS = 1000;

/** The kinds of hook a record holds. */
const HOOKS = new Set(["beforeAll", "afterAll", "beforeEach", "afterEach"]);

/** The functions of vitest that make a suite. */
const SUITES = new Set(["describe", "suite"]);

/**
 * @typedef {{ file: string, name: string, ms: number | null, limitMs: number, state: string }} CaseEntry
 * @typedef {{ file: string, at: string | null, kind: string, order: number, ms: number | null, state: string }} HookEntry
 * @typedef {{ site: string, kind: string, boundMs: number | null, longestMs: number | null }} WaitEntry
 * @typedef {{ cases: CaseEntry[], hooks: HookEntry[], waits: WaitEntry[] }} TimesRecord
 * @typedef {{ machine: string, path: string, record: TimesRecord }} Run
 * @typedef {{ came: boolean, ms: number | null }} Seen
 * @typedef {{ label: string, kind: "case" | "hook" | "wait", file: string | null, own: boolean, limitMs: number | null, times: Record<string, number[]>, seen: Map<Run, Seen>, floor: number, floorRun: Run | null }} Member
 * @typedef {{ member: Member, run: Run, ms: number }} Failure
 */

/** The record `text` holds, or throws why it holds none. */
export function recordOf(/** @type {string} */ text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("it holds no JSON");
  }
  if (parsed === null || typeof parsed !== "object" || !["cases", "hooks", "waits"].every((list) => Array.isArray(parsed[list]))) throw new Error("it holds no lists `cases`, `hooks` and `waits` of a record of times");
  return /** @type {TimesRecord} */ (parsed);
}

/**
 * For the source `text` of a test file, whether each hook names a limit of
 * its own, in the order the source registers them, by the full name of the
 * suite that holds it, null for the file, and its kind, as `<at>\0<kind>`. A
 * hook in a suite whose name the source does not write as a plain text, as
 * one of `describe.each` is, is left out.
 */
export function hookLimits(/** @type {string} */ text) {
  const source = ts.createSourceFile("file.ts", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  /** @type {Map<string, string>} */
  const imported = new Map();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) || statement.moduleSpecifier.text !== "vitest") continue;
    const bindings = statement.importClause?.namedBindings;
    if (bindings !== undefined && ts.isNamedImports(bindings)) for (const element of bindings.elements) imported.set(element.name.text, (element.propertyName ?? element.name).text);
  }
  /** @type {Map<string, boolean[]>} */
  const found = new Map();
  /** Visits `node` inside the suite named `suite`: null for the file, undefined for a suite whose name the source does not write. */
  const visit = (/** @type {ts.Node} */ node, /** @type {string | null | undefined} */ suite) => {
    if (ts.isCallExpression(node)) {
      const called = imported.get(rootName(node.expression) ?? "");
      if (called !== undefined && HOOKS.has(called) && ts.isIdentifier(node.expression) && suite !== undefined) {
        const key = `${suite ?? ""}\0${called}`;
        found.set(key, [...(found.get(key) ?? []), limitsOf(node).length > 0]);
      }
      if (called !== undefined && SUITES.has(called)) {
        const [first] = node.arguments;
        const written = first !== undefined && (ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first)) && !/\.(?:each|for)\b/u.test(node.expression.getText(source)) ? first.text : undefined;
        const inner = suite === undefined || written === undefined ? undefined : suite === null ? written : `${suite} > ${written}`;
        for (const argument of node.arguments) visit(argument, inner);
        return;
      }
    }
    ts.forEachChild(node, (child) => visit(child, suite));
  };
  visit(source, null);
  return found;
}

/** The median of `times`, which holds one at least. */
function medianOf(/** @type {number[]} */ times) {
  const sorted = [...times].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? /** @type {number} */ (sorted[middle]) : (/** @type {number} */ (sorted[middle - 1]) + /** @type {number} */ (sorted[middle])) / 2;
}

/** The value most of `values` hold, the smaller where two are held as often. */
function modeOf(/** @type {number[]} */ values) {
  /** @type {Map<number, number>} */
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort(([a, many], [b, more]) => more - many || a - b)[0]?.[0];
}

/** The path of the file of a wait's site, `<path>:<line>`. */
function siteFile(/** @type {string} */ site) {
  return site.slice(0, site.lastIndexOf(":"));
}

/** The longest time of `member` over both machines, with the machine that gave it, or null where it has none. */
function longestOf(/** @type {Member} */ member) {
  /** @type {{ ms: number, machine: string } | null} */
  let longest = null;
  for (const machine of MACHINES) for (const ms of member.times[machine] ?? []) if (longest === null || ms > longest.ms) longest = { ms, machine };
  return longest;
}

/**
 * The lines the command prints for `runs`, each file's source read by
 * `sourceOf`, from its path from `apps/desktop`, as null where none stands,
 * and `stateMs` the bound for a state the runs took.
 *
 * @param {Run[]} runs
 * @param {(file: string) => string | null} sourceOf
 * @param {number} stateMs
 * @returns {string[]}
 */
export function derived(runs, sourceOf, stateMs) {
  /** @type {Map<string, { layer: string | null, hooks: Map<string, boolean[]> }>} */
  const files = new Map();
  const fileOf = (/** @type {string} */ file) => {
    let read = files.get(file);
    if (read === undefined) {
      const text = sourceOf(file);
      read = { layer: text === null ? null : layerOf(text.split("\n", 1)[0] ?? ""), hooks: text === null ? new Map() : hookLimits(text) };
      files.set(file, read);
    }
    return read;
  };
  /** @type {Map<string, Member>} */
  const members = new Map();
  const memberOf = (/** @type {string} */ key, /** @type {string} */ label, /** @type {Member["kind"]} */ kind, /** @type {string | null} */ file) => {
    let member = members.get(key);
    if (member === undefined) {
      member = { label, kind, file, own: false, limitMs: null, times: { mac: [], hosted: [] }, seen: new Map(), floor: 0, floorRun: null };
      members.set(key, member);
    }
    return member;
  };
  /** @type {Failure[]} */
  const failures = [];
  for (const run of runs) {
    const { cases, hooks, waits } = run.record;
    const failed = new Set([...cases.filter(({ state }) => state === "failed" || state === "cut").map(({ file }) => file), ...hooks.filter(({ state }) => state !== "passed").map(({ file }) => file)]);
    const tested = new Set([...cases.map(({ file }) => file), ...hooks.map(({ file }) => file)]);
    /** @type {Map<string, number[]>} */
    const limits = new Map();
    for (const { file, limitMs } of cases) {
      const layer = fileOf(file).layer;
      if (layer !== null) limits.set(layer, [...(limits.get(layer) ?? []), limitMs]);
    }
    for (const entry of cases) {
      if (entry.state === "skipped") continue;
      const member = memberOf(`case\0${entry.file}\0${entry.name}`, `case ${entry.file} > ${entry.name}`, "case", entry.file);
      const layer = fileOf(entry.file).layer;
      member.limitMs = entry.limitMs;
      if (layer !== null && entry.limitMs !== modeOf(limits.get(layer) ?? [])) member.own = true;
      const came = entry.state === "passed";
      member.seen.set(run, { came, ms: entry.ms });
      if (!came) failures.push({ member, run, ms: entry.ms ?? entry.limitMs });
      else if (!failed.has(entry.file) && entry.ms !== null) member.times[run.machine]?.push(entry.ms);
    }
    /** @type {Map<string, HookEntry[]>} */
    const byHook = new Map();
    for (const entry of hooks) {
      const key = `hook\0${entry.file}\0${entry.at ?? ""}\0${entry.kind}\0${String(entry.order)}`;
      byHook.set(key, [...(byHook.get(key) ?? []), entry]);
    }
    /** @type {Map<string, number[]>} */
    const orders = new Map();
    for (const { file, at, kind, order } of hooks) {
      const key = `${file}\0${at ?? ""}\0${kind}`;
      orders.set(key, [...new Set([...(orders.get(key) ?? []), order])].sort((a, b) => a - b));
    }
    for (const [key, entries] of byHook) {
      const [{ file, at, kind, order }] = /** @type {[HookEntry]} */ (entries);
      const member = memberOf(key, `hook ${file} > ${at ?? "the file"} ${kind} ${String(order)}`, "hook", file);
      const placed = orders.get(`${file}\0${at ?? ""}\0${kind}`) ?? [];
      const written = fileOf(file).hooks.get(`${at ?? ""}\0${kind}`) ?? [];
      if (written[placed.indexOf(order) - (placed.length - written.length)] === true) member.own = true;
      const ended = entries.filter(({ state }) => state !== "passed");
      const longest = Math.max(...entries.map(({ ms }) => ms ?? 0));
      member.seen.set(run, { came: ended.length === 0, ms: longest });
      if (ended.length > 0) failures.push({ member, run, ms: Math.max(...ended.map(({ ms }) => ms ?? 0)) });
      else if (!failed.has(file)) member.times[run.machine]?.push(longest);
    }
    for (const entry of waits) {
      if (entry.longestMs === null) continue;
      if (failed.size > 0 && (failed.has(siteFile(entry.site)) || !tested.has(siteFile(entry.site)))) continue;
      const state = entry.boundMs === null || entry.boundMs === stateMs;
      const member = memberOf(`wait\0${entry.site}\0${entry.kind}\0${String(entry.boundMs)}`, `wait ${entry.site} ${entry.kind} under ${entry.boundMs === null ? "the state bound" : `${String(entry.boundMs)} ms`}`, "wait", null);
      member.own = !state;
      member.limitMs = entry.boundMs;
      member.times[run.machine]?.push(entry.longestMs);
    }
  }
  /** @type {string[]} */
  const lines = [];
  let room = 1;
  let roomLine = "ROOM\t1.00\tnone";
  for (const member of members.values())
    for (const machine of MACHINES) {
      const times = member.times[machine] ?? [];
      if (times.length === 0) continue;
      const median = medianOf(times);
      const longest = Math.max(...times);
      if (median < LEAST_MEDIAN_MS || Math.ceil((longest / median) * 100) / 100 <= room) continue;
      room = Math.ceil((longest / median) * 100) / 100;
      roomLine = `ROOM\t${room.toFixed(2)}\t${member.label}\t${machine}\tlongest ${String(longest)} ms, median ${String(median)} ms, ${String(times.length)} runs`;
    }
  lines.push(roomLine);
  /** @type {string[]} */
  const readings = [];
  for (const { member, run, ms } of failures) {
    const within = ms / room;
    const passed = [...member.seen].filter(([other, { came }]) => other.machine === run.machine && came).map(([, seen]) => seen.ms ?? 0);
    const late = passed.filter((took) => took > within);
    const where = `${member.label}\t${run.machine}=${run.path}\t${String(ms)} ms`;
    if (passed.length > 0 && late.length === 0) {
      readings.push(`hang\t${where}, and in each of ${String(passed.length)} other runs it passed within ${String(Math.floor(within))} ms: ${String(Math.max(...passed))} ms at most`);
      continue;
    }
    readings.push(`slow\t${where}, and ${passed.length === 0 ? "it passed in no other run of its machine" : `in ${String(late.length)} other run${late.length === 1 ? "" : "s"} it passed in more than ${String(Math.floor(within))} ms`}`);
    const floor = Math.ceil(ms * room);
    if (floor > member.floor) {
      member.floor = floor;
      member.floorRun = run;
    }
  }
  /** The figure of `member`: its longest time times the room, plus `plus`, and no less than its floor, with the words that say what gave it; or null where no run gave it a time and none was slow. */
  const figureOf = (/** @type {Member} */ member, /** @type {number} */ plus) => {
    const longest = longestOf(member);
    const measured = longest === null ? 0 : Math.ceil(longest.ms * room) + plus;
    if (member.floorRun !== null && member.floor > measured) return { ms: member.floor, machine: member.floorRun.machine, words: `no less than ${String(member.floor)} ms for its slow run in ${member.floorRun.machine}=${member.floorRun.path}` };
    return longest === null ? null : { ms: measured, machine: longest.machine, words: `longest ${String(longest.ms)} ms` };
  };
  /** @type {{ member: Member, ms: number, machine: string, words: string } | null} */
  let state = null;
  for (const member of members.values()) {
    const figure = member.kind === "wait" && !member.own ? figureOf(member, 0) : null;
    if (figure !== null && (state === null || figure.ms > state.ms)) state = { member, ...figure };
  }
  const stateFigure = state?.ms ?? 0;
  lines.push(state === null ? "STATE_MS\t0\tnone" : `STATE_MS\t${String(state.ms)}\t${state.member.label}\t${state.machine}\t${state.words}`);
  for (const [name, kind] of /** @type {const} */ ([["CASE_MS", "case"], ["HOOK_MS", "hook"]]))
    for (const layer of LAYERS) {
      /** @type {{ member: Member, ms: number, machine: string, words: string } | null} */
      let best = null;
      for (const member of members.values()) {
        if (member.kind !== kind || member.own || member.file === null || fileOf(member.file).layer !== layer) continue;
        const figure = figureOf(member, stateFigure);
        if (figure !== null && (best === null || figure.ms > best.ms)) best = { member, ...figure };
      }
      lines.push(best === null ? `${name}\t${layer}\t${String(stateFigure)}\tnone` : `${name}\t${layer}\t${String(best.ms)}\t${best.member.label}\t${best.machine}\t${best.words}`);
    }
  /** @type {[string, string][]} */
  const owns = [];
  for (const member of members.values()) {
    const figure = member.own ? figureOf(member, member.kind === "wait" ? 0 : stateFigure) : null;
    if (figure === null) continue;
    const limit = member.kind === "case" ? `, limit ${String(member.limitMs)} ms` : "";
    owns.push([member.label, `own\t${String(figure.ms)}\t${member.label}\t${figure.machine}\t${figure.words}${limit}`]);
  }
  lines.push(...owns.sort(([a], [b]) => byText(a, b)).map(([, line]) => line), ...readings);
  lines.push(...[...files].filter(([, { layer }]) => layer === null).map(([file]) => `no layer\t${file}`).sort(byText));
  return lines;
}

/** The order of two lines, by their UTF-16 code units, which does not change with the locale. */
function byText(/** @type {string} */ a, /** @type {string} */ b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Derives the figures from the records `args` name under `top`, the
 * repository's top, prints each line with `out`, names with `err` each
 * record it cannot read and each argument it cannot take, and gives the exit
 * code.
 *
 * @param {string[]} args
 * @param {string} top
 * @param {(text: string) => void} out
 * @param {(text: string) => void} err
 * @returns {number}
 */
export function main(args, top, out, err) {
  /** @type {Run[]} */
  const runs = [];
  /** @type {string[]} */
  const problems = [];
  let stateMs = STATE_MS;
  for (const arg of args) {
    const bound = /^--state-ms=(.*)$/u.exec(arg);
    if (bound !== null) {
      if (/^[1-9][0-9]*$/u.test(bound[1] ?? "")) stateMs = Number(bound[1]);
      else problems.push(`${arg} names no bound: it is given as --state-ms=<milliseconds>`);
      continue;
    }
    const named = /^([a-z]+)=(.+)$/u.exec(arg);
    if (named === null || !MACHINES.includes(named[1] ?? "")) {
      problems.push(`${arg} names no machine: each record is given as mac=<file> or hosted=<file>`);
      continue;
    }
    const [, machine = "", path = ""] = named;
    try {
      runs.push({ machine, path, record: recordOf(readFileSync(path, "utf8")) });
    } catch (error) {
      problems.push(`${path} could not be read: ${/** @type {Error} */ (error).message}`);
    }
  }
  if (problems.length === 0 && runs.length === 0) problems.push("Name each record of a measured run as mac=<file> or hosted=<file>.");
  if (problems.length > 0) {
    for (const problem of problems) err(`${problem}\n`);
    return 1;
  }
  const sourceOf = (/** @type {string} */ file) => {
    try {
      return readFileSync(join(top, "apps/desktop", file), "utf8");
    } catch {
      return null;
    }
  };
  for (const line of derived(runs, sourceOf, stateMs)) out(`${line}\n`);
  return 0;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(
    process.argv.slice(2),
    process.cwd(),
    (text) => process.stdout.write(text),
    (text) => process.stderr.write(text),
  );
}
