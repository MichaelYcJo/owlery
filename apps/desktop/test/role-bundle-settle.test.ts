// layer: logic
// What the role bundle tells the settler, the role a release's settle runs
// as for a repository and no work item (#1633, H1): its definition, read in
// the tree for the kinds by which it closes a closing memo's open row and
// keeps one open (A4), for the two kinds of file it writes and for the acts
// it leaves to Owlery and the person, and the stage its launch reads from the
// bundle's own file. The rest of the bundle's text stands in
// `role-bundle-texts.test.ts`, and the loader's refusal of the stage's file
// in `workflow.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { roleDocuments, toolsOf } from "../src/daemon/adapters/claude-roles";
import { grantOf } from "../src/daemon/role-grants";
import { SETTLE_STAGE_FILE, holdsStage, loadWorkflow, stageFor } from "../src/daemon/workflow";
import { SETTLER } from "../src/shared/protocol-roles";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);

/** A file of the bundle with each run of white space read as one space. */
const flat = (path: string): string => readFileSync(join(BUNDLE, path), "utf8").replace(/\s+/gu, " ");

describe("the settler's definition", () => {
  const settler = flat("agents/settler.md");

  it("closes an open row of a closing memo, with what closed it, where it names a unit the tree no longer holds, where another record or a later run answered it, or where it names a run or a reading no record holds and nothing on record depends on its answer; leaves open a row whose answer something on record needs, saying what would close it; and opens no issue (A4)", () => {
    for (const kind of [
      "with a `closure:` line that says what closed it, where one of these holds:",
      "- the row names a unit, a file, a case or a command the tree no longer holds, which a search of the tree shows, quoted in the `closure:` line;",
      "- another record of the repository, or a later run that a record names, answered what the row asks, and the `closure:` line names that record;",
      "- the row names a run or a reading that no record holds, and nothing on record depends on its answer: no rule of the policy root, no open row of another memo, no follow-up and no case stands on what the run would show.",
      "Leave open a row whose answer something on record needs, and say in your answer what would close it and who can. That row keeps its directory, and Owlery says so in the release's row. You open no issue for it.",
    ])
      expect(settler, kind).toContain(kind);
  });

  it("writes the released rule changes in the order the work merged, leaving a section that states the latest decision the code bears out, writing one that does not, and writing what the code does where the code moved past the decision; rewrites a memo that does not read in the closing memo's form, that such a memo read `old form` or `no block` it leaves unread stops the settle and one read `unread` stops nothing (A6); and writes nothing but the policy root and the memos, commits nothing, asks nobody and runs nothing that leaves the machine (Scope item 1)", () => {
    for (const rule of [
      "You write two kinds of file and no other: the documents of the policy root your prompt names, and the closing memo, `gaps.md`, at the top of each of the release's directories your prompt lists.",
      "You commit nothing, push nothing, open no pull request and no issue, ask nobody, and run no command that leaves the machine.",
      "Leave a section that already states the latest decision the code bears out",
      "Write a section that does not, placing each operation's `to` as that form places it, in the order the work merged",
      "Where the code moved past the decision an operation states, as where a later work item changed what the rule names without an operation of its own, write what the code does and say so in your answer.",
      "A memo your prompt names as `old form`, `no block` or `unread` you rewrite in the form",
      "A memo your prompt names as `old form` or `no block` that you leave in no form Owlery's reader reads as rows or as `none` stops the settle: Owlery reads each such memo again after your session, and pushes nothing where one still does not read.",
      "A memo your prompt names as `unread` that still does not read stops nothing: its directory stays, and the settle's pull request, where one opens, names it with the reader's reasons.",
      "Where the policy root does not stand, write no rule change, and say in your answer that the repository holds no policy root.",
      "Where the settle needs a change elsewhere, such as a case that pins a sentence of an old rule, do not make it: name the path and the change in your answer",
      "Your answer is prose, which Owlery puts in the pull request's body as you wrote it, and no code reads a field of it.",
    ])
      expect(settler, rule).toContain(rule);
    // Each word the settle's reader of a memo says, as the prompt hands it (H2).
    for (const reading of ["`rows`", "`none`", "`old form`", "`no block`", "`unread`"]) expect(settler, reading).toContain(reading);
  });

  it("reads a released design's table of `Rule` and `Document` as rules, a rule change in words the form does not have as an operation, a sentence that no rule changes as nothing to write, and operations in a code fence as operations with none, and the form it carries says that it does (F5 and F7 of #735 and #1994)", () => {
    for (const rule of [
      "Read operations that stand in a code fence as you read operations with none.",
      "A section that holds no operation and holds a table of `Rule` and `Document` is the form the AgenticSeal plugin writes: take each row as a rule, the document and the heading the row names as the place, and the row's sentence as the decision. Write it there where the section does not state it and the code bears it out.",
      "A section that holds no operation, with such a table or with none, may also state a rule change in words the form does not have, such as an operation whose line or fields are misspelt. Read from it the document, the heading, the text it takes out and the text it puts in, write that as you write an operation, and name the design and the line in your answer.",
      "A sentence that no rule changes gives you nothing to write.",
    ])
      expect(settler, rule).toContain(rule);
    const form = flat("docs/forms/the-rule-changes.md");
    expect(form).toContain("**A section that holds no operation is not refused for holding none.** Another tool writes one: the AgenticSeal plugin writes a table of `Rule` and `Document`, or one sentence that no rule changes. The pull request check names the section as one it did not read. The proofer reads it at review and the settler after the release, each as its definition states.");
    // What the check still refuses there, and where a heading in the section is refused (F3 and F4).
    expect(form).toContain("A line that opens an HTML comment and a fence that never closes are refused in any section, since either hides lines from the reader.");
    expect(form).toContain("Such a heading below level 2 inside the section is a line of the section, refused where the section holds a line of the form, as any line outside an item is.");
    expect(form).toContain("**Operations written in a code fence are read as the same operations without it**, by the check and by the settler,");
  });
});

describe("the settler's stage", () => {
  it("is the bundle's own, read from its file beside the workflow and held by no skeleton: the settler's definition, the rule changes' form and the implement skill after the two documents of every role, on opus, with the grant's tools, the two that write a file among them, whose file tools write in the worktree and whose commands write in a scratch folder alone (H1)", () => {
    const workflow = loadWorkflow(BUNDLE);
    const stage = stageFor(workflow, SETTLER);
    expect(SETTLE_STAGE_FILE).toBe("stages/settle.json");
    expect(stage).toEqual({ pair: SETTLER, agent: "agents/settler.md", agentName: "settler", documents: ["docs/forms/the-rule-changes.md", "skills/implement/SKILL.md"], provider: "claude", model: "opus" });
    expect(workflow.settle).toBe(stage);
    expect(holdsStage(workflow, SETTLER)).toBe(false);
    expect(roleDocuments(stage)).toEqual(["skills/core/SKILL.md", "skills/agent-contract/SKILL.md", "docs/forms/the-rule-changes.md", "skills/implement/SKILL.md"]);
    expect(grantOf(SETTLER)).toEqual({ writes: "worktree", runs: true, commands: "scratch" });
    expect(toolsOf(SETTLER)).toEqual(["Read", "Glob", "Grep", "Bash", "Edit", "Write"]);
    expect(flat("agents/settler.md")).toContain("--- name: settler description: |");
  });
});
