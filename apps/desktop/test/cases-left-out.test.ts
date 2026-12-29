// layer: logic
// What the frame, the round and the inspection do with a case that an issue's
// words cover and a frame does not handle (issue #1469): the framer's rule and
// its method, the table of the design's template, stage 1 and stage 2 of the
// review skill, and the inspector's read of an item. Each case reads the
// bundle's files in the tree, and none starts an agent.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);
const read = (path: string): string => readFileSync(join(BUNDLE, path), "utf8");
/** A text of the bundle with each run of white space as one space, so a sentence is found however its lines are wrapped. */
const flat = (path: string): string => read(path).replace(/\s+/gu, " ");
/** The paragraph of a text that opens with a bold lead, to the next bold opening. */
const paragraph = (path: string, lead: string): string => {
  const text = flat(path);
  const start = text.indexOf(`**${lead}**`);
  expect(start, `${path}: ${lead}`).toBeGreaterThanOrEqual(0);
  const end = text.indexOf(" **", start + lead.length + 4);
  return text.slice(start, end < 0 ? undefined : end);
};

const HANDLED = "A case the issue's words cover is handled, or listed as left out.";
const FOUND = "The cases the issue's words cover are read from the code.";
const AS_TODAY = 'A result said to stay "as today" is shown at the base.';
const OUT = "A case is out only by the issue's words or the person's answer.";
/** Which case the frame handles, a round raises and an inspection withholds on, in the one wording the three texts share. */
const KIND = "the harm the issue names comes, a *Done when* item or a decision of the issue is not met, or something that worked before the work stops working";
const cited = (lead: string): string => `*${lead.slice(0, -1)}*`;

describe("a case the issue's words cover and the frame leaves out", () => {
  it("is handled by the framer where the issue's harm comes, an item or a decision is not met or something that worked stops, with a question to the person whose default handles it, and is listed otherwise, never left to the build, from cases found in the code and not in the issue's examples (S13, S14)", () => {
    const rule = paragraph("agents/framer.md", HANDLED);
    for (const said of [
      // S13
      `The frame handles each case in which ${KIND}.`,
      "a row of `frame/questions.md` whose `Who can answer` cell reads `a person` offers that, and its `Default until answered` is that the work handles the case. Only the issue's own words or the person's answer to that row take such a case out.",
      // S14
      "Each other case the frame does not handle is a row of `### Cases left out` in `frame/design.md`, in the form `templates/records/sdd-design.md` gives, and never a `left to the build` row.",
      `\`skills/implement/framing.md\` ${cited(FOUND)}'s.`,
    ])
      expect(rule, said).toContain(said);
    const method = paragraph("skills/implement/framing.md", FOUND);
    expect(method).toContain("list the cases they cover from what the work changes, such as the values a state takes, the events that can cross and the members of a list, and not from the issue's examples.");
    expect(method).toContain(`\`agents/framer.md\` ${cited(HANDLED)}'s.`);
  });

  it("stands in the design as a row at the end of the scope, with the issue's words, what the base gives and shows, what the finished work gives and why it is out, or as one sentence where none is left out (S14, S15)", () => {
    const design = read("templates/records/sdd-design.md");
    const scope = design.slice(design.indexOf("\n## Scope\n"), design.indexOf("\n## User scenarios & acceptance *(mandatory)*\n"));
    const table = scope.slice(scope.indexOf("\n### Cases left out\n"));
    expect(scope.match(/^#+ .*$/gmu)).toEqual(["## Scope", "### Cases left out"]);
    expect(table).toContain("\n| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out |\n|---|---|---|---|---|\n");
    expect(table).toContain(`as \`agents/framer.md\` ${cited(HANDLED)} states.`);
    expect(table).toContain("Where the frame leaves out no such case, one sentence that says so stands in place of the table>");
  });

  it("is hidden by no \"as today\": a row that says a failure, an interruption or a race ends as before holds the events at the base with what they gave, and a result a later act brings names what stands where that act does not come (S16)", () => {
    const method = paragraph("skills/implement/framing.md", AS_TODAY);
    for (const said of [
      "its *Verifiable how* cell holds `at the base:`, then the events in their order, then what they gave at the commit `## Grounding` names, with the command that ran them there or the file and the line quoted from it.",
      "Where a result waits for a later act to put it right, such as a retry, a later read or the next start, read in the code when that act does not come, and state in the same row what stands then.",
    ])
      expect(method, said).toContain(said);
    expect(flat("templates/records/sdd-design.md")).toContain(`\`at the base:\` and what \`skills/implement/framing.md\` ${cited(AS_TODAY)} asks for> |`);
  });

  it("is read by a round at its target in stage 1 and, where the frame lists one stage 1 did not reach, in stage 2, and is a finding by the same three reasons as the framer's, where the target gives otherwise than the row says and where the frame neither handles nor lists it, whatever the frame says (S17)", () => {
    const review = flat("skills/code-review/SKILL.md");
    const first = review.slice(review.indexOf("1. **The change against the issue and the code.**"), review.indexOf("2. **The change against the frame and the records**"));
    expect(first).toContain(`whether the change does what the issue asks, in each case its words cover, as ${cited(OUT)} below states;`);
    const rule = paragraph("skills/code-review/SKILL.md", OUT);
    for (const said of [
      "In stage 1 the round lists the cases those words cover from the code the diff changes, and not from the issue's examples, and reads each at the target, in the code or by a run where its clone can run one. Stage 2 then takes each row of `### Cases left out` of `frame/design.md` that stage 1 did not reach and reads it the same way.",
      `A case is a finding where ${KIND}, and also where the target gives otherwise than its row says.`,
      "A case the words cover that the frame neither handles nor lists is a finding too.",
      "No row of the frame, no test that pins the result and no \"as today\" passes one. That the base gives the same does not pass one either,",
      "Two grounds pass it: the issue leaves the case out in its own words, or the person's answer does,",
      "A design with no such section, as one an earlier build of Owlery framed, leaves the round its own list.",
    ])
      expect(rule, said).toContain(said);
    expect(paragraph("agents/proofer.md", "The implementer's account is a claim.")).toContain(`for a case the issue's words cover only on a ground that \`skills/code-review/SKILL.md\` ${cited(OUT)} gives;`);
  });

  it("gives the inspector no ground to read an item of the issue as done, with no answer of the person's that takes the case out (S18)", () => {
    expect(flat("agents/inspector.md")).toContain(`A row of \`### Cases left out\` of \`frame/design.md\` takes no case out of an item: where the issue's words cover the case and no answer of the person's takes it out, read the item in that case too. Whatever the row says, the item does not hold where, in that case, ${KIND}.`);
  });
});
