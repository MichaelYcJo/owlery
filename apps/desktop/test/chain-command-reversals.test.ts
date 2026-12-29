// layer: process
// What the chain command does with a fix pass's word on a decision the person
// reversed (#2048, `src/daemon/chain-command-stages.ts`): `owed` names the
// reversals and keeps which its prompt named, and `fix-pass`, which reads the
// records after the pass, tells by them a reversal made while the pass ran,
// and by the branch's commits a second pass on the round's record, and it
// prints what became of each, for the session to tell the person. A call
// whose commit git refused leaves the record as it stood for the next one. What an
// answer's blocks say stands in `reversal-answers.test.ts`. The case calls the
// subcommands in a temporary repository, in its own process, and reads the
// commits they made. No case starts an agent or reaches a remote.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { UNSAID } from "../src/daemon/chain/reversal-answers";
import { readDecisionRecord, withDecision, withReversal } from "../src/daemon/decision-record-text";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { type Owed, commandOn, commandWorld } from "./chain-command-run";
import { askBlock, givenReversals, givenRound, reversalBlock, roundRecord } from "./chain-roles";
import { commitAll, commitsAfterMain, refusesToSign, status, write } from "./chain-work-item";
import { git } from "./repositories";
import { world } from "./worlds";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const greetWork = world(() => commandWorld());
const DECISIONS = `${DIRECTORY}/decisions.md`;

describe("a reversal in a pane's fix pass (#2048)", () => {
  it("waits where the first pass asks, and where the person made it while the pass ran, and is returned where a second pass on the round's record asks and says nothing of it, each as the call prints it (S12)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const given = givenRound(read((await on.said(["owed"])).prompt));
    await on.said(["round", on.answer("round-1.md", roundRecord(given.heading, given.target))]);
    const decided = (text: string, says: string): string => withDecision(text, { kind: "default", decided: says, grounds: "None asks." });
    write(on.repo, DECISIONS, withReversal(decided(decided("", "Leave the commits unsigned."), "Start from main."), 1, "Sign them with my key."));
    commitAll(on.repo, "chore: record the person's word");
    const states = (): unknown[] => readDecisionRecord(git(on.repo, "show", `HEAD:${DECISIONS}`)).decisions.map(({ state }) => state);
    const reversed = async (): Promise<{ reversals: number[]; named: number[] }> => {
      const owed = await on.said<Owed & { reversals: number[] }>(["owed"]);
      return { reversals: owed.reversals, named: givenReversals(read(owed.prompt)) };
    };
    const pass = async (name: string, text: string): Promise<unknown> => (await on.said<{ reversals: unknown }>(["fix-pass", on.answer(name, text), "--by", "the session"])).reversals;
    const asks = askBlock({ asks: "Which key signs?", grounds: "The message names none." });

    expect(await reversed()).toEqual({ reversals: [1], named: [1] });
    expect(await pass("asks.md", asks)).toEqual([{ decision: 1, became: "reversed" }]);
    expect(states()).toEqual([{ is: "reversed", message: "Sign them with my key." }, { is: "decided" }]);

    // The person reverses the second decision after `owed` named the first alone.
    write(on.repo, DECISIONS, withReversal(git(on.repo, "show", `HEAD:${DECISIONS}`), 2, "Start from the release."));
    commitAll(on.repo, "chore: record the person's reversal of decision 2");
    expect(await pass("returned.md", reversalBlock(1, "returned", "No key of yours stands here."))).toEqual([{ decision: 1, became: "returned", why: "No key of yours stands here." }, { decision: 2, became: "reversed" }]);
    const returned = { is: "returned", message: "Sign them with my key.", why: "No key of yours stands here." };
    expect(states()).toEqual([returned, { is: "reversed", message: "Start from the release." }]);

    expect(await reversed()).toEqual({ reversals: [2], named: [2] });
    expect(await pass("asks-again.md", asks)).toEqual([{ decision: 2, became: "returned", why: UNSAID }]);
    expect(states()).toEqual([returned, { is: "returned", message: "Start from the release.", why: UNSAID }]);
    // The first pass recorded nothing, since its answer changed no record.
    expect(commitsAfterMain(on.repo).filter(({ subject }) => subject === "chore: record the fix pass of round 1").map(({ paths }) => paths)).toEqual([[DECISIONS], [DECISIONS]]);
    expect([(await on.said(["owed"])).step, status(on.repo)]).toEqual(["gate", []]);
  });

  it("is said again by the same call with the answer's file once git takes the commit it refused, and leaves nothing of the refused one in the record (S6)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const given = givenRound(read((await on.said(["owed"])).prompt));
    await on.said(["round", on.answer("round-1.md", roundRecord(given.heading, given.target))]);
    const decided = (text: string, says: string): string => withDecision(text, { kind: "default", decided: says, grounds: "None asks." });
    const stood = withReversal(withReversal(decided(decided("", "Leave the commits unsigned."), "Start from main."), 1, "Sign them with my key."), 2, "Start from the release.");
    write(on.repo, DECISIONS, stood);
    const at = commitAll(on.repo, "chore: record the person's word");
    await on.said(["owed"]);
    const call = ["fix-pass", on.answer("answered.md", `${reversalBlock(1, "returned", "No key of yours stands here.")}\n${reversalBlock(2, `applied ${at}`)}`), "--by", "the session"];
    refusesToSign(on.repo, "chore: record the fix pass of round 1");
    expect((await on.run(call)).code).not.toBe(0);
    expect(read(join(on.repo, DECISIONS))).toBe(stood);
    refusesToSign(on.repo, null);
    expect(await on.said(call)).toMatchObject({ reversals: [{ decision: 1, became: "returned", why: "No key of yours stands here." }, { decision: 2, became: "applied", commit: at }] });
    const { decisions, steps } = readDecisionRecord(git(on.repo, "show", `HEAD:${DECISIONS}`));
    expect([decisions.map(({ state }) => state), steps.map(({ id, state }) => [id, state]), status(on.repo)]).toEqual([
      [{ is: "returned", message: "Sign them with my key.", why: "No key of yours stands here." }, { is: "applied", message: "Start from the release.", commit: at }],
      [[3, "left"]],
      [],
    ]);
  });
});
