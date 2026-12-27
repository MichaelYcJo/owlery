// layer: daemon
// What the daemon reads and hands of a work item whose base branch bears a
// name a record's `target:` line does not take, such as `release/1.0+rc`
// (#2055), after a merge of that branch: the inspection the head holds, the
// prompt of a build, and the check the base names in `Test runner`, each as it
// is with a base named `main`. Every session runs on the fake adapter, on a
// temporary repository, with a stand-in for `gh`, and no case starts an agent
// or a pane. The conditions under which git reads such a branch stand in
// `odd-base.test.ts` and `chain-odd-base.test.ts`.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { testRunnerBodySays } from "../src/shared/test-runner-says";
import { viewAt } from "./chain-delegated";
import { builds, clean, commitInspection, framedForBuild, noted, planOf, roles } from "./chain-roles";
import { PULL_REQUEST_URL, type Stage, stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, head, write } from "./chain-work-item";
import { cleanups as pressCleanups, pressing } from "./merge-pull-request-cases";
import { branchOf, git } from "./repositories";
import { baseNames } from "./test-runner-merge-cases";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of [...cleanups.splice(0), ...pressCleanups.splice(0)].reverse()) await cleanup();
});

const ODD = "release/1.0+rc";

/** The world of `stageWorld` whose base branch, `main`, bears the odd name, as its work items store it. */
async function onOddBase(stage: Stage) {
  const built = await stageWorld(stage);
  git(built.made.repo, "branch", "-m", "main", ODD);
  const workItems = built.workItems.map((item) => ({ ...item, baseBranch: ODD }));
  writeFileSync(join(built.runDir, "work-items.json"), JSON.stringify(workItems));
  return { ...built, workItems };
}

const mainWork = world(() => stageWorld("built"));
const oddWork = world(() => onOddBase("built"));
/** The same work item cleared, whose round 1 record names the commit its work starts from in place of the base's name. */
const oddCleared = world(async () => {
  const built = await onOddBase("built");
  const [a] = built.workItems;
  commitInspection(a!.worktree, { workItem: NAME, branch: branchOf(a!), base: a!.baseCommit, round: a!.baseCommit, against: a!.baseCommit });
  return built;
});

describe("a work item on a base branch no `target:` line can name (#2055)", () => {
  it.each(["whole", "inspection"] as const)("reads its inspection after a merge of the base as it does with a base named `main`, and never the base's file as a change after the clearance, on the route `%s`", async (route) => {
    const readOn = async (from: typeof mainWork, base: string) => {
      const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { world: from, roleAdapter: roles({ proofer: clean }), commitPollMs: 100 });
      const a = workItems[0]!;
      write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route, destination: "pull-request", answered: TODAY }));
      commitAll(a.worktree, "chore: declare the work item's routing");
      expect(await c.startChain(a.id)).toBe("done");
      await c.chain(a.id, "rested");
      await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? true : undefined));
      write(made.repo, "other.txt", "The base's own\n");
      commitAll(made.repo, "feat: the base moves");
      git(a.worktree, "merge", "--quiet", "--no-edit", base);
      const at = head(a.worktree);
      const { state, why } = await c.until(() => {
        const item = c.workItem(a.id);
        return item?.branchHead === at && item.inspection != null && item.inspection.state !== "cleared" ? item.inspection : undefined;
      });
      return { state, why: why?.replace(/`[0-9a-f]{7,40}`/gu, "`<commit>`") };
    };
    const said = { main: await readOn(mainWork, "main"), odd: await readOn(oddWork, ODD) };
    expect(said.odd).toEqual(said.main);
    expect(said.odd.why).toBe("The broad gate is owed after the cleared commit `<commit>`.");
  }, 60_000);

  it("hands the crafter of a phase the base branch and the commit the branch last shared with it as the phase's start, and no commit of the base as one an earlier stage made", async () => {
    const { adapter, started } = noted(roles({ proofer: clean, crafter: builds, crafterSays: () => "The phase is built." }));
    const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { world: oddWork, roleAdapter: adapter });
    const a = workItems[0]!;
    framedForBuild(a, planOf([""]));
    write(made.repo, "other.txt", "The base's own\n");
    const moved = commitAll(made.repo, "feat: the base moves");
    git(a.worktree, "merge", "--quiet", "--no-edit", ODD);
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const prompt = started[0]?.prompt ?? "";
    expect(prompt).toContain(`, against the base \`${ODD}\`\n- The phase starts after: \`${moved}\`\n`);
    expect(prompt).not.toContain("feat: the base moves");
    expect(prompt).not.toContain("An earlier stage of this phase made these commits");
  });

  it("names, in the inspection sheet and in the body the stage, a person's press and the watch each write, the check the base branch came to name after round 1's record", async () => {
    const item = { baseBranch: ODD };
    /** The base branch names the check after the clearance, and the work item's branch holds no commit of that. */
    const names = (worktree: string): void => baseNames(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim(), ".."), ODD, "suite");
    const writtenBody = (gh: Awaited<ReturnType<typeof pressing>>["gh"], by: "create" | "edit"): string => gh.bodies()[gh.calls().findIndex((call) => call[1] === by)] ?? "";
    const stage = await pressing(() => ({}), {}, { ...item, pullRequest: null }, names, oddCleared);
    expect(await stage.c.asked({ type: "readBackRecords", requestId: 80, workItemId: stage.a.id })).toMatchObject({ type: "backRecords", records: { testRunner: "suite" } });
    expect(await stage.c.startChain(stage.a.id)).toBe("done");
    await stage.c.chain(stage.a.id, "rested");
    expect(writtenBody(stage.gh, "create")).toContain(testRunnerBodySays("suite"));
    const press = await pressing(() => ({}), {}, { ...item, pullRequest: null }, names, oddCleared);
    expect(await press.c.asked({ type: "openPullRequest", requestId: 81, workItemId: press.a.id })).toMatchObject({ type: "pullRequestOpened" });
    expect(writtenBody(press.gh, "create")).toContain(testRunnerBodySays("suite"));
    const watch = await pressing(() => ({ pushed: "" }), { prPollMs: 100, prRestPollMs: 100 }, item, names, oddCleared);
    watch.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(watch.a), isCrossRepository: false, body: "" }]) });
    watch.gh.answer("view", viewAt(watch.at, { baseRefName: ODD }));
    await watch.c.until(() => (watch.c.workItem(watch.a.id)?.pullRequest?.pushed === watch.at ? true : undefined));
    expect(writtenBody(watch.gh, "edit")).toContain(testRunnerBodySays("suite"));
  });
});
