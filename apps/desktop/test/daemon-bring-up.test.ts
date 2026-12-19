// layer: daemon
// The bring-up of a delegated work item's branch to its base
// (`src/daemon/daemon-bring-up.ts`, #683's *Scope* items 3 and 5): at a read
// of the watch whose merge is owed on every other condition and held on the
// base's tip, the daemon fetches the base, a remote's branch, from a bare
// remote, tests the merge of its commit into the branch's head with real git,
// and stores what that owes on the pull request, writing nothing to the
// branch where git cannot merge it (A4); where git can, the work item's chain
// merges the base in one commit of its own, runs the broad gate where the
// merge brought a path of its input, and pushes the merged head (A1, A2), and
// a merge that does not go through is not tried again at the same head and
// commit (A7). What the subject owes, called on the world's clone with no
// daemon, stands here too: the base gained nothing the head lacks, gained a
// commit git can merge, could not be fetched, or is a branch of the clone.
// Every daemon runs on the fake adapter with the suite's stand-in for `gh`
// (`chain-run.ts#ghStandIn`), so no case reaches GitHub and none starts an
// agent or a pane. What each answer of the test owes, and its sentence,
// stands in `base-bring-up.test.ts`, and the test itself in
// `merge-tree.test.ts`.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { conflictSays, localBaseSays } from "../src/daemon/base-bring-up";
import { ROUTING_TRAILER } from "../src/daemon/chain/record-names";
import { chainStoppedSays } from "../src/daemon/chain/says";
import { Daemon } from "../src/daemon/daemon";
import { BringUpSubject } from "../src/daemon/daemon-bring-up";
import { type TakenBase, mergeBase } from "../src/daemon/take-base";
import { BaseFetches } from "../src/daemon/worktree-bases";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import type { PullRequest } from "../src/shared/protocol-github";
import { repoView, viewAt } from "./chain-delegated";
import { clean, roles } from "./chain-roles";
import { GATE_GIVEN, PULL_REQUEST_URL, type StandingWorld, TOKEN, client, standing, standingWorld } from "./chain-run";
import { type Cleanups, NOW, VERSION, head, status } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git, writeStore } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const TITLES = ["Brought work"];
/** The work item's base as the clone names it, a branch of its remote `origin`, and as GitHub names it. */
const STORED_BASE = "origin/release/x";
const BASE = "release/x";
/** The input of the world's broad gate, as `Check inputs` names it: a path the base brings under it owes the gate at the merged head, and any other none. */
const GATE_INPUT = "gated/";

/**
 * A work item whose base is `origin/release/x`, a branch of the bare remote
 * `origin` that the clone has fetched, whose stored route is the inspection
 * alone with the merge into it, and whose chain the daemon's own chain ran on
 * the fake adapter: it cleared, wrote `Merge` `Owlery` into its routing, and
 * stopped at the pull request stage, which found no `gh`, so nothing was
 * pushed. The broad gate's command is `GATE_GIVEN`, which a case gives on its
 * copy, and its input is `GATE_INPUT`. The run folder then holds the store as
 * it was before the chain.
 */
async function broughtCleared(): Promise<StandingWorld> {
  const built = await standingWorld(TITLES, { gate: GATE_GIVEN, keys: { "Check inputs": { "Broad gate": [GATE_INPUT] } } });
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
    if (!git(worktree, "show", `HEAD:${routingOf(worktree)}`).includes("| Merge | Owlery |")) throw new Error(`The routing of ${worktree} does not delegate the merge.`);
    for (const name of readdirSync(built.runDir)) removeFolder(join(built.runDir, name));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    return built;
  } catch (error) {
    for (const end of ends.splice(0).reverse()) await end();
    removeFolder(built.base);
    throw error;
  }
}

/** The path of the work item's `routing.md` at the worktree's head, from the worktree's top. */
function routingOf(worktree: string): string {
  return git(worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
}

const broughtWork = world(broughtCleared);

/** Moves the remote's `release/x` by a commit that writes the files given, made in a clone of the remote of its own for each move, and gives the commit. The work item's clone does not fetch it. */
function baseMoved(made: { base: string }, remote: string, files: Record<string, string>): string {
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

/**
 * The world's work item on a copy, with no daemon running: the store holds an
 * open pull request #1 into `release/x` at the branch's head, last pushed
 * there, its check `inspection` passed, which the next daemon's watch reads,
 * and `stored` changes what else the store holds of the work item and its
 * repository. `gateCommand` is the broad gate's command each daemon of the
 * case runs (`chain-run.ts#standing`), `true` where none is given.
 */
async function opened(gateCommand?: string, stored: (repository: Record<string, unknown>) => void = () => undefined) {
  const stood = await standing(cleanups, TITLES, { world: broughtWork, ...(gateCommand === undefined ? {} : { gateCommand }) });
  await stood.d.close();
  const [a] = stood.workItems as [(typeof stood.workItems)[number] & { branch: string }];
  const at = head(a.worktree);
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: ({ workItems: Record<string, unknown>[] } & Record<string, unknown>)[] };
  const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
  store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, pullRequest }));
  stored(store.repositories[0]!);
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  return { ...stood, a, at, file };
}

