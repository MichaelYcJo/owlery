// layer: process
// What a party is told of the sentences a change adds about its code
// (`src/daemon/chain/added-sentences.ts`, issue #1786): the paragraph the
// prompts of a crafter's stages name their read with, the rule of the
// crafter's definition it cites, and how far the repair of a `withheld`
// verdict goes, as the chain command's `inspect` prints it. The case of the
// command runs in a temporary repository, and no case starts an agent.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ADDED_SENTENCES_RULE, WITHHELD_REPAIR, addedSentencesLine } from "../src/daemon/chain/added-sentences";
import { commentsPrompt } from "../src/daemon/chain/comments-prompt";
import { type HeavyRuns, type StagePrompt, buildPrompt, fixPassPrompt } from "../src/daemon/chain/prompts";
import { failurePrompt } from "../src/daemon/gate-failure-stages";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { BUNDLE, commandOn, commandWorld } from "./chain-command-run";
import { clean, givenInspection, givenRound, runSection } from "./chain-roles";
import { A } from "./chain-work-item";
import { world } from "./worlds";

const HEAD = "c".repeat(40);
const FROM = "0123abcd";
const RUNS: HeavyRuns = { directory: DIRECTORY, since: { commit: HEAD, stage: null }, runs: [], unread: [], tests: null, fast: null };
const PASS = { worktree: "/repos/owlery-wt-2", directory: DIRECTORY, drafts: [], runs: RUNS };

/** The paragraph's end, which a build's and a pass's share: the places, the bar and the rule. */
const PLACES = `add or rewrite in a document, a docstring, a comment, a definition or a message, and each one you write in \`changelog.md\`, against that code, and correct each one the code contradicts, as the rule of \`agents/crafter.md\` *Before a build or a pass hands back, each sentence it adds about the code is read against the code* states.`;
const OF_THE_BUILD = `Before you hand back, read each sentence about the code that the commits of this phase after \`${FROM}\`, whichever stage of the phase made them, ${PLACES}`;
const OF_THE_PASS = `Before you hand back, read each sentence about the code that the commits of this pass, whichever session of the pass made them, ${PLACES}`;

/** The paragraph of a prompt directly above its heavy runs. */
function aboveTheRuns(prompt: StagePrompt): string | undefined {
  const lines = prompt.shown.split("\n");
  const runs = lines.findIndex((line) => line.startsWith("Heavy runs since "));
  expect(lines[runs - 1]).toBe("");
  return lines[runs - 2];
}

const build = (given: { phase: number; last: boolean; commits?: { commit: string; subject: string }[] }): StagePrompt =>
  buildPrompt({ ...PASS, of: 3, head: HEAD, base: "main", from: FROM, fork: FROM, issue: false, decisions: false, gaps: false, earlier: [], commits: [], ...given });

