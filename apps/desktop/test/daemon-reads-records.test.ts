// layer: daemon
// What the daemon reads of a work item's records at its branch's head
// (`src/daemon/daemon-reads.ts`): the inspection the head holds and the
// commit that lapsed it, what came back on a way back, the work the branch took from another work item's
// branch, the records of the back of an inspection, the path of a work item, and the inspection a
// second daemon on the same run folder reads again after a restart, also while the worktree's folder is gone. Every
// daemon runs
// on the fake adapter, on a temporary repository, and no case starts an
// agent. The head a route that takes no inspection gives as reviewed stands,
// by a call, in `inspection-state.test.ts`, the inspection of a head
// beside which a pane prints a verdict in `daemon-reads-records-pane.test.ts`,
// and each text of the back's records cut as a client is sent it, by a call,
// in `records-sent.test.ts`.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { branchOf, git } from "./repositories";
import { clean, commitInspection, roles, roundRecord } from "./chain-roles";
import { STATE_MS, until } from "./waits";
import { client as chainClient, stageWorld, standing } from "./chain-run";
import { commitAll, TODAY, write } from "./chain-work-item";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { takenWorkSays } from "../src/daemon/chain/standing";
import type { ServerMessage } from "../src/shared/protocol";
import { type HandedCheck, batchRecordText } from "../src/daemon/comment-batch";
import { cleanups, heldGit, watchedGit, daemonWithoutBranch, noBranchWorld } from "./daemon-run";
import { shown } from "./path-records";
import { baseNames } from "./test-runner-merge-cases";
import { world } from "./worlds";

/** The world of `daemonWithoutBranch`, built once for this file. */
const noBranch = world(() => noBranchWorld());
/** The work item `Cleared work` as `standing` builds it, built once for this file. */
const builtWork = world(() => stageWorld("built"));
/** The work items `Cleared work` and `Plain work`, built once for this file. */
const pairWork = world(() => stageWorld("built", ["Cleared work", "Plain work"]));
/** The work items `Cleared work`, `No directory` and `Gone branch`, built once for this file. */
const threeWork = world(() => stageWorld("built", ["Cleared work", "No directory", "Gone branch"]));

