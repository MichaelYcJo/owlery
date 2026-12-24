// layer: daemon
// A judgment of the route the orchestrator made and no commit holds, because
// the daemon ended before its commit or a git hook refused it (#1941): the
// chain's next run commits it as it stands and asks nothing again, and over a
// person's edit of the routing it stops before it starts a session. One case
// ends a daemon in a process of its own with `SIGKILL` while a hook holds
// the commit (`killed-commit.ts`). The others that cut one have the hook copy
// the daemon's store at the commit and refuse it, close the daemon and put
// that store back, which with the files the refusal leaves is what such an
// end leaves. Which text is Owlery's stands in `route-left.test.ts`, and the
// commit itself in `stages-before-build.test.ts`. Every session runs on the
// fake adapter, and no case starts an agent.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ROUTE_SUBJECT } from "../src/daemon/chain/record-names";
import { routeJudgedSays } from "../src/daemon/chain/judgments";
import { routingText } from "../src/daemon/chain/routing";
import { PARKED_SAYS, reviewedSays } from "../src/daemon/chain/says";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { issueRecordText } from "../src/daemon/issue-record";
import { judgesRoute, noted, roles } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { killedInCommit } from "./killed-commit";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

/** The issue the work item is made from, where a case names one. */
const ISSUE = { number: 7, url: "https://github.com/owner/project/issues/7", title: "Cleared work", state: "open" as const, labels: [], assignees: [], updatedAt: "", body: "Greet the person.", author: null, createdAt: "2026-11-20T09:00:00Z", comments: [] };
const ROUTING = `${DIRECTORY}/routing.md`;
const RECORD = `${DIRECTORY}/decisions.md`;
type Route = Parameters<typeof judgesRoute>[0];

