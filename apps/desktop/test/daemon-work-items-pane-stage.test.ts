// layer: pty
// The stage a pane's session runs in a work item
// (`src/daemon/daemon-work-items.ts`): the stage a live pane tells, when
// the daemon drops it, and the broad gate's turn as a stage of the kind
// `gate`. Every daemon runs on the fake adapter, on a temporary repository,
// and no case starts an agent.
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import type { PaneStage, WorkItem } from "../src/shared/protocol-work-item";
import { branchOf } from "./repositories";
import { type StandingWorld, stageWorld, standing } from "./chain-run";
import { type Cleanups, commitAll, NOW, write } from "./chain-work-item";
import { routingText } from "../src/daemon/chain/routing";
import { chainCommand } from "../src/daemon/chain-command";
import { BROAD_GATE_NAME } from "../src/daemon/machine-turns";
import { TURN_SOCKET, TurnServer } from "../src/daemon/turn-socket";
import { BUNDLE } from "./chain-command-run";
import { clean, givenRound } from "./chain-roles";
import { VERSION } from "./chain-work-item";
import { world } from "./worlds";
import { cleanups } from "./daemon-run";

/** The work item `Built work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built", ["Built work"]));
/** The work items `Built work` and `Other work`, built once for the file. */
const pairWork = world(() => stageWorld("built", ["Built work", "Other work"]));
/** The work items `Built work`, `Other work` and `Third work`, built once for the file. */
const threeWork = world(() => stageWorld("built", ["Built work", "Other work", "Third work"]));

