// The list of what ran slower than usual (issue #1142): each test file and
// each case of a run whose time passed its usual time by more than its
// machine's share. It fails nothing, as the budget's report fails nothing:
// a time is not the same twice, and the list names a drift for a person, or
// the daemon (#1040), to file. The suite's limits stand as written, and the
// list names a member drifting toward its limit before it passes it.
//
// A member's usual time is the median of its times over the earlier runs of
// its machine that hold it and in which its file failed nothing, the mean of
// the two middle times where their count is even. A member is compared only
// where `LEAST_EARLIER` such runs or more hold it and its usual time is
// `LEAST_USUAL_MS` or more, and a member of a file that failed in the current
// run is not compared. A file's time is `files[].ms` of `test-times.mjs`'s
// record, and a case's is `cases[].ms` of `case-times.mjs`'s. A run is the
// records it wrote: on the hosted runner each job's and shard's of the run's
// latest attempt, and at the broad gate its one pair (H9). A record that
// cannot be read is named in one line and passed over, and a run none of
// whose records can be read is no earlier run.
//
//   node apps/desktop/scripts/slowdowns.mjs --machine=<mac|hosted> --current=<file>[,<file>] [--earlier=<file>[,<file>]]…
//
// lists a run given as its record files against each earlier run given so.
//
//   node apps/desktop/scripts/slowdowns.mjs --hosted --current=<folder> --records=<folder> --repo=<owner/name> --run=<id> [--summary=<file>]
//
// is the job `slowdowns` of `.github/workflows/check.yml`: `<folder>` holds
// this run's artifacts `test-times-*` and `case-times-*`, one folder each, as
// `actions/download-artifact` leaves them, and the newest earlier completed
// runs of `check` that kept such artifacts, `EARLIER_RUNS` at most, are
// downloaded under `--records` with GitHub's `gh`, as `shards.mjs` reads an
// earlier run. It prints the list and appends it to `--summary` as a table.
// The broad gate keeps its runs' records in the folder `owlery-run-times` of
// the clone's shared git folder and lists its run against them (`keptNames`,
// `gateLines`, `scripts/gate-course.mjs`). The module imports nothing
// outside Node's own modules, so a job that installs nothing runs it. It
// exits 0, or 1 where the call names no machine or no current run. The cases
// stand in `apps/desktop/test/slowdowns.test.ts`.
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Each machine's share, in whole percent: the machine's room less one,
 * rounded up, as `derive-limits.mjs` prints the room over that machine's
 * measured runs of #1142's H4, or null where no run of the machine has been
 * measured yet. The Mac's room over the three whole runs at `c289c621`
 * (H4) is 8.86, set by the `beforeAll` of A21 in `running-case.test.ts`,
 * which took 33938 ms in the first run against 3831 ms and 3705 ms.
 */
export const SHARES = {
  mac: { percent: 786, runs: "the three whole runs of #1142's H4 on the owner's Mac at c289c621, room 8.86" },
  hosted: { percent: /** @type {number | null} */ (null), runs: "#1142's H4 attempts on the hosted runner, not yet measured" },
};

/** The least usual time of a member the list compares: a member under a second spends its time in starts and the scheduler's turns. */
export const LEAST_USUAL_MS = 1000;

/** The least count of earlier runs whose times give a member's usual time. */
export const LEAST_EARLIER = 3;

/** How many earlier runs the list reads, and how many runs' records the broad gate keeps. */
export const EARLIER_RUNS = 8;

/** How many of the newest completed runs of `check` are read for those that kept records. */
const RUNS_READ = 20;

/** An artifact of a run's records, its kind, its job and its attempt. */
const ARTIFACT = /^(test|case)-times-(unit-[0-9]+|app)-([0-9]+)$/u;

/** The name of a record the broad gate keeps: its run's start, its process and its kind. */
const KEPT = /^([0-9]{8}T[0-9]{6}Z-[0-9]+)-(test|case)-times\.json$/u;

/**
 * @typedef {{ percent: number | null, runs: string }} Share
 * @typedef {{ cases: Map<string, { file: string, name: string, ms: number }>, files: Map<string, number>, failed: Set<string> }} Run
 */

