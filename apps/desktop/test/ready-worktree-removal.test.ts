// layer: process
// A ready worktree the keeper (`src/daemon/ready-worktree.ts`) removes, over a
// repository of its own (`ready-keeper.ts`): the file lists it as leaving
// before git is asked, by every path that removes one, git removes it under
// its lock, a refusal the repair of its `.git` file answers ends in its
// removal, and one git refused or a stop cut is tried again at the next start,
// whatever the store keeps; one whose making git did not finish is taken
// back, at its limit and at the daemon's close; and what the keeper gives of one whose folder
// still stands (`leftWorktrees`). A refusal of a removal comes from a folder
// put in place of the worktree's `.git` file, which git's repair does not
// answer, and its cause is taken away by removing that folder, after which
// the repair writes the file back. The keeper's other arms stand in
// `ready-worktree.test.ts`.
import { randomBytes } from "node:crypto";
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { setGitLimit } from "../src/daemon/bounded-git";
import { READY_PREFIX, READY_REASON, unlistedSays, unreadSays } from "../src/daemon/ready-worktree";
import { hangingProgram, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { readKeepings, writeKeepings } from "./ready-file";
import { COMMAND, keeperCases, linked, reaches, startOf } from "./ready-keeper";
import { commitFile, git } from "./repositories";
import { until } from "./waits";

// A new ready worktree's folder takes six random hexadecimal digits, so a case that has the keeper meet a folder its file lists gives the digits.
vi.mock("node:crypto", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:crypto")>();
  return { ...actual, randomBytes: vi.fn(actual.randomBytes) };
});

const { cleanups, keeperOf, readyOne } = keeperCases();

/** The file as it reads after every removal ended: no keeping and nothing leaving. */
const NOTHING = { keepings: new Map(), leaving: new Map() };

/** git's first line where it refuses the removal of a worktree whose `.git` is a folder. */
const REFUSED = expect.stringMatching(/^fatal: validation failed, cannot remove working tree: /u);

/** The linked worktrees git lists, each as its folder and the reason of its lock, sorted by folder. */
const locks = (repo: string): [string, string | null][] =>
  linked(repo)
    .map(({ folder, lock }): [string, string | null] => [folder, lock])
    .sort(([a], [b]) => a.localeCompare(b));

/** Puts a folder in place of the worktree's `.git` file, so git refuses its removal and its repair does not answer the refusal. */
function broken(worktree: string): void {
  rmSync(join(worktree, ".git"));
  mkdirSync(join(worktree, ".git"));
}

/** Removes the folder `broken` put in place of the `.git` file, so git's repair writes the file back. */
const mended = (worktree: string): void => rmSync(join(worktree, ".git"), { recursive: true });