/** What `gh` answers for the world's pull request while its head lacks one commit of the base: the pull request at the head given, the repository's facts, and GitHub's comparison of the head with the base. */
function lacksOne(gh: Awaited<ReturnType<typeof opened>>["gh"], at: string): void {
  gh.answer("view", viewAt(at));
  gh.answer("repo", repoView("MERGE"));
  gh.answer("compare", { out: JSON.stringify({ behind_by: 1 }) });
  gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
}

/** The tip's sentence for a head that lacks one commit of `release/x`. */
const TIP = "The pull request's head lacks 1 commit of release/x, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them.";

/** The parents, the subject and the body of the commit given, as `git log` prints them, a line each. */
const commitLines = (worktree: string, commit: string): string[] => git(worktree, "log", "-1", "--format=%P%n%s%n%b", commit).trim().split("\n");

/** The merge commit the bring-up owes: its parents, the head it was made at and the base's commit, and its subject and trailer as `take-base.ts#mergeBase` writes them. */
const mergeLines = (w: Awaited<ReturnType<typeof opened>>, moved: string): string[] => [`${w.at} ${moved}`, `Merge branch '${STORED_BASE}' into ${w.a.branch}`, `${ROUTING_TRAILER}: ${basename(dirname(routingOf(w.a.worktree)))}`];

/** The commit the bare remote holds for the work item's branch, or null where it holds none. */
const pushedHead = (w: Awaited<ReturnType<typeof opened>>): string | null => {
  const listed = git(w.remote, "for-each-ref", "--format=%(objectname)", `refs/heads/${w.a.branch}`).trim();
  return listed === "" ? null : listed;
};

describe("what the bring-up reads of the clone for a merge held on the base's tip", () => {
  /** A bring-up on the world's clone, through a keeper of fetches of its own, whose starts of a chain are noted in `started` and answered with `refusal` where one is given. */
  const subject = (refusal: string | null = null) => {
    const started: [number, TakenBase][] = [];
    const bringUp = new BringUpSubject({
      fetches: new BaseFetches(),
      start: (workItemId, base) => {
        if (refusal !== null) return Promise.reject(new Error(refusal));
        started.push([workItemId, base]);
        return Promise.resolve({ ended: Promise.resolve() });
      },
    });
    /** What the bring-up owes for the work item of the copy at the head given, the branch's head at the copy's start where none is given. */
    const onTip = (w: Awaited<ReturnType<typeof opened>>, baseBranch: string | null = STORED_BASE, at = w.at) => bringUp.onTip({ repository: { folder: w.made.repo }, item: { id: w.a.id, baseBranch, worktree: w.a.worktree } }, at, BASE, TIP);
    return { bringUp, started, onTip };
  };

  it("owes no merge, with the tip's sentence alone, where the fetched base holds no commit the head lacks, and once the base gained a commit git can merge starts the chain for its merge under the stored base's name, with the tip's sentence (A6, H2's eighth case)", async () => {
    const w = await opened();
    const { started, onTip } = subject();
    expect(await onTip(w)).toEqual({ merges: false, held: TIP });
    const moved = baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    expect(git(w.made.repo, "rev-parse", `refs/remotes/${STORED_BASE}`).trim()).toBe(moved);
    expect(started).toEqual([[w.a.id, { name: STORED_BASE, commit: moved }]]);
    // A work item that stores no base has nothing to merge, though the watch holds its merge before the tip.
    expect(await subject().onTip(w, null)).toEqual({ merges: false, held: TIP });
  });

  it("starts no second chain at the head and the commit of the base a start was made at, which a merge that went through would have moved, until a person starts the chain (A7, H2's seventh case)", async () => {
    const w = await opened();
    const { bringUp, started, onTip } = subject();
    const moved = baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    expect(await onTip(w)).toEqual({ merges: false, held: TIP });
    expect(started).toHaveLength(1);
    bringUp.personStarted(w.a.id);
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    // A base that moved again is tried again with no person's start.
    const again = baseMoved(w.made, w.remote, { "later.txt": "Later work\n" });
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    // So is a branch whose head moved.
    writeFileSync(join(w.a.worktree, "more.txt"), "More work\n");
    git(w.a.worktree, "add", "more.txt");
    git(w.a.worktree, "commit", "--quiet", "-m", "feat: more work");
    expect(await onTip(w, STORED_BASE, head(w.a.worktree))).toEqual({ merges: true, held: TIP });
    expect(started.map(([, { commit }]) => commit)).toEqual([moved, moved, again, again]);
  });

  it("merges nothing, and carries the start's sentence, where the chain's start refuses the work item, and tries again at the next read (H2's first case)", async () => {
    const w = await opened();
    const refusal = "A session of work item 1 is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.";
    const { onTip } = subject(refusal);
    baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    expect(await onTip(w)).toEqual({ merges: false, held: refusal });
    expect(await onTip(w)).toEqual({ merges: false, held: refusal });
  });

  it("says, after the tip's sentence, that the fetch of the base failed with git's reason, and that a base of the clone is not moved, and tests nothing (A6)", async () => {
    const w = await opened();
    const { started, onTip } = subject();
    baseMoved(w.made, w.remote, { "feature.txt": "Another greeting\n" });
    git(w.made.repo, "remote", "set-url", "origin", join(w.made.base, "gone.git"));
    const failed = await onTip(w);
    expect([failed.merges, failed.held.startsWith(`${TIP} Owlery merges nothing into the branch, since its fetch of ${BASE} failed: fatal: `)]).toEqual([false, true]);
    git(w.made.repo, "branch", "local-base", "main");
    expect(await onTip(w, "local-base")).toEqual({ merges: false, held: `${TIP} ${localBaseSays(BASE)}` });
    expect(started).toEqual([]);
  });
});

