// layer: daemon
// The pull request stage of a work item's chain, which pushes a cleared
// branch and opens its pull request, and the watch's merge of a pull request
// whose work item delegated it. Every session runs on the fake adapter,
// on a temporary repository, with a bare remote and a stand-in for `gh`, and
// no case starts an agent or a pane. What `sendHead` refuses of a push and of
// each answer of `gh` stands in `pull-request-send-head.test.ts`, a change of
// the route stored while a pane of the work item works in
// `chain-pane.test.ts`, and the watch's decisions from what it read, what of
// the record holds a merge, a hold's sentence and a merge asked again among
// them, in `pull-request-watch.test.ts`: a case here holds the order of the
// stage's and the watch's reads, their push, their calls of `gh` and their
// store.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { reviewedSays } from "../src/daemon/chain/says";
import { routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withDecision, withStep } from "../src/daemon/decision-record-text";
import { routeRows } from "../src/daemon/routing-declaration";
import { reviewsArgs } from "../src/daemon/merge-reviews";
import type { DaemonOptions } from "../src/daemon/daemon";
import { BACK_CLOSE, BACK_OPEN, backSection } from "../src/daemon/github";
import { WATCH_ASKS_AGAIN } from "../src/daemon/merge-end";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import type { Usage } from "../src/shared/protocol-ledger";
import { composeBack } from "../src/shared/inspection-sheet";
import { clean, judges, noted, roles, roundRecord, runSection } from "./chain-roles";
import { delegated, onOwlChain, repoView, viewAt } from "./chain-delegated";
import { GATE_GIVEN, PULL_REQUEST_URL, client, heldGit, isReviewsRead, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));
/** The same work item once its chain was cleared, so a chain started on it runs the pull request stage alone. */
const clearedWork = world(() => stageWorld("cleared"));
/** The same work item once its broad gate passed, so a chain started on it runs the inspection first. */
const gatedWork = world(() => stageWorld("gated"));
/** The work item cleared under a broad gate that fails once its worktree holds a file `fails`. */
const clearedFailingLater = world(() => stageWorld("cleared", ["Cleared work"], { gate: "if [ -e fails ]; then exit 1; fi" }));
/** The work item `Cleared work`, whose broad gate runs the command a case gives the daemon it starts on a copy (`chain-run.ts#GATE_GIVEN`). */
const givenWork = world(() => stageWorld("built", ["Cleared work"], { gate: GATE_GIVEN }));
/** The work item `Merged work` as `standing` builds it, which `chain-delegated.ts#delegated` starts its daemon on. */
const mergedWork = world(() => stageWorld("built", ["Merged work"]));

