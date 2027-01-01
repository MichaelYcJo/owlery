// layer: daemon
// A branch's new name that no commit holds, as the work item's chain meets it
// (#1959): the chain commits it at the top of its turn before any stage, or
// stops and says why it could not, and what a judgment of the route owed the
// record of decisions is written where that commit, or another, took the
// judgment to the head first. The daemon's own tries of the name stand in
// `daemon-branch-name.test.ts`, the turn's decision in `word-commit.test.ts`,
// what a judgment at the head owes in `stages-before-build.test.ts`, and a
// press of "Open pull request" in `daemon-open-pull-request.test.ts`. The
// daemon's next try is a minute away in every case, so a commit a case waits
// for is the chain's. Every session runs on the fake adapter, and `gh` is a
// stand-in.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { lookStep } from "../src/daemon/chain/judgments";
import { ROUTE_CHANGE_SUBJECT, ROUTE_OWES_SUBJECT, ROUTE_SUBJECT } from "../src/daemon/chain/record-names";
import { routingText } from "../src/daemon/chain/routing";
import { PARKED_SAYS, PULL_REQUEST_NOT_OWED_SAYS, paneWorksSays, reviewedSays } from "../src/daemon/chain/says";
import { readDecisionRecord, withDecision, withReversal } from "../src/daemon/decision-record-text";
import { issueRecordText } from "../src/daemon/issue-record";
import type { RouteAnswer } from "../src/daemon/chain/routing";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { onOwlChain } from "./chain-delegated";
import { REVIEW_ALONE, clean, judgesRoute, noted, roles } from "./chain-roles";
import { client, heldGit, stageWorld, standing } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, TRAILER, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { logged } from "./daemon-run";
import { branchOf, git } from "./repositories";
import { REFUSES, SIGNER_REFUSES, signsThrough } from "./signing-program";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` with its branch's code alone, and once its chain was cleared, each built once for the file. */
const builtWork = world(() => stageWorld("built"));
const clearedWork = world(() => stageWorld("cleared"));

const NEW = "owlery/second-name";
const ROUTING = `${DIRECTORY}/routing.md`;
const RECORD = `${DIRECTORY}/decisions.md`;
/** What the lists carry after a commit of the name that the program of `refusing` refused. */
const REFUSED = { waits: "retry", why: SIGNER_REFUSES, of: "branch" } as const;
/** A pass that turns often, with the daemon's own first wait of a minute after a failure. */
const WAITS = { wordPassMs: 50 } as const;
const STOPPED = `The chain stopped: the branch's new name in ${ROUTING} was not committed: ${SIGNER_REFUSES}.`;

type Client = Awaited<ReturnType<typeof client>>;

/** Has the program that signs the repository's commits refuse every one, after `body`, and gives the act that turns the signing off. */
const refusing = (repo: string, body = ":"): (() => void) => signsThrough(repo, `${body}; ${REFUSES}`);
const owed = (c: Client, id: number, wordOwed: WorkItem["wordOwed"]): Promise<true> => c.until(() => (JSON.stringify(c.workItem(id)?.wordOwed ?? null) === JSON.stringify(wordOwed) ? true : undefined));
/** Renames the work item with its branch while `refusing`'s program signs, and waits until the lists say the name waits. */
const renamed = async (c: Client, id: number): Promise<void> => {
  expect(await c.asked({ type: "renameWorkItem", requestId: 70, id, title: "Second name", branch: true })).toEqual({ type: "done", requestId: 70 });
  await owed(c, id, REFUSED);
};
const subjects = (worktree: string): string[] => commitsAfterMain(worktree).map(({ subject }) => subject);
const atHead = (worktree: string, path: string): string => git(worktree, "show", `HEAD:${path}`);

const DECLARED = "chore: declare the work item's routing";
const ROUND_1 = "chore: record review round 1";
const TO_THE_VERDICT = [ROUND_1, "chore: record the broad gate's run", "chore: record the inspector's verdict"];

/** The prompt of a session of the work item that is none of its chain's. */
const WORKS = "Work until the case ends you.";

