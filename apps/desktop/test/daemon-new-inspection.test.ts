// layer: daemon
// The press of the control that starts a work item's chain through the
// daemon's socket (#66, H1, and #927, H1): a client's `startInspection`
// starts the chain on the person's word where the work item offers a new
// inspection, a first one or its stopped chain gone on with
// (`shared/new-inspection.ts`), and is refused with a sentence, with nothing
// started, where it offers nothing, as while its chain waits, or the chain
// cannot start, as on a work item whose pull request merged, for each act
// that starts one.
// Every session runs on the fake adapter, on a temporary repository, and no
// case starts an agent or reaches GitHub.
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DIRECT_NO_INSPECTION } from "../src/daemon/chain-start-refusal";
import { routeJudgedSays } from "../src/daemon/chain/judgments";
import { UNREAD_LINE } from "../src/daemon/chain/prompts";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { reviewedSays, unplannedSays } from "../src/daemon/chain/says";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { readDecisionRecord, withDecision } from "../src/daemon/decision-record-text";
import { ISSUE_FILE } from "../src/daemon/issue-record";
import { NO_RECORDS, inspectionOffer } from "../src/shared/new-inspection";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import { builds, clean, crafterRouting, fixes, framedFiles, framedForBuild, givenInspection, givenRound, judges, noted, planOf, roles, roundRecord } from "./chain-roles";
import { PULL_REQUEST_URL, client, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, commitAll, commitsAfterMain, head, write } from "./chain-work-item";
import { issueText } from "./daemon-archive-cases";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its chain cleared it, in a records root whose `Small change` makes no commit small, so a hand commit owes a round. */
const clearedWork = world(() => stageWorld("cleared"));
/** The same, in a records root that sets no `Small change`, so a commit of one line is small by the defaults. */
const clearedSmall = world(() => stageWorld("cleared", ["Cleared work"], { bound: null }));
/** The same as `clearedWork`, whose record holds a decision the merge took as made. */
const decidedWork = world(async () => {
  const built = await stageWorld("cleared");
  const { worktree } = built.workItems[0]!;
  write(worktree, `${DIRECTORY}/${RECORD_FILE}`, withDecision("", { kind: "default", decided: "Greet once.", grounds: "The issue names one greeting.", by: "crafter" }));
  commitAll(worktree, "chore: record a decision made without asking");
  return built;
});
/** The work item `Cleared work` with its one commit and no records. */
const builtWork = world(() => stageWorld("built"));
/** A base branch's name git takes and a round block's `target:` line does not (`record-blocks.ts#ROUND_BASE`). */
const ODD_BASE = "release/1.0+rc";
/** The same as `builtWork`, whose base branch has that name. */
const oddBaseWork = world(async () => {
  const built = await stageWorld("built");
  git(built.made.repo, "branch", "-m", "main", ODD_BASE);
  const workItems = built.workItems.map((item) => ({ ...item, baseBranch: ODD_BASE }));
  writeFileSync(join(built.runDir, "work-items.json"), JSON.stringify(workItems));
  return { ...built, workItems };
});

