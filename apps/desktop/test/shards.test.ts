// layer: logic
// The deal of `check`'s shards (`scripts/shards.mjs`): the job `changes`
// reads the times records the `unit` jobs of the earlier run of `check` of
// the highest id kept, and those of newer runs that kept some of their
// shards' alone, found through the repository's list of artifacts, and deals the test files of the layers before the built app
// into the matrix's shards by those times. Each case hands it the files and
// the records a case gives, and a stand-in for `gh` that answers from a table
// of the case's own and writes each record it downloads into the case's own
// folder.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { PAGES } from "../scripts/artifact-runs.mjs";
import { deal, dealtLines, main, newestRecords, timesOf } from "../scripts/shards.mjs";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = mkdtempSync(join(tmpdir(), "owlery-shards-"));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** A times record as the reporter writes it, holding only what the deal reads. */
const record = (files: [string, string, number][]) => ({ files: files.map(([file, layer, ms]) => ({ file: `test/${file}.test.ts`, layer, ms })) });

/** The test files of a tree, by layer. */
const FILES = {
  logic: ["test/l1.test.ts", "test/l2.test.ts", "test/new-logic.test.ts"],
  process: ["test/p1.test.ts", "test/p2.test.ts"],
  daemon: [],
  pty: ["test/t1.test.ts", "test/new-pty.test.ts"],
  app: ["test/a1.test.ts"],
};

/** The records of an earlier run: a file since removed, and a built-app file, which no shard of `unit` runs. */
const RECORDS = [
  record([
    ["p1", "process", 50_000],
    ["l2", "logic", 3_000],
    ["gone", "process", 30_000],
  ]),
  record([
    ["t1", "pty", 40_000],
    ["p2", "process", 20_000],
    ["l1", "logic", 1_000],
    ["a1", "app", 90_000],
  ]),
];

describe("the deal", () => {
  it("deals each file of the layers before the built app once, longest first, into the shard whose files' times sum least, and then each file the records do not hold at its layer's mean time (A8)", () => {
    expect(deal(FILES, timesOf(RECORDS), 2)).toEqual([
      { files: ["test/p1.test.ts", "test/l2.test.ts", "test/l1.test.ts", "test/new-pty.test.ts"], sumMs: 94_000 },
      { files: ["test/t1.test.ts", "test/p2.test.ts", "test/new-logic.test.ts"], sumMs: 62_000 },
    ]);
    const dealt = (deal(FILES, timesOf(RECORDS), 3) ?? []).flatMap(({ files }) => files);
    expect(dealt.toSorted()).toEqual([...FILES.logic, ...FILES.process, ...FILES.pty].toSorted());
  });

  it("gives a tie to the first shard, a file of a layer the records hold none of the mean of all their files, and deals nothing where they hold no file of those layers", () => {
    const even = deal({ logic: ["test/a.test.ts", "test/b.test.ts", "test/c.test.ts"], process: [], daemon: [], pty: [], app: [] }, timesOf([record([["a", "logic", 1_000], ["b", "logic", 1_000], ["c", "logic", 1_000]])]), 3);
    expect(even?.map(({ files }) => files)).toEqual([["test/a.test.ts"], ["test/b.test.ts"], ["test/c.test.ts"]]);
    const unheld = deal({ logic: ["test/l1.test.ts"], process: [], daemon: ["test/d1.test.ts"], pty: [], app: [] }, timesOf([record([["l1", "logic", 1_000], ["p", "process", 3_000]])]), 1);
    expect(unheld).toEqual([{ files: ["test/l1.test.ts", "test/d1.test.ts"], sumMs: 3_000 }]);
    expect([deal(FILES, timesOf([]), 2), deal(FILES, timesOf([record([["a1", "app", 90_000]])]), 2)]).toEqual([null, null]);
  });

  it("says which run it dealt by, and each shard's sum for the matrix's count, for one shard fewer and for one more (A9)", () => {
    expect(dealtLines(FILES, timesOf(RECORDS), 2, 600)).toEqual([
      "The files of the layers before the built app are dealt by their times in run 600 of check, each longest first into the shard whose files' times sum least:",
      "  into 2 shards, the matrix's count: 94.0 s, 62.0 s",
      "  into 1 shard: 156.0 s",
      "  into 3 shards: 50.0 s, 42.0 s, 64.0 s",
    ]);
    expect(dealtLines(FILES, timesOf(RECORDS), 2, 600, [800, 700])[0]).toBe("The files of the layers before the built app are dealt by their times in run 600 of check, and by run 800, then run 700 for each file whose shard kept its times there, each longest first into the shard whose files' times sum least:");
    expect(dealtLines(FILES, timesOf(RECORDS), 1, 600).slice(1)).toEqual(["  into 1 shard, the matrix's count: 156.0 s", "  into 2 shards: 94.0 s, 62.0 s"]);
  });
});

