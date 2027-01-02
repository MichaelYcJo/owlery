// layer: daemon
// The pull request stage of a work item's chain, which pushes a cleared
// branch and opens its pull request. Every session runs on the fake adapter,
// on a temporary repository, with a bare remote and a stand-in for `gh`, and
// no case starts an agent or a pane. What `sendHead` refuses of a push and of
// each answer of `gh` stands in `pull-request-send-head.test.ts`, a change of
// the route stored while a pane of the work item works in
// `chain-pane.test.ts`, and the watch's merge of a pull request the person
// delegated in `chain-pull-request-merge.test.ts`: a case here holds the order
// of the stage's reads and of the watch's beside it, the push, the calls of
// `gh` and the store.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import type { DaemonOptions } from "../src/daemon/daemon";
import { BACK_CLOSE, BACK_OPEN, backSection } from "../src/daemon/github";
import { pathSection } from "../src/daemon/path-section";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import type { Usage } from "../src/shared/protocol-ledger";
import { composeBack } from "../src/shared/inspection-sheet";
import { clean, roles, roundRecord, runSection } from "./chain-roles";
import { GATE_GIVEN, PULL_REQUEST_URL, client, heldGit, standing, stageWorld } from "./chain-run";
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
    // A git first on the stage's PATH that commits in the worktree named in the file `at` just before it pushes, as a person's terminal could. The push itself starts in the main checkout.
    const shims = mkdtempSync(join(tmpdir(), "owlery-git-shim-"));
    cleanups.push(() => rmSync(shims, { recursive: true, force: true }));
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    standIn(join(shims, "git"), `if [ "$1" = push ]; then "${real}" -C "$(cat '${join(shims, "at")}')" commit --quiet --allow-empty -m "feat: a commit after the check"; fi\nexec "${real}" "$@"`);
    const { c, workItems, remote } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), gateEnv: { PATH: `${shims}:${process.env.PATH ?? "/usr/bin:/bin"}` } });
    const a = workItems[0]!;
    writeFileSync(join(shims, "at"), a.worktree);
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
    // The path of the work stands last, as the window is sent it (#724, H4).
    const path = await c.asked({ type: "readPath", requestId: 4, workItemId: a.id });
    const drawn = path.type === "path" ? pathSection(path.path) : null;
    expect(drawn).toContain("2 reviews, 1 problem found, inspection cleared</summary>");
    expect(body.endsWith(`\n\n${drawn ?? ""}\n`)).toBe(true);
    // The back the body holds says the chain's two rounds, the fix of round 1's finding, and each stage that ran with its cost.
    const fix = git(a.worktree, "log", "--format=%H", "--grep=^fix: ", "-1").trim().slice(0, 7);
    expect(back).toContain(`\n- 1. The greeting of line 1 misses its full stop. \`feature.txt:1\`. must. Fixed in \`${fix}\`.\n`);
    expect(back).toContain("\nThe review rounds caught 1 defect that was fixed before the inspection. Findings by round: 1, 0.\n");
    expect(back.split("\n").filter((line) => line.startsWith("| ")).map((line) => line.split(" | ")[0])).toEqual(["| Stage", "| Round 1", "| Fix pass on round 1", "| Round 2", "| Broad gate", "| Inspector"]);
    expect(back).toContain("\n| Inspector | | | under 1 min | 1,000 / 200 | 3,000 / 400 | $0.25 converted | |\n");
    expect(back).toContain("\nThe chain's stages cost $1.00 converted. A converted cost is the usage priced at API prices, and it is not a charge.\n");
  });

  it("updates the open pull request of a branch cleared again at a later head, and opens no second one: it replaces the inspection section and the back's section of the body gh listed, adds the path's section below them and keeps a person's lines around them, and names the new cleared commit", async () => {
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
    // The path is the one the window is sent, and stands below the sheet, since the edited body held none.
    const path = await c.asked({ type: "readPath", requestId: 5, workItemId: a.id });
    const drawn = path.type === "path" ? pathSection(path.path) : null;
    expect(drawn).toContain("2 reviews, ");
    expect(body).toBe(`A person's line above.\n\n${sectionOf(newestBlock(a.worktree))}\n\n${back}\n\n${drawn ?? ""}\n\nA person's line below.\n`);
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
