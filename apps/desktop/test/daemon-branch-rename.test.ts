// layer: daemon
// What a running daemon answers where git does not end a rename or a removal
// of a work item's branch well, and what it leaves of either at its close: a
// client sends the window's own messages, on real git with a real
// `config.lock` and a real hook that does not end. What
// the branch is called in each state git can leave is
// `branch-rename.test.ts`'s, and what a removal leaves
// `worktree-loss.test.ts`'s. No case starts a pane or an agent.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Client } from "./daemon-run";
import { cleanups, client, daemon, logged, NONE_RUNNING, withDirectory } from "./daemon-run";
import { lossOf, repository, withWorkItem } from "./daemon-work-items-cases";
import { at, hangingHook, NOT_ENDED, SHORT_LIMIT_MS } from "./hanging-hook";
import { commitFile, git } from "./repositories";
import { until } from "./waits";

const OLD = "owlery/first-name";
const NEW = "owlery/second-name";

/** The repository's branches of Owlery's, by name. */
const branches = (repo: string): string[] => git(repo, "for-each-ref", "--format=%(refname:short)", "refs/heads/owlery").trim().split("\n").filter((name) => name !== "");

/** Sends a message with a request id and gives its `done` or its `error`. */
async function answered(c: Client, message: { requestId: number } & Record<string, unknown>) {
  c.send(message as Parameters<Client["send"]>[0]);
  return c.until(() => c.messages.flatMap((m) => ((m.type === "done" || m.type === "error") && m.requestId === message.requestId ? [m] : []))[0]);
}

describe("a rename of a work item's branch that git does not end well", () => {
  it("is carried out where another process holds the lock of the config: the lists and the routing name the new branch, and `done` says what git left (A1)", async () => {
    const made = repository();
    const { c, url, workItem } = await withWorkItem(made, {}, null);
    const directory = withDirectory(workItem);
    const lock = join(made.repo, ".git", "config.lock");
    writeFileSync(lock, "");
    const done = await answered(c, { type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
    expect(done).toEqual({ type: "done", requestId: 1, said: expect.stringContaining(`The branch is now ${NEW}, but git did not say that it moved the branch's settings in the repository's config: `) });
    expect((done as { said: string }).said).toContain("could not lock config file");
    const listed = await c.message("inbox", (m) => m.workItems[0]?.title === "Second name");
    expect(listed.workItems).toMatchObject([{ id: workItem.id, branch: NEW }]);
    expect(readFileSync(join(directory, "routing.md"), "utf8")).toContain(NEW);
    expect([branches(made.repo), git(workItem.worktree, "symbolic-ref", "--short", "HEAD").trim()]).toEqual([[NEW], NEW]);
    // The lock was held through the whole rename, and nothing of Owlery's removed it.
    expect(existsSync(lock)).toBe(true);
    rmSync(lock);
    const again = await answered(c, { type: "renameWorkItem", requestId: 2, id: workItem.id, title: "Third name", branch: true });
    expect(again).toEqual({ type: "done", requestId: 2 });
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ title: "Third name", branch: "owlery/third-name" }]);
  });

  it("is refused where a hook of the repository does not end once git took the old name away: the branch and its commit are put back, the lists keep the name, and a creation queued behind it runs (A5, A8)", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, { configLimitMs: SHORT_LIMIT_MS }, null);
    const commit = commitFile(workItem.worktree, "work.txt");
    const { ended } = hangingHook(cleanups, made.repo, at("committed", `refs/heads/${OLD}`));
    const renaming = answered(c, { type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Behind it", cols: 80, rows: 24 });
    expect(await renaming).toEqual({ type: "error", requestId: 1, message: `${NOT_ENDED}. Owlery put the branch back under its name ${OLD}.` });
    const behind = await c.message("workItemCreated", (m) => m.requestId === 2);
    expect(behind.workItem.title).toBe("Behind it");
    const listed = await c.message("inbox", (m) => m.workItems.length === 2);
    expect(listed.workItems.find(({ id }) => id === workItem.id)).toMatchObject({ title: "First name", branch: OLD });
    expect([branches(made.repo), git(made.repo, "rev-parse", OLD).trim(), git(workItem.worktree, "status", "--porcelain")]).toEqual([[OLD], commit, ""]);
    expect(await ended()).toBe(1);
  });
});

