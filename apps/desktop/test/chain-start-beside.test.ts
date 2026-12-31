// layer: daemon
// Two starts of one work item's chain at once (#2026): the start that brings
// a branch up to its base, which takes no step of the queue of the
// repository's changes (`src/daemon/daemon-chain-start.ts#ChainStartSubject.startBringUp`),
// beside each start that does and whose refusal is stored. One run stands,
// the stored chain is that run's, and no list says that it stopped. The first
// two cases ask for the second start by a person's act through the client and run
// the chain on the fake adapter; the others, the press of two windows and each
// such start in one daemon, have a promise of the case's as the chain's run. Every start reads real git and
// a real store, and no case starts an agent or a pane. What a refused start
// stores from values stands in `chain-restart.test.ts`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RefusedStart } from "../src/daemon/chain-restart";
import type { Daemon } from "../src/daemon/daemon";
import { READING_SAYS } from "../src/daemon/chain/says";
import { withNoBatch, withStep } from "../src/daemon/decision-record-text";
import type { Chain } from "../src/shared/protocol-chain";
import { clean, roles } from "./chain-roles";
import { delegated, onOwlChain } from "./chain-delegated";
import { client, heldGit, stageWorld, standing, standingWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, commitAll, write } from "./chain-work-item";
import { git } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const mergedWork = world(() => standingWorld(["Merged work"]));
const settledWork = world(() => stageWorld("settled"));

/** The chain of the first work item as the store's file holds it. */
const storedChain = (runDir: string): Chain | null =>
  (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null }[] }[] }).repositories.flatMap(({ workItems }) => workItems).find(({ id }) => id === 1)?.chain ?? null;

/**
 * Holds both starts of a case before either takes the worktree's turn, by a
 * word of the person's that is being written, which every start waits for
 * first. `refused` waits until the start the case asks for second waits too,
 * lets the word land, so the starts take the turn in the order they were asked
 * for, and gives the sentence the second is refused with, or that it started.
 */
function crossing(d: Daemon, worktree: string) {
  const begins = vi.spyOn(d["parts"].chainStart as unknown as { beginChain: (...given: unknown[]) => Promise<void> }, "beginChain");
  begins.mockClear();
  let written = (): void => {};
  d["words"].set(worktree, new Promise<void>((resolve) => (written = resolve)));
  const refused = async (): Promise<string> => {
    await until(() => (begins.mock.calls.length === 2 ? true : undefined), "a second start that waits beside the first");
    const second = begins.mock.results[1]?.value as Promise<void>;
    written();
    return second.then(() => "started", (error: Error) => error.message);
  };
  return { refused };
}

/** Gives Owlery the merge of the first work item, as a choice of the person's whose commit stands, since the bring-up starts for no other work item. */
const givesMerge = (d: Daemon): void => {
  const { store } = d["parts"];
  const at = store.setRoute(1, { route: "whole", destination: "merge" }, "Merge it once it is green.")?.item.routeChange?.at;
  if (at !== undefined) store.routeWritten(1, at);
};

const RUNS_SAYS = "The chain of work item 1 is already running.";

/**
 * A work item whose chain rests at the end of its route with its pull request
 * open, whose next inspector waits for the case. `beside` sends the person's
 * act, whose commit it holds until the start that brings the branch up to the
 * base was asked for, and gives once the start that the act's commit asks for
 * has ended, which `crossing` puts behind that first one.
 */
async function restedAtEnd() {
  let armed = false;
  let release = (): void => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  let inspects = false;
  const roleAdapter = roles({ proofer: clean }, { work: (_cwd: string, _prompt: string, given?: { role: string }) => (armed && given?.role === "inspector" ? ((inspects = true), held) : undefined) });
  const stood = await delegated(cleanups, { world: mergedWork, roleAdapter });
  onOwlChain(stood.made.repo);
  // The view takes the merge into `release/x`, which is no default branch of the clone.
  git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
  git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
  const { d, url } = await stood.start();
  const c = await client({ url, d }, cleanups);
  await c.message("ready");
  expect(await c.startChain(1)).toBe("done");
  expect(await c.chain(1, "rested")).toMatchObject({ says: "Pull request #1 is open.", atEnd: true });
  armed = true;
  const beside = async (subject: string, act: Record<string, unknown>): Promise<void> => {
    const { chainStart } = d["parts"];
    const again = vi.spyOn(chainStart, "resumeChain");
    const { worktree } = stood.workItems[0]!;
    const committing = heldGit(cleanups, stood.made.base, `[ "$1" = commit ] && case "$3" in *"${subject}"*) true ;; *) false ;; esac`);
    expect(await c.asked({ requestId: 1, workItemId: 1, ...act } as unknown as Parameters<typeof c.asked>[0])).toEqual({ type: "done", requestId: 1 });
    await until(() => (committing.waiting() ? true : undefined), "the commit of the person's act, held");
    const { refused } = crossing(d, worktree);
    const bringsUp = chainStart.startBringUp(1, { name: "release/x", commit: git(stood.made.repo, "rev-parse", "release/x").trim() });
    committing.release();
    expect(await refused()).toBe(RUNS_SAYS);
    expect(again.mock.calls).toEqual([[1, "rested"]]);
    await Promise.all([bringsUp, again.mock.results[0]?.value]);
  };
  /** The states of the chain in the lists the client was sent from the message given on, each once where it stands in several in a row. */
  const listed = (from: number): (string | undefined)[] => c.messages.slice(from).flatMap((m) => (m.type === "inbox" ? [m.workItems.find(({ id }) => id === 1)?.chain?.state] : [])).filter((state, index, all) => state !== all[index - 1]);
  return { ...stood, c, d, beside, listed, inspects: () => inspects, release };
}

