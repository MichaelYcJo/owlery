// layer: daemon
// What Owlery sends to GitHub outside the chain while the branch's head may
// hold a record as an agent committed it (#2037): a person's press that opens
// the pull request (`src/daemon/daemon-open-pull-request.ts`), at a cleared
// head and on a hotfix branch, and the watch's rewrite of the body
// (`src/daemon/daemon-pull-request.ts`). The head holds a cleared inspection,
// which each case takes for one the stage's session committed: either Owlery
// put nothing back, as after a worktree that stood on another branch, or the
// commit that gives the record back still waits. Each case starts a daemon on
// a run folder and a store as an earlier daemon left them, on a world of real
// git with a bare remote and a stand-in for `gh`, so nothing reaches GitHub
// and no agent starts. The same wait before a merge is
// `cut-files-merge.test.ts`'s and `cut-stage-files.test.ts`'s.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { type KeptCommit, writeKept } from "../src/daemon/stage-commit-kept";
import { RECORDS_LEFT_WAITS } from "../src/daemon/session-left";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { PULL_REQUEST_URL, client, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, commitAll, head, status, write } from "./chain-work-item";
import { git, writeStore } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const clearedWork = world(() => stageWorld("cleared"));
const INSPECTION = `${DIRECTORY}/inspection.md`;
const RECORDED = "Owlery recorded what a stage whose commit still waits decided, asked or left to you, in a commit on its branch, so it did not";
const READ = "Read it among the work item's decisions, questions and steps.";

/** What the earlier daemon left of the newest stage: `nothing put back` of its records, a commit that `waits` with the inspection to take off the head, or that commit once the head no longer `owes` it. */
type Left = "nothing put back" | "waits" | "owes nothing";

/** A daemon with a client on the cleared work item, whose chain stopped at a fix pass that left what `left` names, with the pull request given in the store. `prefix` makes its branch a hotfix branch, and `answers` changes what the stand-in answers before the daemon starts. */
async function after(left: Left, { prefix, pullRequest = null, answers, ...options }: { prefix?: string; answers?: (gh: Awaited<ReturnType<typeof standing>>["gh"]) => void; pullRequest?: ((at: string) => Record<string, unknown>) | null } & Partial<DaemonOptions> = {}) {
  const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork });
  await stood.d.close();
  const { worktree, branch } = stood.workItems[0]! as { worktree: string; branch: string };
  if (prefix !== undefined) {
    const config = JSON.parse(readFileSync(join(stood.made.repo, "agentory", "config.json"), "utf8")) as Record<string, unknown>;
    write(stood.made.repo, "agentory/config.json", `${JSON.stringify({ ...config, "Hotfix prefix": prefix }, null, 2)}\n`);
    commitAll(stood.made.repo, "chore: name the hotfix prefix");
  }
  const at = head(worktree);
  const file = join(stood.runDir, "repositories.json");
  if (!existsSync(file)) writeStore(stood.runDir, stood.made.repo, stood.workItems);
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const stage = { kind: "fix-pass", round: 1, state: "failed", failure: "the worktree was not on the branch", startedAt: 5, endedAt: 6, headlessId: null, refusals: 0, gate: null, ...(left === "nothing put back" ? { recordsLeft: true } : {}) };
  Object.assign(store.repositories[0]!.workItems[0]!, { chain: { state: "stopped", says: "The fix pass of round 1 failed.", since: 1, stages: [stage] }, pullRequest: pullRequest === null ? null : { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: "", checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, ...pullRequest(at) } });
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  if (left !== "nothing put back") {
    const [mode = "", , blob = ""] = git(worktree, "ls-tree", "HEAD", "--", INSPECTION).trim().split(/\s/u);
    // Where the head owes nothing, the session had committed another text than the one that stands.
    const session = { mode, blob: left === "waits" ? blob : blob.replace(/^./u, (digit) => (digit === "0" ? "1" : "0")) };
    const kept = { stage: { kind: "fix-pass", round: 1, startedAt: 5, refusals: 0 }, directory: DIRECTORY, head: at, texts: [], paths: [`${DIRECTORY}/decisions.md`], cell: null, blocks: [], reversals: [], subject: FAILED_STAGE_SUBJECT, trailers: ["A: b"], refused: null, then: { asks: null, stops: null }, back: [{ path: INSPECTION, entry: null, left: session }] };
    writeKept(stood.runDir, 1, kept as unknown as KeptCommit);
    // The put-back took the session's file out of the worktree before the commit could follow.
    if (left === "waits") rmSync(join(worktree, INSPECTION));
  }
  stood.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [] }) });
  answers?.(stood.gh);
  const c = await client(await stood.start(options), cleanups);
  await c.message("ready");
  const press = (requestId: number) => c.asked({ type: "openPullRequest", requestId, workItemId: 1 });
  /** What reached GitHub and the branch since: the calls of `gh` that change a pull request, the branches of the remote, and the subjects of the commits. */
  const sent = () => ({ calls: stood.gh.calls().filter(([group, call]) => group === "pr" && (call === "create" || call === "edit")).map(([, call]) => call), remote: git(stood.remote, "for-each-ref", "--format=%(objectname)", "refs/heads").split("\n").filter((line) => line !== ""), commits: git(worktree, "log", "--format=%s", `${at}..HEAD`).split("\n").filter((line) => line !== "") });
  return { ...stood, c, press, sent, at, worktree, branch };
}

