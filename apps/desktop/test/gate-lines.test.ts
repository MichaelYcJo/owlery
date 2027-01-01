// layer: logic
// The lines a gate record holds beside its blocks (`src/daemon/gate-lines.ts`,
// #724's `frame/design.md` S41 and S42): which run each line tells of, and
// which words are in no form. Each line is what the script or the chain that
// leaves it writes, so a form that changes on one side alone fails here.
import { describe, expect, it } from "vitest";
import { AGAIN, NO_BASE, lineOf, loadOf, since } from "../../../scripts/gate-record.mjs";
import { skippedLine } from "../../../scripts/gate-skipped.mjs";
import { earlierLeftWords, type Leftovers, leftParagraph } from "../src/daemon/gate-leftovers";
import { rejectedNoteSays } from "../src/daemon/gate-stage";
import { RAN_IN_WORKTREE, ignoredSays, ranWhere } from "../src/daemon/gate-where";
import type { IgnoredSaid } from "../src/daemon/ignored-reads";
import { earlierRunSays } from "../src/daemon/chain/says";
import { readGateLines } from "../src/daemon/gate-lines";
import { readGate } from "../src/daemon/inspection-records";
import { commit } from "./path-records";

const LOAD = loadOf({ load: 1.5, cores: 10 }, { load: 20, cores: 10 });
const [A, B] = ["apps/desktop/test/a.test.ts", "apps/desktop/test/b.test.ts"];
type Line = Parameters<typeof lineOf>[0];
/** The line of a run of the whole suite at `at`, and of the run of the files that failed, after it. */
const line = (at: number, more: Partial<Line> = {}): string => lineOf({ head: commit(at), typecheck: true, files: "every", range: since("origin/main", commit(9)), failed: [], held: [], load: LOAD, ...more });
const again = (at: number, more: Partial<Line> = {}): string => line(at, { typecheck: false, files: 2, range: AGAIN, ...more });
const block = (at: number, ...more: string[]): string => ["```aicd", `run: ${commit(at)} against ${commit(9)}`, ...more, "```"].join("\n");
const earlier = (at: number, signal: string | null = null): string =>
  earlierRunSays({ commit: commit(at), ended: signal === null ? "exit code 1" : `the signal ${signal}`, load: 31.24, cores: 10, beside: 1, left: earlierLeftWords({ left: [] }) });

/** What the record tells: each run by its commit, its block or the lines alone, and what is known of it. */
function told(...parts: string[]) {
  const text = `${["# Broad gate: x", ...parts].join("\n\n")}\n`;
  const { runs: blocks, refusals } = readGate(text);
  expect(refusals).toEqual([]);
  const { runs, wordsBelow } = readGateLines(text, blocks);
  return { runs: runs.map((run) => (run.block === null ? ["failed", commitNumber(run.commit), run.failedIn] : [run.block.check ?? "block", commitNumber(run.block.commit), run.failedIn, ...(run.rerun ? ["rerun"] : []), ...(run.ignoredChanged ? ["changed"] : []), ...(run.ignoredUnread ? ["unread"] : []), ...(run.notes ? ["notes"] : [])])), wordsBelow };
}
const commitNumber = (name: string): number => parseInt(name.slice(0, 7), 16);

