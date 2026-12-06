// layer: pty
// What the daemon reads of a work item's records at its branch's head
// (`src/daemon/daemon-reads.ts`): the inspection the head holds and the
// commit that lapsed it, the work the branch took from another work item's
// branch, and the records of the back of an inspection, its earlier
// inspections among them. Every daemon runs
// on the fake adapter, on a temporary repository, and no case starts an
// agent.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { branchOf, git } from "./repositories";
import { commitInspection, inspectionWith, roundRecord } from "./chain-roles";
import { client as chainClient, standing } from "./chain-run";
import { commitAll, TODAY, write } from "./chain-work-item";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { takenWorkSays } from "../src/daemon/chain/standing";
import { cleanups, watchedGit, daemonWithoutBranch, noBranchWorld } from "./daemon-run";
import { world } from "./worlds";

/** The world of `daemonWithoutBranch`, built once for this file. */
const noBranch = world(() => noBranchWorld());

describe("the inspection a work item's head holds", { timeout: 60_000 }, () => {
  const NAME = "1795396351-cleared-work";
  /** A daemon whose one work item's branch the case clears by committing the records, and the work item once the lists carry its inspection as `cleared`. */
  async function cleared() {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { commitPollMs: 50 });
    const a = workItems[0]!;
    const gate = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    // The case sends nothing from here on: what the lists carry, the daemon read by itself.
    const inspection = await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? c.workItem(a.id)?.inspection : undefined));
    expect(inspection).toEqual({ state: "cleared", commit: gate, why: null });
    return { made, c, a, gate };
  }
  const lapsed = (c: Awaited<ReturnType<typeof cleared>>["c"], id: number) => c.until(() => (c.workItem(id)?.inspection?.state === "lapsed" ? c.workItem(id)?.inspection : undefined));

  it("sends the head as reviewed, with the route the routing at the head names, where the route takes no inspection and the rounds hold, and stops once a commit after the round owes another (scenario 8)", async () => {
    const { c, workItems } = await standing(cleanups, ["Reviewed work"], { commitPollMs: 50 });
    const a = workItems[0]!;
    const directory = `agentory/threads/${NAME}`;
    write(a.worktree, `${directory}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "review", destination: "stop", answered: TODAY }));
    const routed = commitAll(a.worktree, "chore: declare the work item's routing");
    write(a.worktree, `${directory}/trail/rounds/round-1.md`, roundRecord(`# Review round 1: ${NAME}`, `${routed} against main`));
    const settledAt = commitAll(a.worktree, "chore: record review round 1");
    const reviewed = await c.until(() => (c.workItem(a.id)?.reviewed === settledAt ? c.workItem(a.id) : undefined));
    expect([reviewed.route, reviewed.inspection]).toEqual([{ route: "review", destination: "stop" }, null]);
    write(a.worktree, "feature.txt", "A greeting, changed after the round\n");
    const moved = commitAll(a.worktree, "fix: change the greeting");
    const owed = await c.until(() => (moved.startsWith(c.workItem(a.id)?.commits?.[0]?.hash ?? "-") ? c.workItem(a.id) : undefined));
    expect(["reviewed" in owed, owed.route]).toEqual([false, { route: "review", destination: "stop" }]);
  });

  it("sends the route left to the orchestrator with no judgment while the routing's block holds none, and with the judgment once a commit of the judged routing stands at the head, a judged direct as direct", async () => {
    const { c, workItems } = await standing(cleanups, ["Left work"], { commitPollMs: 50 });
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
    const { c, workItems } = await standing(cleanups, ["Cleared work", "Plain work"], { commitPollMs: 50 });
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
    const stood = await standing(cleanups, ["Cleared work", "Uninspected work"], { commitPollMs: 60_000 });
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

  it("sends no inspection for a work item whose head holds none, though a pane of it prints `Verdict: cleared` and its stored chain rests", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { commitPollMs: 50, commandFor: () => ({ command: "/bin/sh", args: ["-c", "printf 'Verdict: cleared\\n'; sleep 30"], env: {} }) });
    const a = stood.workItems[0]!;
    // The records of a chain that has a gate's run and no inspection, and a stored chain that rests, which the store's file is given.
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit, inspection: false });
    expect((await stood.c.asked({ type: "setWorkItem", requestId: 9, id: a.id, pinned: true })).type).toBe("done");
    await stood.d.close();
    const file = join(stood.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain?: unknown }[] }[] };
    Object.assign(stored.repositories[0]?.workItems.find(({ id }) => id === a.id) ?? {}, { chain: { state: "rested", says: "The inspector cleared ccccccc, after round 1.", since: 3, stages: [] } });
    writeFileSync(file, JSON.stringify(stored));
    const c = await chainClient((await stood.start()).url, cleanups);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: a.id });
    const { session } = await c.message("started");
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes("Verdict: cleared")) ? true : undefined));
    // The read of the branch has run once it lists the commits of the records, and the chain still rests.
    const read = await c.until(() => {
      const item = c.workItem(a.id);
      return item?.commits?.some(({ subject }) => subject === "chore: record the broad gate's run") ? item : undefined;
    });
    expect(read.chain).toMatchObject({ state: "rested" });
    expect(read.inspection).toBeNull();
  });
});