describe("the inspection a work item's head holds", () => {
  const NAME = "1795396351-cleared-work";
  /** A daemon whose one work item's branch the case clears by committing the records, and the work item once the lists carry its inspection as `cleared`. */
  async function cleared() {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 50 });
    const a = workItems[0]!;
    const gate = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    // The case sends nothing from here on: what the lists carry, the daemon read by itself.
    const inspection = await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? c.workItem(a.id)?.inspection : undefined));
    expect(inspection).toEqual({ state: "cleared", commit: gate, why: null });
    return { made, c, a, gate };
  }
  const lapsed = (c: Awaited<ReturnType<typeof cleared>>["c"], id: number) => c.until(() => (c.workItem(id)?.inspection?.state === "lapsed" ? c.workItem(id)?.inspection : undefined));

  it("sends the route left to the orchestrator with no judgment while the routing's block holds none, and with the judgment once a commit of the judged routing stands at the head, a judged direct as direct", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 50 });
    const a = workItems[0]!;
    const routing = `agentory/threads/${NAME}/routing.md`;
    const left = routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY });
    write(a.worktree, routing, left);
    commitAll(a.worktree, "chore: declare the work item's routing");
    const waiting = await c.until(() => (c.workItem(a.id)?.route?.left !== undefined ? c.workItem(a.id)?.route : undefined));
    expect(waiting).toEqual({ route: "whole", destination: "pull-request", left: { judged: null } });
    write(a.worktree, routing, judgedRoutingText(left, { route: "inspection", grounds: "One heading's words change.", look: null }, null, TODAY));
    commitAll(a.worktree, "chore: record the orchestrator's judgment of the work item's route");
    const judged = await c.until(() => (c.workItem(a.id)?.route?.left?.judged ? c.workItem(a.id)?.route : undefined));
    expect(judged).toEqual({ route: "inspection", destination: "pull-request", left: { judged: { day: TODAY, read: null, by: "orchestrator", grounds: "One heading's words change." } } });
    // A judged direct writes `straight to the PR` with `none`, and is sent as direct with the person's destination, not as the inspection alone.
    write(a.worktree, routing, judgedRoutingText(left, { route: "direct", grounds: "The hero's two lines change.", look: "Read the hero's two lines." }, null, TODAY));
    commitAll(a.worktree, "chore: record the orchestrator's judgment of the work item's route");
    const direct = await c.until(() => (c.workItem(a.id)?.route?.left?.judged?.grounds === "The hero's two lines change." ? c.workItem(a.id)?.route : undefined));
    expect(direct).toEqual({ route: "direct", destination: "pull-request", left: { judged: { day: TODAY, read: null, by: "orchestrator", grounds: "The hero's two lines change." } } });
  });

  it("lapses a cleared work item within the read interval after a commit made with git in its worktree, and no message of a client asks for it", async () => {
    const { c, a, gate } = await cleared();
    writeFileSync(join(a.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(a.worktree, "commit", "--quiet", "-am", "fix: change the greeting");
    expect(await lapsed(c, a.id)).toEqual({ state: "lapsed", commit: gate, why: `\`feature.txt\` changed after the cleared commit \`${gate.slice(0, 7)}\`.` });
  });

  it("lapses a cleared work item when the branch is moved from the repository's main checkout with git update-ref, which no worktree's checkout makes", async () => {
    const { made, c, a, gate } = await cleared();
    const at = git(made.repo, "rev-parse", `refs/heads/${a.branch}`).trim();
    // A commit of the branch's tree with one file changed, made in the main checkout through an index of its own.
    const index = join(made.base, "moved.index");
    const env = { ...process.env, GIT_INDEX_FILE: index };
    const blob = spawnSync("git", ["hash-object", "-w", "--stdin"], { cwd: made.repo, input: "Changed from the main checkout\n", encoding: "utf8" }).stdout.trim();
    spawnSync("git", ["read-tree", at], { cwd: made.repo, env });
    spawnSync("git", ["update-index", "--cacheinfo", `100644,${blob},feature.txt`], { cwd: made.repo, env });
    const tree = spawnSync("git", ["write-tree"], { cwd: made.repo, env, encoding: "utf8" }).stdout.trim();
    const moved = spawnSync("git", ["commit-tree", tree, "-p", at, "-m", "fix: change the greeting elsewhere"], { cwd: made.repo, encoding: "utf8" }).stdout.trim();
    git(made.repo, "update-ref", `refs/heads/${a.branch}`, moved, at);
    expect(await lapsed(c, a.id)).toEqual({ state: "lapsed", commit: gate, why: `\`feature.txt\` changed after the cleared commit \`${gate.slice(0, 7)}\`.` });
  });

  it("sends the commits the records at the head name once the head moves past a round record, a gate's run and a verdict, and the commit that lapsed the inspection once one does; and none for a work item whose worktree holds no directory of its own (#426)", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work", "Plain work"], { world: pairWork, commitPollMs: 50 });
    const [a, b] = workItems as [(typeof workItems)[number], (typeof workItems)[number]];
    write(b.worktree, "plain.txt", "A plain file\n");
    const plain = commitAll(b.worktree, "feat: add a plain file");
    const gate = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    // Round 1 read the routing's commit, the one under the commit of its record.
    const routed = git(a.worktree, "rev-parse", `${gate}~1`).trim();
    const read = await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? c.workItem(a.id)?.commitMarks : undefined));
    expect(read).toEqual([
      { commit: routed, by: "round", round: 1 },
      { commit: gate, by: "gate" },
      { commit: gate, by: "verdict", is: "cleared" },
    ]);
    write(a.worktree, "feature.txt", "A greeting, changed after the inspection\n");
    const changed = commitAll(a.worktree, "fix: change the greeting");
    const lapsedRead = await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" ? c.workItem(a.id)?.commitMarks : undefined));
    expect(lapsedRead?.at(-1)).toEqual({ commit: changed, by: "lapse" });
    const plainRead = await c.until(() => (plain.startsWith(c.workItem(b.id)?.commits?.[0]?.hash ?? "-") ? c.workItem(b.id) : undefined));
    expect("commitMarks" in plainRead).toBe(false);
  });

  it("reads a head whose gate record and verdict block open with `iadd`, the spelling of the method's earlier name, as cleared at the same commit as before they were reopened (S5 of #1426)", async () => {
    const { c, a, gate } = await cleared();
    for (const path of ["inspection.md", "trail/gate.md"]) {
      const file = join(a.worktree, `agentory/threads/${NAME}`, path);
      writeFileSync(file, readFileSync(file, "utf8").replaceAll("```aicd", "```iadd"));
    }
    const reopened = commitAll(a.worktree, "chore: record the gate and the inspection under the earlier name");
    const read = await c.until(() => (reopened.startsWith(c.workItem(a.id)?.commits?.[0]?.hash ?? "-") ? c.workItem(a.id)?.inspection : undefined));
    expect(read).toEqual({ state: "cleared", commit: gate, why: null });
  });

  it("sends what came back on the way back with the work item: null on a cleared head, and on the head of a batch that hands a failed check the check with its close and no cleared commit, read with the lapse it made (#72, H4)", async () => {
    const { c, a } = await cleared();
    expect(c.workItem(a.id)?.cameBack).toBeNull();
    const check: HandedCheck = { check: { name: "records", head: "a".repeat(40), link: null } };
    write(a.worktree, `agentory/threads/${NAME}/trail/comments/batch-1.md`, batchRecordText({ workItem: NAME, batch: 1, sent: TODAY, head: "a".repeat(40), comments: [check] }));
    commitAll(a.worktree, "chore: hand what came back from the pull request");
    const back = await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" ? c.workItem(a.id)?.cameBack : undefined));
    expect(back).toEqual({ events: [{ kind: "check", name: "records", batch: 1, close: "open" }], cleared: null });
  });

  it("sends a lapsed inspection's sentence cut at 2000 characters, where it quotes a long line of a record the reader refuses", async () => {
    const { c, a, gate } = await cleared();
    const record = `agentory/threads/${NAME}/trail/rounds/round-2.md`;
    mkdirSync(join(a.worktree, record, ".."), { recursive: true });
    writeFileSync(join(a.worktree, record), roundRecord(`# Review round 2: ${NAME}`, "x".repeat(3000)));
    git(a.worktree, "add", record);
    git(a.worktree, "commit", "--quiet", "-m", "chore: record review round 2");
    const inspection = await lapsed(c, a.id);
    expect([inspection?.commit, inspection?.why?.length]).toEqual([gate, 2000]);
    expect(inspection?.why).toMatch(new RegExp(`^The records at the head do not read: the reader refuses line 4 of ${record.replace(/\./gu, "\\.")}: \`target: x+$`, "u"));
  });

  it("sends a work item with no `inspection` until it has read the branch, so a `ready` that goes out before git answered carries none, and the lists that follow the read carry the inspection, or null where the head holds none", async () => {
    const stood = await standing(cleanups, ["Cleared work", "Plain work"], { world: pairWork, commitPollMs: 60_000 });
    const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    const gate = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    await stood.d.close();
    // Each git call waits a fifth of a second, four times the wait of the daemon that starts now, so its `ready` goes out before it has read either branch.
    watchedGit(stood.made.base, 0.2);
    const c = await chainClient((await stood.start({ readyWaitMs: 50 })).url, cleanups);
    const ready = await c.message("ready");
    expect(ready.workItems.map((w) => [w.id, "inspection" in w])).toEqual([[a.id, false], [b.id, false]]);
    const read = await c.until(() => {
      const [clearedItem, uninspectedItem] = [c.workItem(a.id), c.workItem(b.id)];
      return clearedItem?.inspection?.state === "cleared" && uninspectedItem !== undefined && "inspection" in uninspectedItem ? [clearedItem.inspection, uninspectedItem.inspection] : undefined;
    });
    expect(read).toEqual([{ state: "cleared", commit: gate, why: null }, null]);
  });

});

