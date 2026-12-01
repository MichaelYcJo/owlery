// layer: pty
// A hand-over (#55): a work item made from an issue in the "New work item"
// form with "Nothing: Owlery builds it", whose chain the daemon starts once
// the creation's records are committed, with no person's word. Each case
// starts a daemon on a copy of a world that holds the records root and one
// other work item, and hands over an issue a stand-in for `gh` reads; every
// stage runs on the fake adapter, whose framer writes a frame and whose
// crafter builds each phase, but the build a case of a cut chain runs on a
// stand-in shell for the agent's CLI (`cutBuild`), so no case starts an
// agent or reaches GitHub.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { PARKED_SAYS, paneWorksSays, reviewedSays, type RouteAnswer } from "../src/daemon/chain";
import { readDecisionRecord, withAnswer } from "../src/daemon/decision-record";
import type { MachineReader } from "../src/daemon/machine";
import type { Chain, LedgerEntry, Usage, WorkItem } from "../src/shared/protocol";
import { askBlock, asksFold, builds, type Cleanups, clean, client, closeFinding, foldBlock, givenFix, givenInspection, givenQuestions, givenRound, judges, leavesBlock, noted, phaseOf, planOf, proofs, roundRecord, rulingBlock, runSection, standing, standingWorld, write } from "./chain-run";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A world with the records root, a broad gate that passes, and one work item, which a case's pane runs in. */
const otherWork = world(() => standingWorld(["Other work"]));

/** The same world with a `config.json` that names no `Broad gate` command. */
const noGate = world(() => standingWorld(["Other work"], { gate: null }));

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

/** The question a framer leaves for the person, as a row of `frame/questions.md`. */
const ASKS = "Does the greeting end with a full stop?";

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
  crafter?: (cwd: string, prompt: string) => void | Promise<void>;
  /** The crafter's answer; that the phase is built where absent. */
  crafterSays?: (prompt: string) => string;
  /** What each session used; none where absent. */
  usage?: Usage;
}

/** A fake adapter whose framer frames, whose crafter builds each phase and fixes, whose proofer finds nothing, whose inspector clears and whose orchestrator answers as `judges` does, each but the inspector as `hands` says otherwise. */
function handed(hands: Hands = {}): RoleAdapter {
  return fakeAdapter({
    pieces: (prompt, role) => {
      if (role?.role === "framer") return ["The frame is written."];
      if (role?.role === "proofer") return [(hands.proofer ?? clean)(givenRound(prompt))];
      if (role?.role === "orchestrator") return [(hands.orchestrator ?? judges)(prompt)];
      if (role?.role === "inspector") return [runSection(givenInspection(prompt))];
      return [hands.crafterSays?.(prompt) ?? "The phase is built."];
    },
    work: async (cwd, prompt, role) => {
      if (role?.role === "framer") await frames(cwd, prompt, hands.frame?.(prompt) ?? {});
      else if (role?.role === "crafter") await (hands.crafter ?? builds)(cwd, prompt);
    },
    ...(hands.usage === undefined ? {} : { usage: () => hands.usage ?? null }),
  });
}

/** The stages of a chain, each by its kind. */
const kinds = (chain: Chain): string[] => chain.stages.map(({ kind }) => kind);

/** A crafter that builds each phase as `builds` does, and whose fix pass commits an end to the first phase's file and closes each open finding `fixed` with that commit: the hand-over's branch holds no `feature.txt`. */
const buildsAndFixes = (cwd: string, prompt: string): void => {
  if (phaseOf(prompt) !== 0) return builds(cwd, prompt);
  const { record, open } = givenFix(prompt);
  write(cwd, "src/part-1.ts", "export const part = 1;\n// The greeting ends.\n");
  git(cwd, "commit", "--quiet", "-am", "fix: end the greeting");
  const commit = git(cwd, "rev-parse", "HEAD").trim();
  for (const finding of open) closeFinding(cwd, record, finding, `fixed ${commit}`);
};

/** Round 1 finds the first phase's file, and round 2 confirms its fix. */
const findsPart = (given: Parameters<typeof proofs>[0]): string => proofs(given).replaceAll("feature.txt", "src/part-1.ts");

/** The stages a hand-over's pull request body lists in its table, each by its name. */
const bodyStages = (body: string): string[] => body.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| Stage ")).map((line) => line.split(" | ")[0] ?? "");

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

describe("a hand-over runs the route its rows say (#55, Scope items 3 and 5, scenario 2)", () => {
  it("runs the frame, the build of its one phase, the broad gate and the inspection under the inspection alone, with no round, and rests cleared at the branch", async () => {
    const { adapter, started } = noted(handed());
    const { c, hand } = await handing(adapter);
    const id = await hand("inspection");
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), chain.atEnd]).toEqual([["frame", "build", "gate", "inspection"], true]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "crafter", "inspector"]);
  });

  it("runs the frame, the build of its one phase and round 1 under the review alone, and rests at reviewed with no gate and no inspection", async () => {
    const { adapter, started } = noted(handed());
    const { c, hand } = await handing(adapter);
    const id = await hand("review");
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), chain.says, chain.atEnd]).toEqual([["frame", "build", "round"], reviewedSays(1), true]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "crafter", "proofer"]);
  });

  it("runs the judgment of a route left to the orchestrator and the frame with no rest between them; the frame's batch asks the route judged, and its answer starts the chain, which builds, judges the route again on the build and clears with no round", async () => {
    const judgment = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n" : judges(prompt));
    const { adapter, started } = noted(handed({ orchestrator: judgment }));
    const { c, hand } = await handing(adapter);
    const id = await hand("left", "stop");
    const parked = await c.chain(id, "parked");
    expect([kinds(parked), parked.says]).toEqual([["route", "frame"], PARKED_SAYS]);
    const request = c.workItem(id)?.request ?? 0;
    // The batch's answer starts the chain, with no other message (`startRequest`).
    expect(await c.asked({ type: "answerBatch", requestId: 1, request, answers: [{ workItemId: id, questionId: 1, answer: "Inspection only" }] })).toMatchObject({ type: "done" });
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), chain.atEnd]).toEqual([["route", "frame", "build", "route", "gate", "inspection"], true]);
    expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator", "framer", "crafter", "orchestrator", "inspector"]);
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

