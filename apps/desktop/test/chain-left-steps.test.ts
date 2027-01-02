// layer: daemon
// The chain after an inspection that cleared the work and left a step for the
// person: it goes on to its pull request with that one inspection, and the
// person's mark that the step is taken, on which a merge they delegated waits,
// starts no inspector either. Every session runs on the fake adapter, on a
// temporary repository with a bare remote and a stand-in for `gh`, and no case
// starts an agent. Which change of `decisions.md` leaves an inspection
// standing is held over real histories by `left-steps.test.ts`, and a mark
// committed beside a decision, which starts an inspector again, by
// `chain-pull-request-merge.test.ts`.
import { afterEach, describe, expect, it } from "vitest";
import { delegated, viewAt } from "./chain-delegated";
import { WHOLE_TO_BRANCH, clean, noted, roles, runSection } from "./chain-roles";
import { PULL_REQUEST_URL, client, heldGit, stageWorld, standing } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { type Cleanups, commitsAfterMain, head } from "./chain-work-item";
import { LEAVES } from "./cut-stages";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Merged work` as `standing` builds it, which `chain-delegated.ts#delegated` starts its daemon on. */
const mergedWork = world(() => stageWorld("built", ["Merged work"]));

/** The work item `Cleared work` with the broad gate's run on record, whose chain ends at the inspector's verdict. */
const gatedWork = world(() => stageWorld("gated", undefined, { route: WHOLE_TO_BRANCH }));

describe("the chain of a work item whose inspector left a step for the person", () => {
  it("sends that step in the first lists that show the chain at rest (#2281)", async () => {
    // No read on the timer comes while the chain runs, so the lists hold what the chain's own acts read.
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: roles({ inspector: (given) => `${LEAVES}\n${runSection(given)}` }), commitPollMs: 600_000 });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    await chainEnds(c, id, "rested");
    const sent = c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter((item) => item.id === id) : []));
    const started = sent.findIndex(({ chain }) => chain?.state === "running");
    expect(sent.slice(started).find(({ chain }) => chain?.state === "rested")?.steps).toMatchObject([{ does: "Publish the page.", state: "left", by: "inspector" }]);
  });

  it("opens the pull request with the inspection cleared at its head and one inspector, holds the merge the person delegated by that step alone and while the mark's commit is made, and merges at the mark's commit once the chain has pushed it, with no second inspector (S1, S6, S13)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean, inspector: (given) => `${LEAVES}\n${runSection(given)}` }));
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: adapter });
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200, roleAdapter: adapter });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    const inspectors = (): number => started.filter(({ role }) => role?.role === "inspector").length;
    const merges = (): string[][] => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "merge");
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    /** Waits until two more reads of the pull request have begun, so one that began before this call has ended. */
    const read = async (): Promise<void> => {
      const from = views();
      await c.until(() => (views() >= from + 2 ? true : undefined));
    };
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect([chain.says, chain.stages.map(({ kind }) => kind).slice(-3), inspectors()]).toEqual(["Pull request #1 is open.", ["gate", "inspection", "pull-request"], 1]);
    const at = head(a.worktree);
    // The verdict's commit is the head, and it holds the step beside the verdict.
    expect(commitsAfterMain(a.worktree).at(-1)).toMatchObject({ subject: "chore: record the inspector's verdict", paths: [expect.stringMatching(/decisions\.md$/u), expect.stringMatching(/inspection\.md$/u)] });
    await c.until(() => (at.startsWith(c.workItem(a.id)?.commits?.[0]?.hash ?? "-") && c.workItem(a.id)?.inspection?.state === "cleared" && c.workItem(a.id)?.steps?.length === 1 ? true : undefined));
    expect(c.workItem(a.id)?.steps).toMatchObject([{ does: "Publish the page.", state: "left", by: "inspector" }]);

    // Every check of GitHub's passed at a cleared head, and the step holds the merge.
    stood.gh.answer("view", viewAt(at));
    await read();
    expect(merges()).toEqual([]);
    const committing = heldGit(cleanups, stood.made.base, `[ "$1" = commit ] && case "$3" in *"took step"*) true ;; *) false ;; esac`);
    const step = c.workItem(a.id)?.steps?.[0]?.id ?? 0;
    expect(await c.asked({ type: "markStepTaken", requestId: 3, workItemId: a.id, stepId: step })).toMatchObject({ type: "done" });
    await c.until(() => (committing.waiting() ? true : undefined));
    await read();
    expect([head(a.worktree), merges()]).toEqual([at, []]);
    committing.release();

    // The chain that rested runs again for its pull request stage alone, whose push carries the mark.
    const again = await c.until(() => {
      const now = c.workItem(a.id)?.chain;
      return now?.state === "rested" && now.stages.length > chain.stages.length ? now : undefined;
    });
    expect([again.stages.slice(chain.stages.length).map(({ kind, state }) => [kind, state]), inspectors()]).toEqual([[["pull-request", "finished"]], 1]);
    const marked = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s", `${at}..${marked}`).trim()).toBe(`chore: record that the person took step ${String(step)}`);
    expect([git(stood.remote, "rev-parse", `refs/heads/${branchOf(a)}`).trim(), merges()]).toEqual([marked, []]);
    stood.gh.answer("view", viewAt(marked));
    await c.until(() => (merges().length === 1 ? true : undefined));
    expect(merges()).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", marked]]);
    expect(c.workItem(a.id)?.inspection?.state).toBe("cleared");
    expect(inspectors()).toBe(1);
  });
});
