// layer: daemon
// A judgment of the route the orchestrator made and no commit holds, because
// the daemon ended before its commit or a signing program refused it (#1941): the
// chain's next run commits it as it stands and asks nothing again, and over
// a person's edit of the routing it stops before it starts a session. In a
// pane, the chain command's `owed` names such a judgment, its `route`
// commits it with no file, and `owed` refuses over a person's edit. One case
// ends a daemon in a process of its own with `SIGKILL` while a signing program holds
// the commit (`cut-daemon-run.ts`). The others that cut one have the signing program
// copy the daemon's store at the commit and refuse it, close the daemon and
// put that store back, which with the files the refusal leaves is what such
// an end leaves. Which text is Owlery's stands in `route-left.test.ts`, and
// the commit itself in `stages-before-build.test.ts`. Every session runs on
// the fake adapter, and no case starts an agent.
import { copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ROUTE_SUBJECT } from "../src/daemon/chain/record-names";
import { routeJudgedSays } from "../src/daemon/chain/judgments";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { PARKED_SAYS, reviewedSays } from "../src/daemon/chain/says";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { issueRecordText } from "../src/daemon/issue-record";
import { USAGE } from "../src/daemon/chain-command-here";
import { ANSWER_NOT_USED_SAYS, LEFT_ROUTE_SAYS } from "../src/daemon/chain-command-stages";
import { DIRECTORY as PANE_DIRECTORY } from "./chain-command-cases";
import { commandOn, commandWorld } from "./chain-command-run";
import { judgesRoute, noted, roles } from "./chain-roles";
import { client, heldGit, stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { killedAt } from "./cut-daemon-run";
import { branchOf, git } from "./repositories";
import { standIn } from "./stand-ins";
import { until, within } from "./waits";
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

/** The work item with its routing left to the orchestrator and committed, and an orchestrator that judges it `route`; `before` runs on its worktree before the routing's commit, and the work item stands in the request given, or in none. */
async function left(route: Route, before: (worktree: string) => void = () => undefined, request?: number) {
  const { adapter, started } = noted(roles({ orchestrator: judgesRoute(route) }));
  const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, request });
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

/** Runs the chain to the judgment's commit, which a signing program refuses, and leaves the worktree and the run folder as an end of the daemon there leaves them; it gives the routing left. */
async function cut(stood: Left): Promise<string> {
  const [store, kept] = [join(stood.runDir, "repositories.json"), join(stood.made.base, "kept.json")];
  refuseOnce(stood.worktree, ROUTE_SUBJECT, `cp '${store}' '${kept}'`);
  expect(await stood.c.startChain(stood.id)).toBe("done");
  await stood.c.chain(stood.id, "stopped");
  await stood.d.close();
  copyFileSync(kept, store);
  const stored = readFileSync(store, "utf8");
  expect((JSON.parse(stored) as { repositories: { workItems: { chain: { state: string } }[] }[] }).repositories[0]?.workItems[0]?.chain.state).toBe("running");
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

  it("is committed once by the next daemon where the first one's process was ended with SIGKILL while a signing program held the commit (S2)", async () => {
    const stood = await left("direct");
    await stood.d.close();
    await killedAt(cleanups, stood, { worktree: stood.worktree, subject: ROUTE_SUBJECT, roles: "judges" });
    const routing = routingOf(stood.worktree);
    expect([judgments(stood.worktree), routing.includes("\nby: orchestrator\n")]).toEqual([0, true]);
    const { c, orchestrators } = await stood.next();
    expect((await c.chain(stood.id, "rested")).says).toBe(reviewedSays(0));
    expect([orchestrators(), judgments(stood.worktree), atHead(stood.worktree, ROUTING), status(stood.worktree)]).toEqual([0, 1, routing, []]);
  });

  it("rests the chain parked in its request where its questions were written with it, and the person's answer commits the three and starts the chain with no press (S6)", async () => {
    const REQUEST = 41;
    const stood = await left("inspection", (worktree) => write(worktree, `${DIRECTORY}/issue.md`, issueRecordText(ISSUE, NOW)), REQUEST);
    const routing = await cut(stood);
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

/** A judgment of the route as Owlery itself writes one over the routing given, which the orchestrator did not make. */
const forged = (text: string): string => judgedRoutingText(text, { route: "whole", grounds: "Another's.", look: null }, null, TODAY);
const OVER = `${ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it`;

describe("a judgment of the route written into the routing by somebody else, in the very form Owlery writes one", () => {
  it("stops the chain before a session of the orchestrator starts, and is neither committed nor written over (#2037 S17)", async () => {
    const { c, worktree, id, routed, orchestrators } = await left("direct");
    const text = forged(routingOf(worktree));
    write(worktree, ROUTING, text);
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "stopped")).says).toContain(OVER);
    expect([orchestrators(), head(worktree), routingOf(worktree)]).toEqual([0, routed, text]);
  });

  it("stops the chain of the next daemon where it stands in place of the one whose commit a signing program refused, which that daemon commits once it stands there again (#2037 S17)", async () => {
    const stood = await left("direct");
    refuseOnce(stood.worktree, ROUTE_SUBJECT);
    expect(await stood.c.startChain(stood.id)).toBe("done");
    expect((await stood.c.chain(stood.id, "stopped")).says).toContain("error: the signer refuses");
    await stood.d.close();
    const routing = routingOf(stood.worktree);
    const text = forged(atHead(stood.worktree, ROUTING));
    write(stood.worktree, ROUTING, text);
    const { c, orchestrators } = await stood.next();
    expect(await c.startChain(stood.id)).toBe("done");
    await c.until(() => (c.workItem(stood.id)?.chain?.says.includes(OVER) === true ? true : undefined));
    expect([orchestrators(), head(stood.worktree), routingOf(stood.worktree)]).toEqual([0, stood.routed, text]);
    write(stood.worktree, ROUTING, routing);
    c.messages.length = 0;
    expect(await c.startChain(stood.id)).toBe("done");
    expect((await c.chain(stood.id, "rested")).says).toBe(reviewedSays(0));
    expect([orchestrators(), judgments(stood.worktree), atHead(stood.worktree, ROUTING), status(stood.worktree)]).toEqual([0, 1, routing, []]);
  });
});

