// layer: pty
// The pull request stage of a work item's chain, which pushes a cleared
// branch and opens its pull request, and the watch's merge of a pull request
// whose work item delegated it. Every session runs on the fake adapter,
// on a temporary repository, with a bare remote and a stand-in for `gh`, and
// no case starts an agent.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { heavyUnreadSays, ignoredSentSays, reviewedSays, stoppedSays } from "../src/daemon/chain/says";
import { routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withDecision, withStep } from "../src/daemon/decision-record-text";
import { routeRows } from "../src/daemon/routing-declaration";
import type { DaemonOptions } from "../src/daemon/daemon";
import { BACK_CLOSE, BACK_OPEN, backSection, createPullRequest, ghEnvironment, viewPullRequest } from "../src/daemon/github";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import type { Usage } from "../src/shared/protocol-ledger";
import { composeBack } from "../src/shared/inspection-sheet";
import { clean, deferBlock, givenSettlement, judges, noted, roles, roundRecord, runSection, settlementBlock } from "./chain-roles";
import { PULL_REQUEST_URL, bareRemote, client, ghStandIn, heldGit, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { branchOf, git, writeStore } from "./repositories";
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
    const blocks = git(worktree, "show", `HEAD:${INSPECTION}`).match(/^```iadd\n(?:.*\n)*?```$/gmu) ?? [];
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
    const { c, workItems, made, gh } = await standing(cleanups, ["Rebased work"], { roleAdapter: roles({ inspector: (given) => (targets.push(given.target), runSection(given)) }) });
    const a = workItems[0]!;
    expect(a.baseBranch).toBe("main");
    // The records of a first round that a pane's chain ran against another base: the routing, and round 1 with no finding, whose target names `release/x`.
    git(made.repo, "branch", "release/x", "main");
    const directory = "agentory/threads/1795388700-rebased-work";
    write(a.worktree, `${directory}/routing.md`, routingText("1795388700-rebased-work", branchOf(a), TODAY));
    const routed = commitAll(a.worktree, "chore: declare the work item's routing");
    write(a.worktree, `${directory}/trail/rounds/round-1.md`, roundRecord("# Review round 1: 1795388700-rebased-work", `${routed} against release/x`));
    const gate = commitAll(a.worktree, "chore: record review round 1");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(targets).toEqual([`${gate} against release/x`]);
    const create = gh.calls().find((call) => call[1] === "create") ?? [];
    expect(create.slice(create.indexOf("--base"))).toEqual(["--base", "release/x"]);
  });

  it("pushes the cleared branch to its remote and opens its pull request through gh: a list, a create with the branch, the base, the title and a body that opens with the inspection section, then a view; the work item carries the pull request, the stage commits nothing, and the chain rests with the pull request's number", async () => {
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
    expect(calls.map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr create", "pr view"]);
    expect(calls[0]).toEqual(["pr", "list", "--head", a.branch, "--state", "open", "--json", "number,url,headRefOid,body"]);
    const file = calls[1]?.[calls[1].indexOf("--body-file") + 1] ?? "";
    expect(calls[1]).toEqual(["pr", "create", "--head", a.branch, "--title", "Cleared work", "--body-file", file, "--base", "main"]);
    expect(calls[2]).toEqual(["pr", "view", PULL_REQUEST_URL, "--json", "number,url,state,isDraft,headRefOid,baseRefName,mergedAt,statusCheckRollup,mergeable,mergeStateStatus"]);
    // gh asks nothing and colours nothing.
    expect(gh.environments()).toEqual(["1 1", "1 1", "1 1"]);
    // The body's file was the daemon's, outside the worktree, and is gone once the stage ended.
    expect(file.startsWith(a.worktree)).toBe(false);
    expect(existsSync(file)).toBe(false);
    const body = gh.bodies()[1] ?? "";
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
    expect(back).toContain("\n| Inspector | | | under 1 min | 1,000 / 200 | 3,000 / 400 | $0.25 converted |\n");
    expect(back).toContain("\nThe chain's stages cost $1.00 converted. A converted cost is the usage priced at API prices, and it is not a charge.\n");
  });

  it("updates the open pull request of a branch cleared again at a later head, and opens no second one: it replaces the inspection section and the back's section of the body gh listed and keeps a person's lines around them, and names the new cleared commit", async () => {
    const { c, workItems, remote, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const first = gh.bodies()[1] ?? "";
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
    expect(gh.calls().slice(before).map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr edit", "pr view"]);
    const file = gh.calls()[before + 1]?.at(-1) ?? "";
    expect(gh.calls()[before + 1]).toEqual(["pr", "edit", PULL_REQUEST_URL, "--body-file", file]);
    const body = gh.bodies()[before + 1] ?? "";
    const records = await c.asked({ type: "readBackRecords", requestId: 3, workItemId: a.id });
    const ledger = await c.asked({ type: "readLedger", requestId: 4, workItemId: a.id });
    if (records.type !== "backRecords" || ledger.type !== "ledger") throw new Error(`the daemon answered ${records.type} and ${ledger.type}`);
    const back = backSection(composeBack(records.records, ledger.entries, ledger.unread), DIRECTORY);
    expect(body).toBe(`A person's line above.\n\n${sectionOf(newestBlock(a.worktree))}\n\n${back}\n\nA person's line below.\n`);
    // The new back holds the round run after the first inspection.
    expect(back).toContain("\n### Round 2, on `");
    expect(back).not.toBe(firstBack);
    expect(newestBlock(a.worktree)).toContain(`target: ${cleared} against main\n`);
    expect(newestBlock(a.worktree)).not.toBe(firstBlock);
    expect(first).not.toBe(body);
    expect(branchesOf(remote)).toEqual([`${a.branch} ${at}`]);
    expect(chain.says).toBe(`Pull request #1 carries the inspection at ${cleared.slice(0, 7)}.`);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", head: earlier, pushed: at });
    expect(kinds(chain).slice(-4)).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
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
    expect(gh.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr create", "pr view", "pr view"]);
  });

  it("runs no stage and calls no gh where the stored pull request was pushed at the branch's head", async () => {
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    const calls = gh.calls().length;
    const second = await again(c, a.id, "rested");
    expect([second.says, second.stages]).toEqual([chain.says, chain.stages]);
    expect(gh.calls()).toHaveLength(calls);
  });

  it("opens no pull request and pushes nothing where the chain ends without an inspection: a failed broad gate, an inspector that withholds, an inspector that answers `undecided` where none was offered, past the ceiling of rulings, and a cleared chain whose routing stops before the pull request", async () => {
    const failed = await standing(cleanups, ["Cleared work"], { roleAdapter: roles({ proofer: clean }), gate: "false" });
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

  it("pushes nothing more and calls gh no more where a branch cleared once, whose pull request is open, rests at a later head with no inspection: a failed broad gate, an inspector that withholds, and an inspector that answers `undecided` where none was offered, past the ceiling of rulings", async () => {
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
      expect(stood.gh.calls().map((call) => call[1]), ends).toEqual(["list", "create", "view"]);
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

  it("stops the chain where gh fails at the list and at the create, with a sentence that names the stage and gives what gh said, commits nothing and keeps the pull request as it was, and runs the stage alone at the next start once gh answers", async () => {
    await failing({}, ({ gh }) => gh.answer("list", { err: "To get started with GitHub CLI, please run:  gh auth login\nmore\n", exit: 4 }), /^The pull request stage failed: gh pr list exited with code 4: To get started with GitHub CLI, please run: {2}gh auth login\.$/u);
    const create = await failing({}, ({ gh }) => gh.answer("create", { err: "\npull request create failed: GraphQL: Head sha can't be blank\n", exit: 1 }), /^The pull request stage failed: gh pr create exited with code 1: pull request create failed: GraphQL: Head sha can't be blank\.$/u);
    // Once gh answers, a start runs the stage again, and no round, no gate and no inspection.
    create.gh.answer("create", {});
    const a = create.workItems[0]!;
    const chain = await again(create.c, a.id, "rested");
    expect(kinds(chain)).toEqual([["pull-request", "failed"], ["pull-request", "finished"]]);
    expect(chain.says).toBe("Pull request #1 is open.");
    expect(create.c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", pushed: head(a.worktree) });
    expect(create.gh.calls().map((call) => call[1])).toEqual(["list", "create", "list", "create", "view"]);
  });

  it("stops the chain where the push fails, with a sentence that names the stage and says why, commits nothing, keeps the pull request as it was and calls no gh: a push the remote refuses, a branch of the remote another clone moved, and a clone whose remotes name none to push to", async () => {
    const refused = await failing({}, ({ remote }) => standIn(join(remote, "hooks", "pre-receive"), "echo 'the branch is refused here'\nexit 1"), /^The pull request stage failed: git push to origin failed: remote: the branch is refused here\.$/u);
    expect(branchesOf(refused.remote)).toEqual([]);
    expect(refused.gh.calls()).toEqual([]);
    // A second clone moved the remote's branch: git prints its `To <address>` line first, and the sentence holds the line that says why.
    let moved = "";
    const behind = await failing(
      {},
      ({ made, workItems }) => {
        moved = git(made.repo, "commit-tree", "main^{tree}", "-p", "main", "-m", "feat: pushed from another clone").trim();
        git(made.repo, "push", "--quiet", "origin", `${moved}:refs/heads/${workItems[0]!.branch}`);
      },
      /^The pull request stage failed: git push to origin failed: ! \[rejected\] .*\((?:fetch first|non-fast-forward)\)\.$/u,
    );
    expect(branchesOf(behind.remote)).toEqual([`${behind.workItems[0]!.branch} ${moved}`]);
    expect(behind.gh.calls()).toEqual([]);
    const remotes = await failing(
      {},
      ({ made }) => {
        git(made.repo, "remote", "rename", "origin", "upstream");
        bareRemote(made.base, made.repo, "fork");
      },
      /^The pull request stage failed: the clone has the remotes fork and upstream, none of them named origin, and the work item's base branch main is on none of them, so Owlery cannot tell which to push to\.$/u,
    );
    expect(remotes.gh.calls()).toEqual([]);
  });

  it("stops the chain where gh lists what the stage does not take, with a sentence that names the stage and says why, commits nothing, keeps the pull request as it was and calls gh no more after the list: two open pull requests of the branch, and a listed body with two inspection sections and one with two sections of the back", async () => {
    const several = await failing({}, ({ gh }) => gh.answer("list", { out: JSON.stringify([3, 5].map((number) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefOid: "a".repeat(40), body: "" }))) }), /^The pull request stage failed: the branch has the open pull requests #3, #5, and Owlery opens or updates one\.$/u);
    expect(several.gh.calls().map((call) => call[1])).toEqual(["list"]);
    const twice = await failing({}, ({ gh }) => gh.answer("list", { out: JSON.stringify([{ number: 4, url: "https://github.com/owner/project/pull/4", headRefOid: "a".repeat(40), body: "<!-- owlery:inspection -->\nx\n<!-- owlery:inspection -->\n<!-- /owlery:inspection -->\n" }]) }), /^The pull request stage failed: the body of pull request #4 holds 2 `<!-- owlery:inspection -->` lines, and Owlery replaces one inspection section\.$/u);
    expect(twice.gh.calls().map((call) => call[1])).toEqual(["list"]);
    const twiceBack = await failing({}, ({ gh }) => gh.answer("list", { out: JSON.stringify([{ number: 4, url: "https://github.com/owner/project/pull/4", headRefOid: "a".repeat(40), body: "<!-- owlery:inspection -->\nx\n<!-- /owlery:inspection -->\n<!-- owlery:back -->\n<!-- owlery:back -->\n<!-- /owlery:back -->\n" }]) }), /^The pull request stage failed: the body of pull request #4 holds 2 `<!-- owlery:back -->` lines, and Owlery replaces one section of the inspection sheet\.$/u);
    expect(twiceBack.gh.calls().map((call) => call[1])).toEqual(["list"]);
  });

  it("stops the chain where an answer of gh does not read, with a sentence that names the stage and the call, commits nothing and keeps the pull request as it was: at the list, at the create and at the view", async () => {
    // The list's answer stops the stage end to end: nothing is committed, and the work item holds no pull request.
    await failing({}, ({ gh }) => gh.answer("list", { out: "Showing 0 of 0 pull requests\n" }), /^The pull request stage failed: gh pr list printed no list Owlery reads\.$/u);
    // The create's and the view's answers are read by the calls the stage makes (`github.ts#createPullRequest`, `#viewPullRequest`), of the stand-in for gh, with the sentence the stage stops with.
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-gh-call-")));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    const gh = ghStandIn(cleanups, folder);
    const cli = { gh: gh.gh, env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: folder, limitMs: 10_000 };
    const stops = async (call: () => Promise<unknown>): Promise<string> => {
      try {
        await call();
      } catch (error) {
        return stoppedSays("pull-request", 1, error instanceof Error ? error.message : String(error));
      }
      return "read";
    };
    const bodyFile = join(folder, "body.md");
    writeFileSync(bodyFile, "A body.\n");
    gh.answer("create", { out: "Creating pull request\n" });
    expect(await stops(() => createPullRequest(cli, { branch: "owlery/cleared-work", base: "main", title: "Cleared work", bodyFile }))).toBe("The pull request stage failed: gh pr create printed no address of a pull request.");
    gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "QUEUED", headRefOid: "a".repeat(40) }) });
    expect(await stops(() => viewPullRequest(cli, PULL_REQUEST_URL))).toBe("The pull request stage failed: gh pr view printed no pull request Owlery reads.");
    expect(gh.calls().map((call) => call[1])).toEqual(["create", "view"]);
  });

  it("stops the chain where gh never ends, with a sentence that names the stage and the bound, commits nothing and keeps the pull request as it was: gh that ends at the signal, and gh that ignores it", async () => {
    // The stand-in sleeps 30 seconds, so a stage that ends sooner ended it: by the signal, and by the kill 2 seconds after it where the signal is ignored. The limit leaves a busy machine the time to start the stand-in's shell.
    for (const answer of [{ hangs: true }, { stubborn: true }]) {
      const began = Date.now();
      const hangs = await failing({ githubLimitMs: 2000 }, ({ gh }) => gh.answer("list", answer), /^The pull request stage failed: gh pr list did not end within 2 seconds and was stopped\.$/u);
      expect(Date.now() - began, JSON.stringify(answer)).toBeLessThan(25_000);
      expect(hangs.gh.calls().map((call) => call[1])).toEqual(["list"]);
    }
  });

  it("stops the stage, pushes nothing and calls no gh where the worktree's head moved after the records were read", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const a = stood.workItems[0]!;
    // The order reads routing.md at each step, and at the commit that holds the verdict it reads it first for the step `cleared` and the pull request stage second: that second read waits until the case has committed.
    const seen = join(stood.made.base, "routing-read");
    const held = heldGit(cleanups, stood.made.base, `[ "$1" = show ] && case "$2" in *routing.md) git cat-file -e "\${2%%:*}:${INSPECTION}" 2>/dev/null && if [ -e '${seen}' ]; then true; else touch '${seen}'; false; fi ;; *) false ;; esac`);
    expect(await stood.c.startChain(a.id)).toBe("done");
    await stood.c.until(() => (held.waiting() ? true : undefined));
    const cleared = head(a.worktree);
    write(a.worktree, "late.txt", "A commit that lands while the stage reads.\n");
    held.release();
    const moved = commitAll(a.worktree, "feat: land late");
    const chain = await stood.c.chain(a.id, "stopped");
    expect(chain.says).toBe(`The pull request stage failed: the worktree's head moved from ${cleared.slice(0, 7)} to ${moved.slice(0, 7)} while Owlery read the records.`);
    expect([stood.gh.calls(), branchesOf(stood.remote)]).toEqual([[], []]);
  });

  it("pushes nothing and calls no gh where a commit of the branch carries a path the repository's ignore rules ignore, as a `.env` added with --force, though a later commit removes it, and stops the stage naming the path (#55, Scope item 12, scenario 11)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const a = stood.workItems[0]!;
    write(a.worktree, ".gitignore", ".env\n");
    write(a.worktree, ".env", "TOKEN=secret\n");
    git(a.worktree, "add", "--force", ".gitignore", ".env");
    git(a.worktree, "commit", "--quiet", "-m", "chore: keep the token");
    // The branch's net change holds no `.env`, and a push still sends the commit that does.
    git(a.worktree, "rm", "--quiet", "--cached", ".env");
    git(a.worktree, "commit", "--quiet", "-m", "chore: untrack the token");
    expect(await stood.c.startChain(a.id)).toBe("done");
    const chain = await stood.c.chain(a.id, "stopped");
    expect(chain.says).toBe(`The pull request stage failed: ${ignoredSentSays(".env").replace(/^The/u, "the")}`);
    expect(chain.stages.at(-1)).toMatchObject({ kind: "pull-request", state: "failed" });
    expect([stood.gh.calls(), branchesOf(stood.remote)]).toEqual([[], []]);
  });

  /**
   * A work item `Merged work` whose stored route is the whole Owl Chain, or
   * the route given, with the merge into its base, or the destination given, and whose base is
   * `release/x`, a branch the default patterns do not match: the daemon
   * `standing` started is closed, the store is given the route and the
   * base, and a daemon started again writes them into the routing at the
   * chain's first start, so round 1 targets `release/x` and `Merge` answers
   * `Owlery` where the destination is the merge.
   */
  const delegated = async (options: Partial<DaemonOptions>, destination = "merge", route = "whole") => {
    const stood = await standing(cleanups, ["Merged work"], { roleAdapter: roles({ proofer: clean }), ...options });
    await stood.d.close();
    git(stood.made.repo, "branch", "release/x", "main");
    // A daemon that changed nothing wrote no store of its own, and reads the work items `standing` listed.
    const file = join(stood.runDir, "repositories.json");
    if (!existsSync(file)) writeStore(stood.runDir, stood.made.repo, stood.workItems);
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    const [repository] = stored.repositories;
    repository!.workItems[0] = { ...repository!.workItems[0], baseBranch: "release/x", route: { route, destination, answeredAt: NOW } };
    writeFileSync(file, JSON.stringify(stored), { mode: 0o600 });
    return stood;
  };
  /** What gh pr view answers for the pull request at the head given, into `release/x`, each check named passed, `inspection` alone where none are named. */
  const viewAt = (at: string, more: Record<string, unknown> = {}, names = ["inspection"]) => ({ out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "release/x", mergedAt: null, statusCheckRollup: names.map((name) => ({ __typename: "CheckRun", name, status: "COMPLETED", conclusion: "SUCCESS", detailsUrl: null })), ...more }) });
  /** Puts the repository whose main checkout is `repo` on the Owl Chain, as the window reads it at a change of a work item's route. */
  const onOwlChain = (repo: string): void => {
    mkdirSync(join(repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
  };
  /** The calls of `gh pr merge` the stand-in noted. */
  const merges = (gh: { calls: () => string[][] }): string[][] => gh.calls().filter(([group, call]) => group === "pr" && call === "merge");

  it("merges, with no client connected, the cleared pull request a pane's session opened into a base the person does not merge: it finds it through gh pr list, merges it once with the repository's default method and --match-head-commit at the head it read the inspection at, and keeps it as merged (scenario 9)", async () => {
    // The chain clears with no gh on its PATH, so its pull request stage stores no pull request, as a pane's chain leaves it.
    const stood = await delegated({ gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    expect((await first.chain(a.id, "stopped")).says).toMatch(/^The pull request stage failed: no gh stands on the PATH/u);
    const at = head(a.worktree);
    const routing = git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toContain("| Merge | Owlery |");
    first.socket.close();
    // A pane's session opened the pull request, and the repository's merge button offers merge commits first.
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", { out: JSON.stringify({ defaultBranchRef: { name: "main" }, viewerDefaultMergeMethod: "MERGE" }) });
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 200 });
    await until(() => (merges(stood.gh).length > 0 ? true : undefined), "the watch's merge", { read: () => stood.gh.calls() });
    stood.gh.answer("view", viewAt(at, { state: "MERGED", mergedAt: "2026-11-29T10:00:00Z" }));
    expect(stood.gh.calls().slice(0, 4).map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr view", "repo view", "pr merge"]);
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

  it("holds the merge the person delegated while the work item's record holds a heavy decision the person's last look does not hold, or a step left, says so on the pull request, runs the inspection and the pull request stage again once the step is marked taken, whose commit owes the inspection again, and merges at the head they pushed once the look holds the decision (#55, Scope item 10, scenarios 9 and 10)", async () => {
    const stood = await delegated({});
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
    const held = (): string | undefined => c.workItem(a.id)?.pullRequest?.held ?? undefined;
    expect(await c.until(() => (held() === heavyUnreadSays ? held() : undefined))).toBe(heavyUnreadSays);
    // The person reads the decision, and the step still holds the merge.
    c.send({ type: "looked" });
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const seen = views();
    await c.until(() => (views() >= seen + 2 ? true : undefined));
    expect([held(), merges(stood.gh)]).toEqual([heavyUnreadSays, []]);
    // The commit of the mark is held open, as a repository's slow pre-commit hook holds it: until it lands, the branch's head is the one the pull request carries and the inspection cleared, and the mark no commit holds yet still holds the merge, which no read of the open pull request makes at that head.
    const committing = heldGit(cleanups, stood.made.base, `[ "$1" = commit ] && case "$3" in *"took step"*) true ;; *) false ;; esac`);
    const ran = c.workItem(a.id)?.chain?.stages.length ?? 0;
    const step = c.workItem(a.id)?.steps?.[0]?.id ?? 0;
    expect(await c.asked({ type: "markStepTaken", requestId: 3, workItemId: a.id, stepId: step })).toMatchObject({ type: "done" });
    await c.until(() => (committing.waiting() ? true : undefined));
    // A read that began before the mark has ended once two more have begun.
    const marked = views();
    await c.until(() => (views() >= marked + 2 ? true : undefined));
    expect([head(a.worktree), held(), merges(stood.gh)]).toEqual([at, heavyUnreadSays, []]);
    committing.release();
    // The mark's commit owes the inspection again, so the chain that rested at the end of its route runs it and the pull request stage, whose push carries the mark.
    const again = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain?.state === "rested" && chain.stages.length > ran ? chain : undefined;
    });
    expect(again.stages.slice(ran).map(({ kind, state }) => [kind, state]).slice(-2)).toEqual([
      ["inspection", "finished"],
      ["pull-request", "finished"],
    ]);
    const cleared = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s", `${at}..${cleared}`).split("\n").filter((line) => line !== "")).toContain(`chore: record that the person took step ${String(step)}`);
    expect([branchesOf(stood.remote).some((line) => line.endsWith(` ${cleared}`)), merges(stood.gh)]).toEqual([true, []]);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", cleared]]);
  });

  it("opens the pull request of a chain whose settlement deferred a finding with that decision under Read before merging, and holds the merge the person delegated with the heavy decisions' sentence until the person's look holds it (#538 scenario 7)", async () => {
    const grounds = "No policy says whether the greeting ends with a full stop.";
    const orchestrator = (prompt: string): string => (givenSettlement(prompt) === null ? judges(prompt) : settlementBlock(1, "defer", grounds));
    const stood = await delegated({ roleAdapter: roles({ orchestrator }), roundsCeiling: 1 });
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.says).toBe("Pull request #1 is open.");
    expect(kinds(chain).slice(-5)).toEqual([["round", "finished"], ["judgment", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    const body = stood.gh.bodies().find((each) => each?.startsWith("## Read before merging") === true) ?? "";
    expect(body.split("\n").slice(0, 7)).toEqual(["## Read before merging", "", "### Heavy decisions", "", "- Round 1's open findings are settled: round-1#1 defer.", "  Heavy: Finding round-1#1 stands open in the merged code unless the person acts on it: neither the code nor a policy settles it.", `  Grounds: round-1#1: ${grounds}`]);
    const at = head(a.worktree);
    stood.gh.answer("view", viewAt(at));
    const held = (): string | undefined => c.workItem(a.id)?.pullRequest?.held ?? undefined;
    expect(await c.until(() => (held() === heavyUnreadSays ? held() : undefined))).toBe(heavyUnreadSays);
    expect(merges(stood.gh)).toEqual([]);
    c.send({ type: "looked" });
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", at]]);
  });

  it("opens the pull request of a chain whose inspector's question the orchestrator carried to the person past the ceiling of rulings with that decision under Read before merging, and holds the merge the person delegated with the heavy decisions' sentence until the person's look holds it (#538 scenario 14)", async () => {
    const question = "May the pull request keep both readings of the greeting?";
    const grounds = "No policy says which reading of the greeting the pull request keeps.";
    const inspector = (given: { run: number; heading: string; target: string }): string => runSection(given, given.run === 1 ? `undecided question: ${question}` : "cleared");
    const orchestrator = (prompt: string): string => (prompt.includes("step or defer>") ? deferBlock(1, grounds) : judges(prompt));
    const stood = await delegated({ roleAdapter: roles({ proofer: clean, inspector, orchestrator }), undecidedCeiling: 0 });
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.says).toBe("Pull request #1 is open.");
    expect(kinds(chain).slice(-4)).toEqual([["inspection", "finished"], ["ruling", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    const body = stood.gh.bodies().find((each) => each?.startsWith("## Read before merging") === true) ?? "";
    expect(body.split("\n").slice(0, 7)).toEqual(["## Read before merging", "", "### Heavy decisions", "", `- The inspector's question is carried to the person: ${question}`, "  Heavy: The question stands unanswered in the merged code unless the person acts on it: neither the code nor a policy settles it.", `  Grounds: ${grounds}`]);
    const at = head(a.worktree);
    stood.gh.answer("view", viewAt(at));
    const held = (): string | undefined => c.workItem(a.id)?.pullRequest?.held ?? undefined;
    expect(await c.until(() => (held() === heavyUnreadSays ? held() : undefined))).toBe(heavyUnreadSays);
    expect(merges(stood.gh)).toEqual([]);
    c.send({ type: "looked" });
    await c.until(() => (merges(stood.gh).length === 1 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", at]]);
  });

  it("makes no merge where git cannot name the base the person chose as GitHub names it, as in a clone whose remote was removed, and keeps the pull request it found with no sentence of a hold (scenario 9)", async () => {
    // The chain clears with no gh on its PATH, so its pull request stage stores no pull request, as a pane's chain leaves it.
    const stood = await delegated({ gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    expect((await first.chain(a.id, "stopped")).says).toMatch(/^The pull request stage failed: no gh stands on the PATH/u);
    const at = head(a.worktree);
    first.socket.close();
    // With no remote, github.ts#pushTarget throws, and every other arm of the merge passes: a cleared head into release/x, every check passed.
    git(stood.made.repo, "remote", "remove", "origin");
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", { out: JSON.stringify({ defaultBranchRef: { name: "main" }, viewerDefaultMergeMethod: "SQUASH" }) });
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    await c.until(() => (views() >= 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", base: "release/x" });
    expect(c.workItem(a.id)?.pullRequest?.held ?? null).toBeNull();
  });

  it("says on the pull request why Owlery holds the merge, a pull request into a base other than the one the person chose and a merge GitHub refused, and asks a refused merge again only once the checks changed (scenario 9)", async () => {
    const stood = await delegated({});
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    const create = stood.gh.calls().find((call) => call[1] === "create") ?? [];
    expect(create.slice(create.indexOf("--base"))).toEqual(["--base", "release/x"]);
    // The stand-in's own view says the pull request goes into main, as a gh pr edit --base can retarget it, and the person chose the merge into the work item's stored base, release/x.
    const held = (): string | undefined => c.workItem(a.id)?.pullRequest?.held ?? undefined;
    expect(await c.until(() => held())).toBe("The pull request merges into main, and the person chose the merge into release/x in Owlery's window, so Owlery does not merge it.");
    const at = head(a.worktree);
    stood.gh.answer("merge", { err: "GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)\n", exit: 1 });
    stood.gh.answer("view", viewAt(at));
    const refused = "Owlery's merge did not go through: gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest).";
    expect(await c.until(() => (held() === refused ? held() : undefined))).toBe(refused);
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const seen = views();
    await c.until(() => (views() >= seen + 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([["pr", "merge", PULL_REQUEST_URL, "--squash", "--match-head-commit", at]]);
    expect(held()).toBe(refused);
    // One more check listed on the head changes the checks, so the merge is asked again, and goes through.
    stood.gh.answer("merge", {});
    stood.gh.answer("view", viewAt(at, {}, ["build", "inspection"]));
    await c.until(() => (merges(stood.gh).length === 2 ? true : undefined));
    await c.until(() => (held() === undefined ? true : undefined));
  });

  it("merges nothing from the person's change away from the merge on, while its commit waits and the routing at the head still answers Merge Owlery, and keeps reading an open pull request the change stops at the branch, which Owlery does not close (#393 scenario 32)", async () => {
    const stood = await delegated({});
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    // The stand-in's own view goes into main, so the watch holds the merge for the base until the case answers otherwise.
    const held = (): string | undefined => c.workItem(a.id)?.pullRequest?.held ?? undefined;
    await c.until(() => held());
    const at = head(a.worktree);
    const routing = git(a.worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toContain("| Merge | Owlery |");
    // A hook that refuses every commit keeps the change stored, and the routing at the head as it stood.
    standIn(join(stood.made.repo, ".git", "hooks", "pre-commit"), "exit 1");
    onOwlChain(stood.made.repo);
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "pull-request" }, grounds: "The person merges this one." })).toEqual({ type: "done", requestId: 7 });
    // GitHub's view now holds every arm the merge reads but the person's choice: a cleared head into release/x, every check passed.
    stood.gh.answer("view", viewAt(at));
    const notChosen = "The routing answers Merge Owlery, and the person did not choose the merge for this work item in Owlery's window, so Owlery does not merge it.";
    expect(await c.until(() => (held() === notChosen ? held() : undefined))).toBe(notChosen);
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const seen = views();
    await c.until(() => (views() >= seen + 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    expect(head(a.worktree)).toBe(at);
    // With the hook gone, a change to stop at the branch is committed, and the pull request it leaves open is read on and not closed.
    rmSync(join(stood.made.repo, ".git", "hooks", "pre-commit"));
    expect(await c.asked({ type: "changeRoute", requestId: 8, workItemId: a.id, route: { route: "whole", destination: "stop" }, grounds: "Keep the branch for now." })).toEqual({ type: "done", requestId: 8 });
    const moved = await c.until(() => (head(a.worktree) !== at ? head(a.worktree) : undefined));
    const text = git(a.worktree, "show", `${moved}:${routing}`);
    expect([text.includes("| Destination | stop before the pull request |"), text.includes("| Merge |")]).toEqual([true, false]);
    stood.gh.answer("view", viewAt(moved));
    const later = views();
    await c.until(() => (views() >= later + 3 ? true : undefined));
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open" });
    expect(stood.gh.calls().filter(([group, call]) => group === "pr" && (call === "close" || call === "merge"))).toEqual([]);
  });

  it("commits nothing of a change stored before its pull request merged, drops it once the merge is read, and starts no chain (#393 round 1, finding 3)", async () => {
    const stood = await delegated({}, "pull-request");
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200, wordPassMs: 50 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    const rests = await c.chain(a.id, "rested");
    expect(rests.says).toBe("Pull request #1 is open.");
    const at = head(a.worktree);
    // A pane's session of the work item works, so the change waits for it.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 6, workItemId: a.id });
    const { session } = await c.message("started", (m) => m.requestId === 6);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    onOwlChain(stood.made.repo);
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." })).toEqual({ type: "done", requestId: 7 });
    await c.until(() => (c.workItem(a.id)?.routeOwed?.waits === "session" ? true : undefined));
    // The person merges the pull request on GitHub while the change waits, and the pane's session stops after.
    stood.gh.answer("view", viewAt(at, { state: "MERGED", mergedAt: "2026-11-30T10:00:00Z" }));
    await c.until(() => (c.workItem(a.id)?.pullRequest?.state === "merged" ? true : undefined));
    d.agentEvent(session.id, "Stop", {});
    await c.until(() => (c.workItem(a.id)?.routeOwed === null ? true : undefined));
    // A wait that measures time on purpose: a commit of the change, or the chain it would start, would land within it.
    await pause(1000, "no commit of the dropped change");
    const stored = JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; routeChange?: unknown }[] }[] };
    const routeChange = stored.repositories.flatMap(({ workItems }) => workItems).find(({ id }) => id === a.id)?.routeChange;
    expect([head(a.worktree), status(a.worktree), c.workItem(a.id)?.chain, routeChange]).toEqual([at, [], rests, null]);
  });

  it("starts no chain again where the watch stores the merge while the change's commit runs: the commit stands, and the chain that rested at the end of its route rests on with no role started (#393 round 2, finding 1)", async () => {
    const noting = noted(roles({ proofer: clean }));
    const stood = await delegated({ roleAdapter: noting.adapter }, "pull-request");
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

  it("makes no merge where a commit on the branch, as a pane's session can make one, writes Merge Owlery into the routing of a work item whose person chose to open the pull request in the form, and says so on the pull request; the person's change in the work item's view to the merge is committed at once, the chain that rested starts again and runs the inspection again on the head the commit made, the watch merges nothing while it runs, and merges it once that inspection clears (scenario 9; #393 scenarios 4 and 12)", async () => {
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
    const stood = await delegated({ roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" ? inspector() : undefined) }) }, "pull-request");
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
    // GitHub's view holds every arm the merge reads but the person's choice: a cleared head into release/x, every check passed.
    stood.gh.answer("view", viewAt(at));
    const views = (): number => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
    const seen = views();
    await c.until(() => (views() >= seen + 3 ? true : undefined));
    expect(merges(stood.gh)).toEqual([]);
    expect(c.workItem(a.id)?.pullRequest?.held).toBe("The routing answers Merge Owlery, and the person did not choose the merge for this work item in Owlery's window, so Owlery does not merge it.");
    // The person's own answer in the window grants the merge, though the routing's rows already answer Merge Owlery: nothing runs in the worktree, so the change is committed at the message. The view reads the base against the clone's default branch, as the form's plan does, which the remote's HEAD names.
    onOwlChain(stood.made.repo);
    git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "merge" }, grounds: "Merge it once it is green." })).toEqual({ type: "done", requestId: 7 });
    // The routing's commit after the cleared commit owes the inspection on it, so the chain starts again and its inspector waits. The watch reads no pull request of a running chain, and merges nothing meanwhile, though GitHub's view now names the head the change made.
    await c.until(() => (inspections === 2 ? true : undefined));
    const moved = head(a.worktree);
    expect(git(a.worktree, "log", "--format=%s%n%n%b", `${at}..${moved}`).trim()).toBe(`chore: record the person's change of the work item's route\n\nIADD-Routing: ${name}`);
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
    const stood = await delegated({ roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" ? inspector() : undefined) }) }, "pull-request");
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
    const stood = await delegated({ roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" && ++inspections === 2 ? inspecting : undefined) }) }, "pull-request");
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
    const looks = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```iadd\nroute: direct\ngrounds: Done is the person's eye.\nlook: Read the greeting.\n```\n" : judges(prompt));
    const stood = await delegated({ roleAdapter: roles({ proofer: clean, orchestrator: looks }) }, "merge", "left");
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
    // A pane's session opened the pull request, whose every check passed into release/x, the base the person chose.
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", { out: JSON.stringify({ defaultBranchRef: { name: "main" }, viewerDefaultMergeMethod: "SQUASH" }) });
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
    expect(made.gh.calls().map((call) => call[1])).toEqual(["list", "create", "view"]);
  });
});
