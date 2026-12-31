// layer: daemon
// A check of the work item's inspector module that fails alone in the
// daemon's chain (#147): the chain commits a failure record and hands the
// failure to a crafter's pass in place of stopping, a round reads the fix and
// the check runs again, and the chain stops with its reason where the same
// cases fail again or the pass rejected the failure; the pass is owed again
// from the records after it failed and after the daemon's end, and a run of
// the check stands in for the pass's output where the daemon keeps none.
// Every session runs on the fake adapter, on a copy of a world whose rounds
// settled, and no case starts an agent. The judgments from values stand in
// `chain-failed-gate.test.ts`, the stops where no failure is handed over in
// `chain-gate.test.ts`, and the pass's stage on a repository in
// `gate-failure-stages.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FAILURES_LINE, NOTES_ABOVE_LINE } from "../src/daemon/chain/prompts";
import { failureRecordText, withFailureClose } from "../src/daemon/gate-failure-record";
import { rejectedNoteSays } from "../src/daemon/gate-stage";
import { FAILED_IN_WORKTREE, ignoredSays, ranWhere } from "../src/daemon/gate-where";
import { gateText } from "../src/daemon/inspection-records";
import { BROAD_GATE, type Chain } from "../src/shared/protocol-chain";
import { type CrafterWork, askBlock, clean, fixes, givenInspection, roles, runSection } from "./chain-roles";
import { GATE_GIVEN, client, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TRAILER, commitAll, commitsAfterMain, head, refuseOnce, write } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its rounds settled, whose broad gate runs the command a case gives (`chain-run.ts#GATE_GIVEN`). */
const givenSettled = world(() => stageWorld("settled", ["Cleared work"], { gate: GATE_GIVEN }));

/** The failing case the stand-in check prints, and the notes it leaves. */
const CASE = "test/greet.test.ts > greets with a full stop";
const NOTES = "The broad gate failed in test/greet.test.ts.";
/** The broad gate's command: it passes where the worktree holds `fixed.txt` or `$OUT/passes` stands, and otherwise prints one failing case, leaves its notes and exits with 3. */
const GATE = `[ -e fixed.txt ] && exit 0; [ -e "$OUT/passes" ] && exit 0; echo " FAIL  ${CASE}"; echo "${NOTES}" > "$OWLERY_GATE_NOTES"; exit 3`;
/** The failure record of failure 1, from the worktree's top. */
const FAILURE = `${DIRECTORY}/trail/gate-failures/failure-1.md`;
/** What the daemon keeps of a failed run of work item 1, under its run folder. */
const KEPT = join("gate-output", "1-failure.json");
/** The line of a run whose passes changed no file git ignores. */
const NONE_CHANGED = ranWhere(ignoredSays({ folders: [], unread: [], read: true }, ""));
const FAILED = `The broad gate failed: the command exited with code 3${FAILED_IN_WORKTREE}`;

/** The number of the failure a pass's prompt names, or 0 for any other prompt. */
const passOn = (prompt: string): number => Number(/^The fix pass of failure (\d+) of a check /u.exec(prompt)?.[1] ?? "0");
/** A close block as a pass hands it back. */
const closeBlock = (...lines: string[]): string => ["```iadd", ...lines, "```", ""].join("\n");
const kinds = (chain: Chain): [string, string][] => chain.stages.map(({ kind, state }) => [kind, state]);
const subjects = (worktree: string): string[] => commitsAfterMain(worktree).map(({ subject }) => subject);

