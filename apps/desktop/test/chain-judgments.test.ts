// layer: daemon
// A work item's chain where its rounds and fix passes are judged: a round whose
// record the check would refuse, a fix pass held to its record, and the
// orchestrator's judgments. What `recordRound` and `recordFixPass` refuse
// of a round or a pass stands in `build-stages.test.ts`, how the standing
// reads a settlement, the chains and a verdict in `chain-standing.test.ts`,
// and what each judgment writes into the record of decisions and the subject
// of its commit in `judgment-records.test.ts`. What a person writes on a
// judgment whose commit then fails stands in `chain-judgment-cut.test.ts`. Every session runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FIX_CLASS_SECTION } from "../src/daemon/chain/prompts";
import { routingText } from "../src/daemon/chain/routing";
import { writeRecord } from "../src/daemon/decision-record";
import { readDecisionRecord, withQuestion } from "../src/daemon/decision-record-text";
import { FAILED_IN_WORKTREE } from "../src/daemon/gate-where";
import type { ServerMessage } from "../src/shared/protocol";
import type { Chain } from "../src/shared/protocol-chain";
import { givenCosts, metBlock, builds, framedForBuild, planOf, askBlock, closesBlock, type CrafterWork, commitFix, convergenceBlock, fixes, givenFix, givenQuestions, clean, deferBlock, givenSettlement, givenWeighing, judges, linedRecord, noted, proofs, roles, round, roundRecord, rulingBlock, runSection, settlementBlock, REVIEW_ALONE } from "./chain-roles";
import { GATE_GIVEN, stageWorld, standing } from "./chain-run";
import { A, type Cleanups, DIRECTORY, HEADING, NAME, NOW, TODAY, TRAILER, commitAll, commitsAfterMain, WORLD_BOUND, refuseOnce, status, write } from "./chain-work-item";
import { keepsNoCommit } from "./cut-stages";
import { openLaterPart } from "./later-part";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));
const gatedWork = world(() => stageWorld("gated"));
/** The same work item with its build alone, whose broad gate runs the command a case gives. */
const givenBuilt = world(() => stageWorld("built", ["Cleared work"], { gate: GATE_GIVEN }));

