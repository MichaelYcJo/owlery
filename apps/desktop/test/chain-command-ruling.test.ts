// layer: process
// The step `ruling` in a pane (#1969): what `owed` prints where the record of
// decisions at the branch's head holds a stage's question with no ruling, and
// how each subcommand that records a stage refuses there, and what a stage of
// the pane's own that asks leaves: its questions in what the call prints, for
// the session to decide (#2079). The daemon's chain
// alone asks for the ruling, whose run is `chain-stage-questions.test.ts`'s.
// The other steps `owed` hands no stage at stand in
// `chain-command-stages.test.ts`. No case starts an agent or reaches a remote.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { fixPassSubject } from "../src/daemon/chain/record-names";
import { RULING_IN_A_PANE } from "../src/daemon/chain-command-stages";
import { batchRecordText } from "../src/daemon/comment-batch";
import { withDecision, withStageQuestion } from "../src/daemon/decision-record-text";
import { askBlock, closesBlock, commitFix, givenRound, leavesBlock, proofs } from "./chain-roles";
import { TODAY, commitAll, head, refuseOnce, status, write } from "./chain-work-item";
import { commandOn, commandWorld } from "./chain-command-run";
import { DIRECTORY, cleanups, stagesTold } from "./chain-command-cases";
import { git } from "./repositories";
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

  it("is never written by a round and a fix pass of the pane's own that ask: what each prints hands its questions over, no record of decisions stands, and the next step is the one the record owes (Q12)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const asked = { asks: "Which store holds the drafts?", grounds: "The frame names none." };
    const round = await on.said(["owed"]);
    const answer = `${askBlock(asked)}\n${proofs(givenRound(readFileSync(String(round.prompt), "utf8")))}`;
    expect(await on.said(["round", on.answer("round-1.md", answer)])).toMatchObject({ recorded: "round", round: 1, asks: [asked] });
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1 });
    const pass = `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${askBlock({ ...asked, asks: "Is the old flag read?" })}`;
    expect(await on.said(["fix-pass", on.answer("fix-1.md", pass), "--by", "s-1"])).toMatchObject({ recorded: "fix-pass", round: 1, asks: [{ ...asked, asks: "Is the old flag read?" }] });
    expect(await on.said(["owed"])).toMatchObject({ step: "round", round: 2 });
    expect([existsSync(`${on.repo}/${DIRECTORY}/decisions.md`), status(on.repo)]).toEqual([false, []]);
  });

  it("is in what a fix pass and a pass of the person's line comments print, whole and in the answer's order, once the call records the pass: a refused call prints none and commits nothing, and the same call prints them (#2079, #2059 S12 and S14)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(readFileSync(String(round.prompt), "utf8"))))]);
    const store = { asks: "Which store holds the drafts?", grounds: "The frame names none.", options: [{ label: "The file", implies: "an earlier build reads it" }, { label: "The table", implies: "a migration" }], default: "The file" };
    const flag = { asks: "Is the old flag read?", grounds: "No case holds it.", options: [], default: null };
    const asks = `1. The store:\n\n${askBlock({ ...store, options: store.options.map(({ label, implies }) => [label, implies]) }).replaceAll(/^(?=.)/gmu, "   ")}\n${askBlock({ asks: flag.asks, grounds: flag.grounds })}`;
    const answer = on.answer("fix-1.md", `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${asks}`);
    const call = ["fix-pass", answer, "--by", "s-1"];
    const [at, handed] = [head(on.repo), readFileSync(answer, "utf8")];
    refuseOnce(on.repo, fixPassSubject(1));
    const refused = await on.run(call);
    expect([refused.code, refused.out, refused.err.includes("error: the signer refuses"), head(on.repo), readFileSync(answer, "utf8")]).toEqual([1, "", true, at, handed]);
    expect(await on.said(call)).toEqual({ recorded: "fix-pass", round: 1, commit: head(on.repo), open: [], asks: [store, flag], reversals: [], left: [] });

    const place = { source: { kind: "branch" as const }, sides: { from: { commit: on.main }, to: "worktree" as const }, path: "feature.txt", side: "new" as const, first: 1, last: 1 };
    write(on.repo, `${DIRECTORY}/trail/comments/batch-1.md`, batchRecordText({ workItem: "1795388700-greet", batch: 1, sent: TODAY, head: head(on.repo), comments: [{ ...place, lines: [{ kind: "added", text: "A greeting" }], text: "End it with a full stop." }] }));
    git(on.repo, "add", "--all");
    git(on.repo, "commit", "--quiet", "-m", "chore: record the person's line comments, batch 1", "-m", "AICD-Routing: 1795388700-greet");
    expect(await on.said(["owed"])).toMatchObject({ step: "comments", batch: 1 });
    const pass = on.answer("comments.md", `${asks}\n${closesBlock(1, "rejected")}\n${leavesBlock("Publish the page.", "`make`", "It leaves the machine.")}`);
    expect(await on.said(["comments", pass, "--by", "s-1"])).toEqual({ recorded: "comments", batch: 1, commit: head(on.repo), asks: [store, flag], left: ["Publish the page."] });
  });
});
