// layer: logic
// What the frame, the build and the round do with a statement elsewhere in the
// tree of a fact a work item changed (issue #1469): the paragraph of a last
// phase's prompt that names the search (`src/daemon/chain/changed-facts.ts`),
// the rule of the crafter's definition it cites, the section of the design's
// template that lists the statements with the framer's rule that fills it, and
// the round's read of the list. The prompt cases call `buildPrompt`, the text
// cases read the bundle's files in the tree, and no case starts an agent. That
// the daemon hands the prompt the commit its branch left the base at stands in
// `build-stages.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHANGED_FACTS_RULE, changedFactsLine } from "../src/daemon/chain/changed-facts";
import { addedSentencesLine } from "../src/daemon/chain/added-sentences";
import { type HeavyRuns, buildPrompt } from "../src/daemon/chain/prompts";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);
const read = (path: string): string => readFileSync(join(BUNDLE, path), "utf8");
/** A text of the bundle with each run of white space as one space, so a sentence is found however its lines are wrapped. */
const flat = (path: string): string => read(path).replace(/\s+/gu, " ");

const DIRECTORY = "agentory/threads/1-greet";
const HEAD = "c".repeat(40);
const FROM = "0123abcd";
const FORK = "f".repeat(40);
const RUNS: HeavyRuns = { directory: DIRECTORY, since: { commit: HEAD, stage: null }, runs: [], unread: [], tests: null, fast: null };
const SECTION = "## Statements of a rewritten fact";

const build = (phase: number, last: boolean): string =>
  buildPrompt({ worktree: "/repos/owlery-wt-2", directory: DIRECTORY, phase, of: 3, last, head: HEAD, base: "main", from: FROM, fork: FORK, issue: false, decisions: false, gaps: false, earlier: [], commits: [], drafts: [], runs: RUNS }).shown;

