// layer: daemon
// A person's stop of a chain that waits (#1248, H4, scenarios S10 and S11),
// as the daemon takes it from a client's `stopWaiting`: a chain at rest on the
// work its build is built after, or on its request's hold, is stored stopped,
// the end of that wait starts nothing, and a client's `startInspection` is the
// way on. Every stage runs on the fake adapter, so no case starts an agent or
// reaches GitHub. What the stop decides from values stands in
// `wait-word.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FRAME_SUBJECT } from "../src/daemon/chain/record-names";
import { type RouteAnswer, judgedRoutingText } from "../src/daemon/chain/routing";
import { unplannedSays } from "../src/daemon/chain/says";
import { withNoBatch } from "../src/daemon/decision-record-text";
import { NOTHING_TO_STOP_SAYS } from "../src/daemon/wait-word";
import { inspectionOffer } from "../src/shared/new-inspection";
import type { Chain } from "../src/shared/protocol-chain";
import { builds, clean, crafterRouting, framedFiles, noted, planOf, roles } from "./chain-roles";
import { client, heldGit, standing, standingWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NOW, TODAY, commitAll, head, status, write } from "./chain-work-item";
import { GROUNDS, MERGED, PLAN, ROUTING, planNaming, waiting } from "./daemon-wait-cases";
import { branchOf, git } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The chain of the work item once it rests with the wait given. */
const waitsAgain = (c: Awaited<ReturnType<typeof waiting>>["c"], waits: Chain["waits"]): Promise<Chain> =>
  c.until(() => {
    const chain = c.workItem(1)?.chain;
    return chain?.state === "rested" && chain.waits === waits ? chain : undefined;
  });

