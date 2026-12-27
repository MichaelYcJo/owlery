// layer: pty
// A hand-over (#55) whose next stage waits while a pane of its work item
// works or runs: the daemon starts no stage while a pane of the work item or
// its worktree's setup command works, says which of them holds the chain,
// starts the next stage once each has ended, and ends the wait at its close;
// and a pane that counts holds the one place under the cap on agents. Each
// case starts a pane and reads its session's work, its setup's run or its
// end. Each starts a daemon on a copy of a world that holds the records root
// and one other work item, and hands over an issue a stand-in for `gh`
// reads; every stage runs on the fake adapter, so no case starts an agent or
// reaches GitHub. A headless session that holds the next stage, and the other
// cases of a hand-over, stand in `chain-handover.test.ts`, and those of a
// chain the daemon's end cut in `chain-handover-cut.test.ts`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { paneWorksSays } from "../src/daemon/chain/says";
import type { RouteAnswer } from "../src/daemon/chain/routing";
import type { MachineReader } from "../src/daemon/machine";
import type { Chain } from "../src/shared/protocol-chain";
import type { Usage } from "../src/shared/protocol-ledger";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { builds, clean, givenInspection, givenRound, judges, noted, planOf, runSection, answered, type CrafterWork, workedAnswers } from "./chain-roles";
import { client, standing, standingWorld } from "./chain-run";
import { type Cleanups, write } from "./chain-work-item";
import { standIn } from "./stand-ins";
import { pause } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A world with the records root, a broad gate that passes, and one work item, which a case's pane runs in. */
const otherWork = world(() => standingWorld(["Other work"]));

/** The issue the cases hand over, as `gh issue view` prints it. Its title names the directory the daemon makes, `1795388700-cleared-work` at the cases' clock. */
const ISSUE = {
  number: 7,
  title: "Cleared work",
  url: "https://github.com/owner/project/issues/7",
  state: "OPEN",
  labels: [],
  assignees: [],
  updatedAt: "2026-11-28T00:00:00Z",
  author: { login: "owner" },
  createdAt: "2026-11-20T09:00:00Z",
  body: "Greet the person.",
  comments: [],
};

/** A second issue, whose title names the directory `1795388700-second-work`. */
const SECOND = { ...ISSUE, number: 8, title: "Second work", url: "https://github.com/owner/project/issues/8" };

/**
 * A stand-in for the person's `gh` in a folder under `base`, which answers
 * `issue view` of `ISSUE` and of `SECOND` from their files and hands every
 * other call to `rest`, the stand-in `standing` made, whose cleanup refuses
 * a call that is none of its six.
 */
function issueGh(base: string, rest: string): [string] {
  const folder = join(base, "gh-handover");
  mkdirSync(folder);
  for (const issue of [ISSUE, SECOND]) write(folder, `issue-${String(issue.number)}.json`, JSON.stringify(issue));
  standIn(join(folder, "gh"), [`d='${folder}'`, 'if [ "$1 $2" = "issue view" ]; then cat "$d/issue-$3.json"; exit $?; fi', `exec '${rest}' "$@"`].join("\n"));
  return [join(folder, "gh")];
}

/** What a framer writes: a plan of `phases` phases, one where none is given, and, where `asks` is given, one open row of `frame/questions.md` a person answers. Where `held` is given, the framer writes once it settles. A reframe after a round adds a sentence to the design and the `Reframed` line of that round under its mark, and leaves the plan and the questions as they stand, unless `unmarked` is given: then it adds no such line. */
interface Frame {
  phases?: number;
  asks?: string;
  held?: Promise<void>;
  unmarked?: true;
}

/** The directory a stage's prompt names, from the worktree's top. */
const directoryOf = (prompt: string): string => /^- The work item's directory: `(.+)`$/mu.exec(prompt)?.[1] ?? "";

/** A framer that writes the frame given into the `frame/` folder of the directory its prompt names, with the mark at the design's foot. */
async function frames(cwd: string, prompt: string, frame: Frame): Promise<void> {
  await frame.held;
  const directory = directoryOf(prompt);
  const after = /^The reframe after review round (\d+) /u.exec(prompt)?.[1];
  if (after !== undefined) {
    const design = readFileSync(join(cwd, `${directory}/frame/design.md`), "utf8").replace("## Rule changes", "The greeting ends with a full stop.\n\n## Rule changes");
    write(cwd, `${directory}/frame/design.md`, `${design}${frame.unmarked ? "" : `Reframed 2026-12-01 by framer, after round ${after}.\n`}`);
    return;
  }
  write(cwd, `${directory}/frame/design.md`, "# Design: cleared work\n\n## Rule changes\n\n- nothing\n  why: the work changes no rule.\n\nFramed 2026-11-30 by framer, before the build.\n");
  write(cwd, `${directory}/frame/plan.md`, planOf(Array.from({ length: frame.phases ?? 1 }, () => "")));
  const rows = frame.asks === undefined ? "" : `\n| # | Question | Who can answer | Options & what each implies | Default until answered | Status |\n|---|---|---|---|---|---|\n| Q1 | ${frame.asks} | a person | (a) It does. (b) It does not. | (a) | open |\n`;
  write(cwd, `${directory}/frame/questions.md`, `# Questions for the planner: cleared work\n${rows}`);
}

