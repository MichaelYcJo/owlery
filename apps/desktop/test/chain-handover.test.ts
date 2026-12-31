// layer: daemon
// A hand-over (#55): a work item made from an issue in the "New work item"
// form with "Nothing: Owlery builds it", whose chain the daemon starts once
// the creation's records are committed, with no person's word. Each case
// starts a daemon on a copy of a world that holds the records root and one
// other work item, and hands over an issue a stand-in for `gh` reads; every
// stage runs on the fake adapter, whose framer writes a frame and whose
// crafter builds each phase, so no case starts an agent or reaches GitHub,
// and no case starts a pane. A headless session of the work item that holds
// the next stage stands here; the cases of a pane or a setup command that
// holds it, or that holds the one place under the cap on agents, stand in
// `chain-handover-pane.test.ts`, and those of a chain the daemon's end cut
// in `chain-handover-cut.test.ts`.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { PARKED_SAYS, paneWorksSays } from "../src/daemon/chain/says";
import type { RouteAnswer } from "../src/daemon/chain/routing";
import { readDecisionRecord, withAnswer } from "../src/daemon/decision-record-text";
import type { Chain } from "../src/shared/protocol-chain";
import type { Usage } from "../src/shared/protocol-ledger";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { askBlock, asksFold, builds, clean, closesBlock, foldBlock, givenFix, givenInspection, givenQuestions, givenRound, judges, leavesBlock, noted, phaseOf, planOf, proofs, roundRecord, rulingBlock, runSection, answered, type CrafterWork, workedAnswers } from "./chain-roles";
import { client, standing, standingWorld } from "./chain-run";
import { type Cleanups, write } from "./chain-work-item";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A world with the records root, a broad gate that passes, and one work item, which a case's pane runs in. */
const otherWork = world(() => standingWorld(["Other work"]));

/** The same world with a `config.json` that names no `Broad gate` command. */
const noGate = world(() => standingWorld(["Other work"], { gate: null }));

/** The same world with a `config.json` whose `Committed env files` names `.env.example`. */
const namesExample = world(() => standingWorld(["Other work"], { keys: { "Committed env files": [".env.example"] } }));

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

/** A crafter that builds each phase as `builds` does, and whose fix pass commits an end to the first phase's file and whose answer closes each open finding `fixed` with that commit: the hand-over's branch holds no `feature.txt`. */
const buildsAndFixes = (cwd: string, prompt: string): string | undefined => {
  if (phaseOf(prompt) !== 0) return builds(cwd, prompt);
  write(cwd, "src/part-1.ts", "export const part = 1;\n// The greeting ends.\n");
  git(cwd, "commit", "--quiet", "-am", "fix: end the greeting");
  const commit = git(cwd, "rev-parse", "HEAD").trim();
  return givenFix(prompt).open.map((finding) => closesBlock(finding, `fixed ${commit}`)).join("\n");
};

/** Round 1 finds the first phase's file, and round 2 confirms its fix. */
const findsPart = (given: Parameters<typeof proofs>[0]): string => proofs(given).replaceAll("feature.txt", "src/part-1.ts");

/** The stages a hand-over's pull request body lists in its table, each by its name. */
const bodyStages = (body: string): string[] => body.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| Stage ")).map((line) => line.split(" | ")[0] ?? "");

