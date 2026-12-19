// layer: daemon
// The bring-up of a delegated work item's branch to its base
// (`src/daemon/daemon-bring-up.ts`, #683's *Scope* item 3 and A4): at a read
// of the watch whose merge is owed on every other condition and held on the
// base's tip, the daemon fetches the base, a remote's branch, from a bare
// remote, tests the merge of its commit into the branch's head with real git,
// and stores what that owes on the pull request, writing nothing to the
// branch; and what the subject owes, called on the world's clone with no
// daemon, where the base gained nothing the head lacks, gained a commit git
// can merge, could not be fetched, or is a branch of the clone. Every daemon
// runs on the fake adapter with the suite's stand-in for
// `gh` (`chain-run.ts#ghStandIn`), so no case reaches GitHub and none starts
// an agent or a pane. What each answer of the test owes, and its sentence,
// stands in `base-bring-up.test.ts`, and the test itself in
// `merge-tree.test.ts`.
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { conflictSays, localBaseSays } from "../src/daemon/base-bring-up";
import { Daemon } from "../src/daemon/daemon";
import { BringUpSubject } from "../src/daemon/daemon-bring-up";
import { BaseFetches } from "../src/daemon/worktree-bases";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import type { PullRequest } from "../src/shared/protocol-github";
import { repoView, viewAt } from "./chain-delegated";
import { clean, roles } from "./chain-roles";
import { PULL_REQUEST_URL, type StandingWorld, TOKEN, client, standing, standingWorld } from "./chain-run";
import { type Cleanups, NOW, VERSION, head, status } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git, writeStore } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const TITLES = ["Brought work"];
/** The work item's base as the clone names it, a branch of its remote `origin`, and as GitHub names it. */
const STORED_BASE = "origin/release/x";
const BASE = "release/x";

/**
 * A work item whose base is `origin/release/x`, a branch of the bare remote
 * `origin` that the clone has fetched, whose stored route is the inspection
 * alone with the merge into it, and whose chain the daemon's own chain ran on
 * the fake adapter: it cleared, wrote `Merge` `Owlery` into its routing, and
 * stopped at the pull request stage, which found no `gh`. The run folder
 * then holds the store as it was before the chain.
 */
async function broughtCleared(): Promise<StandingWorld> {
  const built = await standingWorld(TITLES);
  const ends: Cleanups = [];
  try {
    git(built.made.repo, "push", "--quiet", "origin", `main:refs/heads/${BASE}`);
    git(built.made.repo, "fetch", "--quiet", "origin");
    rmSync(join(built.runDir, "work-items.json"), { force: true });
    writeStore(built.runDir, built.made.repo, built.workItems);
    const file = join(built.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, baseBranch: STORED_BASE, route: { route: "inspection", destination: "merge", answeredAt: NOW } }));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    const d = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: roles({ proofer: clean }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), runDir: built.runDir, worktreesRoot: built.made.root, now: () => NOW, version: VERSION, gateEnv: { PATH: "/bin" } });
    const port = await d.listen(0);
    ends.push(() => d.close());
    const c = await client({ url: `ws://127.0.0.1:${String(port)}`, d }, ends);
    await c.message("ready");
    const [{ id, worktree }] = built.workItems as [(typeof built.workItems)[number]];
    if ((await c.startChain(id)) !== "done") throw new Error(`The chain of work item ${String(id)} did not start.`);
    const says = (await c.chain(id, "stopped")).says;
    if (!says.startsWith("The pull request stage failed: no gh stands on the PATH")) throw new Error(`The chain stopped with "${says}", and the world's chain stops at the pull request stage.`);
    for (const end of ends.splice(0).reverse()) await end();
    const routing = git(worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    if (!git(worktree, "show", `HEAD:${routing}`).includes("| Merge | Owlery |")) throw new Error(`The routing of ${worktree} does not delegate the merge.`);
    for (const name of readdirSync(built.runDir)) removeFolder(join(built.runDir, name));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    return built;
  } catch (error) {
    for (const end of ends.splice(0).reverse()) await end();
    removeFolder(built.base);
    throw error;
  }
}

const broughtWork = world(broughtCleared);