/** What the fake roles of `handed` do where a case says otherwise. */
interface Hands {
  /** The orchestrator's answer; `judges` where absent. */
  orchestrator?: (prompt: string) => string;
  /** What the framer writes for the prompt; a frame of one phase with no question where absent. */
  frame?: (prompt: string) => Frame;
  /** The proofer's answer to a round; a round with no finding where absent. */
  proofer?: (given: { round: number; heading: string; target: string }) => string;
  /** The crafter's work in the worktree; `builds` where absent. */
  crafter?: CrafterWork;
  /** The crafter's answer; that the phase is built where absent. */
  crafterSays?: (prompt: string) => string;
  /** What each session used; none where absent. */
  usage?: Usage;
}

/** A fake adapter whose framer frames, whose crafter builds each phase and fixes, whose proofer finds nothing, whose inspector clears and whose orchestrator answers as `judges` does, each but the inspector as `hands` says otherwise. */
function handed(hands: Hands = {}): RoleAdapter {
  const answers = workedAnswers();
  return fakeAdapter({
    pieces: (prompt, role) => {
      if (role?.role === "framer") return ["The frame is written."];
      if (role?.role === "proofer") return [(hands.proofer ?? clean)(givenRound(prompt))];
      if (role?.role === "orchestrator") return [(hands.orchestrator ?? judges)(prompt)];
      if (role?.role === "inspector") return [runSection(givenInspection(prompt))];
      return [answered(hands.crafterSays?.(prompt) ?? "The phase is built.", answers.said(prompt))];
    },
    work: async (cwd, prompt, role) => {
      if (role?.role === "framer") await frames(cwd, prompt, hands.frame?.(prompt) ?? {});
      else if (role?.role === "crafter") answers.keep(prompt, await (hands.crafter ?? builds)(cwd, prompt));
    },
    ...(hands.usage === undefined ? {} : { usage: () => hands.usage ?? null }),
  });
}

/** The stages of a chain, each by its kind. */
const kinds = (chain: Chain): string[] => chain.stages.map(({ kind }) => kind);

/**
 * A daemon on a copy of `otherWork`, or of the world given, that runs
 * `adapter`, with the stand-in for `gh` that reads `ISSUE` and `SECOND`;
 * `handMany`, which hands the issues given over in one creation on the
 * route given, as the form sends it with "Nothing: Owlery builds it", and
 * gives the ids of the work items it made, in the issues' order, once the
 * daemon answers `done`; and `hand`, which hands `ISSUE` alone over so and
 * gives its work item's id. The stand-in stands
 * in the world's copy, so the daemon `standing` started is closed and
 * another starts on the same run folder with it. `gh` is the stand-in
 * `standing` made, which answers every call but `issue view`.
 */
async function handing(adapter: RoleAdapter, more: Partial<Parameters<typeof standing>[2]> = {}, from: typeof otherWork = otherWork) {
  const stood = await standing(cleanups, ["Other work"], { world: from, roleAdapter: adapter });
  await stood.d.close();
  const started = await stood.start({ roleAdapter: adapter, gh: issueGh(stood.made.base, stood.gh.gh[0]), ...more });
  const c = await client(started, cleanups);
  await c.message("ready");
  let requestId = 100;
  const lists = (): WorkItem[] => c.messages.flatMap((m) => (m.type === "inbox" || m.type === "ready" ? [...m.workItems, ...m.archived] : []));
  const handMany = async (route: RouteAnswer["route"], destination: RouteAnswer["destination"], issues: readonly number[]): Promise<number[]> => {
    requestId += 1;
    const id = requestId;
    const before = new Set(lists().map((item) => item.id));
    c.send({ type: "createWorkItem", requestId: id, repo: stood.made.repo, title: "", kind: "shell", cols: 80, rows: 24, issues: [...issues], handOver: true, route: { route, destination } });
    await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === id));
    const answer = c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === id);
    if (answer?.type === "error") throw new Error(answer.message);
    return c.until(() => {
      const made = issues.map((number) => lists().find((item) => !before.has(item.id) && item.issue?.number === number)?.id);
      return made.every((made) => made !== undefined) ? (made as number[]) : undefined;
    });
  };
  const hand = async (route: RouteAnswer["route"], destination: RouteAnswer["destination"] = "stop"): Promise<number> => (await handMany(route, destination, [ISSUE.number]))[0] ?? 0;
  return { ...stood, c, d: started.d, hand, handMany };
}

