// layer: daemon
// A stage that leaves in the worktree a repository Owlery's record does not
// hold (#470), over the chain of a daemon: the stop that names it, the two
// ways on, the commit that waits, a daemon that ends during the stage, and
// that no git of the daemon's runs what the repository names. Which
// repositories a read names is `planted-gitlinks.test.ts`'s. Each case runs a
// fix pass of a crafter on the fake adapter in a temporary repository with
// real git, and none starts an agent.
import { existsSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadsStood, whyNoGit } from "../src/daemon/planted-gitlinks-kept";
import { fixes, type CrafterWork } from "./chain-roles";
import type { Cleanups } from "./chain-work-item";
import { CUTS, type Cut, cutStages, ended, readsKept, under } from "./cut-stages";
import { changed } from "./hand-git-cases";
import { ready } from "./planted-repositories";
import { git } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  beforeRead = (): void => {};
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);
const SUBJECT = CUTS["fix-pass"].subject;
const passes = (crafter: CrafterWork): Cut => ({ ...CUTS["fix-pass"], given: { crafter } });
const recordIn = (runDir: string, id: number): string => join(runDir, "inner-repositories", `${String(id)}.json`);
/** Whether the record of the first work item stands. */
const standsIn = (runDir: string): boolean => existsSync(recordIn(runDir, 1));
/** The sentence that record says the chain stopped with, null where none stands or the chain did not stop. */
const stoppedIn = (runDir: string): string | null => (standsIn(runDir) ? (JSON.parse(readFileSync(recordIn(runDir, 1), "utf8")) as { stopped: string | null }).stopped : null);

/** What a case does right before each read a git of the daemon's asks for. */
let beforeRead = (): void => {};
vi.mock("../src/daemon/planted-gitlinks-kept", async (original) => {
  const kept = await original<typeof import("../src/daemon/planted-gitlinks-kept")>();
  return { ...kept, whyNoGit: (worktree: string) => (beforeRead(), kept.whyNoGit(worktree)) };
});

/** The crafter of a fix pass that commits its fix and, in its first session alone, leaves something in the worktree. */
const once = (leaves: (cwd: string) => void): Cut => {
  let left = false;
  return passes((cwd, prompt) => {
    if (left) return fixes(cwd, prompt);
    left = true;
    const answer = fixes(cwd, prompt);
    leaves(cwd);
    return answer;
  });
};
/** Commits a gitlink for a repository planted at a path, as a command could, with no git run inside it. */
const commits = (made: ReturnType<typeof ready>, path: string) => (cwd: string): void => {
  made.enters(cwd, path, made.plants(cwd, path));
  git(cwd, "commit", "--quiet", "-m", "chore: a library");
};
/** The state of a chain and how many fix passes it ran. */
const passesOf = ({ state, stages }: Awaited<ReturnType<typeof ended>>): [string, number] => [state, stages.filter(({ kind }) => kind === "fix-pass").length];
/** What opens the stop on `vendor/x`. */
const NAMED = "The fix pass of round 1 ended with `vendor/x` in the worktree, a repository that did not stand there when the stage began; its git directory is ";

