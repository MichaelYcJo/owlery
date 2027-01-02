// layer: daemon
// What a running daemon answers where a work item's records cannot take the
// new name of its branch, and where git does not end a rename or a removal
// of the branch well, and what it leaves of either at its close: a client
// sends the window's own messages, on real git with a real `config.lock` and
// a real hook that does not end. What
// the branch is called in each state git can leave is
// `branch-rename.test.ts`'s, what a removal leaves
// `worktree-loss.test.ts`'s, and what refuses a rename for its records, and
// how a file that could not be written after it is named,
// `renamed-routing.test.ts`'s. A rename also waits for what Owlery does in
// the worktree, and what is done there meanwhile waits for the rename: those
// cases hold a git of the daemon's until they read that the other waits. No
// case starts a pane or an agent.
import { chmodSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
import type { Client } from "./daemon-run";
import { cleanups, client, commitsEnded, daemon, heldGit, logged, NONE_RUNNING, sentBehind, withDirectory } from "./daemon-run";
import { lossOf, repository, withWorkItem } from "./daemon-work-items-cases";
import { at, hangingHook, NOT_ENDED, SHORT_LIMIT_MS } from "./hanging-hook";
import { commitFile, git } from "./repositories";
import { pause, until } from "./waits";

const OLD = "owlery/first-name";
const NEW = "owlery/second-name";

/** The repository's branches of Owlery's, by name. */
const branches = (repo: string): string[] => git(repo, "for-each-ref", "--format=%(refname:short)", "refs/heads/owlery").trim().split("\n").filter((name) => name !== "");

/** Sends a message with a request id and gives its `done` or its `error`. */
async function answered(c: Client, message: { requestId: number } & Record<string, unknown>) {
  c.send(message as Parameters<Client["send"]>[0]);
  return c.until(() => c.messages.flatMap((m) => ((m.type === "done" || m.type === "error") && m.requestId === message.requestId ? [m] : []))[0]);
}

/** Commits the work item's directory, whose routing names its branch. */
function committedDirectory(workItem: { worktree: string; branch: string | null }): string {
  const directory = withDirectory(workItem);
  git(workItem.worktree, "add", "agentory");
  git(workItem.worktree, "commit", "--quiet", "-m", "chore: declare the routing");
  return directory;
}

/** Asks for the plan of the rename to "Second name" and gives why it is blocked. */
async function blockedPlan(c: Client, id: number, requestId: number): Promise<string | null> {
  c.send({ type: "planRename", requestId, id, title: "Second name" });
  const plan = await c.message("renamePlan", (m) => m.requestId === requestId);
  expect(plan.branch).toBe(NEW);
  return plan.blocked;
}

describe("a rename of a work item's branch whose records cannot take the new name", () => {
  const rename = (requestId: number, id: number) => ({ type: "renameWorkItem", requestId, id, title: "Second name", branch: true });

  it("is refused where the `routing.md` cannot be written, naming the file and why, with the branch, the row, the title and the lists as they stood, and is carried out once it can (#1936, N1)", async () => {
    const made = repository();
    const { c, url, workItem } = await withWorkItem(made, {}, null);
    const directory = committedDirectory(workItem);
    const stood = readFileSync(join(directory, "routing.md"), "utf8");
    // The daemon writes a record through a new file beside it, which the folder's mode refuses.
    chmodSync(directory, 0o555);
    cleanups.push(() => chmodSync(directory, 0o755));
    expect(await answered(c, rename(1, workItem.id))).toEqual({ type: "error", requestId: 1, message: expect.stringMatching(/ cannot be written into agentory\/threads\/1-item\/routing\.md: EACCES: /u) });
    expect([branches(made.repo), readFileSync(join(directory, "routing.md"), "utf8"), git(workItem.worktree, "status", "--porcelain")]).toEqual([[OLD], stood, ""]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ title: "First name", branch: OLD }]);
    chmodSync(directory, 0o755);
    expect(await answered(c, rename(2, workItem.id))).toEqual({ type: "done", requestId: 2 });
    expect([branches(made.repo), readFileSync(join(directory, "routing.md"), "utf8")]).toEqual([[NEW], stood.replace(OLD, NEW)]);
  });

  it("is refused, and its plan blocked with the same sentence, where the folder is gone, and is carried out once the worktree stands there again (N3)", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, {}, null);
    const directory = committedDirectory(workItem);
    rmSync(workItem.worktree, { recursive: true });
    const message = await blockedPlan(c, workItem.id, 1);
    expect(message).toContain(`the worktree's folder ${workItem.worktree} is gone.`);
    expect(await answered(c, rename(2, workItem.id))).toEqual({ type: "error", requestId: 2, message });
    expect(branches(made.repo)).toEqual([OLD]);
    git(made.repo, "worktree", "prune");
    git(made.repo, "worktree", "add", "--quiet", workItem.worktree, OLD);
    expect(await blockedPlan(c, workItem.id, 3)).toBeNull();
    expect(await answered(c, rename(4, workItem.id))).toEqual({ type: "done", requestId: 4 });
    expect([branches(made.repo), readFileSync(join(directory, "routing.md"), "utf8")]).toEqual([[NEW], expect.stringContaining(`| Branch | ${NEW} |`)]);
  });

  it("is refused, and its plan blocked with the same sentence, where the worktree stands on another branch (N4), while a rename of the name alone is taken", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, {}, null);
    committedDirectory(workItem);
    git(workItem.worktree, "checkout", "--quiet", "-b", "other", "main");
    const message = await blockedPlan(c, workItem.id, 1);
    expect(message).toContain("the work item's records in agentory/threads/1-item name it");
    expect(await answered(c, rename(2, workItem.id))).toEqual({ type: "error", requestId: 2, message });
    expect(branches(made.repo)).toEqual([OLD]);
    expect(await answered(c, { ...rename(3, workItem.id), branch: false })).toEqual({ type: "done", requestId: 3 });
    expect(branches(made.repo)).toEqual([OLD]);
  });

  it.each([["standing", false], ["gone", true]])("is carried out where no directory names the branch, with the folder %s (N6)", async (_folder, gone) => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, {}, null);
    if (gone) rmSync(workItem.worktree, { recursive: true });
    expect(await blockedPlan(c, workItem.id, 1)).toBeNull();
    expect(await answered(c, rename(2, workItem.id))).toEqual({ type: "done", requestId: 2 });
    expect(branches(made.repo)).toEqual([NEW]);
  });
});

