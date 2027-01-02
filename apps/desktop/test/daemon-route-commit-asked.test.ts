// layer: pty
// The commit of the person's change of a work item's route at the ask of a
// pane's session between two steps of its chain
// (`src/daemon/daemon-route.ts#RouteSubject.routeCommits`): what holds it,
// what it answers, and the chain command that asks for it over the daemon's
// turn socket. Each case starts a Claude Code pane and has its agent say it
// works, which the daemon keeps only while the pane runs, so it needs this
// layer. What the command prints of each answer stands in
// `chain-command-route.test.ts`, and the commit at the daemon's own pass in
// `daemon-route-commit-panes.test.ts`. Every daemon runs on the fake adapter,
// on a temporary repository, and no case starts an agent.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { chainCommand } from "../src/daemon/chain-command";
import type { Daemon } from "../src/daemon/daemon";
import { heldSays } from "../src/daemon/route-change";
import { TURN_SOCKET, TurnServer } from "../src/daemon/turn-socket";
import type { Chain } from "../src/shared/protocol-chain";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { BUNDLE } from "./chain-command-run";
import { CHANGED, DAY, NOW, change, commitsIn, declared, lastOf, newest, routeRests, status, storedItems } from "./daemon-route-commit-cases";
import { type client, PROOFER, cleanups, commitsEnded, storedWorlds, withStoredWorkItems } from "./daemon-run";
import { heldWork } from "./held-work";
import { git } from "./repositories";
import { SIGNER_REFUSES, REFUSES, signsThrough } from "./signing-program";
import { until } from "./waits";

/** The work items a case starts from, in a world this file builds once for each list of titles, with no pane. */
const stored = storedWorlds(["Asked for"], ["Held"], ["Refused"], ["Through the command"]);

/** No turn of the pass comes while a case runs, so each commit a case reads is one a pane asked for. */
const NO_PASS = { wordPassMs: 600_000, wordRetryMs: 600_000, now: () => NOW } as const;
const ONE_FILE = { route: "inspection", destination: "pull-request" } as const;
/** What runs beside a pane's session where nothing does. */
const NOTHING = { chain: false, works: false, paneStage: null, own: false } as const;

