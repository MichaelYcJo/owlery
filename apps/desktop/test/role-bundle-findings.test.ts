// layer: logic
// What the role bundle tells a party of a finding met outside the work item:
// rule 25 of the contract, which each role's rules file holds, the sentence
// of a pane's session, and the inspector's reading of the step such a finding
// is kept as. The rule's block is read here with the daemon's own reader
// (`src/daemon/chain/met-findings.ts`), so the text and the reader hold one
// form.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { metFindingsOf } from "../src/daemon/chain/met-findings";
import { COSTS } from "../src/daemon/record-blocks";
import { FILES_OUTSIDE_OPENS, KEPT_OUTSIDE_OPENS } from "../src/shared/finding-step";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);
const read = (path: string): string => readFileSync(join(BUNDLE, path), "utf8");

describe("what the bundle says of a finding met outside the work", () => {
  it("tells every role in rule 25 of the contract how to hand over what it met outside the work, with a block the daemon's reader takes whole, the words of its cost as the reader knows them, and where each party writes it (#2015 S11)", () => {
    const text = read("skills/agent-contract/SKILL.md");
    const rule = text.slice(text.indexOf("\n## 25 Hand over what you met outside the work\n"));
    // The rule's one block stands as the rule asks for it, and is the finding it says it is.
    expect(metFindingsOf(rule, "proofer").steps).toEqual([
      {
        does: "File an issue for a finding outside this work: Archiving a work item loses the last lines its pane printed.",
        how: "Archive a work item while its pane still writes. Where: `src/archive.ts:12-20`, `src/pane.ts`. Shown: read.",
        grounds: "Owlery sorted it to an issue on the word of the proofer on what it costs a person: `loses`.",
      },
    ]);
    expect([...rule.matchAll(/^- `([a-z]+)`: /gmu)].map(([, word]) => word)).toEqual([...COSTS]);
    const flat = rule.replace(/\s+/gu, " ");
    for (const said of [
      "a defect, a limit or a proposal that you meet in code or a record the work item neither changes nor owes",
      "That a finding is minor, an idea or rare is no cost",
      "A proofer writes it before the heading of the round record and an inspector before the heading of its run's section, and neither inside.",
      "A defect of the work's own is never one: the crafter mends or reports it, the proofer writes it as a finding of the round, the inspector gives it as a reason or a record note, and the framer frames it.",
      "Nor is a finding that a step of `decisions.md` already holds. Where you met nothing, write no block: nothing counts them.",
    ]) expect(flat, said).toContain(said);
  });

  it("has a pane's session tell the person each step the chain command wrote from an answer, a finding's among them, by `left`, and each a refusal named that no later call prints (#2022 S16)", () => {
    const pane = read("skills/inspection/SKILL.md");
    const section = pane.slice(pane.indexOf("\n## A role is a subagent of the bundle\n"), pane.indexOf("\n## The fix pass\n")).replace(/\s+/gu, " ");
    for (const said of [
      "**Tell the person each step an answer leaves them.** `route`, `round`, `fix-pass`, `comments` and `inspect` commit, with the record, a step of the work item's `decisions.md` for each `leaves:` block of the answer, an act that is the person's to take, and for each `met:` block, a finding the role met outside the work. What each step asks stands under `left` in what the call prints. Tell the person each of them,",
      "A refused call names in its sentence each step of the answer that no commit holds. Keep the file, mend what the sentence says, and run the same call again, which records them. Tell the person each step a refusal named that no later call prints under `left`.",
    ]) expect(section, said).toContain(said);
  });

  it("has the inspector give no reason over a path that a finding's step names and a commit of the branch held, by the words the daemon opens such a step with (#2015 S22)", () => {
    const flat = read("agents/inspector.md").replace(/\s+/gu, " ");
    expect(flat).toContain(`No such step gives no reason. A step whose \`does:\` opens with \`${FILES_OUTSIDE_OPENS.trim()}\` or \`${KEPT_OUTSIDE_OPENS.trim()}\` says what a stage read at an earlier commit: a path or a command of it that a commit the branch holds held gives no reason, though the audited commit no longer holds it.`);
  });
});
