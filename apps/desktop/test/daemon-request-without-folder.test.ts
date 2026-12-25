// layer: daemon
// How a request goes on where a person removed the folder of one of its work
// items by hand (#1922, `frame/design.md` Q1, Q2, Q4 and Q5): that work item holds
// back the others only while the record the daemon holds of it needs a word of
// the person's or holds no batch, in the running daemon, after a start and once
// the branch says so, its archive, its delete and its folder's return end the
// wait, and no chain starts in the folder that is gone: one that waited there
// goes on once the folder is back. The turn a request takes at the daemon's
// start with its folders standing, and what a turn reads while the request
// waits, stand here too. Every
// daemon runs on the fake adapter, on a temporary repository with git real, and
// no case starts an agent. The answers of such a request's batch are
// `daemon-branch-record.test.ts`'s, what the hold decides from what is read is
// `request-hold.test.ts`'s, and a request whose folders stand is
// `chain-start-stopped.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { READING_SAYS } from "../src/daemon/chain/says";
import { withDecision, withNoBatch } from "../src/daemon/decision-record-text";
import type { Chain } from "../src/shared/protocol-chain";
import { roles } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
import { NONE_RUNNING } from "./daemon-run";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { type Cleanups, NOW, TODAY, commitAll, write } from "./chain-work-item";
import { branchOf, git, writeStore } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const pair = world(() => stageWorld("built", ["Goes on", "Gone"]));
const NAMES = ["1795388700-goes-on", "1795388701-gone"] as const;
/** A record whose batch asked the person nothing, and one that holds no batch. */
const BATCH = withNoBatch("", "The framer left no question.");
const NO_BATCH = withDecision("", { kind: "scope", decided: "The issue's words stand.", grounds: "The issue names them." });
/** A chain as the store holds one that rests on its request's hold, and one that stopped. */
const RESTS = { state: "rested", says: "The work item waits for its request's other work items to be framed: Gone.", stages: [], since: NOW, waits: "request" };
const PARKED = { state: "parked", says: "The work item waits for the answers of its batch, on the question screen.", stages: [], since: NOW };
const STOPPED = { state: "stopped", says: "The chain stopped: a round failed.", stages: [], since: NOW };

type Client = Awaited<ReturnType<typeof client>>;
/** Two work items of request 1 whose branches hold their records, the second's with the record given, each with the chain given in the store, and what starts a daemon on them. */
async function request(gone: string, chains: readonly [object | null, object | null] = [null, null]) {
  const stood = await standing(cleanups, ["Goes on", "Gone"], { world: pair, roleAdapter: roles() });
  const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
  for (const [at, item] of [a, b].entries()) {
    write(item.worktree, `agentory/threads/${NAMES[at]!}/routing.md`, routingText(NAMES[at]!, branchOf(item), TODAY));
    write(item.worktree, `agentory/threads/${NAMES[at]!}/decisions.md`, at === 0 ? BATCH : gone);
    commitAll(item.worktree, "chore: declare the routing by hand");
  }
  await stood.d.close();
  writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: 1 })));
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain: unknown }[] }[] };
  for (const item of store.repositories[0]!.workItems) item.chain = chains[item.id === a.id ? 0 : 1];
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  /** Starts a daemon with no window connected. */
  const daemon = (options: { commitPollMs?: number } = {}) => stood.start({ roleAdapter: roles(), ...options });
  const start = async (options: { commitPollMs?: number } = {}) => {
    const stood = await daemon(options);
    const c = await client(stood, cleanups);
    return { d: stood.d, c, ready: await c.message("ready") };
  };
  /** The work item's chain once it ran its round, the first one's where none is given. */
  const ranRound = (c: Awaited<ReturnType<typeof client>>, id = a.id) => c.until(() => (c.workItem(id)?.chain?.stages.some(({ kind, round }) => kind === "round" && round === 1) === true ? true : undefined));
  /** The work item's chain as the store's file holds it, which a case reads where no window is connected. */
  const stored = (id: number) => (JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null }[] }[] }).repositories[0]!.workItems.find((item) => item.id === id)?.chain;
  const away = join(stood.made.base, "folder-away");
  return { a, b, repo: stood.made.repo, base: stood.made.base, start, daemon, stored, ranRound, remove: () => rmSync(b.worktree, { recursive: true }), takeAway: () => renameSync(b.worktree, away), putBack: () => renameSync(away, b.worktree) };
}