describe("a press that opens the pull request after a stage whose records the head may still hold (#2037)", () => {
  it.each([["at a head that reads cleared", undefined], ["on a hotfix branch", "owlery/"]])("is refused %s while Owlery put nothing back, and sends nothing", async (_where, prefix) => {
    const { press, sent } = await after("nothing put back", { prefix });
    for (const requestId of [1, 2]) expect(await press(requestId)).toEqual({ type: "error", requestId, message: `Owlery does not open the pull request: ${RECORDS_LEFT_WAITS}.` });
    expect(sent()).toEqual({ calls: [], remote: [], commits: [] });
  });

  it("gives the head its record back first where that commit waits, sends nothing at that press, and refuses the next one, since the head then holds no inspection", async () => {
    const { press, sent, worktree } = await after("waits");
    expect(await press(1)).toEqual({ type: "error", requestId: 1, message: `${RECORDED} open the pull request. ${READ} Then press again, where the work item still offers it.` });
    expect([sent(), git(worktree, "ls-tree", "HEAD", "--", INSPECTION), status(worktree)]).toEqual([{ calls: [], remote: [], commits: [FAILED_STAGE_SUBJECT] }, "", []]);
    expect(await press(2)).toMatchObject({ type: "error", message: "The head commit holds no inspection, so the pull request does not open." });
    expect(sent()).toEqual({ calls: [], remote: [], commits: [FAILED_STAGE_SUBJECT] });
  });

  it("opens the pull request of a hotfix branch at the press after that commit, at the head that holds it, though the kept commit still stands", async () => {
    const { press, sent, worktree } = await after("waits", { prefix: "owlery/" });
    expect(await press(1)).toMatchObject({ type: "error", message: expect.stringContaining(`${RECORDED} open the pull request.`) as unknown });
    expect(await press(2)).toMatchObject({ type: "pullRequestOpened", under: "hotfix" });
    expect(sent()).toEqual({ calls: ["create"], remote: [head(worktree)], commits: [FAILED_STAGE_SUBJECT] });
  });

  it("opens the pull request at the first press where the head no longer holds what the session committed", async () => {
    const { press, sent, at } = await after("owes nothing");
    expect(await press(1)).toMatchObject({ type: "pullRequestOpened", under: "cleared" });
    expect(sent()).toEqual({ calls: ["create"], remote: [at], commits: [] });
  });

  it("sends nothing while that commit cannot stand, with the worktree on no branch and then with a hook that refuses it at each press, and says what holds it", async () => {
    const { press, sent, worktree, branch } = await after("waits");
    git(worktree, "checkout", "--quiet", "--detach");
    expect(await press(1)).toEqual({ type: "error", requestId: 1, message: `Owlery does not open the pull request, since it first records what a stage whose commit still waits decided, asked or left to you, and could not now: the worktree is not on the branch ${branch}.` });
    git(worktree, "checkout", "--quiet", branch);
    standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "commit-msg"), 'echo "the hook refuses" >&2; exit 1');
    for (const requestId of [2, 3]) expect(await press(requestId)).toMatchObject({ type: "error", message: expect.stringMatching(/git did not commit it: .*the hook refuses, so it did not open the pull request\./u) as unknown });
    expect(sent()).toEqual({ calls: [], remote: [], commits: [] });
  });
});

describe("the watch's rewrite of the body after such a stage (#2037)", () => {
  /** The pull request as the lists carry it, once a read of the watch stored why it did not rewrite the body, and once another read ended. */
  async function watched(left: Left, options: Parameters<typeof after>[1] = {}) {
    const on = await after(left, { prPollMs: 60_000, prRestPollMs: 60_000, pullRequest: () => ({}), ...options });
    on.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: on.at, body: "" }]) });
    const says = await on.c.until(() => on.c.messages.flatMap((message) => (message.type === "inbox" || message.type === "ready" ? message.workItems.flatMap(({ pullRequest }) => (pullRequest?.rewriteFailure === undefined || pullRequest.readAt === 1 ? [] : [pullRequest])) : []))[0]);
    await on.c.asked({ type: "readLists", requestId: 9 });
    return { ...on, says };
  }

  it("sends no body at a head it put nothing back at, and says so as a wait the person ends", async () => {
    const { says, sent } = await watched("nothing put back");
    expect(says).toMatchObject({ rewriteFailure: `Owlery does not rewrite the pull request's body: ${RECORDS_LEFT_WAITS}.`, heldForPerson: true });
    expect(sent()).toEqual({ calls: [], remote: [], commits: [] });
  });

  it("gives the head its record back first where that commit waits, and sends no body then or at the next read", async () => {
    const { says, sent } = await watched("waits");
    expect(says).toMatchObject({ rewriteFailure: `${RECORDED} rewrite the pull request's body. ${READ}`, heldForPerson: true });
    expect(sent()).toEqual({ calls: [], remote: [], commits: [FAILED_STAGE_SUBJECT] });
  });

  it("says why a later try failed, and not the wait that ended, where the head no longer holds what the session committed", async () => {
    const waited = "Owlery does not rewrite the pull request's body: it waited.";
    const stood = await after("owes nothing", { prPollMs: 60_000, prRestPollMs: 60_000, answers: (gh) => gh.answer("list", { exit: 1, err: "HTTP 502" }), pullRequest: () => ({ personHold: "body", held: "The body waits.", heldForPerson: true, rewriteFailure: waited }) });
    const says = await stood.c.until(() => { const now = stood.c.workItem(1)?.pullRequest?.rewriteFailure; return now === undefined || now === waited ? undefined : now; });
    expect(says).toMatch(/^Owlery did not rewrite the pull request's body for its head on GitHub, .*HTTP 502\.$/u);
  });
});