/** A stand-in for `gh` that answers each call from `answers` by its words, records the calls, and writes each record a download names into its folder. */
function ghOf(answers: Record<string, string>, downloads: Record<string, unknown> = {}): { gh: (args: string[]) => string; calls: string[][] } {
  const calls: string[][] = [];
  const gh = (args: string[]): string => {
    calls.push(args);
    if (args[0] === "run" && args[1] === "download") {
      const name = (args.find((arg) => arg.startsWith("--name=")) ?? "").slice("--name=".length);
      const dir = (args.find((arg) => arg.startsWith("--dir=")) ?? "").slice("--dir=".length);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "test-times.json"), JSON.stringify(downloads[`${args[2]}/${name}`]));
      return "";
    }
    const answer = answers[args.join(" ")];
    if (answer === undefined) throw new Error(`gh was asked ${args.join(" ")}`);
    return answer;
  };
  return { gh, calls };
}

const LIST = "api repos/o/r/actions/artifacts?per_page=100&page=1";
const jobs = (run: number): string => `api repos/o/r/actions/runs/${run}/jobs --paginate --jq=.jobs[].name`;

/** The repository's list of artifacts, one page, holding the artifacts `kept` names by run, and a run's artifact that has expired. */
const listOf = (kept: [number, string][]): string => JSON.stringify({ total_count: kept.length + 1, artifacts: [...kept.map(([run, name]) => ({ name, expired: false, workflow_run: { id: run } })), { name: "test-times-unit-1-1", expired: true, workflow_run: { id: 950 } }] });

/** The answers over the list of four earlier runs: the current run's and one of a built-app record alone, which the deal passes over, one that kept no record of its second shard, whose first shard's the deal takes too, and one that kept a record of each shard, its second shard's in two attempts. Older than twenty runs of check ago, as the list names no run's place. */
const ANSWERS = {
  [LIST]: listOf([
    [900, "test-times-unit-1-1"],
    [800, "test-times-app-1"],
    [700, "test-times-unit-1-1"],
    [700, "test-times-app-1"],
    [600, "test-times-unit-1-1"],
    [600, "test-times-unit-2-1"],
    [600, "test-times-unit-2-2"],
    [600, "test-times-app-1"],
  ]),
  [jobs(700)]: "changes\nunit (1)\nunit (2)\napp\ncheck\n",
  [jobs(600)]: "changes\nunit (1)\nunit (2)\napp\ncheck\n",
};

/** The record the first shard of run 700 kept, whose second shard was cancelled: a time that differs from run 600's, and a file run 600 did not hold. */
const NEWER = record([
  ["p2", "process", 60_000],
  ["new-logic", "logic", 9_000],
]);

const DOWNLOADS = { "600/test-times-unit-1-1": RECORDS[0], "600/test-times-unit-2-2": RECORDS[1], "700/test-times-unit-1-1": NEWER };

