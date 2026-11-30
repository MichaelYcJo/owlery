// layer: pty
// A work item's chain where its rounds and fix passes are judged: a round whose
// record the check would refuse, a fix pass held to its record, and the
// orchestrator's judgments. Every session runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ChainStop, judgedRoutingText, lookStep, reviewedSays, roundRecordOf, routeJudgedSays, routingText, standingOf, stepOwed, stoppedSays } from "../src/daemon/chain";
import { readDecisionRecord, routeRows, withDecision, withReversal } from "../src/daemon/decision-record";
import { MARKER } from "../src/daemon/records-place";
import { recordRouteJudgment, routeStage } from "../src/daemon/stage-records";
import type { Chain } from "../src/shared/protocol";
import { A, B, type Cleanups, DIRECTORY, builds, framedForBuild, planOf, HEADING, NAME, NOW, TODAY, TRAILER, askBlock, closeBlock, closeFinding, closedRecord, commitAll, commitFix, commitsAfterMain, convergenceBlock, fixes, givenFix, givenQuestions, head, judges, noted, proofs, roles, round, roundRecord, rulingBlock, stageWorld, standing, status, write } from "./chain-run";
import { branchOf, git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

// Each chain is some tens of git commands and three or more sessions, beside the rest of the suite.
describe("a work item's chain", { timeout: 60_000 }, () => {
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
    /**
     * The sentence a chain stops with where its round's stage refuses the
     * answer, read by the call that stage makes (`chain.ts#roundRecordOf`),
     * on round 1 at the target `TARGET` or on the verifying round given. A
     * chain that stops with such a sentence writes and commits no record,
     * which `stoppedWith` holds once end to end.
     */
    const TARGET = `${B} against main`;
    const refusedSays = (answer: string, given: Partial<Parameters<typeof roundRecordOf>[1]> = {}): string => {
      const asked = { round: 1, workItem: NAME, target: TARGET, earlier: [], ...given };
      try {
        roundRecordOf(answer, asked);
      } catch (error) {
        if (!(error instanceof ChainStop)) throw error;
        return stoppedSays("round", asked.round, error.message);
      }
      return "taken";
    };
    /** A verifying round 2 after round 1, whose finding 1 the fix pass closed. */
    const VERIFYING = { round: 2, target: `${A}, fixes ${B}..${A}`, earlier: [round(1, closedRecord(1, TARGET, { 1: `fixed ${A}` }))] };

    it("is not written where its target is another than the prompt's, where the reader refuses a line of it, and where it holds a close block", async () => {
      expect(await stoppedWith(({ heading }) => roundRecord(heading, `${A} against main`))).toMatch(new RegExp(`^Review round 1 failed: its record's target line reads \`${A} against main\`, and the round was given \`[0-9a-f]{40} against main\`\\.$`, "u"));
      expect(refusedSays(roundRecord(HEADING(1), TARGET, [1]).replace("location: `feature.txt:1`", "location: feature.txt"))).toMatch(/^Review round 1 failed: the reader refuses line 13 of its record: .*a location is one or more of `path`, `path:line` or `path:first-last`, each backticked, joined by `, `\.$/u);
      expect(refusedSays(roundRecord(HEADING(1), TARGET, [1]).replace("with no end.\n", `with no end.\n${closeBlock("rejected")}`))).toBe("Review round 1 failed: its record holds a close block under finding 1, and a round writes none: the fix pass closes a finding.");
    });

    it("is not written in a verifying round that names no line for the finding the fix pass closed", () => {
      expect(refusedSays(roundRecord(HEADING(2), VERIFYING.target), VERIFYING)).toBe("Review round 2 failed: its record names no `confirms:`, `reopens:` or `regression:` line for finding 1 of round 1, which the fix pass closed.");
    });

    it("is not written where the first round's record names an earlier round, and where a verifying round's names a finding the record before it does not hold", () => {
      expect(refusedSays(roundRecord(HEADING(1), TARGET, [1], ["round-1#1"]))).toBe("Review round 1 failed: its record names `round-1#1` at line 22, and the first record names no earlier round: what it confirms is prose.");
      expect(refusedSays(roundRecord(HEADING(2), VERIFYING.target, [], ["round-1#1", "round-1#2"]), VERIFYING)).toBe("Review round 2 failed: its record names `round-1#2` at line 17, and round-1.md holds no finding 2.");
    });

    it("is not written where the worktree's head moved during the round, and where the round left a change outside the work item's directory", async () => {
      const moved = roles({}, { work: (cwd, _prompt, role) => (role?.role === "proofer" ? void commitFix(cwd) : undefined) });
      const first = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: moved });
      expect(await first.c.startChain(1)).toBe("done");
      expect((await first.c.chain(1, "stopped")).says).toMatch(/^Review round 1 failed: the worktree's head moved during the round, from [0-9a-f]{7} to [0-9a-f]{7}, so the round read another tree than its target\.$/u);
      expect(existsSync(recordAt(first.workItems[0]!.worktree, 1))).toBe(false);

      const left = roles({}, { work: (cwd, _prompt, role) => (role?.role === "proofer" ? writeFileSync(join(cwd, "notes.txt"), "notes\n") : undefined) });
      const second = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: left });
      expect(await second.c.startChain(1)).toBe("done");
      expect((await second.c.chain(1, "stopped")).says).toBe("Review round 1 failed: the worktree holds a change no commit holds outside the work item's directory, at notes.txt.");
      expect(existsSync(recordAt(second.workItems[0]!.worktree, 1))).toBe(false);
    });
  });

  describe("a fix pass held to its record", () => {
    /** Runs a chain whose crafter does as given, and gives the stopped chain's sentence with the subjects of the commits the pass and the daemon made after round 1's record. */
    const stoppedWith = async (crafter: (cwd: string, prompt: string) => void, proofer?: (given: { round: number; heading: string; target: string }) => string): Promise<{ says: string; after: string[]; worktree: string }> => {
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ crafter, proofer }) });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"], ["fix-pass", "failed"]]);
      const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
      return { says: chain.says, after: subjects.slice(subjects.indexOf("chore: record review round 1") + 1), worktree: a.worktree };
    };

    it("commits nothing where the crafter edited the proofer's block, and where its fixed names a commit the branch does not hold or one the round's target already held", async () => {
      const edited = await stoppedWith((cwd, prompt) => {
        fixes(cwd, prompt);
        const file = join(cwd, givenFix(prompt).record);
        writeFileSync(file, readFileSync(file, "utf8").replace("severity: must", "severity: should"));
      });
      expect(edited.says).toBe("The fix pass of round 1 failed: the round record it left differs from the committed one at line 12 by more than a close block.");
      expect(edited.after).toEqual(["fix: end the greeting"]);
      // The record stands as the crafter left it, and no commit holds it.
      expect(status(edited.worktree)).toEqual([` M ${DIRECTORY}/trail/rounds/round-1.md`]);

      const unheld = await stoppedWith((cwd, prompt) => closeFinding(cwd, givenFix(prompt).record, 1, `fixed ${A}`));
      expect(unheld.says).toBe(`The fix pass of round 1 failed: finding 1 is closed \`fixed ${A}\`, and the branch holds no such commit.`);
      expect(unheld.after).toEqual([]);

      const early = await stoppedWith((cwd, prompt) => closeFinding(cwd, givenFix(prompt).record, 1, `fixed ${git(cwd, "rev-parse", "HEAD~1").trim()}`));
      expect(early.says).toMatch(/^The fix pass of round 1 failed: finding 1 is closed `fixed [0-9a-f]{40}`, and the round's target already held that commit\.$/u);
      expect(early.after).toEqual([]);
    });

    it("commits nothing where a fixed names a commit that changed no path its finding's location names, and takes one whose close block names a folder the fix went to", async () => {
      /** A commit of the crafter's that changes a file the finding does not name. */
      const elsewhere = (cwd: string): string => {
        write(cwd, "notes/greeting.md", "The greeting ends with a full stop.\n");
        return commitAll(cwd, "docs: note the greeting");
      };
      const untouched = await stoppedWith((cwd, prompt) => closeFinding(cwd, givenFix(prompt).record, 1, `fixed ${elsewhere(cwd)}`));
      expect(untouched.says).toMatch(/^The fix pass of round 1 failed: finding 1 is closed `fixed [0-9a-f]{40}`, and that commit changed no path its `location:` lines name: a fix that went elsewhere names its path on a `location:` line of the close block\.$/u);
      expect(untouched.after).toEqual(["docs: note the greeting"]);
      expect(status(untouched.worktree)).toEqual([` M ${DIRECTORY}/trail/rounds/round-1.md`]);

      // A place is compared as the record writes it, as the check's `under` compares it: one written with a `\` names no path git prints with a `/`.
      const backslashed = await stoppedWith(
        (cwd, prompt) => closeFinding(cwd, givenFix(prompt).record, 1, `fixed ${elsewhere(cwd)}`),
        ({ heading, target }) => roundRecord(heading, target, [1]).replace("location: `feature.txt:1`", "location: `notes\\greeting.md`"),
      );
      expect(backslashed.says).toMatch(/^The fix pass of round 1 failed: finding 1 is closed `fixed [0-9a-f]{40}`, and that commit changed no path its `location:` lines name: a fix that went elsewhere names its path on a `location:` line of the close block\.$/u);
      expect(backslashed.after).toEqual(["docs: note the greeting"]);

      // The folder is written with its trailing `/`, which the comparison drops as the check's does.
      const located = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ crafter: (cwd, prompt) => closeFinding(cwd, givenFix(prompt).record, 1, `fixed ${elsewhere(cwd)}\nlocation: \`notes/\``) }) });
      expect(await located.c.startChain(1)).toBe("done");
      expect((await located.c.chain(1, "rested")).stages.map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"], ["fix-pass", "finished"], ["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    });

    it("holds the pass to the record as the commit before the pass holds it, and to the round's target: a change of the proofer's text that the worktree held before the pass refuses the record, and a fixed that names a commit made after the round's target and before the pass is taken", async () => {
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles() });
      const a = stood.workItems[0]!;
      const record = `${DIRECTORY}/trail/rounds/round-1.md`;
      write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY));
      const target = commitAll(a.worktree, "chore: declare the work item's routing");
      const text = roundRecord(HEADING(1), `${target} against main`, [1]);
      write(a.worktree, record, text);
      commitAll(a.worktree, "chore: record review round 1");
      write(a.worktree, record, text.replace("severity: must", "severity: should"));
      expect(await stood.c.startChain(a.id)).toBe("done");
      expect((await stood.c.chain(a.id, "stopped")).says).toBe("The fix pass of round 1 failed: the round record it left differs from the committed one at line 12 by more than a close block.");

      // A fix a person committed after round 1's record and before the pass: the pass closes the finding with that commit.
      const taken = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ crafter: (cwd, prompt) => closeFinding(cwd, givenFix(prompt).record, 1, `fixed ${head(cwd)}`) }) });
      const b = taken.workItems[0]!;
      write(b.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(b), TODAY));
      const reviewed = commitAll(b.worktree, "chore: declare the work item's routing");
      write(b.worktree, record, roundRecord(HEADING(1), `${reviewed} against main`, [1]));
      commitAll(b.worktree, "chore: record review round 1");
      const fix = commitFix(b.worktree);
      expect(await taken.c.startChain(b.id)).toBe("done");
      expect((await taken.c.chain(b.id, "rested")).stages.map(({ kind, state }) => [kind, state])).toEqual([["fix-pass", "finished"], ["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
      expect(readFileSync(join(b.worktree, record), "utf8")).toContain(`verdict: fixed ${fix}\n`);
    });

    it("commits nothing where the crafter removed the round record", async () => {
      const removed = await stoppedWith((cwd, prompt) => rmSync(join(cwd, givenFix(prompt).record)));
      expect(removed.says).toBe(`The fix pass of round 1 failed: the round record no longer stands at ${DIRECTORY}/trail/rounds/round-1.md.`);
      expect(removed.after).toEqual([]);
    });

    it("commits nothing where the crafter left a change no commit holds outside the work item's directory", async () => {
      const left = await stoppedWith((cwd, prompt) => {
        fixes(cwd, prompt);
        writeFileSync(join(cwd, "feature.txt"), "A greeting, changed again\n");
      });
      expect(left.says).toBe("The fix pass of round 1 failed: the worktree holds a change no commit holds outside the work item's directory, at feature.txt.");
      expect(left.after).toEqual(["fix: end the greeting"]);
    });

    it("stops the chain where the crafter left a finding open and raised no question: with no close block nothing is committed, and with one of two findings closed the record is committed and the open one named", async () => {
      const none = await stoppedWith(() => undefined);
      expect(none.says).toBe("The fix pass of round 1 failed: it left finding 1 open and raised no question.");
      expect(none.after).toEqual([]);
      expect(status(none.worktree)).toEqual([]);

      const two = (given: { round: number; heading: string; target: string }): string => roundRecord(given.heading, given.target, [1, 2]);
      const one = await stoppedWith((cwd, prompt) => closeFinding(cwd, givenFix(prompt).record, 1, `fixed ${commitFix(cwd)}`), two);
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

    it("stops the chain at the orchestrator's no, with the decision recorded and committed and a sentence that says the rounds are not converging, and a second start by a person runs the fix pass with no second judgment", async () => {
      const { adapter, started } = noted(roles({ proofer: findsUntil(2), orchestrator: () => convergenceBlock("no", "Round 2 found what round 1's fix broke.") }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      expect(stopped.says).toBe("The orchestrator judged after round 2 that the review rounds are not converging. The next start runs the fix pass of round 2 all the same.");
      expect(stagesOf(stopped)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["judgment", 2, "finished"]]);
      expect(recorded(a.worktree).decisions).toMatchObject([{ kind: "route", decided: "The review rounds are not converging after round 2, so the chain stops for the person.", grounds: "Round 2 found what round 1's fix broke.", by: "orchestrator" }]);
      expect(commitsAfterMain(a.worktree).at(-1)).toEqual(JUDGMENT(2));
      expect(status(a.worktree)).toEqual([]);
      expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "proofer", "orchestrator"]);

      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "proofer", "orchestrator", "crafter", "proofer", "inspector"]);
      expect(stagesOf(chain).slice(4)).toEqual([["fix-pass", 2, "finished"], ["round", 3, "finished"], ["gate", 3, "finished"], ["inspection", 3, "finished"], ["pull-request", 3, "finished"]]);
    });

    it("asks the orchestrator again before each later fix pass, and again where its answer to the one before was no judgment: that stage fails with what its answer lacks, and nothing is recorded", async () => {
      let answers = 0;
      const orchestrator = (): string => ((answers += 1) === 1 ? "The rounds look fine to me." : convergenceBlock("yes"));
      const { adapter, started } = noted(roles({ proofer: findsUntil(3), orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      expect(stopped.says).toBe("The judgment after round 2 failed: its answer holds no judgment: no `iadd` block of it opens with `converging:`.");
      expect(stopped.stages.at(-1)).toMatchObject({ kind: "judgment", round: 2, state: "failed", failure: "its answer holds no judgment: no `iadd` block of it opens with `converging:`" });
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

    it("stops at the ceiling of the rounds with no judgment asked, runs one fix pass and one round more at a person's start, and stops again where that round leaves a finding", async () => {
      const { adapter, started } = noted(roles({ proofer: findsUntil(9) }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, roundsCeiling: 2 });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const stopped = await c.chain(a.id, "stopped");
      expect(stopped.says).toBe("Review round 2 left a finding open, and a chain stops for the person from round 2 on. The next start runs the fix pass of round 2 and one more round.");
      expect(stagesOf(stopped)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "proofer"]);
      expect(existsSync(join(a.worktree, DECISIONS))).toBe(false);

      expect(await c.startChain(a.id)).toBe("done");
      const again = await c.until(() => {
        const chain = c.workItem(a.id)?.chain;
        return chain?.state === "stopped" && chain.stages.length === 5 ? chain : undefined;
      });
      expect(again.says).toBe("Review round 3 left a finding open, and a chain stops for the person from round 2 on. The next start runs the fix pass of round 3 and one more round.");
      expect(stagesOf(again).slice(3)).toEqual([["fix-pass", 2, "finished"], ["round", 3, "finished"]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "proofer", "crafter", "proofer"]);
    });

    it("has a crafter's two questions ruled on once the pass's record is committed: the one decided is a decision by orchestrator and the one parked an open question by crafter, both committed, the chain is parked and starts no stage, and the person's answer starts the fix pass on the same record", async () => {
      const BASE = { asks: "Which base does the fix start from?", grounds: "No document names the base of a hotfix.", options: [["main", "The release's fixes are not in it."], ["release", "It merges late."]] as [string, string][], default: "main" };
      const PUSH = { asks: "May the pass push the branch?", grounds: "A push needs an approval." };
      let passes = 0;
      const crafter = (cwd: string, prompt: string): void => {
        if ((passes += 1) > 1) fixes(cwd, prompt);
      };
      // The fake reads a session's answer before its work, so the answers are counted apart from the passes.
      let said = 0;
      const crafterSays = (): string => ((said += 1) === 1 ? `The pass met two questions.\n\n${askBlock(BASE)}\n${askBlock(PUSH)}` : "The fix pass is done.");
      const orchestrator = (prompt: string): string => {
        expect(givenQuestions(prompt)).toBe(2);
        return `${rulingBlock(1, "default", "The fix starts from main.", "The question's default.")}\n${rulingBlock(2, "park", null, "Only the person approves a push.")}`;
      };
      const { adapter, started } = noted(roles({ crafter, crafterSays, orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const parked = await c.chain(a.id, "parked");
      expect(parked.says).toBe("The chain waits for the answers to the work item's open questions.");
      expect(stagesOf(parked)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["ruling", 1, "finished"]]);
      expect(started[2]?.role).toEqual({ role: "orchestrator", stage: "judgment" });
      expect(started[2]?.prompt).toContain("- Who asks: the crafter, in the fix pass of round 1\n\nIts questions:\n\n1. Which base does the fix start from?\n");
      expect(started[2]?.prompt).toContain("   - Its default: `main`\n2. May the pass push the branch?\n");
      expect(recorded(a.worktree)).toMatchObject({
        decisions: [{ id: 1, kind: "default", decided: "The fix starts from main.", grounds: "The question's default.", by: "orchestrator", state: { is: "decided" } }],
        questions: [{ id: 2, asks: PUSH.asks, grounds: "A push needs an approval. The code and the policy do not decide it: Only the person approves a push.", by: "crafter", options: [], default: null, state: { is: "open" } }],
        refusals: [],
      });
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(2)).toEqual(["chore: record review round 1", "chore: record the orchestrator's judgment after round 1"]);
      expect(commitsAfterMain(a.worktree).at(-1)).toEqual(JUDGMENT(1));
      expect(status(a.worktree)).toEqual([]);
      expect(c.workItem(a.id)?.questions).toMatchObject([{ id: 2, asks: PUSH.asks, by: "crafter", answer: null }]);
      // A wait that measures time on purpose: a parked chain starts nothing by itself, and a stage it started would have started within it.
      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(started.length).toBe(3);
      expect(c.workItem(a.id)?.chain?.state).toBe("parked");

      c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 2, answer: "It may not." }] });
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain).slice(3)).toEqual([["fix-pass", 1, "finished"], ["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "crafter", "orchestrator", "crafter", "proofer", "inspector"]);
      expect(started[3]?.prompt).toContain(`- The round record: \`${DIRECTORY}/trail/rounds/round-1.md\`\n- Its open findings: 1\n- The decisions and the answers to hold to: \`${DECISIONS}\`\n`);
      // The person's answer was committed before the chain went on, so the pass read it in a committed record.
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(4)).toEqual(["chore: record the person's answers", "fix: end the greeting", "chore: record the fix pass of round 1", "chore: record review round 2", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
      expect(recorded(a.worktree).questions).toMatchObject([{ id: 2, state: { is: "answered", answer: "It may not." } }]);
    });

    it("has a build's question ruled on where its stage left no phase record: nothing of the stage is committed and it does not fail, the ruling runs as a stage of round 0 whose prompt names the build of the phase, its decision is committed, and the same phase is built again by a fresh session (scenario 11 of #54)", async () => {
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
      expect(recorded(a.worktree).decisions).toMatchObject([{ id: 1, kind: "answered", decided: "The frame answers question 1.", by: "orchestrator", state: { is: "decided" } }]);
      // The asking stage committed nothing: the ruling's commit follows the frame's, and the phase's commits follow the ruling's.
      expect(git(a.worktree, "log", "--format=%s", `${framed}..HEAD`).trim().split("\n").reverse()).toEqual(["chore: record the orchestrator's judgment during the build of phase 1", "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
      expect(status(a.worktree)).toEqual([]);
    });

    it("lets the start through after a ruling during the build that handed its question to the person: the build that asked left a file outside the directory, the person's answer starts the chain, and the same phase's prompt names the file as a draft, which the next session keeps (scenario 11 of #54, round 1 finding 4)", async () => {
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
      const orchestrator = (): string => rulingBlock(1, "park", null, "Only the person names the greeting.");
      const { adapter, started } = noted(roles({ proofer: (given) => roundRecord(given.heading, given.target), crafter, crafterSays, orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      framedForBuild(a, planOf([""]));
      expect(await c.startChain(a.id)).toBe("done");
      const parked = await c.chain(a.id, "parked");
      expect(stagesOf(parked)).toEqual([["build", 1, "finished"], ["ruling", 0, "finished"]]);
      expect(status(a.worktree)).toEqual(["?? src/draft.ts"]);

      c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 1, answer: "Hello." }] });
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain).slice(2)).toEqual([["build", 1, "finished"], ["round", 1, "finished"]]);
      expect(started[2]?.prompt).toContain(["An earlier stage of this phase left these paths uncommitted. They are a draft no party has read: read it, then keep or undo each.", "- `src/draft.ts`"].join("\n"));
      // The person's answer is Owlery's commit within the phase, so the build's check of the records does not read it as the crafter's.
      expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(-6)).toEqual(["chore: record the orchestrator's judgment during the build of phase 1", "chore: record the person's answers", "feat: keep the draft", "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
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
      expect(chain.says).toBe("The ruling after round 1 failed: its answer holds no ruling on question 1: no `iadd` block of it opens with `rules: 1 `.");
      expect(stagesOf(chain)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["ruling", 1, "failed"]]);
      expect(existsSync(join(unruled.workItems[0]!.worktree, DECISIONS))).toBe(false);
    });

    it("goes on from a proofer's parked question as no person's start: the answer starts the chain, and the judgment of convergence that round 2 owes is asked before its fix pass", async () => {
      const ASKS = askBlock({ asks: "May the branch be pushed for the review?", grounds: "A push needs an approval." });
      const proofer = (given: { round: number; heading: string; target: string }): string => (given.round === 2 ? `${ASKS}\n${findsUntil(2)(given)}` : findsUntil(2)(given));
      const orchestrator = (prompt: string): string => (givenQuestions(prompt) === 0 ? convergenceBlock("yes") : rulingBlock(1, "park", null, "Only the person approves a push."));
      const { adapter, started } = noted(roles({ proofer, orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      const parked = await c.chain(a.id, "parked");
      expect(stagesOf(parked)).toEqual([["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["ruling", 2, "finished"]]);
      expect(recorded(a.worktree).questions).toMatchObject([{ id: 1, by: "proofer", state: { is: "open" } }]);
      c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 1, answer: "It may not." }] });
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain).slice(4)).toEqual([["judgment", 2, "finished"], ["fix-pass", 2, "finished"], ["round", 3, "finished"], ["gate", 3, "finished"], ["inspection", 3, "finished"], ["pull-request", 3, "finished"]]);
      expect(started.map(({ role }) => role?.role).slice(3)).toEqual(["orchestrator", "orchestrator", "crafter", "proofer", "inspector"]);
      expect(givenQuestions(started[4]?.prompt ?? "1. ")).toBe(0);
    });

    it("stops a parked chain that cannot go on once its question is answered, with what refuses the start, and a later start runs it: each state the chain takes holds the daemon's time when it took it, whenever its newest stage ended", async () => {
      let clock = NOW;
      let passes = 0;
      const crafter = (cwd: string, prompt: string): void => {
        if ((passes += 1) === 1) return;
        fixes(cwd, prompt);
        // The second pass takes ten minutes, so the chain rests later than it started.
        clock = NOW + 110 * 60_000;
      };
      let said = 0;
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork,
        roleAdapter: roles({ crafter, crafterSays: () => ((said += 1) === 1 ? askBlock({ asks: "May the pass push the branch?", grounds: "A push needs an approval." }) : "Done."), orchestrator: () => rulingBlock(1, "park", null, "Only the person approves a push.") }),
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

    it("asks for the judgment of convergence at a person's start where round 2's chain stopped after the ruling on its proofer's question: a ruling the chain's last stage holds is no answered judgment of convergence", async () => {
      const ASKS = askBlock({ asks: "May the branch be pushed for the review?", grounds: "A push needs an approval." });
      const proofer = (given: { round: number; heading: string; target: string }): string => (given.round === 2 ? `${ASKS}\n${findsUntil(2)(given)}` : findsUntil(2)(given));
      const orchestrator = (prompt: string): string => (givenQuestions(prompt) === 0 ? convergenceBlock("yes") : rulingBlock(1, "park", null, "Only the person approves a push."));
      const { adapter, started } = noted(roles({ proofer, orchestrator }));
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
      const a = workItems[0]!;
      expect(await c.startChain(a.id)).toBe("done");
      expect((await c.chain(a.id, "parked")).stages.length).toBe(4);
      // The answer's start is refused, so the chain stops between the ruling and the judgment of convergence round 2 owes.
      write(a.worktree, "loose.txt", "loose\n");
      c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 1, answer: "It may not." }] });
      expect((await c.chain(a.id, "stopped")).stages.length).toBe(4);
      rmSync(join(a.worktree, "loose.txt"));
      expect(await c.startChain(a.id)).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(started.map(({ role }) => role?.role).slice(4)).toEqual(["orchestrator", "crafter", "proofer", "inspector"]);
      expect(givenQuestions(started[4]?.prompt ?? "1. ")).toBe(0);
      expect(stagesOf(chain).slice(3)).toEqual([["ruling", 2, "finished"], ["judgment", 2, "finished"], ["fix-pass", 2, "finished"], ["round", 3, "finished"], ["gate", 3, "finished"], ["inspection", 3, "finished"], ["pull-request", 3, "finished"]]);
    });

    it("takes in a decision the person reversed: a start on a cleared chain runs a fix pass whose prompt holds the decision and the message, the decision reads applied with the head the pass left in the commit after the pass, and a verifying round, the broad gate and a second run of the inspector follow", async () => {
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
      expect(started[4]?.prompt).toContain('- Its open findings: none\n- The decisions the person reversed, each to take in:\n  - decision 1, "Start from main.": the person says "Start from the release branch."\n');
      const commits = commitsAfterMain(a.worktree);
      expect(commits.slice(-6)).toEqual([
        { subject: "chore: record the person's reversal of decision 1", body: TRAILER, paths: [DECISIONS] },
        { subject: "fix: end the greeting", body: "", paths: ["feature.txt"] },
        // The pass's session is the case's fifth, after two proofers, a crafter and an inspector.
        { subject: "chore: record the fix pass of round 2", body: `${TRAILER}\nIADD-Built-By: fake-5`, paths: [DECISIONS] },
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
        { subject: "chore: record the fix pass of round 1", body: `${TRAILER}\nIADD-Built-By: fake-2`, paths: [record(1), refusals].sort() },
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

  describe("the orchestrator's judgment of a route left to it", () => {
    const BRANCH = "owlery/cleared-work";
    const ROUTING = `${DIRECTORY}/routing.md`;
    const LEFT = { route: "left" as const, destination: "pull-request" as const, answered: "2026-11-29" };
    const SMALL = { route: "inspection" as const, grounds: "One heading's words change.", look: null, models: [] };
    /** A repository whose `main` holds the records root, on the work item's branch, whose one commit after `main` declares the routing the answer gives. */
    const routed = (answer: typeof LEFT | null = LEFT) => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      write(made.repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
      commitAll(made.repo, "chore: add the place for work records");
      git(made.repo, "checkout", "--quiet", "-b", BRANCH);
      write(made.repo, ROUTING, routingText(NAME, BRANCH, TODAY, null, answer));
      commitAll(made.repo, "chore: declare the work item's routing");
      const place = { worktree: made.repo, branch: BRANCH, directory: join(made.repo, DIRECTORY) };
      const read = () => standingOf(made.repo, place.directory, head(made.repo), "main", "worktree");
      return { repo: made.repo, place, read };
    };
    const judgedAt = (repo: string) => routeRows(git(repo, "show", `HEAD:${ROUTING}`));
    const RECORD = `${DIRECTORY}/decisions.md`;
    const LOOKED = { route: "direct" as const, grounds: "Done is the person's eye: the greeting's words change, and nothing another program reads.", look: "Open `feature.txt` and read the greeting.", models: [] };
    /** Commits a build on the branch, a file outside the work item's directory, and gives the commit. */
    const built = (repo: string): string => {
      write(repo, "feature.txt", "A greeting\n");
      git(repo, "add", "feature.txt");
      git(repo, "commit", "--quiet", "-m", "feat: greet");
      return head(repo);
    };

    it("leaves the person's look as a step `left` in the record, in the commit of the judged routing, where it judges direct on a built branch, and writes no step where nothing is built until a build follows", async () => {
      const { repo, place, read } = routed();
      await recordRouteJudgment(place, await read(), LOOKED, NOW);
      expect(commitsAfterMain(repo).at(-1)).toEqual({ subject: "chore: record the orchestrator's judgment of the work item's route", body: TRAILER, paths: [ROUTING] });
      expect(judgedAt(repo)).toMatchObject({ review: "straight to the PR", inspection: "none", left: { judged: { read: null } } });
      expect(existsSync(join(repo, RECORD))).toBe(false);

      const build = built(repo);
      const again = await read();
      expect(stepOwed(again)).toEqual({ is: "route", built: true });
      await recordRouteJudgment(place, again, LOOKED, NOW);
      expect(commitsAfterMain(repo).at(-1)).toEqual({ subject: "chore: record the orchestrator's judgment of the work item's route", body: TRAILER, paths: [RECORD, ROUTING] });
      expect(judgedAt(repo)).toMatchObject({ review: "straight to the PR", inspection: "none", left: { judged: { read: build, grounds: LOOKED.grounds } } });
      const record = readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`));
      expect(record.refusals).toEqual([]);
      expect(record.steps).toEqual([{ id: 1, does: "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.", how: LOOKED.look, grounds: LOOKED.grounds, by: "orchestrator", state: "left" }]);
      expect(record.steps).toEqual([{ id: 1, ...lookStep(LOOKED), state: "left" }]);
      expect(stepOwed(await read())).toEqual({ is: "reviewed", round: 0 });
      expect(git(repo, "status", "--porcelain").trim()).toBe("");
    });

    it("builds the step of a judgment of direct on the record as the worktree holds it, so a word of the person's that no commit holds yet stands under it and the commit carries both", async () => {
      const { repo, place, read } = routed();
      write(repo, RECORD, withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "orchestrator" }));
      commitAll(repo, "chore: record a decision");
      built(repo);
      const reversed = withReversal(readFileSync(join(repo, RECORD), "utf8"), 1, "Start from the release branch.");
      write(repo, RECORD, reversed);
      await recordRouteJudgment(place, await read(), LOOKED, NOW);
      expect(commitsAfterMain(repo).at(-1)?.paths).toEqual([RECORD, ROUTING]);
      const record = readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`));
      expect(record.decisions.map(({ id, state }) => [id, state])).toEqual([[1, { is: "reversed", message: "Start from the release branch." }]]);
      expect(record.steps.map(({ id, state }) => [id, state])).toEqual([[2, "left"]]);
      expect(git(repo, "show", `HEAD:${RECORD}`).startsWith(reversed)).toBe(true);
      expect(git(repo, "status", "--porcelain").trim()).toBe("");
    });

    it("is written into the routing and committed with the records alone, naming nothing built on a branch of records, and the head once a build follows a judgment of the inspection alone, which the order then owes again", async () => {
      const { repo, place, read } = routed();
      // A change of the person's outside the directory is no part of the judgment's commit.
      write(repo, "draft.txt", "Not committed.\n");
      const first = await read();
      expect(stepOwed(first)).toEqual({ is: "route", built: false });
      // A base that names no commit leaves the build unknown, which reads as built.
      expect((await standingOf(repo, place.directory, head(repo), "gone", "worktree")).built).toBe(true);
      await recordRouteJudgment(place, first, SMALL, NOW);
      expect(commitsAfterMain(repo).slice(1)).toEqual([{ subject: "chore: record the orchestrator's judgment of the work item's route", body: TRAILER, paths: [ROUTING] }]);
      expect(judgedAt(repo)).toMatchObject({ review: "straight to the PR", inspection: "the inspector", left: { judged: { day: TODAY, read: null, by: "orchestrator", grounds: SMALL.grounds } } });
      expect(stepOwed(await read())).toEqual({ is: "gate", round: 0, head: head(repo) });

      write(repo, "feature.txt", "A greeting\n");
      git(repo, "add", "feature.txt");
      git(repo, "commit", "--quiet", "-m", "feat: greet");
      const build = head(repo);
      const again = await read();
      expect(stepOwed(again)).toEqual({ is: "route", built: true });
      await recordRouteJudgment(place, again, { route: "whole", grounds: "The greeting reaches the protocol.", look: null, models: [] }, NOW);
      expect(judgedAt(repo)).toMatchObject({ review: "through the review chain", left: { judged: { read: build, grounds: "The greeting reaches the protocol." } } });
      expect(stepOwed(await read())).toMatchObject({ is: "round", round: 1 });
      expect(git(repo, "status", "--porcelain").trim()).toBe("?? draft.txt");
    });

    it("writes the route question of the batch into the judgment's one commit for a work item made from an issue, its default the judged route and its grounds the judgment's, and none where the head holds no issue's record, where the routing names a framer, where the record holds its batch, and on the judgment made again on a built diff (scenario 3)", async () => {
      const RECORD = `${DIRECTORY}/decisions.md`;
      const issued = (more: (repo: string) => void = () => undefined) => {
        const made = routed();
        write(made.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
        more(made.repo);
        commitAll(made.repo, "chore: record the issue");
        return made;
      };
      const { repo, place, read } = issued();
      // It says that its commit holds the question, so its caller says that the route is asked in the batch.
      expect(await recordRouteJudgment(place, await read(), SMALL, NOW)).toBe(true);
      expect(commitsAfterMain(repo).at(-1)).toEqual({ subject: "chore: record the orchestrator's judgment of the work item's route", body: TRAILER, paths: [RECORD, ROUTING] });
      const record = readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`));
      expect(record.refusals).toEqual([]);
      expect(record.questions.map(({ id, asks, grounds, by, asked, sets, options, default: taken, state }) => ({ id, asks, grounds, by, asked, sets, labels: options.map(({ label }) => label), default: taken, state }))).toEqual([
        { id: 1, asks: "Which route does this work item take?", grounds: SMALL.grounds, by: "orchestrator", asked: "batch", sets: "route", labels: ["Whole Owl Chain", "Inspection only"], default: "Inspection only", state: { is: "open" } },
      ]);
      // The question is open, so the order owes the park before any later step.
      expect(stepOwed(await read())).toEqual({ is: "parked" });

      // The judgment made again on a built diff finds the question answered and asks none again.
      write(repo, RECORD, git(repo, "show", `HEAD:${RECORD}`).replace("state: open", "state: answered\nanswer: Inspection only"));
      commitAll(repo, "chore: record the person's answers");
      write(repo, "feature.txt", "A greeting\n");
      commitAll(repo, "feat: greet");
      const again = await read();
      expect(stepOwed(again)).toEqual({ is: "route", built: true });
      expect(await recordRouteJudgment(place, again, { route: "whole", grounds: "The greeting reaches the protocol.", look: null, models: [] }, NOW)).toBe(false);
      expect(commitsAfterMain(repo).at(-1)?.paths).toEqual([ROUTING]);
      expect(readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`)).questions.map(({ id, state }) => [id, state.is])).toEqual([[1, "answered"]]);

      for (const [name, more] of [
        ["no issue", null],
        ["a framer", (at: string) => write(at, ROUTING, git(at, "show", `HEAD:${ROUTING}`).replace("| Planning | the session |", "| Planning | framer |"))],
        ["a batch", (at: string) => write(at, RECORD, "```iadd\nbatch: none\ngrounds: Written before.\n```\n")],
        // A routing judged before any batch was written, as by a build before this one, on a branch built since.
        [
          "a judgment before",
          (at: string) => {
            write(at, ROUTING, judgedRoutingText(git(at, "show", `HEAD:${ROUTING}`), SMALL, null, TODAY));
            write(at, "feature.txt", "A greeting\n");
          },
        ],
      ] as const) {
        const other = more === null ? routed() : issued(more);
        const before = existsSync(join(other.repo, RECORD)) ? readFileSync(join(other.repo, RECORD), "utf8") : null;
        const standing = await other.read();
        expect(stepOwed(standing), name).toMatchObject({ is: "route" });
        expect(await recordRouteJudgment(other.place, standing, SMALL, NOW), name).toBe(false);
        expect(existsSync(join(other.repo, RECORD)) ? readFileSync(join(other.repo, RECORD), "utf8") : null, name).toBe(before);
        expect(commitsAfterMain(other.repo).at(-1)?.paths, name).toEqual([ROUTING]);
      }
    });

    const RECOMMENDED = { ...SMALL, models: [{ stage: "round" as const, model: "sonnet" as const, grounds: "One heading's words change, and the rounds of 2 work items ran on Sonnet." }] };
    const IN_FORCE = { stages: [{ role: "proofer" as const, stage: "round" as const, model: "opus", from: "workflow" as const }], record: [], unnamed: 0 };
    /** A work item made from an issue, its routing naming the planning given, with the issue's record committed. */
    const fromIssue = (planning = "the session") => {
      const made = routed();
      write(made.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
      write(made.repo, ROUTING, git(made.repo, "show", `HEAD:${ROUTING}`).replace("| Planning | the session |", `| Planning | ${planning} |`));
      commitAll(made.repo, "chore: record the issue");
      return made;
    };

    it("asks the judgment for the models, and keeps each recommendation in the judged block with a question of a model after the route question in its one commit, for a work item made from an issue whose record holds no batch; a framer's work item keeps the line for its frame's batch, and the judgment of a work item that names no issue writes none (scenarios 12 and 15)", async () => {
      const { repo, place, read } = fromIssue();
      const base = { named: "main", commit: null, reads: "main", branch: null };
      expect((await routeStage(place, await read(), base, null, IN_FORCE)).shown).toContain("\n- `round`, the proofer's: `opus`, the workflow's\n");
      expect(await recordRouteJudgment(place, await read(), RECOMMENDED, NOW)).toBe(true);
      expect(git(repo, "show", `HEAD:${ROUTING}`)).toContain(`\nrecommends: round sonnet: ${RECOMMENDED.models[0]?.grounds ?? ""}\n`);
      const record = readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`));
      expect(record.refusals).toEqual([]);
      expect(record.questions.map(({ id, asks, grounds, sets, options, default: taken }) => ({ id, asks, grounds, sets, labels: options.map(({ label }) => label), default: taken }))).toEqual([
        { id: 1, asks: "Which route does this work item take?", grounds: SMALL.grounds, sets: "route", labels: ["Whole Owl Chain", "Inspection only"], default: "Inspection only" },
        { id: 2, asks: 'Which model does "Review rounds" run on?', grounds: RECOMMENDED.models[0]?.grounds, sets: "model round", labels: ["Fable", "Opus", "Sonnet", "Haiku"], default: "Sonnet" },
      ]);
      // Once the batch stands, the prompt lists no model.
      expect((await routeStage(place, await read(), base, null, IN_FORCE)).shown).not.toContain("recommend:");

      const framed = fromIssue("framer");
      await recordRouteJudgment(framed.place, await framed.read(), RECOMMENDED, NOW);
      expect(git(framed.repo, "show", `HEAD:${ROUTING}`)).toContain("\nrecommends: round sonnet: ");
      expect(existsSync(join(framed.repo, RECORD))).toBe(false);

      const plain = routed();
      expect((await routeStage(plain.place, await plain.read(), base, null, IN_FORCE)).shown).not.toContain("recommend:");
      await recordRouteJudgment(plain.place, await plain.read(), RECOMMENDED, NOW);
      expect(git(plain.repo, "show", `HEAD:${ROUTING}`)).not.toContain("recommends:");
    });

    it("gives the judgment's prompt the order's reading of the build, so a base that names no commit reads as a build in the prompt as in the `read:` line the judgment records", async () => {
      const { repo, place } = routed();
      const standing = await standingOf(repo, place.directory, head(repo), "gone", "worktree");
      expect(standing.built).toBe(true);
      const prompt = await routeStage(place, standing, { named: "gone", commit: null, reads: "main", branch: null }, null, { stages: [], record: [], unnamed: 0 });
      expect(prompt.shown).toContain("\nThe branch holds a build, and Owlery read no path it changed outside the work item's directory against `gone`: read its commits.\n");
    });

    it("reads a branch whose commits outside the directory set each other back as holding no build, as the prompt reads it, so the judgment of the inspection alone records nothing built and is made again once a build lands", async () => {
      const { repo, place, read } = routed();
      write(repo, "feature.txt", "A greeting\n");
      git(repo, "add", "feature.txt");
      git(repo, "commit", "--quiet", "-m", "feat: greet");
      git(repo, "rm", "--quiet", "feature.txt");
      git(repo, "commit", "--quiet", "-m", "revert: greet");
      const first = await read();
      expect(stepOwed(first)).toEqual({ is: "route", built: false });
      await recordRouteJudgment(place, first, SMALL, NOW);
      expect(judgedAt(repo)?.left?.judged?.read).toBeNull();
      write(repo, "feature.txt", "A greeting, built\n");
      git(repo, "add", "feature.txt");
      git(repo, "commit", "--quiet", "-m", "feat: greet again");
      expect(stepOwed(await read())).toEqual({ is: "route", built: true });
    });

    it("is refused, with nothing written, where the worktree's head moved after the records were read, as for a second judgment that raced the first, and where the records owe another step", async () => {
      const { repo, place, read } = routed();
      const stale = await read();
      await recordRouteJudgment(place, stale, SMALL, NOW);
      const at = head(repo);
      await expect(recordRouteJudgment(place, stale, { route: "whole", grounds: "Raced.", look: null, models: [] }, NOW)).rejects.toThrow(new ChainStop(`the worktree's head moved during the judgment of the route, from ${stale.head.slice(0, 7)} to ${at.slice(0, 7)}, so the judgment read another tree than the one it would be written on`));
      await expect(recordRouteJudgment(place, await read(), { route: "whole", grounds: "Again.", look: null, models: [] }, NOW)).rejects.toThrow(new ChainStop("the records owe another step than the orchestrator's judgment of the route, so its answer is not written"));
      expect(head(repo)).toBe(at);
      expect(judgedAt(repo)?.left?.judged?.grounds).toBe(SMALL.grounds);

      const person = routed(null);
      expect(await person.read()).toMatchObject({ left: null, built: false });
      await expect(recordRouteJudgment(person.place, await person.read(), SMALL, NOW)).rejects.toThrow(new ChainStop("the records owe another step than the orchestrator's judgment of the route, so its answer is not written"));
      expect(git(person.repo, "status", "--porcelain").trim()).toBe("");
    });

    it("is refused, with the routing as the person left it, where the worktree's routing holds an edit no commit holds: the person steps in by such an edit", async () => {
      const { repo, place, read } = routed();
      const stepped = git(repo, "show", `HEAD:${ROUTING}`).replace("| Review | through the review chain |", "| Review | straight to the PR |");
      write(repo, ROUTING, stepped);
      const at = head(repo);
      await expect(recordRouteJudgment(place, await read(), SMALL, NOW)).rejects.toThrow(new ChainStop(`${ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it`));
      expect(head(repo)).toBe(at);
      expect(readFileSync(join(repo, ROUTING), "utf8")).toBe(stepped);
      // An edit saved while the commit waits for the worktree's turn is read again in that turn, and is neither written over nor committed (round 1, finding 4).
      const late = routed();
      const waited = late.place.worktree;
      const before = head(waited);
      const saved = git(waited, "show", `HEAD:${ROUTING}`).replace("| Review | through the review chain |", "| Review | straight to the PR |");
      const turn = <T,>(act: () => Promise<T>): Promise<T> => {
        write(waited, ROUTING, saved);
        return act();
      };
      await expect(recordRouteJudgment(late.place, await late.read(), SMALL, NOW, undefined, turn)).rejects.toThrow(new ChainStop(`${ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it`));
      expect(head(waited)).toBe(before);
      expect(readFileSync(join(waited, ROUTING), "utf8")).toBe(saved);
    });
  });

  describe("a chain whose route is left to the orchestrator", () => {
    const ROUTING = `${DIRECTORY}/routing.md`;
    const answerOf = (route: string) => (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `I read the issue and the diff.\n\n\`\`\`iadd\nroute: ${route}\ngrounds: One file's greeting changes.\n\`\`\`\n` : judges(prompt));
    /** The work item `Cleared work` on the fake adapter whose orchestrator names the route given, its routing left to the orchestrator and committed, with `before` run on its worktree first. */
    const left = async (route: string, before: (worktree: string) => void = () => undefined) => {
      const noting = noted(roles({ orchestrator: answerOf(route) }));
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter });
      const a = stood.workItems[0]!;
      before(a.worktree);
      write(a.worktree, ROUTING, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
      const routed = commitAll(a.worktree, "chore: declare the work item's routing");
      expect(await stood.c.startChain(a.id)).toBe("done");
      return { ...stood, a, routed, started: noting.started };
    };
    const stagesOf = (chain: Chain): [string, number, string][] => chain.stages.map(({ kind, round, state }) => [kind, round, state]);

    it("runs the judgment of the route first on a built branch, and under the inspection alone writes the judged routing, then the broad gate and the inspection with no round, and the chain clears", async () => {
      const { c, a, routed, started } = await left("inspection");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["route", 0, "finished"], ["gate", 0, "finished"], ["inspection", 0, "finished"], ["pull-request", 0, "finished"]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator", "inspector"]);
      const prompt = started[0]?.prompt ?? "";
      expect(prompt.split("\n")[0]).toBe(`The judgment of the route of the work item \`${NAME}\`, in its worktree \`${a.worktree}\`. Every path below is from that worktree's top.`);
      expect(prompt).toContain("\n- The issue: the work item names none, so no issue's text is among what you read\n");
      expect(prompt).toContain("\nOwlery holds no cost of this repository's earlier work items.\n");
      expect(prompt).toContain("\nThe branch changed these paths outside the work item's directory against `main`, with the lines each added and removed:\n- `feature.txt`: 1 added, 0 removed\n");
      expect(prompt).toContain("diff --git a/feature.txt b/feature.txt");
      expect(prompt).not.toContain("diff --git a/agentory");
      const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
      expect(subjects).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record the orchestrator's judgment of the work item's route", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))).toMatchObject({ review: "straight to the PR", left: { judged: { day: TODAY, read: routed, grounds: "One file's greeting changes." } } });
    });

    it("runs round 1 after the judgment of the whole Owl Chain, and stops with the refusal's sentence where the answer names a route outside the four, with the routing as it was", async () => {
      const whole = await left("whole");
      const chain = await whole.c.chain(whole.a.id, "rested");
      expect(stagesOf(chain).slice(0, 2)).toEqual([["route", 0, "finished"], ["round", 1, "finished"]]);
      expect(routeRows(git(whole.a.worktree, "show", `HEAD:${ROUTING}`))?.review).toBe("through the review chain");

      const none = await left("none");
      const stopped = await none.c.chain(none.a.id, "stopped");
      expect(stopped.says).toBe("The orchestrator's judgment of the route failed: the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named `none`.");
      expect(stagesOf(stopped)).toEqual([["route", 0, "failed"]]);
      expect(head(none.a.worktree)).toBe(none.routed);
      expect(routeRows(git(none.a.worktree, "show", `HEAD:${ROUTING}`))?.left).toEqual({ judged: null });
    });

    it("runs the review rounds after the judgment of the review alone, with the person's destination kept, and rests at `reviewed` with no broad gate and no inspection", async () => {
      const { c, a, started } = await left("review");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain).slice(0, 2)).toEqual([["route", 0, "finished"], ["round", 1, "finished"]]);
      expect(chain.stages.filter(({ kind }) => kind === "gate" || kind === "inspection" || kind === "pull-request")).toEqual([]);
      const last = chain.stages.filter(({ kind }) => kind === "round").at(-1)?.round ?? 0;
      expect(chain.says).toBe(reviewedSays(last));
      expect(started.map(({ role }) => role?.role)).not.toContain("inspector");
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))).toMatchObject({ review: "through the review chain", inspection: "none", destination: "open the pull request", merge: "the person", left: { judged: { grounds: "One file's greeting changes." } } });
    });

    it("leaves the person's look as a step after the judgment of direct on a built branch, in the commit of the judged routing, runs no round, broad gate or inspection, and rests at `reviewed` with no round; with nothing built it writes no step, rests with the route chosen, and judges again once a build is committed", async () => {
      const looked = (route: string) => (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `\`\`\`iadd\nroute: ${route}\ngrounds: Done is the person's eye.\nlook: Open \`feature.txt\` and read the greeting.\n\`\`\`\n` : judges(prompt));
      const record = `${DIRECTORY}/decisions.md`;
      const run = async (before: (worktree: string) => void = () => undefined) => {
        const noting = noted(roles({ orchestrator: looked("direct") }));
        const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter });
        const a = stood.workItems[0]!;
        before(a.worktree);
        write(a.worktree, ROUTING, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
        const routed = commitAll(a.worktree, "chore: declare the work item's routing");
        expect(await stood.c.startChain(a.id)).toBe("done");
        return { ...stood, a, routed, started: noting.started };
      };
      const { c, a, routed, started } = await run();
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["route", 0, "finished"]]);
      expect(chain.says).toBe(reviewedSays(0));
      expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator"]);
      const last = commitsAfterMain(a.worktree).at(-1);
      expect(last).toMatchObject({ subject: "chore: record the orchestrator's judgment of the work item's route", paths: [record, ROUTING] });
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "open the pull request", left: { judged: { read: routed, grounds: "Done is the person's eye." } } });
      expect(readDecisionRecord(git(a.worktree, "show", `HEAD:${record}`)).steps).toEqual([{ id: 1, does: "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.", how: "Open `feature.txt` and read the greeting.", grounds: "Done is the person's eye.", by: "orchestrator", state: "left" }]);
      // The inbox carries the step once the daemon has read the record again.
      expect(await c.until(() => (c.workItem(a.id)?.steps?.length === 1 ? c.workItem(a.id)?.steps : undefined))).toEqual(readDecisionRecord(git(a.worktree, "show", `HEAD:${record}`)).steps);

      const bare = await run((worktree) => git(worktree, "reset", "--quiet", "--hard", "HEAD~1"));
      const rested = await bare.c.chain(bare.a.id, "rested");
      expect(rested.says).toBe(routeJudgedSays("direct", false, false));
      expect(stagesOf(rested)).toEqual([["route", 0, "finished"]]);
      expect(existsSync(join(bare.a.worktree, record))).toBe(false);
      write(bare.a.worktree, "feature.txt", "A greeting\n");
      const build = commitAll(bare.a.worktree, "feat: greet");
      bare.c.messages.length = 0;
      expect(await bare.c.startChain(bare.a.id)).toBe("done");
      const again = await bare.c.chain(bare.a.id, "rested");
      expect(again.says).toBe(reviewedSays(0));
      expect(bare.started.filter(({ role }) => role?.role === "orchestrator")).toHaveLength(2);
      expect(routeRows(git(bare.a.worktree, "show", `HEAD:${ROUTING}`))?.left?.judged?.read).toBe(build);
      expect(readDecisionRecord(git(bare.a.worktree, "show", `HEAD:${record}`)).steps.map(({ id, state }) => [id, state])).toEqual([[1, "left"]]);
    });

    it("rests once the orchestrator judged a branch that holds the records alone, with the route chosen and that the chain goes on once the work is built, and runs no round on the records", async () => {
      const { c, a, started } = await left("inspection", (worktree) => git(worktree, "reset", "--quiet", "--hard", "HEAD~1"));
      const chain = await c.chain(a.id, "rested");
      expect(chain.says).toBe("The orchestrator judged the route: the inspection alone. The chain goes on once the work is built.");
      expect(stagesOf(chain)).toEqual([["route", 0, "finished"]]);
      expect(started[0]?.prompt).toContain("\nNothing is built yet: the branch changed no path outside the work item's directory against `main`.\n");
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))?.left?.judged?.read).toBeNull();
    });
  });
});