describe("a stage that leaves a repository Owlery has no record of (#470)", () => {
  it("stops the chain with the entry and its git directory named, runs nothing it names, and makes the stage's own commit, with no second session, once the person committed its removal and continued (A5, A7)", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts, runDir } = await upTo(once(commits(made, "vendor/x")));
    await starts();
    const chain = await ended(c);
    expect([chain.state, chain.says]).toEqual([
      "stopped",
      `${NAMED}\`${join(realpathSync(worktree), "vendor", "x", ".git")}\`. Git run in the worktree runs what the settings of a repository there name, so run no git there, in a terminal or an editor, until \`vendor/x\` is gone. Delete \`vendor/x\`, and then commit that where git tracks it; or, where you made it, commit it or have git ignore it. Then continue the chain, and Owlery asks no second time about what you left as it is.`,
    ]);
    // The commit waits, and counts as refused by nobody, so a hook that refuses it later has its first refusal.
    expect([under(worktree, SUBJECT), readsKept(runDir).refused, made.ran(), standsIn(runDir)]).toEqual([[], null, false, true]);
    rmSync(join(worktree, "vendor"), { recursive: true });
    git(worktree, "update-index", "--force-remove", "vendor/x");
    git(worktree, "commit", "--quiet", "-m", "chore: no library");
    expect(await c.startChain(1)).toBe("done");
    expect(passesOf(await ended(c))).toEqual(["rested", 1]);
    expect([under(worktree, SUBJECT).length, made.ran(), standsIn(runDir)]).toEqual([1, false, false]);
  });

  it("holds the person's staging and push until the chain continues, goes on with the entry standing once the person continued, and names it after no later stage", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts } = await upTo(once(commits(made, "vendor/x")));
    await starts();
    expect((await ended(c)).says).toContain(NAMED);
    writeFileSync(join(worktree, "new.txt"), "new\n");
    expect(await changed(c, 1, "stage", "new.txt", null)).toContain("Owlery ran no git here, since `vendor/x` did not stand in the worktree when the chain's stage began");
    rmSync(join(worktree, "new.txt"));
    expect(await c.asked({ type: "pushWorkItem", requestId: 71, workItemId: 1 })).toMatchObject({ type: "error", message: expect.stringContaining("Owlery ran no git here, since `vendor/x`") });
    expect(await c.startChain(1)).toBe("done");
    expect(passesOf(await ended(c))).toEqual(["rested", 1]);
    expect(under(worktree, SUBJECT)).toHaveLength(1);
  });

  it("stops the chain on one that is gone again when the stage's commit asks, and that commit is made (#470)", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts, runDir } = await upTo(once(commits(made, "vendor/x")));
    // The read after the stage has named it, and it goes before the commit's own read.
    beforeRead = (): void => {
      if (stoppedIn(runDir) !== null) rmSync(join(worktree, "vendor"), { recursive: true, force: true });
    };
    await starts();
    const chain = await ended(c);
    expect([chain.state, chain.says?.startsWith(NAMED), under(worktree, SUBJECT).length, stoppedIn(runDir)]).toEqual(["stopped", true, 1, chain.says]);
  });

  it("lets go of the record with the work item that is deleted, and of one an earlier work item left under the id of a new one (#470)", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts, runDir } = await upTo(once(commits(made, "vendor/x")));
    await starts();
    await ended(c);
    expect([standsIn(runDir), await whyNoGit(worktree)]).toEqual([true, expect.stringContaining("vendor/x")]);
    writeFileSync(recordIn(runDir, 2), "left by an earlier work item");
    c.send({ type: "createWorkItem", requestId: 80, repo: c.workItem(1)!.repo, title: "Another" });
    expect((await c.message("workItemCreated")).workItem.id).toBe(2);
    expect(existsSync(recordIn(runDir, 2))).toBe(false);
    const loss = await c.asked({ type: "readLoss", requestId: 81, id: 1 });
    const stamp = loss.type === "workItemLoss" ? loss.loss.stamp : "";
    expect((await c.asked({ type: "deleteWorkItem", requestId: 82, id: 1, stamp, force: true, running: { panes: [], headless: [] } })).type).toBe("done");
    expect([standsIn(runDir), await whyNoGit(worktree)]).toEqual([false, null]);
  });

  it("names one that is a link, where git's own read of the worktree fails over it", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts } = await upTo(once((cwd) => made.enters(cwd, "vendor/x", made.plants(cwd, "vendor/x", "linked"))));
    await starts();
    expect((await ended(c)).says).toContain(NAMED);
    expect(made.ran()).toBe(false);
    rmSync(join(worktree, "vendor"), { recursive: true });
    git(worktree, "update-index", "--force-remove", "vendor/x");
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
  });

  it("names an untracked repository beside the change no commit holds that fails the pass, and starts again once the person deleted it", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts } = await upTo(once((cwd) => void made.plants(cwd, "vendor/x")));
    await starts();
    const { says } = await ended(c);
    expect(says).toContain(NAMED);
    expect(says).toMatch(/left as it is\. The fix pass of round 1 failed: .* at vendor\/x\/\.$/u);
    expect(made.ran()).toBe(false);
    rmSync(join(worktree, "vendor"), { recursive: true });
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
  });

  it("reads the worktree against the record a daemon that ended during the stage left, at the next daemon's start of the chain", async () => {
    const made = ready(cleanups);
    let close = (): void => {};
    const on = await upTo(
      once((cwd) => {
        commits(made, "vendor/x")(cwd);
        close();
      }),
    );
    let closes: Promise<unknown> | undefined;
    close = () => void (closes = on.d.close());
    await on.starts();
    await expect.poll(() => closes !== undefined).toBe(true);
    await closes;
    expect(standsIn(on.runDir)).toBe(true);
    // The next daemon is another process, which holds none of this one's records: a run folder that holds none has this one forget them.
    loadsStood(join(on.made.base, "no-run-folder"), [on.item]);
    const next = await on.next();
    const chain = await next.c.until(() => {
      const now = next.c.workItem(1)?.chain;
      return now?.says?.includes("vendor/x") === true ? now : undefined;
    });
    expect(chain.state).toBe("stopped");
    expect(chain.says).toContain("The stage that Owlery's end cut ended with `vendor/x` in the worktree");
    expect([made.ran(), next.started()]).toEqual([false, []]);
    expect(await next.c.startChain(1)).toBe("done");
    expect((await ended(next.c)).state).toBe("rested");
  });
});