describe("a rename of a work item's branch while Owlery works in its worktree (#2198)", () => {
  const THIRD = "owlery/third-name";
  const rename = (requestId: number, id: number, title: string, branch = true) => ({ type: "renameWorkItem", requestId, id, title, branch });
  const subjects = (folder: string, branch: string): string[] => git(folder, "log", "--format=%s", branch, "--not", "main").trim().split("\n");

  /** A work item renamed to "Second name" whose commit of that name is under way: its git is held until `release`. */
  async function committing(options: Parameters<typeof withWorkItem>[1] = {}) {
    const made = repository();
    const stood = await withWorkItem(made, options, null);
    const { c, workItem } = stood;
    const directory = committedDirectory(workItem);
    const held = heldGit(made.base, '[ "$1" = commit ]');
    expect(await answered(c, rename(1, workItem.id, "Second name"))).toEqual({ type: "done", requestId: 1 });
    await until(() => (held.waiting() ? true : undefined), "the commit of the branch's new name, held");
    return { ...stood, made, directory, ...held };
  }

  it("waits for the commit under way, whose index then holds no record as deleted, and the branch of the new name holds that commit and the rename's own (S7)", async () => {
    const { c, daemon: d, workItem, made, directory, release } = await committing();
    expect(await sentBehind(d, c, workItem.worktree, rename(2, workItem.id, "Third name"))).toBe("waits");
    expect([branches(made.repo), readFileSync(join(directory, "routing.md"), "utf8")]).toEqual([[NEW], expect.stringContaining(`| Branch | ${NEW} |`)]);
    release();
    expect(await c.message("done", (m) => m.requestId === 2)).toEqual({ type: "done", requestId: 2 });
    await commitsEnded(d, workItem.worktree);
    expect(git(workItem.worktree, "status", "--porcelain", "--untracked-files=all")).toBe("");
    expect([branches(made.repo), subjects(made.repo, THIRD)]).toEqual([[THIRD], [RENAMED_ROUTING_SUBJECT, RENAMED_ROUTING_SUBJECT, "chore: declare the routing"]]);
    expect(git(made.repo, "show", `${THIRD}:agentory/threads/1-item/routing.md`)).toContain(`| Branch | ${THIRD} |`);
  });

  it("holds back a commit asked for meanwhile, which then lands on the branch of the new name, with nothing left in the index (S7)", async () => {
    const made = repository();
    const { c, daemon: d, workItem } = await withWorkItem(made, {}, null);
    committedDirectory(workItem);
    /** Writes a file and stages it. */
    const staged = (name: string): void => {
      writeFileSync(join(workItem.worktree, name), "By hand\n");
      git(workItem.worktree, "add", name);
    };
    // The daemon reads the login shell's environment at the first commit by hand, so the one asked for beside the rename starts at once.
    staged("first.txt");
    c.send({ type: "commitStaged", requestId: 3, workItemId: workItem.id, message: "First by hand" });
    await c.message("committed", (m) => m.requestId === 3);
    staged("by-hand.txt");
    const held = heldGit(made.base, '[ "$1" = branch ] && [ "$2" = -m ]');
    c.send(rename(1, workItem.id, "Second name") as Parameters<Client["send"]>[0]);
    await until(() => (held.waiting() ? true : undefined), "the rename's git, held");
    expect(await sentBehind(d, c, workItem.worktree, { type: "commitStaged", requestId: 2, workItemId: workItem.id, message: "By hand" })).toBe("waits");
    // A wait that measures time on purpose: a commit that ran beside the rename is made within it.
    await pause(500, "a commit beside the rename");
    expect([subjects(made.repo, OLD), c.messages.some((m) => "requestId" in m && m.requestId === 2)]).toEqual([["First by hand", "chore: declare the routing"], false]);
    held.release();
    expect(await c.message("committed", (m) => m.requestId === 2)).toMatchObject({ workItemId: workItem.id });
    expect(c.messages.flatMap((m) => ("requestId" in m && [1, 2].includes(m.requestId as number) ? [[m.type, m.requestId]] : []))).toEqual([["done", 1], ["committed", 2]]);
    await commitsEnded(d, workItem.worktree);
    expect(git(workItem.worktree, "status", "--porcelain", "--untracked-files=all")).toBe("");
    expect([branches(made.repo), subjects(made.repo, NEW).slice().sort()]).toEqual([[NEW], ["By hand", "First by hand", "chore: declare the routing", RENAMED_ROUTING_SUBJECT].sort()]);
  });

  it.each([
    [
      "the work item was archived with its folder kept",
      async ({ c, workItem }: Awaited<ReturnType<typeof committing>>) => {
        expect(await answered(c, { type: "archiveWorkItem", requestId: 5, id: workItem.id, running: NONE_RUNNING })).toEqual({ type: "done", requestId: 5 });
        return `Nothing was renamed: work item ${String(workItem.id)} is archived, restore it first.`;
      },
    ],
    [
      "another directory of its records came to name the new branch",
      ({ workItem }: Awaited<ReturnType<typeof committing>>) => {
        withDirectory({ ...workItem, branch: THIRD }, "2-other");
        return Promise.resolve(`The branch ${NEW} keeps its name, since agentory/threads/2-other already names ${THIRD}, and Owlery would take the records there for the work item's. It can be renamed to another name.`);
      },
    ],
  ])("is judged at its turn: where %s while it waited it is refused, and nothing changed (S8)", async (_what, meanwhile) => {
    const stood = await committing();
    const { c, daemon: d, workItem, made, directory, release } = stood;
    expect(await sentBehind(d, c, workItem.worktree, rename(2, workItem.id, "Third name"))).toBe("waits");
    const message = await meanwhile(stood);
    release();
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message });
    await commitsEnded(d, workItem.worktree);
    expect([branches(made.repo), subjects(made.repo, NEW), readFileSync(join(directory, "routing.md"), "utf8")]).toEqual([[NEW], [RENAMED_ROUTING_SUBJECT, "chore: declare the routing"], expect.stringContaining(`| Branch | ${NEW} |`)]);
    expect(d["parts"].store.workItem(workItem.id)?.item).toMatchObject({ title: "Second name", branch: NEW });
  });

  it("takes the next free name where another git made a branch of the name asked for while it waited, and leaves that branch", async () => {
    const { c, daemon: d, workItem, made, release } = await committing();
    expect(await sentBehind(d, c, workItem.worktree, rename(2, workItem.id, "Third name"))).toBe("waits");
    git(made.repo, "branch", "--quiet", THIRD, "main");
    release();
    expect(await c.message("done", (m) => m.requestId === 2)).toEqual({ type: "done", requestId: 2 });
    expect(branches(made.repo)).toEqual([THIRD, `${THIRD}-2`]);
    expect(git(made.repo, "rev-parse", THIRD)).toBe(git(made.repo, "rev-parse", "main"));
  });

  it("runs before a rename of the name alone that was asked for after it, whose name stands in the end, and before a removal of the repository", async () => {
    const { c, daemon: d, workItem, made, release } = await committing();
    expect(await sentBehind(d, c, workItem.worktree, rename(2, workItem.id, "Third name"))).toBe("waits");
    c.send(rename(3, workItem.id, "Named last", false) as Parameters<Client["send"]>[0]);
    c.send({ type: "removeRepository", requestId: 4, id: workItem.repoId, workItems: [workItem.id], running: NONE_RUNNING });
    // A wait that measures time on purpose: an act that ran beside the commit is answered within it.
    await pause(500, "an act beside the commit");
    expect(c.messages.filter((m) => "requestId" in m && [2, 3, 4].includes(m.requestId as number))).toEqual([]);
    release();
    await c.message("done", (m) => m.requestId === 4);
    expect(c.messages.flatMap((m) => (m.type === "done" && [2, 3, 4].includes(m.requestId) ? [m.requestId] : []))).toEqual([2, 3, 4]);
    expect(c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.map(({ title, branch }) => [title, branch]) : [])).at(-1)).toEqual(["Named last", THIRD]);
    expect([branches(made.repo), existsSync(workItem.worktree), d["parts"].store.repositories()]).toEqual([[THIRD], true, []]);
  });

  it("changes nothing where the daemon closes while it waits, and the log says so (S10)", async () => {
    const said = logged();
    const { c, daemon: d, workItem, made, directory } = await committing({ commitCloseWaitMs: 100 });
    expect(await sentBehind(d, c, workItem.worktree, rename(2, workItem.id, "Third name"))).toBe("waits");
    await d.close();
    expect([branches(made.repo), d["parts"].store.workItem(workItem.id)?.item.title, readFileSync(join(directory, "routing.md"), "utf8")]).toEqual([[NEW], "Second name", expect.stringContaining(`| Branch | ${NEW} |`)]);
    expect(said).toContainEqual(`work item ${String(workItem.id)}, at the daemon's close: Nothing was renamed: the daemon closed before the rename's turn came.`);
  });
});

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

  it("is refused where a hook of the repository does not end once git took the old name away: the branch and its commit are put back, the lists and the `routing.md` keep the name, and a creation queued behind it runs (A5, A8; #1936, N8)", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, { configLimitMs: SHORT_LIMIT_MS }, null);
    const directory = committedDirectory(workItem);
    const stood = readFileSync(join(directory, "routing.md"), "utf8");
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
    expect(readFileSync(join(directory, "routing.md"), "utf8")).toBe(stood);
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