/** The sentence of a chain that waits for its work item's folder. */
const waitsFor = ({ id, worktree }: { id: number; worktree: string }): string => `The work item waits: the folder of work item ${String(id)} is gone: ${worktree}.`;
/** A time between two passes that none of a case's waits reaches, so nothing but the act the case makes can start a chain after the pass at the window's connection. */
const NO_PASS = { commitPollMs: 600_000 };
const HELD = "The work item waits for its request's other work items to be framed: Gone.";

describe("a request with a work item whose folder a person removed by hand", () => {
  it("is held by it no longer where its batch asks nothing: the other's chain starts at a press, in the daemon that ran as the folder went and in one started after (Q1)", async () => {
    const s = await request(BATCH);
    const { c } = await s.start();
    s.remove();
    expect(await c.startChain(s.a.id)).toBe("done");
    await s.ranRound(c);

    const later = await request(BATCH);
    later.remove();
    const second = await later.start();
    expect(await second.c.startChain(later.a.id)).toBe("done");
    await later.ranRound(second.c);
    expect([existsSync(s.b.worktree), existsSync(later.b.worktree)]).toEqual([false, false]);
  });

  it("goes on at the daemon's start with no press where the other's chain rested on the hold, and starts no chain in the folder that is gone: one that rested there too goes on resting with a sentence that names the folder, and keeps its request (Q1, Q2, Q4)", async () => {
    const s = await request(BATCH, [RESTS, { ...RESTS, says: "The work item waits for its request's answers: Goes on." }]);
    s.remove();
    const { c } = await s.start();
    await s.ranRound(c);
    expect(c.workItem(s.b.id)?.chain).toEqual({ ...RESTS, says: waitsFor(s.b) });
    expect([c.workItem(s.b.id)?.request, existsSync(s.b.worktree)]).toEqual([1, false]);
  });

  it("waits while the branch holds no batch of it, and goes on with no press once a pass read a commit of the branch that holds one (Q2)", async () => {
    const s = await request(NO_BATCH, [RESTS, null]);
    s.remove();
    const { c } = await s.start();
    expect(await c.startChain(s.a.id)).toBe(HELD);
    expect(c.workItem(s.a.id)?.chain?.state).toBe("rested");
    const other = join(s.base, "other-worktree");
    git(s.repo, "worktree", "prune");
    git(s.repo, "worktree", "add", "--quiet", other, branchOf(s.b));
    write(other, `agentory/threads/${NAMES[1]}/decisions.md`, BATCH);
    commitAll(other, "chore: record the batch");
    await s.ranRound(c);
    expect(existsSync(s.b.worktree)).toBe(false);
  });

  it("keeps a stopped work item whose branch holds its batch at the daemon's start, and is left by one whose branch holds none, after which the other's chain goes on (Q5)", async () => {
    const keeps = await request(BATCH, [null, STOPPED]);
    keeps.remove();
    const kept = await keeps.start();
    expect(kept.ready.workItems.map(({ request }) => request)).toEqual([1, 1]);

    const leaves = await request(NO_BATCH, [RESTS, STOPPED]);
    leaves.remove();
    const left = await leaves.start();
    const own = left.ready.workItems.find(({ id }) => id === leaves.b.id)?.request ?? null;
    expect([left.ready.workItems.find(({ id }) => id === leaves.a.id)?.request, own === null || own === 1]).toEqual([1, false]);
    await leaves.ranRound(left.c);
  });

  it.each([
    ["archived", async (c: Client, id: number) => c.asked({ type: "archiveWorkItem", requestId: 70, id, running: NONE_RUNNING })],
    [
      "deleted",
      async (c: Client, id: number) => {
        const loss = await c.asked({ type: "readLoss", requestId: 71, id });
        return c.asked({ type: "deleteWorkItem", requestId: 72, id, stamp: loss.type === "workItemLoss" ? loss.loss.stamp : "", force: true, running: NONE_RUNNING });
      },
    ],
  ])("goes on with no press once that work item, which holds no batch, is %s, with no pass after it (Q4)", async (_act, act) => {
    const s = await request(NO_BATCH, [RESTS, null]);
    s.remove();
    const { c } = await s.start(NO_PASS);
    expect(await c.startChain(s.a.id)).toBe(HELD);
    expect(await act(c, s.b.id)).toMatchObject({ type: "done" });
    await s.ranRound(c);
  });

  it("waits on where git refuses to remove the folder of a work item with no batch, and goes on with no press where git removed it in part, which archives the work item though the archive is answered with an error (Q4)", async () => {
    const s = await request(NO_BATCH, [RESTS, null]);
    const { c } = await s.start(NO_PASS);
    const path = process.env.PATH ?? "";
    const bin = join(s.base, "refusing-bin");
    mkdirSync(bin);
    cleanups.push(() => {
      process.env.PATH = path;
    });
    /** Asks for the archive that removes the folder, with a git that runs `first` at the removal and refuses. */
    const refused = async (requestId: number, first: string) => {
      standIn(join(bin, "git"), `if [ "$1" = worktree ] && [ "$2" = remove ]; then ${first} echo 'fatal: refused by the stand-in' >&2; exit 1; fi\nPATH='${path}' exec git "$@"`);
      process.env.PATH = `${bin}:${path}`;
      const plan = await c.asked({ type: "planArchive", requestId: requestId + 10, id: s.b.id });
      const stamp = "stamp" in plan ? plan.stamp : "";
      const answer = await c.asked({ type: "archiveWorkItem", requestId, id: s.b.id, running: NONE_RUNNING, removeFolder: { stamp, keep: [] } });
      process.env.PATH = path;
      return answer;
    };
    expect(await refused(73, "")).toMatchObject({ type: "error", message: "fatal: refused by the stand-in" });
    expect(await c.startChain(s.a.id)).toBe(HELD);
    expect(await refused(74, `rm -f '${join(s.b.worktree, "agentory", "threads", NAMES[1], "decisions.md")}';`)).toMatchObject({ type: "error", message: expect.stringContaining("Git removed the folder in part") });
    await s.ranRound(c);
  });

  it("goes on with no press once the folder is back with a batch no commit holds, and starts the other's chain once (Q4)", async () => {
    const s = await request(NO_BATCH, [RESTS, null]);
    write(s.b.worktree, `agentory/threads/${NAMES[1]}/decisions.md`, BATCH);
    s.takeAway();
    const { c } = await s.start({ commitPollMs: 50 });
    expect(await c.startChain(s.a.id)).toBe(HELD);
    s.putBack();
    await s.ranRound(c);
    const ended = await c.until(() => (c.workItem(s.a.id)?.chain?.state === "running" ? undefined : c.workItem(s.a.id)?.chain));
    expect(ended?.stages.filter(({ kind, round }) => kind === "round" && round === 1)).toHaveLength(1);
  });

  it.each([
    ["rested on the hold", RESTS],
    ["was parked, with no question open now", PARKED],
  ])("has the chain that %s in the folder that is gone wait for the folder, and start with no press at the first pass, which never found the folder gone (Q4)", async (_was, chain) => {
    const s = await request(BATCH, [null, chain]);
    s.takeAway();
    const stood = await s.daemon();
    const waits = await until(() => {
      const now = s.stored(s.b.id);
      return now?.says === waitsFor(s.b) ? now : undefined;
    }, "the chain to wait for its folder");
    expect(waits).toMatchObject({ state: "rested", waits: "request" });
    s.putBack();
    const c = await client(stood, cleanups);
    await c.message("ready");
    await s.ranRound(c, s.b.id);
  });

  it("has the chain wait on while the folder that came back holds no `.git`, as one that is copied back does, and start once it does (Q4)", async () => {
    const s = await request(BATCH, [null, RESTS]);
    const [git_, aside] = [join(s.b.worktree, ".git"), join(s.base, "git-aside")];
    renameSync(git_, aside);
    s.takeAway();
    const { c } = await s.start({ commitPollMs: 50 });
    await c.until(() => (c.workItem(s.b.id)?.chain?.says === waitsFor(s.b) ? true : undefined));
    s.putBack();
    const waits = await c.until(() => (c.workItem(s.b.id)?.chain?.says === waitsFor(s.b) ? undefined : c.workItem(s.b.id)?.chain));
    expect(waits).toMatchObject({ state: "rested", waits: "request" });
    renameSync(aside, git_);
    await s.ranRound(c, s.b.id);
  });
});