describe("a hand-over runs from its creation to its pull request (#55, scenario 1)", () => {
  it("names the framer and the crafter in its routing, parks on the frame's batch, starts once the batch is answered with no other message, builds each phase, runs round 1, the orchestrator's fold, which finds no design to change, its fix pass, round 2, the broad gate, the inspection and the pull request stage, and the body's sheet holds the frame and each phase with their costs", { timeout: 60_000 }, async () => {
    const usage: Usage = { costUsd: 0.25, converted: true, models: [{ model: "fake", inputTokens: 1000, outputTokens: 200, cacheReadTokens: 3000, cacheWriteTokens: 400, costUsd: 0.25 }] };
    const { adapter, started } = noted(handed({ frame: () => ({ phases: 2, asks: ASKS }), proofer: findsPart, crafter: buildsAndFixes, usage }));
    const { c, gh, hand } = await handing(adapter);
    const id = await hand("whole", "pull-request");
    const parked = await c.chain(id, "parked");
    expect([kinds(parked), parked.says]).toEqual([["frame"], PARKED_SAYS]);
    const worktree = c.workItem(id)?.worktree ?? "";
    const routing = readFileSync(join(worktree, "agentory/threads/1795388700-cleared-work/routing.md"), "utf8");
    expect(["| Planning | framer |", "| Implementation | crafter |"].map((row) => routing.includes(row))).toEqual([true, true]);
    expect(await c.asked({ type: "answerBatch", requestId: 1, request: c.workItem(id)?.request ?? 0, answers: [{ workItemId: id, questionId: 1, answer: "Default" }] })).toMatchObject({ type: "done" });
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.atEnd === true ? now : undefined;
    });
    expect([kinds(chain), chain.says]).toEqual([["frame", "build", "build", "round", "judgment", "fix-pass", "round", "gate", "inspection", "pull-request"], "Pull request #1 is open."]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "crafter", "crafter", "proofer", "orchestrator", "crafter", "proofer", "inspector"]);
    // The branch holds each phase's build and the fix pass's commit, which the stages after them read.
    expect(git(worktree, "log", "--format=%s", "main..HEAD").trim().split("\n").reverse()).toEqual(expect.arrayContaining(["feat: build part 1", "feat: build part 2", "fix: end the greeting"]));
    const body = gh.bodies()[gh.calls().findIndex((call) => call[1] === "create")] ?? "";
    const stages = body.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| Stage "));
    expect(bodyStages(body)).toEqual(["| Framer", "| Build of phase 1", "| Build of phase 2", "| Round 1", "| Judgment after round 1", "| Fix pass on round 1", "| Round 2", "| Broad gate", "| Inspector"]);
    expect(stages.filter((line) => /^\| (Framer|Build of phase \d) \|/u.test(line)).map((line) => line.endsWith(" | $0.25 converted |"))).toEqual([true, true, true]);
  });
});

describe("a request's work items wait for its batch, and its answer starts them (#55, Scope item 4, scenario 3)", () => {
  /** The chain of the work item once it rests at the end of its route. */
  const atEnd = (c: Awaited<ReturnType<typeof handing>>["c"], id: number): Promise<Chain> =>
    c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.atEnd === true ? chain : undefined;
    });

  it("rests the first work item after its frame while the second frames, and builds nothing of it; says it waits for the request's answers once the second asks; and starts both once the batch is answered", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { adapter, started } = noted(handed({ frame: (prompt) => (directoryOf(prompt).endsWith("second-work") ? { asks: ASKS, held } : {}) }));
    const { c, handMany } = await handing(adapter);
    const [first = 0, second = 0] = await handMany("inspection", "stop", [ISSUE.number, SECOND.number]);
    const waits = await c.until(() => {
      const chain = c.workItem(first)?.chain;
      return chain?.state === "rested" ? chain : undefined;
    });
    expect([kinds(waits), waits.says, waits.waits]).toEqual([["frame"], "The work item waits for its request's other work items to be framed: Second work.", "request"]);
    release();
    await c.chain(second, "parked");
    await c.until(() => (c.workItem(first)?.chain?.says === "The work item waits for its request's answers: Second work." ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "framer"]);
    expect(await c.asked({ type: "answerBatch", requestId: 1, request: c.workItem(first)?.request ?? 0, answers: [{ workItemId: second, questionId: 1, answer: "Default" }] })).toMatchObject({ type: "done" });
    expect([kinds(await atEnd(c, first)), kinds(await atEnd(c, second))]).toEqual([
      ["frame", "build", "gate", "inspection"],
      ["frame", "build", "gate", "inspection"],
    ]);
  });

  it("stops both chains of a hand-over of two issues before the frame where config.json names no broad gate, gives each work item a request of its own, and starts neither again", async () => {
    const { adapter, started } = noted(handed());
    const { c, handMany } = await handing(adapter, {}, noGate);
    const ids = await handMany("inspection", "stop", [ISSUE.number, SECOND.number]);
    const stops = await Promise.all(ids.map((id) => c.chain(id, "stopped")));
    expect(stops.map((chain) => [kinds(chain), chain.says.startsWith("The chain stopped: agentory/config.json of the worktree names no command under \"Broad gate\"")])).toEqual([
      [[], true],
      [[], true],
    ]);
    const requests = ids.map((id) => c.workItem(id)?.request ?? null);
    expect(requests[0] !== requests[1] && requests.every((request) => request !== null)).toBe(true);
    // A wait that measures time on purpose: a start of either chain would list it running within it.
    await new Promise((r) => setTimeout(r, 500));
    expect([ids.map((id) => c.workItem(id)?.chain?.state), started]).toEqual([["stopped", "stopped"], []]);
  });

  it("starts a parked chain once where the request is started twice at once, and the end of its run starts no chain that rests at the end of its route", async () => {
    const { adapter, started } = noted(handed({ frame: () => ({ asks: ASKS }) }));
    const { c, d, hand } = await handing(adapter);
    const id = await hand("inspection");
    await c.chain(id, "parked");
    // The answer is committed by hand, so no answer of the batch starts the request; the two starts below are the only ones.
    const worktree = c.workItem(id)?.worktree ?? "";
    const record = "agentory/threads/1795388700-cleared-work/decisions.md";
    write(worktree, record, withAnswer(readFileSync(join(worktree, record), "utf8"), 1, "Default"));
    git(worktree, "commit", "--quiet", "-am", "chore: record the person's answers");
    const from = c.messages.length;
    const daemon = d as unknown as { startRequest(request: number): void };
    daemon.startRequest(c.workItem(id)?.request ?? 0);
    daemon.startRequest(c.workItem(id)?.request ?? 0);
    expect(kinds(await atEnd(c, id))).toEqual(["frame", "build", "gate", "inspection"]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "crafter", "inspector"]);
    const states = c.messages.slice(from).flatMap((m) => (m.type === "inbox" ? [m.workItems.find((item) => item.id === id)?.chain?.state] : []));
    expect(states.includes("stopped")).toBe(false);
    // A wait that measures time on purpose: the run's end asked the request to start, and a start of the chain that rests at its end would list it running within it.
    const rested = c.messages.length;
    await new Promise((r) => setTimeout(r, 500));
    const after = c.messages.slice(rested).flatMap((m) => (m.type === "inbox" ? [m.workItems.find((item) => item.id === id)?.chain?.state] : []));
    expect(after.filter((state) => state !== "rested")).toEqual([]);
  });

  it("starts the work item that rested on the hold once the last frame of its request asks nothing, while that last work item's own build still runs", async () => {
    let frame = (): void => {};
    let build = (): void => {};
    const framing = new Promise<void>((resolve) => (frame = resolve));
    const building = new Promise<void>((resolve) => (build = resolve));
    const second = (prompt: string): boolean => directoryOf(prompt).endsWith("second-work");
    const crafter = async (cwd: string, prompt: string): Promise<void> => {
      if (second(prompt)) await building;
      builds(cwd, prompt);
    };
    const { adapter } = noted(handed({ frame: (prompt) => (second(prompt) ? { held: framing } : {}), crafter }));
    const { c, handMany } = await handing(adapter);
    const [first = 0, last = 0] = await handMany("inspection", "stop", [ISSUE.number, SECOND.number]);
    await c.until(() => (c.workItem(first)?.chain?.waits === "request" ? true : undefined));
    frame();
    // The second's build waits for the case, and the first runs to its end meanwhile.
    expect(kinds(await atEnd(c, first))).toEqual(["frame", "build", "gate", "inspection"]);
    const held = c.workItem(last)?.chain;
    expect([held?.stages.map(({ kind }) => kind), held?.state]).toEqual([["frame", "build"], "running"]);
    build();
    expect(kinds(await atEnd(c, last))).toEqual(["frame", "build", "gate", "inspection"]);
  });

  it("stops a chain the batch's answer cannot start, with the reason after the answers", async () => {
    const { adapter, started } = noted(handed({ frame: () => ({ asks: ASKS }) }));
    const { c, hand } = await handing(adapter);
    const id = await hand("inspection");
    await c.chain(id, "parked");
    write(c.workItem(id)?.worktree ?? "", "stray.txt", "A file no commit holds.\n");
    expect(await c.asked({ type: "answerBatch", requestId: 1, request: c.workItem(id)?.request ?? 0, answers: [{ workItemId: id, questionId: 1, answer: "Default" }] })).toMatchObject({ type: "done" });
    const stopped = await c.chain(id, "stopped");
    expect([kinds(stopped), stopped.says.startsWith("The chain did not go on after the answers. The worktree holds a change no commit holds, at stray.txt.")]).toEqual([["frame"], true]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer"]);
  });
});

