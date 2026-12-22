// layer: logic
// What the role bundle has a role read and how: the parts each step of the
// crafter's definition opens, the contract's rule on where a shell command
// reads, its rule on a search's paths and a file's part, the framer's citation
// of that rule, and the bundle's bar on polling a run. Each case reads the
// files in the tree. The wait on a long run, which runs the commands the
// bundle states, stands in `role-bundle-wait.test.ts`.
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
});