describe("the press of the control that starts the chain", () => {
  type Client = Awaited<ReturnType<typeof client>>;
  const stagesOf = (chain: Chain): [string, string][] => chain.stages.map(({ kind, state }) => [kind, state]);
  /** The work item's chain once it rests after a stage of the pull request. */
  const restedOpen = (c: Client, id: number): Promise<Chain> =>
    c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.state === "rested" && chain.stages.some(({ kind }) => kind === "pull-request") ? chain : undefined;
    });
  /** The press of the work item, as a client sends it. */
  const press = (c: Client, requestId: number, workItemId: number) => c.asked({ type: "startInspection", requestId, workItemId });

  it("refuses a press on a cleared inspection and one the start refuses, with their sentences and nothing started; after a hand commit past the count, starts the chain on one of two presses and refuses the other because the chain runs, and the round names the lapsed run, its commit and the hand commit, before the gate and the inspector clear the new head (acceptance rows 1, 7, 9 and 10)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? true : undefined));
    expect(await press(c, 1, a.id)).toEqual({ type: "error", requestId: 1, message: "The work item's inspection is cleared at its branch's head, so there is nothing to inspect again." });
    expect(await press(c, 2, 99)).toEqual({ type: "error", requestId: 2, message: "no work item 99" });
    const cleared = git(a.worktree, "rev-parse", "HEAD~2").trim();
    const routed = git(a.worktree, "rev-parse", `${cleared}~1`).trim();

    // A hand commit of two files, each of more lines than the records root's `Small change` lets through.
    write(a.worktree, "later.txt", "Said later\nAnd again\n");
    write(a.worktree, "feature.txt", "A greeting\nA second greeting\n");
    const hand = commitAll(a.worktree, "feat: say more twice");
    expect(await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" ? c.workItem(a.id)?.inspection : undefined))).toMatchObject({ commit: cleared });
    expect(inspectionOffer(c.workItem(a.id)!)).toEqual({ offers: "new" });

    // A change no commit holds: the start's own sentence, and the chain stays as it was.
    write(a.worktree, "notes.txt", "A note\n");
    expect(await press(c, 3, a.id)).toEqual({ type: "error", requestId: 3, message: "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first." });
    expect(c.workItem(a.id)?.chain ?? null).toBeNull();
    expect(started).toEqual([]);
    rmSync(join(a.worktree, "notes.txt"));

    // Two presses at once: the first starts the chain, and the second finds it running.
    c.send({ type: "startInspection", requestId: 4, workItemId: a.id });
    c.send({ type: "startInspection", requestId: 5, workItemId: a.id });
    expect(await c.message("inspectionStarted", (m) => m.requestId === 4)).toEqual({ type: "inspectionStarted", requestId: 4, workItemId: a.id, offered: "new" });
    expect(await c.message("error", (m) => m.requestId === 5)).toEqual({ type: "error", requestId: 5, message: "The work item's chain is running already." });
    // The answer comes before the lists that carry the chain as running.
    const answered = c.messages.findIndex((m) => m.type === "inspectionStarted");
    expect(c.messages.slice(answered).some((m) => m.type === "inbox" && m.workItems.find(({ id }) => id === a.id)?.chain?.state === "running")).toBe(true);

    const chain = await restedOpen(c, a.id);
    expect(stagesOf(chain)).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "inspector"]);
    const round = started[0]?.prompt ?? "";
    expect(givenRound(round)).toMatchObject({ round: 2, target: `${hand}, fixes ${routed}..${hand}` });
    expect(round).toContain(`\n- The inspection this round follows: run 1 of \`${DIRECTORY}/inspection.md\` cleared \`${cleared}\`, and these commits after it changed more than the work item's closing records, which lapsed that inspection:\n  - \`${hand}\` feat: say more twice\n`);
    // The gate ran on round 2's record commit, and the verdict names it.
    const gate = git(a.worktree, "rev-parse", "HEAD~2").trim();
    expect(givenInspection(started[1]?.prompt ?? "")).toMatchObject({ run: 2, target: `${gate} against main@${git(a.worktree, "rev-parse", "main").trim()}` });
    expect(await c.until(() => (c.workItem(a.id)?.inspection?.commit === gate ? c.workItem(a.id)?.inspection : undefined))).toEqual({ state: "cleared", commit: gate, why: null });
    expect(await c.until(() => (c.workItem(a.id)?.state?.is === "cleared" ? true : undefined))).toBe(true);
  });

  it("runs no round after a small hand commit: the gate runs on the new head and the inspector's prompt names the commit as one no round read (acceptance row 2)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedSmall, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    const routed = git(a.worktree, "rev-parse", "HEAD~3").trim();
    write(a.worktree, "feature.txt", "A greeting.\n");
    const hand = commitAll(a.worktree, "fix: end the greeting");
    await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" ? true : undefined));
    expect(await press(c, 1, a.id)).toEqual({ type: "inspectionStarted", requestId: 1, workItemId: a.id, offered: "new" });
    const chain = await restedOpen(c, a.id);
    expect(stagesOf(chain)).toEqual([["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["inspector"]);
    expect(started[0]?.prompt).toContain(`\n- ${UNREAD_LINE} \`${hand}\`. The last round record's target commit is \`${routed}\`\n`);
    // The gate's run names the hand commit, which the verdict names too.
    expect(await c.until(() => (c.workItem(a.id)?.inspection?.commit === hand ? c.workItem(a.id)?.inspection : undefined))).toEqual({ state: "cleared", commit: hand, why: null });
  });

  it("refuses a press on a lapsed inspection whose worktree's folder is gone, with the sentence of a work item nothing runs in, and starts nothing (acceptance row 9)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedSmall, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    write(a.worktree, "feature.txt", "A greeting.\n");
    commitAll(a.worktree, "fix: end the greeting");
    await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" ? true : undefined));
    // A person moved the folder away by hand; the case puts it back for its cleanup.
    renameSync(a.worktree, `${a.worktree}-moved`);
    cleanups.push(() => renameSync(`${a.worktree}-moved`, a.worktree));
    expect(await press(c, 1, a.id)).toEqual({ type: "error", requestId: 1, message: `the folder of work item ${String(a.id)} is gone: ${a.worktree}` });
    expect(started).toEqual([]);
  });

  it("runs a fix pass and a later round where the round of the way back leaves a finding open, and the inspection once the rounds hold (acceptance row 4)", async () => {
    const proofer = (given: { round: number; heading: string; target: string }): string => (given.round === 2 ? roundRecord(given.heading, given.target, [1]) : roundRecord(given.heading, given.target, [], [`round-${String(given.round - 1)}#1`]));
    const { adapter, started } = noted(roles({ proofer }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    write(a.worktree, "later.txt", "Said later\nAnd again\n");
    commitAll(a.worktree, "feat: say more");
    await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" ? true : undefined));
    expect(await press(c, 1, a.id)).toMatchObject({ type: "inspectionStarted", offered: "new" });
    const chain = await restedOpen(c, a.id);
    expect(started.map(({ role }) => role?.role).filter((role) => role !== "orchestrator")).toEqual(["proofer", "crafter", "proofer", "inspector"]);
    expect(chain.stages.filter(({ kind }) => kind === "round").map(({ round }) => round)).toEqual([2, 3]);
    expect(chain.stages.every(({ state }) => state === "finished")).toBe(true);
    const gate = git(a.worktree, "rev-parse", "HEAD~2").trim();
    expect(await c.until(() => (c.workItem(a.id)?.inspection?.commit === gate ? c.workItem(a.id)?.inspection : undefined))).toEqual({ state: "cleared", commit: gate, why: null });
  });

  it("goes on with a chain that stopped at a fix pass on one of two presses, whose first stage is that fix pass and no second round 1, keeps the stopped chain as it was where the start is refused, and runs to the end of the route (W1, W9, W10 of #927)", async () => {
    let passes = 0;
    // The first pass hands back no close and leaves nothing, so its stage fails.
    const crafter = (cwd: string, prompt: string): string | undefined => {
      passes += 1;
      return passes === 1 ? undefined : fixes(cwd, prompt);
    };
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ crafter }), commitPollMs: 100 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 1, "finished"], ["fix-pass", 1, "failed"]]);
    await c.until(() => (c.workItem(a.id)?.recorded?.rounds === 1 && c.workItem(a.id)?.inspection === null ? true : undefined));
    expect(inspectionOffer(c.workItem(a.id)!)).toEqual({ offers: "chain" });

    write(a.worktree, "notes.txt", "A note\n");
    expect(await press(c, 1, a.id)).toEqual({ type: "error", requestId: 1, message: "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first." });
    expect(c.workItem(a.id)?.chain).toEqual(stopped);
    rmSync(join(a.worktree, "notes.txt"));

    c.send({ type: "startInspection", requestId: 2, workItemId: a.id });
    c.send({ type: "startInspection", requestId: 3, workItemId: a.id });
    expect(await c.message("inspectionStarted", (m) => m.requestId === 2)).toEqual({ type: "inspectionStarted", requestId: 2, workItemId: a.id, offered: "chain" });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "The work item's chain is running already." });
    const chain = await restedOpen(c, a.id);
    expect(chain.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["round", 1, "finished"], ["fix-pass", 1, "failed"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]);
  });

  it("starts the chain for a first inspection of a branch that holds a build, no verdict and no pull request, from round 1 on (W3 of #927)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    await c.until(() => (c.workItem(a.id)?.inspection === null ? true : undefined));
    expect([c.workItem(a.id)?.pullRequest, c.workItem(a.id)?.built]).toEqual([null, true]);
    expect(await press(c, 1, a.id)).toEqual({ type: "inspectionStarted", requestId: 1, workItemId: a.id, offered: "first" });
    expect(stagesOf(await restedOpen(c, a.id))).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "inspector"]);
  });

  it("tells of a branch whose head holds no records root, refuses the press there with the sentence that says to set the records up, and offers the first inspection again once a commit brings the root (W17 of #927)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    await c.until(() => (c.workItem(a.id)?.inspection === null ? true : undefined));
    expect(c.workItem(a.id)).not.toHaveProperty("noRecords");
    git(a.worktree, "rm", "-r", "--quiet", "agentory");
    const without = commitAll(a.worktree, "chore: take the records away");
    await c.until(() => (c.workItem(a.id)?.branchHead === without ? true : undefined));
    expect(c.workItem(a.id)?.noRecords).toBe(true);
    expect(await press(c, 1, a.id)).toEqual({ type: "error", requestId: 1, message: NO_RECORDS });
    expect([c.workItem(a.id)?.chain ?? null, started]).toEqual([null, []]);

    git(a.worktree, "revert", "--no-edit", "HEAD");
    const back = head(a.worktree);
    await c.until(() => (c.workItem(a.id)?.branchHead === back ? true : undefined));
    expect(c.workItem(a.id)).not.toHaveProperty("noRecords");
    expect(await press(c, 2, a.id)).toEqual({ type: "inspectionStarted", requestId: 2, workItemId: a.id, offered: "first" });
  });

  it("goes on with a chain that rested for the person's next commit once that commit stands: a route judged direct with nothing built is judged again on the build and leaves the person's look, and a named crafter builds to the frame (W19 of #927)", async () => {
    const judged = "```aicd\nroute: direct\ngrounds: Done is the person's eye.\nlook: Open `feature.txt` and read the greeting.\n```\n";
    const noting = noted(roles({ proofer: clean, crafter: builds, crafterSays: () => "The phase is built.", orchestrator: (prompt) => (prompt.startsWith("The judgment of the route") ? judged : judges(prompt)) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    const readAt = (commit: string) => c.until(() => (c.workItem(a.id)?.branchHead === commit && c.workItem(a.id)?.inspection === null ? true : undefined));
    /** The chain at its rest after a press: the answer comes before the lists that carry the running chain, so the rest before the press is told apart by its stages. */
    const restedPast = (before: Chain) =>
      c.until(() => {
        const chain = c.workItem(a.id)?.chain;
        return chain?.state === "rested" && chain.stages.length > before.stages.length ? chain : undefined;
      });
    git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    expect(await c.startChain(a.id)).toBe("done");
    const rested = await c.chain(a.id, "rested");
    expect(rested.says).toBe(routeJudgedSays("direct", false, false));
    await readAt(head(a.worktree));
    expect(await press(c, 1, a.id)).toMatchObject({ type: "error" });
    write(a.worktree, "feature.txt", "A greeting\n");
    await readAt(commitAll(a.worktree, "feat: greet"));
    expect(c.workItem(a.id)?.chain).toEqual(rested);
    expect(await press(c, 2, a.id)).toEqual({ type: "inspectionStarted", requestId: 2, workItemId: a.id, offered: "chain" });
    expect((await restedPast(rested)).says).toBe(reviewedSays(0));
    await c.until(() => (c.workItem(a.id)?.steps?.length === 1 ? true : undefined));
    expect(noting.started.map(({ role }) => role?.role)).toEqual(["orchestrator", "orchestrator"]);

    git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
    write(a.worktree, `${DIRECTORY}/routing.md`, crafterRouting(branchOf(a)));
    await readAt(commitAll(a.worktree, "chore: declare the routing"));
    expect(await c.startChain(a.id)).toBe("done");
    const unplanned = await c.chain(a.id, "rested");
    expect(unplanned.says).toBe(unplannedSays());
    expect(await press(c, 3, a.id)).toMatchObject({ type: "error" });
    await readAt(framedForBuild(a, planOf([""])));
    expect(await press(c, 4, a.id)).toEqual({ type: "inspectionStarted", requestId: 4, workItemId: a.id, offered: "chain" });
    const built = await restedPast(unplanned);
    expect([built.says, built.stages.at(-1)?.kind]).toEqual([reviewedSays(1), "round"]);
    expect(noting.started.map(({ role }) => role?.role).slice(2)).toEqual(["crafter", "proofer"]);
  });

  it("reads a merge of the base as no build: with nothing built a press starts nothing, on a route with an inspection and on a direct one, and a named crafter's frame still brings its button; a build beside the merged base brings the one its route offers, and once the base took that build nothing (W20 of #927)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    const offered = async (commit: string) => {
      const listed = await c.until(() => (c.workItem(a.id)?.branchHead === commit && c.workItem(a.id)?.inspection === null ? c.workItem(a.id) : undefined));
      // The count of every commit holds the merge and the base's own, whatever stands on the branch.
      expect(listed.newCommits).toBeGreaterThan(1);
      return inspectionOffer(listed);
    };
    let moves = 0;
    /** The branch from its base with the records given, then a base that moved, merged in. */
    const mergedBase = (records: () => void): string => {
      git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
      records();
      moves += 1;
      write(a.repo, `base-${String(moves)}.txt`, "The base's own\n");
      commitAll(a.repo, "feat: the base moves");
      git(a.worktree, "merge", "--quiet", "--no-edit", "main");
      return head(a.worktree);
    };
    const routed = (routing: string) => (): void => {
      write(a.worktree, `${DIRECTORY}/routing.md`, routing);
      commitAll(a.worktree, "chore: declare the work item's routing");
    };
    const whole = routed(routingText(NAME, branchOf(a), TODAY, null, { route: "whole", destination: "pull-request", answered: TODAY }));
    const left = routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY });
    const direct = routed(judgedRoutingText(left, { route: "direct", grounds: "Done is the person's eye.", look: "Read the greeting." }, null, TODAY));

    const framed = (): string => framedForBuild(a, planOf([""]), { route: "whole", destination: "pull-request", answered: TODAY });
    /** The records given, merged with a base that moved, and a build after it. */
    const built = (records: () => void): string => {
      mergedBase(records);
      write(a.worktree, "feature.txt", "A greeting\n");
      return commitAll(a.worktree, "feat: greet");
    };

    const unbuilt = await offered(mergedBase(whole));
    const pressed = await press(c, 1, a.id);
    const unbuiltDirect = await offered(mergedBase(direct));
    const pressedDirect = await press(c, 2, a.id);
    // Read in one comparison, so a failure shows each state's offer.
    expect({ unbuilt, unbuiltDirect, unbuiltFrame: await offered(mergedBase(framed)), builtDirect: await offered(built(direct)), built: await offered(built(whole)) }).toEqual({
      unbuilt: { refused: expect.any(String) as unknown },
      unbuiltDirect: { refused: expect.any(String) as unknown },
      unbuiltFrame: { offers: "chain" },
      builtDirect: { offers: "chain" },
      built: { offers: "first" },
    });
    expect([pressed.type, pressedDirect.type, c.workItem(a.id)?.chain ?? null, started]).toEqual(["error", "error", null, []]);
    // The base takes the branch while its head stays.
    git(a.repo, "merge", "--quiet", "--no-edit", branchOf(a));
    await c.until(() => (c.workItem(a.id)?.built === false ? true : undefined));
    expect(await offered(head(a.worktree))).toHaveProperty("refused");
  });

  it("reads a merge of the base as no build where the base branch has a name no `target:` line takes: with nothing built it offers and starts nothing, and with a build beside the merge the first inspection, whose press starts the chain (W20 of #927)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: oddBaseWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "");
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "whole", destination: "pull-request", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    write(a.repo, "base.txt", "The base's own\n");
    commitAll(a.repo, "feat: the base moves");
    git(a.worktree, "merge", "--quiet", "--no-edit", ODD_BASE);
    const readAt = (commit: string) => c.until(() => (c.workItem(a.id)?.branchHead === commit ? c.workItem(a.id) : undefined));
    const merged = await readAt(head(a.worktree));
    // The branch is ahead of its base by the routing and the merge, so the base is found, and its own commit is on the branch; neither of the two is a commit of a build's (H1 of #590).
    expect([merged.baseBranch, merged.aheadOfBase, merged.newCommits, merged.buildCommits]).toEqual([ODD_BASE, 2, 3, 0]);
    expect(inspectionOffer(merged)).toHaveProperty("refused");
    expect([(await press(c, 1, a.id)).type, started]).toEqual(["error", []]);
    write(a.worktree, "feature.txt", "A greeting\n");
    expect(inspectionOffer(await readAt(commitAll(a.worktree, "feat: greet")))).toEqual({ offers: "first" });
    expect(await press(c, 2, a.id)).toMatchObject({ type: "inspectionStarted", offered: "first" });
    await c.until(() => (started.length > 0 ? true : undefined));
  });

  it("offers and starts nothing with nothing built once the base branch is gone, and still offers the first inspection of a build there (W20 of #927)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "whole", destination: "pull-request", answered: TODAY }));
    const unbuilt = commitAll(a.worktree, "chore: declare the work item's routing");
    await c.until(() => (c.workItem(a.id)?.branchHead === unbuilt && c.workItem(a.id)?.aheadOfBase === 1 ? true : undefined));
    git(a.repo, "branch", "-m", "main", "trunk");
    // The distance goes with the base's name, in the reading that reads the build again.
    await c.until(() => (c.workItem(a.id)?.aheadOfBase === null ? true : undefined));
    expect(inspectionOffer(c.workItem(a.id)!)).toHaveProperty("refused");
    expect([(await press(c, 1, a.id)).type, started]).toEqual(["error", []]);
    write(a.worktree, "feature.txt", "A greeting\n");
    const built = commitAll(a.worktree, "feat: greet");
    await c.until(() => (c.workItem(a.id)?.branchHead === built ? true : undefined));
    expect(inspectionOffer(c.workItem(a.id)!)).toEqual({ offers: "first" });
  });

  it("offers a named crafter's chain by the plan the head holds: nothing and no start for a frame the worktree alone holds, for a design with no plan and for a plan whose phases the base took; and the chain for a plan with a phase to build, with a design or without, and for one the reader refuses, whose start says why (W19 of #927)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    const offered = async (commit: string) => inspectionOffer(await c.until(() => (c.workItem(a.id)?.branchHead === commit ? c.workItem(a.id) : undefined)));
    const answer = { route: "whole", destination: "pull-request", answered: TODAY } as const;
    /** The branch from its base with the crafter's routing and the files given, from the work item's directory, committed. */
    const holding = (files: Record<string, string>): string => {
      git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
      git(a.worktree, "clean", "--quiet", "-d", "--force");
      for (const [file, text] of Object.entries({ "routing.md": crafterRouting(branchOf(a), answer), ...files })) write(a.worktree, `${DIRECTORY}/${file}`, text);
      return commitAll(a.worktree, "chore: record the frame of the work item");
    };
    const { "frame/design.md": design = "", "frame/plan.md": plan = "" } = framedFiles(planOf([""]));

    await offered(holding({}));
    write(a.worktree, `${DIRECTORY}/frame/design.md`, design);
    write(a.worktree, `${DIRECTORY}/frame/plan.md`, plan);
    // The issue is read of the worktree at each pass, so lists that carry it come from a read made once the frame stood there.
    write(a.worktree, `${DIRECTORY}/${ISSUE_FILE}`, issueText(7));
    const uncommitted = inspectionOffer(await c.until(() => (c.workItem(a.id)?.issue?.number === 7 ? c.workItem(a.id) : undefined)));
    const pressed = await press(c, 1, a.id);
    const designAlone = await offered(holding({ "frame/design.md": design }));
    const planAlone = await offered(holding({ "frame/plan.md": plan }));
    const framed = await offered(holding({ "frame/design.md": design, "frame/plan.md": plan }));
    write(a.worktree, "feature.txt", "A greeting\n");
    const built = commitAll(a.worktree, "feat: greet");
    write(a.worktree, `${DIRECTORY}/frame/plan.md`, planOf([`\`${built}\``]));
    const closed = commitAll(a.worktree, "chore: close the phase");
    const allBuilt = await offered(closed);
    git(a.repo, "merge", "--quiet", "--no-edit", branchOf(a));
    await c.until(() => (c.workItem(a.id)?.built === false ? true : undefined));
    const taken = await offered(closed);
    const pressedTaken = await press(c, 2, a.id);
    git(a.repo, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
    const unread = await offered(holding({ "frame/plan.md": planOf(["done"]) }));
    const none = { refused: expect.any(String) as unknown };
    // Read in one comparison, so a failure shows each state's offer.
    expect({ uncommitted, designAlone, planAlone, framed, allBuilt, taken, unread }).toEqual({ uncommitted: none, designAlone: none, planAlone: { offers: "chain" }, framed: { offers: "chain" }, allBuilt: { offers: "first" }, taken: none, unread: { offers: "chain" } });
    expect([pressed.type, pressedTaken.type, c.workItem(a.id)?.chain ?? null, started]).toEqual(["error", "error", null, []]);
    expect(await press(c, 3, a.id)).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    const stopped = await c.chain(a.id, "stopped");
    expect([stopped.says, started]).toEqual([expect.stringContaining("phase 1's Status cell reads \"done\""), []]);
  });

  it("refuses a press while the chain rests on a hold, with the sentence that what it waits for starts it, and leaves the chain and the branch as they were (W6 of #927)", async () => {
    // The round hands over a value of its account's limit that holds the next session until its reset.
    const near = { status: "ok" as const, used: 0.95, resetsAt: NOW + 2 * 3_600_000, window: "five_hour" };
    const { adapter, started } = noted(roles({ proofer: clean }, { limits: (_prompt, role) => (role?.role === "proofer" ? [near] : []) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const held = await c.chain(a.id, "rested");
    expect(held.waits).toBe("usage");
    const at = head(a.worktree);
    await c.until(() => (c.workItem(a.id)?.branchHead === at && c.workItem(a.id)?.inspection === null ? true : undefined));
    expect(await press(c, 1, a.id)).toEqual({ type: "error", requestId: 1, message: "The work item's chain waits, and what it waits for starts it again." });
    expect([c.workItem(a.id)?.chain, head(a.worktree), started.length]).toEqual([held, at, 1]);
  });

  /** A daemon on the built world whose stored work item carries an open pull request, and the route given where one is, read by a second daemon, as a person's pull request stands before its first inspection. */
  async function withPullRequest(route: object | null) {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 100 });
    const a = stood.workItems[0]!;
    // A change of a work item has the store write its file, which the case then gives the pull request.
    expect((await stood.c.asked({ type: "setWorkItem", requestId: 90, id: a.id, pinned: true })).type).toBe("done");
    await stood.d.close();
    const file = join(stood.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number }[] }[] };
    const item = stored.repositories[0]?.workItems.find(({ id }) => id === a.id);
    const at = head(a.worktree);
    Object.assign(item ?? {}, { pullRequest: { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null }, ...(route === null ? {} : { route }) });
    writeFileSync(file, JSON.stringify(stored));
    // The stand-in lists that pull request open, so the stage replaces its inspection's section.
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    await c.until(() => (c.workItem(a.id)?.inspection === null ? true : undefined));
    return { ...stood, c, a, started, writes: (): string[] => stood.gh.calls().flatMap((call) => (call[1] === "view" ? [] : [call[1] ?? ""])) };
  }

  it("offers a first inspection on a branch with no verdict and an open pull request: the press declares the work item's directory, runs round 1 against the base, the gate and the inspector, and replaces the pull request's inspection section (acceptance row 5)", async () => {
    const { c, a, started, writes, remote } = await withPullRequest(null);
    expect(inspectionOffer(c.workItem(a.id)!)).toEqual({ offers: "first" });
    expect(await press(c, 1, a.id)).toEqual({ type: "inspectionStarted", requestId: 1, workItemId: a.id, offered: "first" });
    const chain = await restedOpen(c, a.id);
    expect(stagesOf(chain)).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "inspector"]);
    // The chain declared the directory before round 1, which reads the branch from its base.
    const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
    expect(subjects.slice(0, 3)).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record review round 1"]);
    expect(givenRound(started[0]?.prompt ?? "")).toMatchObject({ round: 1 });
    expect(givenRound(started[0]?.prompt ?? "").target).toMatch(/^[0-9a-f]{40} against main$/u);
    expect(writes()).toEqual(["list", "edit"]);
    expect(git(remote, "rev-parse", a.branch ?? "").trim()).toBe(head(a.worktree));
    expect(await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? true : undefined))).toBe(true);
  });

  it("refuses a first inspection on the direct route with no records, naming Route…, and offers it again once a change of route declared the work item's directory (acceptance row 8)", async () => {
    const { c, a, started, made } = await withPullRequest({ route: "direct", destination: null, answeredAt: 1 });
    expect(inspectionOffer(c.workItem(a.id)!)).toEqual({ offers: "first" });
    expect(await press(c, 1, a.id)).toEqual({ type: "error", requestId: 1, message: DIRECT_NO_INSPECTION });
    expect(DIRECT_NO_INSPECTION).toContain('"Route…"');
    expect(c.workItem(a.id)?.chain ?? null).toBeNull();
    expect(started).toEqual([]);
    // The window reads the repository as on the Owl Chain where Owlery's workflow stands in its main checkout, which a change of route asks.
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    expect(await c.asked({ type: "changeRoute", requestId: 2, workItemId: a.id, route: { route: "whole", destination: "pull-request" }, grounds: "The branch takes an inspection." })).toEqual({ type: "done", requestId: 2 });
    await c.until(() => (git(a.worktree, "log", "-1", "--format=%s").trim() !== "feat: greet" && c.workItem(a.id)?.inspection === null && c.workItem(a.id)?.recorded !== undefined ? true : undefined));
    expect(inspectionOffer(c.workItem(a.id)!)).toEqual({ offers: "first" });
    expect(await press(c, 3, a.id)).toEqual({ type: "inspectionStarted", requestId: 3, workItemId: a.id, offered: "first" });
    expect(stagesOf(await restedOpen(c, a.id)).map(([kind]) => kind)).toEqual(["round", "gate", "inspection", "pull-request"]);
  });

  it("starts no chain on a merged work item whose inspection a late reversal lapsed: the press, the send of line comments and a start each say that the pull request merged, write and start nothing, and the reversal stays late with its comments pending (#1842)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { d, runDir, start, workItems } = await standing(cleanups, ["Cleared work"], { world: decidedWork, roleAdapter: adapter, commitPollMs: 100, wordPassMs: 50 });
    const a = workItems[0]!;
    // The daemon that starts reads a pull request that merged at the head, and a chain that rested before it.
    await d.close();
    const at = head(a.worktree);
    const file = join(runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    const pullRequest: PullRequest = { number: 7, url: PULL_REQUEST_URL, state: "merged", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null };
    Object.assign(stored.repositories[0]!.workItems[0]!, { pullRequest, chain: { state: "rested", says: "The chain rested.", stages: [], since: 1 } });
    writeFileSync(file, JSON.stringify(stored));
    const c = await client(await start(), cleanups);
    await c.message("ready");
    expect(await c.asked({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "Greet twice." })).toEqual({ type: "done", requestId: 1 });
    const late = await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" && git(a.worktree, "log", "-1", "--format=%s").startsWith("chore: record the person's reversal") ? c.workItem(a.id)?.lateReversals : undefined));
    expect(late).toEqual({ directory: DIRECTORY, decisions: [1], known: true });
    const reversed = head(a.worktree);

    const over = "The work item's pull request #7 merged, so no step of its route is left to run.";
    expect(await press(c, 2, a.id)).toEqual({ type: "error", requestId: 2, message: over });
    expect(await c.asked({ type: "addLineComment", requestId: 3, workItemId: a.id, source: { kind: "branch" }, path: "feature.txt", start: { side: "new", line: 1 }, end: { side: "new", line: 1 }, text: "End the greeting." })).toMatchObject({ type: "lineComments" });
    expect(await c.asked({ type: "sendLineComments", requestId: 4, workItemId: a.id })).toEqual({ type: "error", requestId: 4, message: "The work item's pull request #7 merged, so no pass of a crafter's takes the comments in. They stay here unsent: copy what still holds into a new work item or an issue." });
    expect(await c.startChain(a.id)).toBe(over);

    expect([started, head(a.worktree), c.workItem(a.id)?.chain?.state, c.workItem(a.id)?.lineComments]).toEqual([[], reversed, "rested", 1]);
    expect(c.workItem(a.id)?.lateReversals).toEqual(late);
    expect(readDecisionRecord(git(a.worktree, "show", `HEAD:${DIRECTORY}/${RECORD_FILE}`)).decisions[0]?.state).toMatchObject({ is: "reversed" });
  });
});