describe("the work a branch took from another work item's branch", () => {
  it("sends `took` at the head that merged another work item's branch the base does not hold, with the merge, the commit it took, its work item and the sentence, and null once the branch is reset to the commit before the merge (scenario 5 of #457)", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 50 });
    const a = workItems[0]!;
    const NAME = "1795396351-cleared-work";
    write(a.worktree, `agentory/threads/${NAME}/routing.md`, routingText(NAME, branchOf(a), TODAY));
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing", "-m", `IADD-Routing: ${NAME}`);
    const own = git(a.worktree, "rev-parse", "HEAD").trim();
    // Another work item's branch from `main`, whose commit carries its routing trailer.
    git(made.repo, "checkout", "--quiet", "-b", "other", "main");
    write(made.repo, "other.txt", "Other\n");
    git(made.repo, "add", "other.txt");
    // Committed a minute after the work item's own commit, so that commit is the oldest the reading lists, as it is where a branch is merged after it was made.
    expect(spawnSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "IADD-Routing: 1795388800-other"], { cwd: made.repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } }).status).toBe(0);
    const taken = git(made.repo, "rev-parse", "HEAD").trim();
    git(made.repo, "checkout", "--quiet", "main");
    await c.until(() => (c.workItem(a.id)?.took === null ? true : undefined));
    git(a.worktree, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
    const merge = git(a.worktree, "rev-parse", "HEAD").trim();
    const took = await c.until(() => c.workItem(a.id)?.took ?? undefined);
    expect(took).toEqual({ at: merge, commit: taken, workItem: "1795388800-other", says: takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" }) });
    git(a.worktree, "reset", "--quiet", "--hard", own);
    // The lists carried `took` at the merge, so a null is the reading of the head after the reset.
    expect(await c.until(() => (c.workItem(a.id)?.took === null ? true : undefined))).toBe(true);
    // The base branch moves on with a commit of a work item that landed, and a merge of the base brings it: the base holds it, so nothing is named.
    write(made.repo, "landed.txt", "Landed\n");
    git(made.repo, "add", "landed.txt");
    git(made.repo, "commit", "--quiet", "-m", "feat: landed", "-m", "IADD-Routing: 1795388900-landed");
    git(a.worktree, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    const based = await c.until(() => (c.workItem(a.id)?.commits?.[0]?.subject === "merge main" ? c.workItem(a.id) : undefined));
    expect(based.took).toBeNull();
  });

  it("still names the merge where the stored base branch names no commit any more, as after it was renamed, since the base commit alone bounds the reading, as it bounds the chain's (scenario 5 of #457)", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 50 });
    const a = workItems[0]!;
    expect(a.baseBranch).toBe("main");
    const NAME = "1795396351-cleared-work";
    write(a.worktree, `agentory/threads/${NAME}/routing.md`, routingText(NAME, branchOf(a), TODAY));
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing", "-m", `IADD-Routing: ${NAME}`);
    git(made.repo, "checkout", "--quiet", "-b", "other", "main");
    write(made.repo, "other.txt", "Other\n");
    git(made.repo, "add", "other.txt");
    // Committed a minute after the work item's own commit, as in the case before.
    expect(spawnSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "IADD-Routing: 1795388800-other"], { cwd: made.repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } }).status).toBe(0);
    const taken = git(made.repo, "rev-parse", "HEAD").trim();
    git(made.repo, "checkout", "--quiet", "main");
    git(a.worktree, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
    const merge = git(a.worktree, "rev-parse", "HEAD").trim();
    await c.until(() => (c.workItem(a.id)?.took?.at === merge ? true : undefined));
    // The stored base branch now names no commit, and the head moves on.
    git(made.repo, "branch", "-m", "main", "trunk");
    write(a.worktree, "after.txt", "After\n");
    git(a.worktree, "add", "after.txt");
    git(a.worktree, "commit", "--quiet", "-m", "feat: after the merge");
    const after = await c.until(() => (c.workItem(a.id)?.commits?.[0]?.subject === "feat: after the merge" ? c.workItem(a.id) : undefined));
    expect(after.took).toEqual({ at: merge, commit: taken, workItem: "1795388800-other", says: takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" }) });
  });

  it("names a commit that carries `AICD-Routing:` alone, the key of a commit written under the method's new name, as the commit the branch took from another work item (S2 of #1426)", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 50 });
    const a = workItems[0]!;
    const NAME = "1795396351-cleared-work";
    write(a.worktree, `agentory/threads/${NAME}/routing.md`, routingText(NAME, branchOf(a), TODAY));
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing", "-m", `IADD-Routing: ${NAME}`);
    git(made.repo, "checkout", "--quiet", "-b", "other", "main");
    write(made.repo, "other.txt", "Other\n");
    git(made.repo, "add", "other.txt");
    // Committed a minute after the work item's own commit, as in the case before.
    expect(spawnSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "AICD-Routing: 1795388800-other"], { cwd: made.repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } }).status).toBe(0);
    const taken = git(made.repo, "rev-parse", "HEAD").trim();
    git(made.repo, "checkout", "--quiet", "main");
    git(a.worktree, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
    const merge = git(a.worktree, "rev-parse", "HEAD").trim();
    const took = await c.until(() => c.workItem(a.id)?.took ?? undefined);
    expect(took).toEqual({ at: merge, commit: taken, workItem: "1795388800-other", says: takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" }) });
  });
});

