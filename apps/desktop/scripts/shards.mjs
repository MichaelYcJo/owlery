// The deal of `check`'s shards. The job `changes` of
// `.github/workflows/check.yml` runs it with `--deal`: it reads the times
// records (`test-times.mjs`) that the `unit` jobs of the earlier run of
// `check` of the highest id kept as artifacts, one for each of that run's
// shards, and those of each newer run that kept some of its shards' alone,
// found through the repository's list of artifacts
// (`artifact-runs.mjs`) and not among a count of the newest runs, since only
// a run into `main` keeps records, and deals the
// test files of the layers before the built app at the head into the
// matrix's count of shards by those times, so no shard holds the heaviest
// files by the chance of vitest's own slices (issue #1030). Each `unit` job
// runs it with `--pick=<shard>` for the files dealt to it. A time only
// weighs the deal: every file of the tree still runs once, a file the
// records do not hold is dealt at its layer's mean time, a time that aged
// unbalances the shards and fails no run, and the next run's records replace
// it. Where no run's records can be read, it writes no list, and each `unit`
// job runs vitest's slice of the files as before. The cases stand in
// `test/shards.test.ts`.
import { execFileSync } from "node:child_process";
import { appendFileSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { artifactRuns, PAGES } from "./artifact-runs.mjs";
import { filesByLayer } from "./layers.mjs";

/** The layers whose files the shards of `unit` run. */
const UNIT_LAYERS = /** @type {const} */ (["logic", "process", "daemon", "pty"]);

/** Milliseconds as seconds with one decimal. */
const seconds = (/** @type {number} */ ms) => `${(ms / 1000).toFixed(1)} s`;

/** @typedef {{ files?: { file: string, layer: string, ms: number }[] }} TimesRecord */
/** @typedef {Record<string, string[]>} FilesByLayer */
/** @typedef {{ files: string[], sumMs: number }} Shard */

/** Each file of the layers before the built app that the records `records` hold, with its layer and its time; a later record's time of a file replaces an earlier's. */
export function timesOf(/** @type {readonly TimesRecord[]} */ records) {
  /** @type {Map<string, { layer: string, ms: number }>} */
  const times = new Map();
  for (const { files = [] } of records) {
    for (const { file, layer, ms } of files) if ((/** @type {readonly string[]} */ (UNIT_LAYERS)).includes(layer) && typeof ms === "number") times.set(file, { layer, ms });
  }
  return times;
}

/** The mean of `values`, rounded to a whole millisecond. */
const mean = (/** @type {number[]} */ values) => Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);

/**
 * The files of the layers before the built app in `files`, dealt into
 * `count` shards by `times`: each file with a time, longest first, to the
 * shard whose files' times sum least so far, the first such shard where two
 * tie, and then each file with no time in the same way, at the mean time of
 * its layer's files in `times`, or of all their files where they hold none of
 * its layer. Null where `times` holds no file of those layers.
 */
export function deal(/** @type {FilesByLayer} */ files, /** @type {Map<string, { layer: string, ms: number }>} */ times, /** @type {number} */ count) {
  const all = [...times.values()];
  if (all.length === 0) return null;
  const overall = mean(all.map(({ ms }) => ms));
  /** @type {{ file: string, ms: number }[]} */
  const timed = [];
  /** @type {{ file: string, ms: number }[]} */
  const untimed = [];
  for (const layer of UNIT_LAYERS) {
    const own = all.filter((time) => time.layer === layer).map(({ ms }) => ms);
    const layerMean = own.length > 0 ? mean(own) : overall;
    for (const file of files[layer] ?? []) {
      const time = times.get(file);
      if (time === undefined) untimed.push({ file, ms: layerMean });
      else timed.push({ file, ms: time.ms });
    }
  }
  const order = (/** @type {{ file: string, ms: number }} */ a, /** @type {{ file: string, ms: number }} */ b) => b.ms - a.ms || a.file.localeCompare(b.file);
  /** @type {Shard[]} */
  const shards = Array.from({ length: count }, () => ({ files: [], sumMs: 0 }));
  for (const { file, ms } of [...timed.sort(order), ...untimed.sort(order)]) {
    const least = shards.reduce((lighter, shard) => (shard.sumMs < lighter.sumMs ? shard : lighter));
    least.files.push(file);
    least.sumMs += ms;
  }
  return shards;
}

