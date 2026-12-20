// The world of a merge of the base that git cannot finish (#920): a work item
// cleared on the whole Owl Chain with its merge given to Owlery, its base a
// branch of a bare remote, and the remote's branch moved by a commit that
// conflicts with the work item's branch. The cases of the daemon's chain on
// the fake adapter (`daemon-merge-pass.test.ts`) and the run with real
// sessions (`role-session-merge.test.ts`) start from it, each with the role
// adapter it gives. What the cases assert stands in their own files.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { ROUTING_TRAILER } from "../src/daemon/chain/record-names";
import { Daemon, type DaemonOptions } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import type { PullRequest } from "../src/shared/protocol-github";
import { repoView, viewAt } from "./chain-delegated";
import { clean, roles } from "./chain-roles";
import { PULL_REQUEST_URL, type StandingWorld, TOKEN, client, standing, standingWorld } from "./chain-run";
import { type Cleanups, NOW, VERSION, head } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git, writeStore } from "./repositories";

/** The titles of the world's work items: one. */
export const TITLES = ["Merged work"];
/** The work item's base as the clone names it, a branch of its remote `origin`, and as GitHub names it. */
export const STORED_BASE = "origin/release/x";
export const BASE = "release/x";
/** What the base's commit writes into `feature.txt`, which the branch's own commit wrote otherwise, so git stops their merge in conflict there. */
export const BASE_GREETING = "Another greeting\n";

/** The path of the work item's directory at the worktree's head, from the worktree's top. */
export function directoryOf(worktree: string): string {
  return dirname(git(worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "");
}

/**
 * The work item `Merged work`, whose base is `origin/release/x`, a branch of
 * the bare remote `origin` that the clone has fetched, whose stored route is
 * the whole Owl Chain with the merge into the base, and whose chain the
 * daemon's own chain ran on the fake adapter with the proofer that finds
 * nothing: round 1, the broad gate and the inspection cleared it, wrote
 * `Merge` `Owlery` into its routing, and stopped at the pull request stage,
 * which found no `gh`, so nothing was pushed. The run folder then holds the
 * store as it was before the chain.
 */
export async function handedCleared(): Promise<StandingWorld> {
  const built = await standingWorld(TITLES);
  const ends: Cleanups = [];
  try {
    git(built.made.repo, "push", "--quiet", "origin", `main:refs/heads/${BASE}`);
    git(built.made.repo, "fetch", "--quiet", "origin");
    rmSync(join(built.runDir, "work-items.json"), { force: true });
    writeStore(built.runDir, built.made.repo, built.workItems);
    const file = join(built.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, baseBranch: STORED_BASE, route: { route: "whole", destination: "merge", answeredAt: NOW } }));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    const d = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: roles({ proofer: clean }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), runDir: built.runDir, worktreesRoot: built.made.root, now: () => NOW, version: VERSION, gateEnv: { PATH: "/bin" } });
    const port = await d.listen(0);
    ends.push(() => d.close());
    const c = await client({ url: `ws://127.0.0.1:${String(port)}`, d }, ends);
    await c.message("ready");
    const [{ id, worktree }] = built.workItems as [(typeof built.workItems)[number]];
    if ((await c.startChain(id)) !== "done") throw new Error(`The chain of work item ${String(id)} did not start.`);
    const stopped = await c.chain(id, "stopped");
    if (!stopped.says.startsWith("The pull request stage failed: no gh stands on the PATH")) throw new Error(`The chain stopped with "${stopped.says}", and the world's chain stops at the pull request stage.`);
    if (JSON.stringify(stopped.stages.map(({ kind }) => kind)) !== JSON.stringify(["round", "gate", "inspection", "pull-request"])) throw new Error(`The world's chain ran ${JSON.stringify(stopped.stages.map(({ kind }) => kind))}, and its work item clears after round 1.`);
    for (const end of ends.splice(0).reverse()) await end();
    const routing = git(worktree, "show", `HEAD:${directoryOf(worktree)}/routing.md`);
    if (!routing.includes("| Merge | Owlery |") || !routing.includes("| Review | through the review chain |")) throw new Error(`The routing of ${worktree} does not take review rounds and delegate the merge.`);
    for (const name of readdirSync(built.runDir)) removeFolder(join(built.runDir, name));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    return built;
  } catch (error) {
    for (const end of ends.splice(0).reverse()) await end();
    removeFolder(built.base);
    throw error;
  }
}