describe("a pane that works holds the next stage (#55, Scope item 6, scenario 5)", () => {
  it("keeps the chain running with its sentence while a pane of the work item works between two stages, starts no stage, and starts the next once the pane is idle", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { adapter, started } = noted(handed({ frame: () => ({ held }) }));
    const { c, d, hand } = await handing(adapter);
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: id });
    const { session } = await c.message("started", (m) => m.requestId === 2);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    release();
    const waits = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.says === paneWorksSays() ? chain : undefined;
    });
    expect([waits.state, kinds(waits)]).toEqual(["running", ["frame"]]);
    // A wait that measures time on purpose: a build started for the pane would be listed within it.
    await pause(500, "a build started for the pane");
    expect([started.map(({ role }) => role?.role), c.workItem(id)?.chain?.says]).toEqual([["framer"], paneWorksSays()]);
    d.agentEvent(session.id, "Stop", {});
    const chain = await c.chain(id, "rested");
    expect(kinds(chain)).toEqual(["frame", "build", "gate", "inspection"]);
  });

  it("waits between two stages for an agent that the pane's session left at work when its turn ended, and starts the next once the agent ended, with no change of the session's state and no turn on its report (A2 of #2050)", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { adapter, started } = noted(handed({ frame: () => ({ held }) }));
    const { c, d, hand } = await handing(adapter, { reportWaitMs: 50 });
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: id });
    const { session } = await c.message("started", (m) => m.requestId === 2);
    d.agentEvent(session.id, "SubagentStart", { agent_id: "a1", agent_type: "general-purpose" });
    d.agentEvent(session.id, "Stop", { background_tasks: [{ id: "a1", type: "subagent", status: "running" }] });
    release();
    const waits = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.says === paneWorksSays() ? chain : undefined;
    });
    expect([waits.state, kinds(waits), started.length]).toEqual(["running", ["frame"], 1]);
    // The session's state was finished before the agent's end and stays so. That the end of the wait for its report alone sends the lists, at which the wait is asked again, stands in `daemon-pane-agents.test.ts`.
    d.agentEvent(session.id, "SubagentStop", { agent_id: "a1", agent_type: "general-purpose" });
    expect(kinds(await c.chain(id, "rested"))).toEqual(["frame", "build", "gate", "inspection"]);
  });

  it("starts no stage of a hand-over while its worktree's setup command still runs in its pane, says the chain waits for that command as long as it runs and names it, and frames once the command ends", async () => {
    const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });
    const { adapter, started } = noted(handed());
    const { c, made } = await handing(adapter, { setupCommandFor });
    const go = join(made.base, "setup-go");
    const command = `while [ -d '${made.base}' ] && [ ! -e '${go}' ]; do sleep 0.05; done`;
    writeFileSync(join(made.repo, ".worktreesetup"), command);
    c.send({ type: "createWorkItem", requestId: 500, repo: made.repo, title: "", kind: "shell", cols: 80, rows: 24, issues: [ISSUE.number], handOver: true, route: { route: "inspection", destination: "stop" }, setupCommand: command, approvesSetup: true });
    const id = await c.until(() => c.messages.flatMap((m) => (m.type === "inbox" || m.type === "ready" ? m.workItems : [])).find((item) => item.issue?.number === ISSUE.number)?.id);
    const waits = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain != null && (chain.says === paneWorksSays(command) || chain.says === paneWorksSays() || started.length > 0) ? chain : undefined;
    });
    expect([waits.says, kinds(waits), started.length, c.workItem(id)?.setup?.state]).toEqual([paneWorksSays(command), [], 0, "running"]);
    // A wait that measures time on purpose: a frame started beside the setup would be listed within it.
    await pause(500, "a frame started beside the setup");
    expect(started).toEqual([]);
    writeFileSync(go, "");
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), c.workItem(id)?.setup?.state]).toEqual([["frame", "build", "gate", "inspection"], "succeeded"]);
  });

  it("says the session's sentence, not the setup's, where a session of the work item works while its worktree's setup command also runs, names the setup's command once the session has ended while the setup runs, and starts the next stage once both have ended", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });
    const { adapter, started } = noted(handed({ frame: () => ({ held }) }));
    const { c, d, hand, made } = await handing(adapter, { setupCommandFor });
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    // While the frame runs, a pane of the work item starts working and the person runs the worktree's setup again, so both hold the chain when the frame ends.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: id });
    const { session } = await c.message("started", (m) => m.requestId === 2);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    const go = join(made.base, "setup-go");
    const command = `while [ -d '${made.base}' ] && [ ! -e '${go}' ]; do sleep 0.05; done`;
    writeFileSync(join(made.repo, ".worktreesetup"), command);
    c.send({ type: "setRepository", requestId: 30, id: 1, setupApproved: command });
    await c.message("done", (m) => m.requestId === 30);
    c.send({ type: "runSetup", requestId: 3, workItemId: id, cols: 80, rows: 24, setupCommand: command });
    await c.until(() => (c.workItem(id)?.setup?.state === "running" ? true : undefined));
    release();
    const waits = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.says === paneWorksSays() || chain?.says === paneWorksSays(command) ? chain : undefined;
    });
    expect([waits.says, waits.state, kinds(waits), c.workItem(id)?.setup?.state]).toEqual([paneWorksSays(), "running", ["frame"], "running"]);
    d.agentEvent(session.id, "Stop", {});
    // Once the session ends, the setup alone holds the chain, and its line names the command. The wait is bounded under the case's own, so a line that keeps the session's sentence fails here.
    const alone = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays(command) ? (c.workItem(id)?.chain ?? undefined) : undefined));
    expect([alone.state, kinds(alone), c.workItem(id)?.setup?.state]).toEqual(["running", ["frame"], "running"]);
    writeFileSync(go, "");
    const chain = await c.chain(id, "rested");
    expect(kinds(chain)).toEqual(["frame", "build", "gate", "inspection"]);
  });

  it("says the session's sentence once a session starts working while the setup alone holds the chain, keeps it once the setup ends while the session works, and starts the next stage once the session ends", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });
    const { adapter, started } = noted(handed({ frame: () => ({ held }) }));
    const { c, d, hand, made } = await handing(adapter, { setupCommandFor });
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    // While the frame runs, the person runs the worktree's setup again, so the setup alone holds the chain when the frame ends.
    const go = join(made.base, "setup-go");
    const command = `while [ -d '${made.base}' ] && [ ! -e '${go}' ]; do sleep 0.05; done`;
    writeFileSync(join(made.repo, ".worktreesetup"), command);
    c.send({ type: "setRepository", requestId: 30, id: 1, setupApproved: command });
    await c.message("done", (m) => m.requestId === 30);
    c.send({ type: "runSetup", requestId: 3, workItemId: id, cols: 80, rows: 24, setupCommand: command });
    await c.until(() => (c.workItem(id)?.setup?.state === "running" ? true : undefined));
    release();
    const alone = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays(command) ? (c.workItem(id)?.chain ?? undefined) : undefined));
    expect([alone.state, kinds(alone)]).toEqual(["running", ["frame"]]);
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: id });
    const { session } = await c.message("started", (m) => m.requestId === 2);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    // Once a session works beside the setup, the line is the session's. The wait is bounded under the case's own, so a line that keeps the setup's sentence fails here.
    const both = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays() ? (c.workItem(id)?.chain ?? undefined) : undefined));
    expect([both.state, kinds(both), c.workItem(id)?.setup?.state]).toEqual(["running", ["frame"], "running"]);
    writeFileSync(go, "");
    // Once the setup ends, the session alone holds the chain, and the line stays the session's.
    const ended = await c.until(() => (c.workItem(id)?.setup?.state === "succeeded" ? c.workItem(id) : undefined));
    expect([ended.chain?.says, ended.chain?.state, ended.chain && kinds(ended.chain), started.length]).toEqual([paneWorksSays(), "running", ["frame"], 1]);
    d.agentEvent(session.id, "Stop", {});
    const chain = await c.chain(id, "rested");
    expect(kinds(chain)).toEqual(["frame", "build", "gate", "inspection"]);
  });

  it("ends the wait when the daemon closes, which leaves the chain stored running with the pane's sentence and no stage after the frame", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { adapter, started } = noted(handed({ frame: () => ({ held }) }));
    const { c, d, hand, runDir } = await handing(adapter);
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: id });
    const { session } = await c.message("started", (m) => m.requestId === 2);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    release();
    await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays() ? true : undefined));
    // The close waits for every chain's run, so a wait the close did not end would hold it.
    await d.close();
    const stored = (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null }[] }[] }).repositories.flatMap(({ workItems }) => workItems).find((item) => item.id === id)?.chain;
    expect([stored?.state, stored?.says, stored && kinds(stored), started.map(({ role }) => role?.role)]).toEqual(["running", paneWorksSays(), ["frame"], ["framer"]]);
  });

  it("says the session's sentence once a headless session of the work item starts working while the setup alone holds the chain, and starts the next stage once the setup and then the session have ended", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    let finish = (): void => {};
    const finished = new Promise<void>((resolve) => (finish = resolve));
    const holds = "Hold the worktree.";
    const crafter = (cwd: string, prompt: string): string | undefined | Promise<void> => (prompt.includes(holds) ? finished : builds(cwd, prompt));
    const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });
    const { adapter, started } = noted(handed({ frame: () => ({ held }), crafter }));
    // The read of new commits, which sends the lists where the frame's commit is new to it, is put past the case, so the session's own changes are what ask the wait.
    const { c, d, hand, made } = await handing(adapter, { setupCommandFor, commitPollMs: 600_000 });
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    const go = join(made.base, "setup-go");
    const command = `while [ -d '${made.base}' ] && [ ! -e '${go}' ]; do sleep 0.05; done`;
    writeFileSync(join(made.repo, ".worktreesetup"), command);
    c.send({ type: "setRepository", requestId: 30, id: 1, setupApproved: command });
    await c.message("done", (m) => m.requestId === 30);
    c.send({ type: "runSetup", requestId: 3, workItemId: id, cols: 80, rows: 24, setupCommand: command });
    await c.until(() => (c.workItem(id)?.setup?.state === "running" ? true : undefined));
    release();
    const alone = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays(command) ? (c.workItem(id)?.chain ?? undefined) : undefined));
    expect([alone.state, kinds(alone)]).toEqual(["running", ["frame"]]);
    const session = await d.startRoleSession(id, holds, { role: "crafter", stage: "build" });
    // The line is bounded under the case's own wait, so a line that keeps the setup's sentence once the session works fails here.
    const both = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays() ? (c.workItem(id)?.chain ?? undefined) : undefined));
    expect([both.state, kinds(both), c.workItem(id)?.setup?.state]).toEqual(["running", ["frame"], "running"]);
    writeFileSync(go, "");
    const ended = await c.until(() => (c.workItem(id)?.setup?.state === "succeeded" ? c.workItem(id) : undefined));
    expect([ended.chain?.says, ended.chain && kinds(ended.chain)]).toEqual([paneWorksSays(), ["frame"]]);
    finish();
    await c.message("headless", (m) => m.headless.id === session.id && m.headless.state === "finished");
    const building = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain !== null && chain !== undefined && kinds(chain).includes("build") ? chain : undefined;
    });
    expect(building.state).toBe("running");
    const chain = await c.chain(id, "rested");
    expect(kinds(chain)).toEqual(["frame", "build", "gate", "inspection"]);
  });
});