describe("a request whose folders all stand and that waits for a batch", () => {
  it("has a turn read each work item's record once, though two chains rest on the hold and one takes a new sentence, and calls made while the queue is held take one turn once it goes on", async () => {
    const s = await request(NO_BATCH);
    const { d } = await s.start(NO_PASS);
    await d["readingCommits"];
    const { chainStart } = d["parts"];
    for (const { id } of [s.a, s.b]) chainStart.chainSet(id, { ...RESTS, says: "An earlier sentence." } as Chain);
    let go = (): void => {};
    const held = new Promise<void>((resolve) => (go = resolve));
    void d["changes"].queue({ workItem: s.a.id }, () => held);
    const reads = vi.spyOn(chainStart, "batchItemOf");
    for (let call = 0; call < 3; call += 1) d["startRequest"](1);
    go();
    await d["changes"].ended();
    expect(reads.mock.calls.map(([{ item }]) => item.id)).toEqual([s.a.id, s.b.id]);
    // The one with no batch holds the other, and nothing of the other holds it, so its sentence stays.
    expect([s.stored(s.a.id)?.says, s.stored(s.b.id)?.says]).toEqual([HELD, "An earlier sentence."]);
    // A call after the turn takes a turn again.
    d["startRequest"](1);
    await d["changes"].ended();
    expect(reads).toHaveBeenCalledTimes(4);
  });
});

