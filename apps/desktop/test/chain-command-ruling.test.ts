// layer: process
// The step `ruling` in a pane (#1969): what `owed` prints where the record of
// decisions at the branch's head holds a stage's question with no ruling, and
// how each subcommand that records a stage refuses there, and what a stage of
// the pane's own that asks leaves. The daemon's chain
// alone asks for the ruling, whose run is `chain-stage-questions.test.ts`'s.
// The other steps `owed` hands no stage at stand in
// `chain-command-stages.test.ts`. No case starts an agent or reaches a remote.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { RULING_IN_A_PANE } from "../src/daemon/chain-command-stages";
import { withDecision, withStageQuestion } from "../src/daemon/decision-record-text";
import { askBlock, closesBlock, commitFix, givenRound, proofs } from "./chain-roles";
import { commitAll, head, status, write } from "./chain-work-item";
import { commandOn, commandWorld } from "./chain-command-run";
import { DIRECTORY, cleanups, stagesTold } from "./chain-command-cases";
import { world } from "./worlds";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The repository on the cases' branch, built once, whose broad gate is `true`. */
const greetWork = world(() => commandWorld());

describe("a stage's question with no ruling in a pane", () => {
  it("prints the step `ruling` with a sentence that says the daemon's chain rules and how to start it, hands no stage, and each subcommand that records a stage refuses naming the ruling, until a commit holds it (Q19)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { count } = await stagesTold(on);
    await on.said(["start"]);
    const file = `${DIRECTORY}/decisions.md`;
    write(on.repo, file, withStageQuestion("", { asks: "Which store holds the drafts?", grounds: "The frame names none.", by: "crafter", at: { stage: "build", number: 1 }, options: [], default: null }));
    const at = commitAll(on.repo, "chore: record a question of a stage");
    expect(await on.said(["owed"])).toEqual({ step: "ruling", says: RULING_IN_A_PANE });
    expect(RULING_IN_A_PANE).toContain("The daemon's chain has the orchestrator rule on it, and a pane records no such ruling. Start the work item's chain in Owlery");
    expect((await count(1)).map(({ is }) => is)).toEqual(["stage-ended"]);
    expect(readdirSync(on.runDir, { recursive: true, encoding: "utf8" }).filter((path) => path.endsWith(".md"))).toEqual([]);
    const answer = on.answer("answer.md", "# An answer\n");
    const refuses = (subcommand: string, records: string) => ({ code: 1, out: "", err: `The records owe the orchestrator's ruling on a stage's question, which the daemon's chain asks for, and \`${subcommand}\` records ${records}. Ask \`owed\` for the step.\n` });
    for (const [args, records] of [
      [["route", answer], "the orchestrator's judgment of the route"],
      [["round", answer], "a review round"],
      [["fix-pass", answer, "--by", "s-1"], "a fix pass"],
      [["comments", answer, "--by", "s-1"], "the pass of a batch of line comments"],
      [["gate"], "a check of the inspector module"],
      [["inspect", answer, "--inspected-by", "s-2", "--model", "owl-large"], "the inspection"],
    ] as const) {
      expect(await on.run([...args]), args[0]).toEqual(refuses(args[0], records));
    }
    expect([head(on.repo), existsSync(`${on.repo}/${DIRECTORY}/trail`)]).toEqual([at, false]);
    // A ruling that no commit holds is still owed.
    write(on.repo, file, withDecision(readFileSync(`${on.repo}/${file}`, "utf8"), { kind: "chosen", decided: "The draft store.", grounds: "On question 1: it is the easiest to undo.", by: "orchestrator" }));
    expect(await on.said(["owed"])).toMatchObject({ step: "ruling" });
    commitAll(on.repo, "chore: record a ruling");
    expect(await on.said(["owed"])).toMatchObject({ step: "round", round: 1 });
  });

  it("is never written by a round and a fix pass of the pane's own that ask: the round's output hands its questions over, no record of decisions stands, and the next step is the one the record owes (Q12)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const asked = { asks: "Which store holds the drafts?", grounds: "The frame names none." };
    const round = await on.said(["owed"]);
    const answer = `${askBlock(asked)}\n${proofs(givenRound(readFileSync(String(round.prompt), "utf8")))}`;
    expect(await on.said(["round", on.answer("round-1.md", answer)])).toMatchObject({ recorded: "round", round: 1, asks: [asked] });
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1 });
    const pass = `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${askBlock({ ...asked, asks: "Is the old flag read?" })}`;
    expect(await on.said(["fix-pass", on.answer("fix-1.md", pass), "--by", "s-1"])).toMatchObject({ recorded: "fix-pass", round: 1 });
    expect(await on.said(["owed"])).toMatchObject({ step: "round", round: 2 });
    expect([existsSync(`${on.repo}/${DIRECTORY}/decisions.md`), status(on.repo)]).toEqual([false, []]);
  });
});
