// layer: daemon
// What a running daemon answers where git does not finish making a worktree:
// a creation, a hand-over of several issues and a restore, each asked by a
// client with the window's own message, on real git with a `post-checkout`
// hook that does not end or that refuses; and a creation at the daemon's
// close. What is taken back of each state git can leave is
// `worktree-making.test.ts`'s. No case starts a pane or an agent.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { create, picking } from "./creation-issues-cases";
import { answerTo, archiveRemoving, restorePlanOf } from "./daemon-archive-cases";
import { FIRST_BLOCK, cleanups, client, clone, daemon } from "./daemon-run";
import { repository, withWorkItem } from "./daemon-work-items-cases";
import { hangingProgram, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** The folders git lists a worktree at beside the main checkout. */
const linked = (repo: string): string[] => git(repo, "worktree", "list", "--porcelain").split("\n").flatMap((line) => (line.startsWith("worktree ") ? [line.slice("worktree ".length)] : [])).slice(1);
const branches = (repo: string): string[] => git(repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim().split("\n");

/** The `post-checkout` hook of a repository, which does not end where git made the worktree at the folder named. */
const hookAt = (made: { repo: string; base: string }, folder: string) => hangingProgram(cleanups, join(made.repo, ".git", "hooks", "post-checkout"), join(made.base, "hung.txt"), { when: `case "$PWD" in */${folder}) true ;; *) false ;; esac` });

/** What a creation is asked with where it names no branch, and where it names one of a remote's. */
const CREATIONS = [["with no branch", {}], ["with a branch picked from a remote", { branch: "origin/remote-only" }]] as const;

/** The issue 8 as `gh` gives it, beside the issue 7 of `creation-issues-cases.ts`. */
const SECOND = JSON.stringify({ number: 8, title: "The second", url: "https://github.com/owner/project/issues/8", labels: [], assignees: [], updatedAt: "2026-11-28T00:00:00Z", state: "OPEN", author: { login: "owner" }, createdAt: "2026-11-20T09:00:00Z", body: "Do it.", comments: [] });

/** A clone whose remote holds the branch `remote-only`, a daemon on a run folder beside it, and its client. */
async function withRemote(options: Partial<DaemonOptions>) {
  const made = clone();
  git(made.origin, "branch", "--quiet", "remote-only");
  git(made.repo, "fetch", "--quiet", "origin");
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, ...options });
  const c = await client(url);
  await c.message("ready");
  return { ...made, runDir, d, url, c };
}

/** The work items a daemon started again on the run folder lists, by their titles. */
async function storedIn(runDir: string, root: string): Promise<string[]> {
  const next = await client((await daemon({ runDir, worktreesRoot: root })).url);
  return (await next.message("ready")).workItems.map(({ title }) => title);
}

describe("a creation whose worktree git did not finish making", () => {
  for (const [name, more] of CREATIONS) {
    it(`is refused with the command and the limit where the hook does not end, ${name}: no folder, no entry of git's, no branch and no work item stands, and a creation queued behind it runs (C1)`, async () => {
      const made = await withRemote({ gitLimitMs: SHORT_LIMIT_MS });
      const { c, repo, root } = made;
      const { ended } = hookAt(made, "held");
      c.send({ type: "createWorkItem", requestId: 1, repo, title: "Held", cols: 80, rows: 24, ...more });
      c.send({ type: "createWorkItem", requestId: 2, repo, title: "Behind it", cols: 80, rows: 24 });
      expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: notEnded("worktree add") });
      await c.message("workItemCreated", (m) => m.requestId === 2);
      expect((await c.message("inbox", (m) => m.workItems.length > 0)).workItems.map(({ title }) => title)).toEqual(["Behind it"]);
      expect([linked(repo), existsSync(join(root, "project", "held")), branches(repo), await ended()]).toEqual([[join(root, "project", "behind-it")], false, ["main"], 1]);
    });
  }

  it("is refused with the hook's words where the hook refuses, and leaves nothing behind (C2)", async () => {
    const { c, repo, root, url } = await withRemote({});
    standIn(join(repo, ".git", "hooks", "post-checkout"), 'echo "refused by the hook" >&2\nexit 3');
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Refused", branch: "origin/remote-only", cols: 80, rows: 24 });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("refused by the hook");
    expect([linked(repo), existsSync(join(root, "project", "refused")), branches(repo), (await (await client(url)).message("ready")).workItems]).toEqual([[], false, ["main"], []]);
  });

  it("refuses a hand-over of two issues with the number of the one whose worktree git did not finish, and nothing made for the other stands (C6)", async () => {
    const made = await picking(true, { gitLimitMs: SHORT_LIMIT_MS });
    const { repo, gh, c, url } = made;
    gh.answer("view-8", { out: SECOND });
    // What is taken back runs no hook, so one that refuses the removal of a branch holds none.
    standIn(join(repo, ".git", "hooks", "reference-transaction"), 'case "$(cat)" in *" 0000000000000000000000000000000000000000 refs/heads/"*) exit 1 ;; esac\nexit 0');
    const { ended } = hookAt(made, "the-second");
    c.send(create(repo, 1, { issues: [7, 8] }));
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(`Issue #8 could not be handed over, so no work item was created: ${notEnded("worktree add")}`);
    expect([linked(repo), branches(repo), (await (await client(url)).message("ready")).workItems, await ended()]).toEqual([[], ["main"], [], 1]);
  });
});

