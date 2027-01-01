// layer: daemon
// A hand-over (#55) whose chain the daemon's end cut, and which the next
// daemon's start starts again from the records (Scope item 8, scenario 7).
// Each case starts a daemon on a copy of a world that holds the records root
// and one other work item, hands over an issue a stand-in for `gh` reads,
// ends that daemon, most cases as a crash ends it, and starts another on the
// same run folder. The cases of a start again that the work item's request
// refuses (#1987) hand two issues over in one request. Every stage runs on the fake adapter, but the build a case
// cuts runs on a stand-in shell for the agent's CLI (`cutBuild`), so no case
// starts an agent or reaches GitHub. The other cases of a hand-over stand in
// `chain-handover.test.ts` and `chain-handover-pane.test.ts`.
import { type ChildProcess, spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LoggedUsage, RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { STAGE_QUESTIONS_SUBJECT } from "../src/daemon/chain/record-names";
import { PARKED_SAYS, cutStandsSays } from "../src/daemon/chain/says";
import { DAEMON_ENDED } from "../src/daemon/chain/store";
import type { RouteAnswer } from "../src/daemon/chain/routing";
import { groupStands, macStart } from "../src/daemon/cut-stage-end";
import { readDecisionRecord, withQuestion } from "../src/daemon/decision-record-text";
import type { Chain } from "../src/shared/protocol-chain";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { asksFold, builds, clean, closesBlock, givenFix, givenInspection, givenRound, judges, noted, phaseOf, planOf, proofs, roundRecord, runSection, answered, type CrafterWork, workedAnswers } from "./chain-roles";
import { client, standing, standingWorld } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { type Cleanups, write } from "./chain-work-item";
import { REFUSED, psStandsIn } from "./ps-stand-in";
import { git, runs } from "./repositories";
import { standIn } from "./stand-ins";
import { CASE_MS, pause, until } from "./waits";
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

/**
 * An adapter whose first build stage runs a stand-in for the agent's CLI: a
 * shell that leads a process group of its own, with a second shell in it
 * that goes on without it, ignores the signals
 * `ignores` names, the hangup among them, from before its run stands, and
 * reports nothing, and whose run's stop ends nothing, as a daemon that
 * crashes ends no process. Each of the two ends by itself once the folder the session was
 * started in is gone. It names itself `names` where that is given. Every
 * other session is `inner`'s. `pid` names the stand-in once it started; the
 * case's cleanup kills its group.
 */
function cutBuild(inner: RoleAdapter, ignores: "HUP" | "HUP TERM", names?: string): { adapter: RoleAdapter; pid: () => number | undefined } {
  let child: ChildProcess | undefined;
  cleanups.push(() => {
    try {
      if (child?.pid !== undefined) process.kill(-child.pid, "SIGKILL");
    } catch {
      // The group ended.
    }
  });
  const start: RoleAdapter["start"] = async (given, listener) => {
    if (given.role?.stage !== "build" || child !== undefined) return inner.start(given, listener);
    child = spawn("/bin/sh", ["-c", `trap '' ${ignores}; echo set; exec >/dev/null; works() { while [ -d "$0" ]; do sleep 1; done; }; works & works`, given.cwd], { detached: true, stdio: ["ignore", "pipe", "ignore"] });
    const { pid, stdout } = child;
    // A signal sent before the shell set its trap would end it.
    await new Promise((resolve) => stdout?.once("data", resolve));
    stdout?.destroy();
    child.unref();
    // After the run is held, as an agent's first line arrives.
    if (names !== undefined) setTimeout(() => listener({ type: "session", id: names, model: null }), 0);
    return { ...(pid === undefined ? {} : { pid }), stop: () => Promise.resolve(), answer: () => undefined };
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

/** A daemon on the run folder of `stood`, which `handing` started, that runs `adapter` on the daemon's own clock, with its close and its start of chains, and a client of it that holds the first lists. */
async function restart(stood: Awaited<ReturnType<typeof handing>>, adapter: RoleAdapter, more: Parameters<typeof stood.start>[0] = {}) {
  const started = await stood.start({ roleAdapter: adapter, gh: [join(stood.made.base, "gh-handover", "gh")], now: Date.now, ...more });
  const c = await client(started, cleanups);
  await c.message("ready");
  return { ...c, chainStart: started.d["parts"].chainStart, close: () => started.d.close() };
}

describe("a chain the daemon's end cut starts again at the next daemon's start (#55, Scope item 8, scenario 7)", () => {
  /** The stored build stage once its process has started and the stage holds its id. */
  const buildWorks = (stood: Awaited<ReturnType<typeof handing>>, id: number) =>
    stood.c.until(() => {
      const stage = stood.c.workItem(id)?.chain?.stages.at(-1);
      return stage?.kind === "build" && stage.pid !== undefined ? stage : undefined;
    });

  it("ends the cut build stage's process that ignores the hangup, enters the stage stopped with the daemon with no usage, starts the build again from the records, and the chain goes on to its end", async () => {
    const cut = cutBuild(handed(), "HUP");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const working = await buildWorks(stood, id);
    expect([working.pid, working.boot]).toEqual([cut.pid(), macStart()]);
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
    // The next daemon's stages name a process that leads no group, and the mark of the Mac's start goes with its id.
    expect(chain.stages.filter((stage) => stage.pid !== undefined || stage.boot !== undefined)).toEqual([]);
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "inspector"]);
    const entries = entriesOf(stood.runDir, id, "build");
    expect(entries.map(({ startedAt, state, stopped, usage }) => ({ startedAt, state, stopped, usage }))).toEqual([
      { startedAt: working.startedAt, state: "failed", stopped: "daemon", usage: null },
      { startedAt: chain.stages[2]?.startedAt, state: "finished", stopped: null, usage: null },
    ]);
    expect(entries[0]?.endedAt).toBeGreaterThan(working.startedAt);
  });

  /** The stored build stage once it holds its process's id and its session. */
  const buildNamed = (stood: Awaited<ReturnType<typeof handing>>, id: number) =>
    stood.c.until(() => {
      const stage = stood.c.workItem(id)?.chain?.stages.at(-1);
      return stage?.kind === "build" && stage.pid !== undefined && stage.session !== undefined ? stage : undefined;
    });
  /** What a log says of the cut session: the agent's own total. */
  const TOTAL: Usage = { costUsd: 0.25, converted: true, models: [{ model: "owl-1", inputTokens: 10, outputTokens: 20, cacheReadTokens: 30, cacheWriteTokens: 40, costUsd: 0.25 }] };
  /** What a log says of the calls of a session with no total, as after a process that was killed. */
  const CALLS: Usage = { costUsd: null, converted: true, models: [{ model: "owl-1", inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4, costUsd: null }] };
  /** The adapter of a daemon that has just started: it knows the default login's folder half a second after it is asked for its agent, or from its start where `known`, and its logs say what `says` gives. `asked` keeps what each read of a log was asked, with whether the cut stage's process still ran. */
  function reads(says: () => LoggedUsage | null | Promise<LoggedUsage | null>, pid: () => number | undefined, known = false) {
    const asked: [string, string, boolean, boolean][] = [];
    const inner = handed();
    const login = "/a/login's/folder";
    let folder: string | null = known ? login : null;
    const adapter: RoleAdapter = {
      ...inner,
      defaultLoginFolder: () => folder,
      notice: async () => {
        // A wait that measures time on purpose: the look for the agent outlasts the end of the cut stage's process.
        await pause(500, "the adapter's look for its agent");
        folder = login;
        return null;
      },
      loggedUsage: (...given) => (asked.push([...given, groupRuns(pid() ?? 0)]), Promise.resolve(says())),
    };
    return { adapter, asked };
  }

  it("stores the build's session and its account while it works, and enters the cut stage with both and with what the session's log says once its process has ended, less what an earlier stage of the session used, read under the default login's folder that the daemon waits to know (S15 of #141)", async () => {
    const cut = cutBuild(handed(), "HUP", "cut-1");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const working = await buildNamed(stood, id);
    expect(working.session).toEqual({ id: "cut-1", account: { id: 0, name: "System default" } });
    await crash(stood);
    // An earlier stage of the work item went on in the same session, which used a part of its total.
    const [model] = TOTAL.models as [Usage["models"][number]];
    const part = (inputTokens: number, costUsd: number): Usage => ({ ...TOTAL, costUsd, models: [{ ...model, inputTokens, costUsd }] });
    const earlier: LedgerEntry = { workItemId: id, repo: stood.made.repo, branch: null, stage: { role: "framer", stage: "frame" }, chain: { kind: "frame", round: 0 }, startedAt: working.startedAt - 1, endedAt: working.startedAt - 1, state: "finished", stopped: null, session: "cut-1", usage: part(4, 0.1) };
    appendFileSync(join(stood.runDir, "ledger.jsonl"), `${JSON.stringify(earlier)}\n`);
    const { adapter, asked } = reads(() => ({ of: "conversation", usage: TOTAL }), cut.pid);
    const c = await restart(stood, adapter, { cutWaitMs: 60_000 });
    const chain = await c.chain(id, "rested");
    expect(asked).toEqual([["/a/login's/folder", "cut-1", true, false]]);
    expect(entriesOf(stood.runDir, id, "build")[0]).toMatchObject({ startedAt: working.startedAt, state: "failed", stopped: "daemon", session: "cut-1", resumed: "cut-1", account: { id: 0, name: "System default" }, usage: { ...part(6, 0.15), models: [{ model: "owl-1", inputTokens: 6, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.15 }] } });
    expect(chain.stages.filter((stage) => stage.pid !== undefined || stage.session !== undefined)).toEqual([]);
  });

  /**
   * A build cut by a daemon that closes over a process that outlives its
   * signal, and the next daemon, started on the same run folder before that
   * process ended. Each daemon signals the group, the next one's `KILL` ends
   * it, and each then finds no entry of the stage and is held in its read of
   * the session's log until `goesOn` of it is called. `closed` settles with
   * the first daemon's close.
   */
  async function overlapped() {
    const holds = () => {
      let goesOn: () => void = () => undefined;
      const held = new Promise<void>((resolve) => (goesOn = resolve));
      return { goesOn: () => goesOn(), says: () => held.then((): LoggedUsage => ({ of: "conversation", usage: TOTAL })) };
    };
    const [ofClosing, ofNext] = [holds(), holds()];
    const closing = reads(ofClosing.says, () => cut.pid(), true);
    const cut = cutBuild(closing.adapter, "HUP TERM", "cut-1");
    // The run's stop signals the process and waits for its end, as an agent's adapter does.
    const start: RoleAdapter["start"] = async (given, listener) => {
      const run = await cut.adapter.start(given, listener);
      const { pid } = run;
      if (pid === undefined) return run;
      return {
        ...run,
        stop: async () => {
          process.kill(-pid, "SIGTERM");
          await until(() => (groupRuns(pid) ? undefined : true), "the end of the cut stage's process");
        },
      };
    };
    // The entry waits for the process and not for the bound, which the next daemon's start could outlast. The first daemon's close ends no read either: what is under way is the process's, so its end would take the next one's git too (`under-way.ts`).
    const stood = await handing({ ...cut.adapter, start }, { now: Date.now, endWaitMs: 60_000, readsWaitMs: CASE_MS });
    // Before the daemons' own cleanups, whose closes wait for a read that is held.
    cleanups.push(() => (ofClosing.goesOn(), ofNext.goesOn()));
    const id = await stood.hand("inspection");
    const working = await buildNamed(stood, id);
    const closed = stood.d.close();
    expect(groupRuns(working.pid ?? 0)).toBe(true);
    const starting = reads(ofNext.says, cut.pid, true);
    const c = await restart(stood, starting.adapter, { cutWaitMs: 300 });
    await until(() => (closing.asked.length === 1 && starting.asked.length === 1 ? true : undefined), "each daemon's read of the cut session's log");
    const ofTheCut = (): LedgerEntry[] => entriesOf(stood.runDir, id, "build").filter(({ startedAt }) => startedAt === working.startedAt);
    return { closed, rested: () => c.chain(id, "rested"), goesOn: { closing: ofClosing.goesOn, next: ofNext.goesOn }, ofTheCut };
  }

  it.each(["next", "closing"] as const)("enters a stage once where the next daemon starts while the one before it still closes, and the %s one writes first (S15 of #141)", async (first) => {
    const { closed, rested, goesOn, ofTheCut } = await overlapped();
    goesOn[first]();
    await (first === "next" ? rested() : closed);
    expect(ofTheCut()).toHaveLength(1);
    goesOn[first === "next" ? "closing" : "next"]();
    await closed;
    await rested();
    expect(ofTheCut()).toHaveLength(1);
    expect(ofTheCut()[0]).toMatchObject({ state: "failed", stopped: "daemon", session: "cut-1", usage: TOTAL });
  });

  it("reads no log for a stage whose account the daemon keeps no more, and enters it with its session, that account and no usage (S15 of #141)", async () => {
    const cut = cutBuild(handed(), "HUP", "cut-1");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    await buildNamed(stood, id);
    const account = { id: 77, name: "Removed since" };
    await crash(stood, (stored) => {
      const session = stored.repositories[0]?.workItems.find((item) => item.id === id)?.chain.stages.at(-1)?.session;
      if (session) session.account = account;
    });
    // The default login's folder is known, and a log of the conversation there is not the account's.
    const { adapter, asked } = reads(() => ({ of: "conversation", usage: TOTAL }), cut.pid, true);
    const c = await restart(stood, adapter);
    await c.chain(id, "rested");
    expect(asked).toEqual([]);
    expect(entriesOf(stood.runDir, id, "build")[0]).toMatchObject({ session: "cut-1", account, usage: null });
  });

  it("sends KILL to the cut stage's process group where it outlives TERM past the wait", async () => {
    const cut = cutBuild(handed(), "HUP TERM");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const working = await buildWorks(stood, id);
    await crash(stood);
    // The daemon reads the process's start whatever language the person's Mac prints a date in.
    vi.stubEnv("LC_ALL", "ko_KR.UTF-8");
    cleanups.push(() => void vi.unstubAllEnvs());
    const c = await restart(stood, handed(), { cutWaitMs: 300 });
    const chain = await c.chain(id, "rested");
    expect([groupRuns(working.pid ?? 0), kinds(chain)]).toEqual([false, ["frame", "build", "build", "gate", "inspection"]]);
  });

  it("signals nothing where ps names a start of the stored process before the stage's start, since the id is another program's now, enters the stage as ending at its start with what its session's log says, and starts the chain again (S15 of #141)", async () => {
    const cut = cutBuild(handed(), "HUP", "cut-1");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const working = await buildNamed(stood, id);
    // The stage started an hour after the process that holds its id now.
    const later = working.startedAt + 3_600_000;
    await crash(stood, (stored) => {
      const stage = stored.repositories[0]?.workItems.find((item) => item.id === id)?.chain.stages.at(-1);
      if (stage) stage.startedAt = later;
    });
    const { adapter, asked } = reads(() => ({ of: "calls", usage: CALLS }), cut.pid);
    const c = await restart(stood, adapter);
    const chain = await c.chain(id, "rested");
    expect([groupRuns(working.pid ?? 0), kinds(chain)]).toEqual([true, ["frame", "build", "build", "gate", "inspection"]]);
    expect(asked).toEqual([["/a/login's/folder", "cut-1", true, true]]);
    expect(entriesOf(stood.runDir, id, "build")[0]).toMatchObject({ startedAt: later, endedAt: later, state: "failed", stopped: "daemon", session: "cut-1", usage: CALLS });
  });

  it.each([
    ["macOS refuses to start `/bin/ps`", "`/bin/ps` did not read the process that leads it: spawn EPERM"],
    ["the process that led it has ended", "the process that led it has ended"],
  ])("starts nothing beside a cut stage's process group that still stands where %s, signals nothing, and says so in the work item and in its log; a start is refused while the group stands, and takes the chain to its end once it has ended (S2 of #402)", async (where, why) => {
    const cut = cutBuild(handed(), "HUP");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const pid = (await buildWorks(stood, id)).pid ?? 0;
    await crash(stood);
    if (where.startsWith("macOS")) psStandsIn(cleanups, () => REFUSED);
    else {
      process.kill(pid, "SIGKILL");
      await until(() => (runs(pid) ? undefined : true), "the end of the process that led the group");
    }
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => said.mockRestore());
    const { adapter, started } = noted(handed());
    const c = await restart(stood, adapter, { cutWaitMs: 300 });
    const stands = `When Owlery last looked, a program was still running in process group ${String(pid)}, in which the build of phase 1, which the daemon's end cut, ran, and Owlery starts nothing beside it in the worktree. \`pgrep -lg ${String(pid)}\` in a terminal lists what runs there. End what the stage left, and start the chain again. Once the Mac has restarted, nothing there is the stage's: end nothing, and start the chain again.`;
    const chain = await c.until(() => {
      const held = c.workItem(id)?.chain;
      return held?.says === `The chain did not start again after the daemon's end. ${stands}` ? held : undefined;
    });
    expect([chain.state, chain.stages.at(-1)?.pid, started.length, groupRuns(pid)]).toEqual(["stopped", pid, 0, true]);
    expect(said.mock.calls.flat().filter((line) => String(line).includes("process group"))).toEqual([`the process group ${String(pid)} of a stage of work item ${String(id)} that the daemon's end cut still stands, so nothing starts beside it: ${why}`]);
    // A press is judged once the daemon has read the branch.
    await c.until(() => (c.workItem(id)?.inspection === undefined ? undefined : true));
    const press = (requestId: number) => c.asked({ type: "startInspection", requestId, workItemId: id });
    expect(await press(1)).toEqual({ type: "error", requestId: 1, message: stands });
    // The start the watch makes for a merge of the base would meet the same refusal.
    expect([await c.chainStart.bringUpRefused(id), started.length, groupRuns(pid)]).toEqual(["person", 0, true]);
    process.kill(-pid, "SIGKILL");
    await until(() => (groupStands(pid) ? undefined : true), "the end of the cut stage's process group");
    expect(await c.chainStart.bringUpRefused(id)).toBeNull();
    expect(await press(2)).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    const rested = await c.chain(id, "rested");
    expect([kinds(rested), rested.atEnd, rested.stages.filter((stage) => stage.pid !== undefined)]).toEqual([["frame", "build", "build", "gate", "inspection"], true, []]);
    expect(entriesOf(stood.runDir, id, "build")).toHaveLength(2);
  });

  it("starts a chain held over a cut stage's process group on the person's word once the Mac has restarted, though another program's group stands under the stage's id by then, which it leaves alone; the sentence kept from before says to end nothing (S2 of #402)", async () => {
    const cut = cutBuild(handed(), "HUP");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const pid = (await buildWorks(stood, id)).pid ?? 0;
    // The chain as a daemon held it before the restart. The group that stands now plays another program's: the stage stored its id under an earlier start of the Mac.
    const says = `The chain did not start again after the daemon's end. ${cutStandsSays("The build of phase 1", pid)}`;
    await crash(stood, (stored) => {
      const chain = stored.repositories[0]?.workItems.find((item) => item.id === id)?.chain;
      const stage = chain?.stages.at(-1);
      if (chain && stage) Object.assign(chain, { state: "stopped", says }) && Object.assign(stage, { state: "failed", failure: DAEMON_ENDED, boot: "an earlier start" });
    });
    process.kill(pid, "SIGKILL");
    await until(() => (runs(pid) ? undefined : true), "the end of the process that led the group");
    const { adapter, started } = noted(handed());
    const c = await restart(stood, adapter, { cutWaitMs: 300 });
    await c.until(() => (c.workItem(id)?.inspection === undefined ? undefined : true));
    expect([c.workItem(id)?.chain?.state, c.workItem(id)?.chain?.says, started.length]).toEqual(["stopped", says, 0]);
    expect(says).toContain("Once the Mac has restarted, nothing there is the stage's: end nothing, and start the chain again.");
    expect(await c.chainStart.bringUpRefused(id)).toBeNull();
    expect(await c.asked({ type: "startInspection", requestId: 1, workItemId: id })).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    const rested = await c.chain(id, "rested");
    expect([kinds(rested), rested.atEnd, groupStands(pid)]).toEqual([["frame", "build", "build", "gate", "inspection"], true, true]);
  });

  it("starts the chain again by itself where nothing of the cut stage's process group stands, though macOS refuses to start `/bin/ps`, and its log says nothing of it (S2 of #402)", async () => {
    const cut = cutBuild(handed(), "HUP");
    const stood = await handing(cut.adapter, { now: Date.now });
    const id = await stood.hand("inspection");
    const pid = (await buildWorks(stood, id)).pid ?? 0;
    await crash(stood);
    process.kill(-pid, "SIGKILL");
    await until(() => (groupStands(pid) ? undefined : true), "the end of the cut stage's process group");
    psStandsIn(cleanups, () => REFUSED);
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => said.mockRestore());
    const c = await restart(stood, handed());
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), chain.atEnd]).toEqual([["frame", "build", "build", "gate", "inspection"], true]);
    expect(said.mock.calls.flat().filter((line) => String(line).includes("the process group"))).toEqual([]);
  });

  it("signals no process and writes no entry for a newest stage that ended before the daemon did, though it names a process id", async () => {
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

  it("leaves the cut chain of an archived work item as the load read it, and starts nothing in it", async () => {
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
    await pause(500, "a stage the daemon started on its own");
    expect([started.length, c.workItem(id)?.chain?.says]).toEqual([0, "The daemon ended while the build of phase 1 ran."]);
  });

  it("starts no chain stored stopped by a stage that failed", async () => {
    const { adapter, started } = noted(handed({ crafter: (cwd, prompt) => (directoryOf(prompt).endsWith("second-work") ? undefined : builds(cwd, prompt)) }));
    const stood = await handing(adapter, { now: Date.now });
    const [failing = 0] = await stood.handMany("inspection", "stop", [SECOND.number]);
    const stopped = await stood.c.chain(failing, "stopped");
    await stood.d.close();
    const count = started.length;
    const c = await restart(stood, adapter);
    // A wait that measures time on purpose: a stage the daemon started on its own would have started within it.
    await pause(500, "a stage the daemon started on its own");
    expect([started.length, c.workItem(failing)?.chain?.says]).toEqual([count, stopped.says]);
  });

  it("keeps the request of a hand-over cut while it framed, so its request's other work item waits for its frame, and frames it again", async () => {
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
      const chain = await chainEnds(c, id, "rested", (chain) => chain.atEnd === true);
      expect(kinds(chain)).toEqual(["frame", "frame", "build", "gate", "inspection"]);
    }
  });

  it("stops a cut chain whose start the next daemon refuses, with the reason after the daemon's end", async () => {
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

  it("starts a chain cut during a fix pass again though the pass left an edit no commit holds, gives the next fix pass that edit as its draft, and goes on to the end of the route", async () => {
    let hold: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (hold = resolve));
    cleanups.push(() => hold());
    const FIXED = "export const part = 1;\n// The greeting ends.\n";
    // The first daemon's fix pass edits the first phase's file and waits, uncommitted, while the daemon ends.
    const cutFix = async (cwd: string, prompt: string): Promise<string | undefined> => {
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
    const chain = await chainEnds(c, id, undefined, (now) => now.atEnd === true || now.says.startsWith("The chain did not start again after the daemon's end. "));
    expect([chain.state, kinds(chain), chain.stages[4]?.failure]).toEqual(["rested", ["frame", "build", "round", "judgment", "fix-pass", "fix-pass", "round", "gate", "inspection"], "the daemon ended while the stage ran"]);
    expect(started[0]?.role?.stage).toBe("fix-pass");
    expect(started[0]?.prompt).toContain("- `src/part-1.ts`");
    expect(git(worktree, "status", "--porcelain").trim()).toBe("");
  });

  it("asks no second judgment of convergence of a chain cut during the fold after it, since the record holds that judgment's yes, and asks the fold again", async () => {
    let hold: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (hold = resolve));
    cleanups.push(() => hold());
    // Rounds 1 and 2 each leave finding 1 open, and each later round confirms the fix of the round before it.
    const proofer = (given: Parameters<typeof proofs>[0]): string => roundRecord(given.heading, given.target, given.round <= 2 ? [1] : [], given.round === 1 ? [] : [`round-${String(given.round - 1)}#1`]).replaceAll("feature.txt", "src/part-1.ts");
    const crafter = (cwd: string, prompt: string): string | undefined => {
      if (phaseOf(prompt) !== 0) return builds(cwd, prompt);
      const { record, open } = givenFix(prompt);
      write(cwd, "src/part-1.ts", `export const part = 1;\n// The greeting ends, after ${record}.\n`);
      git(cwd, "commit", "--quiet", "-am", "fix: end the greeting");
      const commit = git(cwd, "rev-parse", "HEAD").trim();
      return open.map((finding) => closesBlock(finding, `fixed ${commit}`)).join("\n");
    };
    // The first daemon's fold after round 2 waits while the daemon ends.
    const answers = workedAnswers();
    const holdsFold = fakeAdapter({
      pieces: (prompt, role) => (role?.role === "framer" ? ["The frame is written."] : role?.role === "proofer" ? [proofer(givenRound(prompt))] : role?.role === "orchestrator" ? [judges(prompt)] : role?.role === "inspector" ? [runSection(givenInspection(prompt))] : [answered("The phase is built.", answers.said(prompt))]),
      work: async (cwd, prompt, role) => {
        if (role?.role === "orchestrator" && asksFold(prompt) && /\bround 2\b/u.test(prompt)) await held;
        if (role?.role === "framer") await frames(cwd, prompt, {});
        else if (role?.role === "crafter") answers.keep(prompt, crafter(cwd, prompt));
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
    const chain = await chainEnds(c, id, undefined, (now) => now.atEnd === true || now.says.startsWith("The chain did not start again after the daemon's end. "));
    expect([chain.state, kinds(chain).slice(5)]).toEqual(["rested", ["round", "judgment", "judgment", "judgment", "fix-pass", "round"]]);
    expect(started.filter(({ role }) => role?.role === "orchestrator").map(({ prompt }) => asksFold(prompt))).toEqual([true]);
    const worktree = c.workItem(id)?.worktree ?? "";
    const record = readDecisionRecord(git(worktree, "show", `HEAD:${git(worktree, "ls-files", "--", "agentory/threads/*/decisions.md").trim()}`));
    expect(record.decisions.filter(({ decided }) => decided.startsWith("The review rounds are converging after round 2")).length).toBe(1);
  });
});

describe("a chain whose start again its request refuses rests on the request, and starts once nothing holds it (#1987)", () => {
  const FRAMING = "The work item waits for its request's other work items to be framed: Second work.";
  const ANSWERS = "The work item waits for its request's answers: Second work.";
  const isSecond = (prompt: string): boolean => directoryOf(prompt).endsWith("second-work");

  /**
   * Two work items of one request at the next daemon's start: the first,
   * framed with no question, holds its batch and its chain is stored in the
   * state given, `parked` as an earlier build left one or `running` as a
   * daemon's end cuts one, with an open question outside its batch where
   * `asks`; the second, whose frame that end cut, frames again until
   * `framed` is called, and its frame asks a question of the batch. `built`
   * counts the first's build sessions.
   */
  async function halfFramed(state: "parked" | "running", asks: boolean) {
    let cutFrame = (): void => {};
    const never = new Promise<void>((resolve) => (cutFrame = resolve));
    const stood = await handing(handed({ frame: (prompt) => (isSecond(prompt) ? { held: never } : {}) }), { now: Date.now });
    const [first = 0, second = 0] = await stood.handMany("inspection", "stop", [ISSUE.number, SECOND.number]);
    await stood.c.until(() => (stood.c.workItem(first)?.chain?.waits === "request" && stood.c.workItem(second)?.chain?.stages.at(-1)?.state === "working" ? true : undefined));
    const worktree = stood.c.workItem(first)?.worktree ?? "";
    if (asks) {
      const record = git(worktree, "ls-files", "--", "agentory/threads/*cleared-work/decisions.md").trim();
      write(worktree, record, withQuestion(readFileSync(join(worktree, record), "utf8"), { asks: "May the greeting end with a stop?", grounds: "The frame does not say.", by: "crafter" }));
      // The subject of Owlery's own commit of a stage's questions, since a build refuses a commit of another that changes the record.
      git(worktree, "commit", "--quiet", "-am", STAGE_QUESTIONS_SUBJECT);
    }
    await crash(stood, (stored) => {
      const one = stored.repositories.flatMap((each) => each.workItems).find((item) => item.id === first);
      if (one) one.chain = { state, says: state === "parked" ? PARKED_SAYS : "Owlery reads the records.", stages: one.chain.stages, since: one.chain.since };
    });
    cutFrame();
    let framed = (): void => {};
    const held = new Promise<void>((resolve) => (framed = resolve));
    cleanups.push(() => framed());
    const { adapter, started } = noted(handed({ frame: (prompt) => (isSecond(prompt) ? { held, asks: "Does the greeting end with a full stop?" } : {}) }));
    const c = await restart(stood, adapter);
    const built = (): number => started.filter(({ role, prompt }) => role?.role === "crafter" && !isSecond(prompt)).length;
    return { stood, adapter, c, first, second, framed, built };
  }

  type Client = Awaited<ReturnType<typeof restart>>;
  const says = (c: Client, id: number, sentence: string): Promise<Chain> =>
    c.until(() => {
      const chain = c.workItem(id)?.chain;
      return chain?.state === "rested" && chain.says === sentence ? chain : undefined;
    });
  const atEnd = (c: Client, id: number): Promise<Chain> =>
    chainEnds(c, id, undefined, (chain) => chain.atEnd === true || chain.state === "stopped");
  const own = (id: number) => ({ type: "answerQuestions" as const, requestId: 1, workItemId: id, answers: [{ questionId: 1, answer: "It may." }] });
  const batch = (c: Client, first: number, second: number) => ({ type: "answerBatch" as const, requestId: 2, request: c.workItem(first)?.request ?? 0, answers: [{ workItemId: second, questionId: 1, answer: "Default" }] });
  const ENDED = ["frame", "build", "gate", "inspection"];

  it("rests a parked chain whose own question is answered while the request's batch asks, also across the daemon's end, and starts it at the batch's answer (S1, S8)", async () => {
    const { stood, adapter, c, first, second, framed, built } = await halfFramed("parked", true);
    framed();
    await c.chain(second, "parked");
    expect(await c.asked(own(first))).toMatchObject({ type: "done" });
    expect(await says(c, first, ANSWERS)).toMatchObject({ waits: "request", stages: [{ kind: "frame" }] });
    await c.close();
    const next = await restart(stood, adapter);
    expect([next.workItem(first)?.chain?.waits, built()]).toEqual(["request", 0]);
    expect(await next.asked(batch(next, first, second))).toMatchObject({ type: "done" });
    const chain = await atEnd(next, first);
    expect([chain.state, kinds(chain), built()], chain.says).toEqual(["rested", ENDED, 1]);
  });

  it("rests a chain the daemon's end cut while the request's other work item frames, says so and then that it waits for the answers, and starts it at the batch's answer (S2, S5)", async () => {
    const { c, first, second, framed, built } = await halfFramed("running", false);
    expect(await says(c, first, FRAMING)).toMatchObject({ waits: "request", stages: [{ kind: "frame" }] });
    framed();
    await c.chain(second, "parked");
    await says(c, first, ANSWERS);
    expect(built()).toBe(0);
    expect(await c.asked(batch(c, first, second))).toMatchObject({ type: "done" });
    const chain = await atEnd(c, first);
    expect([chain.state, kinds(chain), built()], chain.says).toEqual(["rested", ENDED, 1]);
  });

  it.each(["after the batch's", "at once with the batch's"] as const)("starts a chain that rests on the request while a question of its own stands open once, where its own answer comes %s, and parks it at the request's turn meanwhile (S4)", async (when) => {
    const { c, first, second, framed, built } = await halfFramed("running", true);
    framed();
    await c.chain(second, "parked");
    await says(c, first, ANSWERS);
    if (when === "after the batch's") {
      expect(await c.asked(batch(c, first, second))).toMatchObject({ type: "done" });
      const parked = await c.chain(first, "parked");
      expect([parked.says, parked.waits, built()]).toEqual([PARKED_SAYS, undefined, 0]);
      expect(await c.asked(own(first))).toMatchObject({ type: "done" });
    } else {
      const answers = [c.asked(batch(c, first, second)), c.asked(own(first))];
      expect(await Promise.all(answers)).toMatchObject([{ type: "done" }, { type: "done" }]);
    }
    const chain = await atEnd(c, first);
    expect([chain.state, kinds(chain), built()], chain.says).toEqual(["rested", ENDED, 1]);
  });
});