/** The lines the deal prints: the run it dealt by, with the newer runs `partial` whose times of the files they ran came first, then each shard's sum for the matrix's count `count`, for one shard fewer and for one more. */
export function dealtLines(/** @type {FilesByLayer} */ files, /** @type {Map<string, { layer: string, ms: number }>} */ times, /** @type {number} */ count, /** @type {number} */ run, /** @type {readonly number[]} */ partial = []) {
  const newer = partial.length === 0 ? "" : `, and by run ${partial.join(", then run ")} for each file whose shard kept its times there`;
  const lines = [`The files of the layers before the built app are dealt by their times in run ${run} of check${newer}, each longest first into the shard whose files' times sum least:`];
  for (const shards of [count, count - 1, count + 1].filter((one) => one >= 1)) {
    const sums = (deal(files, times, shards) ?? []).map(({ sumMs }) => seconds(sumMs));
    lines.push(`  into ${shards} ${shards === 1 ? "shard" : "shards"}${shards === count ? ", the matrix's count" : ""}: ${sums.join(", ")}`);
  }
  return lines;
}

/** The lines `text` holds that are not empty. */
const linesOf = (/** @type {string} */ text) => text.split("\n").filter((line) => line !== "");

/**
 * The times records the deal goes by: those of the run of the highest id,
 * other than the run `runId`, among the runs the repository's list of
 * artifacts names, that kept an artifact `test-times-unit-<shard>-<attempt>`
 * for each of its jobs `unit (<shard>)`, of each shard the latest attempt's,
 * with the run's id as `run`; and, after them, those of each newer run that
 * kept some of its shards' alone, whose ids `partial` names, newest first. A
 * shard cancelled at its job's limit keeps no record, so without the newer
 * runs the next deal would give that shard the same files again (issue
 * #2073). A newer run only corrects the complete run's times, so one that
 * cannot be read is left out, and `unread` names it. The records stand oldest
 * first, so `timesOf` takes the newest time of each file. `found` is null where no run kept a record for each of its shards,
 * and `cut` says whether the list holds more pages than were read. `gh` runs
 * GitHub's command line with the words it is given and gives what it printed;
 * each record is downloaded into a folder of its run's under `dir`.
 */
export function newestRecords(/** @type {{ gh: (args: string[]) => string, repo: string, runId: number, dir: string }} */ { gh, repo, runId, dir }) {
  const { runs, cut } = artifactRuns({ call: gh, repo, runId });
  /** @type {{ run: number, names: string[] }[]} */
  const partial = [];
  for (const { run, names } of runs) {
    if (!names.some((name) => name.startsWith("test-times-unit-"))) continue;
    const shards = linesOf(gh(["api", `repos/${repo}/actions/runs/${run}/jobs`, "--paginate", "--jq=.jobs[].name"]))
      .map((name) => /^unit \(([0-9]+)\)$/u.exec(name)?.[1])
      .filter((shard) => shard !== undefined);
    if (shards.length === 0) continue;
    /** The latest attempt's artifact of each shard that kept one. */
    const latest = shards.flatMap((shard) => {
      const attempts = names.map((name) => new RegExp(`^test-times-unit-${shard}-([0-9]+)$`, "u").exec(name)).filter((match) => match !== null);
      return attempts.sort((a, b) => Number(b[1]) - Number(a[1]))[0]?.[0] ?? [];
    });
    if (latest.length < shards.length) {
      partial.push({ run, names: latest });
      continue;
    }
    const read = (/** @type {{ run: number, names: string[] }} */ one) =>
      one.names.map((name) => {
        const into = join(dir, String(one.run), name);
        gh(["run", "download", String(one.run), `--repo=${repo}`, `--name=${name}`, `--dir=${into}`]);
        const file = readdirSync(into).find((entry) => entry.endsWith(".json"));
        return /** @type {TimesRecord} */ (JSON.parse(readFileSync(join(into, file ?? ""), "utf8")));
      });
    const records = read({ run, names: latest });
    /** @type {number[]} */
    const taken = [];
    /** @type {number[]} */
    const unread = [];
    for (const one of partial.toReversed()) {
      try {
        records.push(...read(one));
        taken.unshift(one.run);
      } catch {
        unread.unshift(one.run);
      }
    }
    return { found: { run, partial: taken, unread, records }, cut };
  }
  return { found: null, cut };
}