describe("the records of the earlier run of the highest id", () => {
  it("reads the run of check of the highest id, but this one, that kept a times record for each of its shards, of each shard the latest attempt's, however many runs stand between it and this one, and then those of a newer run that kept some of its shards' alone, each in its run's folder (A7, A12, #2073)", () => {
    const dir = folder();
    const { gh, calls } = ghOf(ANSWERS, DOWNLOADS);
    expect(newestRecords({ gh, repo: "o/r", runId: 900, dir })).toEqual({ found: { run: 600, partial: [700], unread: [], records: [RECORDS[0], RECORDS[1], NEWER] }, cut: false });
    expect(calls.map((call) => call.join(" "))).toEqual([
      LIST,
      jobs(700),
      jobs(600),
      `run download 600 --repo=o/r --name=test-times-unit-1-1 --dir=${join(dir, "600", "test-times-unit-1-1")}`,
      `run download 600 --repo=o/r --name=test-times-unit-2-2 --dir=${join(dir, "600", "test-times-unit-2-2")}`,
      `run download 700 --repo=o/r --name=test-times-unit-1-1 --dir=${join(dir, "700", "test-times-unit-1-1")}`,
    ]);
  });

  it("takes the newest time of a file that two newer runs kept, each with a shard cancelled, and reads no run older than the one that kept a record for each of its shards (#2073)", () => {
    const list = listOf([[800, "test-times-unit-2-3"], [700, "test-times-unit-1-1"], [600, "test-times-unit-1-1"], [600, "test-times-unit-2-2"], [500, "test-times-unit-1-1"]]);
    const newest = record([["p2", "process", 70_000]]);
    const { gh } = ghOf({ ...ANSWERS, [LIST]: list, [jobs(800)]: "unit (1)\nunit (2)\n" }, { ...DOWNLOADS, "800/test-times-unit-2-3": newest });
    const { found } = newestRecords({ gh, repo: "o/r", runId: 900, dir: folder() });
    expect(found).toEqual({ run: 600, partial: [800, 700], unread: [], records: [...RECORDS, NEWER, newest] });
    const times = timesOf(found?.records ?? []);
    expect(["p1", "p2", "new-logic"].map((file) => times.get(`test/${file}.test.ts`)?.ms)).toEqual([50_000, 70_000, 9_000]);
  });

  it("gives none where no run the list names kept a record for each of its shards", () => {
    const { gh } = ghOf({ [LIST]: listOf([[800, "test-times-app-1"], [700, "test-times-unit-1-1"]]), [jobs(700)]: ANSWERS[jobs(700)] ?? "" });
    expect(newestRecords({ gh, repo: "o/r", runId: 900, dir: folder() })).toEqual({ found: null, cut: false });
  });
});

/** A tree whose folder `test` holds the files of `FILES`, each opening with its layer's line. */
function tree(): string {
  const root = folder();
  for (const [layer, files] of Object.entries(FILES)) {
    for (const file of files) {
      mkdirSync(join(root, "test"), { recursive: true });
      writeFileSync(join(root, file), `// layer: ${layer}\n`);
    }
  }
  return root;
}