describe("a judgment of the route whose commit a signing program refused", () => {
  it("stops the chain with git's reason, and a person's start then commits it and starts no session of the orchestrator (S3)", async () => {
    const { c, worktree, id, orchestrators } = await left("direct");
    refuseOnce(worktree, ROUTE_SUBJECT);
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "stopped")).says).toContain(`${ROUTING} was written and not committed: error: the signer refuses`);
    const routing = routingOf(worktree);
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "rested")).says).toBe(reviewedSays(0));
    expect([orchestrators(), judgments(worktree), atHead(worktree, ROUTING), status(worktree)]).toEqual([1, 1, routing, []]);
  });
});

describe("a judgment of the route left in the worktree, while another act holds the worktree's turn", () => {
  it("is not committed by the chain until that act ends, and an edit the person saves meanwhile is neither committed nor written over and stops the chain (S5)", async () => {
    const { c, worktree, id, routed, orchestrators, made } = await left("direct", undefined, 41);
    refuseOnce(worktree, ROUTE_SUBJECT);
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "stopped")).says).toContain("error: the signer refuses");
    // The chain's start takes the turn itself, so the person's push takes it once the chain runs: the chain waits meanwhile at its read of where the worktree's git directory stands, which holds the judgment left there, the last it asks git for before the commit asks for the turn.
    const reading = heldGit(cleanups, made.base, '[ "$*" = "rev-parse --path-format=absolute --git-dir" ]');
    const [arrived, released] = [join(made.base, "push-arrived"), join(made.base, "push-released")];
    standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "pre-push"), `touch '${arrived}'\nwhile [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done`);
    cleanups.push(() => writeFileSync(released, ""));
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    await until(() => reading.waiting() || undefined, "the chain's read of the judgment left in the worktree");
    c.send({ type: "pushWorkItem", requestId: 90, workItemId: id });
    await until(() => existsSync(arrived) || undefined, "the push that holds the worktree's turn");
    reading.release();
    // A wait that measures time on purpose: a commit that did not wait for the push's turn would land within it.
    expect(await within(() => (head(worktree) !== routed ? "a commit beside the push" : undefined), { ms: 1_000, poll: 100 })).toBeUndefined();
    const byHand = routingOf(worktree).replace("| Merge | the person |", "| Merge | Owlery |");
    write(worktree, ROUTING, byHand);
    writeFileSync(released, "");
    expect(await c.message("pushed")).toMatchObject({ requestId: 90 });
    expect((await c.chain(id, "stopped")).says).toContain(`${ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it`);
    expect([orchestrators(), head(worktree), routingOf(worktree)]).toEqual([1, routed, byHand]);
    expect(byHand).toContain("\nby: orchestrator\n");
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
    // Taken back, the chain asks the orchestrator, whose commit a signing program refuses.
    git(worktree, "checkout", "--quiet", "--", ROUTING);
    refuseOnce(worktree, ROUTE_SUBJECT);
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "stopped")).says).toContain("error: the signer refuses");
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

