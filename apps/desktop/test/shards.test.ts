// layer: logic
// The deal of `check`'s shards (`scripts/shards.mjs`): the job `changes`
// reads the times records the `unit` jobs of the newest earlier run of
// `check` kept, and deals the test files of the layers before the built app
// into the matrix's shards by those times. Each case hands it the files and
// the records a case gives, and a stand-in for `gh` that answers from a table
// of the case's own and writes each record it downloads into the case's own
// folder.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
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
      writeFileSync(join(dir, "test-times.json"), JSON.stringify(downloads[name]));
      return "";
    }
    const answer = answers[args.join(" ")];
    if (answer === undefined) throw new Error(`gh was asked ${args.join(" ")}`);
    return answer;
  };
  return { gh, calls };
}

const RUNS = "run list --repo=o/r --workflow=check.yml --status=completed --limit=20 --json=databaseId";
const jobs = (run: number): string => `api repos/o/r/actions/runs/${run}/jobs --paginate --jq=.jobs[].name`;
const artifacts = (run: number): string => `api repos/o/r/actions/runs/${run}/artifacts --paginate --jq=.artifacts[] | select(.expired | not) | .name`;

/** The answers of three earlier runs: one of documents alone, one that kept no record of its second shard, and one that kept a record of each shard, its second shard's in two attempts. */
const ANSWERS = {
  [RUNS]: JSON.stringify([{ databaseId: 900 }, { databaseId: 800 }, { databaseId: 700 }, { databaseId: 600 }]),
  [jobs(800)]: "changes\ncheck\n",
  [jobs(700)]: "changes\nunit (1)\nunit (2)\napp\ncheck\n",
  [artifacts(700)]: "test-times-unit-1-1\ntest-times-app-1\n",
  [jobs(600)]: "changes\nunit (1)\nunit (2)\napp\ncheck\n",
  [artifacts(600)]: "test-times-unit-1-1\ntest-times-unit-2-1\ntest-times-unit-2-2\ntest-times-app-1\n",
};

const DOWNLOADS = { "test-times-unit-1-1": RECORDS[0], "test-times-unit-2-2": RECORDS[1] };

describe("the records of the newest earlier run", () => {
  it("reads the newest completed run of check, but this one, that kept a times record for each of its shards, of each shard the latest attempt's (A8)", () => {
    const dir = folder();
    const { gh, calls } = ghOf(ANSWERS, DOWNLOADS);
    expect(newestRecords({ gh, repo: "o/r", runId: 900, dir })).toEqual({ run: 600, records: [RECORDS[0], RECORDS[1]] });
    expect(calls.map((call) => call.join(" "))).toEqual([
      RUNS,
      jobs(800),
      jobs(700),
      artifacts(700),
      jobs(600),
      artifacts(600),
      `run download 600 --repo=o/r --name=test-times-unit-1-1 --dir=${join(dir, "test-times-unit-1-1")}`,
      `run download 600 --repo=o/r --name=test-times-unit-2-2 --dir=${join(dir, "test-times-unit-2-2")}`,
    ]);
  });

  it("gives none where no run among the newest kept a record for each of its shards", () => {
    const { gh } = ghOf({ [RUNS]: JSON.stringify([{ databaseId: 800 }, { databaseId: 700 }]), [jobs(800)]: ANSWERS[jobs(800)] ?? "", [jobs(700)]: ANSWERS[jobs(700)] ?? "", [artifacts(700)]: ANSWERS[artifacts(700)] ?? "" });
    expect(newestRecords({ gh, repo: "o/r", runId: 900, dir: folder() })).toBeNull();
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
    expect([code, readFileSync(out, "utf8")]).toEqual([0, `shards=${JSON.stringify({ 1: ["test/p1.test.ts", "test/l2.test.ts", "test/l1.test.ts", "test/new-pty.test.ts"], 2: ["test/t1.test.ts", "test/p2.test.ts", "test/new-logic.test.ts"] })}\n`]);
    expect(printed).toEqual(dealtLines(FILES, timesOf(RECORDS), 2, 600));
  });

  it("writes an empty `shards` and says why where no run kept its records, where their records hold no file of the layers, or where the records cannot be read, and still ends with 0 (A8)", () => {
    const [root, out] = [tree(), join(folder(), "output")];
    const printed: string[] = [];
    const none = ghOf({ [RUNS]: "[]" });
    const failing = { gh: (): string => { throw new Error("HTTP 403: Resource not accessible by integration"); } };
    // A run whose shards kept records of built-app files alone.
    const builtApp = ghOf(ANSWERS, { "test-times-unit-1-1": record([["a1", "app", 90_000]]), "test-times-unit-2-2": record([]) });
    const words = (): string[] => ["--deal", "--count=3", `--records=${folder()}`, `--out=${out}`, `--root=${root}`, "--repo=o/r", "--run=900"];
    const write = (line: string): number => printed.push(line);
    expect([main(words(), { env: {}, gh: none.gh, write }), main(words(), { env: {}, gh: builtApp.gh, write }), main(words(), { env: {}, gh: failing.gh, write })]).toEqual([0, 0, 0]);
    expect(readFileSync(out, "utf8")).toBe("shards=\nshards=\nshards=\n");
    expect(printed).toEqual([
      "No completed run of check among the newest 20 kept a times record for each of its shards, so each unit job runs vitest's slice of the files.",
      "The times records of run 600 of check hold no file of the layers before the built app, so each unit job runs vitest's slice of the files.",
      "The shards could not be dealt by an earlier run's times (HTTP 403: Resource not accessible by integration), so each unit job runs vitest's slice of the files.",
    ]);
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