describe("the pull request stage of a work item's chain", () => {
  const INSPECTION = `${DIRECTORY}/inspection.md`;
  const kinds = (chain: Chain): [string, string][] => chain.stages.map(({ kind, state }) => [kind, state]);
  type Client = Awaited<ReturnType<typeof client>>;
  /** Starts the chain again and gives it once it rests in the state, read from the messages after the start alone. */
  async function again(c: Client, id: number, state: Chain["state"]): Promise<Chain> {
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    return c.chain(id, state);
  }
  /** The branches a bare remote holds, each as `<name> <commit>`. */
  const branchesOf = (remote: string): string[] => git(remote, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").split("\n").filter((line) => line !== "");
  /** The newest verdict block of the inspection the worktree's head holds, from its opening fence to its closing fence. */
  const newestBlock = (worktree: string): string => {
    const blocks = git(worktree, "show", `HEAD:${INSPECTION}`).match(/^```aicd\n(?:.*\n)*?```$/gmu) ?? [];
    return blocks.at(-1) ?? "";
  };
  /** The inspection section the stage writes over a verdict block. */
  const sectionOf = (block: string): string => ["<!-- owlery:inspection -->", "## Inspection", "", `The newest verdict of \`${INSPECTION}\`. An inspection binds the commit it names, and the check \`inspection\` says whether it holds at this pull request's head commit:`, "", block, "<!-- /owlery:inspection -->"].join("\n");
  /** The stage of a pull request after the round given, listed as no session. */
  const pullRequestStage = (round: number, more: Partial<ChainStage> = {}): ChainStage => ({ kind: "pull-request", round, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId: null, refusals: 0, gate: null, ...more });
  /**
   * A cleared chain whose pull request stage failed as `make` arranges: the
   * chain stopped with the sentence `says` matches, the stage is its only
   * one, failed, nothing was committed after the verdict, and the work item
   * holds no pull request. Each such chain starts from the cleared world, so
   * it runs the stage alone.
   */
  const failing = async (options: Partial<DaemonOptions>, make: (stood: Awaited<ReturnType<typeof standing>>) => void, says: RegExp): Promise<Awaited<ReturnType<typeof standing>>> => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), ...options });
    make(stood);
    const a = stood.workItems[0]!;
    expect(await stood.c.startChain(a.id)).toBe("done");
    const chain = await stood.c.chain(a.id, "stopped");
    expect(chain.says).toMatch(says);
    expect(kinds(chain)).toEqual([["pull-request", "failed"]]);
    expect(chain.stages.at(-1)).toMatchObject({ kind: "pull-request", round: 1, headlessId: null, refusals: 0, gate: null });
    expect(chain.stages.at(-1)?.failure).toBe(chain.says.replace(/^The pull request stage failed: /u, "").replace(/\.$/u, ""));
    expect(commitsAfterMain(a.worktree).at(-1)?.subject).toBe("chore: record the inspector's verdict");
    expect(status(a.worktree)).toEqual([]);
    expect(stood.c.workItem(a.id)?.pullRequest).toBeNull();
    return stood;
  };

  it("pushes the head the stage checked, by its id, and not a commit that lands on the branch between the check and the push", async () => {
    // A git first on the stage's PATH that commits in the worktree just before it pushes, as a person's terminal could.
    const shims = mkdtempSync(join(tmpdir(), "owlery-git-shim-"));
    cleanups.push(() => rmSync(shims, { recursive: true, force: true }));
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    standIn(join(shims, "git"), `if [ "$1" = push ]; then "${real}" commit --quiet --allow-empty -m "feat: a commit after the check"; fi\nexec "${real}" "$@"`);
    const { c, workItems, remote } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), gateEnv: { PATH: `${shims}:${process.env.PATH ?? "/usr/bin:/bin"}` } });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(commitsAfterMain(a.worktree).map(({ subject }) => subject).slice(-2)).toEqual(["chore: record the inspector's verdict", "feat: a commit after the check"]);
    const checked = git(a.worktree, "rev-parse", "HEAD~1").trim();
    expect(branchesOf(remote)).toEqual([`${a.branch} ${checked}`]);
    expect(c.workItem(a.id)?.pullRequest?.pushed).toBe(checked);
  });

  it("follows the base round 1's record names, whatever base the work item stores: the inspector's target names it, and the pull request is opened against it", async () => {
    const targets: string[] = [];
    const { c, workItems, made, gh } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ inspector: (given) => (targets.push(given.target), runSection(given)) }) });
    const a = workItems[0]!;
    expect(a.baseBranch).toBe("main");
    // The records of a first round that a pane's chain ran against another base: the routing, and round 1 with no finding, whose target names `release/x`.
    git(made.repo, "branch", "release/x", "main");
    const directory = "agentory/threads/1795388700-cleared-work";
    write(a.worktree, `${directory}/routing.md`, routingText("1795388700-cleared-work", branchOf(a), TODAY));
    const routed = commitAll(a.worktree, "chore: declare the work item's routing");
    write(a.worktree, `${directory}/trail/rounds/round-1.md`, roundRecord("# Review round 1: 1795388700-cleared-work", `${routed} against release/x`));
    const gate = commitAll(a.worktree, "chore: record review round 1");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(targets).toEqual([`${gate} against release/x@${git(a.worktree, "rev-parse", "release/x").trim()}`]);
    const create = gh.calls().find((call) => call[1] === "create") ?? [];
    expect(create.slice(create.indexOf("--base"))).toEqual(["--base", "release/x"]);
  });

  it("pushes the cleared branch to its remote and opens its pull request through gh: a list, a list of the merged ones of the branch's name, a create with the branch, the base, the title and a body that opens with the inspection section, then a view; the work item carries the pull request, the stage commits nothing, and the chain rests with the pull request's number", async () => {
    const { c, workItems, remote, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(c.workItem(a.id)?.pullRequest).toBeNull();
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    const at = head(a.worktree);
    // The verdict's commit is the head: the stage committed nothing, and the worktree holds no file it wrote.
    expect(commitsAfterMain(a.worktree).at(-1)?.subject).toBe("chore: record the inspector's verdict");
    expect(status(a.worktree)).toEqual([]);
    expect(branchesOf(remote)).toEqual([`${a.branch} ${at}`]);
    expect(git(a.worktree, "rev-parse", "--abbrev-ref", "@{upstream}").trim()).toBe(`origin/${a.branch}`);
    const calls = gh.calls();
    expect(calls.map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr list", "pr create", "pr view"]);
    expect(calls[0]).toEqual(["pr", "list", "--head", a.branch, "--state", "open", "--json", "number,url,headRefOid,body,isCrossRepository"]);
    expect(calls[1]).toEqual(["pr", "list", "--head", a.branch, "--state", "merged", "--json", "number,url,isCrossRepository,baseRefName,headRefOid,commits,mergeCommit,mergedAt"]);
    const file = calls[2]?.[calls[2].indexOf("--body-file") + 1] ?? "";
    expect(calls[2]).toEqual(["pr", "create", "--head", a.branch, "--title", "Cleared work", "--body-file", file, "--base", "main"]);
    expect(calls[3]).toEqual(["pr", "view", PULL_REQUEST_URL, "--json", "number,url,state,isDraft,headRefOid,baseRefName,mergedAt,mergeCommit,statusCheckRollup,mergeable,mergeStateStatus,updatedAt"]);
    // gh asks nothing and colours nothing.
    expect(gh.environments()).toEqual(["1 1", "1 1", "1 1", "1 1"]);
    // The body's file was the daemon's, outside the worktree, and is gone once the stage ended.
    expect(file.startsWith(a.worktree)).toBe(false);
    expect(existsSync(file)).toBe(false);
    const body = gh.bodies()[2] ?? "";
    expect(body.startsWith(`${sectionOf(newestBlock(a.worktree))}\n`)).toBe(true);
    expect(newestBlock(a.worktree)).toContain("\nVerdict: cleared\nbuilt-by: the session\ninspected-by: fake-2\nmodel: fake\nrules: owlery 0.0.2\nworkflow: owl-chain\ninspector: owl-chain\n```");
    expect(c.workItem(a.id)?.pullRequest).toEqual({ number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: NOW, failure: null, base: "main", draft: false });
    // The records owed the pull request stage alone.
    expect(chain).toEqual({ state: "rested", says: "Pull request #1 is open.", since: NOW, stages: [pullRequestStage(1)], atEnd: true });
  });

  it("writes the back of the inspection below the inspection section, composed from the records the head commit holds and the ledger's entries as the window composes it: each round's findings with their places and fixes, and each stage's cost with its sum", async () => {
    const usage: Usage = { costUsd: 0.25, converted: true, models: [{ model: "fake", inputTokens: 1000, outputTokens: 200, cacheReadTokens: 3000, cacheWriteTokens: 400, costUsd: 0.25 }] };
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({}, { usage: () => usage }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const body = gh.bodies()[gh.calls().findIndex((call) => call[1] === "create")] ?? "";
    const records = await c.asked({ type: "readBackRecords", requestId: 2, workItemId: a.id });
    const ledger = await c.asked({ type: "readLedger", requestId: 3, workItemId: a.id });
    if (records.type !== "backRecords" || ledger.type !== "ledger") throw new Error(`the daemon answered ${records.type} and ${ledger.type}`);
    const back = backSection(composeBack(records.records, ledger.entries, ledger.unread), DIRECTORY);
    expect(body.startsWith(`${sectionOf(newestBlock(a.worktree))}\n\n${back}\n\n`)).toBe(true);
    expect(body.split("\n").filter((line) => line === BACK_OPEN || line === BACK_CLOSE)).toEqual([BACK_OPEN, BACK_CLOSE]);
    // The back the body holds says the chain's two rounds, the fix of round 1's finding, and each stage that ran with its cost.
    const fix = git(a.worktree, "log", "--format=%H", "--grep=^fix: ", "-1").trim().slice(0, 7);
    expect(back).toContain(`\n- 1. The greeting of line 1 misses its full stop. \`feature.txt:1\`. must. Fixed in \`${fix}\`.\n`);
    expect(back).toContain("\nThe review rounds caught 1 defect that was fixed before the inspection. Findings by round: 1, 0.\n");
    expect(back.split("\n").filter((line) => line.startsWith("| ")).map((line) => line.split(" | ")[0])).toEqual(["| Stage", "| Round 1", "| Fix pass on round 1", "| Round 2", "| Broad gate", "| Inspector"]);
    expect(back).toContain("\n| Inspector | | | under 1 min | 1,000 / 200 | 3,000 / 400 | $0.25 converted | |\n");
    expect(back).toContain("\nThe chain's stages cost $1.00 converted. A converted cost is the usage priced at API prices, and it is not a charge.\n");
  });

  it("updates the open pull request of a branch cleared again at a later head, and opens no second one: it replaces the inspection section and the back's section of the body gh listed and keeps a person's lines around them, and names the new cleared commit", async () => {
    const { c, workItems, remote, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const first = gh.bodies()[2] ?? "";
    const firstBlock = newestBlock(a.worktree);
    const firstBack = first.slice(first.indexOf(`${BACK_OPEN}\n`), first.indexOf(`${BACK_CLOSE}\n`) + BACK_CLOSE.length);
    expect(firstBack).toContain("\n### Round 1, on `");
    expect(firstBack).not.toContain("\n### Round 2, on `");
    // A person edited the body on GitHub, and the branch gains a commit.
    const edited = `A person's line above.\n\n${sectionOf(firstBlock)}\n\n${firstBack}\n\nA person's line below.\n`;
    const earlier = head(a.worktree);
    gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: earlier, body: edited }]) });
    // GitHub has not taken the push in yet when the stage reads the pull request back.
    gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: earlier, baseRefName: "main", mergedAt: null, statusCheckRollup: [] }) });
    write(a.worktree, "feature.txt", "A greeting, edited\n");
    commitAll(a.worktree, "feat: edit the greeting");
    const before = gh.calls().length;
    const chain = await again(c, a.id, "rested");
    const at = head(a.worktree);
    const cleared = git(a.worktree, "rev-parse", "HEAD~2").trim();
    expect(gh.calls().slice(before).map((call) => call.slice(0, 2).join(" "))).toEqual([...Array<string>(4).fill("pr view"), "pr list", "pr edit", "pr view"]);
    // The first four are the read of the stored pull request at the turn of the round, the gate, the inspection and the stage.
    const edit = before + 5;
    const file = gh.calls()[edit]?.at(-1) ?? "";
    expect(gh.calls()[edit]).toEqual(["pr", "edit", PULL_REQUEST_URL, "--body-file", file]);
    const body = gh.bodies()[edit] ?? "";
    const records = await c.asked({ type: "readBackRecords", requestId: 3, workItemId: a.id });
    const ledger = await c.asked({ type: "readLedger", requestId: 4, workItemId: a.id });
    if (records.type !== "backRecords" || ledger.type !== "ledger") throw new Error(`the daemon answered ${records.type} and ${ledger.type}`);
    const back = backSection(composeBack(records.records, ledger.entries, ledger.unread), DIRECTORY);
    expect(body).toBe(`A person's line above.\n\n${sectionOf(newestBlock(a.worktree))}\n\n${back}\n\nA person's line below.\n`);
    // The new back holds the round run after the first inspection.
    expect(back).toContain("\n### Round 2, on `");
    expect(back).not.toBe(firstBack);
    expect(newestBlock(a.worktree)).toContain(`target: ${cleared} against main@${git(a.worktree, "rev-parse", "main").trim()}\n`);
    expect(newestBlock(a.worktree)).not.toBe(firstBlock);
    expect(first).not.toBe(body);
    expect(branchesOf(remote)).toEqual([`${a.branch} ${at}`]);
    expect(chain.says).toBe(`Pull request #1 carries the inspection at ${cleared.slice(0, 7)}.`);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", head: earlier, pushed: at });
    expect(kinds(chain).slice(-4)).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
  });

  it("carries what other logins wrote on the open pull request, with the person's set aside, into the pull request the stage stores at a later head of it, stores nothing of a comments read under way across the stage, and reads the comments again at the next read of the watch (#71 C11)", async () => {
    // Every read of the watch is the case's own, through a readLists, so no read of the daemon's timer comes between its steps.
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), prPollMs: 60_000, prRestPollMs: 60_000 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const earlier = head(a.worktree);
    const viewed = (updatedAt: string) => gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: earlier, baseRefName: "main", mergedAt: null, statusCheckRollup: [], updatedAt }) });
    const review = { databaseId: 1, url: `${PULL_REQUEST_URL}#pullrequestreview-1`, body: "Please rename it.", state: "CHANGES_REQUESTED", submittedAt: "2026-12-16T09:01:00Z", author: { __typename: "User", login: "lee" } };
    const said = (id: number) => ({ databaseId: id, url: `${PULL_REQUEST_URL}#issuecomment-${String(id)}`, body: "Could you split this?", createdAt: `2026-12-16T09:0${String(id)}:00Z`, author: { __typename: "User", login: "dana" } });
    const written = (updatedAt: string, conversation: unknown[]) => JSON.stringify({ data: { viewer: { login: "me" }, repository: { pullRequest: { updatedAt, comments: { nodes: conversation }, reviews: { nodes: [review] }, reviewThreads: { nodes: [] } } } } });
    const reads = (requestId: number) => c.send({ type: "readLists", requestId });
    viewed("2026-12-16T09:10:00Z");
    gh.answer("comments", { out: written("2026-12-16T09:10:00Z", [said(3)]) });
    reads(1);
    await c.until(() => (c.workItem(a.id)?.pullRequest?.comments?.length === 2 ? true : undefined));
    c.send({ type: "setAsidePullRequestComments", requestId: 2, workItemId: a.id, events: [{ kind: "review", id: 1 }] });
    await c.until(() => (c.workItem(a.id)?.pullRequest?.comments?.[0]?.taken === "set aside" ? true : undefined));
    const before = c.workItem(a.id)?.pullRequest?.comments;
    // The next comments read, which gives a second comment, is held across a chain that clears a later head and carries it to the pull request.
    viewed("2026-12-16T09:20:00Z");
    gh.answer("comments", { held: true, out: written("2026-12-16T09:20:00Z", [said(3), said(5)]) });
    reads(3);
    await until(() => (gh.commentReads().length === 2 ? true : undefined), "the held comments read");
    gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: earlier, body: "" }]) });
    write(a.worktree, "feature.txt", "A greeting, edited\n");
    commitAll(a.worktree, "feat: edit the greeting");
    const chain = await again(c, a.id, "rested");
    expect(kinds(chain).at(-1)).toEqual(["pull-request", "finished"]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ pushed: head(a.worktree), comments: before });
    gh.release("comments");
    // A wait that measures time on purpose: the read let go would store its second comment within it.
    await pause(500, "no store once the read is let go");
    expect(c.workItem(a.id)?.pullRequest?.comments).toEqual(before);
    // The read across the stage stored nothing, so the next read of the watch owes it again, and keeps the set aside.
    reads(4);
    const after = await c.until(() => (c.workItem(a.id)?.pullRequest?.comments?.length === 3 ? c.workItem(a.id)?.pullRequest?.comments : undefined));
    expect(after?.map(({ id, taken }) => [id, taken])).toEqual([
      [1, "set aside"],
      [3, null],
      [5, null],
    ]);
  });

  it("keeps the failed-check event of the open pull request, with its kept text, in the pull request the stage stores at a later head, where GitHub lists the check failed at the head it held, and reads no output again (#1346 R2)", async () => {
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), prPollMs: 60_000, prRestPollMs: 60_000 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const earlier = head(a.worktree);
    const failed = JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: earlier, baseRefName: "main", mergedAt: null, statusCheckRollup: [{ __typename: "CheckRun", name: "build", status: "COMPLETED", conclusion: "FAILURE", detailsUrl: "https://github.com/owner/project/runs/build", workflowName: "build" }] });
    gh.answer("view", { out: failed });
    gh.answer("checks", { out: JSON.stringify({ check_runs: [{ id: 21, name: "build", details_url: "https://github.com/owner/project/runs/build", html_url: null, app: null, output: { title: "Tests failed", summary: null, text: null, annotations_count: 0 } }] }) });
    c.send({ type: "readLists", requestId: 1 });
    const event = await c.until(() => (c.workItem(a.id)?.pullRequest?.failedChecks?.[0]?.output === "kept" ? c.workItem(a.id)?.pullRequest?.failedChecks?.[0] : undefined));
    const reads = (): number => gh.calls().filter(([group]) => group === "api").length;
    const before = reads();
    // The stage carries a later head to the pull request, whose listing GitHub has not moved yet.
    gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: earlier, body: "" }]) });
    write(a.worktree, "feature.txt", "A greeting, edited\n");
    commitAll(a.worktree, "feat: edit the greeting");
    const chain = await again(c, a.id, "rested");
    expect(kinds(chain).at(-1)).toEqual(["pull-request", "finished"]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ pushed: head(a.worktree), failedChecks: [event] });
    expect(reads()).toBe(before);
  });

  it("stores the checks its read of the pull request gives, and the watch reads the pull request again a short wait after the stage, though it listed no check, since GitHub lists the checks a push starts only later", async () => {
    const rollup = (status: string, conclusion: string | null = null) => [{ __typename: "CheckRun", name: "inspection", status, conclusion, detailsUrl: "https://github.com/owner/project/runs/1", workflowName: "inspection" }];
    const viewed = (at: string, status: string, conclusion: string | null = null) => ({ out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: rollup(status, conclusion) }) });
    const queued = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    queued.gh.answer("view", viewed("a".repeat(40), "QUEUED"));
    expect(await queued.c.startChain(queued.workItems[0]!.id)).toBe("done");
    await queued.c.chain(queued.workItems[0]!.id, "rested");
    expect(queued.c.workItem(queued.workItems[0]!.id)?.pullRequest).toMatchObject({ checks: "pending", list: [{ name: "inspection", state: "pending", link: "https://github.com/owner/project/runs/1" }], listCount: 1 });
    // The stand-in's own answer lists no check, at the head the stage pushed.
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), prPollMs: 300 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ checks: "none", head: head(a.worktree), pushed: head(a.worktree) });
    gh.answer("view", viewed(head(a.worktree), "COMPLETED", "SUCCESS"));
    await c.until(() => (c.workItem(a.id)?.pullRequest?.checks === "passed" ? true : undefined));
    expect(gh.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr list", "pr create", "pr view", "pr view"]);
  });

  it("keeps the pull request the stage stored while a read of the watch asked gh, and the stage's short wait before the next read, where that read ends after the stage", async () => {
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), prPollMs: 300, prRestPollMs: 60_000 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const earlier = head(a.worktree);
    const views = (): number => gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    // The watch's read a `readLists` starts is held until the stage below has stored.
    gh.answer("view", { held: true });
    c.send({ type: "readLists", requestId: 9 });
    await c.until(() => (gh.calls().some((_, index) => gh.heldBy(index + 1) !== null) ? true : undefined));
    // GitHub has not taken the stage's push in yet when the stage reads the pull request back, nor when the held read answers.
    gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: earlier, body: "" }]) });
    gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: earlier, baseRefName: "main", mergedAt: null, statusCheckRollup: [] }) });
    write(a.worktree, "feature.txt", "A greeting, edited\n");
    commitAll(a.worktree, "feat: edit the greeting");
    await again(c, a.id, "rested");
    const at = head(a.worktree);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ head: earlier, pushed: at });
    const after = views();
    gh.release("view");
    // The watch reads one turn at a time, so its next `gh pr view` starts once the held read's turn has ended. It comes within the bound of a wait for a state, a short wait after the stage, and a read at the held read's wait of a minute would not.
    await c.until(() => (views() > after ? true : undefined));
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ head: earlier, pushed: at });
  });

  /** The watch reads the earlier head GitHub still lists after the stage pushed a later one, while the daemon's reading of the branch is held at that earlier head, cleared, and with the branch's ref gone from git where `gone`. It gives the pull request stored once the watch has read twice, and the calls of gh after the stage other than `pr view`. */
  async function watchedAtOlderReading(gone: boolean): Promise<{ stored: unknown; earlier: string; at: string; others: string[] }> {
    const { c, workItems, gh, made } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), prPollMs: 100, prRestPollMs: 60_000 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const earlier = head(a.worktree);
    // GitHub has not taken the stage's push in yet when the stage reads the pull request back, nor at any read after it.
    gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: earlier, body: "" }]) });
    gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: earlier, baseRefName: "main", mergedAt: null, statusCheckRollup: [] }) });
    // The daemon's read of the branches (`readBranches`, whose format names each ref's `objectname`) is held, so its reading stays at the head the first chain cleared while the second chain runs and the stage pushes.
    const reading = heldGit(cleanups, made.base, '[ "$1" = for-each-ref ] && case "$2" in *objectname*) true ;; *) false ;; esac');
    write(a.worktree, "feature.txt", "A greeting, edited\n");
    commitAll(a.worktree, "feat: edit the greeting");
    await again(c, a.id, "rested");
    const at = head(a.worktree);
    await c.until(() => (reading.waiting() ? true : undefined));
    // Git gives no head where the branch's ref is gone.
    if (gone) git(made.repo, "update-ref", "-d", `refs/heads/${branchOf(a)}`);
    const calls = gh.calls().length;
    const views = (): number => gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const after = views();
    // The watch's next two reads both find the daemon's reading cleared at the earlier head GitHub lists, and the second starts once the first has stored.
    await c.until(() => (views() >= after + 2 ? true : undefined));
    return { stored: c.workItem(a.id)?.pullRequest, earlier, at, others: gh.calls().slice(calls).map((call) => call.slice(0, 2).join(" ")).filter((call) => call !== "pr view") };
  }

  it("rewrites no body of the pull request the stage stored where the watch reads the earlier head GitHub still lists and the daemon's reading of the branch is that earlier head, cleared, since the branch stands at the stage's push", async () => {
    const { stored, earlier, at, others } = await watchedAtOlderReading(false);
    expect(stored).toMatchObject({ head: earlier, pushed: at, failure: null });
    expect(others).toEqual([]);
  });

  it("rewrites no body of the pull request the stage stored where the watch reads a cleared head that the daemon's reading holds and git gives no head for the branch", async () => {
    const { stored, earlier, at, others } = await watchedAtOlderReading(true);
    expect(stored).toMatchObject({ head: earlier, pushed: at, failure: null });
    expect(others).toEqual([]);
  });

  it("runs no stage where the stored pull request was pushed at the branch's head, and calls gh for the read of that pull request alone", async () => {
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    const calls = gh.calls().length;
    const second = await again(c, a.id, "rested");
    expect([second.says, second.stages]).toEqual([chain.says, chain.stages]);
    expect(gh.calls().slice(calls).map((call) => call.slice(0, 3))).toEqual([["pr", "view", PULL_REQUEST_URL]]);
  });

  it("opens no pull request and pushes nothing where the chain ends without an inspection: a failed broad gate, an inspector that withholds, an inspector that answers `undecided` where none was offered, past the ceiling of rulings, and a cleared chain whose routing stops before the pull request", async () => {
    const failed = await standing(cleanups, ["Cleared work"], { world: givenWork, roleAdapter: roles({ proofer: clean }), gateCommand: "false" });
    expect(await failed.c.startChain(failed.workItems[0]!.id)).toBe("done");
    await failed.c.chain(failed.workItems[0]!.id, "stopped");
    // The inspector withholds and asks on a chain whose gate has passed, which runs the inspection first.
    const withheld = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: roles({ proofer: clean, inspector: (given) => runSection(given, "withheld reason: the changelog is missing") }) });
    expect(await withheld.c.startChain(withheld.workItems[0]!.id)).toBe("done");
    await withheld.c.chain(withheld.workItems[0]!.id, "stopped");
    const undecided = await standing(cleanups, ["Cleared work"], { world: gatedWork, roleAdapter: roles({ proofer: clean, inspector: (given) => runSection(given, "undecided question: May the release wait?") }), undecidedCeiling: 0 });
    expect(await undecided.c.startChain(undecided.workItems[0]!.id)).toBe("done");
    await undecided.c.chain(undecided.workItems[0]!.id, "stopped");
    const stops = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const a = stops.workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY).replace("| Destination | open the pull request |", "| Destination | stop before the pull request |"));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await stops.c.startChain(a.id)).toBe("done");
    const cleared = await stops.c.chain(a.id, "rested");
    expect([cleared.says, kinds(cleared)]).toEqual([`The inspector cleared ${git(a.worktree, "rev-parse", "HEAD~2").trim().slice(0, 7)}, after round 1.`, [["round", "finished"], ["gate", "finished"], ["inspection", "finished"]]]);
    for (const stood of [failed, withheld, undecided, stops]) {
      expect(stood.gh.calls()).toEqual([]);
      expect(branchesOf(stood.remote)).toEqual([]);
      expect(stood.c.workItem(stood.workItems[0]!.id)?.pullRequest).toBeNull();
    }
  });

  it("pushes nothing more and calls gh for the reads of the pull request alone where a branch cleared once, whose pull request is open, rests at a later head with no inspection: a failed broad gate, an inspector that withholds, and an inspector that answers `undecided` where none was offered, past the ceiling of rulings", async () => {
    for (const ends of ["gate", "withheld", "undecided"] as const) {
      let later = false;
      const inspector = (given: { run: number; heading: string; target: string }): string => runSection(given, !later ? "cleared" : ends === "withheld" ? "withheld reason: the changelog is missing" : "undecided question: May the release wait?");
      const stood = await standing(cleanups, ["Cleared work"], { world: clearedFailingLater, roleAdapter: roles({ proofer: clean, inspector }), undecidedCeiling: 0 });
      const a = stood.workItems[0]!;
      expect(await stood.c.startChain(a.id)).toBe("done");
      await stood.c.chain(a.id, "rested");
      const pushed = head(a.worktree);
      later = true;
      write(a.worktree, ends === "gate" ? "fails" : "feature.txt", "A later change\n");
      commitAll(a.worktree, "feat: change the greeting");
      const chain = await again(stood.c, a.id, "stopped");
      const calls = stood.gh.calls();
      expect(calls.slice(0, 4).map((call) => call[1]), ends).toEqual(["list", "list", "create", "view"]);
      // Each later call is a turn's read of the stored pull request.
      expect(calls.length, ends).toBeGreaterThan(4);
      expect(new Set(calls.slice(4).map((call) => call.slice(0, 3).join(" "))), ends).toEqual(new Set([`pr view ${PULL_REQUEST_URL}`]));
      expect(branchesOf(stood.remote), ends).toEqual([`${a.branch} ${pushed}`]);
      expect(stood.c.workItem(a.id)?.pullRequest, ends).toMatchObject({ pushed });
      expect(chain.stages.filter(({ kind }) => kind === "pull-request"), ends).toHaveLength(1);
    }
  });

  // The failures of the stage are split by kind into the cases below, since all of them in one case came near the case's limit on a slow runner while each ran a cleared chain before its stage (issue #295). Each now starts from the cleared world.
  it("stops the chain where the stage fails, with a sentence that names the stage and says why, commits nothing and keeps the pull request as it was: no gh on the path", async () => {
    const noGh = await failing({ gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } }, () => undefined, /^The pull request stage failed: no gh stands on the PATH of the login shell, so Owlery cannot open the pull request; GitHub's CLI is at https:\/\/cli\.github\.com\.$/u);
    expect(branchesOf(noGh.remote)).toEqual([]);
  });

  it("stops the chain where gh fails at the list and at the create, with a sentence that names the stage and gives what gh said, commits nothing and keeps the pull request as it was, and runs the stage alone at the next start once gh answers: the arms of an answer of gh refused end to end, whose other answers `pull-request-send-head.test.ts` reads", async () => {
    await failing({}, ({ gh }) => gh.answer("list", { err: "To get started with GitHub CLI, please run:  gh auth login\nmore\n", exit: 4 }), /^The pull request stage failed: gh pr list exited with code 4: To get started with GitHub CLI, please run: {2}gh auth login\.$/u);
    const create = await failing({}, ({ gh }) => gh.answer("create", { err: "\npull request create failed: GraphQL: Head sha can't be blank\n", exit: 1 }), /^The pull request stage failed: gh pr create exited with code 1: pull request create failed: GraphQL: Head sha can't be blank\.$/u);
    // Once gh answers, a start runs the stage again, and no round, no gate and no inspection.
    create.gh.answer("create", {});
    const a = create.workItems[0]!;
    const chain = await again(create.c, a.id, "rested");
    expect(kinds(chain)).toEqual([["pull-request", "failed"], ["pull-request", "finished"]]);
    expect(chain.says).toBe("Pull request #1 is open.");
    expect(create.c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", pushed: head(a.worktree) });
    expect(create.gh.calls().map((call) => call[1])).toEqual(["list", "list", "create", "list", "list", "create", "view"]);
  });

  it("stops the stage, pushes nothing and calls no gh where the worktree's head moved after the records were read", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const a = stood.workItems[0]!;
    // The stage reads the worktree's head once it stands in the store and after the order has read the records, so that read of the head, and no count of the reads before it, waits until the case has committed (issue #705).
    const store = join(stood.runDir, "repositories.json");
    const held = heldGit(cleanups, stood.made.base, `[ "$*" = 'rev-parse --verify HEAD^{commit}' ] && grep -q '"kind": *"pull-request"' '${store}'`);
    expect(await stood.c.startChain(a.id)).toBe("done");
    await stood.c.until(() => (held.waiting() ? true : undefined));
    const cleared = head(a.worktree);
    write(a.worktree, "late.txt", "A commit that lands while the stage reads.\n");
    const moved = commitAll(a.worktree, "feat: land late");
    held.release();
    const chain = await stood.c.chain(a.id, "stopped");
    expect(chain.says).toBe(`The pull request stage failed: the worktree's head moved from ${cleared.slice(0, 7)} to ${moved.slice(0, 7)} while Owlery read the records.`);
    expect([stood.gh.calls(), branchesOf(stood.remote)]).toEqual([[], []]);
  });

  /** The calls of `gh pr merge` the stand-in noted. */
  const merges = (gh: { calls: () => string[][] }): string[][] => gh.calls().filter(([group, call]) => group === "pr" && call === "merge");

  it("merges, with no client connected, the cleared pull request a pane's session opened into a base the person does not merge: it finds it through gh pr list, reads the pull request's reviews, the rules on the base, the runs of the head and the base's tip, then the pull request's base again, merges it once with the person's default method where no rule names one and --match-head-commit at the head it read the inspection at, and keeps it as merged (scenario 9)", async () => {
    // The chain clears with no gh on its PATH, so its pull request stage stores no pull request, as a pane's chain leaves it.
    const stood = await delegated(cleanups, { world: mergedWork, gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    expect((await first.chain(a.id, "stopped")).says).toMatch(/^The pull request stage failed: no gh stands on the PATH/u);
    const at = head(a.worktree);
    const routing = git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toContain("| Merge | Owlery |");
    first.socket.close();
    // A pane's session pushed the branch and opened the pull request, the person's default method is merge commits, and no rule on the base names a method.
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("MERGE"));
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 200 });
    await until(() => (merges(stood.gh).length > 0 ? true : undefined), "the watch's merge", { read: () => stood.gh.calls() });
    stood.gh.answer("view", viewAt(at, { state: "MERGED", mergedAt: "2026-11-29T10:00:00Z" }));
    // The reviews, the rules, the runs and the base's tip are read at once, so their calls come in any order.
    // The adoption writes the inspection into the body, as the branch's list and the edit, before the merge's reads (#1463). The base is read again last, before the merge (#918).
    const asked = stood.gh.calls().slice(0, 11).map((call) => call.slice(0, 2).join(" "));
    expect([asked.slice(0, 5), asked.slice(5, 9).sort(), asked.slice(9)]).toEqual([["pr list", "pr view", "pr list", "pr edit", "repo view"], ["api graphql", "api repos/{owner}/{repo}/rules/branches/release/x", `api repos/{owner}/{repo}/actions/runs?head_sha=${at}&per_page=100`, `api repos/{owner}/{repo}/compare/release/x...${at}`].sort(), ["pr view", "pr merge"]]);
    expect(stood.gh.calls().filter(isReviewsRead)).toEqual([["api", "graphql", ...reviewsArgs(PULL_REQUEST_URL, 1, null)]]);
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--merge", "--match-head-commit", at]]);
    const late = await client({ url, d }, cleanups);
    await late.message("ready");
    await late.until(() => (late.workItem(a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(late.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "merged", head: at, pushed: at, base: "release/x" });
    // Whether the inspection succeeded is the merge's to read, and the store does not keep it.
    expect(late.workItem(a.id)?.pullRequest).not.toHaveProperty("inspected");
    const calls = stood.gh.calls().length;
    // A wait that measures time on purpose: a merged pull request is read no more, and merged no more.
    await pause(500, "no read of a merged pull request");
    expect(stood.gh.calls()).toHaveLength(calls);
    expect(merges(stood.gh)).toHaveLength(1);
    // A pull request that merged leaves no step of the route to run, so the work item's view changes none (#393 scenario 32).
    onOwlChain(stood.made.repo);
    expect(await late.asked({ type: "changeRoute", requestId: 9, workItemId: a.id, route: { route: "whole", destination: "pull-request" }, grounds: "Too late." })).toEqual({ type: "error", requestId: 9, message: "The work item's pull request #1 merged, so no step of its route is left to run." });
  });

  it("merges nothing of the pull request a pane's session opened where the rewrite of its body is refused, stores it with no commit sent, and holds the merge with the sentence that the body does not carry the inspection, asking GitHub for none of the merge's reads (#1463, H2)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork, gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    expect((await first.chain(a.id, "stopped")).says).toMatch(/^The pull request stage failed: no gh stands on the PATH/u);
    const at = head(a.worktree);
    first.socket.close();
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("MERGE"));
    stood.gh.answer("edit", { exit: 1, err: "GraphQL: something went wrong" });
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 200 });
    const late = await client({ url, d }, cleanups);
    await late.message("ready");
    const says = "The pull request's body does not carry the inspection cleared at its head, so Owlery does not merge it until it has written that inspection there.";
    await late.until(() => (late.workItem(a.id)?.pullRequest?.held === says ? true : undefined));
    expect(late.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", head: at, pushed: "" });
    expect(merges(stood.gh)).toEqual([]);
    // The hold is judged before the merge's reads, so the reviews' read, the rules, the runs and the base's tip are asked of GitHub by no read.
    expect(stood.gh.calls().filter(isReviewsRead)).toEqual([]);
    expect(stood.gh.calls().some((call) => call[1] === "edit")).toBe(true);
  });

  /**
   * A daemon whose last window read the branch at the commit before the
   * inspector's verdict and closed, so the daemon keeps that reading; with no
   * window connected, a pane's session then takes the branch to the cleared
   * commit, pushes it and opens the pull request, and, where `moved`, commits
   * again after the push. It answers the look's list with that pull request
   * last, and gives the cleared commit and the count of gh's calls before the
   * list's answer.
   */
  async function adoptedAfterTheWindowLeft(moved: boolean) {
    const stood = await delegated(cleanups, { world: mergedWork, gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    expect((await first.chain(a.id, "stopped")).says).toMatch(/^The pull request stage failed: no gh stands on the PATH/u);
    const at = head(a.worktree);
    first.socket.close();
    // The branch stands at the commit before the inspector's verdict while a window reads it, and the daemon reads git once, at the window's hello.
    git(a.worktree, "reset", "--quiet", "--keep", "HEAD~1");
    const earlier = head(a.worktree);
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 200, commitPollMs: 600_000 });
    const window = await client({ url, d }, cleanups);
    await window.message("ready");
    await window.until(() => (earlier.startsWith(window.workItem(a.id)?.commits?.[0]?.hash ?? "-") ? true : undefined));
    window.socket.close();
    // With no window connected, a pane's session takes the branch to the cleared commit, pushes it and opens the pull request.
    git(a.worktree, "reset", "--quiet", "--keep", at);
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    if (moved) {
      write(a.worktree, "feature.txt", "A greeting, edited after the push\n");
      commitAll(a.worktree, "feat: edit the greeting after the push");
    }
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("MERGE"));
    const calls = stood.gh.calls().length;
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    return { stood, at, calls };
  }

  it("writes the inspection into the body of the cleared pull request a pane's session opened, before the merge's reads, and merges it, with no client connected, where the last window read the branch at an earlier head and closed: the daemon keeps that reading, and git is asked for the branch's head (#1463, round 1 finding 1)", async () => {
    const { stood, at, calls } = await adoptedAfterTheWindowLeft(false);
    await until(() => (merges(stood.gh).length > 0 ? true : undefined), "the watch's merge", { read: () => stood.gh.calls() });
    // The look may have listed no pull request once before the list's answer, so the calls are read from the adoption's view on: the view, then the branch's list and the edit, before the merge's reads.
    const asked = stood.gh.calls().slice(calls).map((call) => call.slice(0, 2).join(" "));
    expect(asked.slice(asked.indexOf("pr view"), asked.indexOf("repo view"))).toEqual(["pr view", "pr list", "pr edit"]);
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--merge", "--match-head-commit", at]]);
  });

  it("writes no body and merges nothing of the cleared pull request a pane's session opened, with no client connected, where the daemon kept a reading at an earlier head and the branch has left the pull request's head: git names a head that is not GitHub's (#1463, round 1 finding 1)", async () => {
    const { stood, calls } = await adoptedAfterTheWindowLeft(true);
    const views = (): number => stood.gh.calls().slice(calls).filter(([group, call]) => group === "pr" && call === "view").length;
    // The adoption's view, then the watch's next read, which starts once the adoption has stored.
    await until(() => (views() >= 2 ? true : undefined), "the watch's read after the adoption", { read: () => stood.gh.calls() });
    expect(stood.gh.calls().filter(([group, call]) => group === "pr" && call === "edit")).toEqual([]);
    expect(merges(stood.gh)).toEqual([]);
  });

  it("merges nothing the person delegated while the commit of a step the person marked taken is held, runs the inspection and the pull request stage again once that commit lands, since it holds a decision and a step no commit held beside the mark, and merges at the head they pushed once the person's look holds the heavy decision (#55, Scope item 10, scenarios 9 and 10)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork });
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const routing = git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    const record = join(a.worktree, dirname(routing), "decisions.md");
    // A stage left a heavy decision and a step after the pull request was opened, which the record holds uncommitted.
    const heavy = withDecision(existsSync(record) ? readFileSync(record, "utf8") : "", { kind: "chosen", decided: "Keep the key optional.", grounds: "The choice easiest to undo.", heavy: "A record format.", by: "orchestrator" });
    writeFileSync(record, withStep(heavy, { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" }));
    await c.until(() => (c.workItem(a.id)?.steps?.length === 1 ? true : undefined));
    const at = head(a.worktree);
    stood.gh.answer("view", viewAt(at));
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    // Before the person's read, the heavy decision unread and the step left, which the daemon reads in the worktree's record, hold the merge across the watch's reads of a cleared head with every check passed.
    const unread = views();
    await c.until(() => (views() >= unread + 2 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    // The person reads the decision. What of the record holds the merge, the heavy decision unread, the step left and the step marked taken that no commit holds, is counted by `pull-request-watch.ts#unreadBeforeMerge`, whose cases read each.
    c.send({ type: "decisionsRead", workItemId: a.id, decisions: (c.workItem(a.id)?.decisions ?? []).map(({ id, says, heavy }) => ({ id, says, heavy })) });
    await c.until(() => (c.workItem(a.id)?.decisions?.some(({ read }) => read === true) ? true : undefined));
    // The commit of the mark is held open, as a repository's slow pre-commit hook holds it: until it lands, the branch's head is the one the pull request carries and the inspection cleared, and the mark no commit holds yet still holds the merge, which no read of the open pull request makes at that head.
    const committing = heldGit(cleanups, stood.made.base, `[ "$1" = commit ] && case "$3" in *"took step"*) true ;; *) false ;; esac`);
    const ran = c.workItem(a.id)?.chain?.stages.length ?? 0;
    const step = c.workItem(a.id)?.steps?.[0]?.id ?? 0;
    const placed = vi.spyOn(d["changes"] as unknown as { inOrder: (order: string | null) => Promise<void> }, "inOrder");
    expect(await c.asked({ type: "markStepTaken", requestId: 3, workItemId: a.id, stepId: step })).toMatchObject({ type: "done" });
    await c.until(() => (committing.waiting() ? true : undefined));
    // A read that began before the mark has ended once two more have begun.
    const marked = views();
    await c.until(() => (views() >= marked + 2 ? true : undefined));
    expect([head(a.worktree), merges(stood.gh)]).toEqual([at, []]);
    committing.release();
    // The mark's commit carries the decision and the step too, which no inspector read, so the chain that rested at the end of its route runs it and the pull request stage, whose push carries the mark.
    const again = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.length > ran ? chain : undefined;
    });
    expect(again.stages.slice(ran).map(({ kind, state }) => [kind, state]).slice(-2)).toEqual([
      ["inspection", "finished"],
      ["pull-request", "finished"],
    ]);
    // Each step waited in the order of the work item's repository, the start after the mark's commit among them (#1981).
    expect(new Set(placed.mock.calls.map(([order]) => order))).toEqual(new Set(["PROJECT"]));
    const cleared = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s", `${at}..${cleared}`).split("\n").filter((line) => line !== "")).toContain(`chore: record that the person took step ${String(step)}`);
    expect([branchesOf(stood.remote).some((line) => line.endsWith(` ${cleared}`)), merges(stood.gh)]).toEqual([true, []]);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", cleared]]);
  });

  it("makes no merge where git cannot name the base the person chose as GitHub names it, as in a clone of two remotes neither named origin, and keeps the pull request it found with no sentence of a hold (scenario 9)", async () => {
    // The chain clears with no gh on its PATH, so its pull request stage stores no pull request, as a pane's chain leaves it.
    const stood = await delegated(cleanups, { world: mergedWork, gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    expect((await first.chain(a.id, "stopped")).says).toMatch(/^The pull request stage failed: no gh stands on the PATH/u);
    const at = head(a.worktree);
    first.socket.close();
    // A pane's session pushed the branch and opened the pull request. With two remotes, neither named origin, and the base on neither, github.ts#pushTarget names none, and every other arm of the merge passes: a cleared head into release/x, every check passed.
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    git(stood.made.repo, "remote", "rename", "origin", "fork");
    git(stood.made.repo, "remote", "add", "mirror", join(stood.made.base, "mirror.git"));
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("SQUASH"));
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    await c.until(() => (views() >= 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", base: "release/x", personHold: "local", heldForPerson: true });
    expect(c.workItem(a.id)?.pullRequest?.held).toMatch(/^Owlery cannot tell how GitHub names the base the person chose the merge into, as the clone has the remotes fork and mirror, none of them named origin/u);
    expect(c.workItem(a.id)?.state).toMatchObject({ is: "waiting", why: "merge" });
  });

  it("keeps on the pull request the hold of a merge GitHub refused across the watch's reads, asks that merge once with --match-head-commit at the head, asks it again once the checks changed, and clears the hold once it went through (scenario 9)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork });
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const create = stood.gh.calls().find((call) => call[1] === "create") ?? [];
    expect(create.slice(create.indexOf("--base"))).toEqual(["--base", "release/x"]);
    // The stand-in's own view says the pull request goes into main, whose hold is `mergeOwed`'s, until the case answers with a view into release/x, the base the person chose. The words of the hold of a refused merge are `merge-end.ts#openAfter`'s, and that a merge is asked again only once the head or the checks change is `pull-request-watch.ts#mergeTurn`'s, whose cases read them.
    const held = (): string | undefined => c.workItem(a.id)?.pullRequest?.held ?? undefined;
    const at = head(a.worktree);
    stood.gh.answer("merge", { err: "GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)\n", exit: 1 });
    stood.gh.answer("view", viewAt(at));
    const refused = `Owlery's merge did not go through: gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest). ${WATCH_ASKS_AGAIN}`;
    expect(await c.until(() => (held() === refused ? held() : undefined))).toBe(refused);
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const seen = views();
    await c.until(() => (views() >= seen + 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", at]]);
    expect(held()).toBe(refused);
    // One more check listed on the head changes the checks, so the merge is asked again, and the read after it says GitHub merged it.
    stood.gh.answer("merge", {});
    stood.gh.answer("view", viewAt(at, {}, ["build", "inspection"]));
    await c.until(() => (merges(stood.gh).length === 2 ? true : undefined));
    stood.gh.answer("view", viewAt(at, { state: "MERGED" }, ["build", "inspection"]));
    await c.until(() => (held() === undefined ? true : undefined));
  });

  it("merges nothing from the person's change away from the merge on, while its commit waits and the routing at the head still answers Merge Owlery, commits the person's next change, which nothing refuses, and closes no pull request the change leaves open (#393 scenario 32)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork });
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    // The stand-in's own view goes into main, so the watch holds the merge for the base until the case answers otherwise.
    const at = head(a.worktree);
    const routing = git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toContain("| Merge | Owlery |");
    // A hook that refuses every commit but the second change's keeps the first change stored, and the routing at the head as it stood. It stands to the case's end, so no try of the first change, one under way when the second is made among them, can be committed (issue #705).
    standIn(join(stood.made.repo, ".git", "hooks", "pre-commit"), `grep -qF '| Destination | stop before the pull request |' '${routing}' || exit 1`);
    onOwlChain(stood.made.repo);
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "pull-request" }, grounds: "The person merges this one." })).toEqual({ type: "done", requestId: 7 });
    // GitHub's view now holds every arm the merge reads but the person's choice: a cleared head into release/x, every check passed. That the stored route and not the routing at the head says whether the person chose the merge, and the hold `mergeOwed` gives where the person did not, are calls in `pull-request-watch.test.ts` and `pull-request-owed.test.ts`.
    stood.gh.answer("view", viewAt(at));
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const seen = views();
    await c.until(() => (views() >= seen + 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    expect(head(a.worktree)).toBe(at);
    // A change to stop at the branch, which the hook lets through, is committed, and the pull request it leaves open is read on and not closed.
    expect(await c.asked({ type: "changeRoute", requestId: 8, workItemId: a.id, route: { route: "whole", destination: "stop" }, grounds: "Keep the branch for now." })).toEqual({ type: "done", requestId: 8 });
    const moved = await c.until(() => (head(a.worktree) !== at ? head(a.worktree) : undefined));
    const text = git(a.worktree, "show", `${moved}:${routing}`);
    expect([text.includes("| Destination | stop before the pull request |"), text.includes("| Merge |")]).toEqual([true, false]);
    // The watch reads an open pull request whatever the route (`pull-request-watch.ts#watches`), and across its reads it calls gh to close nothing and merge nothing.
    stood.gh.answer("view", viewAt(moved));
    const later = views();
    await c.until(() => (views() >= later + 3 ? true : undefined));
    expect(stood.gh.calls().filter(([group, call]) => group === "pr" && (call === "close" || call === "merge"))).toEqual([]);
  });

  it("starts no chain again where the watch stores the merge while the change's commit runs: the commit stands, and the chain that rested at the end of its route rests on with no role started (#393 round 2, finding 1)", async () => {
    const noting = noted(roles({ proofer: clean }));
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: noting.adapter }, "pull-request");
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    const rests = await c.chain(a.id, "rested");
    expect([rests.says, rests.atEnd]).toEqual(["Pull request #1 is open.", true]);
    const at = head(a.worktree);
    // The hook holds the change's commit, past `routeCommitted`'s read of the pull request, until the case lets it go.
    const [started, go] = [join(stood.made.base, "hook-started"), join(stood.made.base, "hook-go")];
    standIn(join(stood.made.repo, ".git", "hooks", "pre-commit"), `touch '${started}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    onOwlChain(stood.made.repo);
    const before = noting.started.length;
    c.send({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." });
    await c.until(() => (existsSync(started) ? true : undefined));
    // The person merges the pull request on GitHub while the commit runs.
    stood.gh.answer("view", viewAt(at, { state: "MERGED", mergedAt: "2026-11-30T10:00:00Z" }));
    await c.until(() => (c.workItem(a.id)?.pullRequest?.state === "merged" ? true : undefined));
    writeFileSync(go, "");
    await c.until(() => (head(a.worktree) !== at ? true : undefined));
    // A wait that measures time on purpose: the chain the commit would start again would run within it.
    await pause(1500, "no chain started again after the merge");
    expect([git(a.worktree, "log", "--format=%s", `${at}..HEAD`).trim(), c.workItem(a.id)?.chain, noting.started.slice(before).map(({ role }) => role?.role)]).toEqual(["chore: record the person's change of the work item's route", rests, []]);
  });

  it("commits at once the person's change in the work item's view to the merge, of a work item whose routing a commit on the branch, as a pane's session can make one, wrote Merge Owlery into: the chain that rested starts again and runs the inspection again on the head the commit made, the watch merges nothing while it runs, and merges it once that inspection clears (scenario 9; #393 scenarios 4 and 12)", async () => {
    // The inspector of the second run waits in its session until the case lets it answer, so the case reads the watch between the commit and the inspection.
    let inspections = 0;
    let release = (): void => undefined;
    const inspecting = new Promise<void>((resolve) => {
      release = resolve;
    });
    const inspector = (): Promise<void> | undefined => {
      inspections += 1;
      return inspections === 2 ? inspecting : undefined;
    };
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" ? inspector() : undefined) }) }, "pull-request");
    const a = stood.workItems[0]!;
    const name = "1795388700-merged-work";
    write(a.worktree, `agentory/threads/${name}/routing.md`, routingText(name, branchOf(a), TODAY, null, { route: "whole", destination: "merge", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const at = head(a.worktree);
    expect(git(a.worktree, "show", `${at}:agentory/threads/${name}/routing.md`)).toContain("| Merge | Owlery |");
    // GitHub's view holds every arm the merge reads but the person's choice: a cleared head into release/x, every check passed. The hold of the routing's Merge Owlery where the person chose to open the pull request is a call in `pull-request-watch.test.ts` and `pull-request-owed.test.ts`, and the merge it holds across the watch's reads stands end to end in the first reads of the case that sends no merge while the person's change of the route to the merge is stored.
    stood.gh.answer("view", viewAt(at));
    // The person's own answer in the window grants the merge, though the routing's rows already answer Merge Owlery: nothing runs in the worktree, so the change is committed at the message. The view reads the base against the clone's default branch, as the form's plan does, which the remote's HEAD names.
    onOwlChain(stood.made.repo);
    git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "merge" }, grounds: "Merge it once it is green." })).toEqual({ type: "done", requestId: 7 });
    // The routing's commit after the cleared commit owes the inspection on it, so the chain starts again and its inspector waits. The watch reads no pull request of a running chain, and merges nothing meanwhile, though GitHub's view now names the head the change made.
    await c.until(() => (inspections === 2 ? true : undefined));
    const moved = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s%n%n%b", `${at}..${moved}`).trim()).toBe(`chore: record the person's change of the work item's route\n\nAICD-Routing: ${name}`);
    expect(git(a.worktree, "show", "--name-only", "--format=", moved).trim()).toBe(`agentory/threads/${name}/routing.md`);
    expect(c.workItem(a.id)?.chain?.state).toBe("running");
    stood.gh.answer("view", viewAt(moved));
    // A `readLists` makes every watched pull request due, and its `done` comes once the watch's turn that reads them has ended: none merges while the chain runs.
    expect(await c.asked({ type: "readLists", requestId: 8 })).toEqual({ type: "done", requestId: 8 });
    expect(merges(stood.gh)).toEqual([]);
    // The inspection the chain ran again clears the head the change moved to, and the watch merges.
    release();
    const rested = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.filter(({ kind }) => kind === "inspection").length === 2 ? chain : undefined;
    });
    expect(rested.stages.slice(-2).map(({ kind, state }) => [kind, state])).toEqual([["inspection", "finished"], ["pull-request", "finished"]]);
    const cleared = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s", `${moved}..${cleared}`).trim()).toBe("chore: record the inspector's verdict");
    expect(git(a.worktree, "show", `${cleared}:agentory/threads/${name}/inspection.md`)).toContain(`${moved} against`);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", cleared]]);
    // GitHub then says it merged, and the watch keeps it so and reads it no more.
    stood.gh.answer("view", viewAt(cleared, { state: "MERGED", mergedAt: "2026-11-30T10:00:00Z" }));
    await c.until(() => (c.workItem(a.id)?.pullRequest?.state === "merged" ? true : undefined));
  });

  it("sends no merge while the person's change of the route to the merge is stored and its commit is owed, nor where the chain that commit starts again runs by the time a read of the watch would merge, and merges once the inspection that chain runs clears the head the commit made (#705, Scope item 10)", async () => {
    // The inspector of the second run waits in its session until the case lets it answer, so the chain runs while the case reads the watch.
    let inspections = 0;
    let release = (): void => undefined;
    const inspecting = new Promise<void>((resolve) => {
      release = resolve;
    });
    const inspector = (): Promise<void> | undefined => {
      inspections += 1;
      return inspections === 2 ? inspecting : undefined;
    };
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" ? inspector() : undefined) }) }, "pull-request");
    const a = stood.workItems[0]!;
    const name = "1795388700-merged-work";
    write(a.worktree, `agentory/threads/${name}/routing.md`, routingText(name, branchOf(a), TODAY, null, { route: "whole", destination: "merge", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const at = head(a.worktree);
    // GitHub's view holds every arm the merge reads but the person's choice: a cleared head into release/x, every check passed.
    stood.gh.answer("view", viewAt(at));
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const seen = views();
    await c.until(() => (views() >= seen + 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    // The hook holds the commit of the person's change until the case lets it go, so the change stays stored with its commit owed.
    const [started, go] = [join(stood.made.base, "hook-started"), join(stood.made.base, "hook-go")];
    standIn(join(stood.made.repo, ".git", "hooks", "pre-commit"), `touch '${started}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    onOwlChain(stood.made.repo);
    git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "merge" }, grounds: "Merge it once it is green." })).toEqual({ type: "done", requestId: 7 });
    await c.until(() => (existsSync(started) ? true : undefined));
    // The stored change grants the merge at the head the inspection cleared, and the watch reads the pull request at each turn: it merges nothing before the change's commit lands.
    const owed = views();
    await c.until(() => (views() >= owed + 3 ? true : undefined));
    expect([merges(stood.gh), head(a.worktree)]).toEqual([[], at]);
    // The watch's next read is held at its call for the repository's facts, after it read the head, the routing and the inspection there; the change's commit then lands, and the chain it starts again runs its inspection.
    stood.gh.answer("repo", { held: true });
    await c.until(() => (stood.gh.calls().some((_, index) => stood.gh.heldBy(index + 1) !== null) ? true : undefined));
    writeFileSync(go, "");
    await c.until(() => (inspections === 2 ? true : undefined));
    const moved = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s", `${at}..${moved}`).trim()).toBe("chore: record the person's change of the work item's route");
    stood.gh.release("repo");
    // A `readLists` makes every watched pull request due, and its `done` comes once the turn under way and the one after it have ended; neither merges while the chain runs.
    expect(await c.asked({ type: "readLists", requestId: 8 })).toEqual({ type: "done", requestId: 8 });
    expect(merges(stood.gh)).toEqual([]);
    // The inspection the chain ran again clears the head the change moved to, and the watch merges at the head the chain cleared.
    release();
    await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.filter(({ kind }) => kind === "inspection").length === 2 ? true : undefined;
    });
    const cleared = head(a.worktree);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", cleared]]);
  });

  it("sends no merge from a read of the watch that took the head before the person's change of the route was committed, where its reads end after the commit cleared the change and before the chain that commit starts again runs (#705, Scope item 10)", async () => {
    // The inspector of the second run waits in its session until the case lets it answer.
    let inspections = 0;
    let release = (): void => undefined;
    const inspecting = new Promise<void>((resolve) => {
      release = resolve;
    });
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" && ++inspections === 2 ? inspecting : undefined) }) }, "pull-request");
    const a = stood.workItems[0]!;
    const name = "1795388700-merged-work";
    write(a.worktree, `agentory/threads/${name}/routing.md`, routingText(name, branchOf(a), TODAY, null, { route: "whole", destination: "merge", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const at = head(a.worktree);
    stood.gh.answer("view", viewAt(at));
    // The hook holds the commit of the person's change, so the change stays stored with its commit owed while a read of the watch starts.
    const [started, go] = [join(stood.made.base, "hook-started"), join(stood.made.base, "hook-go")];
    standIn(join(stood.made.repo, ".git", "hooks", "pre-commit"), `touch '${started}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    onOwlChain(stood.made.repo);
    git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "merge" }, grounds: "Merge it once it is green." })).toEqual({ type: "done", requestId: 7 });
    await c.until(() => (existsSync(started) ? true : undefined));
    // A read of the watch is held at its call for the repository's facts, after it read the head before the commit, the routing and the inspection there.
    stood.gh.answer("repo", { held: true });
    await c.until(() => (stood.gh.calls().some((_, index) => stood.gh.heldBy(index + 1) !== null) ? true : undefined));
    // The chain the commit starts again is held at the count of its branch's commits, which only the start's check reads, so the change is cleared and no chain runs.
    const restart = heldGit(cleanups, stood.made.base, '[ "$1" = rev-list ] && [ "$2" = --count ] && case "$3" in *..refs/heads/*) true ;; *) false ;; esac');
    writeFileSync(go, "");
    await c.until(() => (restart.waiting() ? true : undefined));
    const moved = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s", `${at}..${moved}`).trim()).toBe("chore: record the person's change of the work item's route");
    // The held read ends in that span; the head it took is no longer the branch's, and it sends no merge, nor does the turn after it.
    stood.gh.release("repo");
    expect(await c.asked({ type: "readLists", requestId: 8 })).toEqual({ type: "done", requestId: 8 });
    expect(merges(stood.gh)).toEqual([]);
    // The chain then starts, its inspection clears the head the change moved to, and the watch merges at the head the chain cleared.
    restart.release();
    await c.until(() => (inspections === 2 ? true : undefined));
    release();
    await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.filter(({ kind }) => kind === "inspection").length === 2 ? true : undefined;
    });
    const cleared = head(a.worktree);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", cleared]]);
  });

  it("holds the merge the person chose in the form of a pull request a pane's session opened from a branch the orchestrator judged direct: the judgment keeps Merge Owlery, no inspection is cleared at the pull request's head, and Owlery says so on the pull request and merges nothing", async () => {
    const looks = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```aicd\nroute: direct\ngrounds: Done is the person's eye.\nlook: Read the greeting.\n```\n" : judges(prompt));
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean, orchestrator: looks }) }, "merge", "left");
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.says).toBe(reviewedSays(0));
    expect(kinds(chain)).toEqual([["route", "finished"]]);
    const at = head(a.worktree);
    const directory = git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md"))?.replace(/\/routing\.md$/u, "") ?? "";
    expect(routeRows(git(a.worktree, "show", `HEAD:${directory}/routing.md`))).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "open the pull request", merge: "Owlery", left: { judged: { grounds: "Done is the person's eye." } } });
    expect(readDecisionRecord(git(a.worktree, "show", `HEAD:${directory}/decisions.md`)).steps.map(({ how, state }) => [how, state])).toEqual([["Read the greeting.", "left"]]);
    // A pane's session pushed the branch and opened the pull request, whose every check passed into release/x, the base the person chose.
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("SQUASH"));
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    expect(await c.until(() => c.workItem(a.id)?.pullRequest?.held ?? undefined)).toBe("No inspection is cleared at the pull request's head, so Owlery does not merge it.");
    expect(merges(stood.gh)).toEqual([]);
  });

  it("finds gh on the PATH of the broad gate's environment where the daemon's options name none", async () => {
    const made = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    await made.d.close();
    const late = await client(await made.start({ gh: undefined, gateEnv: { PATH: `${dirname(made.gh.gh[0])}:${process.env.PATH ?? "/usr/bin:/bin"}` } }), cleanups);
    await late.message("ready");
    const a = made.workItems[0]!;
    expect(await late.startChain(a.id)).toBe("done");
    expect((await late.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    expect(made.gh.calls().map((call) => call[1])).toEqual(["list", "list", "create", "view"]);
  });
});