describe("a delete of a work item whose branch's removal does not end", () => {
  it("goes on where the branch is gone, and `done` says what git left; it is refused where the branch stands (A7)", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, { configLimitMs: SHORT_LIMIT_MS }, null);
    const hook = hangingHook(cleanups, made.repo, `${at("preparing", `refs/heads/${OLD}`)} && [ ! -s '${join(made.repo, ".git", "hung-hooks.txt")}' ] || { ${at("committed", `refs/heads/${OLD}`)}; }`);
    const remove = async (requestId: number) => answered(c, { type: "deleteWorkItem", requestId, id: workItem.id, stamp: (await lossOf(c, workItem.id)).stamp, force: true, running: NONE_RUNNING });
    expect(await remove(1)).toEqual({ type: "error", requestId: 1, message: NOT_ENDED });
    expect(branches(made.repo)).toEqual([OLD]);
    expect(await remove(2)).toEqual({ type: "done", requestId: 2, said: `The branch ${OLD} is gone, but git did not say that it finished: ${NOT_ENDED}.` });
    expect(branches(made.repo)).toEqual([]);
    await c.message("inbox", (m) => m.workItems.length === 0);
    expect(await hook.ended()).toBe(2);
  });

  it("is said with the work item's title at a removal of the repository that deletes", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, { configLimitMs: SHORT_LIMIT_MS }, null);
    hangingHook(cleanups, made.repo, at("committed", `refs/heads/${OLD}`));
    const { stamp } = await lossOf(c, workItem.id);
    expect(await answered(c, { type: "removeRepository", requestId: 1, id: workItem.repoId, workItems: [workItem.id], running: NONE_RUNNING, delete: { stamps: { [workItem.id]: stamp }, force: true } })).toEqual({ type: "done", requestId: 1, said: `First name: The branch ${OLD} is gone, but git did not say that it finished: ${NOT_ENDED}.` });
    expect(branches(made.repo)).toEqual([]);
  });

  it("is said before the refusal of a later work item at such a removal, which that refusal ends", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, { configLimitMs: SHORT_LIMIT_MS }, null);
    c.send({ type: "createWorkItem", requestId: 10, repo: made.repo, title: "Later", cols: 80, rows: 24 });
    const { workItem: later } = await c.message("workItemCreated", (m) => m.requestId === 10);
    expect(await answered(c, { type: "renameWorkItem", requestId: 11, id: later.id, title: "Later", branch: true })).toEqual({ type: "done", requestId: 11 });
    const stamps = { [workItem.id]: (await lossOf(c, workItem.id)).stamp, [later.id]: (await lossOf(c, later.id)).stamp };
    hangingHook(cleanups, made.repo, `${at("committed", `refs/heads/${OLD}`)} || { ${at("preparing", "refs/heads/owlery/later")}; }`);
    expect(await answered(c, { type: "removeRepository", requestId: 1, id: workItem.repoId, workItems: [workItem.id, later.id], running: NONE_RUNNING, delete: { stamps, force: true } })).toEqual({ type: "error", requestId: 1, message: `First name: The branch ${OLD} is gone, but git did not say that it finished: ${NOT_ENDED}. Later: ${NOT_ENDED}` });
    expect(branches(made.repo)).toEqual(["owlery/later"]);
  });
});