describe("a person's stop of a chain that waits for the work its build is built after (#1248)", () => {
  const SAYS = `A person stopped the chain on ${TODAY}. It waited for the work its build is built after: #7 and #8.`;

  it("stores the chain stopped with no mark of the wait, writes nothing in the worktree, also beside a change no commit holds, and the end of the wait then starts nothing, until a press of \"Continue chain\" does (S10)", async () => {
    const { c, worktree, stop, press, turned, started } = await waiting(cleanups);
    write(worktree, "loose.txt", "A person's own work.\n");
    const [at, stands] = [head(worktree), status(worktree)];
    expect(await stop()).toMatchObject({ type: "done" });
    const stopped = await c.chain(1, "stopped");
    expect(stopped).toEqual({ state: "stopped", says: SAYS, stages: [], since: NOW, stoppedByPerson: true });
    expect([head(worktree), status(worktree)]).toEqual([at, stands]);
    expect(await stop()).toMatchObject({ type: "error", message: NOTHING_TO_STOP_SAYS });
    // The wait ends by a commit that names nothing, which the daemon reads as the branch's new head.
    git(worktree, "clean", "--quiet", "--force");
    write(worktree, PLAN, planNaming("none"));
    const freed = commitAll(worktree, "docs: wait for nothing");
    await c.until(() => (c.workItem(1)?.branchHead === freed && c.workItem(1)?.inspection === null ? true : undefined));
    await turned();
    expect([c.workItem(1)?.chain, started]).toEqual([stopped, []]);
    expect(await press()).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });

  it("starts nothing where the work merges after the stop, and rests the chain on the wait again at a press while the wait holds (S10)", async () => {
    const { c, made, gh, worktree, stop, press, turned, started } = await waiting(cleanups, { pullRequest: { ...MERGED, state: "open" }, restMs: 100 });
    await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 3 && c.workItem(1)?.inspection === null ? true : undefined));
    expect(await stop()).toMatchObject({ type: "done" });
    await c.chain(1, "stopped");
    expect(await press()).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    expect((await waitsAgain(c, "prerequisites")).waitsFor?.map(({ issue }) => issue)).toEqual([7, 8, 9]);
    write(worktree, PLAN, planNaming("#9"));
    commitAll(worktree, "docs: wait for less");
    await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 1 ? true : undefined));
    expect(await stop()).toMatchObject({ type: "done" });
    const stopped = await c.chain(1, "stopped");
    gh.answer("view", { out: JSON.stringify({ number: 1, url: MERGED.url, state: "MERGED", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "main", mergedAt: "2026-12-15T00:00:00Z", mergeCommit: { oid: git(made.repo, "rev-parse", "main").trim() }, statusCheckRollup: [] }) });
    await c.until(() => (c.workItem(2)?.pullRequest?.state === "merged" ? true : undefined));
    await turned();
    expect([c.workItem(1)?.chain, started]).toEqual([stopped, []]);
  });

  it("is judged behind a start the watch makes for the merge of the base, outside the queue of changes, so the chain that started runs on and the stop is refused (S11)", async () => {
    const { c, made, worktree, stop, word, daemon } = await waiting(cleanups);
    const at = head(worktree);
    // The bring-up starts for no work item whose merge the person keeps.
    const { store } = daemon["parts"];
    const given = store.setRoute(1, { route: "whole", destination: "merge" }, "Merge it once it is green.")?.item.routeChange?.at;
    if (given !== undefined) store.routeWritten(1, given);
    // The start's read of the paths no commit holds, one of its checks.
    const starting = heldGit(cleanups, made.base, `case "$*" in "--no-optional-locks status "*" -z --untracked-files=all") true;; *) false;; esac`);
    const bringsUp = daemon["parts"].chainStart.startBringUp(1, { name: "main", commit: git(made.repo, "rev-parse", "main").trim() });
    await until(() => (starting.waiting() ? true : undefined), "the start's read of the paths no commit holds, held");
    expect(c.workItem(1)?.chain?.state).toBe("rested");
    const stopping = stop();
    // The stop reached the daemon where an answer to a message sent after it did.
    expect(await word([7], GROUNDS, 99)).toMatchObject({ type: "error" });
    starting.release();
    expect(await stopping).toMatchObject({ type: "error", message: NOTHING_TO_STOP_SAYS });
    await bringsUp;
    expect([c.workItem(1)?.chain?.state === "stopped", head(worktree)]).toEqual([false, at]);
  });

  it("is judged behind the hold's turn that found the chain at rest and waits for a word being written in the worktree, so no start follows a stop (S11)", async () => {
    const { c, made, worktree, stop, word, daemon, started } = await waiting(cleanups);
    const held = heldGit(cleanups, made.base, `case "$*" in "ls-tree -r -t -z ${head(worktree)} "*) false;; "ls-tree -r -t -z "*) true;; *) false;; esac`);
    expect(await word([7, 8])).toMatchObject({ type: "done" });
    await until(() => (held.waiting() ? true : undefined), "the read of the records at the word's commit, held");
    let written = (): void => {};
    const writing = new Promise<void>((resolve) => (written = resolve));
    let waits = false;
    // A word of the person's in the worktree, which notes that the start waits for it.
    const taken = { then: (...given: Parameters<Promise<void>["then"]>) => ((waits = true), writing.then(...given)) } as Promise<void>;
    daemon["words"].set(worktree, taken);
    held.release();
    await until(() => (waits ? true : undefined), "the start that waits for the word");
    const stopping = stop();
    expect(await word([7], GROUNDS, 99)).toMatchObject({ type: "error" });
    written();
    expect(await stopping).toMatchObject({ type: "error", message: NOTHING_TO_STOP_SAYS });
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });

  it("waits for the run that brought the chain to its rest to end, where it has not yet, as a word on that wait does, and then stops the chain", async () => {
    const { c, stop, word, daemon } = await waiting(cleanups);
    let ended = (): void => {};
    /** A run that stored the chain's rest and has not ended, whose end takes it off the running ones as `ChainRunSubject.runChain` does. */
    const runs = (): void => {
      daemon["chains"].set(1, new Promise<void>((resolve) => (ended = () => (daemon["chains"].delete(1), resolve()))));
    };
    for (const press of [() => word([7]), () => stop()]) {
      runs();
      let answered = false;
      const answer = press().finally(() => (answered = true));
      expect(await c.asked({ type: "stopWaiting", requestId: 90, workItemId: 99 })).toMatchObject({ type: "error" });
      expect(answered).toBe(false);
      ended();
      expect(await answer).toMatchObject({ type: "done" });
    }
    await c.chain(1, "stopped");
  });

  it("refuses a stop on work whose pull request merged while its chain waited, with the merge, and leaves the chain as it stands (#2074, S7)", async () => {
    const { c, worktree, stop, turned, storedChain, started } = await waiting(cleanups, { own: { ...MERGED, number: 12 } });
    await turned();
    const [at, chain] = [head(worktree), storedChain()];
    expect(chain).toMatchObject({ state: "rested", waits: "prerequisites" });
    expect(await stop()).toMatchObject({ type: "error", message: "Nothing was stopped: the work item's pull request #12 merged, so no chain of it waits to start." });
    expect([storedChain(), c.workItem(1)?.chain, head(worktree), status(worktree), started]).toEqual([chain, chain, at, [], []]);
  });

  it("refuses a stop on a work item with no chain whose pull request merged, of a chain that runs and of a work item it does not hold, and leaves the chain as it stands (S11)", async () => {
    let finish = (): void => {};
    const building = new Promise<void>((resolve) => (finish = resolve));
    cleanups.push(() => finish());
    const { c, stop, word, started } = await waiting(cleanups, {
      crafter: async (cwd, prompt) => {
        await building;
        return builds(cwd, prompt);
      },
    });
    expect(await stop(2)).toMatchObject({ type: "error", message: "Nothing was stopped: the work item's pull request #1 merged, so no chain of it waits to start." });
    expect(await stop(99)).toMatchObject({ type: "error", message: "no work item 99" });
    expect(await word([7, 8])).toMatchObject({ type: "done" });
    await until(() => (started.length > 0 ? true : undefined), "the build's session");
    expect(await stop()).toMatchObject({ type: "error", message: NOTHING_TO_STOP_SAYS });
    finish();
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
  });
});