describe("the records of the back of an inspection", () => {
  const NAME = "1795400730-cleared-work";
  const headOf = (folder: string): string => git(folder, "rev-parse", "HEAD").trim();

  it("answers a `readBackRecords` with what the records of the work item's directory say at its branch's head, with the check its base names in `Test runner` where it names one, with the empty value for a work item with no directory, and with an error for an id it lists no work item under and for a branch whose head it cannot read", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work", "No directory", "Gone branch"], { world: threeWork, commitPollMs: 60_000 });
    const [a, b, gone] = workItems as [(typeof workItems)[number], (typeof workItems)[number], (typeof workItems)[number]];
    const gate = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    const cleared = await c.asked({ type: "readBackRecords", requestId: 1, workItemId: a.id });
    expect(cleared).toMatchObject({ type: "backRecords", requestId: 1, workItemId: a.id, records: { head: headOf(a.worktree), record: { commit: gate, branch: a.branch, item: NAME, gate, rounds: 1 }, lapsedBy: null, refusals: [], unreadRefusals: 0 } });
    expect(cleared.type === "backRecords" ? cleared.records.rounds.map(({ round, findings }) => [round, findings]) : null).toEqual([[1, []]]);
    // The base names no check, and then one, which the next read gives.
    expect(cleared).not.toHaveProperty("records.testRunner");
    baseNames(made.repo, "main", "suite");
    expect(await c.asked({ type: "readBackRecords", requestId: 5, workItemId: a.id })).toMatchObject({ type: "backRecords", records: { head: headOf(a.worktree), testRunner: "suite" } });
    baseNames(made.repo, "main", null);
    // Round 1 read the commit of the routing, the one below its own record's.
    expect(cleared.type === "backRecords" ? cleared.records.left : null).toEqual([
      { kind: "round", round: 1, paths: ["trail/rounds/round-1.md"], read: git(a.worktree, "rev-parse", `${gate}~1`).trim() },
      { kind: "gate", round: null, paths: ["trail/gate.md"], read: gate },
      { kind: "inspection", round: null, paths: ["inspection.md"], read: gate },
    ]);
    expect(await c.asked({ type: "readBackRecords", requestId: 2, workItemId: b.id })).toEqual({
      type: "backRecords",
      requestId: 2,
      workItemId: b.id,
      records: { head: headOf(b.worktree), record: null, lapsedBy: null, rounds: [], refusals: [], unreadRefusals: 0, left: [] },
    });
    expect(await c.asked({ type: "readBackRecords", requestId: 3, workItemId: 99 })).toEqual({ type: "error", requestId: 3, message: "no work item 99" });
    git(made.repo, "update-ref", "-d", `refs/heads/${gone.branch}`);
    expect(await c.asked({ type: "readBackRecords", requestId: 4, workItemId: gone.id })).toMatchObject({ type: "error", requestId: 4, message: expect.stringContaining(branchOf(gone)) });
  });

  it("answers a `readBackRecords` of a work item with no branch yet with the empty value, read at its worktree's HEAD", async () => {
    const { c, lone } = await daemonWithoutBranch(noBranch);
    c.send({ type: "readBackRecords", requestId: 1, workItemId: 1 });
    expect(await c.message("backRecords", (m) => m.requestId === 1)).toEqual({ type: "backRecords", requestId: 1, workItemId: 1, records: { head: lone, record: null, lapsedBy: null, rounds: [], refusals: [], unreadRefusals: 0, left: [] } });
  });

  it("names the commit that lapsed an inspection, read with the inspection the head holds, and sends a finding's words cut at 2000 characters", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 60_000 });
    const a = workItems[0]!;
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    writeFileSync(join(a.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(a.worktree, "commit", "--quiet", "-am", "fix: change the greeting");
    const lapsedBy = headOf(a.worktree);
    // A round recorded after the commit that lapsed the inspection, whose finding's symptom is long.
    const record = `agentory/threads/${NAME}/trail/rounds/round-2.md`;
    const fence = "```";
    writeFileSync(join(a.worktree, record), [`# Review round 2: ${NAME}`, "", `${fence}iadd`, `target: ${lapsedBy} against main`, fence, "", "## Findings", "", `### 1. ${"가".repeat(3000)}`, "", `${fence}iadd`, "severity: should", "location: `feature.txt:1`", fence, ""].join("\n"));
    git(a.worktree, "add", record);
    git(a.worktree, "commit", "--quiet", "-m", "chore: record review round 2");
    const answer = await c.asked({ type: "readBackRecords", requestId: 1, workItemId: a.id });
    expect(answer).toMatchObject({ type: "backRecords", records: { lapsedBy: { commit: lapsedBy, subject: "fix: change the greeting" } } });
    const found = answer.type === "backRecords" ? answer.records.rounds[1]?.findings[0] : undefined;
    expect(found?.says).toBe("가".repeat(2000));
  });
});