describe("a rename and a delete under way at the daemon's close", () => {
  /** A daemon started again on the run folder, as a client of it reads its lists. */
  const again = async (runDir: string, root: string) => {
    const c = await client((await daemon({ runDir, worktreesRoot: root, wordPassMs: 20, commitPollMs: 20 })).url);
    return { c, workItems: (await c.message("ready")).workItems };
  };

  for (const [name, when, stands] of [
    ["the old name is put back where git left neither", at("committed", `refs/heads/${OLD}`), OLD],
    ["the new name stays where the worktree is on it", at("committed", `ref:refs/heads/${NEW} HEAD`), NEW],
  ] as const) {
    it(`ends a rename whose hook does not end, and git, the store and the routing name one branch: ${name} (E2)`, async () => {
      const said = logged();
      const made = repository();
      const { c, daemon: d, runDir, workItem } = await withWorkItem(made, { commitCloseWaitMs: 100 }, null);
      const { worktree } = workItem;
      const directory = withDirectory(workItem);
      git(worktree, "add", "agentory");
      git(worktree, "commit", "--quiet", "-m", "chore: declare the routing");
      const commit = git(worktree, "rev-parse", "HEAD").trim();
      const hook = hangingHook(cleanups, made.repo, `[ ! -e '${join(made.repo, ".git", "hung-hooks.txt")}' ] && ${when}`);
      c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
      await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
      await d.close();
      expect([branches(made.repo), git(made.repo, "rev-parse", stands).trim(), git(worktree, "symbolic-ref", "--short", "HEAD").trim(), await hook.ended()]).toEqual([[stands], commit, stands, 1]);
      expect(readFileSync(join(directory, "routing.md"), "utf8")).toContain(`| Branch | ${stands} |`);
      expect(said.filter((line) => line.startsWith(`work item ${String(workItem.id)}, at the daemon's close: `))).toEqual([expect.stringContaining("git branch was ended as Owlery's daemon closed.")]);
      const next = await again(runDir, made.root);
      expect(next.workItems).toMatchObject([{ branch: stands, title: stands === NEW ? "Second name" : "First name" }]);
      if (stands === OLD) return;
      // The next daemon commits the row the close left written.
      await until(() => (git(worktree, "show", "HEAD:agentory/threads/1-item/routing.md").includes(`| Branch | ${NEW} |`) ? true : undefined), "the commit of the branch's new name");
    });
  }

  it("ends a delete's removal of the branch whose hook does not end: the work item leaves the store where the branch is gone, and otherwise stays with its branch whole and without its folder until a later delete (E4)", async () => {
    for (const gone of [true, false]) {
      const said = logged();
      const made = repository();
      const { c, daemon: d, runDir, workItem } = await withWorkItem(made, { commitCloseWaitMs: 100 }, null);
      const commit = commitFile(workItem.worktree, "work.txt");
      const hook = hangingHook(cleanups, made.repo, at(gone ? "committed" : "preparing", `refs/heads/${OLD}`));
      c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: (await lossOf(c, workItem.id)).stamp, force: true, running: NONE_RUNNING });
      await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
      await d.close();
      expect([existsSync(workItem.worktree), branches(made.repo), await hook.ended()]).toEqual([false, gone ? [] : [OLD], 1]);
      expect(said).toContainEqual(expect.stringMatching(new RegExp(`^work item ${String(workItem.id)}, at the daemon's close: .*git branch was ended as Owlery's daemon closed`, "u")));
      rmSync(join(made.repo, ".git", "hooks", "reference-transaction"));
      const next = await again(runDir, made.root);
      expect(next.workItems.map(({ branch }) => branch)).toEqual(gone ? [] : [OLD]);
      if (gone) continue;
      expect(git(made.repo, "rev-parse", OLD).trim()).toBe(commit);
      expect(await answered(next.c, { type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: (await lossOf(next.c, workItem.id)).stamp, force: true, running: NONE_RUNNING })).toEqual({ type: "done", requestId: 2 });
      expect(branches(made.repo)).toEqual([]);
    }
  });
});