/** The work item with its routing left to the orchestrator and committed, and an orchestrator that judges it `route`; `before` runs on its worktree before the routing's commit. */
async function left(route: Route, before: (worktree: string) => void = () => undefined) {
  const { adapter, started } = noted(roles({ orchestrator: judgesRoute(route) }));
  const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
  const made = stood.workItems[0]!;
  const { worktree, id } = made;
  before(worktree);
  write(worktree, ROUTING, routingText(NAME, branchOf(made), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
  const routed = commitAll(worktree, "chore: declare the work item's routing");
  const orchestrators = (): number => started.filter(({ role }) => role?.role === "orchestrator").length;
  /** Another daemon on the run folder, whose orchestrator would judge another route, with a client of it. */
  const next = async () => {
    const { adapter: other, started: sessions } = noted(roles({ orchestrator: judgesRoute("whole") }));
    const c = await client(await stood.start({ roleAdapter: other }), cleanups);
    await c.message("ready");
    return { c, orchestrators: () => sessions.filter(({ role }) => role?.role === "orchestrator").length };
  };
  return { ...stood, worktree, id, routed, orchestrators, next };
}
type Left = Awaited<ReturnType<typeof left>>;

/** Runs the chain to the judgment's commit, which a hook refuses, and leaves the worktree and the run folder as an end of the daemon there leaves them, `change` applied to the stored text; it gives the routing left. */
async function cut(stood: Left, change: (stored: string) => string = (stored) => stored): Promise<string> {
  const [store, kept] = [join(stood.runDir, "repositories.json"), join(stood.made.base, "kept.json")];
  refuseOnce(stood.worktree, ROUTE_SUBJECT, `cp '${store}' '${kept}'`);
  expect(await stood.c.startChain(stood.id)).toBe("done");
  await stood.c.chain(stood.id, "stopped");
  await stood.d.close();
  copyFileSync(kept, store);
  const stored = readFileSync(store, "utf8");
  expect((JSON.parse(stored) as { repositories: { workItems: { chain: { state: string } }[] }[] }).repositories[0]?.workItems[0]?.chain.state).toBe("running");
  writeFileSync(store, change(stored));
  expect([stood.orchestrators(), head(stood.worktree)]).toEqual([1, stood.routed]);
  return routingOf(stood.worktree);
}
const routingOf = (worktree: string): string => readFileSync(join(worktree, ROUTING), "utf8");
const atHead = (worktree: string, path: string): string => git(worktree, "show", `HEAD:${path}`);
/** How many commits of the branch hold a judgment of the route. */
const judgments = (worktree: string): number => commitsAfterMain(worktree).filter(({ subject }) => subject === ROUTE_SUBJECT).length;

describe("a judgment of the route the daemon's end cut before its commit", () => {
  it("is committed once by the next daemon as the first one wrote it, with no hand of a person and no session of the orchestrator, and the chain goes on, on a branch that holds a build and on one that holds none (S1)", async () => {
    const built = await left("direct");
    const routing = await cut(built);
    const { c, orchestrators } = await built.next();
    expect((await c.chain(built.id, "rested")).says).toBe(reviewedSays(0));
    expect([orchestrators(), judgments(built.worktree), atHead(built.worktree, ROUTING), status(built.worktree)]).toEqual([0, 1, routing, []]);
    expect(routing).toContain(`\nread: ${built.routed}\n`);
    expect(readDecisionRecord(atHead(built.worktree, RECORD)).steps.map(({ how, state }) => [how, state])).toEqual([["Open `feature.txt` and read the greeting.", "left"]]);

    const bare = await left("inspection", (worktree) => git(worktree, "reset", "--quiet", "--hard", "HEAD~1"));
    const unbuilt = await cut(bare);
    const again = await bare.next();
    expect((await again.c.chain(bare.id, "rested")).says).toBe(routeJudgedSays("inspection", false, false));
    expect([again.orchestrators(), judgments(bare.worktree), atHead(bare.worktree, ROUTING), status(bare.worktree)]).toEqual([0, 1, unbuilt, []]);
  });

  it("is committed once by the next daemon where the first one's process was ended with SIGKILL while a git hook held the commit (S2)", async () => {
    const stood = await left("direct");
    await stood.d.close();
    await killedInCommit(cleanups, stood, ROUTE_SUBJECT, "route");
    const routing = routingOf(stood.worktree);
    expect([judgments(stood.worktree), routing.includes("\nby: orchestrator\n")]).toEqual([0, true]);
    const { c, orchestrators } = await stood.next();
    expect((await c.chain(stood.id, "rested")).says).toBe(reviewedSays(0));
    expect([orchestrators(), judgments(stood.worktree), atHead(stood.worktree, ROUTING), status(stood.worktree)]).toEqual([0, 1, routing, []]);
  });

  it("rests the chain parked in its request where its questions were written with it, and the person's answer commits the three and starts the chain with no press (S6)", async () => {
    const stood = await left("inspection", (worktree) => write(worktree, `${DIRECTORY}/issue.md`, issueRecordText(ISSUE, NOW)));
    const REQUEST = 41;
    const routing = await cut(stood, (stored) => {
      const store = JSON.parse(stored) as { nextRequestId?: number; repositories: { workItems: { request?: number | null }[] }[] };
      store.repositories[0]!.workItems[0]!.request = REQUEST;
      return JSON.stringify({ ...store, nextRequestId: REQUEST + 1 });
    });
    const { c, orchestrators } = await stood.next();
    expect((await c.chain(stood.id, "parked")).says).toBe(PARKED_SAYS);
    expect([c.workItem(stood.id)?.request, head(stood.worktree)]).toEqual([REQUEST, stood.routed]);
    expect(await c.asked({ type: "answerBatch", requestId: 1, request: REQUEST, answers: [{ workItemId: stood.id, questionId: 1, answer: "Inspection only" }] })).toMatchObject({ type: "done" });
    expect((await c.chain(stood.id, "rested")).atEnd).toBe(true);
    const [, , answered] = commitsAfterMain(stood.worktree);
    expect(answered?.paths).toEqual([RECORD, ROUTING]);
    expect([atHead(stood.worktree, ROUTING), readDecisionRecord(atHead(stood.worktree, RECORD)).questions.map(({ sets, state }) => [sets, state])]).toEqual([routing, [["route", { is: "answered", answer: "Inspection only" }]]]);
    expect([orchestrators(), status(stood.worktree)]).toEqual([0, []]);
  });
});

describe("a judgment of the route whose commit a hook refused", () => {
  it("stops the chain with git's reason, and a person's start then commits it and starts no session of the orchestrator (S3)", async () => {
    const { c, worktree, id, orchestrators } = await left("direct");
    refuseOnce(worktree, ROUTE_SUBJECT);
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "stopped")).says).toContain(`${ROUTING} was written and not committed: the hook refuses`);
    const routing = routingOf(worktree);
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "rested")).says).toBe(reviewedSays(0));
    expect([orchestrators(), judgments(worktree), atHead(worktree, ROUTING), status(worktree)]).toEqual([1, 1, routing, []]);
  });
});

describe("a person's edit of the routing no commit holds, where the chain owes the judgment of the route", () => {
  it("stops the chain before a session of the orchestrator starts and stands as the person left it, alone and over a judgment left there, and the chain goes on once the person commits it or takes it back (S4)", async () => {
    const { c, worktree, id, routed, orchestrators } = await left("direct");
    const stopped = async (byHand: string, sessions: number): Promise<void> => {
      write(worktree, ROUTING, byHand);
      c.messages.length = 0;
      expect(await c.startChain(id)).toBe("done");
      expect((await c.chain(id, "stopped")).says).toContain(`${ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it`);
      expect([orchestrators(), head(worktree), routingOf(worktree)]).toEqual([sessions, routed, byHand]);
    };
    const edits = (text: string): string => text.replace("| Merge | the person |", "| Merge | Owlery |");
    await stopped(edits(atHead(worktree, ROUTING)), 0);
    // Taken back, the chain asks the orchestrator, whose commit a hook refuses.
    git(worktree, "checkout", "--quiet", "--", ROUTING);
    refuseOnce(worktree, ROUTE_SUBJECT);
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "stopped")).says).toContain("the hook refuses");
    const byHand = edits(routingOf(worktree));
    await stopped(byHand, 1);
    git(worktree, "commit", "--quiet", "-m", "chore: let Owlery merge", "--", ROUTING);
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    // The judgment the person committed names the commit it read, so the order owes no second one.
    expect([orchestrators(), judgments(worktree), atHead(worktree, ROUTING)]).toEqual([1, 0, byHand]);
  });
});