describe("no question stops a hand-over past its batch (#55, Scope items 9 to 12)", () => {
  const RECORD = "agentory/threads/1795388700-cleared-work/decisions.md";
  /** The work item's record of decisions as the head commit of its worktree holds it. */
  const committed = (c: Awaited<ReturnType<typeof handing>>["c"], id: number) => readDecisionRecord(git(c.workItem(id)?.worktree ?? "", "show", `HEAD:${RECORD}`));
  const ASK = askBlock({ asks: "Which format does the ledger keep the new field in?", grounds: "No document names the format." });

  it("commits the orchestrator's choice easiest to undo with its weight and goes on to the end of the route, with no question for the person (scenario 8)", async () => {
    const orchestrator = (prompt: string): string => (givenQuestions(prompt) > 0 ? rulingBlock(1, "chosen", "The ledger keeps the new field as an optional key.", "No document names the format, and an optional key is the choice easiest to undo.", { heavy: "A record format that a later build reads." }) : judges(prompt));
    const { adapter, started } = noted(handed({ orchestrator, crafterSays: () => `The phase is built.\n\n${ASK}` }));
    const { c, hand } = await handing(adapter);
    const id = await hand("inspection");
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), chain.atEnd]).toEqual([["frame", "build", "ruling", "gate", "inspection"], true]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "crafter", "orchestrator", "inspector"]);
    const record = committed(c, id);
    expect(record.questions.filter((question) => question.asked !== "batch")).toEqual([]);
    expect(record.decisions.at(-1)).toMatchObject({ kind: "chosen", decided: "The ledger keeps the new field as an optional key.", heavy: "A record format that a later build reads.", by: "orchestrator", state: { is: "decided" } });
    expect(c.workItem(id)?.decisions.at(-1)).toMatchObject({ kind: "chosen", heavy: "A record format that a later build reads." });
  });

  it("fails the ruling where the orchestrator answers a park, as on any answer it refuses, and writes no question (scenario 8)", async () => {
    const orchestrator = (prompt: string): string => (givenQuestions(prompt) > 0 ? "```iadd\nrules: 1 park\ngrounds: Only the person knows the format.\n```\n" : judges(prompt));
    const { adapter } = noted(handed({ orchestrator, crafterSays: () => `The phase is built.\n\n${ASK}` }));
    const { c, hand } = await handing(adapter);
    const id = await hand("inspection");
    const chain = await c.chain(id, "stopped");
    expect(kinds(chain)).toEqual(["frame", "build", "ruling"]);
    expect(chain.says).toBe(
      "The ruling during the build failed: the reader refuses line 2 of its ruling: `rules: 1 park` does not read whole as `rules: <value>`: it is `<question> <ruling>`: the question's number, a whole number from 1 with no leading zero and at most 15 digits, and one of `default`, `scope`, `answered`, `chosen` and `step`.",
    );
    expect(committed(c, id).questions.filter((question) => question.asked !== "batch")).toEqual([]);
  });

  it("leaves each action a build's answer prepares as a step in the build's commit, goes on to its pull request, and opens the body with the step under Read before merging (scenario 10)", async () => {
    const leaves = leavesBlock("Publish the page.", "`pnpm run deploy` after the merge.", "A publication leaves the machine.");
    const { adapter } = noted(handed({ crafterSays: () => `The phase is built.\n\n${leaves}` }));
    const { c, gh, hand } = await handing(adapter);
    const id = await hand("inspection", "pull-request");
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.atEnd === true ? now : undefined;
    });
    expect([kinds(chain), chain.says]).toEqual([["frame", "build", "gate", "inspection", "pull-request"], "Pull request #1 is open."]);
    const worktree = c.workItem(id)?.worktree ?? "";
    const built = git(worktree, "log", "--format=%H", "--grep=^chore: record phase 1 of the build$").trim();
    expect(readDecisionRecord(git(worktree, "show", `${built}:${RECORD}`)).steps).toEqual([{ id: 1, does: "Publish the page.", how: "`pnpm run deploy` after the merge.", grounds: "A publication leaves the machine.", by: "crafter", state: "left" }]);
    expect(await c.until(() => (c.workItem(id)?.steps?.length === 1 ? c.workItem(id)?.steps : undefined))).toMatchObject([{ id: 1, state: "left" }]);
    const body = gh.bodies()[gh.calls().findIndex((call) => call[1] === "create")] ?? "";
    expect(body.split("\n").slice(0, 7)).toEqual(["## Read before merging", "", "### Steps left for you", "", "- Publish the page.", "  How: `pnpm run deploy` after the merge.", "  Grounds: A publication leaves the machine."]);
  });

  it("marks an edit of an ignored `.env` file a build made as a heavy decision of the kind `local` in the build's commit, and commits no such file (scenario 11)", async () => {
    const crafter = (cwd: string, prompt: string): void => {
      write(cwd, ".gitignore", ".env\n");
      git(cwd, "add", ".gitignore");
      git(cwd, "commit", "--quiet", "-m", "chore: ignore the local settings");
      write(cwd, ".env", "TOKEN=local\n");
      builds(cwd, prompt);
    };
    const { adapter } = noted(handed({ crafter }));
    const { c, hand } = await handing(adapter);
    const id = await hand("inspection");
    const chain = await c.chain(id, "rested");
    expect(kinds(chain)).toEqual(["frame", "build", "gate", "inspection"]);
    const worktree = c.workItem(id)?.worktree ?? "";
    const built = git(worktree, "log", "--format=%H", "--grep=^chore: record phase 1 of the build$").trim();
    expect(readDecisionRecord(git(worktree, "show", `${built}:${RECORD}`)).decisions.filter(({ kind }) => kind === "local")).toEqual([
      expect.objectContaining({ kind: "local", decided: "The build of phase 1 made `.env` on the machine; git ignores it, so no commit carries it.", heavy: "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29.", by: "owlery", state: { is: "decided" } }),
    ]);
    expect(git(worktree, "ls-files", "--", ".env").trim()).toBe("");
    // The framer's stage, which wrote no `.env`, is marked with nothing.
    expect(committed(c, id).decisions.filter(({ kind }) => kind === "local")).toHaveLength(1);
  });

  it("marks an edit of an ignored `.env` file by a build that fails in a commit of its own, since no stage after it sees the edit (scenario 11)", async () => {
    // The build ignores `.env`, makes it, and commits nothing, so the stage fails.
    const crafter = (cwd: string): void => {
      write(cwd, ".gitignore", ".env\n");
      write(cwd, ".env", "TOKEN=local\n");
    };
    const { adapter } = noted(handed({ crafter }));
    const { c, hand } = await handing(adapter);
    const id = await hand("inspection");
    const chain = await c.chain(id, "stopped");
    expect([kinds(chain), chain.says.startsWith("The build of phase 1 failed: ")]).toEqual([["frame", "build"], true]);
    const worktree = c.workItem(id)?.worktree ?? "";
    expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe("chore: record what a failed stage changed on the machine");
    expect(committed(c, id).decisions.filter(({ kind }) => kind === "local")).toEqual([
      expect.objectContaining({ kind: "local", decided: "The build of phase 1 made `.env` on the machine; git ignores it, so no commit carries it.", heavy: "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29.", by: "owlery", state: { is: "decided" } }),
    ]);
    expect(git(worktree, "ls-files", "--", ".env", ".gitignore").trim()).toBe("");
  });

  it("marks once the edit of an ignored `.env` file by a fix pass that fails after its record's commit took the mark in, as one that leaves a finding open (scenario 11)", async () => {
    const proofer = (given: Parameters<typeof proofs>[0]): string => (given.round === 1 ? roundRecord(given.heading, given.target, [1, 2]) : proofs(given)).replaceAll("feature.txt", "src/part-1.ts");
    // The fix pass ignores `.env` in its fix, makes it, and closes finding 1 alone.
    const crafter = (cwd: string, prompt: string): void => {
      if (phaseOf(prompt) !== 0) return builds(cwd, prompt);
      const { record } = givenFix(prompt);
      write(cwd, ".gitignore", ".env\n");
      write(cwd, "src/part-1.ts", "export const part = 1;\n// The greeting ends.\n");
      git(cwd, "add", ".gitignore", "src/part-1.ts");
      git(cwd, "commit", "--quiet", "-m", "fix: end the greeting");
      write(cwd, ".env", "TOKEN=local\n");
      closeFinding(cwd, record, 1, `fixed ${git(cwd, "rev-parse", "HEAD").trim()}`);
    };
    const { adapter } = noted(handed({ proofer, crafter }));
    const { c, hand } = await handing(adapter);
    const id = await hand("whole");
    const chain = await c.chain(id, "stopped");
    expect([kinds(chain).at(-1), chain.stages.at(-1)?.state]).toEqual(["fix-pass", "failed"]);
    const worktree = c.workItem(id)?.worktree ?? "";
    expect(committed(c, id).decisions.filter(({ kind }) => kind === "local").map(({ decided }) => decided)).toEqual(["The fix pass of round 1 made `.env` on the machine; git ignores it, so no commit carries it."]);
    expect(git(worktree, "log", "--format=%s", "main..HEAD").split("\n")).not.toContain("chore: record what a failed stage changed on the machine");
  });
});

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
    await new Promise((r) => setTimeout(r, 500));
    expect([started.map(({ role }) => role?.role), c.workItem(id)?.chain?.says]).toEqual([["framer"], paneWorksSays()]);
    d.agentEvent(session.id, "Stop", {});
    const chain = await c.chain(id, "rested");
    expect(kinds(chain)).toEqual(["frame", "build", "gate", "inspection"]);
  });

  it("starts no stage of a hand-over while its worktree's setup command still runs in its pane, says the chain waits for that command as long as it runs and names it, and frames once the command ends", async () => {
    const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });
    const { adapter, started } = noted(handed());
    const { c, made } = await handing(adapter, { setupCommandFor });
    const go = join(made.base, "setup-go");
    const command = `while [ ! -e '${go}' ]; do sleep 0.05; done`;
    writeFileSync(join(made.repo, ".worktreesetup"), command);
    c.send({ type: "createWorkItem", requestId: 500, repo: made.repo, title: "", kind: "shell", cols: 80, rows: 24, issues: [ISSUE.number], handOver: true, route: { route: "inspection", destination: "stop" }, setupCommand: command });
    const id = await c.until(() => c.messages.flatMap((m) => (m.type === "inbox" || m.type === "ready" ? m.workItems : [])).find((item) => item.issue?.number === ISSUE.number)?.id);
    const waits = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain != null && (chain.says === paneWorksSays(command) || chain.says === paneWorksSays() || started.length > 0) ? chain : undefined;
    });
    expect([waits.says, kinds(waits), started.length, c.workItem(id)?.setup?.state]).toEqual([paneWorksSays(command), [], 0, "running"]);
    // A wait that measures time on purpose: a frame started beside the setup would be listed within it.
    await new Promise((r) => setTimeout(r, 500));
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
    const command = `while [ ! -e '${go}' ]; do sleep 0.05; done`;
    writeFileSync(join(made.repo, ".worktreesetup"), command);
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
    const alone = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays(command) ? (c.workItem(id)?.chain ?? undefined) : undefined), 10_000);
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
    const command = `while [ ! -e '${go}' ]; do sleep 0.05; done`;
    writeFileSync(join(made.repo, ".worktreesetup"), command);
    c.send({ type: "runSetup", requestId: 3, workItemId: id, cols: 80, rows: 24, setupCommand: command });
    await c.until(() => (c.workItem(id)?.setup?.state === "running" ? true : undefined));
    release();
    const alone = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays(command) ? (c.workItem(id)?.chain ?? undefined) : undefined));
    expect([alone.state, kinds(alone)]).toEqual(["running", ["frame"]]);
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: id });
    const { session } = await c.message("started", (m) => m.requestId === 2);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    // Once a session works beside the setup, the line is the session's. The wait is bounded under the case's own, so a line that keeps the setup's sentence fails here.
    const both = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays() ? (c.workItem(id)?.chain ?? undefined) : undefined), 10_000);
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

  it("ends at the daemon's close a wait that a headless session of the work item alone holds, which the close leaves working", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const holds = "Hold the worktree.";
    // The role session's work never ends and the fake's stop leaves it working, so no change of a session asks the wait at the close: only the close's own ask ends it.
    const crafter = (cwd: string, prompt: string): void | Promise<void> => (prompt.includes(holds) ? new Promise<void>(() => {}) : builds(cwd, prompt));
    const { adapter, started } = noted(handed({ frame: () => ({ held }), crafter }));
    const { c, d, hand, runDir } = await handing(adapter);
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    await d.startRoleSession(id, holds, { role: "crafter", stage: "build" });
    release();
    await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays() ? true : undefined));
    let bound: NodeJS.Timeout | undefined;
    await Promise.race([d.close(), new Promise<never>((_, reject) => (bound = setTimeout(() => reject(new Error("the close did not end the wait")), 5_000)))]);
    clearTimeout(bound);
    const stored = (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null }[] }[] }).repositories.flatMap(({ workItems }) => workItems).find((item) => item.id === id)?.chain;
    expect([stored?.state, stored?.says, stored && kinds(stored), started.map(({ role }) => role?.role)]).toEqual(["running", paneWorksSays(), ["frame"], ["framer", "crafter"]]);
  });

  it("starts the next stage at once when a headless session of the work item that alone holds the wait ends", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    let finish = (): void => {};
    const finished = new Promise<void>((resolve) => (finish = resolve));
    const holds = "Hold the worktree.";
    // The role session works until the case finishes it, and no pane or setup holds the chain, so its end is the change that must ask the wait.
    const crafter = (cwd: string, prompt: string): void | Promise<void> => (prompt.includes(holds) ? finished : builds(cwd, prompt));
    const { adapter, started } = noted(handed({ frame: () => ({ held }), crafter }));
    // The read of new commits, which sends the lists where the frame's commit is new to it, is put past the case, so no other change of the lists asks the wait after the session's end.
    const { c, d, hand } = await handing(adapter, { commitPollMs: 600_000 });
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    const session = await d.startRoleSession(id, holds, { role: "crafter", stage: "build" });
    release();
    await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays() ? true : undefined));
    finish();
    await c.message("headless", (m) => m.headless.id === session.id && m.headless.state === "finished");
    // The build is bounded under the case's own wait, so a stage that starts only at a later change of the lists, or never, fails here.
    const building = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain !== null && chain !== undefined && kinds(chain).includes("build") ? chain : undefined;
    }, 10_000);
    expect([building.state, kinds(building)]).toEqual(["running", ["frame", "build"]]);
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), started.map(({ role }) => role?.role)]).toEqual([["frame", "build", "gate", "inspection"], ["framer", "crafter", "crafter", "inspector"]]);
  });

  it("says the session's sentence once a headless session of the work item starts working while the setup alone holds the chain, and starts the next stage once the setup and then the session have ended", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    let finish = (): void => {};
    const finished = new Promise<void>((resolve) => (finish = resolve));
    const holds = "Hold the worktree.";
    const crafter = (cwd: string, prompt: string): void | Promise<void> => (prompt.includes(holds) ? finished : builds(cwd, prompt));
    const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });
    const { adapter, started } = noted(handed({ frame: () => ({ held }), crafter }));
    // The read of new commits is put past the case, as in the case above, so the session's own changes are what ask the wait.
    const { c, d, hand, made } = await handing(adapter, { setupCommandFor, commitPollMs: 600_000 });
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    const go = join(made.base, "setup-go");
    const command = `while [ ! -e '${go}' ]; do sleep 0.05; done`;
    writeFileSync(join(made.repo, ".worktreesetup"), command);
    c.send({ type: "runSetup", requestId: 3, workItemId: id, cols: 80, rows: 24, setupCommand: command });
    await c.until(() => (c.workItem(id)?.setup?.state === "running" ? true : undefined));
    release();
    const alone = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays(command) ? (c.workItem(id)?.chain ?? undefined) : undefined));
    expect([alone.state, kinds(alone)]).toEqual(["running", ["frame"]]);
    const session = await d.startRoleSession(id, holds, { role: "crafter", stage: "build" });
    // The line is bounded under the case's own wait, so a line that keeps the setup's sentence once the session works fails here.
    const both = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays() ? (c.workItem(id)?.chain ?? undefined) : undefined), 10_000);
    expect([both.state, kinds(both), c.workItem(id)?.setup?.state]).toEqual(["running", ["frame"], "running"]);
    writeFileSync(go, "");
    const ended = await c.until(() => (c.workItem(id)?.setup?.state === "succeeded" ? c.workItem(id) : undefined));
    expect([ended.chain?.says, ended.chain && kinds(ended.chain)]).toEqual([paneWorksSays(), ["frame"]]);
    finish();
    await c.message("headless", (m) => m.headless.id === session.id && m.headless.state === "finished");
    const building = await c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain !== null && chain !== undefined && kinds(chain).includes("build") ? chain : undefined;
    }, 10_000);
    expect(building.state).toBe("running");
    const chain = await c.chain(id, "rested");
    expect(kinds(chain)).toEqual(["frame", "build", "gate", "inspection"]);
  });
});