describe("the other statements of a fact a work item changed", () => {
  it("are searched for by the build of the plan's last phase, whose prompt names the search above the read of its own sentences, over the work item's commits and not the phase's alone, and by no earlier phase's (S5)", () => {
    const paragraph = `This is the plan's last phase. Once its own work is committed and before its runs, search the tree for each fact that the work item's commits after \`${FORK}\`, every phase's among them, changed, removed or renamed, correct each other statement of it that you may write, and name in the phase's record each search and each statement you left with why, as the rule of \`agents/crafter.md\` *The last phase searches the tree for each fact the work changed* states.`;
    expect(build(3, true)).toContain(`\n\n${paragraph}\n\n${addedSentencesLine(FROM)}\n\nHeavy runs since`);
    expect(build(2, false)).toBe(build(2, true).replace("2 of 3, the plan's last", "2 of 3").replace(`${paragraph}\n\n`, ""));
    expect(build(2, false)).not.toContain(FORK);
  });

  it("are worked off by a rule of the crafter's definition that opens as the prompt cites it: each phase does what the design's list marks for a fact it changes, the last phase searches for each fact the commits changed and records each search and each statement it left, and a design with no list stops nothing (S4, S6, S7)", () => {
    expect(changedFactsLine(FORK)).toContain(`*${CHANGED_FACTS_RULE}*`);
    const crafter = flat("agents/crafter.md");
    const opening = `**${CHANGED_FACTS_RULE}.**`;
    expect(crafter).toContain(opening);
    const rule = crafter.slice(crafter.indexOf(opening), crafter.indexOf("**Before a fix pass hands back,"));
    for (const said of [
      // S4
      `In every phase, take each fact under \`${SECTION}\` of \`frame/design.md\` that a *Scope* item of the phase changes. Rewrite each statement its table marks \`rewritten\`, take out each it marks \`removed\`, and read each it marks \`stands\` against what the phase wrote.`,
      "A row whose verdict did not hold, such as a `stands` that still states the old fact, is a departure from the frame: do what the statement needs, and write the row in the phase record.",
      // S6
      "In the build your prompt names as the plan's last phase, search the tree once more, for each fact that the work item's commits changed, removed or renamed.",
      "The facts the design lists are where the search starts and not its end.",
      "Correct each statement that still states the old fact, and commit the corrections.",
      // H3
      "Under `## What this phase found`, write each search as you typed it, and each statement of the old fact that you left, with why. Where the searches printed nothing to correct, one line says so,",
      // S7
      "Where the design holds no such section, as one an earlier build of Owlery framed, or no design stands, read the facts from the commits alone.",
    ])
      expect(rule, said).toContain(said);
    // The two steps of the build that act on it, and the corrections as a write of the crafter's.
    expect(crafter).toContain(`Build the phase as a vertical slice, and with it do what the design's \`${SECTION}\` marks for each fact the phase changes, as the rule *${CHANGED_FACTS_RULE}* states.`);
    expect(crafter).toContain(`In the build of the plan's last phase, then make the search the rule *${CHANGED_FACTS_RULE}* asks for, so that the runs of step 7 read what it corrected. 7. Run the set`);
    expect(crafter).toContain(`in a build each statement elsewhere in the tree that the rule *${CHANGED_FACTS_RULE}* has you correct,`);
    // What the phase record holds is said where a record is written from.
    expect(flat("skills/implement/SKILL.md")).toContain(`For the round, the last phase's record also holds the searches that \`agents/crafter.md\` *${CHANGED_FACTS_RULE}* asks for, with what they left.`);
    expect(flat("templates/records/sdd-phase.md")).toContain(`in the plan's last phase the searches and what they left, as \`agents/crafter.md\` *${CHANGED_FACTS_RULE}* states,`);
  });

  it("are listed by the framer in the design: the template holds, between the rule changes and what the work removes, a block for each fact with the line of its Scope item, its search and its table, the line for a search that printed nothing else and the no-change block for a work item that rewrites no fact, and the framer's rule sends each place its search prints there (S1, S2, S3)", () => {
    const design = read("templates/records/sdd-design.md");
    const section = design.slice(design.indexOf(`\n${SECTION}\n`), design.indexOf("\n## Removes\n"));
    expect(design.indexOf("\n## Rule changes\n")).toBeLessThan(design.indexOf(`\n${SECTION}\n`));
    expect(section).toMatch(/\n### R1 <the fact in a few words>\n\nChanged by \*Scope\* item <n>\.\n\n```\n<the search,[^\n]*>\n```\n\n\| Statement \| The build \|\n\|---\|---\|\n\| <the backticked path, then the quoted words or the heading> \| <`rewritten`, `removed`, `rule change`, or `stands` with the reason> \|\n/u);
    for (const said of [
      "a row for each other place the search printed.",
      "Where the search printed no other place, the line `The search printed no other statement.` stands in place of the table.",
      "Where the work rewrites no fact, the section holds the no-change block alone>",
    ])
      expect(section, said).toContain(said);
    const method = flat("skills/implement/framing.md");
    for (const said of [
      `and name each place the search prints, a document, a docstring, a comment, a message, a test or an import among them, as a row of \`${SECTION}\` of \`frame/design.md\`, under the fact it states, in the form \`templates/records/sdd-design.md\` gives. The search stands there, and \`## Grounding\` holds no copy of it.`,
      "Where the work rewrites no fact, the section holds the no-change block.",
      // A line a search cell prints that the build changes has the same home.
      `a line the build removes, or changes so that the search no longer matches it, is a row of \`${SECTION}\`,`,
    ])
      expect(method, said).toContain(said);
    expect(flat("agents/framer.md")).toContain(`each fact it rewrites with the other statements of it (\`${SECTION}\`),`);
  });

  it("are read by a round at its target, where one that still states the old fact is a finding, and so is a `stands` whose reason the target contradicts, and a statement the settle rewrites is none (S8)", () => {
    const review = flat("skills/code-review/SKILL.md");
    const stage = review.slice(review.indexOf("2. **The change against the frame and the records**"), review.indexOf("**A promise is read four ways.**"));
    for (const said of [
      `the round reads each row of the tables under \`${SECTION}\` of \`frame/design.md\` at the target.`,
      "A statement that still states the old fact there is a finding located at that statement, and so is a `stands` whose reason the target contradicts.",
      "A row that reads `rule change` is read against its operation in `## Rule changes`, which the settle writes, so its statement in the policy root still reads as it did and is no finding.",
    ])
      expect(stage, said).toContain(said);
    expect(flat("agents/proofer.md")).toContain(`- of \`frame/design.md\`, *Scope*, *User scenarios & acceptance*, *Data & interfaces*, \`## Rule changes\`, \`${SECTION}\`, each row read at the target as stage 2 of \`skills/code-review/SKILL.md\` *Two stages, in order* states, and \`## Removes\`,`);
  });
});