/** The work item with its routing committed, and a proofer that finds nothing; `started` holds each session of the chain with the branch's commits as it started, and a session whose prompt holds `WORKS` works until `end`. */
async function declared(options: Partial<DaemonOptions> = {}, answer: RouteAnswer | null = null) {
  const started: string[][] = [];
  let worktree = "";
  let end = (): void => undefined;
  const ended = new Promise<void>((resolve) => (end = resolve));
  const roleAdapter = roles({ proofer: clean }, { work: (_cwd, prompt) => (prompt.includes(WORKS) ? ended : void started.push(subjects(worktree))) });
  const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter, ...WAITS, ...options });
  const made = stood.workItems[0]!;
  worktree = made.worktree;
  write(worktree, ROUTING, routingText(NAME, branchOf(made), TODAY, null, answer));
  commitAll(worktree, DECLARED);
  return { ...stood, repo: stood.made.repo, id: made.id, worktree, started, roleAdapter, end };
}

describe("a branch's new name that no commit holds, once the work item's chain starts", () => {
  it("is committed alone before the first session, and the chain opens the pull request at a head whose routing names the new branch, with no commit but the chain's records after the inspector's verdict (#1959, C1)", async () => {
    const { c, id, repo, worktree, started, gh, remote } = await declared();
    const gone = refusing(repo);
    await renamed(c, id);
    gone();
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    expect(started[0]).toEqual(["feat: greet", DECLARED, RENAMED_ROUTING_SUBJECT]);
    expect(commitsAfterMain(worktree)[2]).toEqual({ subject: RENAMED_ROUTING_SUBJECT, body: TRAILER, paths: [ROUTING] });
    expect(subjects(worktree)).toEqual(["feat: greet", DECLARED, RENAMED_ROUTING_SUBJECT, ...TO_THE_VERDICT]);
    expect(gh.calls().find((call) => call[1] === "create")?.slice(0, 4)).toEqual(["pr", "create", "--head", NEW]);
    expect(git(remote, "show", `${NEW}:${ROUTING}`)).toContain(`| Branch | ${NEW} |`);
    await owed(c, id, null);
  });

  it("stops the chain with git's reason before any stage where the program that signs commits still refuses it, the lists go on saying that the name waits, and a later start commits it (#1959, C2)", async () => {
    const { c, id, repo, worktree, started, gh } = await declared({}, REVIEW_ALONE);
    const gone = refusing(repo);
    await renamed(c, id);
    expect(await c.startChain(id)).toBe("done");
    expect(await c.chain(id, "stopped")).toMatchObject({ says: STOPPED, stages: [] });
    await owed(c, id, REFUSED);
    expect([started, subjects(worktree), gh.calls()]).toEqual([[], ["feat: greet", DECLARED], []]);
    gone();
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    expect(subjects(worktree)).toEqual(["feat: greet", DECLARED, RENAMED_ROUTING_SUBJECT, ROUND_1]);
  });

  it("stops the chain before any stage where the routing holds a change Owlery did not write beside the name, naming the file, with nothing of it committed (#2037 S18)", async () => {
    const { c, id, worktree, started } = await declared();
    const edited = `${atHead(worktree, ROUTING)}\nA pane's session wrote this.\n`;
    write(worktree, ROUTING, edited);
    const why = `${ROUTING} holds a change Owlery did not write: commit the file, or take out that change alone, since the file can also hold what Owlery wrote there for you`;
    expect(await c.asked({ type: "renameWorkItem", requestId: 70, id, title: "Second name", branch: true })).toEqual({ type: "done", requestId: 70 });
    await owed(c, id, { waits: "retry", why, of: "branch" });
    expect(await c.startChain(id)).toBe("done");
    expect(await c.chain(id, "stopped")).toMatchObject({ says: `The chain stopped: the branch's new name in ${ROUTING} was not committed: ${why}.`, stages: [] });
    expect([started, subjects(worktree), status(worktree)]).toEqual([[], ["feat: greet", DECLARED], [` M ${ROUTING}`]]);
  });

  it("stops the chain before any stage where it is a change of the route that waits instead, over a change Owlery did not write, naming the file, with nothing of either committed (#2037 S18)", async () => {
    const { c, id, repo, worktree, started } = await declared();
    onOwlChain(repo);
    const edited = `${atHead(worktree, ROUTING)}\nA pane's session wrote this.\n`;
    write(worktree, ROUTING, edited);
    const why = `${ROUTING} holds a change Owlery did not write: commit the file, or take out that change alone, since the file can also hold what Owlery wrote there for you`;
    const waits = (): Promise<true> => c.until(() => (c.workItem(id)?.routeOwed?.waits === "retry" && c.workItem(id)?.routeOwed?.why === why ? true : undefined));
    expect(await c.asked({ type: "changeRoute", requestId: 71, workItemId: id, route: { route: "inspection", destination: "pull-request" }, grounds: "One heading changes." })).toEqual({ type: "done", requestId: 71 });
    await waits();
    expect(await c.startChain(id)).toBe("done");
    expect(await c.chain(id, "stopped")).toMatchObject({ says: `The chain stopped: your change of the work item's route was not committed: ${why}. Start the chain again once nothing holds the change.`, stages: [] });
    expect([started, subjects(worktree), readFileSync(join(worktree, ROUTING), "utf8")]).toEqual([[], ["feat: greet", DECLARED], edited]);
    await waits();
  });

  it("stops the chain at a cleared head where git refuses the commit of a change to leave the branch unmerged, or a broad gate of the worktree holds it, and opens no pull request; the next start commits it (#2037)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), wordPassMs: 60_000 });
    const { c, d, gh, made } = stood;
    const { id, worktree } = stood.workItems[0]!;
    onOwlChain(made.repo);
    const cleared = head(worktree);
    const stops = async (why: string): Promise<void> => {
      expect(await c.startChain(id)).toBe("done");
      const says = `The chain stopped: your change of the work item's route was not committed: ${why}. Start the chain again once nothing holds the change.`;
      await c.until(() => (c.workItem(id)?.chain?.state === "stopped" && c.workItem(id)?.chain?.says === says ? true : undefined));
      expect([head(worktree), gh.calls()]).toEqual([cleared, []]);
    };
    const gone = refusing(made.repo);
    expect(await c.asked({ type: "changeRoute", requestId: 71, workItemId: id, route: { route: "whole", destination: "stop" }, grounds: "Keep the branch." })).toEqual({ type: "done", requestId: 71 });
    await c.until(() => (c.workItem(id)?.routeOwed?.waits === "retry" ? true : undefined));
    await stops(SIGNER_REFUSES);
    gone();
    const gate = await d.turnGiver().ask({ folder: worktree, name: "the broad gate", place: "gate", alone: true }).turn;
    await stops("the worktree's broad gate is running or waits for its turn");
    gate?.end();
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    expect([subjects(worktree).includes(ROUTE_CHANGE_SUBJECT), gh.calls()]).toEqual([true, []]);
  });

  it("commits a second change of the route the person made while the chain committed the first, before any stage, so no round of the first one's route runs (#2037)", async () => {
    // The clock runs, since the store tells two changes apart by their time.
    const { c, id, made, repo, worktree } = await declared({ wordPassMs: 60_000, now: Date.now });
    onOwlChain(repo);
    const gone = refusing(repo);
    const change = (requestId: number, route: string, grounds: string) => c.asked({ type: "changeRoute", requestId, workItemId: id, route: { route, destination: "stop" }, grounds } as Parameters<typeof c.asked>[0]);
    expect(await change(71, "whole", "Keep the branch.")).toEqual({ type: "done", requestId: 71 });
    await c.until(() => (c.workItem(id)?.routeOwed?.waits === "retry" ? true : undefined));
    gone();
    const held = heldGit(cleanups, made.base, `case "$*" in *commit*"${ROUTE_CHANGE_SUBJECT}"*) true ;; *) false ;; esac`);
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    expect(await change(72, "inspection", "One heading changes.")).toEqual({ type: "done", requestId: 72 });
    held.release();
    await c.chain(id, "rested");
    expect(subjects(worktree)).toEqual(["feat: greet", DECLARED, ROUTE_CHANGE_SUBJECT, ROUTE_CHANGE_SUBJECT, ...TO_THE_VERDICT.slice(1)]);
  });

  it("stops the chain where the person changed the route to the direct one while the first turn read, and declares no directory (#2037)", async () => {
    const { c, d, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }), wordPassMs: 60_000 });
    const { id, worktree } = workItems[0]!;
    onOwlChain(made.repo);
    // The turn is held where it asks for the commit of a change, as it is while GitHub answers before that.
    const { route } = d["parts"];
    const commits = route.commitForChain.bind(route);
    let goes = (): void => undefined;
    const held = new Promise<void>((resolve) => (goes = resolve));
    let asked = false;
    route.commitForChain = async (of) => ((asked = true), await held, commits(of));
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (asked ? true : undefined));
    expect(await c.asked({ type: "changeRoute", requestId: 71, workItemId: id, route: { route: "direct", destination: null }, grounds: "One word changes." })).toEqual({ type: "done", requestId: 71 });
    const before = subjects(worktree);
    goes();
    expect(await c.chain(id, "stopped")).toMatchObject({ says: "The chain stopped: you changed the work item's route to the direct one, which runs no chain.", stages: [] });
    expect([subjects(worktree), existsSync(join(worktree, ROUTING))]).toEqual([before, false]);
  });

  it("is committed without a word of the person's that waits beside it, which the next stage's commit carries (#1959, C3)", async () => {
    const { c, id, repo, worktree } = await declared({}, REVIEW_ALONE);
    write(worktree, RECORD, withReversal(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base." }), 1, "Start from the release branch."));
    const gone = refusing(repo);
    expect(await c.asked({ type: "renameWorkItem", requestId: 70, id, title: "Second name", branch: true })).toEqual({ type: "done", requestId: 70 });
    await owed(c, id, { waits: "retry", why: SIGNER_REFUSES });
    gone();
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    expect(commitsAfterMain(worktree).slice(2, 4).map(({ subject, paths }) => [subject, paths])).toEqual([
      [RENAMED_ROUTING_SUBJECT, [ROUTING]],
      ["chore: record review round 1", [RECORD, `${DIRECTORY}/trail/rounds/round-1.md`]],
    ]);
  });

  it("goes with a change of the route that waits too, in one commit under the change's subject, with no commit of the name after it (#1959, C4)", async () => {
    // No pass turns here: one that read `routing.md` while the change's refused commit held its text there would try the name again on its own.
    const { c, id, repo, worktree } = await declared({ wordPassMs: 60_000 });
    onOwlChain(repo);
    const gone = refusing(repo);
    await renamed(c, id);
    expect(await c.asked({ type: "changeRoute", requestId: 71, workItemId: id, route: { route: "inspection", destination: "stop" }, grounds: "One heading changes." })).toEqual({ type: "done", requestId: 71 });
    await c.until(() => (c.workItem(id)?.routeOwed?.waits === "retry" ? true : undefined));
    gone();
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "rested");
    expect(subjects(worktree)).toEqual(["feat: greet", DECLARED, ROUTE_CHANGE_SUBJECT, ...TO_THE_VERDICT.slice(1)]);
    const routing = git(worktree, "show", `HEAD~2:${ROUTING}`);
    expect([routing.includes(`| Branch | ${NEW} |`), routing.includes("| Review | straight to the PR |")]).toEqual([true, true]);
  });

  it("waits for a session that began to work once the chain's turn had opened, with no stage started, and is committed before the first one once that session has ended (#1959, C6)", async () => {
    const { c, d, id, made, repo, worktree, started, end } = await declared({}, REVIEW_ALONE);
    const gone = refusing(repo);
    await renamed(c, id);
    gone();
    // The chain is held where it reads the head's routing for the name, after the turn's check of the sessions.
    const held = heldGit(cleanups, made.base, `case "$*" in "show "*" HEAD:${ROUTING}") true ;; *) false ;; esac`);
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    await d.startRoleSession(id, WORKS, { role: "proofer", stage: "round" });
    held.release();
    await c.until(() => (started.length > 0 || c.workItem(id)?.chain?.says === paneWorksSays() ? true : undefined));
    expect([started, subjects(worktree), c.workItem(id)?.chain?.state]).toEqual([[], ["feat: greet", DECLARED], "running"]);
    end();
    await c.chain(id, "rested");
    expect(started[0]).toEqual(["feat: greet", DECLARED, RENAMED_ROUTING_SUBJECT]);
    expect(subjects(worktree)).toEqual(["feat: greet", DECLARED, RENAMED_ROUTING_SUBJECT, ROUND_1]);
  });

  it("holds a change of the route for a session that began to work once the chain's turn had opened, with no stage started, and commits it before the first one once that session has ended (#2037)", async () => {
    // No pass turns here, so only the chain's turn commits the change.
    const { c, d, id, made, repo, worktree, started, end } = await declared({ wordPassMs: 60_000 });
    onOwlChain(repo);
    const gone = refusing(repo);
    expect(await c.asked({ type: "changeRoute", requestId: 71, workItemId: id, route: { route: "inspection", destination: "stop" }, grounds: "One heading changes." })).toEqual({ type: "done", requestId: 71 });
    await c.until(() => (c.workItem(id)?.routeOwed?.waits === "retry" ? true : undefined));
    gone();
    // The chain is held where it reads the head's routing for the change, after the turn's check of the sessions.
    const held = heldGit(cleanups, made.base, `case "$*" in "show "*"HEAD:${ROUTING}") true ;; *) false ;; esac`);
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    await d.startRoleSession(id, WORKS, { role: "proofer", stage: "round" });
    held.release();
    await c.until(() => (started.length > 0 || c.workItem(id)?.chain?.says === paneWorksSays() ? true : undefined));
    expect([started, subjects(worktree), c.workItem(id)?.chain?.state]).toEqual([[], ["feat: greet", DECLARED], "running"]);
    // Nothing starts the chain again but the session's end.
    end();
    await c.chain(id, "rested");
    // The change leaves the round out, so none ran at the route the head held before it.
    expect(subjects(worktree)).toEqual(["feat: greet", DECLARED, ROUTE_CHANGE_SUBJECT, ...TO_THE_VERDICT.slice(1)]);
  });

  it("is committed by the chain of the next daemon where the first one ended during that commit, before any read of the lists there and with no failed try counted (#1959, C7)", async () => {
    const { c, d, id, repo, worktree, started, start } = await declared({ commitCloseWaitMs: 50 }, REVIEW_ALONE);
    const gone = refusing(repo);
    await renamed(c, id);
    gone();
    const arrived = join(repo, ".git", "arrived");
    const hangs = refusing(repo, `touch '${arrived}'; exec sleep 60`);
    const said = logged();
    expect(await c.startChain(id)).toBe("done");
    await until(() => existsSync(arrived) || undefined, "the program that holds the name's commit");
    await d.close();
    expect([started, subjects(worktree), said.filter((line) => line.includes("was not committed"))]).toEqual([[], ["feat: greet", DECLARED], []]);
    hangs();
    // The next daemon starts the chain its store holds as running, with no client and no press.
    const { store } = (await start()).d["parts"];
    // The wait reads the store and starts no git, since each git it starts holds the thread the chain runs on.
    await chainEnds({ workItem: (of) => store.workItem(of)?.item }, id, "rested", (chain) => chain.atEnd === true);
    expect(subjects(worktree)).toEqual(["feat: greet", DECLARED, RENAMED_ROUTING_SUBJECT, ROUND_1]);
  });

  it("is committed at a cleared head whose pull request stage a person starts again, which owes the inspection again, so the chain rests and opens no pull request (#1959, C8)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), ...WAITS });
    const { c, gh, made, remote } = stood;
    const { id, worktree } = stood.workItems[0]!;
    // A branch that was never pushed can be renamed, so the stage fails at the push.
    const closed = join(remote, "hooks", "pre-receive");
    standIn(closed, "echo 'pushes are closed' >&2\nexit 1");
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "stopped");
    rmSync(closed);
    const gone = refusing(made.repo);
    await renamed(c, id);
    gone();
    const [cleared, calls] = [head(worktree), gh.calls().length];
    expect(await c.asked({ type: "startPullRequestStage", requestId: 71, workItemId: id })).toEqual({ type: "done", requestId: 71 });
    expect((await c.chain(id, "rested")).says).toBe(PULL_REQUEST_NOT_OWED_SAYS);
    expect(git(worktree, "log", "--format=%s", `${cleared}..HEAD`).trim()).toBe(RENAMED_ROUTING_SUBJECT);
    expect(gh.calls().slice(calls).filter((call) => call[1] === "create")).toEqual([]);
  });
});