describe("a stage that cannot go on stops its one work item (#55, scenario 12)", () => {
  it("stops the chain of the hand-over whose build fails, with the reason on its line, and runs the other hand-over's to its end", async () => {
    const { adapter } = noted(handed({ crafter: (cwd, prompt) => (directoryOf(prompt).endsWith("second-work") ? undefined : builds(cwd, prompt)) }));
    const { c, hand, handMany } = await handing(adapter);
    const first = await hand("inspection");
    const [second = 0] = await handMany("inspection", "stop", [SECOND.number]);
    const stopped = await c.chain(second, "stopped");
    expect([kinds(stopped), stopped.says.startsWith("The build of phase 1 failed: the phase holds no commit of the build after ")]).toEqual([["frame", "build"], true]);
    const ended = await c.until(() => {
      const chain = c.workItem(first)?.chain;
      return chain?.atEnd === true ? chain : undefined;
    });
    expect(kinds(ended)).toEqual(["frame", "build", "gate", "inspection"]);
    expect(c.workItem(second)?.chain?.state).toBe("stopped");
  });
});

describe("the orchestrator's fold before a fix pass on a framed work item (#55, Scope item 7, scenario 6)", () => {
  const DIRECTORY = "agentory/threads/1795388700-cleared-work";
  const FOLDS = "Finding 1 needs the greeting's full stop, which the design does not name.";
  /** An orchestrator that folds finding 1 of round 1 into the frame, and answers every other judgment as `judges` does. */
  const folds = (prompt: string): string => (asksFold(prompt) ? `I read round 1 and the frame.\n\n${foldBlock("yes", [1], FOLDS)}` : judges(prompt));
  /** The decisions of the kind `fold` the work item's record holds at the branch's head. */
  const foldsAt = (worktree: string): string[] => readDecisionRecord(git(worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).decisions.flatMap(({ kind, decided }) => (kind === "fold" ? [decided] : []));

  it("commits a fold of the kind `fold`, runs the framer of round 1, which rewrites the frame with a `Reframed … after round 1.` line under the mark, commits it, then runs the fix pass on the reframed frame, and the body's table lists the fold and the reframe among round 1's stages", { timeout: 60_000 }, async () => {
    const { adapter, started } = noted(handed({ orchestrator: folds, proofer: findsPart, crafter: buildsAndFixes }));
    const { c, gh, hand } = await handing(adapter);
    const id = await hand("whole", "pull-request");
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.atEnd === true ? now : undefined;
    });
    expect([kinds(chain), chain.says]).toEqual([["frame", "build", "round", "judgment", "frame", "fix-pass", "round", "gate", "inspection", "pull-request"], "Pull request #1 is open."]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "crafter", "proofer", "orchestrator", "framer", "crafter", "proofer", "inspector"]);
    expect(started[4]?.prompt).toContain(`- The findings that change the design: 1\n- Why, as the orchestrator judged: ${FOLDS}\n`);
    const worktree = c.workItem(id)?.worktree ?? "";
    expect(foldsAt(worktree)).toEqual(["Finding 1 of round 1 changes the design, so the framer reframes it."]);
    const design = git(worktree, "show", `HEAD:${DIRECTORY}/frame/design.md`);
    expect(design.trimEnd().split("\n").slice(-2)).toEqual(["Framed 2026-11-30 by framer, before the build.", "Reframed 2026-12-01 by framer, after round 1."]);
    // The fold's commit and the reframe's come before the fix pass's commit, which builds to the reframed frame.
    const subjects = git(worktree, "log", "--format=%s", "main..HEAD").trim().split("\n").reverse();
    const at = (subject: string): number => subjects.indexOf(subject);
    expect([at("chore: record the orchestrator's judgment after round 1") < at("chore: record the reframe after round 1"), at("chore: record the reframe after round 1") < at("fix: end the greeting")]).toEqual([true, true]);
    const body = gh.bodies()[gh.calls().findIndex((call) => call[1] === "create")] ?? "";
    expect(bodyStages(body)).toEqual(["| Framer", "| Build of phase 1", "| Round 1", "| Judgment after round 1", "| Reframe after round 1", "| Fix pass on round 1", "| Round 2", "| Broad gate", "| Inspector"]);
  });

  it("commits a fold of no finding and runs the fix pass with no frame stage where the orchestrator answers no", { timeout: 60_000 }, async () => {
    const { adapter, started } = noted(handed({ proofer: findsPart, crafter: buildsAndFixes }));
    const { c, hand } = await handing(adapter);
    const id = await hand("whole");
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.atEnd === true ? now : undefined;
    });
    expect(kinds(chain)).toEqual(["frame", "build", "round", "judgment", "fix-pass", "round", "gate", "inspection"]);
    expect(started.filter(({ role }) => role?.role === "framer")).toHaveLength(1);
    expect(foldsAt(c.workItem(id)?.worktree ?? "")).toEqual(["Round 1's open findings change no design."]);
  });

  it("asks no second fold for the round where a reframe that left no `Reframed` line stopped the chain and the person starts it again: the framer of round 1 runs again, and the fix pass follows", { timeout: 60_000 }, async () => {
    let reframes = 0;
    const frame = (prompt: string): Frame => (/^The reframe after review round /u.test(prompt) && ++reframes === 1 ? { unmarked: true } : {});
    const { adapter, started } = noted(handed({ orchestrator: folds, frame, proofer: findsPart, crafter: buildsAndFixes }));
    const { c, hand } = await handing(adapter);
    const id = await hand("whole");
    const stopped = await c.chain(id, "stopped");
    expect([kinds(stopped), stopped.says]).toEqual([
      ["frame", "build", "round", "judgment", "frame"],
      `The reframe after round 1 failed: ${DIRECTORY}/frame/design.md holds no \`Reframed <date> by framer, after round 1.\` line under the framer's mark, so the reframe after round 1 is not committed.`,
    ]);
    expect(await c.startChain(id)).toBe("done");
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.atEnd === true ? now : undefined;
    });
    expect(kinds(chain)).toEqual(["frame", "build", "round", "judgment", "frame", "frame", "fix-pass", "round", "gate", "inspection"]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "crafter", "proofer", "orchestrator", "framer", "framer", "crafter", "proofer", "inspector"]);
    expect(foldsAt(c.workItem(id)?.worktree ?? "")).toHaveLength(1);
  });
});

