// layer: daemon
// The commit of the merge record of a crafter's pass on a merge of the base
// that the daemon's end cut or that git refused (#1940): the next start makes
// it from what the daemon kept, with no second pass, before the round that
// reads the merge; and a second refusal takes the record back, says why in the
// record of decisions, and leaves the merge, which the round reads, with the
// question and the step of the pass, which says that a later run may leave it
// again where the branch lost the merge. The pass
// itself stands in `daemon-merge-pass.test.ts`, and its world in
// `merge-pass-world.ts`. The other stages stand in `chain-stage-cut.test.ts`,
// `chain-frame-cut.test.ts`, `chain-build-cut.test.ts` and
// `chain-inspection-cut.test.ts`. Every session runs on the fake adapter with
// the suite's stand-in for `gh`, and no case starts an agent.
import { cpSync, existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { MERGES_LINE } from "../src/daemon/chain/prompts";
import { CUT_STAGE_SUBJECT, mergePassSubject } from "../src/daemon/chain/record-names";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { askBlock } from "./chain-roles";
import { type Cleanups, head, refuseOnce, status } from "./chain-work-item";
import { LEAVES, ended, keptAt, readsHead, readsKept, under } from "./cut-stages";
import { conflictingWork, directoryOf, handedCleared, mergesPrompt, resolves } from "./merge-pass-world";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const handedWork = world(handedCleared);
const SUBJECT = mergePassSubject(1);
const question = askBlock({ asks: "Which greeting stands first?", grounds: "Each work names its own." });

/** The world's work item in conflict with its base, whose crafter resolves the merge, leaves a step and asks a question, with the paths of what the pass's commit holds. */
async function conflicting() {
  const w = await conflictingWork(cleanups, handedWork, (cwd, prompt) => (mergesPrompt(prompt) ? `${resolves(cwd)}\n${LEAVES}\n${question}` : undefined));
  const directory = directoryOf(w.a.worktree);
  const [record, decisions] = [`${directory}/trail/merges/merge-1.md`, `${directory}/decisions.md`];
  return { ...w, directory, record, decisions, passes: () => w.crafted.filter(mergesPrompt).length, at: (commit = "HEAD") => readDecisionRecord(readsHead(w.a.worktree, decisions, commit)) };
}

/** What stands once the chain read the merge: the record's commits with their paths, the steps, the rulings and git's status. */
const recordedOnce = (w: Awaited<ReturnType<typeof conflicting>>) => ({
  commits: under(w.a.worktree, SUBJECT).map((commit) => git(w.a.worktree, "show", "--name-only", "--format=", commit).trim().split("\n")),
  steps: w.at().steps.map(({ does }) => does),
  decided: w.at().decisions.map(({ decided }) => decided),
  passes: w.passes(),
  kept: existsSync(keptAt(w.runDir)),
  loose: status(w.a.worktree),
});
const ONCE = (w: Awaited<ReturnType<typeof conflicting>>) => ({ commits: [[w.decisions, w.record].sort()], steps: ["Publish the page."], decided: ["The frame answers question 1."], passes: 1, kept: false, loose: [] });

describe("a merge record whose commit was cut or refused", () => {
  it("is committed once by the next daemon, which starts no second pass, rules on its question and has the round read it (S1, S4, S13)", async () => {
    const w = await conflicting();
    const { worktree } = w.a;
    const [records, file] = [join(w.made.base, "cut"), join(w.made.base, "cut.json")];
    refuseOnce(worktree, SUBJECT, `cp -R '${join(worktree, w.directory)}' '${records}'; cp '${keptAt(w.runDir)}' '${file}'`);
    const first = await w.start();
    expect((await first.chain(w.a.id, "stopped")).says).toContain("error: the signer refuses; the chain's next start makes that commit again");
    await w.close();
    // The worktree and the kept commit stand again as the daemon left them when it asked git for the commit.
    rmSync(join(worktree, w.directory), { recursive: true });
    cpSync(records, join(worktree, w.directory), { recursive: true });
    cpSync(file, keptAt(w.runDir));
    const merged = head(worktree);
    expect(readsKept(w.runDir)).toMatchObject({ stage: { kind: "fix-pass", round: 1 }, head: merged, texts: [{ path: w.record, before: null }], refused: null, blocks: [{ is: "step" }, { is: "ask" }], then: { asks: null, stops: null } });

    const c = await w.start();
    await c.startChain(w.a.id);
    const chain = await ended(c);
    expect(chain.state).toBe("rested");
    expect(recordedOnce(w)).toEqual(ONCE(w));
    expect(chain.stages.slice(0, 3).map(({ kind, round, state }) => [kind, round, state])).toEqual([["fix-pass", 1, "finished"], ["ruling", 1, "finished"], ["round", 2, "finished"]]);
    expect(w.proofed.at(-1)).toContain(`- ${MERGES_LINE} \`${w.record}\`.`);
  });

  it("stays in the worktree where git refuses it, and is committed once by the next start (S16)", async () => {
    const w = await conflicting();
    refuseOnce(w.a.worktree, SUBJECT);
    const c = await w.start();
    expect((await c.chain(w.a.id, "stopped")).says).toBe(`The fix pass of round 1 failed: ${w.record} was written and not committed: error: the signer refuses; the chain's next start makes that commit again before it starts any session.`);
    expect(readFileSync(join(w.a.worktree, w.record), "utf8")).toBe(readsKept(w.runDir).texts[0]?.after);
    expect(await c.startChain(w.a.id)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(recordedOnce(w)).toEqual(ONCE(w));
  });

  it("is taken back at a second refusal, with the merge left on the branch, why in the record, and the step in its words and the ruling on the question of the pass, and the round reads the merge with no second pass (S9, H4)", async () => {
    const w = await conflicting();
    refuseOnce(w.a.worktree, SUBJECT);
    const c = await w.start();
    await c.chain(w.a.id, "stopped");
    const merged = head(w.a.worktree);
    refuseOnce(w.a.worktree, SUBJECT);
    expect(await c.startChain(w.a.id)).toBe("done");
    const chain = await ended(c);
    expect(chain.state).toBe("rested");
    expect(recordedOnce(w)).toEqual({ commits: [], steps: ["Publish the page."], decided: ["The merge of the base that a pass of round 1 made stands with no record, since the pass's answer was not committed.", "The frame answers question 1."], passes: 1, kept: false, loose: [] });
    expect(w.at().steps.map(({ grounds }) => grounds)).toEqual(["A publication leaves the machine."]);
    expect(under(w.a.worktree, CUT_STAGE_SUBJECT).map((commit) => git(w.a.worktree, "rev-parse", `${commit}~1`).trim())).toEqual([merged]);
    expect(chain.stages[0]).toMatchObject({ kind: "fix-pass", state: "failed", failure: "Owlery took back the commit of its record, and the merge it made stays on the branch with no record. It was refused again: error: the signer refuses" });
    expect(chain.stages.slice(1, 3)).toMatchObject([{ kind: "ruling", round: 1 }, { kind: "round", round: 2 }]);
    expect(w.proofed.at(-1)).toContain(merged.slice(0, 7));
  });

  it("is taken back, and leaves its question and its step in the record, which says that a later run may leave it again, where the branch was put back to before the merge, which the pass owes again (S7, H4, #2009, S5)", async () => {
    const w = await conflicting();
    refuseOnce(w.a.worktree, SUBJECT);
    const c = await w.start();
    await c.chain(w.a.id, "stopped");
    git(w.a.worktree, "reset", "--quiet", "HEAD~1");
    git(w.a.worktree, "checkout", "--quiet", "HEAD", "--", ".");
    git(w.a.worktree, "clean", "--quiet", "-f", "--", "meeting.txt");
    expect(await c.startChain(w.a.id)).toBe("done");
    await c.until(() => (under(w.a.worktree, CUT_STAGE_SUBJECT).length === 1 && c.workItem(w.a.id)?.chain?.state !== "running" ? true : undefined));
    const [said = ""] = under(w.a.worktree, CUT_STAGE_SUBJECT);
    const { decisions, steps, stageQuestions } = w.at(said);
    expect([decisions.map(({ decided }) => decided), steps.map(({ does, grounds }) => [does, grounds]), stageQuestions.map(({ asks }) => asks)]).toEqual([["The fix pass of round 1 runs again whole, since its first answer was not committed."], [["Publish the page.", "A publication leaves the machine. The fix pass of round 1 did not finish in the run that left this step, and a later run may leave the same act again in other words."]], ["Which greeting stands first?"]]);
  });
});