describe("a request whose folders all stand and whose batch is answered", () => {
  it("starts no chain in a work item an archive is under way for: the chain goes on resting with why, a turn that finds it so again sends no lists, and it starts at a turn once no archive is under way, which the window is told of", async () => {
    const s = await request(BATCH);
    const { d, c } = await s.start(NO_PASS);
    await d["readingCommits"];
    d["parts"].chainStart.chainSet(s.b.id, RESTS as Chain);
    d["archiving"].add(s.b.id);
    d["startRequest"](1);
    const waits = await c.until(() => (c.workItem(s.b.id)?.chain?.says.includes("archived") === true ? c.workItem(s.b.id)?.chain : undefined));
    expect(waits).toEqual({ ...RESTS, says: `The work item waits: work item ${String(s.b.id)} is archived, restore it first.` });
    const from = c.messages.length;
    d["startRequest"](1);
    // A start is judged in the same queue, after the turn, and what a client asks after it is answered after any list the turn sent.
    expect(await c.startChain(s.b.id)).toBe(`work item ${String(s.b.id)} is archived, restore it first`);
    await c.asked({ type: "readLoss", requestId: 75, id: s.b.id });
    expect(c.messages.slice(from).map(({ type }) => type)).not.toContain("inbox");
    d["archiving"].delete(s.b.id);
    d["startRequest"](1);
    await s.ranRound(c, s.b.id);
    // The window is told of the start itself, before the run's first stage.
    expect(c.messages.some((m) => m.type === "inbox" && m.workItems.some(({ id, chain }) => id === s.b.id && chain?.says === READING_SAYS))).toBe(true);
  });

  it.each([
    ["rested on the hold", RESTS],
    ["was parked, with no question open now", PARKED],
  ])("starts at the daemon's start the chain that %s, with no window connected, since the daemon before can have ended between the last answer and the start", async (_was, chain) => {
    const s = await request(BATCH, [chain, null]);
    await s.daemon();
    const first = await until(() => s.stored(s.a.id)?.stages.at(0), "the chain's first stage");
    expect([first.kind, first.round]).toEqual(["round", 1]);
  });
});