/** Moves the remote's `release/x` by a commit that writes the files given, made in a clone of the remote of its own, and gives the commit. The work item's clone does not fetch it. */
function baseMoved(made: { base: string }, remote: string, files: Record<string, string>): string {
  const mover = join(made.base, "mover");
  git(made.base, "clone", "--quiet", "--branch", BASE, remote, mover);
  for (const [path, text] of Object.entries(files)) writeFileSync(join(mover, path), text);
  git(mover, "add", "--", ...Object.keys(files));
  git(mover, "commit", "--quiet", "-m", "feat: land another work (#2)");
  git(mover, "push", "--quiet", "origin", BASE);
  return head(mover);
}

/** The world's work item on a copy, with no daemon running: the store holds an open pull request #1 into `release/x` at the branch's head, last pushed there, its check `inspection` passed, which the next daemon's watch reads. */
async function opened() {
  const stood = await standing(cleanups, TITLES, { world: broughtWork });
  await stood.d.close();
  const [a] = stood.workItems as [(typeof stood.workItems)[number]];
  const at = head(a.worktree);
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
  store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, pullRequest }));
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  return { ...stood, a, at };
}

/** The tip's sentence for a head that lacks one commit of `release/x`. */
const TIP = "The pull request's head lacks 1 commit of release/x, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them.";

describe("what the bring-up reads of the clone for a merge held on the base's tip", () => {
  /** What the bring-up owes for the work item of the copy at its branch's head, through a keeper of fetches of its own. */
  const onTip = (w: Awaited<ReturnType<typeof opened>>, baseBranch: string | null = STORED_BASE) => new BringUpSubject({ fetches: new BaseFetches() }).onTip({ repository: { folder: w.made.repo }, item: { baseBranch, worktree: w.a.worktree } }, w.at, BASE, TIP);

  it("owes no merge, with the tip's sentence alone, where the fetched base holds no commit the head lacks, and the merge, with the tip's sentence until it is made, once the base gained a commit git can merge (A6)", async () => {
    const w = await opened();
    expect(await onTip(w)).toEqual({ merges: false, held: TIP });
    const moved = baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    expect(git(w.made.repo, "rev-parse", `refs/remotes/${STORED_BASE}`).trim()).toBe(moved);
    // A work item that stores no base has nothing to merge, though the watch holds its merge before the tip.
    expect(await onTip(w, null)).toEqual({ merges: false, held: TIP });
  });

  it("says, after the tip's sentence, that the fetch of the base failed with git's reason, and that a base of the clone is not moved, and tests nothing (A6)", async () => {
    const w = await opened();
    baseMoved(w.made, w.remote, { "feature.txt": "Another greeting\n" });
    git(w.made.repo, "remote", "set-url", "origin", join(w.made.base, "gone.git"));
    const failed = await onTip(w);
    expect([failed.merges, failed.held.startsWith(`${TIP} Owlery merges nothing into the branch, since its fetch of ${BASE} failed: fatal: `)]).toEqual([false, true]);
    git(w.made.repo, "branch", "local-base", "main");
    expect(await onTip(w, "local-base")).toEqual({ merges: false, held: `${TIP} ${localBaseSays(BASE)}` });
  });
});

describe("the bring-up of a delegated work item's branch to its base", () => {
  it("fetches the base, names the base and each path in conflict where git cannot merge it into the branch alone, and merges nothing: the branch, its worktree and the pull request on GitHub stand as they did, and no merge is asked of GitHub (A4)", async () => {
    const stood = await opened();
    const { a, at } = stood;
    const before = status(a.worktree);
    const moved = baseMoved(stood.made, stood.remote, { "feature.txt": "Another greeting\n" });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("MERGE"));
    stood.gh.answer("compare", { out: JSON.stringify({ behind_by: 1 }) });
    const c = await client(await stood.start({ gh: stood.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const held = await c.until(() => c.workItem(a.id)?.pullRequest?.held ?? undefined);
    expect(held).toBe(conflictSays(BASE, ["feature.txt"]));
    expect(git(stood.made.repo, "rev-parse", `refs/remotes/${STORED_BASE}`).trim()).toBe(moved);
    expect([head(a.worktree), status(a.worktree), existsSync(resolve(a.worktree, git(a.worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim()))]).toEqual([at, before, false]);
    expect(stood.gh.calls().filter(([group, call]) => group === "pr" && call === "merge")).toEqual([]);
  });
});
