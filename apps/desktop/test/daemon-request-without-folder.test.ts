// layer: daemon
// How a request goes on where a person removed the folder of one of its work
// items by hand (#1922, `frame/design.md` Q1, Q2 and Q5): that work item holds
// back the others only while the record the daemon holds of it needs a word of
// the person's or holds no batch, in the running daemon, after a start and once
// the branch says so, and no chain starts in the folder that is gone. Every
// daemon runs on the fake adapter, on a temporary repository with git real, and
// no case starts an agent. The answers of such a request's batch are
// `daemon-branch-record.test.ts`'s, what the hold decides from what is read is
// `request-hold.test.ts`'s, and a request whose folders stand is
// `chain-start-stopped.test.ts`'s.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { withDecision, withNoBatch } from "../src/daemon/decision-record-text";
import { roles } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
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
const STOPPED = { state: "stopped", says: "The chain stopped: a round failed.", stages: [], since: NOW };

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
  const start = async () => {
    const c = await client(await stood.start({ roleAdapter: roles() }), cleanups);
    return { c, ready: await c.message("ready") };
  };
  /** The first work item's chain once it ran its round. */
  const ranRound = (c: Awaited<ReturnType<typeof client>>) => c.until(() => (c.workItem(a.id)?.chain?.stages.some(({ kind, round }) => kind === "round" && round === 1) === true ? true : undefined));
  return { a, b, repo: stood.made.repo, base: stood.made.base, start, ranRound, remove: () => rmSync(b.worktree, { recursive: true }) };
}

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

  it("goes on at the daemon's start with no press where the other's chain rested on the hold, and starts no chain in the folder that is gone: one that rested there too stops with a sentence that names the folder, and keeps its request (Q1, Q2)", async () => {
    const s = await request(BATCH, [RESTS, { ...RESTS, says: "The work item waits for its request's answers: Goes on." }]);
    s.remove();
    const { c } = await s.start();
    await s.ranRound(c);
    const stopped = await c.chain(s.b.id, "stopped");
    expect(stopped.says).toBe(`The chain did not go on after the answers. The folder of work item ${String(s.b.id)} is gone: ${s.b.worktree}.`);
    expect([stopped.stages, c.workItem(s.b.id)?.request, existsSync(s.b.worktree)]).toEqual([[], 1, false]);
  });

  it("waits while the branch holds no batch of it, and goes on with no press once a pass read a commit of the branch that holds one (Q2)", async () => {
    const s = await request(NO_BATCH, [RESTS, null]);
    s.remove();
    const { c } = await s.start();
    expect(await c.startChain(s.a.id)).toBe("The work item waits for its request's other work items to be framed: Gone.");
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
});