/** Three work items of one request, each on its branch with one commit. `requested` writes their records and their chains. */
const together = world(() => standingWorld(["Cleared work", "Second work", "Third work"]));
/** What each route of a routing is written as, `direct` as the orchestrator judged it. */
const routed = (branch: string, route: "whole" | "inspection" | "review" | "direct"): string =>
  route === "direct"
    ? judgedRoutingText(crafterRouting(branch, { route: "left", destination: "stop", answered: TODAY }), { route: "direct", grounds: "One line changes.", look: null }, null, TODAY)
    : crafterRouting(branch, { route: route satisfies RouteAnswer["route"], destination: "stop", answered: TODAY });

/**
 * A daemon on a copy of `together`: the first and the third hold their batch,
 * with no question, and their chains are stored at rest on their request's
 * hold, and the second holds no batch, so the request holds them until `frees`
 * commits one there. The third is framed. What the first's branch holds is
 * `holds`: `plan`, a frame a crafter builds to, `framer`, no frame and a
 * routing that names the framer, and `nobody`, no frame and a routing that
 * names the crafter alone.
 */
async function requested(route: Parameters<typeof routed>[1] = "review", holds: "plan" | "framer" | "nobody" = "plan") {
  const { adapter, started } = noted(
    roles({
      proofer: clean,
      crafter: builds,
      crafterSays: () => "The phase is built.",
      framer: (cwd) => {
        const files = framedFiles(planOf([""]));
        for (const file of ["frame/design.md", "frame/plan.md", "frame/questions.md"]) write(cwd, `${DIRECTORY}/${file}`, files[file] ?? "");
      },
    }),
  );
  const stood = await standing(cleanups, ["Cleared work", "Second work", "Third work"], { world: together, roleAdapter: adapter, commitPollMs: 100 });
  await stood.d.close();
  const [first, second, third] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number], (typeof stood.workItems)[number]];
  const files = framedFiles(planOf([""]));
  git(first.worktree, "reset", "--quiet", "--hard", first.baseCommit ?? "main");
  const declared = routed(branchOf(first), route);
  write(first.worktree, ROUTING, holds === "framer" ? declared.replace("| Planning | the session |", "| Planning | framer |") : declared);
  write(first.worktree, `${DIRECTORY}/decisions.md`, files["decisions.md"] ?? "");
  if (holds === "plan") for (const [file, text] of Object.entries(files)) write(first.worktree, `${DIRECTORY}/${file}`, text);
  commitAll(first.worktree, holds === "plan" ? FRAME_SUBJECT : "chore: record the work item");
  git(third.worktree, "reset", "--quiet", "--hard", third.baseCommit ?? "main");
  for (const [file, text] of Object.entries({ ...files, "routing.md": crafterRouting(branchOf(third)) })) write(third.worktree, `agentory/threads/1795388700-third-work/${file}`, text);
  commitAll(third.worktree, FRAME_SUBJECT);
  const file = join(stood.runDir, "repositories.json");
  const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null; request: number | null }[] }[] };
  for (const item of stored.repositories.flatMap(({ workItems }) => workItems)) Object.assign(item, { request: 1 }, item.id === 2 ? {} : { chain: { state: "rested", says: "The work item waits for its request.", stages: [], since: NOW, waits: "request" } });
  writeFileSync(file, JSON.stringify(stored));
  const c = await client(await stood.start(), cleanups);
  await c.message("ready");
  await c.until(() => (c.workItem(1)?.chain?.says === HELD && c.workItem(1)?.inspection === null ? true : undefined));
  let requestId = 0;
  const stop = () => c.asked({ type: "stopWaiting", requestId: (requestId += 1), workItemId: 1 });
  const press = () => c.asked({ type: "startInspection", requestId: (requestId += 1), workItemId: 1 });
  const frees = (): void => {
    write(second.worktree, "agentory/threads/1795388700-second-work/routing.md", crafterRouting(branchOf(second)));
    write(second.worktree, "agentory/threads/1795388700-second-work/decisions.md", withNoBatch("", "The framer left no question for the person."));
    commitAll(second.worktree, "chore: record the second's batch");
  };
  /** Waits until the third's chain, which rests on the same hold, ran to its end. */
  const thirdRan = () => c.until(() => (c.workItem(3)?.chain?.atEnd === true ? true : undefined));
  /** The roles of the sessions started in the first's worktree, in their order. */
  const ran = () => started.filter(({ cwd }) => cwd === first.worktree).map(({ role }) => role?.role);
  return { ...stood, c, worktree: first.worktree, stop, press, frees, thirdRan, ran };
}