const greetWork = world(() => commandWorld());
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the sentences a change adds about its code", () => {
  it("have each phase's build prompt, a middle phase's as the last's, name above the heavy runs their read before the hand-back, over the phase's commits after the commit it starts after, those of an earlier stage among them (S1, S2, S4)", () => {
    const earlier = [{ commit: A, subject: "feat: greet in part 2" }];
    for (const prompt of [build({ phase: 2, last: false }), build({ phase: 3, last: true }), build({ phase: 2, last: false, commits: earlier })]) {
      expect(aboveTheRuns(prompt)).toBe(OF_THE_BUILD);
      expect(prompt.shown).toContain(`- The phase starts after: \`${FROM}\`\n`);
    }
  });

  it("have the prompts of a fix pass, a pass on line comments and a pass on a failed check name the same read over the pass's commits, those of an earlier session of the pass among them (S3)", () => {
    const comment = { number: 1, heading: "### 1. End the greeting", path: "feature.txt", first: 1, last: 1, side: "new" as const, handed: false, check: null, body: "The person's words: End it.", close: null };
    const failure = { number: 2, check: "broad gate", head: HEAD, exit: 1, path: `${DIRECTORY}/trail/gate-failures/failure-2.md` };
    for (const [stage, prompt] of [
      ["fix pass", fixPassPrompt({ ...PASS, round: 1, open: [1], reversals: [] })],
      ["line comments", commentsPrompt({ ...PASS, batch: 1, comments: [comment] })],
      ["failed check", failurePrompt({ ...PASS, failure, ran: { output: "FAIL greets\n", cut: false, notes: null } })],
    ] as const)
      expect(aboveTheRuns(prompt), stage).toBe(OF_THE_PASS);
  });

  it("are read by a rule of the crafter's definition that opens as the prompts cite it, and that binds a build and the passes whose prompts cite it, names the places and the commits, and has the read come after the last commit and a sentence the code contradicts corrected (S1, S3, S5)", () => {
    const crafter = read(join(BUNDLE, "agents/crafter.md")).replace(/\s+/gu, " ");
    expect(addedSentencesLine(null)).toContain(`*${ADDED_SENTENCES_RULE}*`);
    expect(crafter).toContain(`**${ADDED_SENTENCES_RULE}.** The rule binds a phase's build, a fix pass, a pass on a batch of line comments and a pass on a failed check.`);
    for (const said of [
      "each one your commits add or rewrite in a document, a docstring, a comment, a definition or a message, and each one you write in `changelog.md`.",
      "In a build, your commits are those of the phase after the commit your prompt names as the one the phase starts after, the commits of an earlier stage of the phase among them.",
      "In a pass, they are those of the pass after the commit that recorded the round, the batch or the failure it answers, the commits of an earlier session of the pass that ended before its hand-back among them.",
      "After your last commit, read each such sentence with the paragraph around it against each path of the code it covers",
      "Correct one the code contradicts to what the code does",
      "a stage that added no such sentence writes nothing of it.",
      `Make the read the rule *${ADDED_SENTENCES_RULE}* asks for. Then hand back`,
    ])
      expect(crafter, said).toContain(said);
  });

  it("bound the repair of a withheld verdict: `inspect` prints the inspector's reason whole and, beside it, that the repair changes what the reason names alone and adds no clause to a sentence it rewrites, and prints no `repair` for an undecided verdict; the skill's row says what the session does with both (S6 to S8)", async () => {
    const reason = "`notes.md:3` says \"every greeting is kept\", and `feature.txt` drops one on a failure: the sentence is untrue.";
    const inspected = async (verdict: string): Promise<object> => {
      const on = await commandOn(cleanups, { world: greetWork });
      await on.said(["start"]);
      const round = await on.said(["owed"]);
      await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
      await on.said(["gate"]);
      const { prompt } = await on.said(["owed"]);
      return on.said<object>(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(prompt)), verdict)), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    };
    expect(await inspected(`withheld reason: ${reason}`)).toEqual({ recorded: "inspection", run: 1, verdict: "withheld", says: reason, repair: WITHHELD_REPAIR, commit: expect.any(String), left: [] });
    expect(await inspected("undecided question: Does the check run here?")).toEqual({ recorded: "inspection", run: 1, verdict: "undecided", says: "Does the check run here?", commit: expect.any(String), left: [] });
    expect(WITHHELD_REPAIR).toBe(
      "The repair changes what the reason names and nothing else. Where the reason names a sentence, rewrite that sentence, and each other place that states the same fact, to what the code does, and add no clause the reason did not name: the next inspection reads an added clause against the code too.",
    );
    const row = read(join(BUNDLE, "skills/inspection/SKILL.md")).split("\n").find((line) => line.startsWith("| `inspection` |"));
    expect(row).toContain("Where the `verdict` it prints is `withheld`, `says` holds the inspector's reason and `repair` says how far its repair goes: change what the reason names, within what `repair` says, commit it, and run `owed`. |");
  });
});
