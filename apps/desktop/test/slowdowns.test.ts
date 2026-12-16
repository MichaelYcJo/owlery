// layer: logic
// The list of what ran slower than usual (`apps/desktop/scripts/slowdowns.mjs`,
// H8 and H9 of issue #1142): which files and cases of a run it names against
// the earlier runs of the same machine, the records the broad gate keeps and
// prunes, and the job `slowdowns`'s read of this run's and earlier runs'
// artifacts through a stand-in for `gh`. Each case writes records of its own,
// in the shapes `case-times.mjs` and `test-times.mjs` write, and reaches no
// network. The gate's own run of the list stands in `gate-reruns.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { gateLines, keptNames, main, SHARES, slower, summaryOf } from "../scripts/slowdowns.mjs";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = mkdtempSync(join(tmpdir(), "owlery-slowdowns-"));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** A record of the cases' times, as `case-times.mjs` writes it, of the cases given by `<file> > <name>` with their times, and the files whose case failed. */
function caseTimes(times: Record<string, number>, failed: string[] = []) {
  const cases = Object.entries(times).map(([key, ms]) => {
    const [file, name] = key.split(" > ") as [string, string];
    return { file, name, ms, limitMs: 60_000, state: "passed" };
  });
  return { ended: "passed", loadAtStart: 1, loadAtEnd: 1, cases: [...cases, ...failed.map((file) => ({ file, name: "breaks", ms: 5, limitMs: 60_000, state: "failed" }))], hooks: [], waits: [], readings: [] };
}

/** A record of the files' times, as `test-times.mjs` writes it. */
function testTimes(times: Record<string, number>) {
  return { wallMs: 1, cores: 3, files: Object.entries(times).map(([file, ms]) => ({ file, layer: "process", ms })) };
}

/** The shares the cases give the command, in place of the measured ones `SHARES` holds. */
const GIVEN = { mac: { percent: 50, runs: "the cases' own" }, hosted: { percent: 10, runs: "the cases' own" } };

/** A run of the earlier ones, in which `test/a.test.ts > one` took `ms`, and the file `test/a.test.ts` took `fileMs`. */
const earlierRun = (ms: number, fileMs = 4000) => [caseTimes({ "test/a.test.ts > one": ms, "test/b.test.ts > two": 500 }), testTimes({ "test/a.test.ts": fileMs })];

