// layer: pty
// The press of "Merge" in a work item's view
// (`src/daemon/daemon-merge-pull-request.ts`): the person's own merge of the
// work item's open pull request, asked of a `Daemon` over its socket. Every
// daemon runs on the fake adapter, on a world of real git whose work item's
// chain was cleared, with a stand-in for `gh` the case gives, so no case
// reaches GitHub and no case starts an agent.
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { DRAFT_SAYS } from "../src/shared/merge-offer";
import type { ServerMessage } from "../src/shared/protocol";
import type { PullRequest } from "../src/shared/protocol-github";
import { PULL_REQUEST_URL, client, standing, stageWorld } from "./chain-run";
import { type Cleanups, NOW, commitAll, head, write } from "./chain-work-item";
import { git, writeStore } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its chain was cleared, built once for the file. */
const clearedWork = world(() => stageWorld("cleared"));

/** What `gh pr view` answers for the pull request at the head given, open into `main` and no draft, with the fields given. */
const viewed = (at: string, more: Record<string, unknown> = {}) => ({ out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [], ...more }) });

/** A branch the base's `config.json`, which names no `Hotfix prefix`, makes a hotfix branch under the default prefix `hotfix/`. */
const HOTFIX = "hotfix/login";

/** The repository's lists of pull requests merged and opened under the hotfix exception, as the store holds them. */
const hotfixKept = (file: string): { hotfixMerges?: unknown; hotfixPullRequests?: unknown } => {
  const { hotfixMerges, hotfixPullRequests } = (JSON.parse(readFileSync(file, "utf8")) as { repositories: { hotfixMerges?: unknown; hotfixPullRequests?: unknown }[] }).repositories[0]!;
  return { ...(hotfixMerges === undefined ? {} : { hotfixMerges }), ...(hotfixPullRequests === undefined ? {} : { hotfixPullRequests }) };
};

/** The calls of `gh pr merge` the stand-in noted. */
const merges = (calls: string[][]): string[][] => calls.filter(([group, call]) => group === "pr" && call === "merge");

/**
 * The cleared work item, stored by a daemon with an open pull request at
 * its branch's head into `main`, the repository's default branch, with the
 * fields `stored` gives and the work item's fields `item` gives, after
 * `before` changed its worktree, and a client connected to that daemon once the
 * watch's read at the client's hello has called `gh`. The watch reads again
 * after a minute alone.
 */
async function pressing(stored: (at: string) => Partial<PullRequest> = () => ({}), more: Partial<DaemonOptions> = {}, item: Record<string, unknown> = {}, before: (worktree: string) => void = () => undefined) {
  // The watch reads no pull request of an archived work item, nor reaches a gh where none stands.
  const watched = item.archivedAt === undefined && !("gh" in more);
  const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork });
  await stood.d.close();
  const a = stood.workItems[0]!;
  const at = head(a.worktree);
  const file = join(stood.runDir, "repositories.json");
  // A daemon that changed nothing wrote no store of its own, and reads the work items `standing` listed.
  if (!existsSync(file)) writeStore(stood.runDir, stood.made.repo, stood.workItems);
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, ...stored(at) };
  const [repository] = store.repositories;
  repository!.workItems[0] = { ...repository!.workItems[0], pullRequest, ...item };
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  before(a.worktree);
  const started = await stood.start({ prPollMs: 60_000, prRestPollMs: 60_000, ...more });
  const c = await client(started, cleanups);
  await c.message("ready");
  const { gh } = stood;
  if (watched) await c.until(() => (gh.calls().length > 0 ? true : undefined));
  /** Sends a press of "Merge", and gives the daemon's answer. */
  const press = (requestId: number, workItemId = a.id) => c.asked({ type: "mergePullRequest", requestId, workItemId });
  return { ...stood, ...started, a, at, c, gh, press, file };
}