describe("the work a branch took from another work item's branch", { timeout: 60_000 }, () => {
  it("sends `took` at the head that merged another work item's branch the base does not hold, with the merge, the commit it took, its work item and the sentence, and null once the branch is reset to the commit before the merge (scenario 5 of #457)", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Took work"], { commitPollMs: 50 });
    const a = workItems[0]!;
    const NAME = "1795396351-took-work";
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
    const { made, c, workItems } = await standing(cleanups, ["Took work"], { commitPollMs: 50 });
    const a = workItems[0]!;
    expect(a.baseBranch).toBe("main");
    const NAME = "1795396351-took-work";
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
});

describe("the records of the back of an inspection", { timeout: 60_000 }, () => {
  const NAME = "1795400730-cleared-work";
  const headOf = (folder: string): string => git(folder, "rev-parse", "HEAD").trim();

  it("answers a `readBackRecords` with what the records of the work item's directory say at its branch's head, with the empty value for a work item with no directory, and with an error for an id it lists no work item under and for a branch whose head it cannot read", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work", "No directory", "Gone branch"], { commitPollMs: 60_000 });
    const [a, b, gone] = workItems as [(typeof workItems)[number], (typeof workItems)[number], (typeof workItems)[number]];
    const gate = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    const cleared = await c.asked({ type: "readBackRecords", requestId: 1, workItemId: a.id });
    expect(cleared).toMatchObject({ type: "backRecords", requestId: 1, workItemId: a.id, records: { head: headOf(a.worktree), record: { commit: gate, branch: a.branch, item: NAME, gate, rounds: 1 }, lapsedBy: null, refusals: [], unreadRefusals: 0 } });
    expect(cleared.type === "backRecords" ? cleared.records.rounds.map(({ round, findings }) => [round, findings]) : null).toEqual([[1, []]]);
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
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { commitPollMs: 60_000 });
    const a = workItems[0]!;
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    writeFileSync(join(a.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(a.worktree, "commit", "--quiet", "-am", "fix: change the greeting");
    const lapsedBy = headOf(a.worktree);
    // A round recorded after the commit that lapsed the inspection, whose finding's symptom and severity are long.
    const record = `agentory/threads/${NAME}/trail/rounds/round-2.md`;
    const fence = "```";
    writeFileSync(join(a.worktree, record), [`# Review round 2: ${NAME}`, "", `${fence}iadd`, `target: ${lapsedBy} against main`, fence, "", "## Findings", "", `### 1. ${"가".repeat(3000)}`, "", `${fence}iadd`, `severity: ${"s".repeat(3000)}`, "location: `feature.txt:1`", fence, ""].join("\n"));
    git(a.worktree, "add", record);
    git(a.worktree, "commit", "--quiet", "-m", "chore: record review round 2");
    const answer = await c.asked({ type: "readBackRecords", requestId: 1, workItemId: a.id });
    expect(answer).toMatchObject({ type: "backRecords", records: { lapsedBy: { commit: lapsedBy, subject: "fix: change the greeting" } } });
    const found = answer.type === "backRecords" ? answer.records.rounds[1]?.findings[0] : undefined;
    expect([found?.says, found?.severity.length]).toEqual(["가".repeat(2000), 2000]);
  });

  it("sends each earlier inspection the head's records hold, with the subject of the commit that lapsed it cut at 2000 characters and that commit made outside the chain (#66, H3)", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { commitPollMs: 60_000 });
    const a = workItems[0]!;
    const cleared = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    writeFileSync(join(a.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(a.worktree, "commit", "--quiet", "-am", `fix: ${"가".repeat(3000)}`);
    const lapsedBy = headOf(a.worktree);
    // The second run clears the commit by hand, as the way back's inspector does.
    const inspection = `agentory/threads/${NAME}/inspection.md`;
    writeFileSync(join(a.worktree, inspection), inspectionWith(readFileSync(join(a.worktree, inspection), "utf8"), NAME, 2, `${lapsedBy} against main`));
    git(a.worktree, "commit", "--quiet", "-am", "chore: record the inspector's verdict");
    const answer = await c.asked({ type: "readBackRecords", requestId: 1, workItemId: a.id });
    const earlier = answer.type === "backRecords" ? answer.records.earlier : undefined;
    expect(earlier?.map(({ run, commit, lapsedBy: by, wayBack }) => [run, commit, by?.commit, by?.outsideChain, by?.subject.length, wayBack])).toEqual([[1, cleared, lapsedBy, true, 2000, [lapsedBy, headOf(a.worktree)]]]);
    expect(earlier?.[0]?.lapsedBy?.subject).toBe(`fix: ${"가".repeat(1995)}`);
  });
});