/**
 * An adapter whose first build stage runs a stand-in for the agent's CLI: a
 * shell that leads a process group of its own, ignores the signals
 * `ignores` names, the hangup among them, and reports nothing, and whose
 * run's stop ends nothing, as a daemon that crashes ends no process. Every
 * other session is `inner`'s. `pid` names the stand-in once it started; the
 * case's cleanup kills its group.
 */
function cutBuild(inner: RoleAdapter, ignores: "HUP" | "HUP TERM"): { adapter: RoleAdapter; pid: () => number | undefined } {
  let child: ChildProcess | undefined;
  cleanups.push(() => {
    try {
      if (child?.pid !== undefined) process.kill(-child.pid, "SIGKILL");
    } catch {
      // The group ended.
    }
  });
  const start: RoleAdapter["start"] = (given, listener) => {
    if (given.role?.stage !== "build" || child !== undefined) return inner.start(given, listener);
    child = spawn("/bin/sh", ["-c", `trap '' ${ignores}; while :; do sleep 1; done`], { detached: true, stdio: "ignore" });
    child.unref();
    return Promise.resolve({ ...(child.pid === undefined ? {} : { pid: child.pid }), stop: () => Promise.resolve(), answer: () => undefined });
  };
  return { adapter: { ...inner, start }, pid: () => child?.pid };
}