/** The value of the word `--<name>=<value>` among `words`, or undefined. */
function option(/** @type {readonly string[]} */ words, /** @type {string} */ name) {
  return words.find((word) => word.startsWith(`--${name}=`))?.slice(name.length + 3);
}

/** The line a deal that falls back to vitest's slices ends with. */
const SLICES = "so each unit job runs vitest's slice of the files.";

/**
 * The command. `--deal --count=<n> --records=<dir> --out=<file> --root=<app>
 * --repo=<owner/name> --run=<id>` deals the files of the tree at `<app>` into
 * `<n>` shards by the records `newestRecords` gives, prints the deal's lines
 * and appends `shards=<lists by shard as JSON>` to `<file>`, the step's
 * output, or `shards=` and the line that says why where it deals none.
 * `--pick=<shard> --root=<app>` prints each file `SHARDS` of `env` dealt to
 * that shard, from `<app>`, one a line. It ends with 0.
 */
export function main(/** @type {readonly string[]} */ words, /** @type {{ env: Record<string, string | undefined>, gh: (args: string[]) => string, write: (line: string) => void }} */ { env, gh, write }) {
  const root = resolve(option(words, "root") ?? ".");
  const picked = option(words, "pick");
  if (picked !== undefined) {
    const shards = env.SHARDS ? /** @type {Record<string, string[]>} */ (JSON.parse(env.SHARDS)) : {};
    for (const file of shards[picked] ?? []) write(join(root, file));
    return 0;
  }
  const count = Number(option(words, "count"));
  const out = option(words, "out") ?? "";
  let lists = "";
  try {
    const { found, cut } = newestRecords({ gh, repo: option(words, "repo") ?? "", runId: Number(option(words, "run")), dir: option(words, "records") ?? "" });
    if (cut) write(`The list of artifacts holds more than ${PAGES} pages, and only the first ${PAGES} were read.`);
    const files = filesByLayer(root);
    const times = timesOf(found?.records ?? []);
    const shards = deal(files, times, count);
    if (found === null) write(`No run of check the list of artifacts names kept a times record for each of its shards, ${SLICES}`);
    else if (shards === null) write(`The times records of run ${found.run} of check hold no file of the layers before the built app, ${SLICES}`);
    else {
      if (found.unread.length > 0) write(`The times that run ${found.unread.join(", run ")} kept could not be read, so the deal goes without them.`);
      for (const line of dealtLines(files, times, count, found.run, found.partial)) write(line);
      lists = JSON.stringify(Object.fromEntries(shards.map(({ files: dealt }, at) => [at + 1, dealt])));
    }
  } catch (error) {
    write(`The shards could not be dealt by an earlier run's times (${error instanceof Error ? error.message : String(error)}), ${SLICES}`);
  }
  appendFileSync(out, `shards=${lists}\n`);
  return 0;
}

// The workflow runs this module as a script, and a test file imports it.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  // A call that stalls ends within the step's 2 minutes, so a newer run that cannot be read costs its own times alone.
  const gh = (/** @type {string[]} */ args) => execFileSync("gh", args, { timeout: 30_000, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });
  process.exit(main(process.argv.slice(2), { env: process.env, gh, write: (line) => process.stdout.write(`${line}\n`) }));
}
