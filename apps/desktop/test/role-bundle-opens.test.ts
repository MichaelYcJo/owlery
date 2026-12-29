// layer: logic
// What the role bundle has a role read and how: the parts each step of the
// crafter's definition opens, the contract's rule on where a shell command
// reads, its rule on a search's paths and a file's part, the framer's citation
// of that rule, the bundle's bar on polling a run, and the seams a builder
// breaks with where the run of a break stops. Each case reads the files in the
// tree. The wait on a long run, which runs the commands the bundle states,
// stands in `role-bundle-wait.test.ts`, and what a round reads of a seam's
// break in `role-bundle-review.test.ts`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { roleDocuments } from "../src/daemon/adapters/claude-roles";
import { loadWorkflow, stageFor } from "../src/daemon/workflow";
import { ROLE_STAGES } from "../src/shared/protocol-roles";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);

const CONTRACT = "skills/agent-contract/SKILL.md";

/** Every file under `folder`, by its path from the folder, sorted. */
function filesOf(folder: string): string[] {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const name of readdirSync(at)) {
      const path = join(at, name);
      if (statSync(path).isDirectory()) walk(path);
      else found.push(relative(folder, path));
    }
  };
  walk(folder);
  return found.sort();
}

describe("what the role bundle has a role read", () => {
  const read = (path: string): string => readFileSync(join(BUNDLE, path), "utf8");
  const flat = (path: string): string => read(path).replace(/\s+/gu, " ");
  /** The contract's rule of `number`, from its heading to the next rule's, with runs of white space collapsed. */
  const rule = (number: number): string => {
    const text = read(CONTRACT);
    const start = text.search(new RegExp(`^## ${String(number)} `, "mu"));
    expect(start, `the contract holds rule ${String(number)}`).toBeGreaterThanOrEqual(0);
    const end = text.slice(start + 3).search(/^## /mu);
    return text.slice(start, end < 0 ? undefined : start + 3 + end).replace(/\s+/gu, " ");
  };

  it("has each step of the crafter's definition name the parts of the implement and verify skills it opens, each part standing in its file, and no step open or follow the implement skill whole (S3 of #1791)", () => {
    const definition = read("agents/crafter.md");
    const order = definition.slice(definition.indexOf("\n## Order of work\n"), definition.indexOf("\n## Never\n"));
    /** The parts of the implement and verify skills each numbered step cites, as `<skill>: <part>`, by the step's number. */
    const opened = new Map<number, string[]>();
    for (const step of order.split(/^(?=\d+\. )/mu).slice(1)) {
      const cited = [...step.replace(/\s+/gu, " ").matchAll(/`skills\/(implement|verify)\/SKILL\.md` \*([^*]+)\*/gu)];
      opened.set(Number.parseInt(step, 10), cited.map(([, skill, part]) => `${skill!}: ${part!}`));
    }
    const layout = "implement: Document layout — two roots, three lifetimes";
    const testFirst = "implement: 2. Implement test-first, and let each rule name its test";
    const commitRead = "implement: A record names a commit only after `git` read it, and a pull request or a workflow's run only as the prompt gives it";
    const expected: [number, string[]][] = [
      [1, ["implement: 1. Read the documents that outrank the code first", testFirst, layout, "implement: 4. The closing memo — only what the diff cannot show"]],
      [2, ["implement: A row's `Who can answer` cell takes one of three values"]],
      [5, ["verify: Scope: cheap and often, broad and once", "verify: A unit: a break by hand", "verify: An absence claim is only as good as the search behind it", "verify: The narrow command still has to be able to fail", layout, testFirst]],
      [6, ["verify: A unit: a break by hand", "implement: Break each seam the change touches, and keep a case that fails on the break"]],
      [8, ["implement: `trail/phases/phase-N.md` holds one section, `## What this phase found`: what a reader in another context acts on that `plan.md`'s cells do not hold", commitRead]],
      [9, [commitRead]],
    ];
    for (const [step, parts] of expected) expect(opened.get(step), `step ${String(step)}`).toEqual(expect.arrayContaining(parts));
    // Each part a step cites stands in its file, as a heading or as the bold opening of a paragraph.
    for (const [step, parts] of opened)
      for (const cited of parts) {
        const [skill, ...rest] = cited.split(": ");
        const part = rest.join(": ");
        const text = flat(`skills/${skill!}/SKILL.md`);
        expect(text.includes(`# ${part} `) || text.includes(`**${part}`), `step ${String(step)}: ${cited}`).toBe(true);
      }
    // The paragraph and the table row step 1 and step 5 name by their opening words stand too.
    const collapsed = order.replace(/\s+/gu, " ");
    expect(collapsed).toContain('that opens "A `specs/` the project kept before the plugin"');
    expect(flat("skills/implement/SKILL.md")).toContain("A `specs/` the project kept before the plugin is neither root");
    expect(collapsed).toContain("whose first cell reads `docs/`");
    expect(read("skills/implement/SKILL.md")).toMatch(/^\| `docs\/` \|/mu);
    expect(collapsed).not.toContain("`skills/implement/SKILL.md` and follow it");
  });

  it("keeps a shell command's reads inside the worktree, a clone and the scratch directory, names `Read` for every other file and bars opening a saved result, in contract rule 23 (S7 of #1791)", () => {
    const held = rule(23);
    for (const said of [
      "## 23 Keep shell reads inside your three directories, and open no saved result",
      "**A shell command reads no file outside the worktree you work in, a clone you made and your scratch directory** (rule 17)",
      "**A file outside the three is opened with the `Read` tool**",
      "No shell `grep`, `find` or `rg` names its path.",
      "**A command whose output may pass what Claude Code shows inline is narrowed, or writes its output to a file of your scratch directory**",
      "`cmd >\"<scratch>/out.txt\" 2>&1; echo $?`",
      "**No tool opens a file Claude Code saved a result to**",
    ])
      expect(held, said).toContain(said);
  });

  it("has a search over more than one file print its paths first and a file opened at the part its step names, in contract rule 24, which every role's rules file carries with the contract (S6 of #1791)", () => {
    const held = rule(24);
    for (const said of [
      "## 24 Print a search's paths before its lines, and open a file at its section",
      "**A search over more than one file prints its paths first**: `Grep` in the mode that lists files, `git grep -l '<words>'`, or `git grep -c '<words>'`",
      "A later call prints the matching lines of only the files the step reads next.",
      "**A file is opened at the part its step names.**",
      "A paragraph a step names by its bold opening, and a row of a table a step names by its first cell, is that paragraph or that row alone.",
      "never by a line range you guess.",
      "**A command whose whole output the step acts on stays whole.**",
    ])
      expect(held, said).toContain(said);
    const workflow = loadWorkflow(BUNDLE);
    for (const pair of ROLE_STAGES) expect(roleDocuments(stageFor(workflow, pair)), pair.role).toContain(CONTRACT);
  });

  it("has a part the rules already hold read there, and a file read whole where a step names no part of it or the part is not found, in contract rule 24 (S4 and S5 of #1791)", () => {
    expect(rule(24)).toContain("A part your rules already hold is read there. Where a step names a file and no part of it, or the part is not found, read the file whole.");
  });

  it("has the framer open a large file at the section its step names, by contract rule 24, in place of a range by line numbers (#1791, Scope item 3)", () => {
    const framing = flat("skills/implement/framing.md");
    expect(framing).toContain("A large file is opened at the section the step names, as contract rule 24 states, and `Read` pages it where the step names none. A `wc -l` goes out beside the other reads.");
    expect(framing).not.toContain("sed -n '<a>,<b>p'");
  });

  it("asks no party to poll a run: the word stands in the one sentence of the verify skill that forbids it (S11 of #1791)", () => {
    const held = filesOf(BUNDLE).flatMap((file) => [...flat(file).matchAll(/[^.]*\bpoll(?:s|ed|ing)?\b[^.]*\./giu)].map(([sentence]) => `${file}: ${sentence.trim()}`));
    expect(held).toEqual(["skills/verify/SKILL.md: No call polls a run or reads its output before it ends, since each such call pays the party's whole context again."]);
  });

  it("has a builder break each seam its change touches and keep a case that fails on the break, a move that touches one owing that break, and hold each break as a claim (S12 of #1791)", () => {
    for (const said of [
      "6. Commit, then break each unit that adds behaviour by hand,",
      "Break each seam your change touches the same way, as `skills/implement/SKILL.md` *Break each seam the change touches, and keep a case that fails on the break* states.",
      "A unit only renamed or moved adds nothing to break, and its move owes a break only where it touches a seam (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*).",
    ])
      expect(flat("agents/crafter.md"), said).toContain(said);
    const implement = flat("skills/implement/SKILL.md");
    for (const said of [
      "**Break each seam the change touches, and keep a case that fails on the break.** After its commit the party that builds lists the seams its diff touches,",
      "that opens \"A seam the change touches\".",
      "It breaks each one by hand, as `skills/verify/SKILL.md` *A unit: a break by hand* states, and runs the narrow tests of the modules on both sides of the seam against the break.",
      "Where no case fails on a break, it keeps the case or the assertion that held the seam, or writes a case that fails on the break.",
      "keeping the case is a departure from the frame, which goes where the rule of `agents/crafter.md` *The frame is judged before it is built to* sends one.",
      "Each break is a break's claim in the phase record, in the form *3. The SDD file set* below gives.",
      "names each seam the run broke: a case by its test file and the opening words of its title, a call by its `path#unit`.",
      "A fix pass writes no phase record, so it writes the seam, the command and the last line it printed in its close block's `answer:`.",
    ])
      expect(implement, said).toContain(said);
    const rows = read("skills/verify/SKILL.md").split("\n");
    const moved = rows.find((line) => line.startsWith("| Names or places only:")) ?? "";
    expect(moved).toContain("A move that touches a seam of the next row owes that seam's break. A case only re-pointed to the new name or path, with its assertions unchanged, touches no seam.");
    const seam = rows[rows.indexOf(moved) + 1] ?? "";
    for (const said of [
      "| A seam the change touches: a call that wires in a unit the change moves out of a module it splits, or a behaviour a case held that the change removes, moves or narrows |",
      "A call a split wires in is held by the cases of the modules on both sides of it, and a case that holds only the extracted unit does not hold the call.",
      "Where no case fails on the break, the seam is unheld: the case or the assertion that held it stays, or a case that fails on the break is written, whether or not a case at the base failed on the same break.",
      "No party breaks a seam at the base to decide whether a case is owed.",
    ])
      expect(seam, said).toContain(said);
  });

  it("has the run of one break stop at its first failing case and the run on the committed file carry no such option, lets breaks share a run where each has a case named beforehand, and counts a break there only by its own case (S11 and S12 of #1469)", () => {
    const verify = flat("skills/verify/SKILL.md");
    const part = verify.slice(verify.indexOf("#### A unit: a break by hand"), verify.indexOf("### 3. Bound to the tree"));
    for (const said of [
      // S11
      "**A run of one break stops at its first failing case.**",
      "the command of that run carries the runner's option that stops at the first failure, such as `--bail 1` under Vitest or `-x` under pytest, where the runner has one. The run on the committed file carries none.",
      // S12
      "Name beforehand the one case that has to fail for each break, and share the run only where none of those cases runs the code of another break. The shared run carries no option that stops it, and goes on to its end. Each break counts only where its own case failed. A break whose case did not fail, and one whose case cannot be told apart from another's, is run alone.",
    ])
      expect(part, said).toContain(said);
    expect(part).not.toContain("one break at a time");
    expect(flat("agents/crafter.md")).toContain("Which option stops that run at its first red case, and when breaks may share one run, is `skills/verify/SKILL.md` *A unit: a break by hand*'s.");
    expect(flat("skills/implement/SKILL.md")).toContain("Where several breaks shared one run, that sentence names each break with the case that failed for it.");
  });
});