describe("the lines of the broad gate", () => {
  it("tell of one run that passed on a rerun, with the count of the files it had failed in, above its block (S41)", () => {
    expect(told(line(1, { failed: [A, B] }), again(1), block(1))).toEqual({ runs: [["block", 1, 2, "rerun"]], wordsBelow: false });
  });

  it("tell of a run that failed twice where it stands, and of none that passed without a block (S41)", () => {
    const twice = [line(1, { failed: [A, B] }), again(1, { failed: [B] })];
    expect(told(...twice, line(2), block(2)).runs).toEqual([["failed", 1, 1], ["block", 2, null]]);
    expect(told(...twice, line(1), block(1)).runs).toEqual([["failed", 1, 1], ["block", 1, null]]);
    expect(told(...twice).runs).toEqual([["failed", 1, 1]]);
    expect(told(line(1)).runs).toEqual([]);
  });

  it("stand for a run that failed at the commit of a block that passed, since a later run may have left no line (S41)", () => {
    expect(told(line(1, { failed: [A] }), block(1)).runs).toEqual([["failed", 1, 1], ["block", 1, null]]);
  });

  it("count a run whose second try passed but for a file the work's change holds as one that failed", () => {
    expect(told(line(1, { failed: [A, B] }), again(1, { held: [B] })).runs).toEqual([["failed", 1, 1]]);
    expect(told(line(1, { failed: [A, B] }), again(1, { failed: [A], held: [A, B] })).runs).toEqual([["failed", 1, 2]]);
  });

  it("give no second run beside a block that fails only as the base does, which counts its own files (S41)", () => {
    expect(told(line(1, { failed: [A, B] }), again(1, { failed: [A] }), block(1, `on-base: \`${A}\``)).runs).toEqual([["block", 1, 1]]);
  });

  it("belong to the next block of the broad gate and to none of another check, whose block may stand between", () => {
    expect(told(line(1, { failed: [A] }), again(1), block(1, "check: lint"), block(1)).runs).toEqual([["lint", 1, null], ["block", 1, 1, "rerun"]]);
  });

  it("belong to one block at most, and to none at another commit, and a line of another commit joins none", () => {
    const rerun = [line(1, { failed: [A] }), again(1)];
    expect(told(...rerun, block(2)).runs).toEqual([["block", 2, null]]);
    expect(told(...rerun, block(1), block(1)).runs).toEqual([["block", 1, 1, "rerun"], ["block", 1, null]]);
    expect(told(line(1, { failed: [A] }), again(2), block(2)).runs).toEqual([["failed", 1, 1], ["block", 2, null, "rerun"]]);
  });

  it("are words where they stand in a fence, as a quotation of them does", () => {
    for (const quoted of [line(1, { failed: [A] }), skippedLine(commit(1), { files: [] }, { why: "it was not read" })]) expect(told(["```", quoted, "```"].join("\n"), block(1)).runs).toEqual([["block", 1, null, "notes"]]);
  });

  it("are read in each form the script gives them", () => {
    const forms = [
      ...([0, 1, 7, "every"] as const).flatMap((files) => [true, false].map((typecheck) => line(1, { files, typecheck, failed: [A] }))),
      ...[since("its last run", commit(3)), NO_BASE, AGAIN].map((range) => line(1, { range, failed: [A] })),
      ...["", loadOf({ load: null, cores: null }, { load: 1, cores: 1 })].map((load) => line(1, { load, failed: [A] })),
    ];
    for (const each of forms) expect(told(each)).toEqual({ runs: [["failed", 1, 1]], wordsBelow: false });
  });
});

describe("the chain's sentence of an earlier run", () => {
  it("makes the run below it a rerun, with or without that run's own lines, and names no count of files it does not know (S41)", () => {
    expect(told(earlier(1), block(1))).toEqual({ runs: [["block", 1, null, "rerun"]], wordsBelow: false });
    expect(told(earlier(1, "SIGKILL"), line(1), block(1)).runs).toEqual([["block", 1, null, "rerun"]]);
    expect(told(earlier(1), line(1, { failed: [A] }), again(1), block(1)).runs).toEqual([["block", 1, 1, "rerun"]]);
  });
});