describe("a ready worktree the keeper removes", () => {
  it("is listed as leaving at a start where git refuses it after the repair too, of a repository the store no longer keeps, and stays listed and locked at each start while git refuses, with its folder and git's line given, no keeping turned on for the repository added again, and git's record removed once the person removed its folder by hand", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    await k.keeper.close();
    k.repos.length = 0;
    broken(ready);
    const first = k.again();
    const counted = k.counted.times;
    await first.start();
    expect([readKeepings(k.runDir), locks(k.repo), first.leftWorktrees(), k.counted.times - counted]).toEqual([{ keepings: new Map(), leaving: new Map([[ready, k.repo]]) }, [[ready, READY_REASON]], [{ folder: ready, why: REFUSED }], 1]);
    await first.close();
    // The person adds the repository again, and leaves keeping off.
    k.repos.push(k.repo);
    const second = k.again();
    await second.start();
    expect([second.shown(k.repo), readKeepings(k.runDir), locks(k.repo), second.leftWorktrees().map(({ folder }) => folder), k.started.length]).toEqual([null, { keepings: new Map(), leaving: new Map([[ready, k.repo]]) }, [[ready, READY_REASON]], [ready], 1]);
    await second.close();
    rmSync(ready, { recursive: true });
    const third = k.again();
    await third.start();
    expect([linked(k.repo), readKeepings(k.runDir), third.leftWorktrees(), third.shown(k.repo), k.started.length]).toEqual([[], NOTHING, [], null, 1]);
  });

  it("is listed as leaving before a start asks git to remove it, of a repository the store no longer keeps, so a stop during that removal leaves it named in the file and locked, and the next start removes it", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    await k.keeper.close();
    k.repos.length = 0;
    let release = (): void => {};
    void k.queueChange(() => new Promise<void>((resolve) => (release = resolve)));
    // Released at the case's end, before the keeper's close waits for the removal behind it, where an expectation failed first.
    cleanups.push(() => release());
    const steps = k.queue.steps;
    const cut = k.again();
    const started = cut.start();
    await until(() => (k.queue.steps > steps ? true : undefined), "the start's removal, queued behind the change that holds the queue");
    expect([readKeepings(k.runDir), locks(k.repo)]).toEqual([{ keepings: new Map(), leaving: new Map([[ready, k.repo]]) }, [[ready, READY_REASON]]]);
    // The daemon stops: the change under way ends, and the removal queued behind it starts nothing.
    k.queue.closed = true;
    release();
    await started;
    await cut.close();
    k.queue.closed = false;
    const next = k.again();
    await next.start();
    expect([linked(k.repo), readKeepings(k.runDir)]).toEqual([[], NOTHING]);
  });

  it("is removed at a start, and a new one made, while a change of another repository does not end, whose own waits for that change (#1981)", async () => {
    const k = await keeperOf();
    await k.keeper.close();
    // A second repository in a folder of another name, whose worktrees git makes from the same files.
    const other = join(k.base, "other");
    cpSync(k.repo, other, { recursive: true });
    k.repos.push(other);
    const left = [k.repo, other].map((repo) => {
      const folder = join(k.root, basename(repo), `${READY_PREFIX}c0ffee`);
      git(repo, "worktree", "add", "--quiet", "--detach", "--lock", "--reason", READY_REASON, folder);
      return folder;
    });
    writeKeepings(k.runDir, new Map([k.repo, other].map((repo) => [repo, { command: COMMAND, state: "waiting", why: null, since: 1, made: null, worktree: null, kilobytes: null, taking: null }])), new Map());
    let release = (): void => {};
    void k.queueChange(() => new Promise<void>((resolve) => (release = resolve)));
    cleanups.push(() => release());
    const next = k.again();
    const started = next.start();
    await until(() => (next.shown(other)?.state === "setting up" ? true : undefined), "the second repository's new ready worktree");
    expect([linked(other).map(({ folder }) => folder).includes(left[1]!), linked(k.repo).map(({ folder }) => folder)]).toEqual([false, [left[0]]]);
    release();
    await started;
    expect(linked(k.repo).map(({ folder }) => folder)).not.toContain(left[0]);
    expect(next.shown(k.repo)?.state).toBe("waiting");
  });

  it("is listed as leaving at a start that cannot list its repository's worktrees, as the worktree and the folders of a cut take a forgotten keeping names, with why git could not list them given for each folder that stands, and the next start that can list them removes them", async () => {
    const k = await readyOne();
    const head = git(k.repo, "rev-parse", "main").trim();
    const ready = linked(k.repo)[0]!.folder;
    const cut = join(k.root, "project", "cut-short");
    expect(await k.keeper.take(k.repo, head, cut, COMMAND)).not.toBeNull();
    await k.keeper.close();
    // The file also names a ready worktree that stands, as after a take the daemon stopped in once a later one stood.
    const standing = join(k.root, "project", `${READY_PREFIX}c0ffee`);
    git(k.repo, "worktree", "add", "--quiet", "--detach", "--lock", "--reason", READY_REASON, standing);
    const file = readKeepings(k.runDir);
    file.keepings.get(k.repo)!.worktree = { folder: standing, ports: null, setup: null };
    writeKeepings(k.runDir, file.keepings, file.leaving);
    k.repos.length = 0;
    // A repository extension git does not know refuses every listing, in a refusal of two lines, of which the keeper gives the first.
    const config = join(k.repo, ".git", "config");
    const before = readFileSync(config, "utf8");
    writeFileSync(config, `${before.replace("repositoryformatversion = 0", "repositoryformatversion = 1")}[extensions]\n\tnosuchextension = true\n`);
    const unlisted = k.again();
    await unlisted.start();
    writeFileSync(config, before);
    expect([readKeepings(k.runDir), unlisted.leftWorktrees().map(({ folder, why }) => [folder, why.startsWith(unreadSays(k.repo, "fatal: ")) && !why.includes("\n")])]).toEqual([
      { keepings: new Map(), leaving: new Map([[standing, k.repo], [ready, k.repo], [cut, k.repo]]) },
      [[standing, true], [cut, true]],
    ]);
    await unlisted.close();
    const next = k.again();
    await next.start();
    expect([linked(k.repo), readKeepings(k.runDir), existsSync(cut)]).toEqual([[], NOTHING, false]);
  });

  it("is listed as leaving before its removal is asked where git refused to make it, and listed no more once that removal ends", async () => {
    const k = await keeperOf();
    // A folder that takes no new folder, so git refuses the ready worktree's make.
    const parent = join(k.root, "project");
    mkdirSync(parent, { recursive: true });
    chmodSync(parent, 0o555);
    cleanups.push(() => chmodSync(parent, 0o755));
    let first = (): void => {};
    let second = (): void => {};
    void k.queueChange(() => new Promise<void>((resolve) => (first = resolve)));
    cleanups.push(() => first());
    const steps = k.queue.steps;
    void k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await until(() => (k.queue.steps > steps ? true : undefined), "the make, queued behind the change that holds the queue");
    void k.queueChange(() => new Promise<void>((resolve) => (second = resolve)));
    cleanups.push(() => second());
    first();
    await until(() => (k.queue.steps > steps + 2 ? true : undefined), "the removal of the worktree git did not make, queued behind the second change");
    const listed = [...readKeepings(k.runDir).leaving];
    expect(listed.map(([folder, repo]) => [basename(folder).startsWith(READY_PREFIX), folder.startsWith(parent), existsSync(folder), repo])).toEqual([[true, true, false, k.repo]]);
    second();
    expect((await reaches(k.keeper, k.repo, "failed")).why).toMatch(/^git did not make the ready worktree: /u);
    expect(readKeepings(k.runDir).leaving).toEqual(new Map());
  });

  it("is taken back where the hook of its making does not end, says so with the command and the limit, and is not tried again until what it is made from changed (C5)", async () => {
    const k = await keeperOf();
    const hook = hangingProgram(cleanups, join(k.repo, ".git", "hooks", "post-checkout"), join(k.base, "hung.txt"));
    setGitLimit(SHORT_LIMIT_MS);
    cleanups.push(() => setGitLimit());
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    expect(await reaches(k.keeper, k.repo, "failed")).toMatchObject({ why: `git did not make the ready worktree: ${notEnded("worktree add")}.`, commit: null });
    expect([linked(k.repo), readdirSync(join(k.root, "project")), readKeepings(k.runDir).leaving, k.keeper.readyPorts()]).toEqual([[], [], new Map(), []]);
    await k.keeper.refresh(k.repo);
    expect([k.keeper.shown(k.repo)?.state, await hook.ended()]).toEqual(["failed", 1]);
    rmSync(join(k.repo, ".git", "hooks", "post-checkout"));
    const moved = commitFile(k.repo, "moved.txt");
    await k.keeper.refresh(k.repo);
    expect(linked(k.repo)).toMatchObject([{ head: moved, lock: READY_REASON }]);
  });

  it("is taken back in the step that made it where the daemon's close ends git, since no later step runs, and the next start makes it again (E1)", async () => {
    const k = await keeperOf();
    const hook = hangingProgram(cleanups, join(k.repo, ".git", "hooks", "post-checkout"), join(k.base, "hung.txt"));
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
    k.queue.closed = true;
    const closed = k.keeper.close();
    k.ending.abort();
    await closed;
    expect([linked(k.repo), readdirSync(join(k.root, "project")), await hook.ended()]).toEqual([[], [], 1]);
    expect([readKeepings(k.runDir).leaving, readKeepings(k.runDir).keepings.get(k.repo)?.state]).toEqual([new Map(), "waiting"]);
  });

  it("is listed as leaving and kept locked where git refuses the removal of the switch's turn-off, with its folder and git's line given, and the next start removes it once the refusal's cause is gone", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    broken(ready);
    await k.keeper.setKeeping(k.repo, null);
    expect([k.keeper.shown(k.repo), readKeepings(k.runDir), locks(k.repo), k.keeper.leftWorktrees()]).toEqual([null, { keepings: new Map(), leaving: new Map([[ready, k.repo]]) }, [[ready, READY_REASON]], [{ folder: ready, why: REFUSED }]]);
    await k.keeper.close();
    mended(ready);
    const next = k.again();
    await next.start();
    expect([linked(k.repo), readKeepings(k.runDir), next.shown(k.repo)]).toEqual([[], NOTHING, null]);
  });

  it("is listed as leaving and kept locked where git refuses the removal of a hold, with the keeping held, and the next start removes it and keeps the hold", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    broken(ready);
    k.room.disk = { freeBytes: 50e9, keepFreeBytes: 10e9, needsBytes: 1e9, standing: 1, cap: 0 };
    await k.keeper.refresh(k.repo);
    expect([k.keeper.shown(k.repo)?.state, readKeepings(k.runDir).keepings.get(k.repo)?.state, readKeepings(k.runDir).leaving, locks(k.repo)]).toEqual(["held", "held", new Map([[ready, k.repo]]), [[ready, READY_REASON]]]);
    await k.keeper.close();
    mended(ready);
    const next = k.again();
    await next.start();
    expect([next.shown(k.repo)?.state, linked(k.repo), readKeepings(k.runDir).leaving, k.started.length]).toEqual(["held", [], new Map(), 1]);
  });

  it("is listed as leaving at a start, of a repository the store keeps, where git lists it locked and the file does not name it, or the file names it as set up when the daemon before stopped, and each stays locked and listed where git refuses it, and the next start removes them", async () => {
    const k = await keeperOf();
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await startOf(k.started, 0);
    const cut = linked(k.repo)[0]!.folder;
    await k.keeper.close();
    const lost = join(k.root, "project", `${READY_PREFIX}0ff1ce`);
    git(k.repo, "worktree", "add", "--quiet", "--detach", "--lock", "--reason", READY_REASON, lost);
    broken(cut);
    broken(lost);
    const refused = k.again();
    await refused.start();
    const made = await startOf(k.started, 1);
    expect([readKeepings(k.runDir).leaving, locks(k.repo).filter(([folder]) => folder !== made.cwd)]).toEqual([new Map([[cut, k.repo], [lost, k.repo]]), [[cut, READY_REASON], [lost, READY_REASON]].sort(([a], [b]) => a!.localeCompare(b!))]);
    await refused.close();
    mended(cut);
    mended(lost);
    const next = k.again();
    await next.start();
    expect([readKeepings(k.runDir).leaving, linked(k.repo).filter(({ folder }) => folder === cut || folder === lost)]).toEqual([new Map(), []]);
  });

  it("is listed as leaving at a start where it is the folder a take the daemon stopped in had moved the ready worktree to, stays listed where git refuses it, and the next start removes it", async () => {
    const k = await readyOne();
    const head = git(k.repo, "rev-parse", "main").trim();
    const cut = join(k.root, "project", "cut-short");
    expect(await k.keeper.take(k.repo, head, cut, COMMAND)).not.toBeNull();
    await k.keeper.close();
    broken(cut);
    const refused = k.again();
    await refused.start();
    expect([readKeepings(k.runDir).leaving, linked(k.repo).some(({ folder }) => folder === cut)]).toEqual([new Map([[cut, k.repo]]), true]);
    await refused.close();
    mended(cut);
    const next = k.again();
    await next.start();
    expect([existsSync(cut), readKeepings(k.runDir).leaving]).toEqual([false, new Map()]);
  });

  it("is locked again and listed as leaving where git refuses a take's move and its removal, the creation is given none and a new one begins, and the next start removes it", async () => {
    const k = await readyOne();
    const head = git(k.repo, "rev-parse", "main").trim();
    const ready = linked(k.repo)[0]!.folder;
    broken(ready);
    const folder = join(k.root, "project", "fix-the-login-bug");
    expect(await k.keeper.take(k.repo, head, folder, COMMAND)).toBeNull();
    expect([readKeepings(k.runDir).leaving, locks(k.repo).filter(([listed]) => listed === ready), existsSync(folder), k.keeper.leftWorktrees()]).toEqual([new Map([[ready, k.repo]]), [[ready, READY_REASON]], false, [{ folder: ready, why: REFUSED }]]);
    (await startOf(k.started, 1)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
    await k.keeper.close();
    mended(ready);
    const next = k.again();
    await next.start();
    expect([existsSync(ready), readKeepings(k.runDir).leaving, linked(k.repo).map(({ lock }) => lock)]).toEqual([false, new Map(), [READY_REASON]]);
  });

  it("is removed at a start where its `.git` file is gone or holds another path, which git's repair writes back, and is listed no more", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    const other = join(k.root, "project", `${READY_PREFIX}b0a7ed`);
    git(k.repo, "worktree", "add", "--quiet", "--detach", "--lock", "--reason", READY_REASON, other);
    await k.keeper.close();
    k.repos.length = 0;
    rmSync(join(ready, ".git"));
    writeFileSync(join(other, ".git"), "gitdir: /nowhere\n");
    const next = k.again();
    await next.start();
    expect([existsSync(ready), existsSync(other), linked(k.repo), readKeepings(k.runDir), next.leftWorktrees()]).toEqual([false, false, [], NOTHING, []]);
  });

  it("stays listed where git no longer lists it and its folder stands, with the keeper's sentence given, and is listed no more once its folder is gone", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    await k.keeper.close();
    k.repos.length = 0;
    // git forgets the worktree and leaves its folder, as a removal git began and could not end does.
    rmSync(readFileSync(join(ready, ".git"), "utf8").trim().slice("gitdir: ".length), { recursive: true });
    const first = k.again();
    await first.start();
    expect([existsSync(ready), readKeepings(k.runDir).leaving, first.leftWorktrees()]).toEqual([true, new Map([[ready, k.repo]]), [{ folder: ready, why: unlistedSays(k.repo) }]]);
    await first.close();
    rmSync(ready, { recursive: true });
    const next = k.again();
    await next.start();
    expect([readKeepings(k.runDir), next.leftWorktrees()]).toEqual([NOTHING, []]);
  });

  it("is listed no more at a start where git lists no worktree at its folder and no folder stands there, as after git removed it and the daemon stopped before it wrote its file", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    await k.keeper.close();
    git(k.repo, "worktree", "remove", "--force", "--force", ready);
    writeKeepings(k.runDir, new Map(), new Map([[ready, k.repo]]));
    const next = k.again();
    await next.start();
    expect([readKeepings(k.runDir), next.leftWorktrees()]).toEqual([NOTHING, []]);
  });

  it("leaves untouched a folder its file lists as leaving that a work item's worktree holds, and lists it no more", async () => {
    const k = await keeperOf();
    await k.keeper.close();
    const item = join(k.root, "project", "cut-short");
    git(k.repo, "worktree", "add", "--quiet", "--detach", item);
    writeKeepings(k.runDir, new Map(), new Map([[item, k.repo]]));
    k.holders.push(item);
    const next = k.again();
    await next.start();
    expect([linked(k.repo).map(({ folder }) => folder), readKeepings(k.runDir).leaving]).toEqual([[item], new Map()]);
  });

  it("leaves the ready worktree, the folder a cut take moved it to and a folder listed as leaving of a repository the store does not list while an unread list of repositories stands, refreshes none, and finds them at the start after (A24)", async () => {
    const k = await readyOne();
    const head = git(k.repo, "rev-parse", "main").trim();
    const moved = join(k.root, "project", "a-work-items");
    expect(await k.keeper.take(k.repo, head, moved, COMMAND)).not.toBeNull();
    await k.keeper.close();
    const standing = join(k.root, "project", `${READY_PREFIX}c0ffee`);
    git(k.repo, "worktree", "add", "--quiet", "--detach", "--lock", "--reason", READY_REASON, standing);
    const leaving = join(k.root, "project", "listed-as-leaving");
    git(k.repo, "worktree", "add", "--quiet", "--detach", leaving);
    const file = readKeepings(k.runDir);
    Object.assign(file.keepings.get(k.repo)!, { state: "ready", worktree: { folder: standing, ports: null, setup: null } });
    file.leaving.set(leaving, k.repo);
    writeKeepings(k.runDir, file.keepings, file.leaving);
    const before = [locks(k.repo), readKeepings(k.runDir)];
    k.repos.length = 0;
    k.list.awaited = true;
    const lists = k.lists.length;
    // A refresh would hold the ready worktree, since the setup file holds another command now.
    writeFileSync(join(k.repo, ".worktreesetup"), "another command\n");
    const unread = k.again();
    await unread.start();
    writeFileSync(join(k.repo, ".worktreesetup"), COMMAND);
    expect([locks(k.repo), readKeepings(k.runDir)]).toEqual(before);
    expect([k.lists.length - lists, unread.readyWorktrees().map(({ stands }) => stands)]).toEqual([0, [true]]);
    await unread.close();
    // The list is back, and a work item of it holds the folder of the take.
    k.repos.push(k.repo);
    k.list.awaited = false;
    k.holders.push(moved);
    const next = k.again();
    await next.start();
    expect([existsSync(moved), existsSync(leaving), next.shown(k.repo) === null]).toEqual([true, false, false]);
  });

  it("makes no new ready worktree at a folder its file lists as leaving, as one of another repository whose folder bears the same name", async () => {
    const k = await keeperOf();
    await k.keeper.close();
    const listed = join(k.root, "project", `${READY_PREFIX}aaaaaa`);
    writeKeepings(k.runDir, new Map(), new Map([[listed, "/elsewhere/project"]]));
    vi.mocked(randomBytes).mockReturnValueOnce(Buffer.from("aaaaaa", "hex") as never).mockReturnValueOnce(Buffer.from("bbbbbb", "hex") as never);
    const keeper = k.again();
    await keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await startOf(k.started, 0);
    expect(linked(k.repo).map(({ folder }) => basename(folder))).toEqual([`${READY_PREFIX}bbbbbb`]);
  });
});
