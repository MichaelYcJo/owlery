// layer: daemon
// The repository's push hook at the pushes the daemon makes for a pull request
// (#2086): the chain's stage and the send of a person's marks, each over real
// git with a bare remote and a stand-in for `gh`, and what the lists then say.
// Every session runs on the fake adapter. Where a push starts and the
// sentences are `pull-request-push.test.ts`'s, and what is unread
// `unread-work.test.ts`'s.
import { existsSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { withStep } from "../src/daemon/decision-record-text";
import { RepositoryStore } from "../src/daemon/repositories";
import { type CrafterWork, clean, fixes, roles } from "./chain-roles";
import { standing, stageWorld } from "./chain-run";
import { type Cleanups, head, write } from "./chain-work-item";
import { committed } from "./heavy-merge-cases";
import { branchOf, git } from "./repositories";
import { standIn } from "./stand-ins";
import { BASE, urlOf } from "./watch-merge-cases";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item once phase 1 of its build stands, so its chain reviews it, and once its chain was cleared, so a chain started on it runs the pull request stage alone. */
const builtWork = world(() => stageWorld("built"));
const clearedWork = world(() => stageWorld("cleared"));

/** Gives the repository a push hook that notes the folder it ran in, and refuses while the file `refuses` stands beside the notes, and a folder git ignores. `ran` gives the folders since the last ask. */
function hooked(base: string, repo: string) {
  const marks = join(base, "hook-ran.txt");
  const refuses = join(base, "hook-refuses");
  standIn(join(repo, ".git", "hooks", "pre-push"), `pwd -P >> '${marks}'\n[ ! -e '${refuses}' ] || { echo 'a check failed'; exit 1; }`);
  writeFileSync(join(repo, ".git", "info", "exclude"), "local/\n");
  return {
    ran: (): string[] => {
      const folders = existsSync(marks) ? readFileSync(marks, "utf8").trimEnd().split("\n") : [];
      rmSync(marks, { force: true });
      return folders;
    },
    refuses: (yes: boolean): void => (yes ? writeFileSync(refuses, "") : rmSync(refuses)),
  };
}

describe("the push hook of a repository whose pull request the chain opens", () => {
  it("runs in the main checkout where a stage changed a file git ignores, which the work item says with that file until the person's own push of the same commit ran it in the worktree (S7, S52)", async () => {
    const crafter: CrafterWork = (cwd, prompt) => {
      write(cwd, "local/tool.sh", "echo changed\n");
      return fixes(cwd, prompt);
    };
    const { c, made: { base, repo }, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ crafter }) });
    const a = workItems[0]!;
    const hook = hooked(base, repo);
    write(a.worktree, "local/tool.sh", "echo installed\n");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(hook.ran()).toEqual([realpathSync(repo)]);
    const item = c.workItem(a.id);
    expect([item?.pullRequest?.state, item?.pullRequest?.pushed]).toEqual(["open", head(a.worktree)]);
    expect(item?.pushHooks).toContain(`The repository's push hook ran in the repository's main checkout when Owlery pushed \`${head(a.worktree).slice(0, 7)}\``);
    expect(item?.pushHooks).toContain("files git ignores changed: in `local/`, `local/tool.sh` changed");
    expect(await c.asked({ type: "pushWorkItem", requestId: 1, workItemId: a.id })).toMatchObject({ type: "pushed", upToDate: true });
    expect(hook.ran()).toEqual([realpathSync(a.worktree)]);
    expect(await c.until(() => (c.workItem(a.id)?.pushHooks === null ? "nothing more" : undefined))).toBe("nothing more");
  });

  it("stops the stage where it refuses, in the worktree a review read whole, and the next start opens the pull request with no push once the person pushed (S8, S9, S51)", async () => {
    const { c, made: { base, repo }, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    const hook = hooked(base, repo);
    hook.refuses(true);
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toBe(`The pull request stage failed: the repository's push hook refused the push. It ran in the work item's worktree, \`${a.worktree}\`. It printed: a check failed. Push the branch from the Changes tab, where the hook runs in the worktree, and then have Owlery go on.`);
    expect([hook.ran(), gh.calls().filter((call) => call[1] === "create"), c.workItem(a.id)?.pullRequest]).toEqual([[realpathSync(a.worktree)], [], null]);
    hook.refuses(false);
    expect(await c.asked({ type: "pushWorkItem", requestId: 1, workItemId: a.id })).toMatchObject({ type: "pushed", upToDate: false });
    hook.ran();
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const item = c.workItem(a.id);
    expect([hook.ran(), gh.calls().filter((call) => call[1] === "create").length, item?.pullRequest?.pushed, item?.pushHooks]).toEqual([[], 1, head(a.worktree), null]);
  });
});

describe("the push hook of a repository at the send of a person's marks (S10)", () => {
  it("runs in the main checkout where a file of the worktree is unread, and the marks reach the pull request, which merges", async () => {
    // The first work item's record holds one step left, and its branch and its base stand on the bare remote.
    const w = await committed(["running-2", "remote"], (record) => writeFileSync(record, withStep("", { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" })));
    const { repo, base } = w.made;
    git(repo, "push", "--quiet", "origin", "main", BASE, ...w.workItems.map(branchOf));
    w.gh.set("list", JSON.stringify([{ number: w.first.id, url: urlOf(w.first.id), headRefOid: "", body: "Closes #7.", isCrossRepository: false }]));
    const hook = hooked(base, repo);
    write(w.first.worktree, "unread.txt", "nobody's\n");
    const c = await w.window({ prPollMs: 200 });
    const pull = () => c.workItem(w.first.id)?.pullRequest;
    await c.until(() => (pull()?.personHold === "step" ? true : undefined));
    expect(await c.asked({ type: "markStepTaken", requestId: 101, workItemId: w.first.id, stepId: 1 })).toMatchObject({ type: "done" });
    await c.until(() => (pull()?.state === "merged" ? true : undefined));
    expect([hook.ran(), git(join(base, "origin.git"), "rev-parse", `refs/heads/${w.branch}`).trim()]).toEqual([[realpathSync(repo)], head(w.first.worktree)]);
    // The lists say nothing beside a merged pull request, and the store holds what the push told.
    expect(new RepositoryStore(w.runDir).workItem(w.first.id)?.item.hookRan).toEqual({ commit: head(w.first.worktree), says: expect.stringContaining("These changed after the inspection read the branch: `unread.txt`.") });
  });
});