describe("the path of a work item", () => {
  const NAME = "1795400731-cleared-work";
  const STEPS = ["Route: Whole Owl Chain", "Review 1: no problem", "Tests: passed", "Inspection: cleared"];
  const steps = (answer: ServerMessage): string[] | null => (answer.type === "path" && answer.path !== null ? shown(answer.path.steps) : null);

  it("answers a `readPath` with the steps the committed records of the head give, with null for a work item with no directory, and with an error for an id it lists no work item under and for a branch whose head it cannot read (S24, S8)", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work", "No directory", "Gone branch"], { world: threeWork, commitPollMs: 60_000 });
    const [a, b, gone] = workItems as [(typeof workItems)[number], (typeof workItems)[number], (typeof workItems)[number]];
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    // A record the worktree alone holds is no step of the path.
    write(a.worktree, `agentory/threads/${NAME}/trail/rounds/round-2.md`, roundRecord("# Review round 2: x", `${a.baseCommit} against main`));
    const answer = await c.asked({ type: "readPath", requestId: 1, workItemId: a.id });
    expect(answer).toMatchObject({ type: "path", requestId: 1, path: { head: git(a.worktree, "rev-parse", "HEAD").trim(), unread: [], unplaced: [] } });
    expect(steps(answer)).toEqual(STEPS);
    expect(await c.asked({ type: "readPath", requestId: 2, workItemId: b.id })).toEqual({ type: "path", requestId: 2, path: null });
    expect(await c.asked({ type: "readPath", requestId: 3, workItemId: 99 })).toEqual({ type: "error", requestId: 3, message: "no work item 99" });
    git(made.repo, "update-ref", "-d", `refs/heads/${gone.branch}`);
    expect(await c.asked({ type: "readPath", requestId: 4, workItemId: gone.id })).toMatchObject({ type: "error", requestId: 4, message: expect.stringContaining(branchOf(gone)) });
  });

  it("is null for a work item with no branch yet", async () => {
    const { c } = await daemonWithoutBranch(noBranch);
    c.send({ type: "readPath", requestId: 1, workItemId: 1 });
    expect(await c.message("path", (m) => m.requestId === 1)).toEqual({ type: "path", requestId: 1, path: null });
  });

  it("is read in the repository's main checkout while the worktree's folder is gone, and refused in the words that name the branch once that is gone too (S33, S8)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 60_000 });
    const a = stood.workItems[0]!;
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    await stood.d.close();
    rmSync(a.worktree, { recursive: true });
    const c = await chainClient(await stood.start(), cleanups);
    expect(steps(await c.asked({ type: "readPath", requestId: 1, workItemId: a.id }))).toEqual(STEPS);
    git(stood.made.repo, "worktree", "prune");
    git(stood.made.repo, "update-ref", "-d", `refs/heads/${a.branch}`);
    expect(await c.asked({ type: "readPath", requestId: 2, workItemId: a.id })).toMatchObject({ type: "error", message: expect.stringContaining(branchOf(a)) });
  });
});