describe("what the list names", () => {
  it("names each file and case whose time passed its usual time, the median over the earlier runs, by more than the share, longest past first, with its time, its usual time, the count of earlier runs and how far past it ran in whole percent", () => {
    const earlier = [earlierRun(1000), earlierRun(1200), earlierRun(1100), earlierRun(1300, 5000)];
    const current = [caseTimes({ "test/a.test.ts > one": 1800, "test/c.test.ts > three": 9000 }), testTimes({ "test/a.test.ts": 9000 })];
    // Over four runs the median is the mean of the two middle times: 1150 ms for the case and 4000 ms for the file.
    expect(slower({ machine: "mac", share: 50, current, earlier })).toEqual([
      "slower than usual on mac, past a share of 50 %, against 4 earlier runs",
      "slower\ttest/a.test.ts\t-\t9000\t4000\t4\t125",
      "slower\ttest/a.test.ts\tone\t1800\t1150\t4\t57",
    ]);
    // A time past its usual time by the share and no more is not named.
    const even = [earlierRun(1000), earlierRun(1000), earlierRun(1000)];
    expect(slower({ machine: "mac", share: 50, current: [caseTimes({ "test/a.test.ts > one": 1500 })], earlier: even })).toEqual(["slower than usual on mac, past a share of 50 %, against 3 earlier runs"]);
  });

  it("names none whose usual time is under a second, none fewer than three earlier runs hold, none of a file that failed in the current run, and takes no time of an earlier run in which its file failed", () => {
    const earlier = [earlierRun(1000), earlierRun(1000), [caseTimes({ "test/a.test.ts > one": 1000 }, ["test/a.test.ts"])], earlierRun(1000)];
    expect(slower({ machine: "hosted", share: 10, current: [caseTimes({ "test/a.test.ts > one": 3000, "test/b.test.ts > two": 3000 })], earlier })).toEqual([
      "slower than usual on hosted, past a share of 10 %, against 4 earlier runs",
      "slower\ttest/a.test.ts\tone\t3000\t1000\t3\t200",
    ]);
    // Two earlier runs that hold the case, where its file failed in the third.
    expect(slower({ machine: "hosted", share: 10, current: [caseTimes({ "test/a.test.ts > one": 3000 })], earlier: earlier.slice(1) })).toEqual(["slower than usual on hosted, past a share of 10 %, against 3 earlier runs"]);
    expect(slower({ machine: "hosted", share: 10, current: [caseTimes({ "test/a.test.ts > one": 3000 }, ["test/a.test.ts"])], earlier })).toEqual(["slower than usual on hosted, past a share of 10 %, against 4 earlier runs"]);
    // A hook of the file that failed or was cut fails its file as a case does.
    const hooked = { ...caseTimes({ "test/a.test.ts > one": 3000 }), hooks: [{ file: "test/a.test.ts", at: null, kind: "beforeAll", order: 0, ms: 10_000, state: "cut" }] };
    expect(slower({ machine: "hosted", share: 10, current: [hooked], earlier })).toEqual(["slower than usual on hosted, past a share of 10 %, against 4 earlier runs"]);
  });

  it("says that nothing is compared where no earlier run's records stand, and where the machine's share is not measured", () => {
    const current = [caseTimes({ "test/a.test.ts > one": 3000 })];
    expect(slower({ machine: "mac", share: 50, current, earlier: [] })).toEqual(["slower than usual on mac: no earlier run's records, so nothing is compared"]);
    expect(slower({ machine: "hosted", share: null, current, earlier: [earlierRun(1000)] })).toEqual(["slower than usual on hosted: no share is measured for this machine, so nothing is compared"]);
  });

  it("gives the same lines as a table for the job's summary, with each `|` of a name held as text, and the first line alone where nothing is named", () => {
    expect(summaryOf(["slower than usual on hosted, past a share of 10 %, against 3 earlier runs", "slower\ttest/a.test.ts\ta | b\t3000\t1000\t3\t200", "slower\ttest/a.test.ts\t-\t9000\t4000\t3\t125"])).toBe(
      [
        "### What ran slower than usual",
        "",
        "slower than usual on hosted, past a share of 10 %, against 3 earlier runs",
        "",
        "| File | Case | Time, ms | Usual time, ms | Earlier runs | Past its usual time |",
        "|---|---|---|---|---|---|",
        "| `test/a.test.ts` | a \\| b | 3000 | 1000 | 3 | 200 % |",
        "| `test/a.test.ts` | - | 9000 | 4000 | 3 | 125 % |",
        "",
      ].join("\n"),
    );
    expect(summaryOf(["slower than usual on mac: no earlier run's records, so nothing is compared"])).toBe("### What ran slower than usual\n\nslower than usual on mac: no earlier run's records, so nothing is compared\n");
    // A line that names no member stands as a paragraph of its own, before the table.
    expect(summaryOf(["The reading ended.", "slower than usual on hosted, past a share of 10 %, against 3 earlier runs", "slower\ttest/a.test.ts\t-\t9000\t4000\t3\t125"])).toBe(
      ["### What ran slower than usual", "", "The reading ended.", "", "slower than usual on hosted, past a share of 10 %, against 3 earlier runs", "", "| File | Case | Time, ms | Usual time, ms | Earlier runs | Past its usual time |", "|---|---|---|---|---|---|", "| `test/a.test.ts` | - | 9000 | 4000 | 3 | 125 % |", ""].join("\n"),
    );
  });

  it("holds a whole percent for each machine's share, or none, with the runs that gave it", () => {
    for (const [machine, share] of Object.entries(SHARES)) {
      expect(share.percent === null || (Number.isInteger(share.percent) && share.percent > 0), machine).toBe(true);
      expect(share.runs, machine).not.toBe("");
    }
  });
});