describe("a commit of the person's change of the route that a pane's session asks for", () => {
  type Client = Awaited<ReturnType<typeof client>>;
  /** A Claude Code pane of the work item, whose agent says it works. */
  const workingPane = async (d: Daemon, c: Client, requestId: number, workItemId: number): Promise<number> => {
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId });
    const { session } = await c.message("started", (m) => m.requestId === requestId);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    return session.id;
  };
  const asks = (d: Daemon, item: WorkItem, pane: number | null) => d.routeCommits({ is: "commit-route", folder: item.worktree, pane });

  it("is made while that session works and the stage its pane told stands, alone, and answers with the route, the grounds and the commit; asked again, nothing waits; and the daemon starts no chain that rests on it, since the session goes on (S12)", async () => {
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Asked for"]), NO_PASS);
    const a = workItems[0]!;
    const { place } = declared(made, a);
    const resumed: number[] = [];
    d["parts"].chainStart.resumeChain = (id) => Promise.resolve(void resumed.push(id));
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    d.stageTold({ is: "stage", folder: a.worktree, pane, kind: "round", round: 1, model: null });
    expect(await asks(d, a, pane)).toEqual({ is: "route-stands" });
    await change(c, 2, a.id, ONE_FILE, "One file of copy.");
    expect(d.routeAsked(a.worktree)).toEqual({ is: "route", stands: { ...ONE_FILE, answered: DAY, in: "form" }, waits: true });
    const reply = await asks(d, a, pane);
    expect(reply).toEqual({ is: "route-committed", ...ONE_FILE, grounds: "One file of copy.", commit: git(a.worktree, "rev-parse", "HEAD").trim() });
    expect([commitsIn(a.worktree), newest(a.worktree)]).toEqual([before + 1, { subject: CHANGED, body: "AICD-Routing: 1795925900-routed", paths: [`${place}/routing.md`] }]);
    expect(storedItems(runDir)[0]?.routeChange).toBeNull();
    await routeRests(c, a.id, null);
    expect(await asks(d, a, pane)).toEqual({ is: "route-stands" });
    expect(d.routeAsked(a.worktree)).toEqual({ is: "route", stands: { ...ONE_FILE, answered: DAY, in: "form" } });
    expect(await d.routeCommits({ is: "commit-route", folder: made.base, pane })).toMatchObject({ is: "refused" });

    // The daemon's own commit has a chain that rested on the old route's end looked at again.
    d.stageTold({ is: "stage-ended", folder: a.worktree });
    d.agentEvent(pane, "Stop", {});
    expect(resumed).toEqual([]);
    await change(c, 3, a.id, { route: "whole", destination: "pull-request" }, "The whole chain after all.");
    await c.until(() => (resumed.length > 0 ? true : undefined));
    expect(resumed).toEqual([a.id]);
  });

  it("takes a change the person takes back while it waits, and commits the route that stands in the window last (S12)", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Asked for"]), NO_PASS);
    const a = workItems[0]!;
    const { place } = declared(made, a);
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    await change(c, 2, a.id, ONE_FILE, "One file of copy.");
    await change(c, 3, a.id, { route: "whole", destination: "pull-request" }, "No, the whole chain.");
    await c.until(() => (lastOf(c, a.id)?.route?.route === "whole" ? true : undefined));
    expect(await asks(d, a, pane)).toMatchObject({ is: "route-committed", route: "whole", destination: "pull-request", grounds: "No, the whole chain." });
    expect(commitsIn(a.worktree)).toBe(before + 1);
    expect(git(a.worktree, "show", `HEAD:${place}/routing.md`)).toContain("| Review | through the review chain |\n");
  });

  it("is held by an agent of that session, in its turn or left in the background, by another pane, a headless session, another pane's stage, the worktree's gate, the daemon's chain and records its last stage left unfinished, and by the session itself where no pane is named, each with its sentence and nothing written; and is made once each has ended, as at the session's turn on its agent's report (S15)", async () => {
    const work = heldWork();
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Held"]), { ...NO_PASS, roleAdapter: fakeAdapter({ work: work.work }) });
    const a = workItems[0]!;
    declared(made, a);
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    await change(c, 2, a.id, ONE_FILE, "One file of copy.");
    const heldBy = async (runs: Partial<Parameters<typeof heldSays>[1]>, by: string, from: number | null = pane): Promise<void> => {
      expect(await asks(d, a, from), by).toEqual({ is: "route-held", ...ONE_FILE, why: heldSays(null, { ...NOTHING, ...runs }, null) });
      expect([commitsIn(a.worktree), status(a.worktree)], by).toEqual([before, []]);
    };
    await heldBy({ works: true }, "the session, which no pane names", null);
    d.agentEvent(pane, "SubagentStart", { agent_id: "a1", agent_type: "general-purpose" });
    await heldBy({ works: true, own: true }, "an agent of the session's turn");
    d.agentEvent(pane, "Stop", { background_tasks: [{ id: "a1", type: "subagent", status: "running" }] });
    await heldBy({ works: true, own: true }, "an agent left in the background");
    d.agentEvent(pane, "SubagentStop", { agent_id: "a1" });
    d.agentEvent(pane, "UserPromptSubmit", {});

    const other = await workingPane(d, c, 3, a.id);
    await heldBy({ works: true }, "another pane's session");
    d.stageTold({ is: "stage", folder: a.worktree, pane: other, kind: "round", round: 1, model: null });
    d.agentEvent(other, "PermissionRequest", { tool_name: "Bash" });
    await heldBy({ paneStage: { kind: "round", round: 1, since: NOW } }, "another pane's stage");
    d.stageTold({ is: "stage-ended", folder: a.worktree });
    d.agentEvent(other, "Stop", {});

    const gate = await d.turnGiver().ask({ folder: a.worktree, name: "the broad gate", place: "gate", alone: true }).turn;
    await heldBy({ paneStage: { kind: "gate", round: 0, since: NOW } }, "the worktree's gate");
    gate?.end();

    const chains = d["parts"].workItems["chains"] as Map<number, Promise<void>>;
    chains.set(a.id, Promise.resolve());
    await heldBy({ chain: true }, "the daemon's chain");
    chains.delete(a.id);

    // A stage of the daemon's chain that ended with the work item's records unfinished, which the next start of that chain puts right.
    const kept = d["parts"].store.workItem(a.id)!.item;
    const chain = kept.chain;
    kept.chain = { state: "stopped", stages: [{ kind: "fix-pass", round: 1, state: "failed", recordsLeft: true }] } as unknown as Chain;
    await heldBy({ recordsLeft: true }, "records a stage left unfinished");
    kept.chain = chain;

    await d.startRoleSession(a.id, "Quick?", PROOFER);
    await heldBy({ works: true }, "a headless session");
    work.ends();
    await c.message("headless", (m) => m.headless.state === "finished");

    expect(await asks(d, a, pane)).toMatchObject({ is: "route-committed", ...ONE_FILE });
    expect(commitsIn(a.worktree)).toBe(before + 1);
  });

  it("is refused with git's reason where git refuses the commit and with the file's name where `routing.md` was edited by hand, leaves the file as it stood, and is made at the next ask once the cause is mended (S16)", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Refused"]), NO_PASS);
    const a = workItems[0]!;
    const { routing } = declared(made, a);
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    const signsNoMore = signsThrough(made.repo, REFUSES);
    await change(c, 2, a.id, ONE_FILE, "One file of copy.");
    const stood = readFileSync(routing, "utf8");
    expect(await asks(d, a, pane)).toEqual({ is: "route-held", ...ONE_FILE, why: `The commit failed: ${SIGNER_REFUSES}.` });
    expect([readFileSync(routing, "utf8"), status(a.worktree), commitsIn(a.worktree)]).toEqual([stood, [], before]);
    signsNoMore();
    writeFileSync(routing, `${stood}\nA line of the person's own.\n`);
    const edited = await asks(d, a, pane);
    expect(edited).toMatchObject({ is: "route-held", ...ONE_FILE });
    expect(edited.is === "route-held" ? edited.why : "").toMatch(/^The commit failed: .*routing\.md.*\.$/u);
    expect([readFileSync(routing, "utf8"), commitsIn(a.worktree)]).toEqual([`${stood}\nA line of the person's own.\n`, before]);
    writeFileSync(routing, stood);
    expect(await asks(d, a, pane)).toMatchObject({ is: "route-committed", ...ONE_FILE });
    expect([commitsIn(a.worktree), status(a.worktree)]).toEqual([before + 1, []]);
  });

  it("is asked for by the pane's own `owed` over the daemon's turn socket: a session at work whose person took the review out is handed no review, and the gate it is handed next goes by the new route (S12, S13, S14)", async () => {
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Through the command"]), NO_PASS);
    const a = workItems[0]!;
    declared(made, a);
    writeFileSync(join(a.worktree, "agentory", "config.json"), '{ "Broad gate": "true" }\n');
    writeFileSync(join(a.worktree, "copy.txt"), "Good morning.\n");
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "feat: change the copy");
    const server = await TurnServer.listen(join(runDir, TURN_SOCKET), d.turnGiver(), (line) => d.stageTold(line), { asked: (folder) => d.routeAsked(folder), kept: (line) => d.routeKept(line), commits: (line) => d.routeCommits(line) });
    cleanups.push(() => server.close());
    const pane = await workingPane(d, c, 1, a.id);
    const home = join(made.base, "pane-home");
    mkdirSync(home);
    const env = { PATH: process.env.PATH, HOME: home, OWLERY_RUN_DIR: runDir, OWLERY_BASE: "main", OWLERY_PANE_ID: String(pane) };
    const said = async (...args: string[]): Promise<Record<string, unknown>> => {
      const end = await chainCommand(args, { cwd: a.worktree, env, bundleDir: BUNDLE, version: "0.0.2", now: () => NOW, input: () => Promise.resolve(""), say: () => undefined });
      if (end.code !== 0) throw new Error(`${args.join(" ")} was refused: ${end.err}`);
      return JSON.parse(end.out.split("\n")[0] ?? "") as Record<string, unknown>;
    };
    expect(await said("owed")).toMatchObject({ step: "round", round: 1 });
    await until(() => ((lastOf(c, a.id)?.paneStage ?? null) !== null ? true : undefined), "the stage the pane told");
    await change(c, 2, a.id, { route: "inspection", destination: "stop" }, "One file of copy.");
    expect(await said("owed")).toMatchObject({ step: "gate", round: 0, routeChanged: { route: "inspection", destination: "stop", grounds: "One file of copy." } });
    expect(newest(a.worktree).subject).toBe(CHANGED);
    await change(c, 3, a.id, { route: "inspection", destination: "pull-request" }, "Open it after all.");
    // The gate asks before it takes its turn, since a gate that holds one holds the commit too.
    expect(await said("gate")).toMatchObject({ recorded: "gate", routeChanged: { destination: "pull-request" } });
    expect(git(a.worktree, "log", "-2", "--format=%s").trim().split("\n")).toEqual(["chore: record the broad gate's run", CHANGED]);
    await commitsEnded(d, a.worktree);
  });
});
