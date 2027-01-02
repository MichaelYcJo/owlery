// layer: daemon
// The questions a stage's answer asks (#1969): the commit that holds them,
// for each stage of the daemon's chain, and the ruling the order owes on one,
// where the record of decisions the branch's head holds has the question and
// no ruling on it: the chain's run at that step, an end of the daemon's
// process between the two commits, a daemon that ended or a commit git
// refused before the ruling was committed, a session that failed or was
// stopped, a cleared inspection over such a question, and a merge of the base
// after it. The cases of the first group have a stage ask, and those of the
// others commit the question themselves, as a head that holds one stands. A
// stage whose commit was cut is `chain-stage-cut.test.ts`'s, and one that failed
// on what it left `chain-failed-questions.test.ts`'s. Which questions lack a ruling is `stage-questions.test.ts`'s, the
// step's place in the order `chain.test.ts`'s and `chain-skeletons.test.ts`'s,
// and a pane at the step `chain-command-ruling.test.ts`'s. Every session runs
// on the fake adapter with the suite's stand-in for `gh`, and no case starts
// an agent.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { PullRequest } from "../src/shared/protocol-github";
import { type AskingStage, readDecisionRecord, withDecision, withStageQuestion, withoutBlock } from "../src/daemon/decision-record-text";
import { BASE } from "./bring-up-world";
import { repoView, viewAt } from "./chain-delegated";
import { mergePassSubject } from "../src/daemon/chain/record-names";
import { REVIEW_ALONE, type Roles, WHOLE_TO_BRANCH, asksInRoundOne, askBlock, builds, clean, closesBlock, commitFix, commitVerdict, framedForBuild, givenQuestions, judges, leavesBlock, noted, phaseOf, planOf, roles, rulingBlock } from "./chain-roles";
import { PULL_REQUEST_URL, client, stageWorld, standing } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { type Cleanups, NOW, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { killedAt } from "./cut-daemon-run";
import { CUTS, type Cut, cutStages, ended, ownStartEnded, under } from "./cut-stages";
import { TITLES, conflictingWork, directoryOf, handedCleared, mergesPrompt, resolves } from "./merge-pass-world";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` with its round 1 closed under the review alone, so its chain owes nothing but a ruling, built once for the file. */
const settledWork = world(() => stageWorld("settled", undefined, { route: REVIEW_ALONE }));
/** That work item under the whole chain up to the branch, whose broad gate is owed after the ruling. */
const gateOwed = world(() => stageWorld("settled", undefined, { route: WHOLE_TO_BRANCH }));
/** The work item `Cleared work`, cleared by its inspection, where its route ends, built once for the file. */
const clearedWork = world(() => stageWorld("cleared", undefined, { route: WHOLE_TO_BRANCH }));
/** The runs of a chain up to the commit of a stage that asks: under the review alone, and for the pass on a failed check under a route that owes the check. */
const { builtWork, upTo } = cutStages(cleanups, ["settled"], { built: REVIEW_ALONE, settled: WHOLE_TO_BRANCH });
/** The work item `Merged work`, cleared, whose merge the person gave to Owlery. */
const handedWork = world(handedCleared);

const SUBJECT = "chore: record the orchestrator's judgment after round 1";
const ROUND_1: AskingStage = { stage: "round", number: 1 };
const FIX_PASS_1: AskingStage = { stage: "fix-pass", number: 1 };
/** The questions of a case, by what each asks: two of round 1 with one of the fix pass between them. */
const STORE = "Which store holds the drafts?";
const FLAG = "Is the old flag still read?";
const TITLE = "Which title does the page take?";

/** Commits on the work item's branch the questions given into its record of decisions, each as its stage left it, with ids from 1. */
function asks(worktree: string, ...questions: [asks: string, at: AskingStage][]): string {
  const file = join(worktree, directoryOf(worktree), "decisions.md");
  const from = existsSync(file) ? readFileSync(file, "utf8") : "";
  writeFileSync(file, questions.reduce((text, [asked, at]) => withStageQuestion(text, { asks: asked, grounds: "The frame names none.", by: at.stage === "round" ? "proofer" : "crafter", at, options: [], default: null }), from));
  return commitAll(worktree, "chore: record a question of a stage");
}

/** The record of decisions a commit of the branch holds. */
const recordAt = (worktree: string, commit = "HEAD") => readDecisionRecord(git(worktree, "show", `${commit}:${directoryOf(worktree)}/decisions.md`));
/** The question each ruling at the head opens its grounds with, in the record's order. */
const ruled = (worktree: string): string[] => {
  const { decisions, steps } = recordAt(worktree);
  return [...decisions, ...steps].map(({ id, grounds }) => [id, /^On question \d+: /u.exec(grounds)?.[0] ?? grounds] as const).sort(([a], [b]) => a - b).map(([, opening]) => opening);
};
/** How many commits stand under the ruling's subject. */
const rulings = (worktree: string): number => commitsAfterMain(worktree).filter(({ subject }) => subject === SUBJECT).length;

/** The work item `Cleared work`, whose head holds the questions given, with a daemon whose sessions act as the roles given, on `settledWork` where `world` names no other: `held` is asked before each session of the orchestrator works, and one it answers true for never ends by itself. */
async function asked(questions: [asks: string, at: AskingStage][], given: { orchestrator?: Roles["orchestrator"]; held?: () => boolean; world?: typeof settledWork } = {}) {
  const adapter = () => noted(roles({ proofer: clean, ...(given.orchestrator === undefined ? {} : { orchestrator: given.orchestrator }) }, { work: (_cwd, _prompt, role) => (role?.role === "orchestrator" && given.held?.() ? new Promise<void>(() => {}) : undefined) }));
  const first = adapter();
  const stood = await standing(cleanups, ["Cleared work"], { world: given.world ?? settledWork, roleAdapter: first.adapter });
  const { id, worktree } = stood.workItems[0]!;
  asks(worktree, ...questions);
  const next = async () => {
    const { adapter: another, started } = adapter();
    const c = await client(await stood.start({ roleAdapter: another }), cleanups);
    await c.message("ready");
    return { c, prompts: () => promptsOf(started) };
  };
  return { ...stood, id, worktree, next, prompts: () => promptsOf(first.started) };
}
/** The prompts the orchestrator was given. */
const promptsOf = (started: ReturnType<typeof noted>["started"]): string[] => started.filter(({ role }) => role?.role === "orchestrator").map(({ prompt }) => prompt);
/** Which of a case's questions a prompt gives, in its order. */
const given = (prompt: string): string[] => [...prompt.matchAll(/^\d+\. (.+)$/gmu)].map(([, question = ""]) => question);
/** The stages a chain lists, each with its round and its state. */
const stagesOf = ({ stages }: Awaited<ReturnType<typeof ended>>) => stages.map(({ kind, round, state }) => [kind, round, state]);

/** Two questions as an answer asks them, the second with its options. */
const ASKS = `${askBlock({ asks: STORE, grounds: "The frame names none." })}\n${askBlock({ asks: FLAG, grounds: "A comment names it.", options: [["yes", "It stays."], ["no", ""]], default: "yes" })}`;
/** A crafter's work whose answer asks them after what it gave. */
const asking = (work: (cwd: string, prompt: string) => string | undefined | void) => (cwd: string, prompt: string): string => `${work(cwd, prompt) ?? ""}\n${ASKS}`;
/** The questions a record at a commit holds, each with its id, its role and its stage. */
const questionsAt = (worktree: string, commit = "HEAD") => recordAt(worktree, commit).stageQuestions.map(({ id, asks: words, by, at }) => [id, words, by, at.stage, at.number]);

/** Each stage whose record's commit holds its questions, with the stage as a question names it and what the chain lists: the asking stage, then its ruling. */
const ASKING: { cut: Cut; by: string; at: AskingStage; first: number }[] = [
  { cut: { ...CUTS.round, given: { proofer: (given) => `${given.round === 1 ? `${ASKS}\n` : ""}${clean(given)}` } }, by: "proofer", at: ROUND_1, first: 1 },
  { cut: { ...CUTS["fix-pass"], given: { crafter: asking((cwd) => closesBlock(1, `fixed ${commitFix(cwd)}`)) } }, by: "crafter", at: FIX_PASS_1, first: 1 },
  { cut: { ...CUTS.comments, given: { proofer: clean, crafter: asking((cwd) => closesBlock(1, `fixed ${commitFix(cwd)}`)) } }, by: "crafter", at: FIX_PASS_1, first: 1 },
  // The pass on a failed check leaves a step too, which takes the first id.
  { cut: { ...CUTS.failure, given: { ...CUTS.failure.given, crafter: asking(CUTS.failure.given.crafter as (cwd: string, prompt: string) => string) } }, by: "crafter", at: FIX_PASS_1, first: 2 },
  {
    cut: { is: "build", given: { proofer: clean, crafter: (cwd, prompt) => (phaseOf(prompt) === 1 ? asking(builds)(cwd, prompt) : builds(cwd, prompt)) }, subject: "chore: record phase 1 of the build", record: "", then: [], from: (item) => void framedForBuild(item, planOf(["", ""])) },
    by: "crafter",
    at: { stage: "build", number: 1 },
    first: 1,
  },
];

describe("the questions a stage's answer asks", () => {
  it.each(ASKING)("stand in the commit of its record, in the answer's order, and get their ruling next, for the stage $cut.is (Q1)", async ({ cut, by, at, first }) => {
    const { c, worktree, starts } = await upTo(cut);
    await starts();
    const chain = await chainEnds(c, 1, undefined, (now) => now.stages.some(({ kind }) => kind === "ruling"));
    const [commit = "", ...more] = under(worktree, cut.subject);
    expect([more, questionsAt(worktree, commit)]).toEqual([[], [[first, STORE, by, at.stage, at.number], [first + 1, FLAG, by, at.stage, at.number]]]);
    expect(recordAt(worktree, commit).stageQuestions[1]).toMatchObject({ grounds: "A comment names it.", options: [{ label: "yes", implies: "It stays." }, { label: "no", implies: "" }], default: "yes" });
    expect(recordAt(worktree, commit).decisions).toEqual([]);
    const ruling = chain.stages.findIndex(({ kind }) => kind === "ruling");
    expect(chain.stages.slice(ruling - 1, ruling + 1).map(({ kind, state }) => [kind, state])).toEqual([[at.stage, "finished"], ["ruling", "finished"]]);
    expect(chain.stages.filter(({ kind }) => kind === "ruling")).toHaveLength(1);
    expect([ruled(worktree).filter((opening) => opening.startsWith("On question")), questionsAt(worktree).length, status(worktree)]).toEqual([[`On question ${String(first)}: `, `On question ${String(first + 1)}: `], 2, []]);
  });

  it("stand in the commit of its record, and get their ruling before the round, for the pass on a merge of the base (Q1)", async () => {
    const w = await conflictingWork(cleanups, handedWork, (cwd, prompt) => (mergesPrompt(prompt) ? `${resolves(cwd)}\n${ASKS}` : undefined));
    const c = await w.start();
    const chain = await c.until(() => {
      const now = c.workItem(w.a.id)?.chain;
      return now?.stages.some(({ kind, state }) => kind === "round" && state === "finished") ? now : undefined;
    });
    const [commit = "", ...more] = under(w.a.worktree, mergePassSubject(1));
    expect([more, questionsAt(w.a.worktree, commit)]).toEqual([[], [[1, STORE, "crafter", "fix-pass", 1], [2, FLAG, "crafter", "fix-pass", 1]]]);
    expect(stagesOf(chain).slice(0, 3)).toEqual([["fix-pass", 1, "finished"], ["ruling", 1, "finished"], ["round", 2, "finished"]]);
    expect(ruled(w.a.worktree)).toEqual(["On question 1: ", "On question 2: "]);
  });

  it("are committed alone, with the step the answer left, where a build left no phase record; the phase is then built again, and a question it asks again as it asked it gets no second block and no second ruling, while the same words on other grounds are another question (Q2, Q9)", async () => {
    let built = 0;
    // The second build asks the first question again as it was, the second on other grounds, and a new one.
    const again = `${askBlock({ asks: STORE, grounds: "The frame names none." })}\n${askBlock({ asks: FLAG, grounds: "Its page is gone." })}\n${askBlock({ asks: TITLE, grounds: "The frame names none." })}`;
    const crafter = (cwd: string, prompt: string): string => ((built += 1) === 1 ? `${leavesBlock("Publish the page.", "`make`", "It leaves the machine.")}\n${ASKS}` : `${builds(cwd, prompt) ?? ""}\n${again}`);
    const { adapter, started } = noted(roles({ proofer: clean, crafter }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const { id, worktree } = workItems[0]!;
    framedForBuild(workItems[0]!, planOf([""]));
    expect(await c.startChain(id)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, stagesOf(chain).slice(0, 5)], chain.says).toEqual(["rested", [["build", 1, "finished"], ["ruling", 0, "finished"], ["build", 1, "finished"], ["ruling", 0, "finished"], ["round", 1, "finished"]]]);
    const alone = commitsAfterMain(worktree).filter(({ subject }) => subject === "chore: record the questions a stage asked");
    expect(alone.map(({ paths }) => paths)).toEqual([[`${directoryOf(worktree)}/decisions.md`]]);
    const [commit = ""] = under(worktree, "chore: record the questions a stage asked");
    expect([questionsAt(worktree, commit).map(([, words]) => words), recordAt(worktree, commit).steps.length]).toEqual([[STORE, FLAG], 1]);
    expect(questionsAt(worktree).map(([, words]) => words)).toEqual([STORE, FLAG, FLAG, TITLE]);
    expect(started.filter(({ role }) => role?.role === "orchestrator").map(({ prompt }) => given(prompt))).toEqual([[STORE, FLAG], [FLAG, TITLE]]);
    expect(status(worktree)).toEqual([]);
  });

  it("reach the next build of the phase with their rulings, and stop the chain with a sentence that names them where that build leaves no phase record and asks them alone again, whose question on other grounds is ruled on first at the next start (Q21)", async () => {
    const said = [ASKS, askBlock({ asks: STORE, grounds: "The frame names none." }), askBlock({ asks: STORE, grounds: "The ruling names no path." }), `${askBlock({ asks: STORE, grounds: "The frame names none." })}\n${askBlock({ asks: TITLE, grounds: "None." })}`];
    let built = 0;
    const orchestrator = (prompt: string): string => (given(prompt).includes(FLAG) ? `${rulingBlock(1, "chosen", "The kept file.", "It is there.")}\n${rulingBlock(2, "step", null, "The flag is a service's.", { does: "Read the flag's page.", how: "Open it." })}` : judges(prompt));
    const { adapter, started } = noted(roles({ proofer: clean, orchestrator, crafter: (cwd, prompt) => said[(built += 1) - 1] ?? builds(cwd, prompt) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const { id, worktree } = workItems[0]!;
    framedForBuild(workItems[0]!, planOf([""]));
    const says = `The build of phase 1 failed: it left no phase record and asked again what has its ruling already: "${STORE}". The rulings stand in ${directoryOf(worktree)}/decisions.md. Before you start the chain again, press "Reverse" on a decision that does not fit, take a step left for you and press "Mark taken", or commit what the build lacks to the branch.`;
    const stopped = async (stages: number) => {
      expect(await c.startChain(id)).toBe("done");
      const chain = await chainEnds(c, id, undefined, (now) => now.stages.length >= stages);
      return [chain.says, stagesOf(chain).slice(-3).map(([kind, , state]) => `${String(kind)} ${String(state)}`)];
    };
    expect(await stopped(3)).toEqual([says, ["build finished", "ruling finished", "build failed"]]);
    const prompts = (): string[] => started.filter(({ role }) => role?.role === "crafter").map(({ prompt }) => prompt);
    expect(prompts()[0]).not.toContain("asked these questions");
    expect(prompts()[1]).toContain(`\n- "${STORE}" Ruled in decision 3, "The kept file."\n- "${FLAG}" Ruled in step 4, left for the person, "Read the flag's page."\n`);
    expect(questionsAt(worktree)).toHaveLength(2);
    // On other grounds the repeat is another question, which the stop leaves in the record with no ruling.
    expect((await stopped(4))[0]).toBe(says);
    expect([questionsAt(worktree).length, ruled(worktree).length, status(worktree)]).toEqual([3, 2, []]);
    // A question in other words beside a repeated one is no repeat, so the chain goes on to its end.
    expect(await c.startChain(id)).toBe("done");
    const chain = await ended(c);
    expect(stagesOf(chain).slice(4, 9).map(([kind, , state]) => `${String(kind)} ${String(state)}`), chain.says).toEqual(["ruling finished", "build finished", "ruling finished", "build finished", "round finished"]);
    expect(questionsAt(worktree).map(([, words]) => words)).toEqual([STORE, FLAG, STORE, TITLE]);
  });

  it("stop the chain with the same sentence at the next start, which makes the commit and starts no session, where git refused the commit of a build that only asked again what was ruled on (Q21)", async () => {
    let built = 0;
    const crafter = (cwd: string): string => {
      if ((built += 1) === 2) refuseOnce(cwd, "chore: record the questions a stage asked");
      return askBlock({ asks: STORE, grounds: `Read ${String(built)} times.` });
    };
    const { adapter, started } = noted(roles({ proofer: clean, orchestrator: judges, crafter }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const { id, worktree } = workItems[0]!;
    framedForBuild(workItems[0]!, planOf([""]));
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "stopped")).says).toContain("error: the signer refuses");
    expect([started.length, questionsAt(worktree).length]).toEqual([3, 1]);
    expect(await c.startChain(id)).toBe("done");
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now && now.state !== "running" && questionsAt(worktree).length > 1 ? now : undefined;
    });
    expect(chain.says).toContain(`it left no phase record and asked again what has its ruling already: "${STORE}".`);
    expect([chain.state, started.length, stagesOf(chain).at(-1), questionsAt(worktree).length, status(worktree)]).toEqual(["stopped", 3, ["build", 1, "failed"], 2, []]);
  });

  it("get their ruling at the chain's next run where the stage failed after its commit stood, as a second pass that left a finding open, and no second pass of it runs before (Q10)", async () => {
    let passes = 0;
    const crafter = (): string => ((passes += 1) === 1 ? askBlock({ asks: STORE, grounds: "None." }) : askBlock({ asks: FLAG, grounds: "None." }));
    const { c, worktree, starts } = await upTo({ ...CUTS["fix-pass"], given: { crafter } });
    await starts();
    const stopped = await c.chain(1, "stopped");
    expect(stopped.says).toBe("The fix pass of round 1 failed: it left finding 1 open, as the fix pass before it on this record did.");
    expect([passes, questionsAt(worktree).map(([, words]) => words), ruled(worktree)]).toEqual([2, [STORE, FLAG], ["On question 1: "]]);
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    const from = stopped.stages.length;
    expect(stagesOf(chain)[from]).toEqual(["ruling", 1, "finished"]);
    // The first question's ruling holds the id 2.
    expect(ruled(worktree).slice(0, 2)).toEqual(["On question 1: ", "On question 3: "]);
  });

  it("are ruled on by the next daemon, with no second session of the stage that asked, where the first one's process was ended with SIGKILL once that stage's commit stood and before the ruling (Q4)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork });
    await stood.d.close();
    const { worktree } = stood.workItems[0]!;
    const { subject } = CUTS.round;
    await killedAt(cleanups, stood, { worktree, subject, roles: "asks", stands: true });
    expect([under(worktree, subject).length, questionsAt(worktree), ruled(worktree), status(worktree)]).toEqual([1, [[1, "Does the greeting end with a full stop?", "proofer", "round", 1]], [], []]);

    // The chain is stored as running, so the next daemon starts it again itself.
    const { adapter, started } = noted(roles(asksInRoundOne()));
    const c = await client(await stood.start({ roleAdapter: adapter }), cleanups);
    const chain = await c.chain(1, "rested");
    expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator"]);
    expect(stagesOf(chain).slice(0, 2)).toEqual([["round", 1, "finished"], ["ruling", 1, "finished"]]);
    expect([under(worktree, subject).length, questionsAt(worktree).length, ruled(worktree), rulings(worktree)]).toEqual([1, 1, ["On question 1: "], 1]);
  });

  it("get their ruling, and the next build its draft, where a build that asked left no phase record and a file no commit holds: at a start once a usage limit's hold came before the ruling, by the next daemon where the last one ended there, and past the hold (Q4, Q7)", async () => {
    let built = 0;
    const crafter = (cwd: string, prompt: string): string => {
      if ((built += 1) === 1) return write(cwd, "src/draft.ts", "export const draft = 1;\n"), ASKS;
      git(cwd, "add", "--", "src/draft.ts");
      git(cwd, "commit", "--quiet", "-m", "feat: keep the draft");
      return builds(cwd, prompt) ?? "";
    };
    const near = { status: "ok" as const, used: 0.95, resetsAt: NOW + 2 * 3_600_000, window: "five_hour" };
    const adapter = () => noted(roles({ proofer: clean, crafter }, { limits: (_prompt, role) => (role?.role === "crafter" ? [near] : []) }));
    const first = adapter();
    const { c: before, d, runDir, start, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: first.adapter });
    const { id, worktree } = workItems[0]!;
    framedForBuild(workItems[0]!, planOf([""]));
    expect(await before.startChain(id)).toBe("done");
    expect([(await before.chain(id, "rested")).waits, status(worktree)]).toEqual(["usage", ["?? src/draft.ts"]]);
    expect(await before.startChain(id)).toBe("done");
    await before.until(() => (before.workItem(id)?.chain?.state === "rested" ? true : undefined));
    await d.close();
    // The daemon ended once the build was listed finished, before it read the hold.
    const file = join(runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { chain: { stages: unknown[]; since: number } }[] }[] };
    const item = store.repositories[0]!.workItems[0]!;
    item.chain = { state: "running", says: "", stages: item.chain.stages, since: item.chain.since } as typeof item.chain;
    writeFileSync(file, JSON.stringify(store));
    const { adapter: another, started } = adapter();
    const c = await client(await start({ roleAdapter: another }), cleanups);
    const held = await ownStartEnded(c, id);
    expect([held.state, held.waits, stagesOf(held)], held.says).toEqual(["rested", "usage", [["build", 1, "finished"]]]);
    expect(await c.asked({ type: "startPastHold", requestId: 1, workItemId: id })).toEqual({ type: "done", requestId: 1 });
    const chain = await c.until(() => (c.workItem(id)?.chain?.stages.some(({ kind, state }) => kind === "round" && state === "finished") ? (c.workItem(id)?.chain ?? undefined) : undefined));
    expect(stagesOf(chain).slice(0, 4)).toEqual([["build", 1, "finished"], ["ruling", 0, "finished"], ["build", 1, "finished"], ["round", 1, "finished"]]);
    expect([started.map(({ role }) => role?.role).slice(0, 2), started[1]?.prompt.includes("\n- `src/draft.ts`\n")]).toEqual([["orchestrator", "crafter"], true]);
    expect(ruled(worktree).filter((opening) => opening.startsWith("On question"))).toEqual(["On question 1: ", "On question 2: "]);
  });

  it("lapse a cleared inspection at the commit of the pass that asked and at the ruling's, and the step owed after the ruling is the one owed had the pass asked nothing; the chain is not parked on them and the window is sent no question (Q15, Q16)", async () => {
    const next: (string | undefined)[][] = [];
    for (const asksToo of [true, false]) {
      let rules = (): void => undefined;
      const ruling = new Promise<void>((resolve) => (rules = resolve));
      let fixed = "";
      const crafterSays = (): string => `${closesBlock(1, `fixed ${fixed}`)}\n${asksToo ? ASKS : ""}`;
      const adapter = roles({ proofer: clean, crafterSays }, { work: (cwd, _prompt, role) => (role?.role === "orchestrator" ? ruling : role?.role === "crafter" ? void (fixed = commitFix(cwd)) : undefined) });
      const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: adapter });
      const { id, worktree } = workItems[0]!;
      await c.until(() => (c.workItem(id)?.inspection?.state === "cleared" ? true : undefined));
      const end = { side: "new", line: 1 } as const;
      expect(await c.asked({ type: "addLineComment", requestId: 1, workItemId: id, source: { kind: "branch" }, path: "feature.txt", start: end, end, text: "End the greeting." })).toMatchObject({ type: "lineComments" });
      expect(await c.asked({ type: "sendLineComments", requestId: 2, workItemId: id })).toMatchObject({ type: "lineCommentsSent" });
      expect(await c.startChain(id)).toBe("done");
      if (asksToo) {
        await c.until(() => (c.workItem(id)?.chain?.stages.at(-1)?.kind === "ruling" && c.workItem(id)?.inspection?.state === "lapsed" ? true : undefined));
        // The lists show no question only once the daemon has read the record that holds the two (#2281).
        expect(await c.asked({ type: "readLists", requestId: 3 })).toEqual({ type: "done", requestId: 3 });
        const held = c.workItem(id);
        expect([held?.chain?.state, held?.questions, questionsAt(worktree).length, ruled(worktree)]).toEqual(["running", [], 2, []]);
        rules();
      }
      const chain = await ended(c);
      next.push(chain.stages.map(({ kind, round }) => `${kind} ${String(round)}`).filter((stage) => !stage.startsWith("ruling")));
      expect(chain.stages.filter(({ kind }) => kind === "ruling")).toHaveLength(asksToo ? 1 : 0);
      if (asksToo) expect(ruled(worktree)).toEqual(["On question 1: ", "On question 2: "]);
    }
    expect(next[0]?.slice(0, 2)).toEqual(["fix-pass 1", "round 2"]);
    expect(next[0]).toEqual(next[1]);
  });
});

describe("the ruling a head owes on a stage's question", () => {
  it("is asked for on the questions of the stage that asked the first of them, then on the next stage's, and on none that has its ruling, each listed and committed as a ruling after the round, before the gate the chain then owes, with the question's id at the opening of each decision's and step's grounds (Q3)", async () => {
    const { c, id, worktree, prompts } = await asked([[STORE, ROUND_1], [TITLE, FIX_PASS_1], [FLAG, ROUND_1], ["Is the word settled?", ROUND_1]], {
      world: gateOwed,
      orchestrator: (prompt) => (givenQuestions(prompt) === 2 ? `${rulingBlock(1, "chosen", "The draft store.", "It is the easiest to undo.")}\n${rulingBlock(2, "step", null, "The flag is a service's.", { does: "Read the flag's page.", how: "Open the service's console." })}` : judges(prompt)),
    });
    const file = join(worktree, directoryOf(worktree), "decisions.md");
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "answered", decided: "It is.", grounds: "On question 4: the frame says so.", by: "orchestrator" }));
    commitAll(worktree, "chore: record a ruling");
    expect(await c.startChain(id)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, stagesOf(chain).slice(0, 4)]).toEqual(["rested", [["ruling", 1, "finished"], ["ruling", 1, "finished"], ["gate", 1, "finished"], ["inspection", 1, "finished"]]]);
    expect(prompts().map(given)).toEqual([[STORE, FLAG], [TITLE]]);
    expect(prompts().map((prompt) => /^- Who asks: .+$/mu.exec(prompt)?.[0])).toEqual(["- Who asks: the proofer, in review round 1", "- Who asks: the crafter, in the fix pass of round 1"]);
    const { decisions, steps, refusals } = recordAt(worktree);
    expect(refusals).toEqual([]);
    expect(decisions.map(({ grounds, by }) => [grounds, by]).slice(1)).toEqual([["On question 1: It is the easiest to undo.", "orchestrator"], ["On question 2: Read in `frame/design.md`.", "orchestrator"]]);
    expect(steps.map(({ does, grounds, state }) => [does, grounds, state])).toEqual([["Read the flag's page.", "On question 3: The flag is a service's.", "left"]]);
    expect([rulings(worktree), status(worktree)]).toEqual([2, []]);
  });

  it("is asked for again by the next daemon where the daemon ended during the orchestrator's session, which the chain lists as cut, and each question then has one ruling (Q5)", async () => {
    let held = true;
    const { c, d, id, worktree, next, prompts } = await asked([[STORE, ROUND_1], [FLAG, ROUND_1]], { held: () => held });
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (prompts().length === 1 && c.workItem(id)?.chain?.stages[0]?.state === "working" ? true : undefined));
    await d.close();
    held = false;
    // The chain is stored as running, so the next daemon starts it again itself.
    const then = await next();
    const chain = await then.c.chain(id, "rested");
    expect(chain.stages.slice(0, 2).map(({ kind, state, failure }) => [kind, state, failure])).toEqual([["ruling", "failed", "the daemon ended while the stage ran"], ["ruling", "finished", null]]);
    expect(then.prompts().map(given)).toEqual([[STORE, FLAG]]);
    expect([ruled(worktree), rulings(worktree)]).toEqual([["On question 1: ", "On question 2: "], 1]);
  });

  it("is committed as it stands, with no session, by the next run of the same daemon or of another where git refused its commit after it was written (Q6)", async () => {
    for (const another of [false, true]) {
      const on = await asked([[STORE, ROUND_1], [FLAG, ROUND_1]]);
      refuseOnce(on.worktree, SUBJECT);
      expect(await on.c.startChain(on.id)).toBe("done");
      expect((await on.c.chain(on.id, "stopped")).says, String(another)).toContain("error: the signer refuses");
      expect([rulings(on.worktree), on.prompts().length], String(another)).toEqual([0, 1]);
      const written = readFileSync(join(on.worktree, directoryOf(on.worktree), "decisions.md"), "utf8");
      if (another) await on.d.close();
      const { c, prompts } = another ? await on.next() : on;
      expect(await c.startChain(on.id)).toBe("done");
      expect((await ended(c)).state, String(another)).toBe("rested");
      expect(prompts().length, String(another)).toBe(another ? 0 : 1);
      expect(git(on.worktree, "show", `HEAD:${directoryOf(on.worktree)}/decisions.md`), String(another)).toBe(written);
      expect([ruled(on.worktree), rulings(on.worktree), status(on.worktree)], String(another)).toEqual([["On question 1: ", "On question 2: "], 1, []]);
    }
  });

  it("is asked for only on the question the worktree's record holds no ruling on, once the rulings that stand there are committed (Q6)", async () => {
    const { c, d, id, worktree, next } = await asked([[STORE, ROUND_1], [FLAG, ROUND_1]]);
    refuseOnce(worktree, SUBJECT);
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "stopped");
    await d.close();
    // The daemon ended between the write of the first ruling and of the second, whose blocks are 3 and 4.
    const file = join(worktree, directoryOf(worktree), "decisions.md");
    writeFileSync(file, withoutBlock(readFileSync(file, "utf8"), "decision", 4));
    const then = await next();
    expect(await then.c.startChain(id)).toBe("done");
    expect((await ended(then.c)).state).toBe("rested");
    expect(then.prompts().map(given)).toEqual([[FLAG]]);
    expect([ruled(worktree), rulings(worktree), status(worktree)]).toEqual([["On question 1: ", "On question 2: "], 2, []]);
  });

  it("stops the chain where its answer does not rule on each question once, or where the person stops its session, records nothing, starts no other session while the chain is stopped, and is asked for again by the next run (Q7)", async () => {
    for (const [stop, why] of [["answer", /^The .+ failed: /u], ["person", /the session was stopped at a request before it finished\.$/u]] as const) {
      let again = false;
      const { c, id, worktree, prompts } = await asked([[STORE, ROUND_1], [FLAG, ROUND_1]], {
        held: () => stop === "person" && !again,
        orchestrator: (prompt) => (again ? judges(prompt) : rulingBlock(1, "answered", "The draft store.", "Read in the frame.")),
      });
      const at = head(worktree);
      expect(await c.startChain(id)).toBe("done");
      if (stop === "person") {
        const { headless } = await c.message("headless", (m) => m.headless.workItemId === id);
        c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
      }
      const stopped = await c.chain(id, "stopped");
      expect(stopped.says, stop).toMatch(why);
      expect([stagesOf(stopped), prompts().length, head(worktree), status(worktree)], stop).toEqual([[["ruling", 1, "failed"]], 1, at, []]);
      again = true;
      expect(await c.startChain(id)).toBe("done");
      const chain = await ended(c);
      expect([chain.state, stagesOf(chain)[1]], stop).toEqual(["rested", ["ruling", 1, "finished"]]);
      expect([prompts().slice(1).map(given), ruled(worktree), rulings(worktree)], stop).toEqual([[[STORE, FLAG]], ["On question 1: ", "On question 2: "], 1]);
    }
  });

  it("is the first stage after a merge of the base git made and after one resolved by hand, on the questions asked before the merge (Q18)", async () => {
    for (const conflicts of [false, true]) {
      const { c, id, worktree, made, prompts } = await asked([[STORE, ROUND_1], [FLAG, ROUND_1]]);
      writeFileSync(join(made.repo, conflicts ? "feature.txt" : "base.txt"), "Another greeting\n");
      commitAll(made.repo, "feat: greet on the base");
      if (conflicts) {
        expect(() => git(worktree, "merge", "--quiet", "--no-edit", "main")).toThrow();
        writeFileSync(join(worktree, "feature.txt"), "A greeting\nAnother greeting\n");
        git(worktree, "add", "--", "feature.txt");
        git(worktree, "commit", "--quiet", "--no-edit");
      } else git(worktree, "merge", "--quiet", "--no-edit", "main");
      expect(git(worktree, "rev-list", "--parents", "-1", "HEAD").trim().split(" ")).toHaveLength(3);
      expect(await c.startChain(id)).toBe("done");
      const chain = await ended(c);
      expect([chain.state, stagesOf(chain)[0]], String(conflicts)).toEqual(["rested", ["ruling", 1, "finished"]]);
      expect([prompts().map(given)[0], ruled(worktree)], String(conflicts)).toEqual([[STORE, FLAG], ["On question 1: ", "On question 2: "]]);
    }
  });
});

describe("a cleared inspection over a stage's question with no ruling", () => {
  it("holds back the merge the person delegated until the chain's next run ruled and the ruling's commit was inspected, and the merge then goes out at that head (Q17)", async () => {
    const stood = await standing(cleanups, TITLES, { world: handedWork, roleAdapter: roles({ proofer: clean }) });
    await stood.d.close();
    const { id, worktree } = stood.workItems[0]!;
    // The verdict that clears the question's commit is one a pane's inspection leaves, since the daemon's chain rules before it inspects.
    asks(worktree, [STORE, ROUND_1]);
    const against = / against (\S+)$/mu.exec(git(worktree, "show", `HEAD:${directoryOf(worktree)}/inspection.md`))?.[1];
    commitVerdict(worktree, { workItem: basename(directoryOf(worktree)), against });
    const at = head(worktree);
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
    store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, pullRequest }));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("MERGE"));
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
    const calls = (kind: string): string[][] => stood.gh.calls().filter(([group, call]) => group === "pr" && call === kind);
    const c = await client(await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 100 }), cleanups);
    await c.message("ready");
    await c.until(() => (calls("view").length >= 3 && c.workItem(id)?.inspection?.state === "lapsed" ? true : undefined));
    expect(c.workItem(id)?.inspection?.why).toMatch(/^The orchestrator's ruling on a stage's question is owed after the cleared commit /u);
    expect(calls("merge")).toEqual([]);
    expect(await c.startChain(id)).toBe("done");
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.stages.some(({ kind, state }) => kind === "pull-request" && state === "finished") ? now : undefined;
    });
    expect(stagesOf(chain).slice(0, 2)).toEqual([["ruling", 1, "finished"], ["inspection", 1, "finished"]]);
    expect(calls("merge")).toEqual([]);
    const cleared = head(worktree);
    const ruling = git(worktree, "log", "-1", "--format=%H", `--grep=${SUBJECT}`).trim();
    expect(ruling).not.toBe("");
    expect(git(worktree, "show", `HEAD:${directoryOf(worktree)}/inspection.md`)).toContain(`${ruling} against `);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (calls("merge").length === 1 ? true : undefined));
    expect(calls("merge")).toEqual([["pr", "merge", PULL_REQUEST_URL, "--merge", "--match-head-commit", cleared]]);
  });
});