/** The grounds with the blob a settlement's or a weighing's opening names put as `<id>`. */
const unnamed = (grounds: string): string => grounds.replace(/^(On round [0-9]+'s record at blob) [0-9a-f]{12}: /u, "$1 <id>: ");

describe("a work item's chain", () => {
  const recordAt = (worktree: string, round: number): string => join(worktree, DIRECTORY, "trail", "rounds", `round-${String(round)}.md`);
  const VERDICT_COMMIT = { subject: "chore: record the inspector's verdict", body: TRAILER, paths: [`${DIRECTORY}/inspection.md`] };

  describe("a round whose record the check would refuse", () => {
    /** Runs a chain whose proofer answers round 1 as given, and gives the stopped chain's sentence once no record was written or committed. */
    const stoppedWith = async (proofer: (given: { round: number; heading: string; target: string }) => string, crafter?: (cwd: string, prompt: string) => void): Promise<string> => {
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer, crafter }) });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      const refusedRound = chain.stages.at(-1)?.round ?? 0;
      expect(existsSync(recordAt(a.worktree, refusedRound))).toBe(false);
      expect(commitsAfterMain(a.worktree).some(({ subject }) => subject === `chore: record review round ${String(refusedRound)}`)).toBe(false);
      expect(chain.stages.at(-1)).toMatchObject({ kind: "round", state: "failed" });
      return chain.says;
    };
    it("is not written where its target is another than the prompt's: the round fails with the reader's sentence, and no record is written or committed", async () => {
      expect(await stoppedWith(({ heading }) => roundRecord(heading, `${A} against main`))).toMatch(new RegExp(`^Review round 1 failed: its record's target line reads \`${A} against main\`, and the round was given \`[0-9a-f]{40} against main\`\\.$`, "u"));
    });

  });

  describe("a fix pass held to its record", () => {
    const RULE = "a pass hands back one `closes:` block for each open finding it answers and none for a closed one, and it edits no line of the round record";
    /** Runs a chain whose crafter does as given, and gives the stopped chain's sentence with the subjects of the commits the pass and the daemon made after round 1's record. */
    const stoppedWith = async (crafter: CrafterWork, proofer?: (given: { round: number; heading: string; target: string }) => string): Promise<{ says: string; after: string[]; worktree: string }> => {
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ crafter, proofer }) });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"], ["fix-pass", "failed"]]);
      const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
      return { says: chain.says, after: subjects.slice(subjects.indexOf("chore: record review round 1") + 1), worktree: a.worktree };
    };

    it("commits nothing where the answer closes one finding twice, keeps the pass's fix on the branch, and names the stage's sentence in the prompt of the pass a start of the chain runs again, which closes the finding (#869 S2, S10)", async () => {
      let passes = 0;
      const crafter = (cwd: string, prompt: string): string => {
        if ((passes += 1) > 1) return fixes(cwd, prompt);
        const commit = commitFix(cwd);
        return `${closesBlock(1, `fixed ${commit}`)}\n${closesBlock(1, "rejected")}`;
      };
      const { adapter, started } = noted(roles({ crafter }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      const sentence = `its answer closes finding 1 twice: ${RULE}`;
      expect([stopped.says, stopped.stages.at(-1)?.failure]).toEqual([`The fix pass of round 1 failed: ${sentence}.`, sentence]);
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(-2)).toEqual(["chore: record review round 1", "fix: end the greeting"]);
      expect(status(a.worktree)).toEqual([]);
      expect(started[1]?.prompt).not.toContain("- The chain's last pass stopped:");

      expect(await c.startChain(a.id)).toBe("done");
      const rested = await c.chain(a.id, "rested");
      expect(rested.stages.map(({ kind, state }) => [kind, state]).slice(0, 4)).toEqual([["round", "finished"], ["fix-pass", "failed"], ["fix-pass", "finished"], ["round", "finished"]]);
      expect(started[2]?.role).toEqual({ role: "crafter", stage: "fix-pass" });
      expect(started[2]?.prompt).toContain(`- The chain's last pass stopped: ${sentence}. Read why before you hand back your answer.\n`);
      expect(readFileSync(recordAt(a.worktree, 1), "utf8")).toContain("verdict: fixed ");
    });

    it("writes the round record back as committed where the record's commit does not land and the run folder took no file to keep it by, stops with the sentence that says so, keeps the pass's fix on the branch, and records the closes the pass a start of the chain runs again hands back (#869 S15)", async () => {
      const { adapter, started } = noted(roles());
      const { c, workItems, runDir } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      const record = `${DIRECTORY}/trail/rounds/round-1.md`;
      keepsNoCommit(runDir);
      refuseOnce(a.worktree, "chore: record the fix pass of round 1");
      expect(await c.startChain(a.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      const sentence = `${record} was written and not committed: error: the signer refuses; the round record at ${record} stands as committed again, and the pass hands back its closes again: in the daemon's chain the next pass does, and in a pane the same call with the answer's file does once the cause is mended`;
      expect([stopped.says, stopped.stages.at(-1)?.failure]).toEqual([`The fix pass of round 1 failed: ${sentence}.`, sentence]);
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(-2)).toEqual(["chore: record review round 1", "fix: end the greeting"]);
      expect(status(a.worktree)).toEqual([]);

      expect(await c.startChain(a.id)).toBe("done");
      const rested = await c.chain(a.id, "rested");
      expect(rested.stages.map(({ kind, state }) => [kind, state]).slice(0, 4)).toEqual([["round", "finished"], ["fix-pass", "failed"], ["fix-pass", "finished"], ["round", "finished"]]);
      expect(started[2]?.prompt).toContain(`- The chain's last pass stopped: ${sentence}. Read why before you hand back your answer.\n`);
      expect(readFileSync(recordAt(a.worktree, 1), "utf8")).toContain("verdict: fixed ");
    });

    it("stops the chain where the crafter left a finding open and raised no question: with no close block nothing is committed, and with one of two findings closed the record is committed and the open one named", async () => {
      const none = await stoppedWith(() => undefined);
      expect(none.says).toBe("The fix pass of round 1 failed: it left finding 1 open and raised no question.");
      expect(none.after).toEqual([]);
      expect(status(none.worktree)).toEqual([]);

      const two = (given: { round: number; heading: string; target: string }): string => roundRecord(given.heading, given.target, [1, 2]);
      const one = await stoppedWith((cwd) => closesBlock(1, `fixed ${commitFix(cwd)}`), two);
      expect(one.says).toBe("The fix pass of round 1 failed: it left finding 2 open and raised no question.");
      expect(one.after).toEqual(["fix: end the greeting", "chore: record the fix pass of round 1"]);
    });

    it("stops the chain where a second fix pass on one record leaves a finding open too, whatever it asks: the first pass's question was decided, and the second is asked nothing more", async () => {
      const { adapter, started } = noted(roles({ crafter: () => undefined, crafterSays: () => `The pass needs a decision.\n\n${askBlock({ asks: "May the pass change the protocol?", grounds: "The frame names no such change." })}` }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect(chain.says).toBe("The fix pass of round 1 failed: it left finding 1 open, as the fix pass before it on this record did.");
      expect(chain.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["ruling", 1, "finished"], ["fix-pass", 1, "failed"]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "orchestrator", "crafter"]);
    });
  });

  describe("the orchestrator's judgments", () => {
    /** A proofer whose round 2 and each later round up to `last` confirms the fix before it and holds a finding of its own, and whose round after `last` confirms and holds none. */
    const findsUntil =
      (last: number) =>
      (given: { round: number; heading: string; target: string }): string =>
        given.round === 1 ? proofs(given) : roundRecord(given.heading, given.target, given.round <= last ? [1] : [], [`round-${String(given.round - 1)}#1`]);
    const DECISIONS = `${DIRECTORY}/decisions.md`;
    const JUDGMENT = (round: number) => ({ subject: `chore: record the orchestrator's judgment after round ${String(round)}`, body: TRAILER, paths: [DECISIONS] });
    const stagesOf = (chain: Chain): [string, number, string][] => chain.stages.map(({ kind, round, state }) => [kind, round, state]);
    const recorded = (worktree: string) => readDecisionRecord(readFileSync(join(worktree, DECISIONS), "utf8"));
    /** Each state the work item's chain took, in the lists the client was sent, each once in a row. */
    const statesOf = (messages: readonly ServerMessage[], id: number): string[] =>
      messages
        .flatMap((m) => (m.type === "inbox" || m.type === "ready" ? [...m.workItems, ...m.archived].filter((item) => item.id === id) : []))
        .flatMap((item) => (item.chain === null || item.chain === undefined ? [] : [item.chain.state]))
        .filter((state, at, all) => at === 0 || all[at - 1] !== state);

    it("asks the orchestrator before the second fix pass and not before the first, records its yes as a route decision by orchestrator in a commit of the record of decisions, and goes on with the fix pass and round 3", async () => {
      const { adapter, started } = noted(roles({ proofer: findsUntil(2), orchestrator: () => convergenceBlock("yes", "Round 2 confirms round 1's fix.") }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["judgment", 2, "finished"], ["fix-pass", 2, "finished"], ["round", 3, "finished"], ["gate", 3, "finished"], ["inspection", 3, "finished"], ["pull-request", 3, "finished"]]);
      expect(started.map(({ role }) => role)).toEqual([{ role: "proofer", stage: "round" }, { role: "crafter", stage: "fix-pass" }, { role: "proofer", stage: "round" }, { role: "orchestrator", stage: "judgment" }, { role: "crafter", stage: "fix-pass" }, { role: "proofer", stage: "round" }, { role: "inspector", stage: "inspection" }]);
      expect(started[3]?.cwd).toBe(a.worktree);
      expect(started[3]?.prompt.split("\n")[0]).toBe(`The judgment after review round 2 of the work item \`${NAME}\`, in its worktree \`${a.worktree}\`. Every path below is from that worktree's top.`);
      expect(started[3]?.prompt).toContain(`- The round records, the oldest first: \`${DIRECTORY}/trail/rounds/round-1.md\`, \`${DIRECTORY}/trail/rounds/round-2.md\`\n`);
      expect(recorded(a.worktree)).toMatchObject({
        decisions: [{ id: 1, kind: "route", decided: "The review rounds are converging after round 2, so the fix pass on its record runs.", grounds: "Round 2 confirms round 1's fix.", by: "orchestrator", state: { is: "decided" } }],
        questions: [],
        refusals: [],
      });
      const commits = commitsAfterMain(a.worktree);
      expect(commits.map(({ subject }) => subject)).toEqual([
        "feat: greet",
        "chore: declare the work item's routing",
        "chore: record review round 1",
        "fix: end the greeting",
        "chore: record the fix pass of round 1",
        "chore: record review round 2",
        "chore: record the orchestrator's judgment after round 2",
        "fix: end the greeting",
        "chore: record the fix pass of round 2",
        "chore: record review round 3",
        "chore: record the broad gate's run",
        "chore: record the inspector's verdict",
      ]);
      expect(commits[6]).toEqual(JUDGMENT(2));
      expect(status(a.worktree)).toEqual([]);
      // The work item carries the decision, as every decision made without asking.
      expect(c.workItem(a.id)?.decisions).toMatchObject([{ id: 1, kind: "route", by: "orchestrator", state: "decided" }]);
      // The fix pass and the round after the judgment are given the record of decisions.
      expect(started[4]?.prompt).toContain(`- The decisions and the answers to hold to: \`${DECISIONS}\`\n`);
      expect(started[5]?.prompt).toContain(`- The decisions and the answers to hold to: \`${DECISIONS}\`\n`);
    });

    it("follows the orchestrator's no with its settlement of the round's open findings, records both and commits each, gives the fix pass the findings left to fix with their grounds, settles the next round with no judgment asked, and never stops (#538 scenarios 1, 2 and 6)", async () => {
      const orchestrator = (prompt: string): string => {
        const settlement = givenSettlement(prompt);
        return settlement === null ? convergenceBlock("no", "Round 2 found what round 1's fix broke.") : settlementBlock(1, "fix", `Round ${String(settlement.round)}'s finding 1 is a missing full stop the code shows.`);
      };
      const { adapter, started } = noted(roles({ proofer: findsUntil(3), orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(statesOf(c.messages, a.id)).not.toContain("stopped");
      expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["judgment", 2, "finished"], ["judgment", 2, "finished"], ["fix-pass", 2, "finished"], ["round", 3, "finished"], ["judgment", 3, "finished"], ["fix-pass", 3, "finished"], ["round", 4, "finished"], ["gate", 4, "finished"], ["inspection", 4, "finished"], ["pull-request", 4, "finished"]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "proofer", "orchestrator", "orchestrator", "crafter", "proofer", "orchestrator", "crafter", "proofer", "inspector"]);
      expect(started[4]?.prompt.split("\n")[0]).toBe(`The settlement after review round 2 of the work item \`${NAME}\`, in its worktree \`${a.worktree}\`. Every path below is from that worktree's top.`);
      expect(started[4]?.prompt).toContain("\nYou judged after round 2 that the review rounds are not converging,");
      expect(started[7]?.prompt).toContain("\nA settlement stands after an earlier round,");
      // The fix pass is given the settlement's grounds for the finding it left to fix.
      expect(started[5]?.prompt).toContain("\n- The orchestrator's settlement, decision 2, left these to fix, each with its grounds:\n  - finding 1: Round 2's finding 1 is a missing full stop the code shows.\n");
      expect(recorded(a.worktree).decisions.map(({ id, kind, decided, grounds, heavy, by }) => [id, kind, decided, unnamed(grounds), heavy, by])).toEqual([
        [1, "route", "The review rounds are not converging after round 2, so the orchestrator settles its open findings.", "Round 2 found what round 1's fix broke.", null, "orchestrator"],
        [2, "route", "Round 2's open findings are settled: round-2#1 fix.", "On round 2's record at blob <id>: round-2#1: Round 2's finding 1 is a missing full stop the code shows.", null, "orchestrator"],
        [3, "route", "Round 3's open findings are settled: round-3#1 fix.", "On round 3's record at blob <id>: round-3#1: Round 3's finding 1 is a missing full stop the code shows.", null, "orchestrator"],
      ]);
      const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
      expect(subjects.slice(5, 9)).toEqual(["chore: record review round 2", "chore: record the orchestrator's judgment after round 2", "chore: record the orchestrator's judgment after round 2", "fix: end the greeting"]);
      expect(status(a.worktree)).toEqual([]);
    });

    it("fails the settlement whose answer the reader refuses, with the reason in the chain's sentence and nothing recorded or committed, and runs it again at the next start (#538 scenario 10)", async () => {
      let answers = 0;
      const orchestrator = (prompt: string): string => ((answers += 1) === 1 ? settlementBlock(1, "keep") : judges(prompt));
      const { adapter } = noted(roles({ proofer: findsUntil(2), orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, roundsCeiling: 2 });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      expect(stopped.says).toBe("The judgment after round 2 failed: its answer settles finding 1 as `keep`, and a finding is settled as `fix`, `reject` or `defer`.");
      expect(stagesOf(stopped).at(-1)).toEqual(["judgment", 2, "failed"]);
      expect(existsSync(join(a.worktree, DECISIONS))).toBe(false);
      expect(commitsAfterMain(a.worktree).at(-1)?.subject).toBe("chore: record review round 2");
      expect(status(a.worktree)).toEqual([]);
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain).slice(3, 6)).toEqual([["judgment", 2, "failed"], ["judgment", 2, "finished"], ["fix-pass", 2, "finished"]]);
    });

    it("asks the orchestrator again before each later fix pass, and again where its answer to the one before was no judgment: that stage fails with what its answer lacks, and nothing is recorded", async () => {
      let answers = 0;
      const orchestrator = (): string => ((answers += 1) === 1 ? "The rounds look fine to me." : convergenceBlock("yes"));
      const { adapter, started } = noted(roles({ proofer: findsUntil(3), orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      expect(stopped.says).toBe("The judgment after round 2 failed: its answer holds no judgment: no `aicd` block of it opens with `converging:`.");
      expect(stopped.stages.at(-1)).toMatchObject({ kind: "judgment", round: 2, state: "failed", failure: "its answer holds no judgment: no `aicd` block of it opens with `converging:`" });
      expect(existsSync(join(a.worktree, DECISIONS))).toBe(false);
      // The person's start is no answer to a judgment that gave none, so the orchestrator is asked again, and after round 3 once more.
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain).slice(3)).toEqual([["judgment", 2, "failed"], ["judgment", 2, "finished"], ["fix-pass", 2, "finished"], ["round", 3, "finished"], ["judgment", 3, "finished"], ["fix-pass", 3, "finished"], ["round", 4, "finished"], ["gate", 4, "finished"], ["inspection", 4, "finished"], ["pull-request", 4, "finished"]]);
      expect(started.map(({ role }) => role?.role).slice(3)).toEqual(["orchestrator", "orchestrator", "crafter", "proofer", "orchestrator", "crafter", "proofer", "inspector"]);
      // The judgment after round 3 is given the record of decisions, which the judgment after round 2 wrote, and the first judgment met none.
      expect(started[7]?.prompt).toContain(`- The decisions and the answers to hold to: \`${DECISIONS}\`\n`);
      expect(started[3]?.prompt).not.toContain("decisions.md");
      expect(recorded(a.worktree).decisions.map(({ id, kind, decided }) => [id, kind, decided])).toEqual([
        [1, "route", "The review rounds are converging after round 2, so the fix pass on its record runs."],
        [2, "route", "The review rounds are converging after round 3, so the fix pass on its record runs."],
      ]);
    });

    it("settles the round at the ceiling with every value offered and no judgment asked, then the round after it with `defer` alone, closes the deferred finding under the settlement's decision with its heavy line, and goes to the broad gate with no fix pass and no round, never stopping for a person's start (#538 scenarios 3, 4, 7 and 8)", async () => {
      const { adapter, started } = noted(roles({ proofer: findsUntil(9) }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, roundsCeiling: 2 });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(statesOf(c.messages, a.id)).not.toContain("stopped");
      expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["judgment", 2, "finished"], ["fix-pass", 2, "finished"], ["round", 3, "finished"], ["judgment", 3, "finished"], ["gate", 3, "finished"], ["inspection", 3, "finished"], ["pull-request", 3, "finished"]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "proofer", "orchestrator", "crafter", "proofer", "orchestrator", "inspector"]);
      expect(givenSettlement(started[3]?.prompt ?? "")).toEqual({ round: 2, open: [1], offered: ["fix", "reject", "defer"] });
      expect(givenSettlement(started[6]?.prompt ?? "")).toEqual({ round: 3, open: [1], offered: ["defer"] });
      expect(recorded(a.worktree).decisions.map(({ id, kind, decided, heavy, by }) => [id, kind, decided, heavy, by])).toEqual([
        [1, "route", "Round 2's open findings are settled: round-2#1 fix.", null, "orchestrator"],
        [2, "route", "Round 3's open findings are settled: round-3#1 defer.", "Finding round-3#1 stands open in the merged code unless the person acts on it: neither the code nor a policy settles it.", "orchestrator"],
      ]);
      const record = round(3, readFileSync(recordAt(a.worktree, 3), "utf8"));
      expect(record.findings.map(({ number, close }) => [number, close?.verdict, close?.home, close?.answer])).toEqual([[1, "deferred", "decision 2", "Finding 1's settlement stands on `frame/design.md`."]]);
      const commits = commitsAfterMain(a.worktree);
      const settled = commits.findIndex(({ subject }) => subject === "chore: record the orchestrator's judgment after round 3");
      expect(commits[settled]).toEqual({ subject: "chore: record the orchestrator's judgment after round 3", body: TRAILER, paths: [DECISIONS, `${DIRECTORY}/trail/rounds/round-3.md`] });
      expect(commits[settled + 1]?.subject).toBe("chore: record the broad gate's run");
      expect(status(a.worktree)).toEqual([]);
    });

    it("counts the rounds of a later part alone toward its ceiling: after the two rounds of the part before it, whose last a settlement ended, round 3 is judged and is settled for the answer no alone, round 4 is settled as the ceiling, and a check that fails after round 5 stops at a ceiling of 4 (S15 to S17 of #2010)", async () => {
      const orchestrator = (prompt: string): string => (givenSettlement(prompt) === null ? convergenceBlock("no", "Round 3 found what the first part's round found.") : settlementBlock(1, "fix", "The code shows it."));
      const { adapter, started } = noted(roles({ proofer: findsUntil(4), orchestrator }));
      const { c, workItems, made } = await standing(cleanups, ["Cleared work"], { world: givenBuilt, gateCommand: "exit 1", roleAdapter: adapter, roundsCeiling: 2 });
      const a = workItems[0]!;
      openLaterPart(made.repo, a);
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect(stagesOf(chain)).toEqual([["round", 3, "finished"], ["judgment", 3, "finished"], ["judgment", 3, "finished"], ["fix-pass", 3, "finished"], ["round", 4, "finished"], ["judgment", 4, "finished"], ["fix-pass", 4, "finished"], ["round", 5, "finished"], ["gate", 5, "failed"]]);
      expect(started.map(({ prompt }) => givenSettlement(prompt)?.round ?? null)).toEqual([null, null, 3, null, null, 4, null, null]);
      expect(started[2]?.prompt).not.toContain("A settlement stands after an earlier round");
      expect(givenSettlement(started[5]?.prompt ?? "")).toEqual({ round: 4, open: [1], offered: ["fix", "reject", "defer"] });
      expect(started[5]?.prompt).toContain("\nRound 4 is the ceiling of rounds, 4, so the rounds end in your settlement of its open findings:");
      expect(chain.says).toBe(`The broad gate failed: the command exited with code 1${FAILED_IN_WORKTREE}, and round 5 is at the ceiling of rounds, 4, or past it, so no fix pass is handed the failure.`);
    });

    it("has a crafter's two questions ruled on once the pass's record is committed: the one decided is a decision by orchestrator and the one whose answer leaves the machine a step left by orchestrator, both committed in the ruling's commit, and the chain goes on with no person's word to the fix pass on the same record (#55, Scope items 9 and 11, scenario 8)", async () => {
      const BASE = { asks: "Which base does the fix start from?", grounds: "No document names the base of a hotfix.", options: [["main", "The release's fixes are not in it."], ["release", "It merges late."]] as [string, string][], default: "main" };
      const PUSH = { asks: "May the pass push the branch?", grounds: "A push needs an approval." };
      let passes = 0;
      const crafter = (cwd: string, prompt: string): string | undefined => ((passes += 1) > 1 ? fixes(cwd, prompt) : undefined);
      // The answers are counted apart from the passes.
      let said = 0;
      const crafterSays = (): string => ((said += 1) === 1 ? `The pass met two questions.\n\n${askBlock(BASE)}\n${askBlock(PUSH)}` : "The fix pass is done.");
      const orchestrator = (prompt: string): string => {
        expect(givenQuestions(prompt)).toBe(2);
        return `${rulingBlock(1, "default", "The fix starts from main.", "The question's default.")}\n${rulingBlock(2, "step", null, "A push to a branch the person merges leaves the machine.", { does: "Push the branch for the review.", how: "`git push origin HEAD`" })}`;
      };
      const { adapter, started } = noted(roles({ crafter, crafterSays, orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["ruling", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]);
      expect(started[2]?.role).toEqual({ role: "orchestrator", stage: "judgment" });
      expect(started[2]?.prompt).toContain("- Who asks: the crafter, in the fix pass of round 1\n\nIts questions:\n\n1. Which base does the fix start from?\n");
      expect(started[2]?.prompt).toContain("   - Its default: `main`\n2. May the pass push the branch?\n");
      expect(recorded(a.worktree)).toMatchObject({
        decisions: [{ id: 3, kind: "default", decided: "The fix starts from main.", grounds: "On question 1: The question's default.", heavy: null, by: "orchestrator", state: { is: "decided" } }],
        questions: [],
        steps: [{ id: 4, does: "Push the branch for the review.", how: "`git push origin HEAD`", grounds: "On question 2: A push to a branch the person merges leaves the machine.", by: "orchestrator", state: "left" }],
        refusals: [],
      });
      expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "orchestrator", "crafter", "proofer", "inspector"]);
      expect(started[3]?.prompt).toContain(`- The round record: \`${DIRECTORY}/trail/rounds/round-1.md\`\n- Its open findings: 1\n- For each fix you make, the pass owes, by \`skills/implement/fix-pass.md\` *${FIX_CLASS_SECTION}*,`);
      expect(started[3]?.prompt).toContain(`fixes a race or leaves a mutant that survives\n- The decisions and the answers to hold to: \`${DECISIONS}\`\n`);
      // The ruling's commit holds the decision and the step, so the second pass read both in a committed record.
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(2)).toEqual(["chore: record review round 1", "chore: record the fix pass of round 1", "chore: record the orchestrator's judgment after round 1", "fix: end the greeting", "chore: record the fix pass of round 1", "chore: record review round 2", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
      // The first pass closed nothing, so its commit holds its questions alone.
      expect(commitsAfterMain(a.worktree)[3]?.paths).toEqual([DECISIONS]);
      expect(commitsAfterMain(a.worktree)[4]).toEqual(JUDGMENT(1));
      expect(c.workItem(a.id)?.steps).toMatchObject([{ id: 4, state: "left" }]);
      expect(status(a.worktree)).toEqual([]);
    });

    it("has a build's question ruled on where its stage left no phase record: its questions alone are committed and it does not fail, the ruling runs as a stage of round 0 whose prompt names the build of the phase, its decision is committed, and the same phase is built again by a fresh session (scenario 11 of #54)", async () => {
      const GREETING = { asks: "Which greeting does part 1 print?", grounds: "The frame names none.", options: [["hello", "The README's."]] as [string, string][], default: "hello" };
      let said = 0;
      const crafterSays = (): string => ((said += 1) === 1 ? `The build met one question.\n\n${askBlock(GREETING)}` : "The phase is built.");
      let built = 0;
      const crafter = (cwd: string, prompt: string): void => {
        if ((built += 1) > 1) builds(cwd, prompt);
      };
      const { adapter, started } = noted(roles({ proofer: (given) => roundRecord(given.heading, given.target), crafter, crafterSays }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      const framed = framedForBuild(a, planOf([""]));
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["build", 1, "finished"], ["ruling", 0, "finished"], ["build", 1, "finished"], ["round", 1, "finished"]]);
      expect(started.map(({ role }) => role)).toEqual([{ role: "crafter", stage: "build" }, { role: "orchestrator", stage: "judgment" }, { role: "crafter", stage: "build" }, { role: "proofer", stage: "round" }]);
      expect(started[1]?.prompt.split("\n")[0]).toBe(`The judgment during the build of phase 1 of the work item \`${NAME}\`, in its worktree \`${a.worktree}\`. Every path below is from that worktree's top.`);
      expect(started[1]?.prompt).toContain("- Who asks: the crafter, in the build of phase 1\n\nIts question:\n\n1. Which greeting does part 1 print?\n");
      expect(recorded(a.worktree).decisions).toMatchObject([{ id: 2, kind: "answered", decided: "The frame answers question 1.", by: "orchestrator", state: { is: "decided" } }]);
      // The asking stage committed its question alone: the ruling's commit follows that, and the phase's commits follow the ruling's.
      expect(git(a.worktree, "log", "--format=%s", `${framed}..HEAD`).trim().split("\n").reverse()).toEqual(["chore: record the questions a stage asked", "chore: record the orchestrator's judgment during the build of phase 1", "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
      expect(status(a.worktree)).toEqual([]);
    });

    it("goes on after a ruling during the build that took the choice easiest to undo: the build that asked left a file outside the directory, the chain builds the same phase again with no person's word, and that phase's prompt names the file as a draft, which the next session keeps (scenario 11 of #54, round 1 finding 4; #55, scenario 8)", async () => {
      const GREETING = { asks: "Which greeting does part 1 print?", grounds: "The frame names none." };
      let said = 0;
      const crafterSays = (): string => ((said += 1) === 1 ? `The build met one question.\n\n${askBlock(GREETING)}` : "The phase is built.");
      let built = 0;
      const crafter = (cwd: string, prompt: string): void => {
        if ((built += 1) === 1) return write(cwd, "src/draft.ts", "export const draft = 1;\n");
        git(cwd, "add", "--", "src/draft.ts");
        git(cwd, "commit", "--quiet", "-m", "feat: keep the draft");
        builds(cwd, prompt);
      };
      const orchestrator = (): string => rulingBlock(1, "chosen", "Part 1 prints hello.", "No document names the greeting, and hello is the choice easiest to undo.");
      const { adapter, started } = noted(roles({ proofer: (given) => roundRecord(given.heading, given.target), crafter, crafterSays, orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a, planOf([""]));
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["build", 1, "finished"], ["ruling", 0, "finished"], ["build", 1, "finished"], ["round", 1, "finished"]]);
      expect(started[2]?.prompt).toContain(["These paths held a change no commit holds before this stage began. An earlier stage may have left them, and so may the person, and no party has read them. Read each. Keep the change where it belongs to this stage's work, and undo it where it is plainly an earlier stage's draft you do not keep. Leave any other as it stands: undo no change and delete no file you cannot tell is an earlier stage's, and name each you left in your final message. Owlery commits no record of this stage while one outside the work item's directory is left, and the chain then stops on it for the person.", "- `src/draft.ts`"].join("\n"));
      expect(recorded(a.worktree).decisions).toMatchObject([{ id: 2, kind: "chosen", decided: "Part 1 prints hello.", heavy: null, by: "orchestrator" }]);
      // The ruling's commit is Owlery's within the phase, so the build's check of the records does not read it as the crafter's.
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(-6)).toEqual(["chore: record the questions a stage asked", "chore: record the orchestrator's judgment during the build of phase 1", "feat: keep the draft", "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
      expect(status(a.worktree)).toEqual([]);
    });

    it("has a proofer's question ruled on before the fix pass, from the blocks above its record alone, and asks for the judgment of convergence all the same where the round is round 2: a judgment on a question is none of convergence, and the ledger names the ruling's session apart from the judgment's, though both run as the orchestrator's one pair", async () => {
      const ASKS = askBlock({ asks: "Is the greeting's language in scope?", grounds: "The frame names no language." });
      const proofer = (given: { round: number; heading: string; target: string }): string => (given.round === 2 ? `${ASKS}\n${findsUntil(2)(given)}` : findsUntil(2)(given));
      const orchestrator = (prompt: string): string => (givenQuestions(prompt) === 0 ? convergenceBlock("yes") : rulingBlock(1, "scope", "The greeting stays in English.", "The frame's scope names no other language."));
      const { adapter, started } = noted(roles({ proofer, orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["ruling", 2, "finished"], ["judgment", 2, "finished"], ["fix-pass", 2, "finished"], ["round", 3, "finished"], ["gate", 3, "finished"], ["inspection", 3, "finished"], ["pull-request", 3, "finished"]]);
      expect(started[3]?.prompt).toContain("- Who asks: the proofer, in review round 2\n\nIts question:\n\n1. Is the greeting's language in scope?\n");
      expect(givenQuestions(started[4]?.prompt ?? "1. ")).toBe(0);
      expect(recorded(a.worktree).decisions.map(({ kind, decided, by }) => [kind, decided, by])).toEqual([
        ["scope", "The greeting stays in English.", "orchestrator"],
        ["route", "The review rounds are converging after round 2, so the fix pass on its record runs.", "orchestrator"],
      ]);
      // The record the daemon wrote is the answer from its heading on: the question above it is no part of it.
      expect(readFileSync(recordAt(a.worktree, 2), "utf8").startsWith(`${HEADING(2)}\n`)).toBe(true);
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(5, 8)).toEqual(["chore: record review round 2", "chore: record the orchestrator's judgment after round 2", "chore: record the orchestrator's judgment after round 2"]);
      const ledger = await c.asked({ type: "readLedger", requestId: 2, workItemId: a.id });
      expect(ledger.type === "ledger" ? ledger.entries.filter(({ stage }) => stage?.role === "orchestrator").map(({ stage, chain }) => [stage, chain]) : ledger).toEqual([
        [{ role: "orchestrator", stage: "judgment" }, { kind: "ruling", round: 2 }],
        [{ role: "orchestrator", stage: "judgment" }, { kind: "judgment", round: 2 }],
      ]);
    });

    it("fails the stage whose asks block the reader refuses, and the judgment whose answer rules on no question: the chain stops with which, and nothing is parked or decided", async () => {
      const broken = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ crafter: () => undefined, crafterSays: () => "```iadd\nasks: May it?\n```\n" }) });
      expect(await broken.c.startChain(1)).toBe("done");
      expect((await broken.c.chain(1, "stopped")).says).toBe("The fix pass of round 1 failed: the reader refuses line 1 of its answer's question: the question block holds no `grounds:` line, and it holds one.");

      const unruled = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ crafter: () => undefined, crafterSays: () => askBlock({ asks: "May it?", grounds: "No document says." }), orchestrator: () => "It may." }) });
      expect(await unruled.c.startChain(1)).toBe("done");
      const chain = await unruled.c.chain(1, "stopped");
      expect(chain.says).toBe("The ruling after round 1 failed: its answer holds no ruling on question 1: no `aicd` block of it opens with `rules: 1 `.");
      expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["ruling", 1, "failed"]]);
      const { stageQuestions, questions, decisions, steps } = recorded(unruled.workItems[0]!.worktree);
      expect([stageQuestions.map(({ asks }) => asks), questions, decisions, steps]).toEqual([["May it?"], [], [], []]);
    });

    it("stops a parked chain that cannot go on once its question is answered, with what refuses the start, and a later start runs it: each state the chain takes holds the daemon's time when it took it, whenever its newest stage ended", async () => {
      let clock = NOW;
      let passes = 0;
      const crafter = (cwd: string, prompt: string): string | undefined => {
        // During the first pass Owlery's own writer leaves an open question in the record, as a park of an earlier build left one, which the ruling's commit carries. One the session wrote itself would be put back.
        if ((passes += 1) === 1) {
          writeRecord(cwd, join(cwd, DIRECTORY), (text) => withQuestion(text, { asks: "May the pass push the branch?", grounds: "A push needs an approval.", by: "crafter" }));
          return undefined;
        }
        const said = fixes(cwd, prompt);
        // The second pass takes ten minutes, so the chain rests later than it started.
        clock = NOW + 110 * 60_000;
        return said;
      };
      let said = 0;
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork,
        roleAdapter: roles({ crafter, crafterSays: () => ((said += 1) === 1 ? askBlock({ asks: "Which base does the fix start from?", grounds: "No document names it." }) : "Done."), orchestrator: () => rulingBlock(1, "chosen", "The fix starts from main.", "The choice easiest to undo.") }),
        now: () => clock,
      });
      const a = stood.workItems[0]!;
      expect(await stood.c.startChain(a.id)).toBe("done");
      expect((await stood.c.chain(a.id, "parked")).since).toBe(NOW);
      // The person answers an hour and a half after the ruling's stage ended.
      clock = NOW + 90 * 60_000;
      // A file no commit holds, outside the work item's directory: a round reads a committed tree.
      write(a.worktree, "loose.txt", "loose\n");
      stood.c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 1, answer: "It may not." }] });
      const stopped = await stood.c.chain(a.id, "stopped");
      expect(stopped.says).toBe("The chain did not go on after the answers. The worktree holds a change no commit holds, at loose.txt. A round reads a committed tree: commit the change or remove it first.");
      expect(stopped.stages.length).toBe(3);
      expect([stopped.stages.at(-1)?.endedAt, stopped.since]).toEqual([NOW, NOW + 90 * 60_000]);
      rmSync(join(a.worktree, "loose.txt"));
      clock = NOW + 100 * 60_000;
      expect(await stood.c.startChain(a.id)).toBe("done");
      const cleared = await stood.c.chain(a.id, "rested");
      expect(stagesOf(cleared).slice(3)).toEqual([["fix-pass", 1, "finished"], ["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]);
      expect(cleared.since).toBe(NOW + 110 * 60_000);
      // While it ran, each start's chain was running since that start: the first, and the person's after the stop.
      const ran = stood.c.messages.flatMap((message) => (message.type === "inbox" ? message.workItems : [])).flatMap((item) => (item.id === a.id && item.chain?.state === "running" ? [item.chain.since] : []));
      expect([...new Set(ran)]).toEqual([NOW, NOW + 100 * 60_000]);
    });

    it("takes in a decision the person reversed: a start on a cleared chain runs a fix pass whose prompt holds the decision and the message, the decision reads applied with the commit the pass names in the commit after the pass, and a verifying round, the broad gate and a second run of the inspector follow", async () => {
      const { adapter, started } = noted(roles({ proofer: (given) => (given.round < 3 ? proofs(given) : roundRecord(given.heading, given.target)) }));
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = stood.workItems[0]!;
      expect(await stood.c.startChain(a.id)).toBe("done");
      await stood.c.chain(a.id, "rested");
      expect(stood.d.decided(a.id, { kind: "default", says: "Start from main.", grounds: "The default base.", by: "orchestrator" })).toMatchObject({ id: 1 });
      stood.c.send({ type: "reverseDecision", requestId: 2, workItemId: a.id, decisionId: 1, message: "Start from the release branch." });
      await stood.c.message("done", (m) => m.requestId === 2);

      expect(await stood.c.startChain(a.id)).toBe("done");
      const chain = await stood.c.until(() => {
        const found = stood.c.workItem(a.id)?.chain;
        return found?.state === "rested" && found.stages.length === 11 ? found : undefined;
      });
      expect(stagesOf(chain).slice(3)).toEqual([["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"], ["fix-pass", 2, "finished"], ["round", 3, "finished"], ["gate", 3, "finished"], ["inspection", 3, "finished"], ["pull-request", 3, "finished"]]);
      expect(started[4]?.prompt).toContain('- Its open findings: none\n- The decisions the person reversed. For each, do what the person says, and say in your answer what became of it:\n  - decision 1, "Start from main.": the person says "Start from the release branch."\n');
      const commits = commitsAfterMain(a.worktree);
      expect(commits.slice(-6)).toEqual([
        { subject: "chore: record the person's reversal of decision 1", body: TRAILER, paths: [DECISIONS] },
        { subject: "fix: end the greeting", body: "", paths: ["feature.txt"] },
        // The pass's session is the case's fifth, after two proofers, a crafter and an inspector.
        { subject: "chore: record the fix pass of round 2", body: `${TRAILER}\nAICD-Built-By: fake-5`, paths: [DECISIONS] },
        { subject: "chore: record review round 3", body: TRAILER, paths: [`${DIRECTORY}/trail/rounds/round-3.md`] },
        { subject: "chore: record the broad gate's run", body: TRAILER, paths: [`${DIRECTORY}/trail/gate.md`] },
        VERDICT_COMMIT,
      ]);
      // The second verdict names both fix passes' sessions among the builders, in the order of their commits, and the first verdict stands above it unchanged.
      const inspection = readFileSync(join(a.worktree, DIRECTORY, "inspection.md"), "utf8");
      expect(inspection).toContain("\nbuilt-by: the session, fake-2\ninspected-by: fake-4\n");
      expect(inspection).toContain("\n## Run 2\n");
      expect(inspection).toContain("\nbuilt-by: the session, fake-2, fake-5\ninspected-by: fake-7\n");
      const [fix, pass] = git(a.worktree, "log", "--format=%H", "-5").trim().split("\n").reverse() as [string, string, string, string, string];
      expect(git(a.worktree, "show", `${pass}:${DECISIONS}`)).toContain(`state: applied ${fix}\nreversal: Start from the release branch.\n`);
      expect(recorded(a.worktree).decisions).toMatchObject([{ id: 1, state: { is: "applied", commit: fix, message: "Start from the release branch." } }]);
      expect(stood.c.workItem(a.id)?.decisions).toMatchObject([{ id: 1, state: "applied", landed: fix }]);
      expect(status(a.worktree)).toEqual([]);
    });

    it("keeps each call a role's rule refused with its stage and in the work item's records: a proofer's write is refused and its command, which the sandbox bounds, is allowed, the round counts one, and trail/refusals.md holds a row for each refused call with the tool and the rule and no text of the call, committed with the stage's record (#127)", async () => {
      const refusedCalls = (_prompt: string, role?: { role: string }) => {
        if (role?.role === "proofer") return [{ tool: "Write", action: "write" as const, path: "notes.md", text: "notes.md" }, { tool: "Bash", action: "run" as const, path: null, text: "rm -rf build" }];
        return role?.role === "crafter" ? [{ tool: "Write", action: "write" as const, path: "../outside.txt", text: "../outside.txt" }, { tool: "WebFetch", action: "other" as const, path: null, text: '{"url":"https://example.com/owl"}' }] : [];
      };
      let rounds = 0;
      const proofer = (given: { round: number; heading: string; target: string }): string => ((rounds += 1), proofs(given));
      // Only round 1 and the fix pass ask: round 2 asks for nothing.
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer }, { asks: (prompt, role) => (rounds > 0 && role?.role === "proofer" ? [] : refusedCalls(prompt, role)) }) });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(chain.stages.map(({ kind, refusals }) => [kind, refusals])).toEqual([["round", 1], ["fix-pass", 2], ["round", 0], ["gate", 0], ["inspection", 0], ["pull-request", 0]]);
      const refusals = `${DIRECTORY}/trail/refusals.md`;
      const head = [`# Refused calls: ${NAME}`, "", "| Stage | Role | Tool | What the call does | Rule |", "|---|---|---|---|---|"];
      const rows = ["| round 1 | proofer | Write | writes a file | no-write |", "| fix pass 1 | crafter | Write | writes a file | outside-worktree |", "| fix pass 1 | crafter | WebFetch | something else | other |"];
      const text = readFileSync(join(a.worktree, refusals), "utf8");
      expect(text.split("\n")).toEqual([...head, ...rows, ""]);
      for (const called of ["notes.md", "rm -rf", "outside.txt", "example.com"]) expect(text, called).not.toContain(called);
      const record = (round: number): string => `${DIRECTORY}/trail/rounds/round-${String(round)}.md`;
      expect(commitsAfterMain(a.worktree).slice(2)).toEqual([
        { subject: "chore: record review round 1", body: TRAILER, paths: [record(1), refusals].sort() },
        { subject: "fix: end the greeting", body: "", paths: ["feature.txt"] },
        { subject: "chore: record the fix pass of round 1", body: `${TRAILER}\nAICD-Built-By: fake-2`, paths: [record(1), refusals].sort() },
        { subject: "chore: record review round 2", body: TRAILER, paths: [record(2)] },
        { subject: "chore: record the broad gate's run", body: TRAILER, paths: [`${DIRECTORY}/trail/gate.md`] },
        // The inspector's session was refused no call, so the verdict's commit carries no row.
        VERDICT_COMMIT,
      ]);
      const [first] = git(a.worktree, "log", "--reverse", "--format=%H", "--", refusals).trim().split("\n");
      expect(git(a.worktree, "show", `${first ?? ""}:${refusals}`).split("\n")).toEqual([...head, ...rows.slice(0, 1), ""]);
      expect(status(a.worktree)).toEqual([]);
      expect(existsSync(join(a.worktree, "notes.md"))).toBe(false);
    });
  });
});