describe("a start of a chain that the bring-up of its branch to the base runs already (#2026)", () => {
  it("is refused after a change of the route, stores nothing over the chain, which no list says stopped, and the daemon that ends meanwhile leaves a chain the next one goes on with (S10)", async () => {
    const { c, d, runDir, start, beside, listed, inspects, release } = await restedAtEnd();
    const from = c.messages.length;
    await beside("the person's change of the work item's route", { type: "changeRoute", route: { route: "inspection", destination: "merge" }, grounds: "The change is small." });
    expect([storedChain(runDir)?.state, d["chains"].size]).toEqual(["running", 1]);
    await until(() => (inspects() ? true : undefined), "the inspector of the one run");
    await c.until(() => (listed(from).at(-1) === "running" ? true : undefined));
    expect(listed(from)).toEqual(["rested", "running"]);
    const closing = d.close();
    release();
    await closing;
    expect(storedChain(runDir)?.state).toBe("running");
    const next = await client(await start(), cleanups);
    await next.message("ready");
    expect((await next.until(() => (next.workItem(1)?.chain?.atEnd === true ? next.workItem(1)?.chain ?? undefined : undefined))).says).toBe("Pull request #1 is open.");
  });

  it("is refused after a step the person took, stores nothing over the chain, which no list says stopped, and the one run goes on to its end (S10)", async () => {
    const { c, d, runDir, workItems, beside, listed, inspects, release } = await restedAtEnd();
    const { worktree } = workItems[0]!;
    const routing = git(worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    const record = join(worktree, dirname(routing), "decisions.md");
    writeFileSync(record, withStep(existsSync(record) ? readFileSync(record, "utf8") : "", { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" }));
    const step = await c.until(() => c.workItem(1)?.steps?.[0]?.id);
    const from = c.messages.length;
    await beside("took step", { type: "markStepTaken", stepId: step });
    expect([storedChain(runDir)?.state, d["chains"].size]).toEqual(["running", 1]);
    await until(() => (inspects() ? true : undefined), "the inspector of the one run");
    release();
    await c.until(() => (listed(from).at(-1) === "rested" && listed(from).length > 1 ? true : undefined));
    expect(listed(from)).toEqual(["rested", "running", "rested"]);
  });

  it("is refused at the press of either of two windows on a chain that stopped, each with a sentence that says the chain runs, and the stored chain stays the run's", async () => {
    const { c, d, runDir, url, workItems } = await standing(cleanups, ["Cleared work"], { world: settledWork });
    const other = await client(url, cleanups);
    await other.message("ready");
    givesMerge(d);
    const { store, chainStart } = d["parts"];
    let ends = (): void => {};
    Object.assign(chainStart, { runChain: () => new Promise<void>((resolve) => (ends = () => (d["chains"].delete(1), resolve()))) });
    const { refused } = crossing(d, workItems[0]!.worktree);
    store.setWorkItem(1, { chain: { state: "stopped", says: "The chain stopped: a stage failed.", stages: [], since: 1 } });
    const bringsUp = chainStart.startBringUp(1, { name: "main", commit: git(workItems[0]!.worktree, "rev-parse", "main").trim() });
    const presses = [c, other].map((each) => each.asked({ type: "startInspection", requestId: 1, workItemId: 1 }));
    expect(await refused()).toBe(RUNS_SAYS);
    await bringsUp;
    expect((await Promise.all(presses)).map((answer) => (answer.type === "error" ? answer.message : answer.type)).sort()).toEqual([RUNS_SAYS, "The work item's chain is running already."]);
    expect(storedChain(runDir)).toMatchObject({ state: "running", says: READING_SAYS });
    ends();
  });

  it("stores nothing for each start that is asked for by itself, whatever refuses it (S11)", async () => {
    const { d, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: settledWork });
    const { worktree } = workItems[0]!;
    write(worktree, `${DIRECTORY}/decisions.md`, withNoBatch("", "The person chose the route in the form, and the route runs no design stage."));
    commitAll(worktree, "chore: record a batch with no question");
    givesMerge(d);
    const { store, chainStart, usageHold, prerequisites } = d["parts"];
    // The run of each start is the case's: it ends once the case has read what stands beside it.
    let ends = (): void => {};
    let runs = 0;
    Object.assign(chainStart, { runChain: () => ((runs += 1), new Promise<void>((resolve) => (ends = () => (d["chains"].delete(1), resolve())))) });
    const rests = (more: Partial<Chain>): Chain => ({ state: "rested", says: "The chain rests.", stages: [], since: 1, ...more });
    /** The chain each start finds, and how the daemon asks for it. The holds of the usage limit and of earlier work ask by the write of the chain that rests on them. */
    const STARTS: Record<Exclude<RefusedStart, "usage-held" | "request-away">, { finds: Chain | null; asks: () => unknown }> = {
      parked: { finds: rests({ state: "parked" }), asks: () => chainStart.resumeChain(1) },
      rested: { finds: rests({ atEnd: true }), asks: () => chainStart.resumeChain(1, "rested") },
      cut: { finds: rests({ state: "stopped" }), asks: () => chainStart["resumeCut"](1) },
      usage: { finds: rests({ waits: "usage", resumesAt: 1 }), asks: () => usageHold["turnSoon"](1) },
      prerequisites: { finds: rests({ waits: "prerequisites" }), asks: () => prerequisites["turnSoon"](1) },
      request: { finds: rests({ waits: "request" }), asks: () => chainStart.startRequest(7) },
      creation: { finds: null, asks: () => chainStart.startHandedOver(1) },
    };
    const stands: Record<string, unknown> = {};
    const refusals: Record<string, string> = {};
    for (const [start, { finds, asks }] of Object.entries(STARTS)) {
      const { refused } = crossing(d, worktree);
      store.setWorkItem(1, { request: 7 });
      const bringsUp = chainStart.startBringUp(1, { name: "main", commit: git(worktree, "rev-parse", "main").trim() });
      store.setWorkItem(1, { chain: finds });
      const asked = asks();
      refusals[start] = await refused();
      await bringsUp;
      await asked;
      await prerequisites.turning;
      await d["changes"].ended();
      stands[start] = [runs, storedChain(runDir)];
      ends();
      runs = 0;
    }
    const each = <T>(value: T) => Object.fromEntries(Object.keys(STARTS).map((start) => [start, value]));
    expect(refusals).toEqual(each(RUNS_SAYS));
    expect(stands).toEqual(each([1, { state: "running", says: READING_SAYS, stages: [], since: expect.any(Number) as number }]));
    // The one act, asked with another refusal while the chain runs.
    d["words"].delete(worktree);
    await chainStart.startBringUp(1, { name: "main", commit: git(worktree, "rev-parse", "main").trim() });
    const gone = new Error(`the folder ${basename(worktree)} is gone`);
    for (const start of [...Object.keys(STARTS), "usage-held", "request-away"] as RefusedStart[]) expect([start, chainStart.storeRefusal(1, start, gone), storedChain(runDir)?.state]).toEqual([start, false, "running"]);
    // A run that ends at a rest of its own before the refusal it caused is stored keeps that rest.
    const refusal = await chainStart["beginChain"](1, worktree, false).then(() => null, (error: unknown) => error);
    ends();
    store.setWorkItem(1, { chain: rests({ atEnd: true }) });
    expect([String(refusal), chainStart.storeRefusal(1, "rested", refusal), storedChain(runDir)?.state]).toEqual([`Error: ${RUNS_SAYS}`, false, "rested"]);
    expect([chainStart.storeRefusal(1, "rested", gone), storedChain(runDir)?.state]).toEqual([true, "stopped"]);
    // Nor does a refusal stop a chain stored `running` once the daemon closed: the next daemon goes on with it.
    store.setWorkItem(1, { chain: rests({ state: "running" }) });
    await d.close();
    expect([chainStart.storeRefusal(1, "rested", gone), storedChain(runDir)?.state]).toEqual([false, "running"]);
  });
});
