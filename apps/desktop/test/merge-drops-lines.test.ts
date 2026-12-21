// layer: logic
// What a round's prompt says of the runs of lines each merge among its
// commits dropped (`src/daemon/chain/merge-drops-lines.ts`, #825's A8, A10
// and A11): each run under its merge with the merge's message and what the
// proofer judges, a path not read and a merge whose runs cannot be read with
// the command that shows them, a run's lines past the bound left out with
// their count, nothing for a merge that dropped nothing, and where the lines
// stand in the prompt. Each case calls the module with the facts a round's
// stage reads, and starts no process.
import { describe, expect, it } from "vitest";
import { DROPS_OPEN, type MergeDropped, RUN_LINES_QUOTED, droppedLines } from "../src/daemon/chain/merge-drops-lines";
import { roundPrompt } from "../src/daemon/chain/prompts";
import { A, B, DIRECTORY } from "./chain-work-item";

const C = "c".repeat(40);
const D = "d".repeat(40);
const E = "e".repeat(40);

/** A merge `merge` of the merged commit `C` that dropped the runs and left the paths given, with the message given. */
const dropping = (merge: string, message: string, runs: MergeDropped["drops"]["runs"], notRead: MergeDropped["drops"]["notRead"] = []): MergeDropped => ({ merge, message, drops: { merged: C, runs, notRead, why: null } });

describe("the lines of a round's prompt on what a merge dropped", () => {
  it("names each run under its merge, with its path, its lines' numbers, its lines and the commits that added them, quotes the merge's message above its runs, and asks the proofer to judge each run against that message and the head (A8)", () => {
    const merge = dropping(A, "Merge branch 'main' into work\n\nThe case of the range moved to `stages.test.ts`.\n", [
      { path: "test/stages.test.ts", first: 201, last: 203, lines: ["it(\"ends at the range\", () => {", "", "});"], commits: [D, E] },
      { path: "test/stages.test.ts", first: 240, last: 240, lines: ["const near = 1;"], commits: [] },
    ]);
    expect(droppedLines([merge])).toEqual([
      DROPS_OPEN,
      `- merge \`${A.slice(0, 7)}\`, of \`${C.slice(0, 7)}\`, whose message reads:`,
      "  > Merge branch 'main' into work",
      "  >",
      "  > The case of the range moved to `stages.test.ts`.",
      `  - \`test/stages.test.ts\`, lines 201 to 203, added by \`${D.slice(0, 7)}\` and \`${E.slice(0, 7)}\`:`,
      '    | it("ends at the range", () => {',
      "    | ",
      "    | });",
      "  - `test/stages.test.ts`, line 240:",
      "    | const near = 1;",
      "",
    ]);
    expect(DROPS_OPEN).toContain("Judge each run against that message and the head: a run the head holds nowhere, and that the message does not say was dropped on purpose, is a finding.");
    expect(droppedLines([dropping(A, "", merge.drops.runs)])[1]).toBe(`- merge \`${A.slice(0, 7)}\`, of \`${C.slice(0, 7)}\`, whose message is empty`);
  });

  it("gives no line where no merge given dropped a run, held a path not read or could not be read, and leaves such a merge out beside one that did (A10)", () => {
    expect(droppedLines([])).toEqual([]);
    expect(droppedLines([dropping(A, "Merge", [])])).toEqual([]);
    const lines = droppedLines([dropping(A, "Merge", []), dropping(B, "Merge b", [{ path: "a.txt", first: 1, last: 1, lines: ["a"], commits: [D] }])]);
    expect(lines.join("\n")).not.toContain(A.slice(0, 7));
    expect(lines[1]).toBe(`- merge \`${B.slice(0, 7)}\`, of \`${C.slice(0, 7)}\`, whose message reads:`);
  });

  it("names a path not read with why and a merge whose runs cannot be read with git's reason, each with the command that shows it, and quotes a run's first lines up to the bound with the count of those left out, its path, its numbers and its commits staying (A11)", () => {
    const long = Array.from({ length: RUN_LINES_QUOTED + 2 }, (_, at) => `line ${String(at + 1)}`);
    const merge = dropping(A, "Merge", [{ path: "big.txt", first: 10, last: 10 + long.length - 1, lines: long, commits: [D] }], [
      { path: "renamed now.ts", why: "in neither side" },
      { path: "picture.bin", why: "no lines" },
    ]);
    const unread: MergeDropped = { merge: B, message: "Merge", drops: { merged: null, runs: [], notRead: [], why: "the two sides share 2 commits, and the reading reads a merge whose sides share one" } };
    const lines = droppedLines([merge, unread]);
    expect(lines.slice(3, 4)).toEqual([`  - \`big.txt\`, lines 10 to ${String(10 + long.length - 1)}, added by \`${D.slice(0, 7)}\`:`]);
    expect(lines.slice(4 + RUN_LINES_QUOTED - 1)).toEqual([
      `    | line ${String(RUN_LINES_QUOTED)}`,
      "    (and 2 more lines of the run, left out here)",
      `  - \`renamed now.ts\` was not read: neither the commit the two sides last shared nor the merged commit holds it, as a path the branch added or renamed. Read it with \`git show --remerge-diff ${A} -- 'renamed now.ts'\`.`,
      `  - \`picture.bin\` was not read: git prints no lines for its content, as for a binary file. Read it with \`git show --remerge-diff ${A} -- 'picture.bin'\`.`,
      `- merge \`${B.slice(0, 7)}\`: its dropped runs cannot be read (the two sides share 2 commits, and the reading reads a merge whose sides share one). Read what its resolution changed with \`git show --remerge-diff ${B}\`.`,
      "",
    ]);
    const one = droppedLines([dropping(A, "Merge", [{ path: "big.txt", first: 1, last: RUN_LINES_QUOTED + 1, lines: long.slice(0, RUN_LINES_QUOTED + 1), commits: [] }])]);
    expect(one).toContain("    (and 1 more line of the run, left out here)");
    expect(droppedLines([dropping(A, "Merge", [{ path: "big.txt", first: 1, last: RUN_LINES_QUOTED, lines: long.slice(0, RUN_LINES_QUOTED), commits: [] }])]).join("\n")).not.toContain("left out here");
    // A merge that holds a path not read alone is named.
    expect(droppedLines([dropping(A, "Merge", [], [{ path: "picture.bin", why: "no lines" }])])).toHaveLength(5);
  });

  it("stands in a round's prompt after the merges and before the workflow's files, and a prompt given no merge that dropped anything is the prompt given none (A8, A10)", () => {
    const given = { round: 2, worktree: "/repos/owlery-wt-2", directory: DIRECTORY, target: `${C}, fixes ${A}..${C}`, earlier: [1], decisions: false, paths: ["src/a.ts"], diff: "" };
    const merges = [{ merge: B, paths: ["src/a.ts"], why: null }];
    const dropped = [dropping(B, "Merge", [{ path: "src/a.ts", first: 3, last: 3, lines: ["a"], commits: [D] }])];
    const changed = { workflow: "mine", paths: ["agentory/workflows/mine.json"] };
    const shown = roundPrompt({ ...given, merges, dropped, changed }).shown;
    expect(shown).toContain(`whose resolution changed \`src/a.ts\`\n\n${droppedLines(dropped).join("\n")}\nThe branch changed these files of the workflow \`mine\``);
    expect(roundPrompt({ ...given, merges, dropped: [dropping(B, "Merge", [])] }).shown).toBe(roundPrompt({ ...given, merges }).shown);
    expect(roundPrompt({ ...given, merges, dropped: [] }).shown).toBe(roundPrompt({ ...given, merges }).shown);
  });
});