// The standing reads the record of decisions from the worktree and the round records at the head, so a settlement decided and not yet committed is none.
describe("a decision whose commit failed", () => {
  const recordAtHead = (worktree: string) => readDecisionRecord(git(worktree, "show", `HEAD:${DIRECTORY}/decisions.md`));
  const rested = async (c: Awaited<ReturnType<typeof standing>>["c"], id: number) =>
    c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain !== undefined && chain !== null && chain.state !== "running" ? chain : undefined;
    });

  it("stays in the record of decisions where it is a settlement, and the next start commits it with its `heavy:` line and the close it gives, and asks no second one (#1942 S11)", async () => {
    let answers = 0;
    const orchestrator = (prompt: string): string => (prompt.startsWith("The settlement after") ? settlementBlock(1, (answers += 1) === 1 ? "defer" : "reject", `Answer ${String(answers)}.`) : judges(prompt));
    const proofer = (given: { round: number; heading: string; target: string }): string => (given.round === 1 ? proofs(given) : roundRecord(given.heading, given.target, given.round <= 2 ? [1] : [], [`round-${String(given.round - 1)}#1`]));
    const { adapter } = noted(roles({ proofer, orchestrator }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, roundsCeiling: 2 });
    const a = workItems[0]!;
    refuseOnce(a.worktree, "chore: record the orchestrator's judgment after round 2");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toContain("was written and not committed");
    const HEAVY = "Finding round-2#1 stands open in the merged code unless the person acts on it: neither the code nor a policy settles it.";
    const settled = [[1, "Round 2's open findings are settled: round-2#1 defer.", HEAVY]];
    expect(readDecisionRecord(readFileSync(join(a.worktree, DIRECTORY, "decisions.md"), "utf8")).decisions.map(({ id, decided, heavy }) => [id, decided, heavy])).toEqual(settled);
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    await rested(c, a.id);
    expect(recordAtHead(a.worktree).decisions.map(({ id, decided, heavy }) => [id, decided, heavy])).toEqual(settled);
    expect(answers).toBe(1);
    expect(round(2, git(a.worktree, "show", `HEAD:${DIRECTORY}/trail/rounds/round-2.md`)).findings.map(({ close }) => [close?.verdict, close?.home])).toEqual([["deferred", "decision 1"]]);
  });

  it("stays in the record where it is the ruling on a proofer's question, and the next start commits it once and asks for no second (#538 round 1, finding 1)", async () => {
    const proofer = (given: { round: number; heading: string; target: string }): string => {
      const found = given.round === 1 ? proofs(given) : roundRecord(given.heading, given.target, given.round <= 2 ? [1] : [], [`round-${String(given.round - 1)}#1`]);
      return given.round === 2 ? `${askBlock({ asks: "Is the greeting's language in scope?", grounds: "The frame names no language." })}\n${found}` : found;
    };
    const orchestrator = (prompt: string): string => (givenQuestions(prompt) === 0 ? convergenceBlock("yes") : rulingBlock(1, "scope", "The greeting stays in English.", "The frame's scope names no other language."));
    const { adapter } = noted(roles({ proofer, orchestrator }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    refuseOnce(a.worktree, "chore: record the orchestrator's judgment after round 2");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toContain("was written and not committed");
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    await rested(c, a.id);
    expect(recordAtHead(a.worktree).decisions.map(({ kind, decided }) => [kind, decided])).toEqual([
      ["scope", "The greeting stays in English."],
      ["route", "The review rounds are converging after round 2, so the fix pass on its record runs."],
    ]);
  });

  it("stays in the record where it is the ruling on an inspector's question, and the next start commits it and rules on that question no second time, so each question holds one decision and one is carried (#1942 S11)", async () => {
    const question = (run: number): string => `Does run ${String(run)} read the frame as the build does?`;
    const inspector = (given: { run: number; heading: string; target: string }): string => runSection(given, given.run <= 3 ? `undecided question: ${question(given.run)}` : "cleared");
    const orchestrator = (prompt: string): string => (prompt.includes("step or defer>") ? deferBlock(1, "Neither the frame nor a policy says.") : judges(prompt));
    const { adapter, started } = noted(roles({ proofer: clean, inspector, orchestrator }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    refuseOnce(a.worktree, "chore: record the orchestrator's ruling on the inspector's question");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toContain("was written and not committed");
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    await rested(c, a.id);
    expect(recordAtHead(a.worktree).decisions.map(({ id, kind }) => [id, kind])).toHaveLength(3);
    expect(recordAtHead(a.worktree).decisions.filter(({ decided }) => decided.startsWith("The inspector's question is carried to the person: "))).toHaveLength(1);
    // One session for each of the three questions, the one whose ruling's commit failed among them.
    expect(started.filter(({ role }) => role?.role === "orchestrator")).toHaveLength(3);
  });
});

describe("the weighing of a round's open `should` findings (#1790)", () => {
  const DECISIONS = `${DIRECTORY}/decisions.md`;
  const RECORD = `${DIRECTORY}/trail/rounds/round-1.md`;
  const recordAtHead = (worktree: string) => readDecisionRecord(git(worktree, "show", `HEAD:${DECISIONS}`));
  const closesAt = (worktree: string, commit = "HEAD") => round(1, git(worktree, "show", `${commit}:${RECORD}`)).findings.map(({ number, close }) => [number, close?.verdict ?? null, close?.home ?? null]);
  /** A proofer whose round 1 holds the findings given, each of `should` a `should`, and whose round 2 confirms the fix of each of `fixed` and finds nothing. */
  const finds = (findings: number[], should: number[], fixed: number[] = []) => (given: { round: number; heading: string; target: string }): string => (given.round === 1 ? linedRecord(given.heading, given.target, findings, { should }) : roundRecord(given.heading, given.target, [], fixed.map((finding) => `round-1#${String(finding)}`)));

  it("sends a `should` weighed `follow-up` to an issue with no fix pass and no further round: the close, the decision and the filing step stand in one commit, and the gate follows (S1)", async () => {
    const { adapter, started } = noted(roles({ proofer: finds([1], [1]), orchestrator: (prompt) => (givenWeighing(prompt) === null ? judges(prompt) : settlementBlock(1, "follow-up", "Its fix changes a stored file.")) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 1, "finished"], ["judgment", 1, "finished"], ["gate", 1, "finished"], ["inspection", 1, "finished"], ["pull-request", 1, "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "orchestrator", "inspector"]);
    expect(givenWeighing(started[1]?.prompt ?? "")).toEqual({ round: 1, asked: [1], others: [] });
    // The bound the prompt names is the one the repository's config sets.
    expect(started[1]?.prompt).toContain(`with fewer than ${String(WORLD_BOUND)} added and deleted lines in it.`);
    const record = recordAtHead(a.worktree);
    expect(record.decisions.map(({ id, kind, decided, grounds, heavy, by }) => [id, kind, decided, unnamed(grounds), heavy, by])).toEqual([[1, "route", "Round 1's open `should` findings are weighed: round-1#1 follow-up.", "On round 1's record at blob <id>: round-1#1: Its fix changes a stored file.", null, "orchestrator"]]);
    expect(record.steps.map(({ does, by, state }) => [does, by, state])).toEqual([["File one follow-up issue for each open `should` of round 1 that goes to one: round-1#1.", "owlery", "left"]]);
    expect(closesAt(a.worktree)).toEqual([[1, "deferred", "decision 1"]]);
    const commits = commitsAfterMain(a.worktree);
    const at = commits.findIndex(({ subject }) => subject === "chore: record review round 1");
    expect(commits[at + 1]).toEqual({ subject: "chore: record the orchestrator's judgment after round 1", body: TRAILER, paths: [DECISIONS, RECORD] });
    expect(commits[at + 2]?.subject).toBe("chore: record the broad gate's run");
    expect(status(a.worktree)).toEqual([]);
  });

  it("gives the fix pass the `must` and each `should` weighed `fix`, with a `should` weighed `follow-up` closed before the pass starts (S4)", async () => {
    const { adapter, started } = noted(roles({ proofer: finds([1, 2, 3], [2, 3], [1, 2]), orchestrator: (prompt) => (givenWeighing(prompt) === null ? judges(prompt) : `${settlementBlock(3, "follow-up")}\n${settlementBlock(2, "fix")}`) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(started.map(({ role }) => role?.role).slice(0, 3)).toEqual(["proofer", "orchestrator", "crafter"]);
    expect(givenWeighing(started[1]?.prompt ?? "")).toEqual({ round: 1, asked: [2, 3], others: [1] });
    expect(givenFix(started[2]?.prompt ?? "").open).toEqual([1, 2]);
    const weighedAt = git(a.worktree, "log", "--format=%H", "--grep", "^chore: record the orchestrator's judgment after round 1$").trim();
    expect(closesAt(a.worktree, weighedAt)).toEqual([[1, null, null], [2, null, null], [3, "deferred", "decision 1"]]);
    expect(closesAt(a.worktree)).toEqual([[1, "fixed", null], [2, "fixed", null], [3, "deferred", "decision 1"]]);
  });

  /** A record's text with the finding given located at a file of the work item's records in place of `feature.txt`. */
  const NOTES = `${DIRECTORY}/notes.md`;
  const inRecords = (text: string, finding: number): string => text.replace(`location: \`feature.txt:${String(finding)}\``, `location: \`${NOTES}:1\``);

  it("gives the fix pass a `should` in the records alone with no question about it, tells the pass the grounds of each finding weighed `fix`, and asks neither a weighing nor a judgment of convergence after a round that leaves nothing else open (S5)", async () => {
    const proofer = (given: { round: number; heading: string; target: string }): string => {
      if (given.round === 1) return inRecords(linedRecord(given.heading, given.target, [1, 2, 3], { should: [2, 3] }), 3);
      if (given.round === 2) return inRecords(linedRecord(given.heading, given.target, [1], { should: [1], confirms: ["round-1#1", "round-1#2", "round-1#3"] }), 1);
      return clean(given);
    };
    const crafter = (cwd: string, prompt: string): string => {
      const { open } = givenFix(prompt);
      // The pass on round 2 changes the records alone; the pass on round 1 changes both.
      if (open.length > 1) write(cwd, "feature.txt", "A greeting.\n");
      write(cwd, NOTES, `The notes after the pass on ${String(open.length)}.\n`);
      const fix = commitAll(cwd, "fix: end the greeting and the notes");
      return open.map((finding) => closesBlock(finding, `fixed ${fix}`)).join("\n");
    };
    const { adapter, started } = noted(roles({ proofer, crafter }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, round }) => [kind, round]).slice(0, 6)).toEqual([["round", 1], ["judgment", 1], ["fix-pass", 1], ["round", 2], ["fix-pass", 2], ["gate", 2]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "orchestrator", "crafter", "proofer", "crafter", "inspector"]);
    expect(givenWeighing(started[1]?.prompt ?? "")).toEqual({ round: 1, asked: [2], others: [1] });
    expect(started[1]?.prompt).toContain("which Owlery gives the fix pass itself, so you weigh none of it: 3\n");
    const OWN = "a `should` located in the work item's records alone, whose fix owes no review round; Owlery gives it to the fix pass.";
    expect(started[2]?.prompt).toContain(`\n- The weighing of the round's open \`should\` findings, decision 1, left these to fix, each with its grounds:\n  - finding 2: Finding 2's fix is one line, which a case holds.\n  - finding 3: ${OWN}\n`);
    expect(started[4]?.prompt).toContain(`decision 2, left these to fix, each with its grounds:\n  - finding 1: ${OWN}\n`);
    const record = recordAtHead(a.worktree);
    expect(record.decisions.map(({ id, decided, by }) => [id, decided, by])).toEqual([
      [1, "Round 1's open `should` findings are weighed: round-1#2 fix and round-1#3 fix.", "orchestrator"],
      [2, "Round 2's open `should` findings are weighed: round-2#1 fix.", "owlery"],
    ]);
    expect(record.steps).toEqual([]);
  });

  it("sorts the `should` findings sent on by what the orchestrator says each costs: one step files an issue for the one that loses work and one keeps the convenience in the list, beside the decision and the closes, in one commit (#2015 S14)", async () => {
    const orchestrator = (prompt: string): string => (givenWeighing(prompt) === null ? judges(prompt) : `${settlementBlock(1, "follow-up", "Its fix changes a stored file.", "loses")}\n${settlementBlock(2, "follow-up", "Its fix moves a label.", "convenience")}`);
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: finds([1, 2], [1, 2]), orchestrator }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const record = recordAtHead(a.worktree);
    expect(record.decisions.map(({ decided, grounds }) => [decided, unnamed(grounds)])).toEqual([["Round 1's open `should` findings are weighed: round-1#1 follow-up and round-1#2 follow-up.", "On round 1's record at blob <id>: round-1#1: Its fix changes a stored file.; round-1#2: Its fix moves a label. What each finding put off costs a person: round-1#1 `loses`, round-1#2 `convenience`."]]);
    expect(record.steps.map(({ does, by, state }) => [does, by, state])).toEqual([
      ["File one follow-up issue for each open `should` of round 1 that goes to one: round-1#1.", "owlery", "left"],
      ["Kept in the list, each open `should` of round 1 that costs a convenience: round-1#2.", "owlery", "left"],
    ]);
    expect(closesAt(a.worktree)).toEqual([[1, "deferred", "decision 1"], [2, "deferred", "decision 1"]]);
    const commits = commitsAfterMain(a.worktree);
    const at = commits.findIndex(({ subject }) => subject === "chore: record review round 1");
    expect(commits.slice(at + 1, at + 3).map(({ subject, paths }) => [subject, paths.includes(DECISIONS)])).toEqual([["chore: record the orchestrator's judgment after round 1", true], ["chore: record the broad gate's run", false]]);
    expect(status(a.worktree)).toEqual([]);
  });

  it("puts every `should` off itself, with no fix pass and no further round, where the route takes no inspection and the round leaves nothing else open, and asks the orchestrator what each costs and nothing more (S5, #2015 S16)", async () => {
    const proofer = (given: { heading: string; target: string }): string => inRecords(linedRecord(given.heading, given.target, [1, 2], { should: [1, 2] }), 2);
    const orchestrator = (prompt: string): string => (givenCosts(prompt) === null ? judges(prompt) : `${metBlock("The orchestrator's finding.", "loses")}\n${settlementBlock(2, "follow-up", "The note is hard to find.", "convenience")}`);
    const { adapter, started } = noted(roles({ proofer, orchestrator }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, REVIEW_ALONE));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 1, "finished"], ["judgment", 1, "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "orchestrator"]);
    expect([givenCosts(started[1]?.prompt ?? ""), givenWeighing(started[1]?.prompt ?? "")]).toEqual([{ round: 1, putOff: [1, 2] }, null]);
    expect(started[1]?.prompt).toContain("and the work item's route takes no inspection, so every fix would owe a review round.");
    const record = recordAtHead(a.worktree);
    expect(record.decisions.map(({ decided, by }) => [decided, by])).toEqual([["Round 1's open `should` findings are weighed: round-1#1 follow-up and round-1#2 follow-up.", "owlery"]]);
    // The answer said nothing of finding 1, so an issue is filed for it.
    expect(record.steps.map(({ does, by, state }) => [does, by, state])).toEqual([
      ["File one follow-up issue for each open `should` of round 1 that goes to one: round-1#1.", "owlery", "left"],
      ["Kept in the list, each open `should` of round 1 that costs a convenience: round-1#2.", "owlery", "left"],
      ["File an issue for a finding outside this work: The orchestrator's finding.", "orchestrator", "left"],
    ]);
    expect(closesAt(a.worktree)).toEqual([[1, "deferred", "decision 1"], [2, "deferred", "decision 1"]]);
    expect(status(a.worktree)).toEqual([]);
  });

  it.each(["does not start", "fails after it said a cost"])("files an issue for each `should` it puts off itself where the session asked what they cost %s, and the chain ends as it does with an answer (#2015 S16, S17)", async (how) => {
    const adapter = roles({ proofer: finds([1, 2], [1, 2]), orchestrator: () => settlementBlock(2, "follow-up", "The note is hard to find.", "convenience") });
    const silent: typeof adapter = {
      ...adapter,
      start: (options, listener) => {
        if (options.role?.role !== "orchestrator") return adapter.start(options, listener);
        return how === "does not start" ? Promise.reject(new Error("the agent did not start")) : adapter.start(options, (event) => listener(event.type === "result" ? { ...event, isError: true } : event));
      },
    };
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: silent });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, REVIEW_ALONE));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, state, failure }) => [kind, state, failure])).toEqual([["round", "finished", null], ["judgment", "finished", null]]);
    expect(recordAtHead(a.worktree).steps.map(({ does, by, state }) => [does, by, state])).toEqual([["File one follow-up issue for each open `should` of round 1 that goes to one: round-1#1 and round-1#2.", "owlery", "left"]]);
  });

  it.each(["the usage limit", "a person"])("puts nothing off where %s ended the session asked what it costs, as in any judgment (#2015 S16)", async (by) => {
    const isOrchestrator = (role?: { role: string }): boolean => role?.role === "orchestrator";
    let release: () => void = () => undefined;
    const open = new Promise<void>((resolve) => {
      release = resolve;
    });
    cleanups.push(() => release());
    const roleAdapter = roles({ proofer: finds([1, 2], [1, 2]) }, by === "a person" ? { work: (_cwd, _prompt, role) => (isOrchestrator(role) ? open : undefined) } : { limitEnd: (_prompt, role) => (isOrchestrator(role) ? { status: "reached", used: 1, resetsAt: NOW + 3_600_000, window: "five_hour" } : null) });
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, REVIEW_ALONE));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await c.startChain(a.id)).toBe("done");
    if (by === "a person") {
      const { headless } = await c.message("headless", (m) => m.headless.workItemId === a.id && m.headless.role?.role === "orchestrator");
      c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
    }
    const chain = await c.chain(a.id, by === "a person" ? "stopped" : "rested");
    expect([chain.waits, chain.stages.at(-1)?.kind, chain.stages.at(-1)?.state]).toEqual([by === "a person" ? undefined : "usage", "judgment", "failed"]);
    expect(existsSync(join(a.worktree, DECISIONS))).toBe(false);
  });

  it("tells the orchestrator that every fix owes a round where the route takes no inspection and a `must` is open beside the `should` (S5)", async () => {
    const { adapter, started } = noted(roles({ proofer: finds([1, 2], [2], [1, 2]) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, REVIEW_ALONE));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(givenWeighing(started[1]?.prompt ?? "")).toEqual({ round: 1, asked: [2], others: [1] });
    expect(started[1]?.prompt).toContain("The work item's route takes no inspection, so no inspector confirms a small fix, and every fix owes a review round.");
  });

  it("records nothing of an answer it refuses and stops with the sentence, keeps the decision and the step where their commit fails, and commits them at the next start with no second weighing (S7, #1942 S11)", async () => {
    let answers = 0;
    const orchestrator = (prompt: string): string => (givenWeighing(prompt) === null ? judges(prompt) : settlementBlock(1, (answers += 1) === 1 ? "defer" : "follow-up"));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: finds([1], [1]), orchestrator }) });
    const a = workItems[0]!;
    const inWorktree = () => (existsSync(join(a.worktree, DECISIONS)) ? readDecisionRecord(readFileSync(join(a.worktree, DECISIONS), "utf8")) : { decisions: [], steps: [] });
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toBe("The judgment after round 1 failed: its answer weighs finding 1 as `defer`, and a finding is weighed as `fix` or `follow-up`.");
    expect([inWorktree().decisions, inWorktree().steps, closesAt(a.worktree)]).toEqual([[], [], [[1, null, null]]]);
    refuseOnce(a.worktree, "chore: record the orchestrator's judgment after round 1");
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toContain("was written and not committed");
    const written = inWorktree();
    expect([written.decisions.length, written.steps.length]).toEqual([1, 1]);
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const record = recordAtHead(a.worktree);
    expect([record.decisions, record.steps]).toEqual([written.decisions, written.steps]);
    expect([answers, closesAt(a.worktree)]).toEqual([2, [[1, "deferred", `decision ${String(record.decisions[0]?.id)}`]]]);
  });
});