describe("the stage a pane's session runs", () => {
  /** A daemon whose clock the case moves, with work items of these titles and no pass of reads while the case runs, and a pane's command the case names before each start: on a copy of the world `world` names, or on a world of its own built with `linked` or `apart`. */
  async function stagesOn(titles: string[], options: { world?: { copy(cleanups: Cleanups): Promise<StandingWorld> }; linked?: boolean; apart?: boolean; endWaitMs?: number } = {}) {
    const clock = { now: NOW };
    const pane = { command: "sleep 30" };
    const stood = await standing(cleanups, titles, { ...options, commitPollMs: 60_000, now: () => clock.now, commandFor: () => ({ command: "/bin/sh", args: ["-c", pane.command], env: {} }) });
    let requestId = 700;
    /** Opens a shell pane in the work item with the command `pane.command` names, and gives its id. */
    const opened = async (workItemId: number): Promise<number> => {
      const asked = requestId++;
      stood.c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: asked, workItemId });
      return (await stood.c.message("started", (m) => m.requestId === asked)).session.id;
    };
    /** The work item's `paneStage` once the newest lists carry one that holds `where`. */
    const carried = (workItemId: number, where: (stage: PaneStage | null) => boolean): Promise<PaneStage | null> =>
      stood.c.until(() => {
        const item = stood.c.workItem(workItemId);
        const stage = item?.paneStage;
        return item !== undefined && stage !== undefined && where(stage) ? { stage } : undefined;
      }).then(({ stage }) => stage);
    /** Has the daemon send the lists for a change of its own, and gives the work item as they carry it. */
    const sent = async (workItemId: number): Promise<WorkItem | undefined> => {
      const pinned = !(stood.c.workItem(workItemId)?.pinned ?? false);
      expect((await stood.c.asked({ type: "setWorkItem", requestId: requestId++, id: workItemId, pinned })).type).toBe("done");
      return stood.c.until(() => (stood.c.workItem(workItemId)?.pinned === pinned ? stood.c.workItem(workItemId) : undefined));
    };
    /** The entries of the run folder's ledger, in the order they were written, whoever wrote them. */
    const ledger = (): LedgerEntry[] => (existsSync(join(stood.runDir, "ledger.jsonl")) ? readFileSync(join(stood.runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as LedgerEntry) : []);
    return { ...stood, clock, pane, opened, carried, sent, ledger };
  }

  it("holds the stage a live pane of the work item tells, from the daemon's time of the line, for a folder that names the worktree through its real path, keeps that time where the same kind and round is told again, replaces it with another stage, and sends it in the lists (issue #223)", async () => {
    const on = await stagesOn(["Built work"], { linked: true });
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    const folder = realpathSync(item.worktree);
    expect(folder).not.toBe(item.worktree);
    const pane = await on.opened(item.id);
    expect(on.c.workItem(item.id)?.paneStage).toBeNull();
    on.d.stageTold({ is: "stage", folder, pane, kind: "round", round: 1, model: null });
    expect(await on.carried(item.id, (stage) => stage !== null)).toEqual({ kind: "round", round: 1, since: NOW });
    on.clock.now = NOW + 240_000;
    on.d.stageTold({ is: "stage", folder, pane, kind: "round", round: 1, model: null });
    expect((await on.sent(item.id))?.paneStage).toEqual({ kind: "round", round: 1, since: NOW });
    on.d.stageTold({ is: "stage", folder, pane, kind: "fix-pass", round: 1, model: null });
    expect(await on.carried(item.id, (stage) => stage?.kind === "fix-pass")).toEqual({ kind: "fix-pass", round: 1, since: NOW + 240_000 });
    on.d.stageTold({ is: "stage", folder, pane, kind: "inspection", round: 1, model: null });
    expect(await on.carried(item.id, (stage) => stage?.kind === "inspection")).toEqual({ kind: "inspection", round: 1, since: NOW + 240_000 });
  });

  it("holds no stage told with the id of another work item's pane, of a pane whose process exited or of no pane, and none for a folder that is no work item's worktree (issue #223)", async () => {
    const on = await stagesOn(["Built work", "Other work"], { world: pairWork });
    const [a, b] = on.workItems as [(typeof on.workItems)[number], (typeof on.workItems)[number]];
    const other = await on.opened(b.id);
    on.pane.command = "exit 0";
    const exited = await on.opened(a.id);
    await on.c.message("exit", (m) => m.id === exited);
    for (const pane of [other, exited, 999]) on.d.stageTold({ is: "stage", folder: a.worktree, pane, kind: "round", round: 1, model: null });
    on.d.stageTold({ is: "stage", folder: on.made.base, pane: other, kind: "round", round: 1, model: null });
    on.d.stageTold({ is: "stage", folder: b.worktree, pane: other, kind: "round", round: 2, model: null });
    await on.carried(b.id, (stage) => stage !== null);
    expect([a, b].map(({ id }) => on.c.workItem(id)?.paneStage)).toEqual([null, { kind: "round", round: 2, since: NOW }]);
    expect((await on.sent(a.id))?.paneStage).toBeNull();
  });

  it("drops the stage a pane told before the daemon ended it, holds none it tells once ended while it outlives the wait for its end, and does nothing at a line for an archived work item (issue #223)", async () => {
    const on = await stagesOn(["Ended work", "Other work"], { apart: true, endWaitMs: 200 });
    const [a, b] = on.workItems as [(typeof on.workItems)[number], (typeof on.workItems)[number]];
    const other = await on.opened(b.id);
    // The pane's process ignores the signal that ends it, says so, and exits by itself once the case lets it.
    const exits = join(on.made.base, "exits");
    on.pane.command = `trap '' HUP; echo deaf; while [ ! -e '${exits}' ] && [ -d '${on.made.base}' ]; do sleep 0.05; done`;
    const deaf = await on.opened(a.id);
    await on.c.until(() => (on.c.messages.some((m) => m.type === "output" && m.id === deaf && m.data.includes("deaf")) ? true : undefined));
    // A stage told before the daemon ends the pane: the end drops it, and sends the lists that say so.
    on.d.stageTold({ is: "stage", folder: a.worktree, pane: deaf, kind: "round", round: 1, model: null });
    await on.carried(a.id, (stage) => stage !== null);
    const running = { panes: [deaf], headless: [] };
    // A removal ends the pane and is refused once the pane outlives its wait, so the pane stays listed and alive in a work item that is not archived.
    expect((await on.c.asked({ type: "removeRepository", requestId: 1, id: 1, workItems: [a.id], running })).type).toBe("error");
    expect(on.c.workItem(a.id)?.archivedAt).toBeNull();
    // The lists that drop it come before the refusal, while the pane's process still runs, so no exit drops it.
    expect(on.c.workItem(a.id)?.paneStage).toBeNull();
    expect(on.c.messages.some((m) => m.type === "exit" && m.id === deaf)).toBe(false);
    // A stage told once the daemon ended the pane is not held.
    on.d.stageTold({ is: "stage", folder: a.worktree, pane: deaf, kind: "round", round: 1, model: null });
    on.d.stageTold({ is: "stage", folder: b.worktree, pane: other, kind: "round", round: 1, model: null });
    await on.carried(b.id, (stage) => stage !== null);
    expect(on.c.workItem(a.id)?.paneStage).toBeNull();

    // An archived work item's records are not read again at a `stage-ended` line.
    expect((await on.c.asked({ type: "archiveWorkItem", requestId: 2, id: a.id, running })).type).toBe("done");
    write(a.worktree, "agentory/threads/1-work/routing.md", routingText("1-work", branchOf(a), "2026-11-26"));
    write(a.worktree, "agentory/threads/1-work/trail/rounds/round-1.md", "# Review round 1: 1-work\n");
    on.d.stageTold({ is: "stage-ended", folder: a.worktree });
    on.d.stageTold({ is: "stage", folder: b.worktree, pane: other, kind: "fix-pass", round: 1, model: null });
    await on.carried(b.id, (stage) => stage?.kind === "fix-pass");
    expect(on.c.workItem(a.id)?.recorded?.rounds).toBe(0);
    writeFileSync(exits, "");
    await on.c.message("exit", (m) => m.id === deaf);
  });

  it("drops the stage at a `stage-ended` line, and sends in the same lists the work item's records read again (issue #223)", async () => {
    const on = await stagesOn(["Built work"], { world: builtWork });
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    const pane = await on.opened(item.id);
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "round", round: 1, model: null });
    await on.carried(item.id, (stage) => stage !== null);
    // The proofer's answer, as `round` commits it.
    write(item.worktree, "agentory/threads/1-work/routing.md", routingText("1-work", branchOf(item), "2026-11-26"));
    write(item.worktree, "agentory/threads/1-work/trail/rounds/round-1.md", "# Review round 1: 1-work\n");
    commitAll(item.worktree, "chore: record review round 1");
    expect(on.c.workItem(item.id)?.recorded?.rounds).toBe(0);
    on.d.stageTold({ is: "stage-ended", folder: item.worktree });
    await on.carried(item.id, (stage) => stage === null);
    expect(on.c.workItem(item.id)?.recorded?.rounds).toBe(1);
  });

  it("drops the stage a pane told once the pane is closed, and once its process exits (issue #223)", async () => {
    const on = await stagesOn(["Built work"], { world: builtWork });
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    const closed = await on.opened(item.id);
    on.d.stageTold({ is: "stage", folder: item.worktree, pane: closed, kind: "round", round: 1, model: null });
    await on.carried(item.id, (stage) => stage !== null);
    on.c.send({ type: "close", id: closed });
    await on.carried(item.id, (stage) => stage === null);

    const go = join(on.made.base, "go");
    on.pane.command = `while [ -d '${on.made.base}' ] && [ ! -e '${go}' ]; do sleep 0.05; done`;
    const ending = await on.opened(item.id);
    on.d.stageTold({ is: "stage", folder: item.worktree, pane: ending, kind: "fix-pass", round: 1, model: null });
    await on.carried(item.id, (stage) => stage !== null);
    writeFileSync(go, "");
    await on.c.message("exit", (m) => m.id === ending);
    expect(await on.carried(item.id, (stage) => stage === null)).toBeNull();
  });

  it("carries a broad gate that asks for its turn in the worktree as a stage of the kind `gate` of the rounds recorded, from its ask's time, while it waits and while it runs, over the stage the daemon holds, which stands again once the gate's turn ends (issue #223)", async () => {
    const on = await stagesOn(["Built work"], { world: builtWork });
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    write(item.worktree, "agentory/threads/1-work/routing.md", routingText("1-work", branchOf(item), "2026-11-26"));
    write(item.worktree, "agentory/threads/1-work/trail/rounds/round-1.md", "# Review round 1: 1-work\n");
    commitAll(item.worktree, "chore: record review round 1");
    const pane = await on.opened(item.id);
    on.d.stageTold({ is: "stage-ended", folder: item.worktree });
    await on.c.until(() => (on.c.workItem(item.id)?.recorded?.rounds === 1 ? true : undefined));
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "inspection", round: 1, model: null });
    await on.carried(item.id, (stage) => stage !== null);
    const giver = on.d.turnGiver();
    const held = giver.ask({ folder: on.made.base, name: "held", place: "build" });
    on.clock.now = NOW + 5_000;
    const gate = giver.ask({ folder: item.worktree, name: BROAD_GATE_NAME, place: "gate" });
    expect(gate.waits).toBe(true);
    const asked = { kind: "gate", round: 1, since: NOW + 5_000 };
    expect(await on.carried(item.id, (stage) => stage?.kind === "gate")).toEqual(asked);
    on.clock.now = NOW + 9_000;
    (await held.turn)?.end();
    const turn = await gate.turn;
    expect((await on.sent(item.id))?.paneStage).toEqual(asked);
    turn?.end();
    expect(await on.carried(item.id, (stage) => stage?.kind === "inspection")).toEqual({ kind: "inspection", round: 1, since: NOW });
  });
  it("enters one entry in the ledger for a stage the daemon is told ended, from the clock of the first line that held it to the clock of the line that ended it, with the model of the latest line, no windows where its pane's status line handed over no value, and nothing the daemon cannot read from a pane (issue #418; #1096, S10)", async () => {
    const on = await stagesOn(["Built work"], { world: builtWork });
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    const pane = await on.opened(item.id);
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "round", round: 1, model: "opus" });
    await on.carried(item.id, (stage) => stage !== null);
    expect(on.ledger()).toEqual([]);
    // The same stage handed again names the model of the later line, and enters nothing.
    on.clock.now = NOW + 60_000;
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "round", round: 1, model: "sonnet" });
    expect(on.ledger()).toEqual([]);
    on.clock.now = NOW + 240_000;
    on.d.stageTold({ is: "stage-ended", folder: item.worktree });
    await on.carried(item.id, (stage) => stage === null);
    expect(on.ledger()).toEqual([
      { workItemId: item.id, repo: realpathSync(on.made.repo), branch: branchOf(item), stage: { role: "proofer", stage: "round" }, chain: { kind: "round", round: 1 }, startedAt: NOW, endedAt: NOW + 240_000, state: "finished", stopped: null, usage: null, account: null, model: "sonnet", head: null, session: null, given: null, windows: null },
    ]);
    // A stage of the same kind and round handed again after the end enters a second entry.
    on.clock.now = NOW + 300_000;
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "round", round: 1, model: null });
    on.clock.now = NOW + 360_000;
    on.d.stageTold({ is: "stage-ended", folder: item.worktree });
    await on.c.until(() => (on.ledger().length === 2 ? true : undefined));
    expect(on.ledger().at(-1)).toMatchObject({ startedAt: NOW + 300_000, endedAt: NOW + 360_000, model: null });
  });

  it("enters the stage a line of another kind or another round ends, and holds the new stage, whose own end enters it (issue #418)", async () => {
    const on = await stagesOn(["Built work"], { world: builtWork });
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    const pane = await on.opened(item.id);
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "round", round: 1, model: "opus" });
    on.clock.now = NOW + 100_000;
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "fix-pass", round: 1, model: "sonnet" });
    expect(on.ledger().map(({ stage, chain, startedAt, endedAt, model }) => [stage, chain, startedAt, endedAt, model])).toEqual([[{ role: "proofer", stage: "round" }, { kind: "round", round: 1 }, NOW, NOW + 100_000, "opus"]]);
    on.clock.now = NOW + 200_000;
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "round", round: 2, model: "opus" });
    expect(on.ledger().map(({ chain, startedAt, endedAt, model }) => [chain, startedAt, endedAt, model])).toEqual([
      [{ kind: "round", round: 1 }, NOW, NOW + 100_000, "opus"],
      [{ kind: "fix-pass", round: 1 }, NOW + 100_000, NOW + 200_000, "sonnet"],
    ]);
  });

  it("enters no stage a pane did not end: not at the end of its pane, not at the work item's archive and not at the daemon's close (issue #418)", async () => {
    const on = await stagesOn(["Built work", "Other work", "Third work"], { world: threeWork });
    const [a, b, c] = on.workItems as [(typeof on.workItems)[number], (typeof on.workItems)[number], (typeof on.workItems)[number]];
    const closed = await on.opened(a.id);
    const archived = await on.opened(b.id);
    const held = await on.opened(c.id);
    for (const [item, pane] of [[a, closed], [b, archived], [c, held]] as const) on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "round", round: 1, model: "opus" });
    await on.carried(c.id, (stage) => stage !== null);
    on.c.send({ type: "close", id: closed });
    await on.carried(a.id, (stage) => stage === null);
    expect((await on.c.asked({ type: "archiveWorkItem", requestId: 2, id: b.id, running: { panes: [archived], headless: [] } })).type).toBe("done");
    await on.d.close();
    expect(on.ledger()).toEqual([]);
  });

  it("enters a null model where the line named none, as a chain command of an earlier build tells it (issue #418)", async () => {
    const on = await stagesOn(["Built work"], { world: builtWork });
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    const pane = await on.opened(item.id);
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "inspection", round: 1, model: null });
    on.d.stageTold({ is: "stage-ended", folder: item.worktree });
    await on.c.until(() => (on.ledger().length === 1 ? true : undefined));
    expect(on.ledger()[0]).toMatchObject({ stage: { role: "inspector", stage: "inspection" }, chain: { kind: "inspection", round: 1 }, model: null });
  });
  it("enters the stage the chain command's `owed` handed a pane's session, with the model it printed, once `round` records the proofer's answer: the promise of #418, over the turn socket of a daemon that holds the pane (issue #418)", async () => {
    const on = await stagesOn(["Built work"], { world: builtWork });
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    const pane = await on.opened(item.id);
    const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), on.d.turnGiver(), (line) => on.d.stageTold(line));
    cleanups.push(() => server.close());
    writeFileSync(join(on.runDir, "stage-models.json"), JSON.stringify({ round: "sonnet" }));
    const env = { PATH: process.env.PATH, HOME: on.made.base, OWLERY_RUN_DIR: on.runDir, OWLERY_BASE: "main", OWLERY_PANE_ID: String(pane) };
    /** Runs a subcommand in the work item's worktree, and gives what it printed as JSON. */
    const said = async (args: string[]): Promise<{ model?: string | null; prompt?: string }> => {
      const end = await chainCommand(args, { cwd: item.worktree, env, bundleDir: BUNDLE, version: VERSION, now: () => NOW, input: () => Promise.resolve(""), say: () => {} });
      if (end.code !== 0) throw new Error(`${args.join(" ")} was refused: ${end.err}`);
      return JSON.parse(end.out.split("\n")[0] ?? "") as { model?: string | null; prompt?: string };
    };
    await said(["start"]);
    const owed = await said(["owed"]);
    expect(owed.model).toBe("sonnet");
    await on.carried(item.id, (stage) => stage?.kind === "round");
    expect(on.ledger()).toEqual([]);
    const answer = join(on.made.base, "round-1.md");
    writeFileSync(answer, clean(givenRound(readFileSync(owed.prompt ?? "", "utf8"))));
    await said(["round", answer]);
    await on.carried(item.id, (stage) => stage === null);
    expect(on.ledger().map(({ workItemId, stage, chain, model, state, usage }) => ({ workItemId, stage, chain, model, state, usage }))).toEqual([
      { workItemId: item.id, stage: { role: "proofer", stage: "round" }, chain: { kind: "round", round: 1 }, model: "sonnet", state: "finished", usage: null },
    ]);
  });
});