/** The sentence of a chain that waits for the second of `together` to be framed. */
const HELD = "The work item waits for its request's other work items to be framed: Second work.";

describe("a person's stop of a chain that rests on its request's hold (#1248)", () => {
  it("starts nothing of the work item once the request frees its others, which start as they did, and writes nothing in the worktree (S10, S11)", async () => {
    const { c, worktree, stop, frees, thirdRan, ran } = await requested();
    const [at, stands] = [head(worktree), status(worktree)];
    expect(await stop()).toMatchObject({ type: "done" });
    const stopped = await c.chain(1, "stopped");
    expect(stopped).toEqual({ state: "stopped", says: `A person stopped the chain on ${TODAY}. It waited for its request's other work items to be framed: Second work.`, stages: [], since: NOW, stoppedByPerson: true });
    frees();
    await thirdRan();
    expect([c.workItem(1)?.chain, ran(), head(worktree), status(worktree)]).toEqual([stopped, [], at, stands]);
  });

  it("goes back to its rest at a press while the request still holds it, and the request's turn then starts it", async () => {
    const { c, stop, press, frees, ran } = await requested();
    expect(await stop()).toMatchObject({ type: "done" });
    await c.chain(1, "stopped");
    expect(await press()).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    expect(await waitsAgain(c, "request")).toEqual({ state: "rested", says: HELD, stages: [], since: NOW, waits: "request" });
    expect(ran()).toEqual([]);
    frees();
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(ran()).toEqual(["crafter", "proofer"]);
  });

  const ROUTES = ["whole", "inspection", "review", "direct"] as const;
  // What the branch holds without a plan is read before the route's rows are, so one route stands for each there.
  it.each([...ROUTES.map((route) => ({ route, holds: "plan" as const })), { route: "review" as const, holds: "framer" as const }, { route: "review" as const, holds: "nobody" as const }])("leaves a way on under the route `$route` where the branch holds `$holds`: the view offers \"Continue chain\", and a press runs the step the records owe or rests with what the person does", async ({ route, holds }) => {
    const { c, stop, press, frees, thirdRan, ran } = await requested(route, holds);
    expect(await stop()).toMatchObject({ type: "done" });
    await c.chain(1, "stopped");
    frees();
    await thirdRan();
    expect(inspectionOffer(c.workItem(1)!)).toEqual({ offers: "chain" });
    expect(await press()).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    if (holds === "nobody") {
      expect(await c.until(() => (c.workItem(1)?.chain?.state === "rested" ? c.workItem(1)?.chain?.says : undefined))).toBe(unplannedSays());
      expect(ran()).toEqual([]);
    } else {
      await c.until(() => (ran().includes("crafter") ? true : undefined));
      expect(ran().slice(0, 2)).toEqual(holds === "framer" ? ["framer", "crafter"] : ["crafter"]);
    }
  });
});