/**
 * A daemon on a copy of `otherWork`, or of the world given, that runs
 * `adapter`, with the stand-in for `gh` that reads `ISSUE` and `SECOND`;
 * `handMany`, which hands the issues given over in one creation on the
 * route given, from the base given or the default one, as the form sends it with "Nothing: Owlery builds it", and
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
  const handMany = async (route: RouteAnswer["route"], destination: RouteAnswer["destination"], issues: readonly number[], base?: string): Promise<number[]> => {
    requestId += 1;
    const id = requestId;
    const before = new Set(lists().map((item) => item.id));
    c.send({ type: "createWorkItem", requestId: id, repo: stood.made.repo, title: "", kind: "shell", cols: 80, rows: 24, issues: [...issues], handOver: true, route: { route, destination }, ...(base === undefined ? {} : { base }) });
    await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === id));
    const answer = c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === id);
    if (answer?.type === "error") throw new Error(answer.message);
    return c.until(() => {
      const made = issues.map((number) => lists().find((item) => !before.has(item.id) && item.issue?.number === number)?.id);
      return made.every((made) => made !== undefined) ? (made as number[]) : undefined;
    });
  };
  const hand = async (route: RouteAnswer["route"], destination: RouteAnswer["destination"] = "stop", base?: string): Promise<number> => (await handMany(route, destination, [ISSUE.number], base))[0] ?? 0;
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

  it("runs the judgment of a route left to the orchestrator and the frame with no rest between them; the frame's batch asks the route judged, and its answer starts the chain, which builds, judges the route again on the build and clears with no round", async () => {
    const judgment = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n" : judges(prompt));
    const { adapter, started } = noted(handed({ orchestrator: judgment }));
    const { c, hand } = await handing(adapter);
    const id = await hand("left", "stop");
    const parked = await c.chain(id, "parked");
    expect([kinds(parked), parked.says]).toEqual([["route", "frame"], PARKED_SAYS]);
    const request = c.workItem(id)?.request ?? 0;
    // The batch's answer starts the chain, with no other message (`daemon-chain-start.ts#ChainStartSubject.startRequest`).
    expect(await c.asked({ type: "answerBatch", requestId: 1, request, answers: [{ workItemId: id, questionId: 1, answer: "Inspection only" }] })).toMatchObject({ type: "done" });
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), chain.atEnd]).toEqual([["route", "frame", "build", "route", "gate", "inspection"], true]);
    expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator", "framer", "crafter", "orchestrator", "inspector"]);
  });
});

describe("a hand-over runs from its creation to its pull request (#55, scenario 1)", () => {
  it("names the framer and the crafter in its routing, parks on the frame's batch, starts once the batch is answered with no other message, builds each phase, runs round 1, the orchestrator's fold, which finds no design to change, its fix pass, round 2, the broad gate, the inspection and the pull request stage, and the body's sheet holds the frame and each phase with their costs", async () => {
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
    expect(stages.filter((line) => /^\| (Framer|Build of phase \d) \|/u.test(line)).map((line) => line.endsWith(" | $0.25 converted | |"))).toEqual([true, true, true]);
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
    await pause(500, "a start of either chain");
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
    await pause(500, "a start of the chain that rests at its end");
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

  it.each([["merge", 1], ["pull-request", 0]] as const)("opens the body of a work item handed over to %s with the wait for the read of its heavy decision said %i times (#548)", async (destination, times) => {
    const orchestrator = (prompt: string): string => (givenQuestions(prompt) > 0 ? rulingBlock(1, "chosen", "The key is optional.", "No document names the format.", { heavy: "A record format." }) : judges(prompt));
    const { c, gh, hand, made } = await handing(noted(handed({ orchestrator, crafterSays: () => `The phase is built.\n\n${ASK}` })).adapter);
    // Owlery merges only into a branch it can tell from the repository's default one, which the clone names.
    git(made.repo, "branch", "release/x", "main");
    git(made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    const id = await hand("inspection", destination, "release/x");
    await c.until(() => (c.workItem(id)?.chain?.atEnd === true ? true : undefined));
    const body = gh.bodies()[gh.calls().findIndex((call) => call[1] === "create")] ?? "";
    expect([body.includes("  Heavy: A record format.\n"), body.split("\n").filter((line) => line.startsWith("  Merge: ")).length]).toEqual([true, times]);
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
    expect(readDecisionRecord(git(worktree, "show", `${built}:${RECORD}`)).steps).toMatchObject([{ id: 1, does: "Publish the page.", how: "`pnpm run deploy` after the merge.", grounds: "A publication leaves the machine.", by: "crafter", state: "left" }]);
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
      expect.objectContaining({ kind: "local", decided: "The build of phase 1 ended with `.env` made since Owlery read the worktree before it; git ignores it, so no commit carries it.", heavy: "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29.", by: "owlery", state: { is: "decided" } }),
    ]);
    expect(git(worktree, "ls-files", "--", ".env").trim()).toBe("");
    // The framer's stage, which wrote no `.env`, is marked with nothing.
    expect(committed(c, id).decisions.filter(({ kind, heavy }) => kind === "local" && heavy !== null)).toHaveLength(1);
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
      expect.objectContaining({ kind: "local", decided: "The build of phase 1 ended with `.env` made since Owlery read the worktree before it; git ignores it, so no commit carries it.", heavy: "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29.", by: "owlery", state: { is: "decided" } }),
    ]);
    expect(git(worktree, "ls-files", "--", ".env", ".gitignore").trim()).toBe("");
  });

  it("marks once the edit of an ignored `.env` file by a fix pass that fails after its record's commit took the mark in, as one that leaves a finding open (scenario 11)", async () => {
    const proofer = (given: Parameters<typeof proofs>[0]): string => (given.round === 1 ? roundRecord(given.heading, given.target, [1, 2]) : proofs(given)).replaceAll("feature.txt", "src/part-1.ts");
    // The fix pass ignores `.env` in its fix, makes it, and closes finding 1 alone.
    const crafter = (cwd: string, prompt: string): string | undefined => {
      if (phaseOf(prompt) !== 0) return builds(cwd, prompt);
      write(cwd, ".gitignore", ".env\n");
      write(cwd, "src/part-1.ts", "export const part = 1;\n// The greeting ends.\n");
      git(cwd, "add", ".gitignore", "src/part-1.ts");
      git(cwd, "commit", "--quiet", "-m", "fix: end the greeting");
      write(cwd, ".env", "TOKEN=local\n");
      return closesBlock(1, `fixed ${git(cwd, "rev-parse", "HEAD").trim()}`);
    };
    const { adapter } = noted(handed({ proofer, crafter }));
    const { c, hand } = await handing(adapter);
    const id = await hand("whole");
    const chain = await c.chain(id, "stopped");
    expect([kinds(chain).at(-1), chain.stages.at(-1)?.state]).toEqual(["fix-pass", "failed"]);
    const worktree = c.workItem(id)?.worktree ?? "";
    expect(committed(c, id).decisions.filter(({ kind }) => kind === "local").map(({ decided }) => decided)).toEqual(["The fix pass of round 1 ended with `.env` made since Owlery read the worktree before it; git ignores it, so no commit carries it."]);
    expect(git(worktree, "log", "--format=%s", "main..HEAD").split("\n")).not.toContain("chore: record what a failed stage changed on the machine");
  });

  it("marks a `.env` file a build commits where the repository does not ignore it, and one a later commit of the build removed, in the build's commit, and not the one the base's key names, and the chain goes on (#547, S1, S4, S8)", async () => {
    const crafter = (cwd: string, prompt: string): string | undefined => {
      write(cwd, ".env", "TOKEN=secret\n");
      write(cwd, ".env.local", "TOKEN=local\n");
      write(cwd, ".env.example", "TOKEN=\n");
      git(cwd, "add", ".env", ".env.local", ".env.example");
      git(cwd, "commit", "--quiet", "-m", "chore: keep the local settings");
      git(cwd, "rm", "--quiet", ".env.local");
      git(cwd, "commit", "--quiet", "-m", "chore: drop the local env");
      return builds(cwd, prompt);
    };
    const { adapter } = noted(handed({ crafter }));
    const { c, hand } = await handing(adapter, {}, namesExample);
    const id = await hand("inspection");
    const chain = await c.chain(id, "rested");
    expect(kinds(chain)).toEqual(["frame", "build", "gate", "inspection"]);
    const worktree = c.workItem(id)?.worktree ?? "";
    const built = git(worktree, "log", "--format=%H", "--grep=^chore: record phase 1 of the build$").trim();
    expect(readDecisionRecord(git(worktree, "show", `${built}:${RECORD}`)).decisions.filter(({ kind }) => kind === "local")).toEqual([
      expect.objectContaining({ kind: "local", decided: "The build of phase 1 ended with `.env` made and `.env.local` made since Owlery read the worktree before it; a commit of the branch carries them, and Owlery sends no such file.", heavy: "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29.", by: "owlery", state: { is: "decided" } }),
    ]);
  });

  it("marks a `.env` file a build leaves uncommitted where the repository does not ignore it, in a commit of its own once the check of the worktree stops the chain (#547, S2)", async () => {
    const crafter = (cwd: string, prompt: string): string | undefined => {
      write(cwd, ".env", "TOKEN=secret\n");
      return builds(cwd, prompt);
    };
    const { adapter } = noted(handed({ crafter }));
    const { c, hand } = await handing(adapter);
    const id = await hand("inspection");
    const chain = await c.chain(id, "stopped");
    expect([kinds(chain), chain.says]).toEqual([["frame", "build"], "The build of phase 1 failed: the worktree holds a change no commit holds outside the work item's directory, at .env."]);
    const worktree = c.workItem(id)?.worktree ?? "";
    expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe("chore: record what a failed stage changed on the machine");
    expect(committed(c, id).decisions.filter(({ kind }) => kind === "local").map(({ decided }) => decided)).toEqual(["The build of phase 1 ended with `.env` made since Owlery read the worktree before it; no commit carries it."]);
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

  it("commits a fold of the kind `fold`, runs the framer of round 1, which rewrites the frame with a `Reframed … after round 1.` line under the mark, commits it, then runs the fix pass on the reframed frame, and the body's table lists the fold and the reframe among round 1's stages; the fold's prompt names each open finding with the kind its committed record gives (S3 of #700's first work item)", async () => {
    // A proofer whose findings each hold a `kind:` line, which the fold's prompt names.
    const findsGap = (given: Parameters<typeof proofs>[0]): string => findsPart(given).replaceAll("severity: must\n", "severity: must\nkind: frame gap\n");
    const { adapter, started } = noted(handed({ orchestrator: folds, proofer: findsGap, crafter: buildsAndFixes }));
    const { c, gh, hand } = await handing(adapter);
    const id = await hand("whole", "pull-request");
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.atEnd === true ? now : undefined;
    });
    expect([kinds(chain), chain.says]).toEqual([["frame", "build", "round", "judgment", "frame", "fix-pass", "round", "gate", "inspection", "pull-request"], "Pull request #1 is open."]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "crafter", "proofer", "orchestrator", "framer", "crafter", "proofer", "inspector"]);
    expect(started[3]?.prompt).toContain("with the kind its `kind:` line gives:\n  - finding 1: `frame gap`\n");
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

  it("commits a fold of no finding and runs the fix pass with no frame stage where the orchestrator answers no", async () => {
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

  it("asks no second fold for the round where a reframe that left no `Reframed` line stopped the chain and the person starts it again: the framer of round 1 runs again, and the fix pass follows", async () => {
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
    // The framer that runs again is told why the reframe was refused, and no session before it is (#2059).
    expect(started.map(({ prompt }) => prompt.includes(`\n- The chain's last frame stage stopped: ${DIRECTORY}/frame/design.md holds no \`Reframed <date> by framer, after round 1.\` line`))).toEqual(started.map((_, at) => at === 5));
    expect(foldsAt(c.workItem(id)?.worktree ?? "")).toHaveLength(1);
  });
});

describe("a headless session of the work item that works holds the next stage (#55, Scope item 6, scenario 5)", () => {
  it("ends at the daemon's close a wait that a headless session of the work item alone holds, which the close leaves working", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const holds = "Hold the worktree.";
    // The role session's work never ends and the fake's stop leaves it working, so no change of a session asks the wait at the close: only the close's own ask ends it.
    const crafter = (cwd: string, prompt: string): string | undefined | Promise<void> => (prompt.includes(holds) ? new Promise<void>(() => {}) : builds(cwd, prompt));
    const { adapter, started } = noted(handed({ frame: () => ({ held }), crafter }));
    const { c, d, hand, runDir } = await handing(adapter);
    const id = await hand("inspection");
    await c.until(() => (started.length === 1 ? true : undefined));
    await d.startRoleSession(id, holds, { role: "crafter", stage: "build" });
    release();
    await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays() ? true : undefined));
    const closing = d.close();
    let closed = false;
    void closing.then(
      () => (closed = true),
      () => (closed = true),
    );
    await until(() => (closed ? true : undefined), "the close's end, which only its own ask of the wait gives");
    await closing;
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
    const crafter = (cwd: string, prompt: string): string | undefined | Promise<void> => (prompt.includes(holds) ? finished : builds(cwd, prompt));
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
    });
    expect([building.state, kinds(building)]).toEqual(["running", ["frame", "build"]]);
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), started.map(({ role }) => role?.role)]).toEqual([["frame", "build", "gate", "inspection"], ["framer", "crafter", "crafter", "inspector"]]);
  });
});
