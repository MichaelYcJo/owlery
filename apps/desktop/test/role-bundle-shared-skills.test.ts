// layer: logic
// What the role bundle's four shared texts say, and which contract rules the
// bundle and the daemon cite: the core, the agent contract, the verification
// skill and the writing-style skill, the bundle's `README.md` where it holds
// what no rules file carries, and the plan template's citation of rule 19.
// Each case reads the files in the tree. The rest of the bundle's text stands
// in `role-bundle-texts.test.ts` and in the files that file's header names.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);
const SOURCES = ownPath("apps/desktop/src", __filename);

const SHARED = ["skills/core/SKILL.md", "skills/agent-contract/SKILL.md", "skills/verify/SKILL.md", "skills/writing-style/SKILL.md"];

/** Every file under `folder` that `wanted` accepts, by its path from `base`, sorted. */
function filesUnder(folder: string, base: string, wanted: (path: string) => boolean): string[] {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const name of readdirSync(at)) {
      const path = join(at, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (wanted(path)) found.push(relative(base, path).split("\\").join("/"));
    }
  };
  walk(folder);
  return found.sort();
}

/** The rule numbers `text` cites as `contract rule <N>`, `contract rules <N> and <M>` or a longer list, each once. */
function citedRules(text: string): number[] {
  const numbers = new Set<number>();
  for (const [, list] of text.replace(/\s+/gu, " ").matchAll(/contract rules? ((?:\d+(?:, and |, | and )?)+)/giu)) for (const [number] of list!.matchAll(/\d+/gu)) numbers.add(Number(number));
  return [...numbers].sort((a, b) => a - b);
}

/** Each citation of `files`, given by path and text, that names a number `held` lacks, as `path: rule N`. */
function refusedCitations(files: Readonly<Record<string, string>>, held: readonly number[]): string[] {
  return Object.entries(files).flatMap(([path, text]) => citedRules(text).filter((number) => !held.includes(number)).map((number) => `${path}: rule ${String(number)}`));
}