/** A folder outside every worktree, which the stand-in command reads `passes` in. */
function outside(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-failure-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** A crafter whose pass on a failure does `pass`, and whose fix pass on a round fixes its findings (`fixes`). */
function onFailure(pass: (cwd: string, prompt: string, failure: number) => string | undefined | Promise<string | undefined>): CrafterWork {
  return (cwd, prompt) => (passOn(prompt) === 0 ? fixes(cwd, prompt) : pass(cwd, prompt, passOn(prompt)));
}

/** The pass that commits `fixed.txt`, so the gate's command passes, and closes the failure `fixed` with that commit, naming the case the run printed. */
function fixesTheCase(cwd: string): string {
  write(cwd, "fixed.txt", "fixed\n");
  const commit = commitAll(cwd, "fix: answer the failed check");
  return closeBlock(`verdict: fixed ${commit}`, `case: ${CASE}`, "answer: The greeting ends with a full stop again.");
}

/** A copy of the settled world whose gate runs `GATE`, on the roles given, with the work item and the head the gate runs on first. */
async function settled(given: Parameters<typeof roles>[0]) {
  const out = outside();
  const stood = await standing(cleanups, ["Cleared work"], { world: givenSettled, gateCommand: GATE, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", OUT: out }, roleAdapter: roles({ proofer: clean, ...given }) });
  const a = stood.workItems[0]!;
  return { ...stood, out, a, failedOn: head(a.worktree) };
}

describe("a check that fails alone in the daemon's chain", () => {
  it("is handed to a crafter's pass in place of stopping: the chain commits failure 1 with nothing the run printed, runs the pass as a fix pass of the last round whose sentence names the check and whose prompt holds what the run printed and its notes, commits the pass's close, then a verifying round whose prompt names the record, and runs the check again, which commits its run block and owes the inspection (S1, S2 of #147)", async () => {
    const crafted: string[] = [];
    const proofed: string[] = [];
    const during: { says?: string; mode?: number; kept?: unknown } = {};
    let watch: { c: Awaited<ReturnType<typeof client>>; runDir: string } | undefined;
    const on = await settled({
      proofer: (given, prompt) => {
        proofed.push(prompt);
        return clean(given);
      },
      crafter: onFailure(async (cwd, prompt) => {
        crafted.push(prompt);
        if (watch !== undefined) {
          const { c, runDir } = watch;
          during.says = await c.until(() => {
            const says = c.workItem(1)?.chain?.says;
            return says?.startsWith("The fix pass") === true ? says : undefined;
          });
          during.mode = statSync(join(runDir, KEPT)).mode & 0o777;
          during.kept = JSON.parse(readFileSync(join(runDir, KEPT), "utf8"));
        }
        return fixesTheCase(cwd);
      }),
    });
    watch = { c: on.c, runDir: on.runDir };
    const { c, a, failedOn } = on;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(kinds(chain)).toEqual([["gate", "failed"], ["fix-pass", "finished"], ["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(chain.stages[0]).toMatchObject({ kind: "gate", round: 1, state: "failed", failure: `the command exited with code 3${FAILED_IN_WORKTREE}`, gate: { command: GATE_GIVEN, check: BROAD_GATE, exitCode: 3, output: true } });
    expect(chain.stages[1]).toMatchObject({ kind: "fix-pass", round: 1, state: "finished", gate: null });

    const commits = commitsAfterMain(a.worktree).slice(3);
    expect(commits.map(({ subject }) => subject)).toEqual(["chore: record failure 1 of a check", "fix: answer the failed check", "chore: record the fix pass of failure 1 of a check", "chore: record review round 2", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
    expect(commits[0]).toEqual({ subject: "chore: record failure 1 of a check", body: TRAILER, paths: [FAILURE] });
    const fix = git(a.worktree, "log", "-1", "--format=%H", "--", "fixed.txt").trim();
    const opened = failureRecordText({ workItem: NAME, number: 1, check: BROAD_GATE, head: failedOn, exit: 3 });
    expect(git(a.worktree, "show", `HEAD:${FAILURE}`)).toBe(withFailureClose(opened, { verdict: "fixed", commit: fix, cases: [CASE], answer: "The greeting ends with a full stop again." }));
    expect(git(a.worktree, `log`, "-1", "--format=%s", "--", FAILURE)).toBe("chore: record the fix pass of failure 1 of a check\n");

    // The pass was handed what the run printed and its notes, which no commit holds, and the chain's sentence named the check while it ran.
    expect(crafted).toHaveLength(1);
    expect(crafted[0]).toContain(`\`\`\`text\n FAIL  ${CASE}\n\`\`\``);
    expect(crafted[0]).toContain(`\`\`\`text\n${NOTES}\n\`\`\``);
    expect(git(a.worktree, "log", "-p", "main..HEAD")).not.toContain(NOTES);
    expect(during).toEqual({ says: "The fix pass of failure 1 of the broad gate is running.", mode: 0o600, kept: { number: 1, check: BROAD_GATE, head: failedOn, output: ` FAIL  ${CASE}\n`, cut: false, notes: `${NOTES}\n`, ignored: "" } });
    // The run after the round dropped what the failed run left.
    expect(existsSync(join(on.runDir, KEPT))).toBe(false);

    // Round 2's prompt names the failure record, and the gate's record holds the run at round 2's commit alone.
    expect(proofed).toHaveLength(1);
    expect(proofed[0]).toContain(`- ${FAILURES_LINE} \`${FAILURE}\`. `);
    const reviewed = git(a.worktree, "log", "-1", "--format=%H", "--", `${DIRECTORY}/trail/rounds/round-2.md`).trim();
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/trail/gate.md`)).toBe(gateText(null, NAME, { head: reviewed, base: a.baseCommit ?? "" }, null, null, null, NONE_CHANGED));
  });

  it("stops where the check fails alone again on a case the pass named, after the round that read the fix: no second record is written, the sentence names the check, the record and the case, and a start again at the same head runs the check and stops the same way (S3 of #147)", async () => {
    const { c, a } = await settled({
      crafter: onFailure((cwd) => {
        write(cwd, "unrelated.txt", "not the fix\n");
        const commit = commitAll(cwd, "fix: change something else");
        // The second case is what the run's notes alone hold.
        return closeBlock(`verdict: fixed ${commit}`, `case: ${CASE}`, `case: ${NOTES}`);
      }),
    });
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    const says = `${FAILED}, and what it printed or the notes it left hold again \`${CASE}\` and \`${NOTES}\`, which the fix pass of failure 1 named when it closed that failure fixed, at \`trail/gate-failures/failure-1.md\`.`;
    expect(stopped.says).toBe(says);
    expect(kinds(stopped)).toEqual([["gate", "failed"], ["fix-pass", "finished"], ["round", "finished"], ["gate", "failed"]]);
    expect(existsSync(join(a.worktree, DIRECTORY, "trail", "gate-failures", "failure-2.md"))).toBe(false);
    const before = subjects(a.worktree);
    expect(before.slice(3)).toEqual(["chore: record failure 1 of a check", "fix: change something else", "chore: record the fix pass of failure 1 of a check", "chore: record review round 2"]);

    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    const again = await c.chain(a.id, "stopped");
    expect([again.says, kinds(again).slice(4)]).toEqual([says, [["gate", "failed"]]]);
    expect(subjects(a.worktree)).toEqual(before);
  });

  it("runs the check again with no round after a pass that rejected the failure: stops where it fails alone, naming the record, and where it passes notes the rejected record above the run's block, which the inspection's prompt names (S5, S8 of #147)", async () => {
    const inspected: string[] = [];
    const on = await settled({
      crafter: onFailure(() => closeBlock("verdict: rejected", "answer: The case fails at the base too.")),
      inspector: (given, prompt) => {
        inspected.push(prompt);
        return runSection(givenInspection(prompt), "cleared", given.owed);
      },
    });
    const { c, a, out } = on;
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toBe(`${FAILED}, and the fix pass of failure 1 rejected that failure, at \`trail/gate-failures/failure-1.md\`.`);
    expect(kinds(stopped)).toEqual([["gate", "failed"], ["fix-pass", "finished"], ["gate", "failed"]]);
    expect(subjects(a.worktree).slice(3)).toEqual(["chore: record failure 1 of a check", "chore: record the fix pass of failure 1 of a check"]);

    writeFileSync(join(out, "passes"), "");
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested")).slice(3)).toEqual([["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    const passedAt = git(a.worktree, "log", "-1", "--format=%H", "--", FAILURE).trim();
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/trail/gate.md`)).toBe(gateText(null, NAME, { head: passedAt, base: a.baseCommit ?? "" }, rejectedNoteSays({ number: 1 }), null, null, NONE_CHANGED));
    expect(inspected).toHaveLength(1);
    expect(inspected[0]).toContain(NOTES_ABOVE_LINE);
  });

  it("owes the pass again from the records after a pass that handed back no close and after the daemon's end, at a press that goes on with the stopped chain, with the same output, and where the daemon keeps no output of the record's run runs the check in its place, writes no second record, and owes the pass on the record (S7, S11 of #147)", async () => {
    let passes = 0;
    const crafted: string[] = [];
    const on = await settled({
      crafter: onFailure((cwd, prompt) => {
        passes += 1;
        // What the run left stands after what a window shows (`gate-failure-stages.ts#failurePrompt`), and the session's scratch folder, new for each session, after it.
        crafted.push(prompt.slice(prompt.indexOf("What the run printed:"), prompt.indexOf("Your scratch folder is")));
        return passes < 3 ? undefined : fixesTheCase(cwd);
      }),
    });
    const { a } = on;
    expect(await on.c.startChain(a.id)).toBe("done");
    const noClose = "The fix pass of round 1 failed: the pass on failure 1 handed back no close block: a pass hands back one close block for its failure, and edits no line of the failure record.";
    expect((await on.c.chain(a.id, "stopped")).says).toBe(noClose);

    // The next daemon, on the same run folder, owes the pass and runs no check: the output it is handed is the one the run left.
    await on.d.close();
    const later = await client(await on.start(), cleanups);
    await later.message("ready");
    // A press of "Continue chain" is what goes on with the stopped chain (#927, W2).
    await later.until(() => (later.workItem(a.id)?.inspection === null ? true : undefined));
    expect(await later.asked({ type: "startInspection", requestId: 1, workItemId: a.id })).toEqual({ type: "inspectionStarted", requestId: 1, workItemId: a.id, offered: "chain" });
    const owedAgain = await later.until(() => {
      const chain = later.workItem(a.id)?.chain;
      return chain?.state === "stopped" && chain.stages.length > 2 ? chain : undefined;
    });
    expect([owedAgain.says, kinds(owedAgain)]).toEqual([noClose, [["gate", "failed"], ["fix-pass", "failed"], ["fix-pass", "failed"]]]);
    expect(crafted[1]).toBe(crafted[0]);

    // With no output kept of the record's own run, as where what is kept names another commit, the check runs again at the head, fails alone, and its output is handed to the pass on failure 1.
    const kept = JSON.parse(readFileSync(join(on.runDir, KEPT), "utf8")) as Record<string, unknown>;
    writeFileSync(join(on.runDir, KEPT), JSON.stringify({ ...kept, head: "0".repeat(40) }));
    later.messages.length = 0;
    expect(await later.startChain(a.id)).toBe("done");
    const rested = await later.chain(a.id, "rested");
    expect(kinds(rested).slice(3)).toEqual([["gate", "failed"], ["fix-pass", "finished"], ["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(subjects(a.worktree).filter((subject) => subject.startsWith("chore: record failure"))).toEqual(["chore: record failure 1 of a check"]);
    expect(crafted).toHaveLength(3);
    expect(crafted[2]).toBe(crafted[0]);
  });

  it("commits the run block of a check that passes in place of the pass where the daemon keeps no output it reads, and the open record then decides nothing (S7 of #147)", async () => {
    const on = await settled({ crafter: onFailure(() => undefined) });
    const { a, out } = on;
    expect(await on.c.startChain(a.id)).toBe("done");
    await on.c.chain(a.id, "stopped");
    // The next daemon, on the same run folder, reads the kept file alone, and a kept file that holds no output reads as none.
    await on.d.close();
    writeFileSync(join(on.runDir, KEPT), JSON.stringify({ number: 1, check: BROAD_GATE, head: on.failedOn }));
    writeFileSync(join(out, "passes"), "");
    const c = await client(await on.start(), cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["gate", "failed"], ["fix-pass", "failed"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(git(a.worktree, "show", `HEAD:${FAILURE}`)).toBe(failureRecordText({ workItem: NAME, number: 1, check: BROAD_GATE, head: on.failedOn, exit: 3 }));
  });

  it("has the orchestrator rule on a question the pass's answer asks, and goes on to the round (S1 of #147)", async () => {
    const asks = askBlock({ asks: "Does the greeting end with a full stop?", grounds: "The failing case reads one.", options: [["yes", "the fix stands"], ["no", "the case is wrong"]], default: "yes" });
    const { c, a } = await settled({ crafter: onFailure((cwd) => `${asks}\n${fixesTheCase(cwd)}`) });
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["gate", "failed"], ["fix-pass", "finished"], ["ruling", "finished"], ["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
  });

  it("hands the failure to the pass after one more run, at each start, where the daemon cannot write what the run left to its run folder, and holds no copy of it while the chain stands stopped (S1, S7 of #147)", async () => {
    const crafted: string[] = [];
    const on = await settled({
      crafter: onFailure((cwd, prompt) => {
        crafted.push(prompt);
        return crafted.length < 2 ? undefined : fixesTheCase(cwd);
      }),
    });
    const { c, a } = on;
    // A folder where the kept file stands refuses its write, its read and its removal.
    mkdirSync(join(on.runDir, KEPT), { recursive: true });
    expect(await c.startChain(a.id)).toBe("done");
    // The run that handed the failure over is followed by one that stands in for its lost output, and that run goes to the pass, which hands back no close.
    expect(kinds(await c.chain(a.id, "stopped"))).toEqual([["gate", "failed"], ["gate", "failed"], ["fix-pass", "failed"]]);
    // The stopped chain held nothing of the run, so the start again runs the check once more before the pass.
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested")).slice(3)).toEqual([["gate", "failed"], ["fix-pass", "finished"], ["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(subjects(a.worktree).filter((subject) => subject.startsWith("chore: record failure"))).toEqual(["chore: record failure 1 of a check"]);
    expect(crafted).toHaveLength(2);
    for (const prompt of crafted) {
      expect(prompt).toContain(`\`\`\`text\n FAIL  ${CASE}\n\`\`\``);
      expect(prompt).toContain(`\`\`\`text\n${NOTES}\n\`\`\``);
    }
  });

  it("stops the chain where the failure record is not committed, saying why, and hands the failure over at the next start (S1 of #147)", async () => {
    const { c, a, failedOn } = await settled({ crafter: onFailure((cwd) => fixesTheCase(cwd)) });
    refuseOnce(a.worktree, "chore: record failure 1 of a check");
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toMatch(new RegExp(`^${FAILED}, and its failure record was not committed: ${DIRECTORY}/trail/gate-failures/failure-1\\.md was written and not committed: `, "u"));
    expect([kinds(stopped), head(a.worktree)]).toEqual([[["gate", "failed"]], failedOn]);
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["gate", "failed"], ["gate", "failed"], ["fix-pass", "finished"], ["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
  });
});
