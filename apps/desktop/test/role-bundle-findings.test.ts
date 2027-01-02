// layer: logic
// What the role bundle tells a party of a finding the person gets sorted by
// what it costs. Of one met outside the work item: rule 25 of the contract,
// which each role's rules file holds, the sentence of a pane's session, and
// the inspector's reading of the step such a finding is kept as. Of a
// `should` that a round puts off: the orchestrator's rule of its cost. Each
// block the texts show is read here with the daemon's own reader
// (`src/daemon/chain/met-findings.ts`, `src/daemon/chain/put-off-costs.ts`),
// so the text and the reader hold one form.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { metFindingsOf } from "../src/daemon/chain/met-findings";
import { costed } from "../src/daemon/chain/put-off-costs";
import { followUpSettled, settlementOf } from "../src/daemon/chain/settlement";
import { COSTS } from "../src/daemon/record-blocks";
import { FILES_OUTSIDE_OPENS, KEPT_OUTSIDE_OPENS } from "../src/shared/finding-step";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);
const read = (path: string): string => readFileSync(join(BUNDLE, path), "utf8");

describe("what the bundle says of a finding met outside the work", () => {
  it("tells every role in rule 25 of the contract how to hand over what it met outside the work, with the form of a block the daemon's reader takes whole once it is filled in, the words of its cost as the reader knows them, and where each party writes it (#2015 S11)", () => {
    const text = read("skills/agent-contract/SKILL.md");
    const rule = text.slice(text.indexOf("\n## 25 Hand over what you met outside the work\n"));
    // The rule's one block stands as the rule asks for it, and with a value in place of each placeholder it is the finding it says it is.
    const values: Record<string, string> = { met: "Archiving a work item loses the last lines its pane printed.", costs: "loses", how: "Archive a work item while its pane still writes.", where: "`src/archive.ts:12-20`, `src/pane.ts`", shown: "read" };
    const filled = rule.replace(/^(met|costs|how|where|shown): <.*>$/gmu, (_line, key: string) => `${key}: ${values[key] ?? ""}`);
    expect(metFindingsOf(rule, "proofer").steps).toEqual([]);
    expect(metFindingsOf(filled, "proofer").steps).toEqual([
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
      "A refused call names in its sentence each step of the answer that no commit holds. Keep the file, mend what the sentence leaves to you, and run the same call again, which records them. Tell the person each step a refusal named that no later call prints under `left`.",
    ]) expect(section, said).toContain(said);
  });

  it("has the inspector give no reason over a path that a finding's step names and a commit of the branch held, by the words the daemon opens such a step with (#2015 S22)", () => {
    const flat = read("agents/inspector.md").replace(/\s+/gu, " ");
    expect(flat).toContain(`No such step gives no reason. A step whose \`does:\` opens with \`${FILES_OUTSIDE_OPENS.trim()}\` or \`${KEPT_OUTSIDE_OPENS.trim()}\` says what a stage read at an earlier commit: a path or a command of it that a commit the branch holds held gives no reason, though the audited commit no longer holds it.`);
  });
});

describe("what the orchestrator's definition says of a `should` a round puts off", () => {
  const definition = read("agents/orchestrator.md");
  const flat = definition.replace(/\s+/gu, " ");

  it("gives the block that says the cost of a finding Owlery put off itself, which the daemon's readers take beside a settlement and where the cost is asked alone (#2015 S20)", () => {
    const form = definition.slice(definition.indexOf("\nThe settlement is one block for each open finding"), definition.indexOf("\nThe fold is one block"));
    const [asked = "", cost = ""] = [...form.matchAll(/```aicd\n[\s\S]*?\n```/gu)].map(([block]) => block);
    expect(costed(cost, followUpSettled([4]))).toEqual([{ ...followUpSettled([4])[0], costs: "loses", costsWhy: expect.stringContaining("A person who exports the ledger") as string }]);
    expect(settlementOf(`${asked}\n${cost}`, [2], ["fix", "reject", "defer"], [4]).map(({ finding, costs }) => [finding, costs])).toEqual([[2, "loses"]]);
    for (const said of [
      "Where Owlery put off each open finding of a round itself, your prompt asks what each costs a person in place of the weighing or the settlement, and nothing else.",
      "Where your prompt names a `should` that Owlery settled or put off as `follow-up` itself, your answer holds one more block for it, which says what it costs. Where your prompt asks the cost alone, your answer holds these blocks and settles nothing:",
    ]) expect(flat, said).toContain(said);
  });

  it("gives the words of the cost as the reader knows them, whose cost it is, where a doubt goes, and what Owlery does with each word (#2015 S20)", () => {
    const [, words = ""] = /in one of the words that contract rule 25 gives a finding met outside the work, with the meaning it has there: ([^.]+)\./u.exec(flat) ?? [];
    expect([...words.matchAll(/`([a-z]+)`/gu)].map(([, word]) => word)).toEqual([...COSTS]);
    for (const said of [
      "**A finding put off is sorted by what it costs the person who meets it as it stands.**",
      "It says what happens to that person while nobody fixes the finding. It does not say how large the fix is, and that a finding is rare or minor is no cost. Where you cannot tell, the word is `unsettled`.",
      "In a block for a finding Owlery put off itself, the `grounds:` line says what happens to that person and where the code shows it.",
      "It leaves the person one step that files an issue for each `follow-up` finding, but for those you call a `convenience`, which a step of their own keeps in the work item's list.",
      "A finding whose block holds no `costs:` line, an empty one or another word is filed too, and your answer is not refused for it. Nor is it for a finding Owlery put off itself that two blocks name or whose block does not read. In a weighing the block also holds your word on the fix, so Owlery refuses the answer where such a block does not read, as where the cost runs on to a second line.",
      "leaves it to the person by what you say it costs, as the next rule gives it,",
    ]) expect(flat, said).toContain(said);
  });

  it("says what the word `exposes` keeps out of a public text, that the records keep it, and that the grounds of such a finding name neither what it exposes nor how (#2088 S32)", () => {
    for (const said of [
      "The word `exposes` also keeps the finding out of each text that Owlery writes and that may be public, such as the pull request's body, the list of a release's decisions and the ledger a person copies out.",
      "The work item's records keep the finding whole.",
      "Where you weigh or settle such a finding, your grounds name neither what it exposes nor how one reaches it. Nor does any other line you write for the record: your grounds for another finding, and the `decided:`, the `heavy:` and the `grounds:` of another judgment.",
      "Your `grounds:` line says why, and your `costs:` line what it costs a person, as the rule on a finding put off gives it.",
    ]) expect(flat, said).toContain(said);
  });
});