describe("the role bundle's shared texts", () => {
  const read = (path: string): string => readFileSync(join(BUNDLE, path), "utf8");
  const flat = (path: string): string => read(path).replace(/\s+/gu, " ");
  /** The text of `file` from its heading `heading` up to the next heading of the same level or a higher one. */
  const section = (file: string, heading: string): string => {
    const text = read(file);
    const start = text.indexOf(`\n${heading}\n`);
    expect(start, `${file} holds the heading ${heading}`).toBeGreaterThanOrEqual(0);
    const level = heading.match(/^#+/u)![0].length;
    const rest = text.slice(start + 1 + heading.length);
    const end = rest.search(new RegExp(`\\n#{1,${String(level)}} `, "u"));
    return (end < 0 ? rest : rest.slice(0, end)).replace(/\s+/gu, " ");
  };

  /** The paragraph of `file` that opens with the bold lead `lead`, up to the next bold lead. */
  const paragraph = (file: string, lead: string): string => {
    const text = flat(file);
    const start = text.indexOf(lead);
    expect(start, `${file} holds the paragraph ${lead}`).toBeGreaterThanOrEqual(0);
    const rest = text.slice(start + lead.length);
    const end = rest.indexOf("**");
    return end < 0 ? rest : rest.slice(0, end);
  };

  it("names each part of rule 19 in the contract: the search by each name and word of a fact and the reading of the records for what it misses, no count and no universal a later change can make false, and no value of a state outside the work item's branch, with the plan template's two citations of it inside those parts", () => {
    const rule = section("skills/agent-contract/SKILL.md", "## 19 A change rewrites the text it amends in place, and writes nothing that goes stale");
    for (const said of [
      "The search runs on each name and word the fact carries, an identifier, a path, a value, a heading or a row's number as `G9`, not on the amended wording; rule 12 calls that a sample.",
      "reading each sentence of the records that state the present for the fact finds those.",
      "What a change writes states no count and no universal about the tree that a later change can make false without editing the sentence.",
      "A count stands only in the sentence that opens the list it counts, the one its members follow.",
      "Nor does what a change writes state the value of a state outside the work item's branch that a later act can make false with no commit on that branch.",
      "A branch's name or tip, the branch a pull request merges into, a tag, the version a release carries, what another work item has branched, framed, merged or been ordered to do",
      "A line of the bundle's forms that a check reads by value keeps the value its form gives it: the `Branch` row of `routing.md`, and the `target:` line of a round record and of `inspection.md`.",
      "The rule reaches every text a change writes: a record, a document, a comment, a docstring, and a paste-ready fix written for another party to apply.",
    ])
      expect(rule, said).toContain(said);
    // The plan template cites rule 19 for what another item has branched, framed or merged, and for a version number: both are the third part's.
    const template = flat("templates/records/sdd-plan.md");
    expect(template).toContain("What another item has branched, framed or merged is stated with the date it was read at, as contract rule 19 states");
    expect(template).toContain("with a version number stated only of a named moment, as contract rule 19 states");
    for (const said of ["what another work item has branched, framed, merged", "the version a release carries", "A count, a universal or a value stated of a named commit, a published release, a dated measurement"]) expect(rule, said).toContain(said);
  });

  it("holds nothing in the rules file that no stage acts on: the core ends its table of invariants with its last row and then opens its next heading, the contract holds no sentence on numbering its rules, and the bundle's README holds them", () => {
    const core = read("skills/core/SKILL.md");
    const lastRow = core.lastIndexOf("| No pull request without a cleared inspection |");
    const next = core.indexOf("\n## The rule a mechanism is kept against", lastRow);
    expect(lastRow).toBeGreaterThan(0);
    expect(next).toBeGreaterThan(lastRow);
    // Between the last row and the next heading stand the row's own line and blank lines, and no paragraph.
    expect(core.slice(core.indexOf("\n", lastRow), next).trim()).toBe("");
    expect(core).not.toContain("The check refuses only a ready pull request");
    const contract = flat("skills/agent-contract/SKILL.md");
    for (const gone of ["never reused and never re-ordered", "the retired numbers are", "takes the number after the highest one used"]) expect(contract, gone).not.toContain(gone);
    const readme = flat("README.md");
    expect(readme).toContain("A rule number of `skills/agent-contract/SKILL.md` is never reused and never re-ordered");
    expect(readme).toContain("the retired numbers are 8, 16 and 20");
    expect(readme).toContain("A new rule takes the number after the highest one used, retired or not.");
  });

  it("names the process AICD in the core and the contract, and no description of the four holds a clause that tells when not to open the skill, or, for the core and the contract, when to open it", () => {
    for (const file of ["skills/core/SKILL.md", "skills/agent-contract/SKILL.md"]) {
      const text = flat(file);
      for (const gone of ["AgenticSeal process", "AgenticSeal exists for", "AgenticSeal agent works under", "AgenticSeal party"]) expect(text, `${file}: ${gone}`).not.toContain(gone);
    }
    const core = flat("skills/core/SKILL.md");
    expect(core).toContain("This file governs work run through the AICD process");
    expect(core).toContain("## The first value: efficient development through the AICD process");
    expect(core).toContain("**AICD exists for efficient development through a process of agents,");
    for (const file of SHARED) {
      const description = /^description: \|\n((?:  .*\n)+)/mu.exec(read(file))?.[1] ?? "";
      expect(description, `${file} holds a description`).not.toBe("");
      expect(description, `${file}: NOT for`).not.toContain("NOT for");
      if (file.includes("core") || file.includes("agent-contract")) expect(description, `${file}: Use when`).not.toContain("Use when");
    }
  });

  it("says in the core that a form gives more than one spelling only across a rename, in place of the rule that gave a form one spelling (S5 of #1522)", () => {
    expect(flat("skills/core/SKILL.md")).toContain(
      "A script holds a gate only on a fact it reads exactly: an exit code, a parser's result, or a line of the plugin's own forms in a spelling its form gives. A form gives more than one spelling only across a rename, one for each name its records were written under. A script names as not read a line or a file that looks like one of its form's and is not one, and decides nothing on it. No script reads a label in a spelling no form gives: what such a line meant is the judgment of the agent that reads the text. A reading that is noisy or guessed from words is reported, never used to block.",
    );
  });

  it("reads each heading of the four texts as words, with no dash or arrow, and the writing-style skill names the three headings it respelt as they now read", () => {
    for (const file of SHARED) {
      const headings = read(file).split("\n").filter((line) => /^#{1,6} /u.test(line));
      expect(headings.filter((line) => /[—→]/u.test(line)), file).toEqual([]);
    }
    const style = read("skills/writing-style/SKILL.md");
    for (const heading of ["# writing-style, 글의 문체와 구성", "## 먼저 무엇을 쓰는 글인지 정한다", "## 구성 규칙", "### 바뀌기 전과 후를 표로 보인다"]) expect(style.split("\n"), heading).toContain(heading);
    expect(flat("skills/agent-contract/SKILL.md")).toContain("# agent-contract: what every agent this plugin spawns is bound by");
    // No text of the bundle cites a heading the file lost.
    for (const lost of ["먼저 — 무엇을 쓰는 글인가", "구성 규칙 — 문장보다 이쪽이 더 크게 작용한다", "이전 → 이후를 표로 보인다"]) {
      for (const file of filesUnder(BUNDLE, BUNDLE, (path) => path.endsWith(".md"))) expect(read(file), `${file}: ${lost}`).not.toContain(lost);
    }
  });

  it("states the labels rule of the verification skill once: the section keeps its heading, holds no bold lead and no paragraph on a bare inspection, and cites the writing-style rule on whose a thing is, which stands as a heading of that file; the inspector's definition cites the section", () => {
    const heading = "## The hand-back's labels carry the claims, and the one inspection is the inspector's";
    const labels = section("skills/verify/SKILL.md", heading);
    expect(labels).not.toContain("**The hand-back's labels carry the claims");
    expect(labels).not.toContain("A bare");
    expect(labels).toContain("Neither holds an inspection's verdict block: the inspector's `inspection.md` is the one record that holds one.");
    expect(labels).toContain("by the rule `skills/writing-style/SKILL.md` *여럿이 가질 수 있는 것은 누구 것인지 밝힌다* states.");
    expect(read("skills/writing-style/SKILL.md").split("\n")).toContain("### 여럿이 가질 수 있는 것은 누구 것인지 밝힌다");
    expect(flat("agents/inspector.md")).toContain("`skills/verify/SKILL.md` *The hand-back's labels carry the claims, and the one inspection is the inspector's*");
  });

  it("opens the verification skill with the section each party opens at the step that cites it, claims no whole carry, and holds no sentence that the orchestrator reads it too", () => {
    const verify = flat("skills/verify/SKILL.md");
    expect(verify).toContain("Each party opens the section its own text cites, at the step that cites it. The broad gate is Owlery's to run,");
    expect(verify).not.toContain("carries this file whole");
    expect(verify).not.toContain("The orchestrator reads it too");
    expect(verify).toContain("Each instruction below that names no actor binds the party making the claim.");
  });

  it("opens the contract with what a spawn prompt carries, names in rule 6 a file that outlives the spawn and the agent's own definition, and reads rules 1, 3, 4, 5, 7, 10 and 15 with no dash for a clause", () => {
    const contract = flat("skills/agent-contract/SKILL.md");
    expect(contract).toContain("Your spawn prompt carries what is specific to your spawn and never has to carry these;");
    const text = read("skills/agent-contract/SKILL.md");
    const rule = (number: number): string => {
      const start = text.search(new RegExp(`^## ${String(number)} `, "mu"));
      expect(start, `the contract holds rule ${String(number)}`).toBeGreaterThanOrEqual(0);
      const end = text.slice(start + 3).search(/^## /mu);
      return text.slice(start, end < 0 ? undefined : start + 3 + end).replace(/\s+/gu, " ");
    };
    expect(rule(6)).toContain("A durable record, such as a file that outlives your spawn, a cell inside one or a mark on the tree, is yours only where your own definition names it");
    for (const number of [1, 3, 4, 5, 7, 10, 15]) expect(rule(number), `rule ${String(number)}`).not.toMatch(/ — /u);
  });

  it("names in rule 15 the break of a unit the change adds as the way its case is shown failing, since against the old code that case fails at its import, and cites the verify skill's section for the break (#1179, the correction row of its plan)", () => {
    expect(section("skills/agent-contract/SKILL.md", "## 15 A new case is not planted until it has been seen red")).toContain("A case of a unit the change adds fails against the old code at its import, whatever the unit does, so it is shown failing against a break of that unit instead, as `skills/verify/SKILL.md` *A unit: a break by hand* states.");
  });

  it("cites contract rule 19 in the fix pass's reading of a paste-ready fix for a count, a universal and a state outside the branch, and states none of rule 19's definitions again", () => {
    const reading = section("skills/implement/fix-pass.md", "## A paste-ready fix is read before it is applied");
    expect(reading).toContain("A paste-ready fix that writes what contract rule 19 says a change writes none of, a count, a universal or the value of a state outside the work item's branch, fails that reading too");
    // The definitions stand in the contract alone: the fix pass names none of the examples a count or a universal is defined by.
    for (const restated of ["such as a number of files", "a claim that every one, none or only one", "can make false without editing the sentence"]) expect(reading, restated).not.toContain(restated);
    // Rule 19 is a rule the contract holds.
    expect(read("skills/agent-contract/SKILL.md")).toMatch(/^## 19 /mu);
  });

  it("cites no rule number the contract does not hold, in any text of the bundle or any file of the daemon's sources, and names the file and the number where one does", () => {
    const held = [...read("skills/agent-contract/SKILL.md").matchAll(/^## (\d+) /gmu)].map(([, number]) => Number(number));
    // The numbers the contract holds now, and the three it retired.
    expect(held).toEqual([1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 21, 22, 23, 24, 25]);
    const bundle = Object.fromEntries(filesUnder(BUNDLE, BUNDLE, () => true).map((file) => [`apps/desktop/role-bundle/${file}`, read(file)] as const));
    const sources = Object.fromEntries(filesUnder(SOURCES, SOURCES, (path) => /\.tsx?$/u.test(path)).map((file) => [`apps/desktop/src/${file}`, readFileSync(join(SOURCES, file), "utf8")] as const));
    // The citations exist to be read: the bundle and the sources hold some.
    expect(citedRules(Object.values(bundle).join("\n"))).toEqual(expect.arrayContaining([2, 11, 15, 19]));
    expect(refusedCitations({ ...bundle, ...sources }, held)).toEqual([]);
    // The reading itself: a retired number, a number past the highest and a list of numbers where one is retired are each refused by file and number, and a held one passes.
    expect(refusedCitations({ "a.md": "A prompt cites contract rule 8.", "b.md": "As contract rules 12 and 20 state.", "c.md": "As contract rule 19 and contract rule 26\nstate.", "d.md": "Held: contract rule 2, and contract rules 12, 15 and 19." }, held)).toEqual(["a.md: rule 8", "b.md: rule 20", "c.md: rule 26"]);
  });

  it("bars a role in rule 17 from loading the machine, and says what it does in place of that, with no command that only this repository has (S22 of #620)", () => {
    const rule = section("skills/agent-contract/SKILL.md", "## 17 Name your scratch for the work item, keep it, stop only what you started");
    expect(rule).toContain("Start nothing to load the machine, neither a loop that only burns CPU nor copies of a test run together for their load: other runs share it, and they fail, slow or wait. To learn whether something fails under load, slow the one program you test, as with a delay in it or in what it waits for, or run it as it is and record the load the machine already had. What neither shows, name in your hand-back and leave.");
    // A role reads the contract in every repository: `docs/testing.md` alone names the setting and the launcher.
    for (const own of ["OWLERY_TEST_", "test-in-electron", "docs/testing"]) expect(rule, own).not.toContain(own);
  });

  it("states in rule 22 the three ways to older code that write nothing another worktree reads and the bar on the stash, the worktree add and a branch or tag, and sends rule 15, the verify skill and the crafter's run at the base to it without stating them again", () => {
    const rule = section("skills/agent-contract/SKILL.md", "## 22 Run older code without writing what the repository's other worktrees read");
    // The ways: an Edit that puts the old text back, in the worktree after a commit; an index file of the scratch folder; or a copy in the scratch folder.
    for (const said of ["`Edit`", "`git show <commit>:<path>`", '`git -C "<worktree>" diff --quiet -- "<file>"`', "`git clone --shared`", "your scratch folder"]) expect(rule, said).toContain(said);
    // The second way: an index file of the scratch folder, a restore to the commit and back, and the status clean at both ends.
    for (const said of ['`GIT_INDEX_FILE="<scratch>/<file>" git -C "<worktree>" read-tree HEAD`', '`git -C "<worktree>" status --porcelain=v1 --untracked-files=all` prints nothing', "--source=<commit> --staged --worktree", "--source=HEAD", "the worktree's own index keeps the head's tree throughout", "the installed dependencies among them, stay where the run reads them", "The run follows, without the variable.", "never export it", "Write the variable before each of the `read-tree`, the restore and the way back", "an assignment that is not exported leaves the restore on the worktree's own index"]) expect(rule, said).toContain(said);
    // The clone's limit, and the run across a change of what the repository installs.
    for (const said of ["A clone holds no file git ignores, so it serves a reading, or a run that needs none of those files.", "such as its lockfile", "label the run `unverified`, as rule 4 does"]) expect(rule, said).toContain(said);
    // The git a run calls answers from HEAD and the worktree's own index, so such a run takes the clone, and a run that also needs an installed dependency is `unverified`.
    for (const said of ["The git the run calls still answers from HEAD and from the worktree's own index, so a run whose code reads git's listing of the tracked files, a status or a diff takes the third way.", "Where that run also needs a file git ignores, such as an installed dependency, the clone serves it neither, and the run's result is labelled `unverified`, as rule 4 does."]) expect(rule.replace(/\s+/gu, " "), said).toContain(said);
    // The bar, with its reason.
    for (const said of ["Every `git stash` command is barred", "takes the entry another worktree made", "A `git worktree add` is barred", "a branch or a tag made for the run", "not the whole of it"]) expect(rule, said).toContain(said);
    // The three texts that ask for older code cite the rule and hold none of its ways.
    for (const [file, heading] of [["skills/agent-contract/SKILL.md", "## 15 A new case is not planted until it has been seen red"], ["skills/verify/SKILL.md", "### 2. Able to fail"], ["agents/crafter.md", "**The broad gate is not yours, and its label is.**"]] as const) {
      const citing = heading.startsWith("**") ? paragraph(file, heading) : section(file, heading);
      expect(citing, file).toMatch(/rule 22/u);
      for (const stated of ["git clone", "git stash", "git worktree add", "git show", "git restore", "GIT_INDEX_FILE"]) expect(citing, `${file} states ${stated}`).not.toContain(stated);
    }
  });
});