describe("a restore whose worktree git did not finish making", () => {
  it("is refused with the command and the limit, the work item stays archived with nothing of the worktree, and the restore asked again with the same plan is carried out (C4)", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, { gitLimitMs: SHORT_LIMIT_MS }, null);
    writeFileSync(join(workItem.worktree, "new.txt"), "untracked\n");
    expect(await archiveRemoving(c, workItem.id)).toMatchObject({ type: "done" });
    const { ended } = hookAt(made, "first-name");
    const { stamp } = await restorePlanOf(c, workItem.id);
    const restore = () => answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp, setupCommand: null });
    expect(await restore()).toMatchObject({ type: "error", message: notEnded("worktree add") });
    expect([linked(made.repo), existsSync(workItem.worktree), await ended()]).toEqual([[], false, 1]);
    // The plan names the hook, so its file stays, and the hook no longer hangs.
    standIn(join(made.repo, ".git", "hooks", "post-checkout"), ":");
    expect(await restore()).toMatchObject({ type: "done" });
    expect([linked(made.repo), git(workItem.worktree, "status", "--porcelain")]).toEqual([[workItem.worktree], "?? new.txt\n"]);
  });
});

describe("a worktree's making under way at the daemon's close", () => {
  for (const [name, more] of CREATIONS) it(`is ended once the close's wait is over where the hook of a creation ${name} does not end: what it made is taken back, the close resolves, and no work item is stored (E1)`, async () => {
    // The limit is git's own ten minutes, so the close alone ends the hook.
    const made = await withRemote({ commitCloseWaitMs: 100 });
    const { c, d, repo, root, runDir } = made;
    const hook = hookAt(made, "held");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Held", ...more, cols: 80, rows: 24 });
    await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
    await d.close();
    expect([linked(repo), existsSync(join(root, "project", "held")), branches(repo), await hook.ended()]).toEqual([[], false, ["main"], 1]);
    expect(await storedIn(runDir, root)).toEqual([]);
    // The creation let its block of ports go as the close ended it (#1981, P3).
    expect((await d["parts"].portClaims.claim()).ports).toEqual(FIRST_BLOCK);
  });

  it("is ended in a hand-over of two issues and in a restore too: nothing made for the first issue stands, and the restored work item stays archived with its store (E1)", async () => {
    const handed = await picking(true, { commitCloseWaitMs: 100 });
    handed.gh.answer("view-8", { out: SECOND });
    const second = hookAt(handed, "the-second");
    handed.c.send(create(handed.repo, 1, { issues: [7, 8] }));
    await until(() => (second.hung().length === 1 ? true : undefined), "the hook of the second worktree");
    await handed.d.close();
    expect([linked(handed.repo), branches(handed.repo), await second.ended()]).toEqual([[], ["main"], 1]);
    expect((await handed.d["parts"].portClaims.claim()).ports).toEqual(FIRST_BLOCK);

    const made = repository();
    const { c, daemon: d, workItem, runDir } = await withWorkItem(made, { commitCloseWaitMs: 100 }, null);
    expect(await archiveRemoving(c, workItem.id)).toMatchObject({ type: "done" });
    const hook = hookAt(made, "first-name");
    const { stamp } = await restorePlanOf(c, workItem.id);
    c.send({ type: "restoreWorkItem", requestId: 1, id: workItem.id, stamp, setupCommand: null });
    await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
    await d.close();
    expect([linked(made.repo), await hook.ended()]).toEqual([[], 1]);
    const next = await client((await daemon({ runDir, worktreesRoot: made.root })).url);
    expect((await next.message("ready")).archived).toMatchObject([{ id: workItem.id, folderRemoved: expect.any(Number) }]);
  });

  it("has the close's wait to end by itself, and is stored then (E1)", async () => {
    const { base, c, d, repo, root, runDir } = await withRemote({ commitCloseWaitMs: 60_000 });
    const [begun, released] = [join(base, "begun"), join(base, "released")];
    standIn(join(repo, ".git", "hooks", "post-checkout"), `touch '${begun}'\nwhile [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done`);
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Slow", cols: 80, rows: 24 });
    await until(() => (existsSync(begun) ? true : undefined), "the hook's start");
    const closed = d.close();
    // The close ends its clients as it begins, before its wait.
    await until(() => (c.closed() ? true : undefined), "the end of the client");
    writeFileSync(released, "");
    await closed;
    expect(linked(repo)).toEqual([join(root, "project", "slow")]);
    expect(await storedIn(runDir, root)).toEqual(["Slow"]);
  });
});
