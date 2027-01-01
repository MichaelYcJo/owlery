// layer: daemon
// The repository's push hook at the pushes the daemon makes for a pull request
// (#2086): the chain's stage, a person's press and the send of a person's
// marks, each over real git with a bare remote and a stand-in for `gh`, and
// what the lists then say. Every session runs on the fake adapter. Where a push
// starts and the sentences are `pull-request-push.test.ts`'s.
import { existsSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { withStep } from "../src/daemon/decision-record-text";
import { RepositoryStore } from "../src/daemon/repositories";
import { clean, roles } from "./chain-roles";
import { standing, stageWorld } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { committed } from "./heavy-merge-cases";
import { branchOf, git } from "./repositories";
import { standIn } from "./stand-ins";
import { BASE, urlOf } from "./watch-merge-cases";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item once its chain was cleared, so a chain started on it runs the pull request stage alone. */
const clearedWork = world(() => stageWorld("cleared"));

/** Gives the repository a push hook that notes the folder it ran in, and refuses while the file `refuses` stands beside the notes. `ran` gives the folders since the last ask. */
function hooked(base: string, repo: string) {
  const marks = join(base, "hook-ran.txt");
  const refuses = join(base, "hook-refuses");
  standIn(join(repo, ".git", "hooks", "pre-push"), `pwd -P >> '${marks}'\n[ ! -e '${refuses}' ] || { echo 'a check failed'; exit 1; }`);
  return {
    ran: (): string[] => {
      const folders = existsSync(marks) ? readFileSync(marks, "utf8").trimEnd().split("\n") : [];
      rmSync(marks, { force: true });
      return folders;
    },
    refuses: (yes: boolean): void => (yes ? writeFileSync(refuses, "") : rmSync(refuses)),
  };
}

describe("the push hook of a repository whose pull request the chain or a press opens", () => {
  it.each(["the chain's stage", "a person's press"])("runs in the main checkout at the push of %s, which the work item says until the person's own push of the same commit ran it in the worktree (S7, S52)", async (by) => {
    const { c, made: { base, repo }, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    const hook = hooked(base, repo);
    if (by === "a person's press") expect(await c.asked({ type: "openPullRequest", requestId: 90, workItemId: a.id })).toMatchObject({ type: "pullRequestOpened" });
    else {
      expect(await c.startChain(a.id)).toBe("done");
      await c.chain(a.id, "rested");
    }
    const item = await c.until(() => (c.workItem(a.id)?.pullRequest ? c.workItem(a.id) : undefined));
    expect(hook.ran()).toEqual([realpathSync(repo)]);
    expect([item?.pullRequest?.state, item?.pullRequest?.pushed]).toEqual(["open", head(a.worktree)]);
    expect(item?.pushHooks).toContain(`The repository's push hook ran in the repository's main checkout when Owlery pushed \`${head(a.worktree).slice(0, 7)}\``);
    expect(await c.asked({ type: "pushWorkItem", requestId: 1, workItemId: a.id })).toMatchObject({ type: "pushed", upToDate: true });
    expect(hook.ran()).toEqual([realpathSync(a.worktree)]);
    expect(await c.until(() => (c.workItem(a.id)?.pushHooks === null ? "nothing more" : undefined))).toBe("nothing more");
  });

  it("stops the stage where it refuses, and the next start opens the pull request with no push once the person pushed from the window, where it ran in the worktree (S8, S9)", async () => {
    const { c, made: { base, repo }, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    const hook = hooked(base, repo);
    hook.refuses(true);
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toBe(`The pull request stage failed: the repository's push hook refused the push. It ran in the repository's main checkout, \`${realpathSync(repo)}\`, and checked the files there and not this branch's. It printed: a check failed. Push the branch from the Changes tab, where the hook runs in the worktree, and then have Owlery go on.`);
    expect([hook.ran(), gh.calls().filter((call) => call[1] === "create"), c.workItem(a.id)?.pullRequest]).toEqual([[realpathSync(repo)], [], null]);
    hook.refuses(false);
    expect(await c.asked({ type: "pushWorkItem", requestId: 1, workItemId: a.id })).toMatchObject({ type: "pushed", upToDate: false });
    expect(hook.ran()).toEqual([realpathSync(a.worktree)]);
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const item = c.workItem(a.id);
    expect([hook.ran(), gh.calls().filter((call) => call[1] === "create").length, item?.pullRequest?.pushed, item?.pushHooks]).toEqual([[], 1, head(a.worktree), null]);
  });
});

describe("the push hook of a repository at the send of a person's marks (S10)", () => {
  it("runs in the main checkout, and the marks reach the pull request, which merges", async () => {
    // The first work item's record holds one step left, and its branch and its base stand on the bare remote.
    const w = await committed(["running-2", "remote"], (record) => writeFileSync(record, withStep("", { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" })));
    const { repo, base } = w.made;
    git(repo, "push", "--quiet", "origin", "main", BASE, ...w.workItems.map(branchOf));
    w.gh.set("list", JSON.stringify([{ number: w.first.id, url: urlOf(w.first.id), headRefOid: "", body: "Closes #7.", isCrossRepository: false }]));
    const hook = hooked(base, repo);
    const c = await w.window({ prPollMs: 200 });
    const pull = () => c.workItem(w.first.id)?.pullRequest;
    await c.until(() => (pull()?.personHold === "step" ? true : undefined));
    expect(await c.asked({ type: "markStepTaken", requestId: 101, workItemId: w.first.id, stepId: 1 })).toMatchObject({ type: "done" });
    await c.until(() => (pull()?.state === "merged" ? true : undefined));
    expect([hook.ran(), git(join(base, "origin.git"), "rev-parse", `refs/heads/${w.branch}`).trim()]).toEqual([[realpathSync(repo)], head(w.first.worktree)]);
    // The lists say nothing beside a merged pull request, and the store holds what the push told.
    expect(new RepositoryStore(w.runDir).workItem(w.first.id)?.item.hookRan).toEqual({ commit: head(w.first.worktree), says: expect.stringContaining("The repository's push hook ran in the repository's main checkout when") });
  });
});
