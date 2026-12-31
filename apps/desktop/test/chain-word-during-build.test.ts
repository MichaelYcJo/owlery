// layer: daemon
// A word of the person's, a decision turned over, an answer or a step marked
// taken, given while a work item's chain starts, between its stages or during
// a build (#2026): the daemon's chain commits it alone before a build's
// session starts (`src/daemon/daemon-word.ts#WordSubject.commitWords`), the
// commit of the build's record carries one given later, and the chain goes
// on. Where a record holds another change beside the word, the commit leaves
// that record out and the build is refused over it (#2037). Each case gives its word through the client, at a git the daemon waits
// for or from inside the crafter's work, but for the word an earlier daemon
// left, which the case writes with no daemon running. Every session runs on
// the fake adapter, and no case starts an agent. Which change of a record is
// the person's word alone stands in `decision-record-text.test.ts` and
// `build-stages.test.ts`, and a word while a round comes next in
// `chain-start.test.ts`.
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { STAGE_QUESTIONS_SUBJECT } from "../src/daemon/chain/record-names";
import { paneWorksSays } from "../src/daemon/chain/says";
import { dayOf, judgedRoutingText, routeQuestion } from "../src/daemon/chain/routing";
import { withBatchQuestion, withDecision, withNoBatch, withQuestion, withReversal, withStep } from "../src/daemon/decision-record-text";
import { batchAtFrame } from "../src/daemon/stages-before-build";
import { type CrafterWork, askBlock, builds, clean, crafterRouting, framedForBuild, noted, phaseOf, phaseRecord, planOf, roles } from "./chain-roles";
import { client, heldGit, stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NOW, TODAY, TRAILER, commitsAfterMain, head, refuseOnce, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const builtWork = world(() => stageWorld("built"));

const DECISIONS = `${DIRECTORY}/decisions.md`;
const ROUTING = `${DIRECTORY}/routing.md`;
const QUESTIONS = `${DIRECTORY}/frame/questions.md`;
const FRAMED = "chore: record the frame of the work item";
/** The prompt of a session of the work item that is none of its chain's. */
const WORKS = "Work until the case ends you.";
const DRAFT = "These paths held a change no commit holds before this stage began.";
/** The read of the worktree's changes no commit holds, which a start and a build's record both make. */
const READS_LOOSE = '[ "$1" = --no-optional-locks ] && [ "$2" = status ]';
/** Whether the store holds a chain that runs, as a test of the shell. */
const RUNS = (runDir: string): string => `grep -q '"state": *"running"' '${join(runDir, "repositories.json")}'`;

/** One word of the person's: the record it is given on, the client's message, and the subject and the lines its commit holds. */
interface Word {
  record: string;
  act: Record<string, unknown>;
  subject: string;
  says: string;
}
const RECORD = withNoBatch("", "The framer left no question for the person.");
const REVERSAL: Word = {
  record: withDecision(RECORD, { kind: "default", decided: "Greet in English.", grounds: "The issue names no language." }),
  act: { type: "reverseDecision", decisionId: 1, message: "Greet in Korean." },
  subject: "chore: record the person's reversal of decision 1",
  says: "state: reversed\nreversal: Greet in Korean.\n",
};
const TAKEN: Word = {
  record: withStep(RECORD, { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" }),
  act: { type: "markStepTaken", stepId: 1 },
  subject: "chore: record that the person took step 1",
  says: "state: taken\n",
};
const ANSWER: Word = {
  record: withQuestion(RECORD, { asks: "Which base does the work start from?", grounds: "No document names it.", options: [{ label: "main", implies: "The default." }], default: "main" }),
  act: { type: "answerQuestions", answers: [{ questionId: 1, answer: "main" }] },
  subject: "chore: record the person's answers",
  says: "state: answered\nanswer: main\n",
};

/** A framer's question of the batch, as its row of the frame's `questions.md` and as the batch asks it. */
const ROWS = ["# Questions for the planner: cleared work", "", "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |", "|---|---|---|---|---|---|---|", "| Q1 | Base | Which base does the work start from? | a person | **main**: the default. **release**: later. | **main** | open |", ""].join("\n");
const rowAnswered = (name: string, now: number): string => ROWS.replace("| open |", `| answered ${dayOf(now)} by the person: **${name}** |`);

type Stood = Awaited<ReturnType<typeof standing>>;

/** The built world's work item framed for a crafter, with the plan of the phases given and the files given in the frame's own commit, and a daemon whose crafter does the work given in a build and in the session of `WORKS`, and nothing in a fix pass, which a reversal owes after round 1, and whose proofer finds nothing. */
async function framed(files: Record<string, string>, work: CrafterWork = builds, options: { phases?: number; request?: number; answer?: Parameters<typeof crafterRouting>[1] } = {}) {
  const { adapter, started } = noted(roles({ proofer: clean, crafter: (cwd, prompt) => (phaseOf(prompt) === 0 && !prompt.includes(WORKS) ? undefined : work(cwd, prompt)) }));
  const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, wordPassMs: 60_000, ...(options.request === undefined ? {} : { request: options.request }) });
  const a = stood.workItems[0]!;
  framedForBuild(a, planOf(Array.from({ length: options.phases ?? 1 }, () => "")), options.answer);
  for (const [file, text] of Object.entries(files)) write(a.worktree, file, text);
  git(a.worktree, "add", "--all");
  git(a.worktree, "commit", "--quiet", "--amend", "--no-edit");
  /** The prompts of the builds that started, in order. */
  const prompts = (): string[] => started.filter(({ role, prompt }) => role?.role === "crafter" && phaseOf(prompt) !== 0).map(({ prompt }) => prompt);
  return { ...stood, a, prompts };
}

/** Gives a word through the client, and waits until the daemon answered that it stands written. */
async function says(c: Stood["c"], id: number, { act }: Pick<Word, "act">, requestId = 40): Promise<void> {
  expect(await c.asked({ requestId, workItemId: id, ...act } as unknown as Parameters<typeof c.asked>[0])).toEqual({ type: "done", requestId });
}

/** Starts the chain with the start held where it reads the worktree's changes, runs `during` there, and lets the start go on. */
async function duringStart(stood: Stood, during: () => Promise<void>): Promise<void> {
  const held = heldGit(cleanups, stood.made.base, READS_LOOSE);
  const start = stood.c.startChain(stood.workItems[0]!.id);
  await until(() => held.waiting() || undefined, "the start, held at its read of the worktree's changes");
  expect(stood.d["chains"].size).toBe(0);
  await during();
  held.release();
  expect(await start).toBe("done");
}

/** Waits until round 1 has ended, so the chain has gone on past the build. */
const roundOne = (c: Stood["c"], id: number) => c.until(() => c.workItem(id)?.chain?.stages.find(({ kind, state }) => kind === "round" && state === "finished"));
/** The states of the chain's stages up to round 1. */
const upToRound = (c: Stood["c"], id: number): string[] => {
  const stages = (c.workItem(id)?.chain?.stages ?? []).map(({ kind, round, state }) => `${kind} ${String(round)} ${state}`);
  return stages.slice(0, stages.indexOf("round 1 finished") + 1);
};
const subjects = (worktree: string): string[] => commitsAfterMain(worktree).map(({ subject }) => subject);
const upTo = (list: readonly string[], last: string): string[] => list.slice(0, list.indexOf(last) + 1);
const commitOf = (worktree: string, subject: string) => commitsAfterMain(worktree).find((commit) => commit.subject === subject);
/** A file as the commit of that subject holds it. */
const at = (worktree: string, subject: string, path: string): string => git(worktree, "show", `${git(worktree, "log", "--format=%H", "--fixed-strings", `--grep=${subject}`, "-1").trim()}:${path}`);

describe("a word of the person's before a build's session (#2026)", () => {
  it("given while the chain starts, each of a reversal, an answer and a step taken, is committed alone under its own subject before the build's session, and the chain builds and goes on to the round (S13)", async () => {
    for (const word of [REVERSAL, ANSWER, TAKEN]) {
      const stood = await framed({ [DECISIONS]: word.record });
      const { a, c, prompts } = stood;
      await duringStart(stood, () => says(c, a.id, word));
      await roundOne(c, a.id);
      expect(upTo(subjects(a.worktree), "chore: record review round 1")).toEqual([FRAMED, word.subject, "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
      expect(commitOf(a.worktree, word.subject)).toEqual({ subject: word.subject, body: TRAILER, paths: [DECISIONS] });
      expect(at(a.worktree, word.subject, DECISIONS)).toContain(word.says);
      expect(upToRound(c, a.id)).toEqual(["build 1 finished", "round 1 finished"]);
      // The build's prompt names the head that holds the word, and nothing as a file no commit holds.
      expect(prompts()[0]).toContain(git(a.worktree, "log", "--format=%H", "--fixed-strings", `--grep=${word.subject}`, "-1").trim());
      expect(prompts()[0]).not.toContain(DRAFT);
    }
  });

  it("answered while the chain starts to the route's question and a framer's, is committed with the routing it changed and the row it answered, and the build's prompt names none of them as a file no commit holds (S15)", async () => {
    const whole = { route: "left", destination: "stop", answered: TODAY } as const;
    const stood = await framed({}, builds, { request: 1, answer: whole });
    const { a, c, prompts } = stood;
    const routing = judgedRoutingText(readFileSync(join(a.worktree, ROUTING), "utf8"), { route: "whole", grounds: "The change reaches two modules.", look: null }, null, TODAY);
    write(a.worktree, ROUTING, routing);
    write(a.worktree, QUESTIONS, ROWS);
    write(a.worktree, DECISIONS, withBatchQuestion(batchAtFrame("", ROWS, "") ?? "", routeQuestion(routing)!));
    git(a.worktree, "commit", "--quiet", "--amend", "--all", "--no-edit");
    await duringStart(stood, async () => {
      expect(await c.asked({ type: "answerBatch", requestId: 41, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: "release" }, { workItemId: a.id, questionId: 2, answer: "Inspection only" }] })).toEqual({ type: "done", requestId: 41 });
    });
    await until(() => subjects(a.worktree).includes("chore: record phase 1 of the build") || undefined, "the commit of the phase's record");
    const subject = "chore: record the person's answers and the work item's routing";
    expect(upTo(subjects(a.worktree), "chore: record phase 1 of the build")).toEqual([FRAMED, subject, "feat: build part 1", "chore: record phase 1 of the build"]);
    expect(commitOf(a.worktree, subject)?.paths).toEqual([DECISIONS, QUESTIONS, ROUTING]);
    expect(at(a.worktree, subject, QUESTIONS)).toBe(rowAnswered("release", NOW));
    expect(at(a.worktree, subject, ROUTING)).toContain("by the person, in the batch: Inspection only.");
    expect(prompts()[0]).not.toContain(DRAFT);
  });

  it("given between two builds is committed alone before the second one's session (S14)", async () => {
    const between: { held?: ReturnType<typeof heldGit> } = {};
    const base: { at?: string } = {};
    // Every read of the head's routing waits once phase 1's record is committed, and the chain's next turn makes one before it reads the step.
    const work: CrafterWork = (cwd, prompt) => {
      builds(cwd, prompt);
      if (phaseOf(prompt) === 1) between.held = heldGit(cleanups, base.at ?? "", `case "$*" in "show "*" HEAD:${ROUTING}") true ;; *) false ;; esac && git log -1 --format=%s | grep -q 'record phase 1 of the build'`);
    };
    const stood = await framed({ [DECISIONS]: REVERSAL.record }, work, { phases: 2 });
    const { a, c, prompts } = stood;
    base.at = stood.made.base;
    expect(await c.startChain(a.id)).toBe("done");
    await until(() => between.held?.waiting() || undefined, "the chain's turn after phase 1, held");
    expect(prompts()).toHaveLength(1);
    await says(c, a.id, REVERSAL);
    between.held?.release();
    await roundOne(c, a.id);
    expect(upTo(subjects(a.worktree), "chore: record review round 1")).toEqual([FRAMED, "feat: build part 1", "chore: record phase 1 of the build", REVERSAL.subject, "feat: build part 2", "chore: record phase 2 of the build", "chore: record review round 1"]);
    expect(prompts()[1]).not.toContain(DRAFT);
  });

  it("left by a daemon that ended before its commit is committed alone by the next one's chain before the build's session (S14)", async () => {
    const stood = await framed({ [DECISIONS]: REVERSAL.record });
    const { a, d, prompts } = stood;
    await d.close();
    write(a.worktree, DECISIONS, withReversal(REVERSAL.record, 1, "Greet in Korean."));
    const next = await client(await stood.start(), cleanups);
    await next.message("ready");
    expect(await next.startChain(a.id)).toBe("done");
    await roundOne(next, a.id);
    expect(upTo(subjects(a.worktree), "chore: record review round 1")).toEqual([FRAMED, REVERSAL.subject, "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
    expect(prompts()[0]).not.toContain(DRAFT);
  });

  it("given while the build's prompt is made is committed alone, and the prompt is made again at the head that holds it before a session starts (S13)", async () => {
    const stood = await framed({ [DECISIONS]: REVERSAL.record });
    const { a, c, prompts } = stood;
    // The chain runs once its state is stored, and the first read of the worktree's changes from then on is the build's prompt's.
    const held = heldGit(cleanups, stood.made.base, `${READS_LOOSE} && ${RUNS(stood.runDir)}`);
    expect(await c.startChain(a.id)).toBe("done");
    await until(() => held.waiting() || undefined, "the build's prompt, held at its read of the worktree's changes");
    await says(c, a.id, REVERSAL);
    held.release();
    await roundOne(c, a.id);
    expect(upTo(subjects(a.worktree), "chore: record review round 1")).toEqual([FRAMED, REVERSAL.subject, "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
    expect(prompts()).toHaveLength(1);
    expect(prompts()[0]).toContain(git(a.worktree, "log", "--format=%H", "--fixed-strings", `--grep=${REVERSAL.subject}`, "-1").trim());
  });
});

describe("a build after a word beside a change of a record Owlery did not write (#2037)", () => {
  /** Starts the chain over the change given of a record, with the word given while it starts, and reads why the chain stopped at the build. */
  const stopsOver = async (stood: Stood, path: string, during: () => Promise<void>): Promise<void> => {
    await duringStart(stood, during);
    expect(await stood.c.chain(stood.workItems[0]!.id, "stopped")).toMatchObject({ says: `The chain stopped: the worktree holds a change no commit holds to a record the build does not write, at ${path}.` });
  };

  it("is refused over the `routing.md` the word's commit left out, with the file and the head's text as they stood (S17)", async () => {
    const stood = await framed({ [DECISIONS]: REVERSAL.record });
    const { a, c, prompts } = stood;
    const routed = readFileSync(join(a.worktree, ROUTING), "utf8");
    write(a.worktree, ROUTING, `${routed}\nA pane's session wrote this.\n`);
    await stopsOver(stood, ROUTING, () => says(c, a.id, REVERSAL));
    expect(commitOf(a.worktree, REVERSAL.subject)?.paths).toEqual([DECISIONS]);
    expect([subjects(a.worktree), prompts()]).toEqual([[FRAMED, REVERSAL.subject], []]);
    expect([git(a.worktree, "show", `HEAD:${ROUTING}`), readFileSync(join(a.worktree, ROUTING), "utf8")]).toEqual([routed, `${routed}\nA pane's session wrote this.\n`]);
  });

  it("is refused over the frame's `questions.md` that holds the answered row beside the other change, which the answer's commit left out (S19)", async () => {
    const stood = await framed({}, builds, { request: 1 });
    const { a, c, prompts } = stood;
    write(a.worktree, QUESTIONS, ROWS);
    write(a.worktree, DECISIONS, batchAtFrame("", ROWS, "") ?? "");
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "--amend", "--no-edit");
    write(a.worktree, QUESTIONS, `${ROWS}\nA pane's session wrote this.\n`);
    await stopsOver(stood, QUESTIONS, async () => {
      expect(await c.asked({ type: "answerBatch", requestId: 41, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: "release" }] })).toEqual({ type: "done", requestId: 41 });
    });
    expect(commitOf(a.worktree, "chore: record the person's answers")?.paths).toEqual([DECISIONS]);
    expect([subjects(a.worktree), prompts()]).toEqual([[FRAMED, "chore: record the person's answers"], []]);
    expect([git(a.worktree, "show", `HEAD:${QUESTIONS}`), readFileSync(join(a.worktree, QUESTIONS), "utf8")]).toEqual([ROWS, `${rowAnswered("release", NOW)}\nA pane's session wrote this.\n`]);
  });
});

describe("a word of the person's while another session of the work item works before a build (#2026)", () => {
  it("is committed, and the build starts, only once that session, which began after the chain's turn had opened, has ended", async () => {
    let end = (): void => undefined;
    const ended = new Promise<void>((resolve) => (end = resolve));
    const stood = await framed({ [DECISIONS]: REVERSAL.record }, (cwd, prompt) => (prompt.includes(WORKS) ? ended : builds(cwd, prompt)));
    const { a, c, d, prompts } = stood;
    // The chain runs once its state is stored, and its turn has asked whether a session works before it reads the head's record for the words.
    const held = heldGit(cleanups, stood.made.base, `case "$*" in "show "*" HEAD:${DECISIONS}") true ;; *) false ;; esac && ${RUNS(stood.runDir)}`);
    await duringStart(stood, () => says(c, a.id, REVERSAL));
    await until(() => held.waiting() || undefined, "the read of the head's record, held");
    await c.until(() => (c.workItem(a.id)?.chain?.state === "running" ? true : undefined));
    await d.startRoleSession(a.id, WORKS, { role: "crafter", stage: "build" });
    held.release();
    await c.until(() => (prompts().length > 0 || c.workItem(a.id)?.chain?.says === paneWorksSays() ? true : undefined));
    expect([prompts(), subjects(a.worktree)]).toEqual([[], [FRAMED]]);
    end();
    await roundOne(c, a.id);
    expect(upTo(subjects(a.worktree), "chore: record review round 1")).toEqual([FRAMED, REVERSAL.subject, "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
  });
});

describe("a word of the person's that still reads as owed after the chain committed it before a build (#2026)", () => {
  it("holds the chain in no loop: where git cannot read the head's record, the word is committed once and the build runs", async () => {
    const stood = await framed({ [DECISIONS]: REVERSAL.record });
    const { a, c } = stood;
    // The read of what is owed is the one that asks git for the record of `HEAD` by that name.
    heldGit(cleanups, stood.made.base, `case "$*" in "show "*" HEAD:${DECISIONS}") true ;; *) false ;; esac && exit 128`);
    await duringStart(stood, () => says(c, a.id, REVERSAL));
    await roundOne(c, a.id);
    expect(upTo(subjects(a.worktree), "chore: record review round 1")).toEqual([FRAMED, REVERSAL.subject, "feat: build part 1", "chore: record phase 1 of the build", "chore: record review round 1"]);
  });
});

describe("a word of the person's whose commit a signing program refuses before a build (#2026)", () => {
  it("lets the build go on, stands marked as not committed with git's reason while the session works, and is carried by the commit of the build's record, a framer's answer with its row (S16)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const batch = batchAtFrame("", ROWS, "") ?? "";
    const answers = { act: { type: "answerBatch", request: 1, answers: [{ workItemId: 1, questionId: 1, answer: "release" }] }, subject: "chore: record the person's answers", says: "state: answered\nanswer: release\n" };
    for (const { files, word, carries, request } of [
      { files: { [DECISIONS]: REVERSAL.record }, word: REVERSAL, carries: [DECISIONS], request: undefined },
      { files: { [DECISIONS]: batch, [QUESTIONS]: ROWS }, word: answers, carries: [DECISIONS, QUESTIONS], request: 1 },
    ]) {
      const seen: { c?: Stood["c"]; owed?: unknown } = {};
      const work: CrafterWork = async (cwd, prompt) => {
        seen.owed = await seen.c?.until(() => (seen.c?.workItem(1)?.wordOwed?.waits === "retry" ? seen.c.workItem(1)?.wordOwed : undefined));
        return builds(cwd, prompt);
      };
      const stood = await framed(files, work, request === undefined ? {} : { request });
      const { a, c, d, prompts } = stood;
      seen.c = c;
      refuseOnce(a.worktree, word.subject);
      // A head the daemon had not read at the refused try is another one at the build's second ask, which then tries again at once.
      await until(() => (d["branches"].get(a.id)?.head === head(a.worktree) ? true : undefined), "the daemon's read of the branch's head");
      await duringStart(stood, () => says(c, a.id, word));
      await roundOne(c, a.id);
      expect(seen.owed).toEqual({ waits: "retry", why: expect.stringContaining("error: the signer refuses") as string });
      const recorded = "chore: record phase 1 of the build";
      expect(upTo(subjects(a.worktree), "chore: record review round 1")).toEqual([FRAMED, "feat: build part 1", recorded, "chore: record review round 1"]);
      expect(commitOf(a.worktree, recorded)?.paths).toEqual([...carries, `${DIRECTORY}/frame/plan.md`, phaseRecord(1)].sort());
      expect(at(a.worktree, recorded, DECISIONS)).toContain(word.says);
      if (request !== undefined) expect(at(a.worktree, recorded, QUESTIONS)).toBe(rowAnswered("release", NOW));
      // The word is the person's, and no draft of an earlier stage.
      expect(prompts()[0]).not.toContain(DRAFT);
      await c.until(() => ((c.workItem(1)?.wordOwed ?? null) === null ? true : undefined));
    }
  });
});

describe("a word of the person's during a build (#2026)", () => {
  /** A crafter that gives the word while its session works, or once its work is done and before its record is committed, held there. */
  const during = (word: Word, moment: "working" | "ended", seen: { stood?: Awaited<ReturnType<typeof framed>>; held?: ReturnType<typeof heldGit> }): CrafterWork => async (cwd, prompt) => {
    const said = builds(cwd, prompt);
    if (moment === "working") await says(seen.stood!.c, 1, word);
    else seen.held = heldGit(cleanups, seen.stood!.made.base, READS_LOOSE);
    return said;
  };

  it("is held by the commit of the phase's record, a reversal and a step taken, while the session works and once it has ended with its record not yet committed, and the chain goes on (S17)", async () => {
    for (const [word, moment] of [[REVERSAL, "working"], [TAKEN, "working"], [REVERSAL, "ended"], [TAKEN, "ended"]] as const) {
      const seen: Parameters<typeof during>[2] = {};
      const stood = await framed({ [DECISIONS]: word.record }, during(word, moment, seen));
      const { a, c } = stood;
      seen.stood = stood;
      expect(await c.startChain(a.id)).toBe("done");
      if (moment === "ended") {
        await until(() => seen.held?.waiting() || undefined, "the build's record, held at its read of the worktree's changes");
        await says(c, a.id, word);
        seen.held?.release();
      }
      await roundOne(c, a.id);
      const recorded = "chore: record phase 1 of the build";
      expect(upTo(subjects(a.worktree), "chore: record review round 1"), `${word.subject}, ${moment}`).toEqual([FRAMED, "feat: build part 1", recorded, "chore: record review round 1"]);
      expect(commitOf(a.worktree, recorded)?.paths).toEqual([DECISIONS, `${DIRECTORY}/frame/plan.md`, phaseRecord(1)]);
      expect(at(a.worktree, recorded, DECISIONS)).toContain(word.says);
      expect(upToRound(c, a.id)).toEqual(["build 1 finished", "round 1 finished"]);
    }
  });

  it("that asks a question and leaves no phase record, is held by the commit of the questions, and the order owes the ruling next; and so it is where the build failed on a file it left (S19)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const ASKS = askBlock({ asks: "Which store holds the drafts?", grounds: "The frame names none." });
    for (const leaves of [null, "notes.txt"]) {
      const seen: { c?: Stood["c"]; asked: boolean } = { asked: false };
      const work: CrafterWork = async (cwd, prompt) => {
        // The build that failed had committed its part and written its record, which stand for the build after the ruling.
        if (seen.asked) return leaves === null ? builds(cwd, prompt) : undefined;
        seen.asked = true;
        if (leaves !== null) {
          builds(cwd, prompt);
          write(cwd, leaves, "a note\n");
        }
        await says(seen.c!, 1, REVERSAL);
        return ASKS;
      };
      const { a, c } = await framed({ [DECISIONS]: REVERSAL.record }, work);
      seen.c = c;
      expect(await c.startChain(a.id)).toBe("done");
      if (leaves !== null) {
        await c.chain(a.id, "stopped");
        rmSync(join(a.worktree, leaves));
        expect(await c.startChain(a.id)).toBe("done");
      }
      await roundOne(c, a.id);
      expect(subjects(a.worktree).indexOf(STAGE_QUESTIONS_SUBJECT)).toBe(leaves === null ? 1 : 2);
      expect(commitOf(a.worktree, STAGE_QUESTIONS_SUBJECT)).toEqual({ subject: STAGE_QUESTIONS_SUBJECT, body: TRAILER, paths: [DECISIONS] });
      const held = at(a.worktree, STAGE_QUESTIONS_SUBJECT, DECISIONS);
      expect([held.includes(REVERSAL.says), held.includes("asks: Which store holds the drafts?")]).toEqual([true, true]);
      expect(upToRound(c, a.id)).toEqual([`build 1 ${leaves === null ? "finished" : "failed"}`, "ruling 0 finished", "build 1 finished", "round 1 finished"]);
    }
  });
});