describe("a judgment of the route in a pane, where the worktree's routing holds what no commit does", () => {
  /** The repository a pane's session built its branch in, built once for the file. */
  const paneWork = world(() => commandWorld());
  const PANE_ROUTING = `${PANE_DIRECTORY}/routing.md`;
  /** The command in a work item whose route was left to the orchestrator and declared, with the folder `owed` writes prompts into. */
  const pane = async () => {
    const on = await commandOn(cleanups, { world: paneWork, env: { OWLERY_ROUTE: '{"route":"left","destination":"pull-request","answered":"2026-11-29"}' } });
    await on.said(["start"]);
    const routing = join(on.repo, PANE_ROUTING);
    const prompts = join(on.runDir, "chain");
    const answered = (route: string): string => on.answer(`${route}.md`, `\`\`\`aicd\nroute: ${route}\ngrounds: One file's greeting changes.\n\`\`\`\n`);
    /** Hands `route` the judgment `inspection`, whose commit a signing program refuses, removes the prompts and gives the routing left. */
    const refused = async (): Promise<string> => {
      const before = head(on.repo);
      refuseOnce(on.repo, ROUTE_SUBJECT);
      const end = await on.run(["route", answered("inspection")]);
      expect([end.code, end.err.includes("error: the signer refuses"), head(on.repo)]).toEqual([1, true, before]);
      rmSync(prompts, { recursive: true, force: true });
      return readFileSync(routing, "utf8");
    };
    return { ...on, routing, prompts, answered, refused };
  };

  it("is named by `owed` with no prompt once a signing program refused its commit, and `route` commits it as it stands with no file, or in place of a file it says was not used; with none left, `route` with no file is refused (S8)", async () => {
    const on = await pane();
    expect(await on.run(["route"])).toEqual({ code: 1, out: "", err: `\`route\` takes the file that holds the role's answer.\n${USAGE}` });
    const routing = await on.refused();
    expect(await on.said(["owed"])).toEqual({ step: "route", built: true, left: "inspection", says: LEFT_ROUTE_SAYS });
    expect(existsSync(on.prompts)).toBe(false);
    expect(await on.said(["route"])).toEqual({ recorded: "route", route: "inspection", commit: head(on.repo), says: routeJudgedSays("inspection", true, false), left: [] });
    expect([atHead(on.repo, PANE_ROUTING), judgments(on.repo), status(on.repo)]).toEqual([routing, 1, []]);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate" });

    const handed = await pane();
    const kept = await handed.refused();
    expect(await handed.said(["route", handed.answered("whole")])).toEqual({ recorded: "route", route: "inspection", commit: head(handed.repo), says: `${ANSWER_NOT_USED_SAYS} ${routeJudgedSays("inspection", true, false)}`, left: [] });
    expect([atHead(handed.repo, PANE_ROUTING), judgments(handed.repo), status(handed.repo)]).toEqual([kept, 1, []]);
  });

  it("is somebody else's where the orchestrator did not make it: `owed` and `route` refuse with that sentence and leave the file (#2037 S17)", async () => {
    const on = await pane();
    const text = forged(readFileSync(on.routing, "utf8"));
    writeFileSync(on.routing, text);
    const before = head(on.repo);
    for (const call of [["owed"], ["route"], ["route", on.answered("inspection")]]) {
      expect(await on.run(call), call.join(" ")).toMatchObject({ code: 1, out: "", err: expect.stringContaining(`${PANE_ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it`) as string });
    }
    expect([head(on.repo), readFileSync(on.routing, "utf8")]).toEqual([before, text]);
  });

  it("is a person's where they edited it or the routing alone: `owed` refuses with the sentence the daemon's chain stops with, writes no prompt and leaves the edit, and hands the prompt once the edit is taken back (S14)", async () => {
    const on = await pane();
    const declared = readFileSync(on.routing, "utf8");
    const refusesOver = async (text: string): Promise<void> => {
      const byHand = text.replace("| Merge | the person |", "| Merge | Owlery |");
      expect(byHand).not.toBe(text);
      writeFileSync(on.routing, byHand);
      const before = head(on.repo);
      expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `The chain stopped: ${PANE_ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it.\n` });
      expect([existsSync(on.prompts), head(on.repo), readFileSync(on.routing, "utf8")]).toEqual([false, before, byHand]);
    };
    await refusesOver(declared);
    writeFileSync(on.routing, declared);
    expect(existsSync((await on.said(["owed"])).prompt ?? "")).toBe(true);
    await refusesOver(await on.refused());
  });
});