describe("the share each machine takes (H10)", () => {
  /**
   * Three runs of 202 cases of a second each: `big` took four times its median in the first run, eight cases `s1` to `s8`
   * 1.504 times theirs there, a case under a second took any time, a hook took thirty times its median, and in the
   * second run `test/f.test.ts` failed a case, beside its case `late` that took a tenth of its median. The cases `s8`
   * to `s1` are written in that order, so a tie of their ratios is broken by their names and not by their order.
   */
  function runs(dir: string): string[] {
    return [1, 2, 3].map((run) => {
      const times: Record<string, number> = { "test/a.test.ts > big": run === 1 ? 4000 : 1000, "test/a.test.ts > tiny": run * 300, "test/f.test.ts > late": run === 2 ? 100 : 1000 };
      for (let index = 8; index >= 1; index -= 1) times[`test/a.test.ts > s${String(index)}`] = run === 1 ? 1504 : 1000;
      for (let index = 0; index < 191; index += 1) times[`test/b.test.ts > n${String(index).padStart(3, "0")}`] = 1000;
      const record = { ...caseTimes(times, run === 2 ? ["test/f.test.ts"] : []), hooks: [{ file: "test/a.test.ts", at: null, kind: "beforeAll", order: 0, ms: run === 1 ? 30_000 : 1000, state: "passed" }] };
      const path = join(dir, `run-${String(run)}.json`);
      writeFileSync(path, JSON.stringify(record));
      return path;
    });
  }

  it("prints the share as the ratio ninety-nine in a hundred of the ratios do not pass, less one, rounded up to the whole percent, with the count of ratios, the ratio at that hundredth and the largest, each with its member and its run; a ratio being a case's or a file's time in one run against its median in the machine's other runs, over members of a median of a second or more whose file failed nothing in those runs, and no hook", () => {
    const dir = folder();
    const [one, two, three] = runs(dir);
    let out = "";
    expect(main(["--share", "--machine=mac", one ?? "", two ?? "", three ?? ""], { gh: () => "", write: (line: string) => void (out += `${line}\n`) })).toBe(0);
    // 200 cases in three runs, and `late` in the two runs its file failed nothing in: 602 ratios, the 596th of which is 1.504, a share of 50.4 % rounded up.
    expect(out).toBe(["share\t51\tmac\t602 ratios", `99th hundredth\t1.50\tcase test/a.test.ts > s3\t${one ?? ""}`, `largest\t4.00\tcase test/a.test.ts > big\t${one ?? ""}`, ""].join("\n"));
  });

  it("reads a file's time, and a run given as its record files, as the list does", () => {
    const dir = folder();
    const file = (name: string, record: unknown): string => {
      writeFileSync(join(dir, name), JSON.stringify(record));
      return join(dir, name);
    };
    // Over two runs each ratio's median is the other run's time alone: 1000 / 3000 and 3000 / 1000.
    const words = [1000, 3000].map((ms, run) => `${file(`c${String(run)}.json`, caseTimes({}))},${file(`t${String(run)}.json`, testTimes({ "test/a.test.ts": ms }))}`);
    let out = "";
    expect(main(["--share", "--machine=hosted", ...words], { gh: () => "", write: (line: string) => void (out += `${line}\n`) })).toBe(0);
    expect(out.split("\n")[0]).toBe("share\t200\thosted\t2 ratios");
    expect(out.split("\n")[2]).toBe(`largest\t3.00\tfile test/a.test.ts\t${words[1] ?? ""}`);
  });

  it("names a record it cannot read, or a call with no machine, and exits 1", () => {
    let out = "";
    const write = (line: string) => void (out += `${line}\n`);
    expect(main(["--share", "--machine=mac", "/no/such/record.json"], { gh: () => "", write })).toBe(1);
    expect(out).toBe("/no/such/record.json could not be read, so no share is printed.\n");
    out = "";
    expect(main(["--share", "a.json"], { gh: () => "", write })).toBe(1);
    expect(out).toBe("The share takes --share --machine=<mac|hosted> <record>[,<record>] …, one argument for each measured run.\n");
  });
});