/** Whether a process of the group `pid` leads still runs. */
function groupRuns(pid: number): boolean {
  try {
    process.kill(-pid, 0);
    return true;
  } catch {
    return false;
  }
}

/**
 * Ends the daemon as a crash ends it: the run folder keeps the store and the
 * ledger as they stood while the stage worked, so the chain stays stored
 * `running` with the stage's process id, the ledger holds no entry of the
 * stage, and no process the stage started is ended. `change` rewrites the
 * stored file first, as a case needs it.
 */
async function crash(stood: { d: { close(): Promise<void> }; runDir: string }, change: (stored: { repositories: { workItems: { id: number; chain: Chain }[] }[] }) => void = () => undefined): Promise<void> {
  const kept = ["repositories.json", "ledger.jsonl"].map((name) => {
    const path = join(stood.runDir, name);
    return { path, text: existsSync(path) ? readFileSync(path, "utf8") : null };
  });
  await stood.d.close();
  for (const { path, text } of kept) {
    if (text === null) rmSync(path, { force: true });
    else writeFileSync(path, text);
  }
  const store = kept[0]!.path;
  const stored = JSON.parse(readFileSync(store, "utf8")) as Parameters<typeof change>[0];
  change(stored);
  writeFileSync(store, JSON.stringify(stored));
}