describe("the press of Merge", () => {
  it("merges at a cleared head into the default branch: it reads the branch's head, the inspection there and the pull request again, merges through gh with the default method and --match-head-commit at that head, stores the merged pull request before the lists that carry it, and the line says Merged (scenario 2)", async () => {
    const p = await pressing();
    p.gh.answer("view", viewed(p.at));
    p.gh.answer("repo", { out: JSON.stringify({ defaultBranchRef: { name: "main" }, viewerDefaultMergeMethod: "MERGE" }) });
    p.gh.answer("merge", { held: true });
    const from = p.gh.calls().length;
    const answer = p.press(1);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    // GitHub merged it, and the read after the merge says so.
    p.gh.answer("view", viewed(p.at, { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }));
    p.gh.release("merge");
    expect(await answer).toEqual({ type: "pullRequestMerged", requestId: 1, workItemId: p.a.id, number: 1, url: PULL_REQUEST_URL, under: "cleared" });
    const calls = p.gh.calls().slice(from);
    expect(calls.map((call) => call.slice(0, 2).join(" "))).toEqual(["pr view", "repo view", "pr merge", "pr view"]);
    expect(merges(calls)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--merge", "--match-head-commit", p.at]]);
    const answered = p.c.messages.findIndex((m) => m.type === "pullRequestMerged");
    const listed = p.c.messages.findIndex((m) => m.type === "inbox" && m.workItems.some((item) => item.id === p.a.id && item.pullRequest?.state === "merged"));
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(answered).toBeGreaterThanOrEqual(0);
    expect(listed === -1 || listed > answered).toBe(true);
    expect(p.c.workItem(p.a.id)?.state).toMatchObject({ is: "finished", why: "merged" });
    expect(p.c.workItem(p.a.id)?.pullRequest).toMatchObject({ state: "merged", head: p.at, base: "main" });
    // A merge under the cleared inspection is no hotfix merge.
    expect(hotfixKept(p.file).hotfixMerges).toBeUndefined();
  });

  it("merges on a hotfix branch whose head holds no cleared inspection, under a base whose config.json names no prefix, at the head with --match-head-commit, answers hotfix, and keeps the merge with the repository before it answers, which the lists count apart from the pull requests opened that way; a merge GitHub refused keeps none (scenario 6, acceptance rows 6 and 14, H5)", async () => {
    const p = await pressing(() => ({}), {}, { branch: HOTFIX }, (worktree) => git(worktree, "branch", "-m", HOTFIX));
    expect(await p.c.until(() => p.c.workItem(p.a.id)?.hotfix ?? undefined)).toEqual({ prefix: "hotfix/" });
    expect(p.c.workItem(p.a.id)?.inspection?.state).not.toBe("cleared");
    p.gh.answer("view", viewed(p.at));
    p.gh.answer("repo", { out: JSON.stringify({ defaultBranchRef: { name: "main" }, viewerDefaultMergeMethod: "SQUASH" }) });
    p.gh.answer("merge", { err: "GraphQL: Required status check \"inspection\" is expected. (mergePullRequest)", exit: 1 });
    expect(await p.press(1)).toMatchObject({ type: "error", requestId: 1 });
    expect(hotfixKept(p.file).hotfixMerges).toBeUndefined();
    p.gh.answer("merge", { held: true });
    const answer = p.press(2);
    await p.c.until(() => (merges(p.gh.calls()).length === 2 ? true : undefined));
    p.gh.answer("view", viewed(p.at, { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }));
    p.gh.release("merge");
    expect(await answer).toEqual({ type: "pullRequestMerged", requestId: 2, workItemId: p.a.id, number: 1, url: PULL_REQUEST_URL, under: "hotfix" });
    // The entry is written before the answer is sent.
    expect(hotfixKept(p.file)).toEqual({ hotfixMerges: [{ workItemId: p.a.id, branch: HOTFIX, number: 1, url: PULL_REQUEST_URL, at: NOW }] });
    expect(merges(p.gh.calls()).at(-1)).toEqual(["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", p.at]);
    const lists = await p.c.until(() => {
      const newest = p.c.messages.filter((m) => m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined;
      return newest?.repositories[0]?.hotfixMerges === 1 ? newest : undefined;
    });
    expect(lists.repositories[0]?.hotfixPullRequests ?? 0).toBe(0);
    expect(lists.workItems.find((item) => item.id === p.a.id)?.pullRequest?.state).toBe("merged");
  });

  it("stores the pull request merged where the read after the merge fails", async () => {
    const p = await pressing();
    p.gh.answer("merge", { held: true });
    const answer = p.press(1);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    p.gh.answer("view", { err: "HTTP 502", exit: 1 });
    p.gh.release("merge");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, under: "cleared" });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
  });

  it("refuses with the lapse's sentence, and calls no gh, where a commit that changes more than the closing records landed on the branch after the view drew Merge (scenarios 3 and 4)", async () => {
    const p = await pressing();
    write(p.a.worktree, "later.txt", "A change after the inspection\n");
    const later = commitAll(p.a.worktree, "feat: change after the inspection");
    const from = p.gh.calls().length;
    const refused = (await p.press(1)) as Extract<ServerMessage, { type: "error" }>;
    expect(refused.type).toBe("error");
    expect(refused.message.startsWith(`The inspection lapsed at the commit \`${later.slice(0, 7)}\`, so the pull request does not merge. \`later.txt\` changed after the cleared commit`)).toBe(true);
    expect(p.gh.calls().slice(from)).toEqual([]);
  });

  it("refuses, and merges nothing, where the pull request's head on GitHub is not the branch's head, naming both", async () => {
    const p = await pressing();
    p.gh.answer("view", viewed("e".repeat(40)));
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: `The head of pull request #1 on GitHub is eeeeeee, and the branch's head is ${p.at.slice(0, 7)}, so Owlery does not merge it. Push the branch, or bring GitHub's head into it.` });
    expect(merges(p.gh.calls())).toEqual([]);
  });

  it("refuses with what gh printed where GitHub refuses the merge, as for a commit pushed after the read, stores nothing as merged, and keeps the conflict the watch read beside the button (scenarios 4, 5 and 13)", async () => {
    const p = await pressing();
    // The watch's read finds GitHub reporting a conflict, which the lists carry.
    p.gh.answer("view", viewed(p.at, { mergeable: "CONFLICTING", mergeStateStatus: "DIRTY" }));
    await p.c.asked({ type: "readLists", requestId: 7 });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.mergeState?.mergeable === "CONFLICTING" ? true : undefined));
    expect(p.c.workItem(p.a.id)?.pullRequest?.mergeState).toEqual({ mergeable: "CONFLICTING", status: "DIRTY" });
    p.gh.answer("merge", { err: "GraphQL: Pull Request is not mergeable (mergePullRequest)", exit: 1 });
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: "GitHub did not merge pull request #1: gh pr merge exited with code 1: GraphQL: Pull Request is not mergeable (mergePullRequest)." });
    expect(merges(p.gh.calls())).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", p.at]]);
    expect(p.c.workItem(p.a.id)?.pullRequest?.state).toBe("open");
    // A head pushed after the read is refused by GitHub, which names the head it was asked at.
    p.gh.answer("merge", { err: "GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)", exit: 1 });
    expect(await p.press(2)).toEqual({ type: "error", requestId: 2, message: "GitHub did not merge pull request #1: gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)." });
  });

  it("refuses a pull request GitHub reads as a draft, closed or merged, storing what it read, and calls no gh pr merge (scenarios 3 and 8)", async () => {
    // Each answer is stored, and a stored pull request that reads it is refused again before any call.
    for (const [more, says, stored] of [[{ isDraft: true }, DRAFT_SAYS, { draft: true }], [{ state: "CLOSED" }, "Pull request #1 is closed, so it does not merge.", { state: "closed" }], [{ state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }, "Pull request #1 merged already.", { state: "merged" }]] as const) {
      const p = await pressing();
      p.gh.answer("view", viewed(p.at, more));
      expect(await p.press(1), says).toEqual({ type: "error", requestId: 1, message: says });
      await p.c.until(() => (Object.entries(stored).every(([key, value]) => (p.c.workItem(p.a.id)?.pullRequest as Record<string, unknown> | null | undefined)?.[key] === value) ? true : undefined));
      const from = p.gh.calls().length;
      expect(await p.press(2), says).toEqual({ type: "error", requestId: 2, message: says });
      expect([p.gh.calls().slice(from), merges(p.gh.calls())], says).toEqual([[], []]);
    }
  });

  it("refuses, with the daemon's sentence and no gh pr merge, a work item it does not list, an archived one, one whose folder is gone, and one with no gh or no merge method (scenario 8)", async () => {
    const p = await pressing();
    expect(await p.press(1, 99)).toEqual({ type: "error", requestId: 1, message: "Owlery does not merge the pull request: no work item 99." });
    p.gh.answer("repo", { out: "{}" });
    expect(await p.press(2)).toEqual({ type: "error", requestId: 2, message: "Owlery does not merge pull request #1, since gh repo view gave no merge method: gh repo view printed no default branch and merge method Owlery reads." });
    renameSync(p.a.worktree, `${p.a.worktree}-moved`);
    expect(await p.press(3)).toEqual({ type: "error", requestId: 3, message: `Owlery does not merge the pull request: the folder of work item ${String(p.a.id)} is gone: ${p.a.worktree}.` });
    renameSync(`${p.a.worktree}-moved`, p.a.worktree);
    expect(merges(p.gh.calls())).toEqual([]);
    const archived = await pressing(() => ({}), {}, { archivedAt: 5 });
    expect(await archived.press(1)).toEqual({ type: "error", requestId: 1, message: `Owlery does not merge the pull request: work item ${String(archived.a.id)} is archived, restore it first.` });
    const bare = await pressing(() => ({}), { gh: undefined, gateEnv: { PATH: "/bin" } });
    expect(await bare.press(1)).toEqual({ type: "error", requestId: 1, message: "No gh stands on the PATH of the login shell, so Owlery cannot merge the pull request; GitHub's CLI is at https://cli.github.com." });
  });

  it("refuses, with the daemon's sentence and no gh, a work item for which a pane's stage stands (scenario 8)", async () => {
    const p = await pressing(() => ({}), { commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    p.c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 50, workItemId: p.a.id });
    const pane = (await p.c.message("started", (m) => m.requestId === 50)).session.id;
    p.d.stageTold({ is: "stage", folder: p.a.worktree, pane, kind: "round", round: 1, model: null });
    await p.c.until(() => (p.c.workItem(p.a.id)?.paneStage ? true : undefined));
    const from = p.gh.calls().length;
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: `A pane of work item ${String(p.a.id)} runs a stage, so Owlery does not merge its pull request until the stage ends.` });
    expect(p.gh.calls().slice(from)).toEqual([]);
  });

  it("refuses, with the daemon's sentence and no gh, a work item with no branch (scenario 8)", async () => {
    // The worktree stands detached, so no read of the daemon's gives the work item a branch.
    const p = await pressing(() => ({}), {}, { branch: null }, (worktree) => git(worktree, "checkout", "--quiet", "--detach"));
    const from = p.gh.calls().length;
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: `Work item ${String(p.a.id)} has no branch, so it has no pull request to merge.` });
    expect(p.gh.calls().slice(from)).toEqual([]);
  });

  it("refuses while the daemon's chain runs in the work item", async () => {
    // The stage is owed, since GitHub's pull request carries a commit before the head, and its list of the branch's pull requests is held.
    const p = await pressing(() => ({ pushed: "0".repeat(40) }));
    p.gh.answer("list", { held: true });
    expect(await p.c.startChain(p.a.id)).toBe("done");
    await p.c.until(() => (p.gh.calls().some(([group, call]) => group === "pr" && call === "list") ? true : undefined));
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: `The daemon's chain runs in work item ${String(p.a.id)}, so Owlery does not merge its pull request until the chain rests.` });
    p.gh.release("list");
    await p.c.chain(p.a.id, "rested");
    expect(merges(p.gh.calls())).toEqual([]);
  });

  it("runs two presses of one work item one after the other, so one gh pr merge is called and the second is refused as merged (scenario 9)", async () => {
    const p = await pressing();
    p.gh.answer("merge", { held: true });
    const first = p.press(1);
    const second = p.press(2);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    p.gh.release("merge");
    expect(await first).toMatchObject({ type: "pullRequestMerged", requestId: 1 });
    expect(await second).toEqual({ type: "error", requestId: 2, message: "Pull request #1 merged already." });
    expect(merges(p.gh.calls())).toHaveLength(1);
  });

  it("ends its calls of gh at the daemon's close, and stores nothing (scenario 10)", async () => {
    const p = await pressing();
    p.gh.answer("merge", { held: true });
    p.c.send({ type: "mergePullRequest", requestId: 1, workItemId: p.a.id });
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    await p.d.close();
    const stored = JSON.parse(readFileSync(p.file, "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] };
    expect(stored.repositories[0]?.workItems[0]?.pullRequest?.state).toBe("open");
    expect(p.c.messages.some((m) => m.type === "pullRequestMerged")).toBe(false);
  });

  it("stores nothing where the daemon closes after GitHub merged and before the read after the merge answered, so the watch's next read stores the merge (scenario 10)", async () => {
    const p = await pressing();
    p.gh.answer("merge", { held: true });
    p.c.send({ type: "mergePullRequest", requestId: 1, workItemId: p.a.id });
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    // The read after the merge waits, and the close comes while it waits.
    p.gh.answer("view", { held: true });
    p.gh.release("merge");
    const after = (): string[][] => p.gh.calls().slice(p.gh.calls().findIndex(([group, call]) => group === "pr" && call === "merge") + 1);
    await p.c.until(() => (after().some(([group, call]) => group === "pr" && call === "view") ? true : undefined));
    await p.d.close();
    const stored = JSON.parse(readFileSync(p.file, "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] };
    expect(stored.repositories[0]?.workItems[0]?.pullRequest?.state).toBe("open");
    expect(p.c.messages.some((m) => m.type === "pullRequestMerged")).toBe(false);
  });
});