describe("the records the broad gate keeps (H9)", () => {
  /** Writes the pair of records of a gate's run that started at `stamp`. */
  const pair = (dir: string, stamp: string, ms: number): void => {
    writeFileSync(join(dir, `${stamp}-1-case-times.json`), JSON.stringify(caseTimes({ "test/a.test.ts > one": ms })));
    writeFileSync(join(dir, `${stamp}-1-test-times.json`), JSON.stringify(testTimes({ "test/a.test.ts": ms })));
  };

  it("names a pair of records for a run by its start in UTC and its process, making the folder", () => {
    const dir = join(folder(), "owlery-run-times");
    expect(keptNames(dir, new Date(Date.UTC(2026, 11, 9, 21, 5, 7)), 42)).toEqual({ testTimes: join(dir, "20261209T210507Z-42-test-times.json"), caseTimes: join(dir, "20261209T210507Z-42-case-times.json") });
    expect(existsSync(dir)).toBe(true);
  });

  it("lists the current run against each earlier pair in the folder, newest eight at most, and keeps the newest eight pairs, the current among them", () => {
    const dir = folder();
    for (let run = 1; run <= 9; run += 1) pair(dir, `2026120${String(run)}T000000Z`, run === 1 ? 50_000 : 1000);
    const kept = keptNames(dir, new Date(Date.UTC(2026, 11, 10)), 7);
    writeFileSync(kept.caseTimes, JSON.stringify(caseTimes({ "test/a.test.ts > one": 1600 })));
    writeFileSync(kept.testTimes, JSON.stringify(testTimes({ "test/a.test.ts": 1600 })));
    expect(gateLines(dir, kept, GIVEN)).toEqual([
      "slower than usual on mac, past a share of 50 %, against 8 earlier runs",
      "slower\ttest/a.test.ts\t-\t1600\t1000\t8\t60",
      "slower\ttest/a.test.ts\tone\t1600\t1000\t8\t60",
    ]);
    expect(readdirSync(dir).sort()).toEqual([
      ...[3, 4, 5, 6, 7, 8, 9].flatMap((run) => [`2026120${String(run)}T000000Z-1-case-times.json`, `2026120${String(run)}T000000Z-1-test-times.json`]),
      "20261210T000000Z-7-case-times.json",
      "20261210T000000Z-7-test-times.json",
    ]);
  });

  it("lists nothing where the current run wrote no record, says that it compared nothing where no earlier pair stands, and passes over a record it cannot read", () => {
    const dir = folder();
    const kept = keptNames(dir, new Date(Date.UTC(2026, 11, 10)), 7);
    expect(gateLines(dir, kept, GIVEN)).toEqual([]);
    writeFileSync(kept.caseTimes, JSON.stringify(caseTimes({ "test/a.test.ts > one": 1600 })));
    expect(gateLines(dir, kept, GIVEN)).toEqual(["slower than usual on mac: no earlier run's records, so nothing is compared"]);
    writeFileSync(join(dir, "20261201T000000Z-1-case-times.json"), "{ not json");
    expect(gateLines(dir, kept, GIVEN)).toEqual([`${join(dir, "20261201T000000Z-1-case-times.json")} could not be read, so the list passes over it.`, "slower than usual on mac: no earlier run's records, so nothing is compared"]);
  });
});