/** The ledger's entries of the work item's stages of the kind given, in the order they were written. */
function entriesOf(runDir: string, id: number, kind: string): LedgerEntry[] {
  return readFileSync(join(runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as LedgerEntry).filter((entry) => entry.workItemId === id && entry.chain?.kind === kind);
}

describe("a chain the daemon's end cut starts again at the next daemon's start (#55, Scope item 8, scenario 7)", () => {
  /** A daemon on the run folder of `stood`, which `handing` started, that runs `adapter` on the daemon's own clock, and a client of it that holds the first lists. */
  async function restart(stood: Awaited<ReturnType<typeof handing>>, adapter: RoleAdapter, more: Parameters<typeof stood.start>[0] = {}) {
    const started = await stood.start({ roleAdapter: adapter, gh: [join(stood.made.base, "gh-handover", "gh")], now: Date.now, ...more });
    const c = await client(started, cleanups);
    await c.message("ready");
    return c;
  }

  /** The stored build stage once its process has started and the stage holds its id. */
  const buildWorks = (stood: Awaited<ReturnType<typeof handing>>, id: number) =>
    stood.c.until(() => {
      const stage = stood.c.workItem(id)?.chain?.stages.at(-1);
      return stage?.kind === "build" && stage.pid !== undefined ? stage : undefined;
    });

  it("ends the cut build stage's process that ignores the hangup, enters the stage stopped with the daemon with no usage, starts the build again from the records, and the chain goes on to its end", { timeout: 40_000 }, async () => {
    const cut = cutBuild(handed(), "HUP");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const working = await buildWorks(stood, id);
    expect(working.pid).toBe(cut.pid());
    await crash(stood);
    expect(groupRuns(working.pid ?? 0)).toBe(true);
    const noting = noted(handed());
    const { started } = noting;
    // Each run of the next daemon names a process id, which no stage keeps once it ended.
    const adapter: RoleAdapter = { ...noting.adapter, start: async (given, listener) => ({ ...(await noting.adapter.start(given, listener)), pid: 999_999 }) };
    // A wait past the case's bound: the process ends at the hangup's `TERM`, not at the `KILL` after the wait.
    const c = await restart(stood, adapter, { cutWaitMs: 60_000 });
    const chain = await c.chain(id, "rested");
    expect(groupRuns(working.pid ?? 0)).toBe(false);
    expect([kinds(chain), chain.atEnd, chain.stages[1]?.state, chain.stages[1]?.failure]).toEqual([["frame", "build", "build", "gate", "inspection"], true, "failed", "the daemon ended while the stage ran"]);
    expect(chain.stages.filter((stage) => stage.pid !== undefined)).toEqual([]);
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "inspector"]);
    const entries = entriesOf(stood.runDir, id, "build");
    expect(entries.map(({ startedAt, state, stopped, usage }) => ({ startedAt, state, stopped, usage }))).toEqual([
      { startedAt: working.startedAt, state: "failed", stopped: "daemon", usage: null },
      { startedAt: chain.stages[2]?.startedAt, state: "finished", stopped: null, usage: null },
    ]);
    expect(entries[0]?.endedAt).toBeGreaterThan(working.startedAt);
  });

  it("sends KILL to the cut stage's process group where it outlives TERM past the wait", { timeout: 40_000 }, async () => {
    const cut = cutBuild(handed(), "HUP TERM");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const working = await buildWorks(stood, id);
    await crash(stood);
    const c = await restart(stood, handed(), { cutWaitMs: 300 });
    const chain = await c.chain(id, "rested");
    expect([groupRuns(working.pid ?? 0), kinds(chain)]).toEqual([false, ["frame", "build", "build", "gate", "inspection"]]);
  });

  it("signals nothing where ps names a start of the stored process before the stage's start, enters the stage as ending at its start, and starts the chain again", { timeout: 40_000 }, async () => {
    const cut = cutBuild(handed(), "HUP");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const working = await buildWorks(stood, id);
    // The stage started an hour after the process that holds its id now.
    const later = working.startedAt + 3_600_000;
    await crash(stood, (stored) => {
      const stage = stored.repositories[0]?.workItems.find((item) => item.id === id)?.chain.stages.at(-1);
      if (stage) stage.startedAt = later;
    });
    const c = await restart(stood, handed());
    const chain = await c.chain(id, "rested");
    expect([groupRuns(working.pid ?? 0), kinds(chain)]).toEqual([true, ["frame", "build", "build", "gate", "inspection"]]);
    expect(entriesOf(stood.runDir, id, "build")[0]).toMatchObject({ startedAt: later, endedAt: later, state: "failed", stopped: "daemon", usage: null });
  });

  it("signals no process and writes no entry for a newest stage that ended before the daemon did, though it names a process id", { timeout: 40_000 }, async () => {
    const cut = cutBuild(handed(), "HUP");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const working = await buildWorks(stood, id);
    // The store as a daemon left it that ended between the build's end and the next stage, with the stage's id still written.
    await crash(stood, (stored) => {
      const stage = stored.repositories[0]?.workItems.find((item) => item.id === id)?.chain.stages.at(-1);
      if (stage) Object.assign(stage, { state: "finished", endedAt: working.startedAt + 1 });
    });
    const c = await restart(stood, handed());
    await c.chain(id, "rested");
    expect([groupRuns(working.pid ?? 0), entriesOf(stood.runDir, id, "build").filter(({ startedAt }) => startedAt === working.startedAt)]).toEqual([true, []]);
  });

  it("leaves the cut chain of an archived work item as the load read it, and starts nothing in it", { timeout: 40_000 }, async () => {
    const cut = cutBuild(handed(), "HUP");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    await buildWorks(stood, id);
    await crash(stood, (stored) => {
      const item = stored.repositories[0]?.workItems.find((each) => each.id === id) as unknown as { archivedAt: number | null } | undefined;
      if (item) item.archivedAt = Date.now();
    });
    const { adapter, started } = noted(handed());
    const c = await restart(stood, adapter);
    // A wait that measures time on purpose: a stage the daemon started on its own would have started within it.
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect([started.length, c.workItem(id)?.chain?.says]).toEqual([0, "The daemon ended while the build of phase 1 ran."]);
  });

  it("starts no chain stored stopped by a stage that failed", { timeout: 40_000 }, async () => {
    const { adapter, started } = noted(handed({ crafter: (cwd, prompt) => (directoryOf(prompt).endsWith("second-work") ? undefined : builds(cwd, prompt)) }));
    const stood = await handing(adapter, { now: Date.now });
    const [failing = 0] = await stood.handMany("inspection", "stop", [SECOND.number]);
    const stopped = await stood.c.chain(failing, "stopped");
    await stood.d.close();
    const count = started.length;
    const c = await restart(stood, adapter);
    // A wait that measures time on purpose: a stage the daemon started on its own would have started within it.
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect([started.length, c.workItem(failing)?.chain?.says]).toEqual([count, stopped.says]);
  });

  it("keeps the request of a hand-over cut while it framed, so its request's other work item waits for its frame, and frames it again", { timeout: 40_000 }, async () => {
    let hold: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (hold = resolve));
    const stood = await handing(handed({ frame: () => ({ held }) }), { now: Date.now });
    const [first = 0, second = 0] = await stood.handMany("inspection", "stop", [ISSUE.number, SECOND.number]);
    await stood.c.until(() => ([first, second].every((id) => stood.c.workItem(id)?.chain?.stages.at(-1)?.state === "working") ? true : undefined));
    const request = stood.c.workItem(first)?.request;
    await crash(stood);
    hold();
    const c = await restart(stood, handed());
    expect([c.workItem(first)?.request, c.workItem(second)?.request]).toEqual([request, request]);
    for (const id of [first, second]) {
      const chain = await c.until(() => {
        const now = c.workItem(id)?.chain;
        return now?.atEnd === true ? now : undefined;
      });
      expect(kinds(chain)).toEqual(["frame", "frame", "build", "gate", "inspection"]);
    }
  });

  it("stops a cut chain whose start the next daemon refuses, with the reason after the daemon's end", { timeout: 40_000 }, async () => {
    let hold: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (hold = resolve));
    const stood = await handing(handed({ frame: () => ({ held }) }), { now: Date.now });
    const id = await stood.hand("inspection");
    await stood.c.until(() => (stood.c.workItem(id)?.chain?.stages.at(-1)?.state === "working" ? true : undefined));
    const worktree = stood.c.workItem(id)?.worktree ?? "";
    await crash(stood);
    hold();
    // A file no commit holds, outside the work item's directory, refuses a start before the build.
    write(worktree, "notes.txt", "A note.\n");
    const c = await restart(stood, handed());
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.says.startsWith("The chain did not start again after the daemon's end. ") ? now : undefined;
    });
    expect([chain.state, kinds(chain)]).toEqual(["stopped", ["frame"]]);
  });

  it("starts a chain cut during a fix pass again though the pass left an edit no commit holds, gives the next fix pass that edit as its draft, and goes on to the end of the route", { timeout: 40_000 }, async () => {
    let hold: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (hold = resolve));
    cleanups.push(() => hold());
    const FIXED = "export const part = 1;\n// The greeting ends.\n";
    // The first daemon's fix pass edits the first phase's file and waits, uncommitted, while the daemon ends.
    const cutFix = async (cwd: string, prompt: string): Promise<void> => {
      if (phaseOf(prompt) !== 0) return builds(cwd, prompt);
      write(cwd, "src/part-1.ts", FIXED);
      await held;
    };
    const stood = await handing(handed({ proofer: findsPart, crafter: cutFix }), { now: Date.now });
    const id = await stood.hand("whole");
    const worktree = await stood.c.until(() => {
      const item = stood.c.workItem(id);
      const stage = item?.chain?.stages.at(-1);
      const file = join(item?.worktree ?? "", "src/part-1.ts");
      return stage?.kind === "fix-pass" && stage.state === "working" && existsSync(file) && readFileSync(file, "utf8") === FIXED ? item?.worktree : undefined;
    });
    await crash(stood);
    const { adapter, started } = noted(handed({ proofer: findsPart, crafter: buildsAndFixes }));
    const c = await restart(stood, adapter);
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.atEnd === true || now?.says.startsWith("The chain did not start again after the daemon's end. ") === true ? now : undefined;
    });
    expect([chain.state, kinds(chain), chain.stages[4]?.failure]).toEqual(["rested", ["frame", "build", "round", "judgment", "fix-pass", "fix-pass", "round", "gate", "inspection"], "the daemon ended while the stage ran"]);
    expect(started[0]?.role?.stage).toBe("fix-pass");
    expect(started[0]?.prompt).toContain("- `src/part-1.ts`");
    expect(git(worktree, "status", "--porcelain").trim()).toBe("");
  });

  it("asks no second judgment of convergence of a chain cut during the fold after it, since the record holds that judgment's yes, and asks the fold again", { timeout: 40_000 }, async () => {
    let hold: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (hold = resolve));
    cleanups.push(() => hold());
    // Rounds 1 and 2 each leave finding 1 open, and each later round confirms the fix of the round before it.
    const proofer = (given: Parameters<typeof proofs>[0]): string => roundRecord(given.heading, given.target, given.round <= 2 ? [1] : [], given.round === 1 ? [] : [`round-${String(given.round - 1)}#1`]).replaceAll("feature.txt", "src/part-1.ts");
    const crafter = (cwd: string, prompt: string): void => {
      if (phaseOf(prompt) !== 0) return builds(cwd, prompt);
      const { record, open } = givenFix(prompt);
      write(cwd, "src/part-1.ts", `export const part = 1;\n// The greeting ends, after ${record}.\n`);
      git(cwd, "commit", "--quiet", "-am", "fix: end the greeting");
      const commit = git(cwd, "rev-parse", "HEAD").trim();
      for (const finding of open) closeFinding(cwd, record, finding, `fixed ${commit}`);
    };
    // The first daemon's fold after round 2 waits while the daemon ends.
    const holdsFold = fakeAdapter({
      pieces: (prompt, role) => (role?.role === "framer" ? ["The frame is written."] : role?.role === "proofer" ? [proofer(givenRound(prompt))] : role?.role === "orchestrator" ? [judges(prompt)] : role?.role === "inspector" ? [runSection(givenInspection(prompt))] : ["The phase is built."]),
      work: async (cwd, prompt, role) => {
        if (role?.role === "orchestrator" && asksFold(prompt) && /\bround 2\b/u.test(prompt)) await held;
        if (role?.role === "framer") await frames(cwd, prompt, {});
        else if (role?.role === "crafter") crafter(cwd, prompt);
      },
    });
    const stood = await handing(holdsFold, { now: Date.now });
    const id = await stood.hand("review");
    await stood.c.until(() => {
      const stages = stood.c.workItem(id)?.chain?.stages ?? [];
      return stages.filter((stage) => stage.kind === "judgment" && stage.round === 2).length === 2 && stages.at(-1)?.state === "working" ? true : undefined;
    });
    await crash(stood);
    const { adapter, started } = noted(handed({ proofer, crafter }));
    const c = await restart(stood, adapter);
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.atEnd === true || now?.says.startsWith("The chain did not start again after the daemon's end. ") === true ? now : undefined;
    });
    expect([chain.state, kinds(chain).slice(5)]).toEqual(["rested", ["round", "judgment", "judgment", "judgment", "fix-pass", "round"]]);
    expect(started.filter(({ role }) => role?.role === "orchestrator").map(({ prompt }) => asksFold(prompt))).toEqual([true]);
    const worktree = c.workItem(id)?.worktree ?? "";
    const record = readDecisionRecord(git(worktree, "show", `HEAD:${git(worktree, "ls-files", "--", "agentory/threads/*/decisions.md").trim()}`));
    expect(record.decisions.filter(({ decided }) => decided.startsWith("The review rounds are converging after round 2")).length).toBe(1);
  });
});