describe("the inspection after a restart of the daemon", () => {
  it("sends, from a second daemon started on the same run folder, the inspection of a cleared work item and of a lapsed one as the first daemon read them: the same states, the same commits and the same sentence, and no file of the run folder names either state", async () => {
    // The titles name neither state, since a work item's title, branch and folder stand in the run folder.
    const stood = await standing(cleanups, ["First work", "Second work"], { commitPollMs: 50, roleAdapter: roles({ proofer: clean }), readyMs: STATE_MS });
    const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    // The first is cleared by its chain, whose routing sends the work to a pull request, so the chain the store keeps rests with the pull request's sentence.
    expect(await stood.c.startChain(a.id, STATE_MS)).toBe("done");
    // The wait reads no state of the chain, so the read of the run folder below is what tells a state the store keeps.
    const rests = await stood.c.until(() => {
      const chain = stood.c.workItem(a.id)?.chain;
      return chain !== null && chain !== undefined && chain.state !== "running" && chain.stages.length === 4 ? chain : undefined;
    }, STATE_MS);
    expect(rests.says).toBe("Pull request #1 is open.");
    const clearedAt = git(a.worktree, "rev-parse", "HEAD~2").trim();
    const lapsedClearedAt = commitInspection(b.worktree, { workItem: "1795396352-second-work", branch: branchOf(b), base: b.baseCommit });
    writeFileSync(join(b.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(b.worktree, "commit", "--quiet", "-am", "fix: change the greeting");
    const inspections = (c: typeof stood.c) => () => {
      const [one, two] = [c.workItem(a.id)?.inspection, c.workItem(b.id)?.inspection];
      return one?.state === "cleared" && two?.state === "lapsed" ? [one, two] : undefined;
    };
    const before = await stood.c.until(inspections(stood.c), STATE_MS);
    expect(before).toEqual([
      { state: "cleared", commit: clearedAt, why: null },
      { state: "lapsed", commit: lapsedClearedAt, why: `\`feature.txt\` changed after the cleared commit \`${lapsedClearedAt.slice(0, 7)}\`.` },
    ]);
    await stood.d.close();
    // The daemon stores neither state: what the second daemon sends, it read again from the repository.
    const files = (readdirSync(stood.runDir, { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean }[]).filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));
    expect(files.map((file) => relative(stood.runDir, file))).toContain("repositories.json");
    expect(files.flatMap((file) => (/\b(?:cleared|lapsed)\b/iu.test(readFileSync(file, "utf8")) ? [relative(stood.runDir, file)] : []))).toEqual([]);

    const c = await chainClient(await stood.start(), cleanups);
    await c.message("ready", () => true, STATE_MS);
    expect(await c.until(inspections(c), STATE_MS)).toEqual(before);
  });

  it("sends the inspection, the route, the roles and the hotfix prefix of the base from the branch while the worktree's folder is gone, and as before once the worktree stands again at the same head (#1922)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 60_000 });
    const a = stood.workItems[0]!;
    const branch = "hotfix/cleared-work";
    git(a.worktree, "branch", "-m", branch);
    commitInspection(a.worktree, { workItem: "1795396353-cleared-work", branch, base: a.baseCommit });
    await stood.d.close();
    const file = join(stood.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { branch: string }[] }[] };
    stored.repositories[0]!.workItems[0]!.branch = branch;
    writeFileSync(file, JSON.stringify(stored));
    let asked = 1;
    const facts = async (c: typeof stood.c) => {
      expect(await c.asked({ type: "readLists", requestId: asked++ })).toMatchObject({ type: "done" });
      const { inspection, route, roles, hotfix } = c.workItem(a.id)!;
      return { inspection: inspection?.state, route: route?.route, roles, hotfix };
    };
    const first = await stood.start();
    const before = await facts(await chainClient(first, cleanups));
    expect(before).toMatchObject({ inspection: "cleared", route: "whole", roles: { planning: expect.any(String) }, hotfix: { prefix: "hotfix/" } });
    await first.d.close();

    rmSync(a.worktree, { recursive: true });
    const c = await chainClient(await stood.start(), cleanups);
    expect(await facts(c)).toEqual(before);
    // A base that moves meanwhile has the prefix read again, and a later read at the same head asks git for the head's commits no more.
    git(stood.made.repo, "commit", "--quiet", "--allow-empty", "-m", "chore: move the base");
    expect(await facts(c)).toEqual(before);
    const watched = watchedGit(stood.made.base);
    expect([await facts(c), watched.calls("log")]).toEqual([before, 0]);
    watched.stop();
    git(stood.made.repo, "worktree", "prune");
    git(stood.made.repo, "worktree", "add", "--quiet", a.worktree, branch);
    const head = git(a.worktree, "rev-parse", "HEAD").trim();
    // The branch is gone at the read that finds the folder again, so its head is not sent.
    git(stood.made.repo, "update-ref", "-d", `refs/heads/${branch}`);
    await facts(c);
    expect(c.workItem(a.id)).toMatchObject({ id: a.id });
    expect(c.workItem(a.id)).not.toHaveProperty("branchHead");
    git(stood.made.repo, "update-ref", `refs/heads/${branch}`, head);
    expect(await facts(c)).toEqual(before);
  });

  it("sends the inspection at the next read where the worktree's folder went or came back while the head was read", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 60_000 });
    const a = workItems[0]!;
    /** Reads the lists while git is held at a command that `when` tests, and does `meanwhile`. */
    const readWhile = async (when: string, meanwhile: () => void) => {
      const apart = mkdtempSync(join(made.base, "held-"));
      const held = heldGit(apart, when);
      const read = c.asked({ type: "readLists", requestId: 1 });
      await until(() => (held.waiting() ? true : undefined), "the read of the head to reach git");
      meanwhile();
      held.release();
      expect(await read).toMatchObject({ type: "done" });
      c.messages.length = 0;
    };
    const state = async () => {
      expect(await c.asked({ type: "readLists", requestId: 2 })).toMatchObject({ type: "done" });
      const { inspection } = c.workItem(a.id)!;
      c.messages.length = 0;
      return inspection?.state;
    };
    const back = (): void => {
      git(made.repo, "worktree", "prune");
      git(made.repo, "worktree", "add", "--quiet", a.worktree, branchOf(a));
    };
    commitInspection(a.worktree, { workItem: "1795396354-cleared-work", branch: branchOf(a), base: a.baseCommit });
    await readWhile('case "$*" in *inspection.md*) true ;; *) false ;; esac', () => rmSync(a.worktree, { recursive: true }));
    back();
    expect(await state()).toBe("cleared");

    writeFileSync(join(a.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(a.worktree, "commit", "--quiet", "-am", "fix: change the greeting");
    rmSync(a.worktree, { recursive: true });
    await readWhile('[ "$1" = log ]', back);
    expect(await state()).toBe("lapsed");
  });

  it("sends the route and the roles once a folder that is copied back holds both its records and its `.git`, whichever came back first, and reads nothing at the same head until then", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, commitPollMs: 60_000 });
    const a = stood.workItems[0]!;
    commitInspection(a.worktree, { workItem: "1795396355-cleared-work", branch: branchOf(a), base: a.baseCommit });
    await stood.d.close();
    const link = join(a.worktree, ".git");
    const text = readFileSync(link, "utf8");
    rmSync(join(a.worktree, "agentory"), { recursive: true });
    const other = await stood.start();
    const early = await chainClient(other, cleanups);
    expect(await early.asked({ type: "readLists", requestId: 1 })).toMatchObject({ type: "done" });
    expect(early.workItem(a.id)).toMatchObject({ roles: null });
    git(a.worktree, "checkout", "--", "agentory");
    early.messages.length = 0;
    expect(await early.asked({ type: "readLists", requestId: 2 })).toMatchObject({ type: "done" });
    expect(early.workItem(a.id)).toMatchObject({ route: { route: "whole" }, roles: { planning: expect.any(String) } });
    await other.d.close();
    rmSync(link);
    // The daemon starts on the folder without its `.git`, so its first read of the head finds the directory there and git fails in it.
    const c = await chainClient(await stood.start(), cleanups);
    let asked = 1;
    const facts = async () => {
      expect(await c.asked({ type: "readLists", requestId: asked++ })).toMatchObject({ type: "done" });
      const { route, roles } = c.workItem(a.id)!;
      return { route: route?.route, roles };
    };
    expect(await facts()).toEqual({ route: undefined, roles: null });
    const watched = watchedGit(stood.made.base);
    expect([await facts(), watched.calls("log")]).toEqual([{ route: undefined, roles: null }, 0]);
    watched.stop();
    writeFileSync(link, text);
    expect(await facts()).toEqual({ route: "whole", roles: { planning: expect.any(String), implementation: expect.any(String) } });
  });
});