describe("a hand-over waits for the machine (#55, scenario 4)", () => {
  it("queues the first stage with its place on the line where a pane that counts holds the one place under the cap on agents, and starts it once the pane ends", async () => {
    const machine: MachineReader = { read: () => ({ memoryBytes: 36 * 1024 ** 3, cores: 12, performanceCores: 6, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };
    const { adapter, started } = noted(handed());
    const { c, hand, workItems } = await handing(adapter, { machine });
    expect(await c.asked({ type: "setCaps", requestId: 1, agents: 1 })).toMatchObject({ type: "done" });
    // A Claude Code pane of the other work item takes the one place.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItems[0]!.id });
    const pane = await c.message("started", (m) => m.requestId === 2);
    await c.message("machine", (m) => m.machine.agents.running === 1);
    const id = await hand("inspection");
    const queued = await c.until(() => {
      const newest = c.messages.findLast((m) => m.type === "machine");
      return newest?.type === "machine" && newest.machine.agents.queue.length === 1 ? newest.machine.agents.queue : undefined;
    });
    const waiting = c.messages.flatMap((m) => (m.type === "headless" && m.headless.id === queued[0] ? [m.headless] : [])).at(-1);
    expect([waiting?.workItemId, waiting?.role, waiting?.state]).toEqual([id, { role: "framer", stage: "frame" }, "queued"]);
    expect(started).toEqual([]);
    c.send({ type: "close", id: pane.session.id });
    const chain = await c.chain(id, "rested");
    expect(kinds(chain)).toEqual(["frame", "build", "gate", "inspection"]);
    expect(started[0]?.role).toEqual({ role: "framer", stage: "frame" });
  });
});
