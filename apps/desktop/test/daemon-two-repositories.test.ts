// layer: daemon
// The changes of two repositories in one running daemon (#1981): each case
// asks them by a client with the window's own messages, on real git, while a
// hook of the first repository hangs for as long as the case runs, or until
// the case lets it go. Which step waits for which, by what it names, is
// `change-queue.test.ts`'s, and what is taken back of a making the close ends
// is `daemon-worktree-making.test.ts`'s. No case starts an agent.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon, type DaemonOptions } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { namesUnderWay } from "../src/daemon/under-way";
import { answerTo, archiveRemoving, restorePlanOf } from "./daemon-archive-cases";
import { FIRST_BLOCK, NONE_RUNNING, NO_GH, PORTS_FREE, SECOND_BLOCK, TOKEN, branchedByRename, cleanups, client, daemon, withDirectory } from "./daemon-run";
import { lossOf, silent } from "./daemon-work-items-cases";
import { hangingProgram } from "./hanging-hook";
import { git, temporaryRepository } from "./repositories";
import { signsThrough } from "./signing-program";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** The folders git lists a worktree at beside the main checkout. */
const linked = (repo: string): string[] => git(repo, "worktree", "list", "--porcelain").split("\n").flatMap((line) => (line.startsWith("worktree ") ? [line.slice("worktree ".length)] : [])).slice(1);

const hookOf = (repo: string): string => join(repo, ".git", "hooks", "post-checkout");

/** A daemon over the repositories `one` and `two`, each a temporary one, and its client. */
async function twoRepositories(options: Partial<DaemonOptions> = {}) {
  const [one, two] = (["one", "two"] as const).map((name) => {
    const made = temporaryRepository(name);
    cleanups.push(made.remove);
    return made;
  }) as [ReturnType<typeof temporaryRepository>, ReturnType<typeof temporaryRepository>];
  const { base, root } = one;
  const runDir = join(base, "run");
  mkdirSync(runDir);
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: root, ...options });
  const c = await client(url);
  await c.message("ready");
  let asked = 0;
  /** Asks for a work item of the title in the folder, and gives the request's id. */
  const creates = (repo: string, title: string): number => {
    const requestId = ++asked;
    c.send({ type: "createWorkItem", requestId, repo, title, cols: 80, rows: 24 });
    return requestId;
  };
  const created = async (requestId: number) => (await c.message("workItemCreated", (m) => m.requestId === requestId)).workItem;
  /** Whether the daemon answered the request. */
  const answered = (requestId: number): boolean => c.messages.some((m) => "requestId" in m && m.requestId === requestId);
  /** Makes a repository's `post-checkout` hook hang, which ends at the case's end, and gives the processes that hung. */
  const hangs = (made: { base: string; repo: string }) => hangingProgram(cleanups, hookOf(made.repo), join(made.base, "hung.txt"));
  return { base, root, runDir, one: one.repo, two: two.repo, hangsIn: { one: () => hangs(one), two: () => hangs(two) }, d, c, creates, created, answered };
}