describe("the command", () => {
  it("lists a run given as its record files against each earlier run given so, and exits 0; names a record it cannot read and passes over it", () => {
    const dir = folder();
    const file = (name: string, record: unknown): string => {
      writeFileSync(join(dir, name), typeof record === "string" ? record : JSON.stringify(record));
      return join(dir, name);
    };
    const earlier = [1000, 1000, 1000].map((ms, index) => `--earlier=${file(`e${String(index)}.json`, caseTimes({ "test/a.test.ts > one": ms }))}`);
    let out = "";
    const code = main(["--machine=mac", `--current=${file("now.json", caseTimes({ "test/a.test.ts > one": 2000 }))},${join(dir, "missing.json")}`, ...earlier, `--earlier=${file("broken.json", "{")}`], { gh: () => "", write: (line: string) => void (out += `${line}\n`), shares: GIVEN });
    expect(code).toBe(0);
    expect(out.split("\n")).toEqual([
      `${join(dir, "missing.json")} could not be read, so the list passes over it.`,
      `${join(dir, "broken.json")} could not be read, so the list passes over it.`,
      "slower than usual on mac, past a share of 50 %, against 3 earlier runs",
      "slower\ttest/a.test.ts\tone\t2000\t1000\t3\t100",
      "",
    ]);
  });

  it("refuses a call that names no machine or no current run, and exits 1", () => {
    let out = "";
    expect(main(["--current=a.json"], { gh: () => "", write: (line: string) => void (out += `${line}\n`) })).toBe(1);
    expect(out).toBe("The list takes --machine=<mac|hosted> --current=<file>[,<file>] [--earlier=<file>[,<file>]]…, or --hosted --current=<folder> --records=<folder> --repo=<owner/name> --run=<id> [--summary=<file>].\n");
  });

  describe("on the hosted runner", () => {
    /** The artifact folders of a run, each holding one record, as `actions/download-artifact` and `gh run download` leave them. */
    const artifacts = (dir: string, records: Record<string, unknown>): void => {
      for (const [name, record] of Object.entries(records)) {
        mkdirSync(join(dir, name), { recursive: true });
        writeFileSync(join(dir, name, name.startsWith("case") ? "case-times.json" : "test-times.json"), JSON.stringify(record));
      }
    };

    it("lists this run's latest attempt of each job against the newest earlier runs that kept records, eight at most, passing over this run and a run that kept none, and writes the same as a table to the summary", () => {
      const dir = folder();
      const current = join(dir, "current");
      // The ninth attempt of the shard took 9000 ms; the tenth took 1000 ms, and the tenth is the run's, though its name sorts first.
      artifacts(current, { "case-times-unit-1-9": caseTimes({ "test/a.test.ts > one": 9000 }), "case-times-unit-1-10": caseTimes({ "test/a.test.ts > one": 1000 }), "case-times-app-1": caseTimes({ "test/z.test.ts > app": 30_000 }) });
      // The list names this run's artifacts, one more run than eight that kept records, a run whose artifacts have expired or stand outside the four kinds, and a run far past the newest twenty; the page's order is no run's order.
      const runs = [100, 98, 97, 96, 95, 94, 93, 92, 91, 5];
      const listed = ["case-times-app-1", "case-times-unit-1-1", "case-times-unit-1-10", "test-times-unit-1-10", "notes"];
      const calls: string[][] = [];
      const gh = (args: string[]): string => {
        calls.push(args);
        if (args[0] === "api") {
          const artifacts = [...runs, 101].toReversed().flatMap((run) => listed.map((name) => ({ name, expired: false, workflow_run: { id: run } })));
          return JSON.stringify({ total_count: artifacts.length + 2, artifacts: [{ name: "case-times-app-1", expired: true, workflow_run: { id: 99 } }, { name: "notes", expired: false, workflow_run: { id: 99 } }, ...artifacts] });
        }
        // One download of the run writes each artifact the pattern takes, of every attempt, into a folder of its name.
        const into = (args.find((arg) => arg.startsWith("--dir=")) ?? "").slice(6);
        for (const name of listed.filter((each) => each.includes("-times-"))) {
          mkdirSync(join(into, name), { recursive: true });
          writeFileSync(join(into, name, "times.json"), JSON.stringify(name.startsWith("case-times-unit") ? caseTimes({ "test/a.test.ts > one": name.endsWith("-1-1") ? 50_000 : 1000 }) : name.startsWith("case") ? caseTimes({ "test/z.test.ts > app": 10_000 }) : testTimes({})));
        }
        return "";
      };
      const summary = join(dir, "summary.md");
      let out = "";
      expect(main(["--hosted", `--current=${current}`, `--records=${join(dir, "earlier")}`, "--repo=owner/name", "--run=101", `--summary=${summary}`], { gh, write: (line: string) => void (out += `${line}\n`), shares: GIVEN })).toBe(0);
      const lines = ["slower than usual on hosted, past a share of 10 %, against 8 earlier runs", "slower\ttest/z.test.ts\tapp\t30000\t10000\t8\t200"];
      expect(out).toBe(`${lines.join("\n")}\n`);
      expect(readFileSync(summary, "utf8")).toBe(summaryOf(lines));
      // The list is read once, no artifact of this run is downloaded, the runs with no records are passed over, and the ninth run that kept them is not read, though a run stands far past the newest twenty.
      expect(calls.filter((args) => args[0] === "api").map((args) => args.join(" "))).toEqual(["api repos/owner/name/actions/artifacts?per_page=100&page=1"]);
      expect(calls.filter((args) => args[0] === "run" && args[1] === "download")).toEqual([100, 98, 97, 96, 95, 94, 93, 92].map((run) => ["run", "download", String(run), "--repo=owner/name", "--pattern=*-times-*", `--dir=${join(dir, "earlier", String(run))}`]));
    });

    /** The command's call over this run's records, in which `test/z.test.ts > app` took 30000 ms, against the runs 100 to 92, each of whose one artifact gives it 10000 ms, with `gh` doing `act` at each call of `api` and of `run download`, given the call and the limit of time the command gave it; what it printed, the summary, and the limit given to each call of `gh`. */
    const read = (act: (call: { kind: string; run: string }, limit: number | undefined) => void, now: () => number): { out: string; summary: string; limits: (number | undefined)[] } => {
      const dir = folder();
      artifacts(join(dir, "current"), { "case-times-app-1": caseTimes({ "test/z.test.ts > app": 30_000 }) });
      const limits: (number | undefined)[] = [];
      const gh = (args: string[], limit?: number): string => {
        limits.push(limit);
        if (args[0] === "api") {
          act({ kind: "api", run: "" }, limit);
          const artifacts = [100, 99, 98, 97, 96, 95, 94, 93, 92].map((run) => ({ name: "case-times-app-1", expired: false, workflow_run: { id: run } }));
          return JSON.stringify({ total_count: artifacts.length, artifacts });
        }
        act({ kind: "download", run: args[2] ?? "" }, limit);
        artifacts((args.find((arg) => arg.startsWith("--dir=")) ?? "").slice(6), { "case-times-app-1": caseTimes({ "test/z.test.ts > app": 10_000 }) });
        return "";
      };
      let out = "";
      const summary = join(dir, "summary.md");
      expect(main(["--hosted", `--current=${join(dir, "current")}`, `--records=${join(dir, "earlier")}`, "--repo=owner/name", "--run=101", `--summary=${summary}`], { gh, write: (line: string) => void (out += `${line}\n`), shares: GIVEN, now })).toBe(0);
      return { out, summary: readFileSync(summary, "utf8"), limits };
    };

    /** The lines of a reading that ended after `runs` runs, since `why`, and of the list against them. */
    const ended = (runs: number, why: string): string[] => [
      `The reading of earlier runs ended after ${String(runs)} run${runs === 1 ? "" : "s"} that kept records, since ${why}, so the list compares against those.`,
      `slower than usual on hosted, past a share of 10 %, against ${String(runs)} earlier runs`,
      ...(runs >= 3 ? [`slower\ttest/z.test.ts\tapp\t30000\t10000\t${String(runs)}\t200`] : []),
    ];

    it("gives each call of gh 60 s, or the time left before two minutes from the start where less is left, makes no call once none is left, and lists against the runs it read, saying so in the summary", () => {
      // The call of the list takes 10 s and each download 30 s: the third download is given the 50 s left, the fourth the 20 s, and a fifth none.
      let clock = 0;
      const { out, summary, limits } = read(({ kind }) => void (clock += kind === "api" ? 10_000 : 30_000), () => clock);
      expect(limits).toEqual([60_000, 60_000, 60_000, 50_000, 20_000]);
      const lines = ended(4, "it reached its deadline of 120 s");
      expect(out).toBe(`${lines.join("\n")}\n`);
      expect(summary).toBe(summaryOf(lines));
      expect(summary).toContain(`\n${lines[0] ?? ""}\n`);
    });

    it("reads a call of gh that runs out the time left before the deadline as the deadline, and one that runs out its own 60 s as the call's", () => {
      // The third run's download is given the 20 s left, and runs it out.
      let clock = 0;
      const atDeadline = read(({ kind }, limit) => {
        if (limit !== undefined && limit < 60_000) throw Object.assign(new Error("spawnSync gh ETIMEDOUT"), { code: "ETIMEDOUT" });
        clock += kind === "api" ? 0 : 50_000;
      }, () => clock);
      expect(atDeadline.limits.at(-1)).toBe(20_000);
      expect(atDeadline.out).toBe(`${ended(2, "it reached its deadline of 120 s").join("\n")}\n`);
      const ownLimit = read(({ kind, run }) => {
        if (kind === "download" && run === "99") throw Object.assign(new Error("spawnSync gh ETIMEDOUT"), { code: "ETIMEDOUT" });
      }, () => 0);
      const lines = ended(1, "a call of gh ran past its 60 s");
      expect(ownLimit.out).toBe(`${lines.join("\n")}\n`);
      expect(ownLimit.summary).toBe(summaryOf(lines));
      expect(ownLimit.summary).toContain(`\n${lines[0] ?? ""}\n`);
    });

    it("gives each call of the list of artifacts the same time as any call, and says that it read the first pages alone where the list holds more (A10)", () => {
      const dir = folder();
      artifacts(join(dir, "current"), { "case-times-app-1": caseTimes({ "test/z.test.ts > app": 30_000 }) });
      const pages: string[] = [];
      const gh = (args: string[], limit?: number): string => {
        if (args[0] === "run") {
          artifacts((args.find((arg) => arg.startsWith("--dir=")) ?? "").slice(6), { "case-times-app-1": caseTimes({ "test/z.test.ts > app": 10_000 }) });
          return "";
        }
        pages.push(`${args[1] ?? ""} ${String(limit)}`);
        const at = pages.length;
        return JSON.stringify({ total_count: 1100, artifacts: Array.from({ length: 100 }, (_, i) => ({ name: "case-times-app-1", expired: i > 0, workflow_run: { id: 1000 + at * 100 + i } })) });
      };
      let out = "";
      main(["--hosted", `--current=${join(dir, "current")}`, `--records=${join(dir, "earlier")}`, "--repo=owner/name", "--run=101"], { gh, write: (line: string) => void (out += `${line}\n`), shares: GIVEN });
      expect(pages).toEqual(Array.from({ length: 10 }, (_, at) => `repos/owner/name/actions/artifacts?per_page=100&page=${at + 1} 60000`));
      expect(out.split("\n")[0]).toBe("The list of artifacts holds more than 10 pages, and only the first 10 were read.");
    });

    it("gives each page of the list of artifacts the time left before the deadline, and makes no call of a page once none is left (A8)", () => {
      const dir = folder();
      artifacts(join(dir, "current"), { "case-times-app-1": caseTimes({ "test/z.test.ts > app": 30_000 }) });
      let clock = 0;
      const limits: (number | undefined)[] = [];
      const gh = (_args: string[], limit?: number): string => {
        limits.push(limit);
        // Each page takes 50 s and holds a full page, so the list asks for a fourth.
        clock += 50_000;
        return JSON.stringify({ total_count: 400, artifacts: Array.from({ length: 100 }, (_, i) => ({ name: "case-times-app-1", expired: true, workflow_run: { id: 1000 + i } })) });
      };
      let out = "";
      main(["--hosted", `--current=${join(dir, "current")}`, `--records=${join(dir, "earlier")}`, "--repo=owner/name", "--run=101"], { gh, write: (line: string) => void (out += `${line}\n`), shares: GIVEN, now: () => clock });
      expect(limits).toEqual([60_000, 60_000, 20_000]);
      expect(out.split("\n")[0]).toBe("The reading of earlier runs ended after 0 runs that kept records, since it reached its deadline of 120 s, so the list compares against those.");
    });

    it("says both that the list was cut and why the reading ended, where a download after a cut list runs out its limit (A10)", () => {
      const dir = folder();
      artifacts(join(dir, "current"), { "case-times-app-1": caseTimes({ "test/z.test.ts > app": 30_000 }) });
      let page = 0;
      const gh = (args: string[]): string => {
        if (args[0] === "run") throw Object.assign(new Error("spawnSync gh ETIMEDOUT"), { code: "ETIMEDOUT" });
        page += 1;
        return JSON.stringify({ total_count: 1100, artifacts: Array.from({ length: 100 }, (_, i) => ({ name: "case-times-app-1", expired: false, workflow_run: { id: 1000 + page * 100 + i } })) });
      };
      let out = "";
      main(["--hosted", `--current=${join(dir, "current")}`, `--records=${join(dir, "earlier")}`, "--repo=owner/name", "--run=101"], { gh, write: (line: string) => void (out += `${line}\n`), shares: GIVEN });
      expect(out.split("\n").slice(0, 2)).toEqual(["The list of artifacts holds more than 10 pages, and only the first 10 were read.", "The reading of earlier runs ended after 0 runs that kept records, since a call of gh ran past its 60 s, so the list compares against those."]);
    });

    it("writes to the summary, and exits 0, where this run kept no record, where no earlier run kept one, and where gh fails", () => {
      const dir = folder();
      const current = join(dir, "current");
      const summary = join(dir, "summary.md");
      const words = ["--hosted", `--current=${current}`, `--records=${join(dir, "earlier")}`, "--repo=owner/name", "--run=101", `--summary=${summary}`];
      const quiet = { write: () => undefined, shares: GIVEN };
      expect(main(words, { ...quiet, gh: () => "[]" })).toBe(0);
      expect(readFileSync(summary, "utf8")).toBe(summaryOf(["This run kept no record of its times, so nothing is compared."]));
      artifacts(current, { "case-times-app-1": caseTimes({ "test/z.test.ts > app": 30_000 }) });
      rmSync(summary);
      expect(main(words, { ...quiet, gh: () => "[]" })).toBe(0);
      expect(readFileSync(summary, "utf8")).toBe(summaryOf(["slower than usual on hosted: no earlier run's records, so nothing is compared"]));
      rmSync(summary);
      const failing = (): string => {
        throw new Error("gh: HTTP 403");
      };
      expect(main(words, { ...quiet, gh: failing })).toBe(0);
      expect(readFileSync(summary, "utf8")).toBe(summaryOf(["The earlier runs' records could not be read (gh: HTTP 403), so nothing is compared."]));
    });
  });
});
