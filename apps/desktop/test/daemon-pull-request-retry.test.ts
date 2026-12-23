// layer: daemon
// The press of "Retry pull request" through the daemon's socket (#1374, H1):
// a client's `startPullRequestStage` starts the work item's chain on the
// person's word for the pull request stage alone, where the work item offers
// it (`shared/pull-request-retry.ts`), and is refused with a sentence, with
// nothing started, where it offers nothing or the chain cannot start. Every
// session runs on the fake adapter, on a temporary repository, and `gh` and
// the remote are the stand-ins of `chain-run.ts`, so no case starts an agent
// or reaches GitHub.
import { readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { PULL_REQUEST_NOT_OWED_SAYS, pullRequestCarriesSays } from "../src/daemon/chain/says";
import { pullRequestRetry } from "../src/shared/pull-request-retry";
import type { Chain } from "../src/shared/protocol-chain";
import { clean, noted, roles } from "./chain-roles";
import { PULL_REQUEST_URL, client, heldGit, standing, stageWorld } from "./chain-run";
import { type Cleanups, commitAll, head, write } from "./chain-work-item";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its chain cleared it, so a chain started on it runs the pull request stage alone. */
const clearedWork = world(() => stageWorld("cleared"));

/** What `gh pr edit` answers where GitHub refuses the body's edit. */
const EDIT_REFUSED = { err: "GraphQL: Resource not accessible by integration (updatePullRequest)\n", exit: 1 };
/** What `gh pr create` answers where GitHub refuses the pull request. */
const CREATE_REFUSED = { err: "pull request create failed: GraphQL: Head sha can't be blank\n", exit: 1 };

describe("the press of \"Retry pull request\"", () => {
  type Stood = Awaited<ReturnType<typeof standing>>;
  type Client = Stood["c"];
  const stagesOf = (chain: Chain): [string, string][] => chain.stages.map(({ kind, state }) => [kind, state]);
  /** The press of the work item, as a client sends it. */
  const press = (c: Client, requestId: number, workItemId: number) => c.asked({ type: "startPullRequestStage", requestId, workItemId });
  /** The kinds of the calls of `gh` after the first `from`, each by its subcommand. */
  const callsAfter = (stood: Pick<Stood, "gh">, from: number): string[] => stood.gh.calls().slice(from).map((call) => call[1] ?? "");
  /** The branches a bare remote holds, each as `<name> <commit>`. */
  const branchesOf = (remote: string): string[] => git(remote, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").split("\n").filter((line) => line !== "");

  /** A daemon on the cleared world whose chain the daemon started stopped at its pull request stage, refused as `refuse` arranges, with the chain that stopped and the commit the inspection cleared. */
  async function stoppedAtStage(stood: Stood & { c: Client }, refuse: () => void): Promise<{ stopped: Chain; cleared: string }> {
    const a = stood.workItems[0]!;
    const cleared = await stood.c.until(() => (stood.c.workItem(a.id)?.inspection?.state === "cleared" ? stood.c.workItem(a.id)?.inspection?.commit : undefined));
    refuse();
    expect(await stood.c.startChain(a.id)).toBe("done");
    const stopped = await stood.c.chain(a.id, "stopped");
    expect(stopped.says).toMatch(/^The pull request stage failed: /u);
    expect(stagesOf(stopped).at(-1)).toEqual(["pull-request", "failed"]);
    expect(pullRequestRetry(stood.c.workItem(a.id)!)).toEqual({ commit: cleared });
    return { stopped, cleared };
  }

  /**
   * A daemon on the cleared world whose stored work item carries pull request
   * #1, open, pushed at the commit before the head, as after a stage at an
   * earlier cleared head, read by a second daemon. The stand-in lists that
   * pull request open and views it at that commit, so the watch has no body
   * to rewrite, and refuses `gh pr edit` until the case answers it again.
   */
  async function withOpenPullRequest() {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: adapter, prPollMs: 60_000, prRestPollMs: 60_000 });
    const a = stood.workItems[0]!;
    // A change of a work item has the store write its file, which the case then gives the pull request.
    expect((await stood.c.asked({ type: "setWorkItem", requestId: 90, id: a.id, pinned: true })).type).toBe("done");
    await stood.d.close();
    const file = join(stood.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number }[] }[] };
    const earlier = git(a.worktree, "rev-parse", "HEAD~1").trim();
    Object.assign(stored.repositories[0]?.workItems.find(({ id }) => id === a.id) ?? {}, { pullRequest: { number: 1, url: PULL_REQUEST_URL, state: "open", head: earlier, pushed: earlier, checks: "none", list: [], listCount: 0, readAt: 1, failure: null } });
    writeFileSync(file, JSON.stringify(stored));
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: earlier, body: "" }]) });
    const viewed = (at: string) => stood.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [] }) });
    viewed(earlier);
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    const at = { ...stood, c, a, started, earlier, viewed };
    return { ...at, ...(await stoppedAtStage(at, () => stood.gh.answer("edit", EDIT_REFUSED))) };
  }

  it("runs the pull request stage alone on a press after GitHub refused the body's edit once: the daemon answers `done` before the lists that carry the chain running, the turn reads the stored pull request, the stage pushes, lists, edits and reads, the chain rests at the end of its route with the stage's sentence and the stored pull request is pushed at the head, with no role session; a second press, an unknown work item and an uncommitted change are refused with nothing started (S1, S4)", async () => {
    const stood = await withOpenPullRequest();
    const { c, a, started, remote, cleared } = stood;
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, pushed: stood.earlier });
    expect(await press(c, 1, 99)).toEqual({ type: "error", requestId: 1, message: "no work item 99" });
    // A change no commit holds: the start's own sentence, and the chain stays as it was.
    write(a.worktree, "notes.txt", "A note\n");
    expect(await press(c, 2, a.id)).toEqual({ type: "error", requestId: 2, message: "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first." });
    expect(c.workItem(a.id)?.chain).toEqual(stood.stopped);
    rmSync(join(a.worktree, "notes.txt"));

    // GitHub takes the edit now. Two presses at once: the first starts the chain, and the second finds it running.
    stood.gh.answer("edit", {});
    const before = stood.gh.calls().length;
    c.messages.length = 0;
    c.send({ type: "startPullRequestStage", requestId: 3, workItemId: a.id });
    c.send({ type: "startPullRequestStage", requestId: 4, workItemId: a.id });
    expect(await c.message("done", (m) => m.requestId === 3)).toEqual({ type: "done", requestId: 3 });
    expect(await c.message("error", (m) => m.requestId === 4)).toEqual({ type: "error", requestId: 4, message: "The work item's chain is running already." });
    // The answer comes before the lists that carry the chain as running.
    const answered = c.messages.findIndex((m) => m.type === "done");
    expect(c.messages.slice(answered).some((m) => m.type === "inbox" && m.workItems.find(({ id }) => id === a.id)?.chain?.state === "running")).toBe(true);

    const chain = await c.chain(a.id, "rested");
    expect(callsAfter(stood, before).slice(0, 4)).toEqual(["view", "list", "edit", "view"]);
    expect([chain.says, chain.atEnd]).toEqual([pullRequestCarriesSays(1, cleared), true]);
    expect(stagesOf(chain).slice(-2)).toEqual([["pull-request", "failed"], ["pull-request", "finished"]]);
    expect(chain.stages.slice(0, -1)).toEqual(stood.stopped.stages);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", pushed: head(a.worktree) });
    expect(branchesOf(remote)).toEqual([`${a.branch} ${head(a.worktree)}`]);
    expect(started).toEqual([]);
    // The chain rests, so the work item no longer offers the stage again.
    expect(pullRequestRetry(c.workItem(a.id)!)).toEqual({ refused: "The work item's chain did not stop where its pull request stage failed, so there is no pull request stage to run again." });
  });

  it("runs no stage and calls gh for reads of the pull request alone where the watch rewrote the body before the press, and rests at the end of its route with the sentence of the open pull request (S6)", async () => {
    const stood = await withOpenPullRequest();
    const { c, a, started } = stood;
    // GitHub took the push and refused the edit alone: its head is the worktree's, so the watch's next read rewrites the body and stores the head as pushed.
    stood.gh.answer("edit", {});
    stood.viewed(head(a.worktree));
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (c.workItem(a.id)?.pullRequest?.pushed === head(a.worktree) ? true : undefined));
    expect(pullRequestRetry(c.workItem(a.id)!)).toEqual({ commit: stood.cleared });
    const before = stood.gh.calls().length;
    expect(await press(c, 2, a.id)).toEqual({ type: "done", requestId: 2 });
    const chain = await c.chain(a.id, "rested");
    expect([chain.says, chain.atEnd, chain.stages]).toEqual(["Pull request #1 is open.", true, stood.stopped.stages]);
    expect(callsAfter(stood, before).filter((call) => call !== "view")).toEqual([]);
    expect(started).toEqual([]);
  });

  it("pushes and opens the pull request on a press after the push failed, stops again with the stage's failure and offers the stage again where GitHub refuses the create, and opens it on the next press once GitHub takes it (S2, S7)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: adapter });
    const { c, remote } = stood;
    const a = stood.workItems[0]!;
    // The remote is out of reach for the first stage: its push fails before any gh.
    renameSync(remote, `${remote}-away`);
    const { cleared } = await stoppedAtStage(stood, () => undefined);
    expect([c.workItem(a.id)?.pullRequest ?? null, stood.gh.calls()]).toEqual([null, []]);
    renameSync(`${remote}-away`, remote);

    // GitHub refuses the create: the chain stops again with what gh said, and nothing is stored.
    stood.gh.answer("create", CREATE_REFUSED);
    expect(await press(c, 1, a.id)).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (c.workItem(a.id)?.chain?.state === "stopped" && c.workItem(a.id)?.chain?.stages.length === 2 ? true : undefined));
    const again = c.workItem(a.id)!.chain!;
    expect(again.says).toBe("The pull request stage failed: gh pr create exited with code 1: pull request create failed: GraphQL: Head sha can't be blank.");
    expect(stagesOf(again)).toEqual([["pull-request", "failed"], ["pull-request", "failed"]]);
    expect(c.workItem(a.id)?.pullRequest ?? null).toBeNull();
    expect(pullRequestRetry(c.workItem(a.id)!)).toEqual({ commit: cleared });

    stood.gh.answer("create", {});
    expect(await press(c, 2, a.id)).toEqual({ type: "done", requestId: 2 });
    const chain = await c.chain(a.id, "rested");
    expect([chain.says, chain.atEnd]).toEqual(["Pull request #1 is open.", true]);
    expect(stagesOf(chain)).toEqual([["pull-request", "failed"], ["pull-request", "failed"], ["pull-request", "finished"]]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", pushed: head(a.worktree) });
    expect(branchesOf(remote)).toEqual([`${a.branch} ${head(a.worktree)}`]);
    expect(started).toEqual([]);
  });

  it("starts no stage, no role session and no gh where a commit after the press lapsed the inspection before the run's first read, and rests with the sentence that the records owe another step, not at the end of its route (S5)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: adapter });
    const { c } = stood;
    const a = stood.workItems[0]!;
    const { stopped } = await stoppedAtStage(stood, () => stood.gh.answer("create", CREATE_REFUSED));
    stood.gh.answer("create", {});
    const before = stood.gh.calls().length;
    // The start is held at the count of its branch's commits, which only the start's check reads, after the offer was judged at the press's turn: a hand commit lands there.
    const held = heldGit(cleanups, stood.made.base, '[ "$1" = rev-list ] && [ "$2" = --count ] && case "$3" in *..refs/heads/*) true ;; *) false ;; esac');
    c.send({ type: "startPullRequestStage", requestId: 1, workItemId: a.id });
    await c.until(() => (held.waiting() ? true : undefined));
    write(a.worktree, "feature.txt", "A greeting, changed\nAnd a second line\n");
    commitAll(a.worktree, "feat: change the greeting");
    held.release();
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    const chain = await c.chain(a.id, "rested");
    expect([chain.says, chain.atEnd ?? false, chain.stages]).toEqual([PULL_REQUEST_NOT_OWED_SAYS, false, stopped.stages]);
    expect(callsAfter(stood, before)).toEqual([]);
    expect(started).toEqual([]);
    expect(await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" ? true : undefined))).toBe(true);
  });
});