/** Moves the remote's `release/x` by a commit that writes the files given, made in a clone of the remote of its own, and gives the commit. The work item's clone does not fetch it. */
export function baseMoved(made: { base: string }, remote: string, files: Record<string, string>): string {
  const mover = join(made.base, `mover-${String(readdirSync(made.base).filter((name) => name.startsWith("mover-")).length + 1)}`);
  git(made.base, "clone", "--quiet", "--branch", BASE, remote, mover);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(mover, path)), { recursive: true });
    writeFileSync(join(mover, path), text);
  }
  git(mover, "add", "--", ...Object.keys(files));
  git(mover, "commit", "--quiet", "-m", "feat: land another work (#2)");
  git(mover, "push", "--quiet", "origin", BASE);
  return head(mover);
}

/** Whether git notes a merge as under way in the worktree. */
export const mergeUnderWay = (worktree: string): boolean => existsSync(resolve(worktree, git(worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim()));

/** The paths git left unmerged in the worktree. */
export const unmerged = (worktree: string): string[] => git(worktree, "diff", "--name-only", "--diff-filter=U").split("\n").filter((path) => path !== "");

/** Whether a prompt is the merge pass's (`merge-pass-stages.ts#mergePrompt`). */
export const mergesPrompt = (prompt: string): boolean => prompt.startsWith("The merge of the base ");

/**
 * The world's work item on a copy of `from` whose daemon runs its roles on
 * `roleAdapter`, with no daemon running: the store holds an open pull request
 * #1 into `release/x` at the branch's head, last pushed there, its check
 * `inspection` passed, which the next daemon's watch reads, and `stored`
 * changes what else the store holds of the work item. It moves the remote's
 * `release/x` by a commit that conflicts with the branch in `feature.txt`,
 * and has the stand-in for `gh` answer for the head the branch stands at.
 * `daemon` is what each daemon of the copy is given beside the role adapter.
 */
export async function movedIntoConflict(cleanups: Cleanups, from: { copy(cleanups: Cleanups): Promise<StandingWorld> }, roleAdapter: RoleAdapter, given: { stored?: (item: Record<string, unknown>) => Record<string, unknown>; daemon?: Partial<DaemonOptions> } = {}) {
  const stored = given.stored ?? ((item) => item);
  const stood = await standing(cleanups, TITLES, { ...given.daemon, world: from, roleAdapter });
  await stood.d.close();
  const [a] = stood.workItems as [(typeof stood.workItems)[number] & { branch: string }];
  const at = head(a.worktree);
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
  store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => stored({ ...item, pullRequest }));
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  const moved = baseMoved(stood.made, stood.remote, { "feature.txt": BASE_GREETING });
  stood.gh.answer("view", viewAt(at));
  stood.gh.answer("repo", repoView("MERGE"));
  stood.gh.answer("compare", { out: JSON.stringify({ behind_by: 1 }) });
  stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
  const trailer = `${ROUTING_TRAILER}: ${basename(directoryOf(a.worktree))}`;
  /** The commit the bare remote holds for the branch, or null where it holds none. */
  const pushed = (): string | null => {
    const listed = git(stood.remote, "for-each-ref", "--format=%(objectname)", `refs/heads/${a.branch}`).trim();
    return listed === "" ? null : listed;
  };
  /** Starts the copy's daemon, with the stand-in for `gh`, whose watch reads the pull request at its start and again only at a `readLists`, and a client of it. */
  const start = async () => {
    const c = await client(await stood.start({ gh: stood.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    return c;
  };
  return { ...stood, a, at, moved, trailer, pushed, start };
}