describe("the changes of two repositories", () => {
  it("begin and are answered in one while a change of the other does not end: a creation, a rename with the branch, an archive that removes the folder, its restore and a delete (S1)", async () => {
    const { c, one, two, root, hangsIn, creates, created, answered } = await twoRepositories();
    const hook = hangsIn.one();
    const held = creates(one, "Held");
    await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs");
    const { id } = await created(creates(two, "Beside it"));
    expect(await answerTo(c, { type: "renameWorkItem", id, title: "Another name", branch: true })).toMatchObject({ type: "done" });
    expect(git(two, "branch", "--list", "--format=%(refname:short)", "owlery/*").trim()).toBe("owlery/another-name");
    const folder = join(root, "two", "beside-it");
    expect(await archiveRemoving(c, id)).toMatchObject({ type: "done" });
    expect(existsSync(folder)).toBe(false);
    expect(await answerTo(c, { type: "restoreWorkItem", id, stamp: (await restorePlanOf(c, id)).stamp, setupCommand: null })).toMatchObject({ type: "done" });
    expect(linked(two)).toEqual([folder]);
    expect(await answerTo(c, { type: "deleteWorkItem", id, stamp: (await lossOf(c, id)).stamp, force: false, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    expect([linked(two), answered(held), hook.hung().length]).toEqual([[], false, 1]);
  });

  it("run one after another in one repository, in the order they were asked for, whether each names it by its main folder, a folder inside it, a linked worktree or its id (S2)", async () => {
    const { base, one, c, creates, created, answered } = await twoRepositories();
    const first = await created(creates(one, "First"));
    // A hook that notes each worktree git makes, and waits at the one named until the case lets it go.
    const [noted, goes] = [join(base, "noted.txt"), join(base, "goes")];
    standIn(hookOf(one), `basename "$PWD" >> '${noted}'\ncase "$PWD" in */held) while [ ! -e '${goes}' ] && [ -e "$0" ]; do sleep 0.02; done ;; esac`);
    const inside = join(one, "src");
    mkdirSync(inside);
    const held = creates(one, "Held");
    await until(() => (existsSync(noted) ? true : undefined), "the hook of the first creation");
    const behind = [creates(inside, "From inside"), creates(first.worktree, "From a worktree")];
    c.send({ type: "deleteWorkItem", requestId: 50, id: first.id, stamp: (await lossOf(c, first.id)).stamp, force: false, running: NONE_RUNNING });
    behind.push(50, creates(one, "Last"));
    // Each read of a loss is answered beside the changes, so its answer comes after the daemon took all of them.
    await lossOf(c, first.id);
    expect([held, ...behind].map(answered)).toEqual([false, false, false, false, false]);
    writeFileSync(goes, "");
    await created(behind[3]!);
    const answers = c.messages.flatMap((m) => ("requestId" in m && [held, ...behind].includes(m.requestId as number) ? [m.requestId] : []));
    expect(answers).toEqual([held, ...behind]);
    expect(linked(one).map((folder) => folder.split("/").at(-1)).sort()).toEqual(["from-a-worktree", "from-inside", "held", "last"]);
  });

  it("make nothing for a creation in a folder whose repository git did not say as it was asked for, though git would say it at the creation's turn (S5)", async () => {
    const { base, one, c, creates } = await twoRepositories();
    const [inside, bin, refused] = [join(one, "src"), join(base, "bin"), join(base, "refused.txt")];
    for (const folder of [inside, bin]) mkdirSync(folder);
    const path = process.env.PATH ?? "";
    cleanups.push(() => void (process.env.PATH = path));
    // The queue asks git twice for the folder's repository, and git answers from the third time on.
    standIn(join(bin, "git"), `case "$PWD" in */one/src) echo . >> '${refused}'; if [ "$(wc -l < '${refused}')" -le 2 ]; then exit 128; fi ;; esac\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    const requestId = creates(inside, "Unread");
    expect((await c.message("error", (m) => m.requestId === requestId)).message).toMatch(/src is not inside a git repository/u);
    expect(linked(one)).toEqual([]);
  });

  it("give two creations at once a block of ports each (P1)", async () => {
    const { one, two, creates, created } = await twoRepositories();
    const [a, b] = await Promise.all([creates(one, "In one"), creates(two, "In two")].map(created));
    expect([a!.ports, b!.ports].sort((x, y) => x!.first - y!.first)).toEqual([FIRST_BLOCK, SECOND_BLOCK]);
  });

  it("are ended at the daemon's close at once where each hangs, the ones behind them start nothing, and the close resolves once both have ended (S7)", async () => {
    const { d, one, two, root, runDir, hangsIn, creates } = await twoRepositories({ commitCloseWaitMs: 100 });
    const hooks = [hangsIn.one(), hangsIn.two()];
    for (const repo of [one, two]) creates(repo, "Held");
    await until(() => (hooks.every(({ hung }) => hung().length === 1) ? true : undefined), "the hooks that hang");
    // The last names a folder inside a repository, which the daemon may still be asking git for as it closes.
    mkdirSync(join(two, "src"));
    for (const repo of [one, two, join(two, "src")]) creates(repo, "Behind it");
    await d.close();
    expect([linked(one), linked(two), existsSync(join(root, "one", "held")), existsSync(join(root, "two", "held"))]).toEqual([[], [], false, false]);
    // One hook hung in each: nothing that waited began.
    expect([await hooks[0]!.ended(), await hooks[1]!.ended()]).toEqual([1, 1]);
    const next = await client((await daemon({ runDir, worktreesRoot: root })).url);
    expect((await next.message("ready")).workItems).toEqual([]);
  });

  it("leave no commit under way and no lock of git's once the daemon closed, where a rename that ends during the close has its name committed while a change of the other repository still runs (#2156)", async () => {
    const { base, d, c, one, two, creates, created } = await twoRepositories({ commitCloseWaitMs: 60_000 });
    const item = await branchedByRename(c, await created(creates(one, "First name")), 49);
    const { worktree } = item;
    const directory = withDirectory(item);
    git(worktree, "add", "agentory");
    git(worktree, "commit", "--quiet", "-m", "chore: declare the routing");
    const head = git(worktree, "rev-parse", "HEAD");
    /** Makes a hook that notes it runs and then waits until the case lets it go. */
    const waits = (hook: string, name: string) => {
      const [runs, goes] = [join(base, `${name}-runs`), join(base, `${name}-goes`)];
      standIn(hook, `touch '${runs}'\nwhile [ ! -e '${goes}' ] && [ -e "$0" ]; do sleep 0.02; done`);
      cleanups.push(() => writeFileSync(goes, ""));
      return { runs: () => until(() => (existsSync(runs) ? true : undefined), `the hook of the ${name}`), goes: () => writeFileSync(goes, "") };
    };
    const [other, rename] = [waits(hookOf(two), "creation"), waits(join(one, ".git", "hooks", "reference-transaction"), "rename")];
    // A commit of Owlery's in the worktree runs no hook, and it runs the program that signs it.
    const commit = hangingProgram(cleanups, join(base, "signer"), join(base, "hung-commits.txt"));
    signsThrough(one, `'${join(base, "signer")}'`);
    creates(two, "Held");
    await other.runs();
    c.send({ type: "renameWorkItem", requestId: 50, id: item.id, title: "Second name", branch: true });
    await rename.runs();
    const closing = d.close();
    rename.goes();
    await until(() => (commit.hung().length === 1 ? true : undefined), "the signing of the commit of the branch's name");
    const lock = git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "index.lock").trim();
    expect(existsSync(lock)).toBe(true);
    other.goes();
    await closing;
    expect([namesUnderWay().includes("git commit"), existsSync(lock), git(worktree, "rev-parse", "HEAD"), await commit.ended()]).toEqual([false, false, head, 1]);
    // The name is written, and the next daemon commits it.
    expect(readFileSync(join(directory, "routing.md"), "utf8")).toContain("| Branch | owlery/second-name |");
  });

  it("begin at the start only once the archives' stores are read, whichever repository each is of (S6)", async () => {
    const { d, one, two, runDir, creates, created } = await twoRepositories();
    for (const repo of [one, two]) await created(creates(repo, "Kept"));
    await d.close();
    const next = new Daemon({ runDir, token: TOKEN, paneKinds: PANE_KINDS, commandFor: silent, roleAdapter: fakeAdapter(), gh: NO_GH, ports: PORTS_FREE });
    cleanups.push(() => next.close());
    const order: string[] = [];
    // Each is asked for before the read could end, as the chains the daemon before left cut are.
    const asked = [1, 2, 9].map((repository) => next["changes"].queue({ repository }, async () => void order.push("a change")));
    await Promise.all([next["parts"].archive.recovered.then(() => order.push("the read")), ...asked]);
    expect(order).toEqual(["the read", "a change", "a change", "a change"]);
  });

  it("wait at the start only for a removal the daemon before left in their own repository (S6)", async () => {
    const { base, d, c, one, two, root, runDir, creates, created } = await twoRepositories();
    const { id, worktree } = await created(creates(one, "Archived"));
    await created(creates(two, "Beside it"));
    // Git refuses the removal once, as a daemon that ended during it leaves the store.
    const path = process.env.PATH ?? "";
    const [bin, goes] = [join(base, "bin"), join(base, "goes")];
    mkdirSync(bin);
    cleanups.push(() => {
      writeFileSync(goes, "");
      process.env.PATH = path;
    });
    const removal = '[ "$1" = worktree ] && [ "$2" = remove ]';
    standIn(join(bin, "git"), `if ${removal}; then rm -f '${join(worktree, "README.md")}'; exit 1; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    expect(await archiveRemoving(c, id)).toMatchObject({ type: "error" });
    await d.close();
    standIn(join(bin, "git"), `if ${removal}; then while [ ! -e '${goes}' ] && [ -e "$0" ]; do sleep 0.02; done; fi\nPATH='${path}' exec git "$@"`);
    const next = await client((await daemon({ runDir, worktreesRoot: root })).url);
    await next.message("ready");
    next.send({ type: "createWorkItem", requestId: 1, repo: one, title: "Behind the removal", cols: 80, rows: 24 });
    next.send({ type: "createWorkItem", requestId: 2, repo: two, title: "In the other", cols: 80, rows: 24 });
    await next.message("workItemCreated", (m) => m.requestId === 2);
    expect([existsSync(worktree), next.messages.some((m) => m.type === "workItemCreated" && m.requestId === 1)]).toEqual([true, false]);
    writeFileSync(goes, "");
    await next.message("workItemCreated", (m) => m.requestId === 1);
    expect(existsSync(worktree)).toBe(false);
  });
});