/** The run the records `records` hold: each case's and each file's time, and each file that failed a case or a hook. */
function runOf(/** @type {readonly unknown[]} */ records) {
  /** @type {Run} */
  const run = { cases: new Map(), files: new Map(), failed: new Set() };
  for (const record of records) {
    const { cases, hooks, files } = /** @type {{ cases?: unknown, hooks?: unknown, files?: unknown }} */ (record ?? {});
    if (Array.isArray(cases)) {
      for (const { file, name, ms, state } of cases) {
        if (state === "failed" || state === "cut") run.failed.add(file);
        else if (state === "passed" && typeof ms === "number") run.cases.set(`${file}\0${name}`, { file, name, ms });
      }
      for (const { file, state } of Array.isArray(hooks) ? hooks : []) if (state !== "passed") run.failed.add(file);
    }
    if (Array.isArray(files)) for (const { file, ms } of files) if (typeof ms === "number") run.files.set(file, ms);
  }
  return run;
}

/** The median of `times`, which holds one at least. */
function medianOf(/** @type {number[]} */ times) {
  const sorted = [...times].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? /** @type {number} */ (sorted[middle]) : (/** @type {number} */ (sorted[middle - 1]) + /** @type {number} */ (sorted[middle])) / 2;
}

/**
 * The list of the run whose records `current` holds against the earlier runs
 * whose records `earlier` holds, on `machine` with its share `share`: its
 * first line, then a line for each member named, longest past first.
 *
 * @param {{ machine: string, share: number | null, current: readonly unknown[], earlier: readonly (readonly unknown[])[] }} given
 * @returns {string[]}
 */