// The longest case, scenario 13's, took 8.9 s alone and 41.2 s slowed with `OWLERY_TEST_SLOW=1` on the owner's Mac on 2026-12-07; the limit is about twice the slowed time.
describe("the rounds where a chain of findings reaches its third finding (#801)", { timeout: 90_000 }, () => {
  const DECISIONS = `${DIRECTORY}/decisions.md`;
  const stagesOf = (chain: Chain): [string, number, string][] => chain.stages.map(({ kind, round, state }) => [kind, round, state]);
  const recordAtHead = (worktree: string) => readDecisionRecord(git(worktree, "show", `HEAD:${DECISIONS}`));
  const recordAt = (worktree: string, at: number): string => join(worktree, DIRECTORY, "trail", "rounds", `round-${String(at)}.md`);
  const UNCONVERGED = "The review rounds are not converging after round 3, so the orchestrator settles its open findings.";
  const CHAIN_GROUNDS = "Owlery counted the chains of findings joined by `reopens:` and `recurs:` lines, and an open finding of round 3 stands at a chain's third finding: round-1#1, round-2#1, round-3#1.";
  /** A proofer whose round 2 reopens round 1's finding 1, whose round 3 reopens round 2's and holds a `should` beside it, and whose round 4 confirms the fix of round 3's finding 1. */
  const reopening = (given: { round: number; heading: string; target: string }): string => {
    if (given.round === 1) return proofs(given);
    if (given.round === 2) return linedRecord(given.heading, given.target, [1], { lines: { 1: "reopens: round-1#1" } });
    if (given.round === 3) return linedRecord(given.heading, given.target, [1, 2], { lines: { 1: "reopens: round-2#1" }, should: [2] });
    return roundRecord(given.heading, given.target, [], [`round-${String(given.round - 1)}#1`]);
  };
  const rested = async (c: Awaited<ReturnType<typeof standing>>["c"], id: number) =>
    c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain !== undefined && chain !== null && chain.state !== "running" ? chain : undefined;
    });

  it("asks the judgment at a chain's second finding and tells the fix pass so, then at its third records that the rounds are not converging with no session, asks the orchestrator to settle the `must` and to say what the `should` costs, leaves the `should` in one step, and commits the settlement, its closes and the step together (scenarios 1, 2, 8 and 21)", async () => {
    const orchestrator = (prompt: string): string => `${judges(prompt)}\n${givenSettlement(prompt) === null ? "" : settlementBlock(2, "follow-up", "The label is hard to find.", "convenience")}`;
    const { adapter, started } = noted(roles({ proofer: reopening, orchestrator }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await rested(c, a.id);
    expect(stagesOf(chain).slice(0, 10)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["judgment", 2, "finished"], ["fix-pass", 2, "finished"], ["round", 3, "finished"], ["judgment", 3, "finished"], ["fix-pass", 3, "finished"], ["round", 4, "finished"], ["gate", 4, "finished"]]);
    expect(started.map(({ role }) => role?.role).slice(0, 9)).toEqual(["proofer", "crafter", "proofer", "orchestrator", "crafter", "proofer", "orchestrator", "crafter", "proofer"]);
    // Round 2's judgment is the orchestrator's, and the pass after it is told that finding 1 stands at a chain's second finding.
    expect(started[3]?.prompt.split("\n")[0]).toMatch(/^The judgment after review round 2 /u);
    expect(started[4]?.prompt).toContain("\n  - finding 1, after `round-1#1`\n");
    // After round 3 no judgment is asked: the orchestrator's one session settles finding 1, the `must`, alone.
    expect(started[6]?.prompt.split("\n")[0]).toMatch(/^The settlement after review round 3 /u);
    expect(givenSettlement(started[6]?.prompt ?? "")).toEqual({ round: 3, open: [1], offered: ["fix", "reject", "defer"] });
    expect(started[6]?.prompt).toContain("\nOwlery counted the chains of findings after round 3, and an open finding stands at a chain's third finding: round-1#1, round-2#1, round-3#1.");
    expect(started[6]?.prompt).toContain("\n- Its open `should` finding, which Owlery settled `follow-up` itself, so you settle none of it: 2\n");
    // The pass after the settlement is given finding 1 alone, and no line of a chain's second finding.
    expect(givenFix(started[7]?.prompt ?? "").open).toEqual([1]);
    expect(started[7]?.prompt).not.toContain("second finding");
    const record = recordAtHead(a.worktree);
    expect(record.decisions.map(({ id, kind, decided, grounds, heavy, by }) => [id, kind, decided, unnamed(grounds), heavy, by])).toEqual([
      [1, "route", "The review rounds are converging after round 2, so the fix pass on its record runs.", "Round 2 confirms the fix of round 1, and its one finding is new.", null, "orchestrator"],
      [2, "route", UNCONVERGED, CHAIN_GROUNDS, null, "owlery"],
      [3, "route", "Round 3's open findings are settled: round-3#1 fix and round-3#2 follow-up.", "On round 3's record at blob <id>: round-3#1: Finding 1's settlement stands on `frame/design.md`.; round-3#2: a `should`, which is put off once the rounds stop fixing every finding; Owlery leaves it to the person, sorted by what it costs. What each finding put off costs a person: round-3#2 `convenience`.", null, "orchestrator"],
    ]);
    expect(record.steps.map(({ does, by, state }) => [does, by, state])).toEqual([["Kept in the list, each open `should` of round 3 that costs a convenience: round-3#2.", "owlery", "left"]]);
    expect(record.steps[0]?.grounds).toContain("round-3#2 `convenience`: The label is hard to find.");
    expect(record.steps[0]?.how).toContain(`\`${DIRECTORY}/trail/rounds/round-3.md\``);
    const third = round(3, readFileSync(recordAt(a.worktree, 3), "utf8"));
    expect(third.findings.map(({ number, close }) => [number, close?.verdict ?? null, close?.home ?? null])).toEqual([
      [1, "fixed", null],
      [2, "deferred", "decision 3"],
    ]);
    // Owlery's decision stands in a commit of its own, and the settlement, its close and the step in the next.
    const commits = commitsAfterMain(a.worktree);
    const at = commits.findIndex(({ subject }) => subject === "chore: record review round 3");
    expect(commits.slice(at + 1, at + 3)).toEqual([
      { subject: "chore: record the orchestrator's judgment after round 3", body: TRAILER, paths: [DECISIONS] },
      { subject: "chore: record the orchestrator's judgment after round 3", body: TRAILER, paths: [DECISIONS, `${DIRECTORY}/trail/rounds/round-3.md`] },
    ]);
    const settledAt = git(a.worktree, "log", "--format=%H", "--skip", String(commits.length - at - 3), "-1").trim();
    expect(readDecisionRecord(git(a.worktree, "show", `${settledAt}:${DECISIONS}`)).steps).toHaveLength(1);
    expect(status(a.worktree)).toEqual([]);
  });

  it("asks the orchestrator the cost alone where the settled round leaves `should` findings alone open: Owlery writes the settlement and the step, and the chain goes on (scenario 9, #2015 S16)", async () => {
    const proofer = (given: { round: number; heading: string; target: string }): string => (given.round === 1 ? proofs(given) : linedRecord(given.heading, given.target, given.round === 2 ? [1] : [], { should: [1], confirms: [`round-${String(given.round - 1)}#1`] }));
    const { adapter, started } = noted(roles({ proofer }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, roundsCeiling: 2 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await rested(c, a.id);
    expect(stagesOf(chain).slice(0, 5)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["judgment", 2, "finished"], ["gate", 2, "finished"]]);
    const asked = started.filter(({ role }) => role?.role === "orchestrator").map(({ prompt }) => prompt);
    expect([asked.map(givenCosts), asked.map(givenSettlement)]).toEqual([[{ round: 2, putOff: [1] }], [null]]);
    expect(asked[0]).toContain("and the rounds have stopped fixing every finding.");
    const record = recordAtHead(a.worktree);
    expect(record.decisions.map(({ decided, heavy, by }) => [decided, heavy, by])).toEqual([["Round 2's open findings are settled: round-2#1 follow-up.", null, "owlery"]]);
    expect(record.steps.map(({ does, by, state }) => [does, by, state])).toEqual([["File one follow-up issue for each open `should` of round 2 that goes to one: round-2#1.", "owlery", "left"]]);
    expect(record.steps[0]?.grounds).toContain("round-2#1 `stops`: ");
    expect(round(2, readFileSync(recordAt(a.worktree, 2), "utf8")).findings.map(({ close }) => close?.home ?? null)).toEqual(["decision 1"]);
  });

  it("settles the round at the next start without asking a judgment where the chain stopped after Owlery's decision was committed, and where its commit failed goes on from the decision in the worktree, so the record holds one such decision (scenario 13, #1942 S11)", async () => {
    let settlements = 0;
    const orchestrator = (prompt: string): string => (prompt.startsWith("The settlement after") && (settlements += 1) === 1 ? settlementBlock(1, "keep") : judges(prompt));
    const after = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noted(roles({ proofer: reopening, orchestrator })).adapter });
    const a = after.workItems[0]!;
    expect(await after.c.startChain(a.id)).toBe("done");
    expect((await after.c.chain(a.id, "stopped")).says).toBe("The judgment after round 3 failed: its answer settles finding 1 as `keep`, and a finding is settled as `fix`, `reject` or `defer`.");
    expect(recordAtHead(a.worktree).decisions.map(({ decided }) => decided).at(-1)).toBe(UNCONVERGED);
    after.c.messages.length = 0;
    expect(await after.c.startChain(a.id)).toBe("done");
    const resumed = await rested(after.c, a.id);
    // The next start runs the settlement, and no judgment of convergence.
    expect(stagesOf(resumed).slice(6, 9)).toEqual([["judgment", 3, "failed"], ["judgment", 3, "finished"], ["fix-pass", 3, "finished"]]);
    expect(recordAtHead(a.worktree).decisions.filter(({ decided }) => decided === UNCONVERGED)).toHaveLength(1);

    const cut = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noted(roles({ proofer: reopening })).adapter });
    const b = cut.workItems[0]!;
    refuseOnce(b.worktree, "chore: record the orchestrator's judgment after round 3");
    expect(await cut.c.startChain(b.id)).toBe("done");
    expect((await cut.c.chain(b.id, "stopped")).says).toContain("was written and not committed");
    expect(readDecisionRecord(readFileSync(join(b.worktree, DECISIONS), "utf8")).decisions.map(({ decided }) => decided)).toContain(UNCONVERGED);
    cut.c.messages.length = 0;
    expect(await cut.c.startChain(b.id)).toBe("done");
    await rested(cut.c, b.id);
    expect(recordAtHead(b.worktree).decisions.filter(({ decided }) => decided === UNCONVERGED).map(({ by }) => by)).toEqual(["owlery"]);
  });
});