describe("the bring-up of a delegated work item's branch to its base", () => {
  it("fetches the base, names the base and each path in conflict where git cannot merge it into the branch alone, and merges nothing: the branch, its worktree and the pull request on GitHub stand as they did, and no merge is asked of GitHub (A4)", async () => {
    const stood = await opened();
    const { a, at } = stood;
    const before = status(a.worktree);
    const moved = baseMoved(stood.made, stood.remote, { "feature.txt": "Another greeting\n" });
    lacksOne(stood.gh, at);
    const c = await client(await stood.start({ gh: stood.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const held = await c.until(() => c.workItem(a.id)?.pullRequest?.held ?? undefined);
    expect(held).toBe(conflictSays(BASE, ["feature.txt"]));
    expect(git(stood.made.repo, "rev-parse", `refs/remotes/${STORED_BASE}`).trim()).toBe(moved);
    expect([head(a.worktree), status(a.worktree), existsSync(resolve(a.worktree, git(a.worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim()))]).toEqual([at, before, false]);
    expect(stood.gh.calls().filter(([group, call]) => group === "pr" && call === "merge")).toEqual([]);
  });

  it("merges a base git can merge into the branch in one commit of its own, runs no gate where the merge brought no path of the gate's input, pushes the merged head and rewrites the pull request's body for it with no act of a person, and asks GitHub for the merge at the merged head at the read after the push (A1, A2)", async () => {
    // Any run of the gate fails, so a gate this merge does not owe stops the chain before the push.
    const stood = await opened("false");
    const { a, at, gh } = stood;
    const moved = baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    // The stage's rewrite of the body waits, so the case reads the merged head before the stage reads the pull request back.
    gh.answer("edit", { held: true });
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const edit = await c.until(() => {
      const number = gh.calls().findIndex(([group, call]) => group === "pr" && call === "edit") + 1;
      return number > 0 && gh.waits(number) ? number : undefined;
    });
    const merged = head(a.worktree);
    expect(commitLines(a.worktree, merged)).toEqual(mergeLines(stood, moved));
    expect([pushedHead(stood), status(a.worktree)]).toEqual([merged, []]);
    expect(gh.calls()[edit - 1]?.slice(0, 3)).toEqual(["pr", "edit", PULL_REQUEST_URL]);
    gh.answer("view", viewAt(merged));
    gh.answer("compare", { out: JSON.stringify({ behind_by: 0 }) });
    gh.release("edit");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["pull-request finished"]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ head: merged, pushed: merged });
    c.send({ type: "readLists", requestId: 7 });
    const asked = await c.until(() => gh.calls().find(([group, call]) => group === "pr" && call === "merge"));
    expect(asked.slice(-2)).toEqual(["--match-head-commit", merged]);
  });

  it("runs the broad gate at the merged head where the merge brought a path of its input, commits its run, and pushes the head that holds it, with no round and no inspection (A2)", async () => {
    // The gate passes only on a tree that holds what the base brought, so its pass says it ran at the merged head.
    const stood = await opened(`test -f ${GATE_INPUT}input.txt`);
    const { a, at, gh } = stood;
    const moved = baseMoved(stood.made, stood.remote, { [`${GATE_INPUT}input.txt`]: "Input of the gate\n" });
    lacksOne(gh, at);
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const chain = await c.chain(a.id, "rested");
    const pushed = head(a.worktree);
    expect(chain.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["gate finished", "pull-request finished"]);
    expect(git(a.worktree, "log", "-1", "--format=%s", pushed).trim()).toBe("chore: record the broad gate's run");
    expect(commitLines(a.worktree, `${pushed}~1`)).toEqual(mergeLines(stood, moved));
    expect([pushedHead(stood), status(a.worktree)]).toEqual([pushed, []]);
  });

  it("takes back a merge a hook refuses, stops the chain with the merge's sentence, leaves the branch as it stood, and tries no merge again at the same head and commit of the base until a person starts the chain (A7)", async () => {
    const stood = await opened();
    const { a, at, gh } = stood;
    const hook = join(stood.made.repo, ".git", "hooks", "pre-merge-commit");
    standIn(hook, "exit 1");
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says.startsWith(chainStoppedSays(`Owlery's merge of \`${STORED_BASE}\` into the branch failed: `).replace(/\.$/u, ""))).toBe(true);
    expect([head(a.worktree), status(a.worktree), existsSync(resolve(a.worktree, git(a.worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim())), pushedHead(stood)]).toEqual([at, [], false, null]);
    // With the hook gone, a merge tried again would go through: the read at the same head and commit merges nothing, and carries the tip's sentence. GitHub's word on the merge, which no merge reads, tells that read from the ones before the hook went, and a read that started a chain would store nothing.
    rmSync(hook);
    gh.answer("view", viewAt(at, { mergeable: "MERGEABLE", mergeStateStatus: "BEHIND" }));
    c.send({ type: "readLists", requestId: 7 });
    const after = await c.until(() => {
      const read = c.workItem(a.id)?.pullRequest;
      return read?.mergeState === undefined ? undefined : read;
    });
    expect([after.mergeState, after.held]).toEqual([{ mergeable: "MERGEABLE", status: "BEHIND" }, TIP]);
    expect([head(a.worktree), c.workItem(a.id)?.chain?.says]).toEqual([at, stopped.says]);
    // A person's start of the chain lets the next read try the merge again.
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    c.send({ type: "readLists", requestId: 8 });
    await c.until(() => (head(a.worktree) !== at && pushedHead(stood) === head(a.worktree) ? true : undefined));
  });

  it("merges nothing while a pane of the work item runs a stage, and says so on the pull request (A10)", async () => {
    const stood = await opened();
    const { a, at, gh } = stood;
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    // The watch's first read waits until the pane's broad gate holds its place in the machine's turns.
    gh.answer("view", { ...viewAt(at), held: true });
    const started = await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 });
    const gate = await started.d.turnGiver().ask({ folder: a.worktree, name: "a pane's broad gate", place: "gate", alone: false }).turn;
    cleanups.push(() => gate?.end());
    gh.answer("view", viewAt(at));
    gh.release("view");
    const c = await client(started, cleanups);
    await c.message("ready");
    expect(await c.until(() => c.workItem(a.id)?.pullRequest?.held ?? undefined)).toBe(`A pane of work item ${String(a.id)} runs a stage, so Owlery merges nothing into its branch until the stage ends.`);
    expect([head(a.worktree), c.workItem(a.id)?.chain ?? null, pushedHead(stood)]).toEqual([at, null, null]);
  });

  it("merges no base into the branch of a work item whose merge the person keeps, whatever the base gained (A15)", async () => {
    const stood = await opened(undefined, (repository) => {
      repository.personMerges = ["release/*"];
    });
    const { a, at, gh } = stood;
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    expect(await c.until(() => c.workItem(a.id)?.pullRequest?.held ?? undefined)).toBe(`Owlery never merges into ${BASE}, which matches release/* of the branches you merge.`);
    expect([head(a.worktree), c.workItem(a.id)?.chain ?? null, pushedHead(stood)]).toEqual([at, null, null]);
  });

  it("pushes, at the next daemon's start, the merge of the base that a daemon which ended before its push left on the branch, from the records alone (A9)", async () => {
    const stood = await opened();
    const { a, at, gh } = stood;
    const moved = baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    git(stood.made.repo, "fetch", "--quiet", "origin");
    await mergeBase(a.worktree, a.branch, { name: STORED_BASE, commit: moved }, [`${ROUTING_TRAILER}: ${basename(dirname(routingOf(a.worktree)))}`]);
    const merged = head(a.worktree);
    expect(commitLines(a.worktree, merged)).toEqual(mergeLines(stood, moved));
    // The store holds the chain running, as a daemon that ended during its run leaves it.
    const store = JSON.parse(readFileSync(stood.file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, chain: { state: "running", says: "Owlery is reading the records.", stages: [], since: NOW } }));
    writeFileSync(stood.file, JSON.stringify(store), { mode: 0o600 });
    lacksOne(gh, at);
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["pull-request finished"]);
    expect([head(a.worktree), pushedHead(stood)]).toEqual([merged, merged]);
  });
});