describe("a judgment of the route the daemon's end cut before its part of the record, once another commit took it to the head", () => {
  const ISSUE = { number: 7, url: "https://github.com/owner/project/issues/7", title: "Cleared work", state: "open" as const, labels: [], assignees: [], updatedAt: "", body: "Greet the person.", author: null, createdAt: "2026-11-20T09:00:00Z", comments: [] };

  /** The work item with a judgment of `route` in its worktree that no commit holds and whose part of the record was not written, in a daemon that would judge the route `whole`. The branch holds an issue's record where `issued`, and the work item stands in the request given, or in none. */
  async function cut(route: "inspection" | "direct", issued: boolean, request: number | null = issued ? 41 : null) {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ orchestrator: judgesRoute(route) }), ...WAITS });
    const made = stood.workItems[0]!;
    const { id, worktree } = made;
    if (issued) write(worktree, `${DIRECTORY}/issue.md`, issueRecordText(ISSUE, NOW));
    write(worktree, ROUTING, routingText(NAME, branchOf(made), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
    commitAll(worktree, DECLARED);
    refuseOnce(worktree, ROUTE_SUBJECT);
    expect(await stood.c.startChain(id)).toBe("done");
    await stood.c.chain(id, "stopped");
    await stood.d.close();
    // The first run wrote a record only for `direct`: its work item stood in no request.
    rmSync(join(worktree, RECORD), { force: true });
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { request?: number | null }[] }[] };
    store.repositories[0]!.workItems[0]!.request = request;
    writeFileSync(file, JSON.stringify({ ...store, nextRequestId: 42 }));
    const { adapter, started } = noted(roles({ orchestrator: judgesRoute("whole") }));
    const c = await client(await stood.start({ roleAdapter: adapter }), cleanups);
    await c.message("ready");
    return { c, id, worktree, repo: stood.made.repo, started };
  }

  it("has the questions of the batch it owes written and committed after the commit of a branch's new name took it there, is not asked again, and rests the chain parked for the answers (#1959, J1)", async () => {
    const { c, id, worktree, repo, started } = await cut("inspection", true);
    const gone = refusing(repo);
    await renamed(c, id);
    gone();
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "parked")).says).toBe(PARKED_SAYS);
    expect(commitsAfterMain(worktree).slice(2)).toEqual([
      { subject: RENAMED_ROUTING_SUBJECT, body: TRAILER, paths: [ROUTING] },
      { subject: ROUTE_OWES_SUBJECT, body: TRAILER, paths: [RECORD] },
    ]);
    expect(atHead(worktree, ROUTING)).toContain("\nby: orchestrator\n");
    const record = readDecisionRecord(atHead(worktree, RECORD));
    expect([record.noBatch, record.questions.map(({ sets, default: taken, state }) => [sets, taken, state.is])]).toEqual([null, [["route", "Inspection only", "open"]]]);
    expect([started, status(worktree)]).toEqual([[], []]);
  });

  it("is asked nothing in a work item that stands in no request, as one made on a picked branch, whose chain goes on to its pull request (#1959, round 1 finding 1)", async () => {
    const { c, id, worktree } = await cut("inspection", true, null);
    git(worktree, "commit", "--quiet", "-m", "chore: the person's commit", "--", ROUTING);
    expect(await c.startChain(id)).toBe("done");
    await chainEnds(c, id, "rested");
    expect(subjects(worktree).slice(2)).toEqual(["chore: the person's commit", ...TO_THE_VERDICT.slice(1)]);
    expect(c.workItem(id)?.pullRequest?.number).toBe(1);
    expect(status(worktree)).toEqual([]);
  });

  it("has the step to look at the change it owes committed after a person's commit took a judgment of direct there, before the chain rests at the end of its route (#1959, J3)", async () => {
    const { c, id, worktree, started } = await cut("direct", false);
    git(worktree, "commit", "--quiet", "-m", "chore: the person's commit", "--", ROUTING);
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "rested")).says).toBe(reviewedSays(0));
    expect(subjects(worktree).slice(2)).toEqual(["chore: the person's commit", ROUTE_OWES_SUBJECT]);
    const { does } = lookStep({ route: "direct", grounds: "", look: null });
    expect(readDecisionRecord(atHead(worktree, RECORD)).steps.map((step) => [step.does, step.state])).toEqual([[does, "left"]]);
    expect([started, status(worktree)]).toEqual([[], []]);
  });
});