describe("the command", () => {
  it("writes the dealt lists to the step's output as `shards`, by shard, and prints the lines of the deal (A8, A9)", () => {
    const [root, records, out] = [tree(), folder(), join(folder(), "output")];
    const printed: string[] = [];
    const { gh } = ghOf(ANSWERS, DOWNLOADS);
    const code = main(["--deal", "--count=2", `--records=${records}`, `--out=${out}`, `--root=${root}`, "--repo=o/r", "--run=900"], { env: {}, gh, write: (line: string) => printed.push(line) });
    expect([code, readFileSync(out, "utf8")]).toEqual([0, `shards=${JSON.stringify({ 1: ["test/p2.test.ts", "test/new-logic.test.ts", "test/l2.test.ts", "test/l1.test.ts", "test/new-pty.test.ts"], 2: ["test/p1.test.ts", "test/t1.test.ts"] })}\n`]);
    expect(printed).toEqual(dealtLines(FILES, timesOf([...RECORDS, NEWER]), 2, 600, [700]));
  });

  it("deals by the complete run's times, and says so, where those a newer run kept cannot be read (#2073)", () => {
    const [root, out] = [tree(), join(folder(), "output")];
    const printed: string[] = [];
    const { gh } = ghOf(ANSWERS, DOWNLOADS);
    const refused = (args: string[]): string => {
      if (args[1] === "download" && args[2] === "700") throw new Error("HTTP 502");
      return gh(args);
    };
    main(["--deal", "--count=2", `--records=${folder()}`, `--out=${out}`, `--root=${root}`, "--repo=o/r", "--run=900"], { env: {}, gh: refused, write: (line: string) => printed.push(line) });
    expect(printed).toEqual(["The times that run 700 kept could not be read, so the deal goes without them.", ...dealtLines(FILES, timesOf(RECORDS), 2, 600)]);
    expect(readFileSync(out, "utf8")).toContain('"test/p1.test.ts"');
  });

  it("writes an empty `shards` and says why where no run kept its records, where their records hold no file of the layers, or where the records cannot be read, and still ends with 0 (A8)", () => {
    const [root, out] = [tree(), join(folder(), "output")];
    const printed: string[] = [];
    const none = ghOf({ [LIST]: listOf([]) });
    const failing = { gh: (): string => { throw new Error("HTTP 403: Resource not accessible by integration"); } };
    // A run whose shards kept records of built-app files alone.
    const builtApp = ghOf(ANSWERS, { "600/test-times-unit-1-1": record([["a1", "app", 90_000]]), "600/test-times-unit-2-2": record([]), "700/test-times-unit-1-1": record([]) });
    const words = (): string[] => ["--deal", "--count=3", `--records=${folder()}`, `--out=${out}`, `--root=${root}`, "--repo=o/r", "--run=900"];
    const write = (line: string): number => printed.push(line);
    expect([main(words(), { env: {}, gh: none.gh, write }), main(words(), { env: {}, gh: builtApp.gh, write }), main(words(), { env: {}, gh: failing.gh, write })]).toEqual([0, 0, 0]);
    expect(readFileSync(out, "utf8")).toBe("shards=\nshards=\nshards=\n");
    expect(printed).toEqual([
      "No run of check the list of artifacts names kept a times record for each of its shards, so each unit job runs vitest's slice of the files.",
      "The times records of run 600 of check hold no file of the layers before the built app, so each unit job runs vitest's slice of the files.",
      "The shards could not be dealt by an earlier run's times (HTTP 403: Resource not accessible by integration), so each unit job runs vitest's slice of the files.",
    ]);
  });

  it("says that it read the first pages of the list alone where the list holds more, ahead of the line that says why it dealt none (A10)", () => {
    const [root, out] = [tree(), join(folder(), "output")];
    const printed: string[] = [];
    // Each page holds a page's artifacts, expired ones of a built-app record alone, so no run is read and the list runs past the pages a finder reads.
    const full = (page: number): string => JSON.stringify({ total_count: (PAGES + 1) * 100, artifacts: Array.from({ length: 100 }, (_, at) => ({ name: "test-times-app-1", expired: true, workflow_run: { id: page * 1000 + at } })) });
    const answers: Record<string, string> = {};
    for (let page = 1; page <= PAGES; page += 1) answers[`api repos/o/r/actions/artifacts?per_page=100&page=${page}`] = full(page);
    main(["--deal", "--count=2", `--records=${folder()}`, `--out=${out}`, `--root=${root}`, "--repo=o/r", "--run=900"], { env: {}, gh: ghOf(answers).gh, write: (line: string) => printed.push(line) });
    expect(printed).toEqual([
      `The list of artifacts holds more than ${PAGES} pages, and only the first ${PAGES} were read.`,
      "No run of check the list of artifacts names kept a times record for each of its shards, so each unit job runs vitest's slice of the files.",
    ]);
    // The first page names run 600's records among a page's artifacts, so the deal goes by that run and still says the list was cut.
    const first = [...(JSON.parse(ANSWERS[LIST]) as { artifacts: unknown[] }).artifacts, ...(JSON.parse(full(1)) as { artifacts: unknown[] }).artifacts.slice(0, 100 - 9)];
    const found = ghOf({ ...answers, ...ANSWERS, [LIST]: JSON.stringify({ total_count: (PAGES + 1) * 100, artifacts: first }) }, DOWNLOADS);
    printed.length = 0;
    main(["--deal", "--count=2", `--records=${folder()}`, `--out=${out}`, `--root=${root}`, "--repo=o/r", "--run=900"], { env: {}, gh: found.gh, write: (line: string) => printed.push(line) });
    expect(printed).toEqual([`The list of artifacts holds more than ${PAGES} pages, and only the first ${PAGES} were read.`, ...dealtLines(FILES, timesOf([...RECORDS, NEWER]), 2, 600, [700])]);
  });

  it("prints the files dealt to a shard as paths from the root of the files' folder, one a line, and nothing for a shard it dealt none or where nothing was dealt (A8)", () => {
    const shards = JSON.stringify({ 1: ["test/p1.test.ts"], 2: ["test/t1.test.ts", "test/p2.test.ts"] });
    const pick = (shard: string, env: Record<string, string>): string[] => {
      const printed: string[] = [];
      main([`--pick=${shard}`, "--root=/w/apps/desktop"], { env, gh: () => "", write: (line: string) => printed.push(line) });
      return printed;
    };
    expect([pick("2", { SHARDS: shards }), pick("3", { SHARDS: shards }), pick("1", { SHARDS: "" })]).toEqual([["/w/apps/desktop/test/t1.test.ts", "/w/apps/desktop/test/p2.test.ts"], [], []]);
  });
});