describe("the paragraph of where a check ran", () => {
  const folder = { folder: "node_modules/", counts: { new: 0, changed: 1, gone: 0 }, paths: [["node_modules/dep/index.js", "changed"]] } satisfies IgnoredSaid["folders"][number];
  const where = (said: Partial<IgnoredSaid> = {}): string => ranWhere(ignoredSays({ folders: [], unread: [], read: true, ...said }, "/work/1-x"));
  const build = { folder: "dist/", counts: { new: 40, changed: 2, gone: 1 }, paths: null };

  it("tells nothing of a run where no file git ignores changed and none was left unread, and whether either was where it names one", () => {
    for (const line of [where({ read: false }), where()]) expect(told(line, block(1))).toEqual({ runs: [["block", 1, null]], wordsBelow: false });
    for (const folders of [[folder], [folder, build], Array.from({ length: 12 }, () => build)]) {
      expect(told(where({ folders }), block(1))).toEqual({ runs: [["block", 1, null, "changed"]], wordsBelow: false });
      expect(told(where({ folders, unread: ["The build of phase 1"] }), block(1)).runs).toEqual([["block", 1, null, "changed", "unread"]]);
    }
    for (const unread of [["The build of phase 1"], Array.from({ length: 7 }, (_, at) => `The fix pass of round ${String(at + 1)}`)]) expect(told(where({ unread }), block(1)).runs).toEqual([["block", 1, null, "unread"]]);
  });

  it("is read in the words the committed records hold, whatever a later build writes", () => {
    const ran = "This check ran in the work item's worktree, so any file it loaded at a path git ignores was loaded as it stood there, and no review is shown such a file.";
    const changed = "While a stage whose session may write ran, files git ignores changed: in `node_modules/`, `node_modules/dep/index.js` changed; in `dist/`, 40 new, 2 changed and 1 gone. Owlery compared each file's times, size and number, not its text, so this does not say who wrote a file or whether its text differs.";
    const unread = "Owlery did not read the files git ignores before and after the build of phase 1 and the fix pass of round 2, so what changed among them then is not known.";
    const none = "Owlery read the files git ignores before and after each stage whose session may write, and none was new, changed or gone.";
    const read = [ran, `${ran} ${none}`, `${ran} ${changed}`, `${ran} ${unread}`, `${ran} ${changed} ${unread}`].map((line) => told(line, block(1)).runs[0]?.slice(3));
    expect(read).toEqual([[], [], ["changed"], ["unread"], ["changed", "unread"]]);
  });

  it("belongs to the block it stands above, of any check, beside what else is told of that run", () => {
    expect(told(where({ folders: [folder] }), block(1, "check: lint"), where(), block(1)).runs).toEqual([["lint", 1, null, "changed"], ["block", 1, null]]);
    expect(told(line(1, { failed: [A] }), again(1), "The run left words.", where({ folders: [folder] }), block(1)).runs).toEqual([["block", 1, 1, "rerun", "changed", "notes"]]);
  });

  it("is words where it is not whole, stands in a fence or goes on in no form, and is said to stand below the last block where it names something", () => {
    const [changed, unread] = [where({ folders: [folder] }), where({ unread: ["The build of phase 1"] })];
    const cut = [changed.slice(0, -1), unread.slice(0, -1), `${changed} And more.`, `${RAN_IN_WORKTREE} Something else. ${unread.slice(RAN_IN_WORKTREE.length + 1)}`, `${changed.slice(0, -1)} ${unread.slice(RAN_IN_WORKTREE.length + 1)}`, `${RAN_IN_WORKTREE} Files changed: \`a\`.`, changed.slice(RAN_IN_WORKTREE.length + 1), `\`\`\`\n${changed}\n\`\`\``];
    for (const each of cut) expect(told(each, block(1)).runs).toEqual([["block", 1, null, "notes"]]);
    expect([where(), changed, unread].map((each) => told(block(1), each).wordsBelow)).toEqual([false, true, true]);
  });
});

describe("words beside a block", () => {
  it("are none where every line is in a form, the files a run skipped whole among them", () => {
    const pkg = { text: JSON.stringify({ scripts: { "one:run": "ONE=1 node scripts/test-in-electron.mjs test/a.test.ts" } }) };
    const skipped = [{ files: [] }, { files: [A] }, { files: [A, B] }, { why: "the reporter wrote no record of the run" }].flatMap((each) => [skippedLine(commit(1), each, pkg), skippedLine(commit(1), each, { why: "it could not be read" })]);
    for (const each of skipped) expect(told(`${line(1)}\n${each}`, block(1))).toEqual({ runs: [["block", 1, null]], wordsBelow: false });
  });

  it("are none where the chain itself says what a run left running, or that a pass rejected an earlier failure (S42)", () => {
    const process = (pid: number) => ({ pid, command: `/bin/sleep ${String(pid)}`, age: "00:05", cpu: "0:00.01", end: { ended: "SIGTERM" as const } });
    const lefts: Leftovers[] = [{ left: [process(501)] }, { left: [process(501), process(502)] }, { unread: "`/bin/ps` exited with code 1" }];
    for (const left of lefts) {
      expect(told(leftParagraph(left, "below") ?? "", block(1)).runs).toEqual([["block", 1, null]]);
      expect(told(earlier(1), leftParagraph(left, "earlier") ?? "", block(1)).runs).toEqual([["block", 1, null, "rerun"]]);
    }
    expect(told(rejectedNoteSays({ number: 12 }), block(1)).runs).toEqual([["block", 1, null]]);
  });

  it("are said of the block they stand above, whatever they say, and below the last block of the record (S42)", () => {
    for (const words of ["Nothing failed.", "The gate at 0123 ran all: failed in `a`.", "```\nThe gate passed.\n```", "## Run 2"]) expect(told(words, block(1), block(2))).toEqual({ runs: [["block", 1, null, "notes"], ["block", 2, null]], wordsBelow: false });
    expect(told(block(1), "The next run hung.")).toEqual({ runs: [["block", 1, null]], wordsBelow: true });
  });
});