export function slower({ machine, share, current, earlier }) {
  if (share === null) return [`slower than usual on ${machine}: no share is measured for this machine, so nothing is compared`];
  if (earlier.length === 0) return [`slower than usual on ${machine}: no earlier run's records, so nothing is compared`];
  const now = runOf(current);
  const before = earlier.map(runOf);
  /** @type {{ file: string, name: string, ms: number, usual: number, count: number, past: number }[]} */
  const named = [];
  const compare = (/** @type {string} */ file, /** @type {string} */ name, /** @type {number} */ ms, /** @type {(run: Run) => number | undefined} */ timeIn) => {
    if (now.failed.has(file)) return;
    const times = before.filter((run) => !run.failed.has(file)).flatMap((run) => timeIn(run) ?? []);
    if (times.length < LEAST_EARLIER) return;
    const usual = medianOf(times);
    if (usual < LEAST_USUAL_MS || ms <= usual * (1 + share / 100)) return;
    named.push({ file, name, ms, usual: Math.round(usual), count: times.length, past: Math.round((ms / usual - 1) * 100) });
  };
  for (const [file, ms] of now.files) compare(file, "-", ms, (run) => run.files.get(file));
  for (const [key, { file, name, ms }] of now.cases) compare(file, name, ms, (run) => run.cases.get(key)?.ms);
  named.sort((a, b) => b.past - a.past || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return [`slower than usual on ${machine}, past a share of ${String(share)} %, against ${String(earlier.length)} earlier runs`, ...named.map(({ file, name, ms, usual, count, past }) => ["slower", file, name, ms, usual, count, past].join("\t"))];
}

/** The lines of a list as the job's summary: a heading, the first line, and a table of the members named where it names any. */
export function summaryOf(/** @type {readonly string[]} */ lines) {
  const [first = "", ...named] = lines;
  const cell = (/** @type {string} */ text) => text.replaceAll("|", "\\|");
  const rows = named.map((line) => {
    const [, file, name, ms, usual, count, past] = line.split("\t");
    return `| \`${file ?? ""}\` | ${cell(name ?? "")} | ${ms ?? ""} | ${usual ?? ""} | ${count ?? ""} | ${past ?? ""} % |`;
  });
  const table = rows.length === 0 ? [] : ["", "| File | Case | Time, ms | Usual time, ms | Earlier runs | Past its usual time |", "|---|---|---|---|---|---|", ...rows];
  return `${["### What ran slower than usual", "", first, ...table].join("\n")}\n`;
}

/** The records of `paths` that can be read, with a line for each that cannot. */
function readable(/** @type {readonly string[]} */ paths) {
  /** @type {unknown[]} */
  const records = [];
  /** @type {string[]} */
  const said = [];
  for (const path of paths) {
    try {
      records.push(JSON.parse(readFileSync(path, "utf8")));
    } catch {
      said.push(`${path} could not be read, so the list passes over it.`);
    }
  }
  return { records, said };
}

/**
 * The names of the records a run of the broad gate that started at `start`
 * in the process `pid` keeps in `folder`, made where it does not stand.
 */
export function keptNames(/** @type {string} */ folder, /** @type {Date} */ start, /** @type {number} */ pid) {
  mkdirSync(folder, { recursive: true });
  const stamp = start.toISOString().replace(/[-:]/gu, "").replace(/\.[0-9]+Z$/u, "Z");
  return { testTimes: join(folder, `${stamp}-${String(pid)}-test-times.json`), caseTimes: join(folder, `${stamp}-${String(pid)}-case-times.json`) };
}

/**
 * The list of the gate's run whose records `kept` names, against each earlier
 * run whose records stand in `folder`, the newest `EARLIER_RUNS`, or no line
 * where the run wrote no record; it then removes the records of all runs but
 * the newest `EARLIER_RUNS`, the run's own among them.
 *
 * @param {string} folder
 * @param {{ testTimes: string, caseTimes: string }} kept
 * @param {Record<string, Share>} shares
 */
export function gateLines(folder, kept, shares = SHARES) {
  const own = [kept.testTimes, kept.caseTimes].filter((path) => existsSync(path));
  if (own.length === 0) return [];
  const ownRun = KEPT.exec(own[0]?.slice(folder.length + 1) ?? "")?.[1];
  /** @type {Map<string, string[]>} */
  const runs = new Map();
  for (const name of readdirSync(folder)) {
    const run = KEPT.exec(name)?.[1];
    if (run !== undefined) runs.set(run, [...(runs.get(run) ?? []), join(folder, name)]);
  }
  const newest = [...runs.keys()].sort().reverse();
  const current = readable(own);
  const said = [...current.said];
  const earlier = [];
  for (const run of newest.filter((each) => each !== ownRun).slice(0, EARLIER_RUNS)) {
    const read = readable(runs.get(run) ?? []);
    said.push(...read.said);
    if (read.records.length > 0) earlier.push(read.records);
  }
  for (const run of newest.slice(EARLIER_RUNS)) if (run !== ownRun) for (const path of runs.get(run) ?? []) rmSync(path, { force: true });
  return [...said, ...slower({ machine: "mac", share: shares.mac?.percent ?? null, current: current.records, earlier })];
}

/** The record files in the artifact folders under `dir` of each job's latest attempt, sorted by the artifact's name. */
function latestRecords(/** @type {string} */ dir) {
  if (!existsSync(dir)) return [];
  /** @type {Map<string, { attempt: number, name: string }>} */
  const latest = new Map();
  for (const name of readdirSync(dir)) {
    const found = ARTIFACT.exec(name);
    if (found === null) continue;
    const key = `${found[1] ?? ""}-${found[2] ?? ""}`;
    const attempt = Number(found[3]);
    if ((latest.get(key)?.attempt ?? 0) < attempt) latest.set(key, { attempt, name });
  }
  return [...latest.values()]
    .map(({ name }) => name)
    .sort()
    .flatMap((name) => readdirSync(join(dir, name)).filter((file) => file.endsWith(".json")).map((file) => join(dir, name, file)));
}

/**
 * The records of the newest earlier completed runs of `check` in `repo`,
 * other than the run `runId`, among the newest `RUNS_READ`, that kept
 * artifacts of records, `EARLIER_RUNS` at most, each run's as one list of
 * each job's latest attempt, downloaded under `dir`.
 *
 * @param {{ gh: (args: string[]) => string, repo: string, runId: number, dir: string }} given
 */
function earlierRuns({ gh, repo, runId, dir }) {
  const runs = /** @type {{ databaseId: number }[]} */ (JSON.parse(gh(["run", "list", `--repo=${repo}`, "--workflow=check.yml", "--status=completed", `--limit=${String(RUNS_READ)}`, "--json=databaseId"])));
  /** @type {string[][]} */
  const found = [];
  for (const { databaseId: run } of runs) {
    if (run === runId) continue;
    if (found.length === EARLIER_RUNS) break;
    const names = gh(["api", `repos/${repo}/actions/runs/${String(run)}/artifacts`, "--paginate", "--jq=.artifacts[] | select(.expired | not) | .name"])
      .split("\n")
      .filter((name) => ARTIFACT.test(name));
    if (names.length === 0) continue;
    const into = join(dir, String(run));
    /** @type {Map<string, { attempt: number, name: string }>} */
    const latest = new Map();
    for (const name of names) {
      const parts = /** @type {RegExpExecArray} */ (ARTIFACT.exec(name));
      const key = `${parts[1] ?? ""}-${parts[2] ?? ""}`;
      if ((latest.get(key)?.attempt ?? 0) < Number(parts[3])) latest.set(key, { attempt: Number(parts[3]), name });
    }
    for (const name of [...latest.values()].map((each) => each.name).sort()) gh(["run", "download", String(run), `--repo=${repo}`, `--name=${name}`, `--dir=${join(into, name)}`]);
    found.push(latestRecords(into));
  }
  return found;
}

/** The value of the word `--<name>=<value>` among `words`, or undefined. */
function option(/** @type {readonly string[]} */ words, /** @type {string} */ name) {
  return words.find((word) => word.startsWith(`--${name}=`))?.slice(name.length + 3);
}
/** The value of each word `--<name>=<value>` among `words`. */
const options = (/** @type {readonly string[]} */ words, /** @type {string} */ name) => words.filter((word) => word.startsWith(`--${name}=`)).map((word) => word.slice(name.length + 3));

/** The line a call the command cannot take gives. */
const USAGE = "The list takes --machine=<mac|hosted> --current=<file>[,<file>] [--earlier=<file>[,<file>]]…, or --hosted --current=<folder> --records=<folder> --repo=<owner/name> --run=<id> [--summary=<file>].";

/**
 * The command: prints the list with `write`, and on the hosted runner appends
 * it to the summary, and gives the exit code.
 *
 * @param {readonly string[]} words
 * @param {{ gh: (args: string[]) => string, write: (line: string) => void, shares?: Record<string, Share> }} given
 */
export function main(words, { gh, write, shares = SHARES }) {
  const current = option(words, "current");
  if (words.includes("--hosted") && current !== undefined) {
    /** @type {string[]} */
    let lines;
    const records = latestRecords(current);
    if (records.length === 0) lines = ["This run kept no record of its times, so nothing is compared."];
    else {
      try {
        const now = readable(records);
        const earlier = earlierRuns({ gh, repo: option(words, "repo") ?? "", runId: Number(option(words, "run")), dir: option(words, "records") ?? "" }).map((paths) => readable(paths));
        lines = [...now.said, ...earlier.flatMap((run) => run.said), ...slower({ machine: "hosted", share: shares.hosted?.percent ?? null, current: now.records, earlier: earlier.map((run) => run.records).filter((run) => run.length > 0) })];
      } catch (error) {
        lines = [`The earlier runs' records could not be read (${error instanceof Error ? error.message : String(error)}), so nothing is compared.`];
      }
    }
    for (const line of lines) write(line);
    const summary = option(words, "summary");
    if (summary !== undefined) appendFileSync(summary, summaryOf(lines.filter((line) => !line.endsWith("so the list passes over it."))));
    return 0;
  }
  const machine = option(words, "machine");
  if (machine === undefined || !(machine in shares) || current === undefined) {
    write(USAGE);
    return 1;
  }
  const now = readable(current.split(","));
  const earlier = options(words, "earlier").map((list) => readable(list.split(",")));
  for (const line of [...now.said, ...earlier.flatMap((run) => run.said)]) write(line);
  for (const line of slower({ machine, share: shares[machine]?.percent ?? null, current: now.records, earlier: earlier.map((run) => run.records).filter((run) => run.length > 0) })) write(line);
  return 0;
}

// The workflow runs this module as a script, and a test file imports it.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const gh = (/** @type {string[]} */ args) => execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });
  process.exit(main(process.argv.slice(2), { gh, write: (line) => process.stdout.write(`${line}\n`) }));
}
