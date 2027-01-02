// layer: process
// The build stage's functions of `src/daemon/build-stages.ts`, called with
// no daemon on a repository: what a build left that Owlery refuses or
// commits (`recordBuild`), the prompt of a phase's build and of a fix pass
// (`buildStage`, `fixPassStage`), and the heavy runs those prompts name
// (`runsSince`, #472); what a round and a fix pass left that Owlery
// refuses or commits (`recordRound`, `recordFixPass`); and the closing memo
// a build's and a fix pass's record commit reads (#1626). Each case calls the
// function on a repository of its own or a copy of a world. The daemon's own
// build stage stands in `chain-build.test.ts`, and its rounds and fix passes
// in `chain-judgments.test.ts`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ChainBase } from "../src/daemon/chain/standing";
import { ChainStop } from "../src/daemon/chain/says";
import type { Standing } from "../src/daemon/chain/step";
import { changedFactsLine } from "../src/daemon/chain/changed-facts";
import { ROUTE_CHANGE_SUBJECT } from "../src/daemon/chain/record-names";
import { changedInView, routingText } from "../src/daemon/chain/routing";
import { standingOf } from "../src/daemon/chain/standing";
import { stepOwed } from "../src/daemon/chain/step";
import { settlementDecided } from "../src/daemon/chain/own-lines";
import { settlementGrounds, withSettlementCloses } from "../src/daemon/chain/settlement";
import { framerAnswersWritten } from "../src/daemon/frame-answers";
import { batchAtFrame } from "../src/daemon/stages-before-build";
import { type NewStageQuestion, readDecisionRecord, withAnswer, withAnsweredQuestion, withDecision, withNoBatch, withReversal, withStageQuestion, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { stageRulingGrounds } from "../src/daemon/chain/stage-rulings";
import { MEMO, OLD_FORM_MEMO, OLD_FORM_SAYS, OLD_FORM_STOPS, READING_MEMO, askBlock, closeBlock, closeFinding, closedRecord, closesBlock, commitFix, crafterRouting, framedFiles, framedForBuild, linedRecord, memoOf, memoSaid, phaseRecord, planOf, reversalBlock, roundRecord } from "./chain-roles";
import { BRANCH, commandWorld } from "./chain-command-run";
import { stageWorld } from "./chain-run";
import { A, type Cleanups, DIRECTORY, HEADING, NAME, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { branchOf, git, temporaryRepository } from "./repositories";
import { buildStage, fixPassCommitted, fixPassStage, recordBuild, recordFixPass, recordRound, runsSince } from "../src/daemon/build-stages";
import { ROWS_HOLD_UNTIL } from "../src/daemon/memo-hold";
import { MEMO_HOLDS } from "../src/daemon/stage-commit";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { shellQuote } from "../src/daemon/hooks";
import { world } from "./worlds";
import { standIn } from "./stand-ins";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file, with no daemon. */
const builtWork = world(() => stageWorld("built"));

const HEAD = "c".repeat(40);
/** A row of a closing memo closed in free text. */
const FREE_CLOSE = { answerer: "the orchestrator", closure: "seen on screen" };

const NOTHING: Standing = { rounds: [], openQuestion: false, unruledQuestions: [], reversals: [], head: HEAD, base: "main", baseHead: null, partHead: null, changed: [], resolved: [], recordsOnly: [], count: null, directory: DIRECTORY, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], testRunner: null, testRunnerUnread: null, inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: null, implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], shoulds: [], weighings: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [], failures: [], failuresAfter: [] };

/** The base a chain reads a branch against, as a commit, the way the daemon reads a work item's base commit. */
const baseAt = (commit: string): ChainBase => ({ named: commit, commit, reads: commit, branch: null });

describe("the build stage (#54)", () => {
  /**
   * A copy of the built world's work item as a framed handover leaves it for
   * a crafter, with a plan of one phase and the route given, and the phase's
   * first stage, which committed the phase's code and left no phase record:
   * the stage's place, the standing a stage read at the frame's commit, the
   * step of the phase, the base commit and the code's commit.
   */
  const codedBeforeItsRecord = async (answer?: Parameters<typeof crafterRouting>[1]) => {
    const { workItems } = await builtWork.copy(cleanups);
    const a = workItems[0]!;
    const framed = framedForBuild(a, planOf([""]), answer);
    const place = { worktree: a.worktree, branch: branchOf(a), directory: join(a.worktree, DIRECTORY) };
    const given: Standing = { ...NOTHING, head: framed, base: a.baseCommit, implementation: "crafter", phases: [{ phase: 1, open: true, commit: null }] };
    const step = { is: "build" as const, phase: 1, of: 1, last: true };
    write(a.worktree, "src/part-1.ts", "export const part = 1;\n");
    git(a.worktree, "add", "--", "src/part-1.ts");
    git(a.worktree, "commit", "--quiet", "-m", "feat: build part 1");
    const part = head(a.worktree);
    // The first stage committed the code and wrote no record: Owlery refuses it and commits nothing.
    await expect(recordBuild(place, given, step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(`the build left no ${phaseRecord(1)}`));
    expect(head(a.worktree)).toBe(part);
    return { a, place, given, step, base: a.baseCommit, part };
  };
  const FOUND = `# Phase 1: ${NAME}\n\n## What this phase found\n\nThe earlier stage's commit holds the part.\n`;

  it("closes a phase whose code an earlier stage of it committed: a stage that committed the code and failed for want of its record is followed by one that writes the record alone, whose prompt names the earlier commit, and the Status cell names that commit (scenario 8, round 1 finding 2)", async () => {
    const { a, place, given, step, base, part } = await codedBeforeItsRecord();
    // The next stage of the phase reads the standing at the head the first stage left.
    const next: Standing = { ...given, head: part };
    expect((await buildStage(place, next, step, baseAt(base))).shown).toContain(`\n- \`${part.slice(0, 8)}\` feat: build part 1\n`);
    write(a.worktree, phaseRecord(1), FOUND);
    await recordBuild(place, next, step, { answer: "The phase's record is written.", builtBy: "s-2" });
    expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1", "chore: record phase 1 of the build"]);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/frame/plan.md`)).toBe(planOf([`\`${part.slice(0, 8)}\``]));
    expect(status(a.worktree)).toEqual([]);
  });

  it("gives the next build of a phase each question an earlier build of it asked that has its ruling, with what the person said where they reversed it and that they took the step where they did, or their own answer to it (#2023), and none that has no ruling or that another phase asked, commits a build's questions in the worktree's turn, and stops at a build that repeats its phase's alone (Q21 of #1969)", async () => {
    const { a, place, given, step, base } = await codedBeforeItsRecord();
    const ask = (asks: string, number: number): NewStageQuestion => ({ asks, grounds: "The frame names none.", by: "crafter", at: { stage: "build", number }, options: [], default: null });
    const rules = (text: string, id: number, decided: string): string => withDecision(text, { kind: "chosen", decided, grounds: stageRulingGrounds(id, "It is the easiest to undo."), by: "orchestrator" });
    const leaves = (text: string, id: number, does: string): string => withStep(text, { does, how: "Open it.", grounds: stageRulingGrounds(id, "The page is a service's."), by: "orchestrator" });
    const answers = (text: string): string => withAnsweredQuestion(withStageQuestion(text, ask("Which tone?", 1)), { asks: "Which tone?", grounds: stageRulingGrounds(12, "The person answered it at a settle.") }, "A warm one.");
    const asked = [ask("Which greeting?", 1), ask("Which end?", 1), ask("Which file?", 2), ask("Which page?", 1), ask("Which flag?", 1), ask("Which key?", 1)].reduce(withStageQuestion, "");
    write(a.worktree, `${DIRECTORY}/decisions.md`, answers(withStepTaken(leaves(leaves(withReversal(rules(rules(rules(asked, 1, "Hello."), 2, "A full stop."), 3, "The kept one."), 8, "End it with a mark."), 5, "Read the flag's page."), 6, "Read the key's page."), 11)));
    const next: Standing = { ...given, head: commitAll(a.worktree, "chore: record the orchestrator's judgment during the build of phase 1") };
    const { shown } = await buildStage(place, next, step, baseAt(base));
    expect(shown.split("\n").filter((line) => line.includes(" Ruled in "))).toEqual(['- "Which greeting?" Ruled in decision 7, "Hello."', '- "Which end?" Ruled in decision 8, "A full stop.", which the person reversed: "End it with a mark."', '- "Which flag?" Ruled in step 10, left for the person, "Read the flag\'s page."', '- "Which key?" Ruled in step 11, which the person has taken, "Read the key\'s page."', '- "Which tone?" Ruled in question 13, which the person answered: "A warm one."']);
    // The words another phase asked are no repeat, and the phase's own are.
    const asks = (words: string) => recordBuild({ ...place, left: (text) => text }, next, step, { answer: askBlock({ asks: words, grounds: "None." }), builtBy: "s-2" });
    expect((await asks("Which file?")).asks).toHaveLength(1);
    // The commit is made in the worktree's turn: before the turn comes, nothing of it stands.
    const before = head(a.worktree);
    const turns: string[] = [];
    await recordBuild({ ...place, left: (text) => withStageQuestion(text, ask("Which mark?", 1)) }, next, step, { answer: askBlock({ asks: "Which mark?", grounds: "None." }), builtBy: "s-2" }, (act) => {
      turns.push(head(a.worktree));
      return act();
    });
    expect([turns, head(a.worktree) === before]).toEqual([[before], false]);
    await expect(asks("Which end?")).rejects.toThrow(new ChainStop(`it left no phase record and asked again what has its ruling already: "Which end?". The rulings stand in ${DIRECTORY}/decisions.md. Before you start the chain again, press "Reverse" on a decision that does not fit, take a step left for you and press "Mark taken", or commit what the build lacks to the branch`));
  });

  it("takes the worktree's folder out of a record the session committed itself, in the commit of the questions a build asked (#2163, S26)", async () => {
    const { a, place, given, step } = await codedBeforeItsRecord();
    const evidence = `${DIRECTORY}/evidence/run.txt`;
    write(a.worktree, evidence, `ran in ${a.worktree}/src\n`);
    const next: Standing = { ...given, head: commitAll(a.worktree, "docs: keep the run") };
    const asks: NewStageQuestion = { asks: "Which mark?", grounds: "None.", by: "crafter", at: { stage: "build", number: 1 }, options: [], default: null };
    await recordBuild({ ...place, left: (text) => withStageQuestion(text, asks) }, next, step, { answer: askBlock({ asks: "Which mark?", grounds: "None." }), builtBy: "s-2" });
    expect([git(a.worktree, "show", `HEAD:${evidence}`), status(a.worktree)]).toEqual(["ran in src\n", []]);
  });

  it("takes the person's words in `decisions.md` that no commit holds, and the row of a framer's answer beside them, as no draft and no change a build is refused over, and commits them with the phase's record, whichever of the three words; and refuses the build, before its session and after it, where the record or the frame's questions changed in anything beside the words (S17 and S18 of #2026)", async () => {
    const { a, place, given, step, base } = await codedBeforeItsRecord();
    const [decisions, questions] = [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/questions.md`];
    const rows = ["# Questions for the planner: cleared work", "", "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |", "|---|---|---|---|---|---|---|", "| Q1 | Base | Which base does the work start from? | a person | **main**: the default. **release**: later. | **main** | open |", ""].join("\n");
    const record = withStep(withDecision(batchAtFrame("", rows, "") ?? "", { kind: "default", decided: "Greet in English.", grounds: "The issue names no language." }), { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" });
    write(a.worktree, decisions, record);
    write(a.worktree, questions, rows);
    const next: Standing = { ...given, head: commitAll(a.worktree, "chore: record the person's word") };
    const [answer, reversed, taken] = [withAnswer(record, 1, "release"), withReversal(record, 2, "Greet in Korean."), withStepTaken(record, 3)];
    const row = framerAnswersWritten(rows, record, answer, "2026-12-01").text;
    const refused = (path: string): ChainStop => new ChainStop(`the worktree holds a change no commit holds to a record the build does not write, at ${path}`);
    const prompt = () => buildStage(place, next, step, baseAt(base));
    const recorded = () => recordBuild(place, next, step, { answer: "The phase is built.", builtBy: "s-2" });
    write(a.worktree, phaseRecord(1), FOUND);
    // A change beside the word, a session's decision, is refused whichever word stands with it, and so is a change of the questions the answer does not make.
    for (const [text, said, path] of [
      [withDecision(reversed, { kind: "default", decided: "The session's own.", grounds: "It chose." }), rows, decisions],
      [answer, row.replace("**main**: the default.", "**main**: another."), questions],
      [reversed, row, questions],
    ] as const) {
      write(a.worktree, decisions, text);
      write(a.worktree, questions, said);
      await expect(prompt()).rejects.toThrow(refused(path));
      await expect(recorded()).rejects.toThrow(refused(path));
      expect(head(a.worktree)).toBe(next.head);
    }
    // Each word alone goes into the phase's commit, and the stage's prompt names the phase record alone as a path no commit holds.
    for (const [text, said, paths] of [[reversed, rows, [decisions]], [taken, rows, [decisions]], [answer, row, [decisions, questions]]] as const) {
      write(a.worktree, phaseRecord(1), FOUND);
      write(a.worktree, decisions, text);
      write(a.worktree, questions, said);
      const { shown } = await prompt();
      expect(shown).toContain(`- \`${phaseRecord(1)}\``);
      expect(paths.filter((path) => shown.includes(`\n- \`${path}\`\n`))).toEqual([]);
      await recorded();
      expect(git(a.worktree, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter(Boolean)).toEqual(["chore: record phase 1 of the build", ...[...paths, `${DIRECTORY}/frame/plan.md`, phaseRecord(1)].sort()]);
      expect([git(a.worktree, "show", `HEAD:${decisions}`), git(a.worktree, "show", `HEAD:${questions}`), status(a.worktree)]).toEqual([text, said, []]);
      git(a.worktree, "reset", "--quiet", "--hard", next.head);
    }
  });

  it("reads the commit of the person's change of the route in the work item's view, made between two stages of one phase, as Owlery's: the next stage is let through, its prompt names the earlier stage's commit among the phase's and not that one, and the phase's record follows that commit (row 14 of #393's User scenarios)", async () => {
    const { a, place, given, step, base, part } = await codedBeforeItsRecord({ route: "whole", destination: "stop", answered: TODAY });
    // The person changes the route to "Review only" in the work item's view, and Owlery commits `routing.md` alone under the change's subject (`daemon-route.ts#RouteSubject.commitRouteChange`).
    const routing = `${DIRECTORY}/routing.md`;
    write(a.worktree, routing, changedInView(readFileSync(join(a.worktree, routing), "utf8"), { route: "review", destination: "stop" }, "The diff is one file of copy.", TODAY));
    git(a.worktree, "add", "--", routing);
    git(a.worktree, "commit", "--quiet", "-m", ROUTE_CHANGE_SUBJECT);
    const routed = head(a.worktree);
    const next: Standing = { ...given, head: routed };
    const prompt = (await buildStage(place, next, step, baseAt(base))).shown;
    expect(prompt).toContain(`\n- \`${part.slice(0, 8)}\` feat: build part 1\n`);
    expect(prompt).not.toContain(ROUTE_CHANGE_SUBJECT);
    write(a.worktree, phaseRecord(1), FOUND);
    await recordBuild(place, next, step, { answer: "The phase's record is written.", builtBy: "s-2" });
    expect(commitsAfterMain(a.worktree).map(({ subject }) => subject)).toEqual(["chore: record the frame of the work item", "feat: build part 1", ROUTE_CHANGE_SUBJECT, "chore: record phase 1 of the build"]);
    // The Status cell names the head the phase's record follows, the change's commit, so the next phase starts after it.
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/frame/plan.md`)).toBe(planOf([`\`${routed.slice(0, 8)}\``]));
  });

  it("commits nothing where Owlery refuses what a build left, each with the sentence that names which: no id, no commit of the phase, a head that left the prompt's, a change outside the directory, no phase record or one with no heading, a commit of the stage's own session or a change no commit holds that touches a record the build does not write, `issue.md` among them, whether the stage asks or not; and starts and commits a phase over such a commit of an earlier stage (S15 of #2037), and one whose answer asks and whose record stands, and gives its questions, and gives them with only the records checked where it left no record (scenario 7)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const worktree = made.repo;
    // The base the phase's line is read from: the commit before the frame's.
    const base = head(worktree);
    write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main"));
    for (const [file, text] of Object.entries(framedFiles(planOf(["", ""])))) write(worktree, `${DIRECTORY}/${file}`, text);
    write(worktree, `${DIRECTORY}/issue.md`, "# Issue #54: a role session builds what the design says\n");
    const at = commitAll(worktree, "chore: record the frame of the work item");
    const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
    const given: Standing = { ...NOTHING, head: at, base, implementation: "crafter", phases: [{ phase: 1, open: true, commit: null }, { phase: 2, open: true, commit: null }] };
    const step = { is: "build" as const, phase: 1, of: 2, last: false };
    const FOUND = `# Phase 1: ${NAME}\n\n## What this phase found\n\nNothing.\n`;
    /** What Owlery says of the build, whose own session's commits changed the records at the paths `changed`, as the daemon's chain reads them (`session-commits.ts`). */
    const refusal = async (answer = "The phase is built.", builtBy: string | null = "s-1", changed: readonly string[] = []): Promise<string> => {
      try {
        const { asks } = await recordBuild({ ...place, back: () => changed.map((path) => ({ path, entry: null, left: null })) }, given, step, { answer, builtBy });
        return asks.length === 0 ? "committed" : `committed, asking ${String(asks.length)}`;
      } catch (error) {
        return `${error instanceof ChainStop ? "ChainStop" : "Error"}: ${error instanceof Error ? error.message : String(error)}`;
      }
    };
    /** A commit of the stage's own, of one file of code alone. */
    const code = (file = "src/part.ts"): string => {
      write(worktree, file, "export {};\n");
      git(worktree, "add", "--", file);
      git(worktree, "commit", "--quiet", "-m", "feat: build the part");
      return head(worktree);
    };
    const asked = `I cannot build past one question.\n\n${askBlock({ asks: "Which greeting?", grounds: "The frame names none." })}`;
    // The stage's prompt is refused before any session where a change no commit holds touches a record the build does not write, as the record's commit would be.
    write(worktree, `${DIRECTORY}/routing.md`, "# Rewritten\n");
    await expect(buildStage(place, given, step, baseAt(base))).rejects.toThrow(new ChainStop(`the worktree holds a change no commit holds to a record the build does not write, at ${DIRECTORY}/routing.md`));
    git(worktree, "checkout", "--quiet", "--", ".");
    // A records root that names no listing has the prompt say so (S5 of #472, S14 of #314).
    const first = (await buildStage(place, given, step, baseAt(base))).shown;
    expect(first).toContain(`- The phase starts after: \`${base}\`\n`);
    expect(first).toContain("\nNo command lists the test files that read given paths: `Tests reading paths` of `agentory/config.json` names none.\n");
    // A Status cell that names a commit the branch's line does not follow with that phase's record commit stops the build before any session, since the phase after it has no start to be read from.
    const closedByHand: Standing = { ...given, phases: [{ phase: 1, open: false, commit: at.slice(0, 8) }, { phase: 2, open: true, commit: null }] };
    await expect(buildStage(place, closedByHand, { ...step, phase: 2, last: true }, baseAt(base))).rejects.toThrow(new ChainStop(`the Status cell of phase 1 in ${DIRECTORY}/frame/plan.md names \`${at.slice(0, 8)}\`, and the branch's line holds no \`chore: record phase 1 of the build\` right after it`));
    // A question with no phase record is given back once the records are checked: the phase is owed again after the ruling.
    expect(await refusal(asked, null)).toBe("committed, asking 1");
    expect(head(worktree)).toBe(at);
    write(worktree, phaseRecord(1), FOUND);
    expect(await refusal("The phase is built.", null)).toBe("ChainStop: its session named no id a verdict block can name, and the phase's record commit names the session that built it");
    expect(await refusal("The phase is built.", "two words")).toBe("ChainStop: its session named no id a verdict block can name, and the phase's record commit names the session that built it");
    // The phase starts at the base: the frame's commit wrote the routing beside the plan, so it is no start, and its subject leaves it out of the phase's commits as Owlery's.
    expect(await refusal()).toBe(`ChainStop: the phase holds no commit of the build after ${base.slice(0, 7)}, where it starts`);
    // A commit that carries a subject of Owlery's and changes a path outside the directory is the crafter's, and the next stage's prompt names it among the phase's commits.
    write(worktree, "src/own.ts", "export {};\n");
    git(worktree, "add", "--", "src/own.ts");
    git(worktree, "commit", "--quiet", "-m", "chore: record the person's answers");
    const own = head(worktree);
    expect((await buildStage(place, { ...given, head: own }, step, baseAt(base))).shown).toContain(`\n- \`${own.slice(0, 8)}\` chore: record the person's answers\n`);
    git(worktree, "reset", "--quiet", "--hard", at);
    // A stage that commits its code and a change to the plan is refused for that commit, though the plan's newest commit is then its own (round 1, finding 2, as the fold after its fix pass settles it).
    write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["", "", ""]));
    git(worktree, "add", "--", `${DIRECTORY}/frame/plan.md`);
    git(worktree, "commit", "--quiet", "-m", "feat: plan a third part");
    code("src/planned.ts");
    expect(await refusal(undefined, undefined, [`${DIRECTORY}/frame/plan.md`])).toBe(`ChainStop: a commit of the phase changed a record the build does not write, at ${DIRECTORY}/frame/plan.md`);
    // One whose later commit undid that change is not, and its code committed before it is the phase's, though the plan's newest commit follows it.
    write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["", ""]));
    git(worktree, "add", "--", `${DIRECTORY}/frame/plan.md`);
    git(worktree, "commit", "--quiet", "-m", "feat: plan two parts again");
    expect(await refusal()).toBe("committed");
    git(worktree, "reset", "--quiet", "--hard", at);
    write(worktree, phaseRecord(1), FOUND);
    // A stage that commits one change to the plan and to the routing is refused for it by its first path and how many more there are (round 2, finding 1).
    const planAndRoute = [`${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/routing.md`];
    expect(await refusal(undefined, undefined, planAndRoute)).toBe(`ChainStop: a commit of the phase changed a record the build does not write, at ${DIRECTORY}/frame/plan.md and 1 more`);
    // A head on another line than the prompt's, from the commit before it.
    git(worktree, "checkout", "--quiet", "-b", "aside", `${at}~1`);
    const aside = code("src/aside.ts");
    expect(await refusal()).toBe(`ChainStop: the worktree's head ${aside.slice(0, 7)} does not descend from ${at.slice(0, 7)}, the head its prompt named`);
    git(worktree, "checkout", "--quiet", "main");
    code();
    write(worktree, "src/loose.ts", "export {};\n");
    expect(await refusal()).toBe("ChainStop: the worktree holds a change no commit holds outside the work item's directory, at src/loose.ts");
    rmSync(join(worktree, "src", "loose.ts"));
    rmSync(join(worktree, phaseRecord(1)));
    expect(await refusal()).toBe(`ChainStop: the build left no ${phaseRecord(1)}`);
    write(worktree, phaseRecord(1), `# Phase 1: ${NAME}\n\n\`\`\`\n## What this phase found\n\`\`\`\n`);
    expect(await refusal()).toBe(`ChainStop: ${phaseRecord(1)} holds no heading \`## What this phase found\``);
    write(worktree, phaseRecord(1), FOUND);
    for (const file of ["routing.md", "decisions.md", "issue.md", "frame/plan.md", "trail/rounds/round-1.md"]) {
      write(worktree, `${DIRECTORY}/${file}`, "# Rewritten\n");
      expect(await refusal(), file).toBe(`ChainStop: the worktree holds a change no commit holds to a record the build does not write, at ${DIRECTORY}/${file}`);
      git(worktree, "checkout", "--quiet", "--", ".");
      git(worktree, "clean", "--quiet", "-f", "--", `${DIRECTORY}/trail/rounds`);
    }
    const before = head(worktree);
    // A stage that asks is refused where its session's commit changed such a record, with no record of the phase too (round 1, finding 2).
    const changedRouting = `ChainStop: a commit of the phase changed a record the build does not write, at ${DIRECTORY}/routing.md`;
    expect(await refusal(undefined, undefined, [`${DIRECTORY}/routing.md`])).toBe(changedRouting);
    rmSync(join(worktree, phaseRecord(1)));
    expect(await refusal(asked, null, [`${DIRECTORY}/routing.md`])).toBe(changedRouting);
    // An earlier stage of the phase committed such a change, and the commit of that failed stage gave the record back: the next stage's prompt names the first of the two as one of the phase's, and its record is committed.
    write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main").replace("| Review | through the review chain |", "| Review | straight to the PR |"));
    commitAll(worktree, "chore: skip the rounds");
    write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main"));
    const later: Standing = { ...given, head: commitAll(worktree, FAILED_STAGE_SUBJECT) };
    const { shown } = await buildStage(place, later, step, baseAt(base));
    expect([shown.includes("chore: skip the rounds"), shown.includes(FAILED_STAGE_SUBJECT)]).toEqual([true, false]);
    write(worktree, phaseRecord(1), FOUND);
    expect(await recordBuild({ ...place, back: () => [] }, later, step, { answer: "The phase is built.", builtBy: "s-2" })).toEqual({ asks: [] });
    expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe("chore: record phase 1 of the build");
    git(worktree, "reset", "--quiet", "--hard", before);
    // The code an earlier stage committed before a change of the plan alone stays the phase's, once the commit of that failed stage gave the plan back.
    write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["", "", ""]));
    commitAll(worktree, "feat: plan a third part");
    write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["", ""]));
    write(worktree, `${DIRECTORY}/decisions.md`, withNoBatch("", "What the stage changed was put back."));
    const back: Standing = { ...given, head: commitAll(worktree, FAILED_STAGE_SUBJECT) };
    expect((await buildStage(place, back, step, baseAt(base))).shown).toContain("feat: build the part");
    write(worktree, phaseRecord(1), FOUND);
    expect(await recordBuild(place, back, step, { answer: "The phase is built.", builtBy: "s-2" })).toEqual({ asks: [] });
    git(worktree, "reset", "--quiet", "--hard", before);
    // Where Owlery's own commit of the plan stood before that change, the phase's commits are read from there still.
    const plans = (statuses: string[], subject: string): string => (write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(statuses)), commitAll(worktree, subject));
    plans(["", "", ""], "chore: record the frame of the work item");
    plans([""], "feat: plan one part");
    const again: Standing = { ...given, head: plans(["", "", ""], FAILED_STAGE_SUBJECT) };
    const said = (await buildStage(place, again, step, baseAt(base))).shown;
    expect([said.includes("feat: build the part"), said.includes("feat: plan one part")]).toEqual([false, true]);
    git(worktree, "reset", "--quiet", "--hard", before);
    // No refusal committed anything, and the record of phase 1 stands uncommitted.
    expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe("feat: build the part");
    write(worktree, phaseRecord(1), FOUND);
    write(worktree, `${DIRECTORY}/frame/keep-1.txt`, "a kept line\n");
    expect(await refusal(asked)).toBe("committed, asking 1");
    expect(git(worktree, "show", "--name-only", "--format=%s%n%b", "HEAD").trim().split("\n").filter(Boolean)).toEqual(["chore: record phase 1 of the build", TRAILER, "AICD-Built-By: s-1", `${DIRECTORY}/frame/keep-1.txt`, `${DIRECTORY}/frame/plan.md`, phaseRecord(1)]);
    expect(git(worktree, "show", `HEAD:${DIRECTORY}/frame/plan.md`)).toBe(planOf([`\`${before.slice(0, 8)}\``, ""]));
    expect(status(worktree)).toEqual([]);
  });
});

describe("the heavy runs a crafter's prompt names (#472)", () => {
  const CONFIG = "agentory/config.json";
  /**
   * A repository whose `main` holds the records root's `config.json` with
   * `config` after its first commit, and whose branch `work` holds the
   * routing, then a commit of code and the record commit of phase 1 and of
   * phase 2, then a merge of `main` after `main` changed
   * `src/renderer/view.ts`. It gives each commit by its name.
   */
  const twoPhases = (config: object): { worktree: string; place: { worktree: string; branch: string; directory: string }; commits: Record<"base" | "routing" | "phase1" | "phase2" | "merge", string> } => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const worktree = made.repo;
    write(worktree, CONFIG, `${JSON.stringify(config)}\n`);
    write(worktree, "src/renderer/view.ts", "export {};\n");
    const base = commitAll(worktree, "chore: hold the records root's config");
    git(worktree, "checkout", "--quiet", "-b", "work");
    write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("work"));
    const routing = commitAll(worktree, "chore: declare the work item's routing");
    const phase = (n: number): string => {
      write(worktree, `src/part-${String(n)}.ts`, "export {};\n");
      commitAll(worktree, `feat: build part ${String(n)}`);
      write(worktree, phaseRecord(n), `# Phase ${String(n)}\n\n## What this phase found\n\nNothing.\n`);
      return commitAll(worktree, `chore: record phase ${String(n)} of the build`);
    };
    const phase1 = phase(1);
    const phase2 = phase(2);
    git(worktree, "checkout", "--quiet", "main");
    write(worktree, "src/renderer/view.ts", "export const view = 1;\n");
    commitAll(worktree, "feat: draw the view");
    git(worktree, "checkout", "--quiet", "work");
    git(worktree, "merge", "--quiet", "--no-ff", "-m", "Merge branch 'main' into work", "main");
    return { worktree, place: { worktree, branch: "work", directory: join(worktree, DIRECTORY) }, commits: { base, routing, phase1, phase2, merge: head(worktree) } };
  };
  const FIX_PASS = { is: "fix-pass" as const, round: 1, open: [1], reversals: [] };
  const MAIN: ChainBase = { named: "main", commit: null, reads: "main", branch: "main" };
  /**
   * A branch `pane` of `twoPhases`'s repository, cut at the routing's commit
   * as a pane's build leaves it: one commit of code and no record of a
   * building stage, then a merge of `main`, which changed
   * `src/renderer/view.ts` after the branch left it. It gives the merge.
   */
  const paneMerged = (worktree: string, routing: string): string => {
    git(worktree, "checkout", "--quiet", "-b", "pane", routing);
    write(worktree, "src/pane.ts", "export {};\n");
    commitAll(worktree, "feat: build in a pane");
    git(worktree, "merge", "--quiet", "--no-ff", "-m", "Merge branch 'main' into pane", "main");
    return head(worktree);
  };

  it("reads the newest building stage's end from the subjects of Owlery's record commits on the branch's own line, the fix pass's after a phase's, and the commit where the branch left its base where none stands (S4)", async () => {
    const { worktree, commits } = twoPhases({});
    const at = (commit: string): Standing => ({ ...NOTHING, head: commit, base: "main" });
    expect(await runsSince(worktree, at(commits.merge), MAIN)).toEqual({ commit: commits.phase2, stage: { phase: 2 } });
    expect(await runsSince(worktree, at(commits.phase1), MAIN)).toEqual({ commit: commits.phase1, stage: { phase: 1 } });
    write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, "# Review round 1\n");
    const passed = commitAll(worktree, "chore: record the fix pass of round 1");
    // A later commit of the crafter's is no stage's end.
    write(worktree, "src/part-3.ts", "export {};\n");
    const fixed = commitAll(worktree, "fix: end the part");
    expect(await runsSince(worktree, at(fixed), MAIN)).toEqual({ commit: passed, stage: { round: 1 } });
    // The pass of a batch of the person's line comments ends a building stage too (#65, design H6).
    write(worktree, `${DIRECTORY}/trail/comments/batch-2.md`, "# Line comments, batch 2\n");
    const commented = commitAll(worktree, "chore: record the fix pass of line comments, batch 2");
    expect(await runsSince(worktree, at(commented), MAIN)).toEqual({ commit: commented, stage: { batch: 2 } });
    // So does the pass on a failure of a check (H3 of #147).
    write(worktree, `${DIRECTORY}/trail/gate-failures/failure-1.md`, "# Failure 1 of a check\n");
    const answered = commitAll(worktree, "chore: record the fix pass of failure 1 of a check");
    expect(await runsSince(worktree, at(answered), MAIN)).toEqual({ commit: answered, stage: { failure: 1 } });
    // A branch with no record of a building stage, as a pane's build leaves it, reads from where it left its base.
    expect(await runsSince(worktree, at(commits.routing), MAIN)).toEqual({ commit: commits.base, stage: null });
    // Once such a branch has merged its base, the commit it shares with the base is the merged tip, and the branch still left its base at the commit it was cut at.
    expect(await runsSince(worktree, at(paneMerged(worktree, commits.routing)), MAIN)).toEqual({ commit: commits.base, stage: null });
    // A base whose branch is gone, as round 1's record may still name it, is read as the chain reads the branch: by the commit it was cut at.
    const gone: Standing = { ...at(commits.routing), base: "gone-branch" };
    expect(await runsSince(worktree, gone, { named: "gone-branch", commit: null, reads: commits.base, branch: null })).toEqual({ commit: commits.base, stage: null });
    // Where the chain reads the branch against nothing it shares a commit with, the stage stops before its session and says why.
    const none = runsSince(worktree, gone, { named: commits.base, commit: null, reads: "gone-branch", branch: null });
    await expect(none).rejects.toBeInstanceOf(ChainStop);
    await expect(none).rejects.toThrow("the branch and its base gone-branch share no commit, so no commit stands to read the heavy runs since");
  });

  it("names in a fix pass's prompt each heavy command's input that a merge of the base changed since phase 2's record, what no path of it changed where no merge followed, and every path outside the directory as the input of a command whose pathspec git refuses, with git's words, each entry no command takes, and the paths a merge of the base brought to a branch with no record of a building stage, read from where the branch left its base (S1, S2 and S6)", async () => {
    const { place, commits } = twoPhases({ "Heavy commands": { screenshots: "pnpm run screenshots", "test:app": "pnpm run test:app", install: "pnpm install" }, "Check inputs": { "Broad gate": ["src/"], screenshots: ["src/renderer/"], "test:app": [":(bogus)src/"], install: "src/", lint: ["src/"] } });
    const at = (commit: string): Standing => ({ ...NOTHING, head: commit, base: "main" });
    const merged = (await fixPassStage(place, at(commits.merge), FIX_PASS, MAIN)).prompt.shown;
    expect(merged).toContain(`\nHeavy runs since \`${commits.phase2.slice(0, 8)}\`, where the build of phase 2 was recorded:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: its input changed in \`src/renderer/view.ts\`. The work item commits no file of it in \`${DIRECTORY}/screenshots/\`.\n`);
    expect(merged).toMatch(/\n- `test:app` \(`pnpm run test:app`\), whose input is every path outside the work item's directory, since git refuses a pathspec of `test:app` of `Check inputs` \([^\n]*bogus[^\n]*\): its input changed in `src\/renderer\/view\.ts`\. /u);
    // An entry that holds no list of pathspecs takes every path outside the directory too, so it costs a run and skips none.
    expect(merged).toContain("\n- `install` (`pnpm install`), whose input is every path outside the work item's directory, since `install` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone: its input changed in `src/renderer/view.ts`. ");
    expect(merged).toContain("\n- `lint` of `Check inputs` names neither `Broad gate` nor a command of `Heavy commands`, so no command takes its paths.\nRun each command whose input changed");
    const unmerged = (await fixPassStage(place, at(commits.phase2), FIX_PASS, MAIN)).prompt.shown;
    expect(unmerged).toContain("\n- `screenshots` (`pnpm run screenshots`), whose input is `src/renderer/`: no path of its input changed.");
    expect(unmerged).toContain(", and each one whose input your own change touches,");
    // A branch with no record of a building stage that merged its base names the paths that merge brought, read from where it left its base.
    const pane = (await fixPassStage(place, at(paneMerged(place.worktree, commits.routing)), FIX_PASS, MAIN)).prompt.shown;
    expect(pane).toContain(`\nHeavy runs since \`${commits.base.slice(0, 8)}\`, where the branch left its base:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: its input changed in \`src/renderer/view.ts\`. `);
  });

  it("runs no command of `Tests reading paths` and gives the session the line that runs it, with the paths changed outside the directory since the newest stage's end: the line gives the command each of them and each path of the session's own commits as one word, writes what it prints to the scratch folder and ends with another code than 0 where git or the command fails (S13 and S14 of #314); and names the shots the work item commits in its folder named as the command (S3 and S5); and the last phase's prompt names the search for each fact the work item changed from where the branch left its base (S5 of #1469)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const worktree = made.repo;
    // The stand-in writes each argument it was given on a line of its own, and prints one path.
    const lister = standIn(join(made.base, "lists"), 'printf \'%s\\n\' "$@" > "$0.args"\nif [ -f "$0.fail" ]; then echo "no graph here" >&2; exit 3; fi\nprintf \'test/part.test.ts\\n\'');
    write(worktree, CONFIG, `${JSON.stringify({ "Heavy commands": { screenshots: "pnpm run screenshots" }, "Check inputs": { screenshots: ["src/renderer/"] }, "Tests reading paths": shellQuote(lister), "Fast checks": "node checks.mjs" })}\n`);
    const base = commitAll(worktree, "chore: hold the records root's config");
    git(worktree, "checkout", "--quiet", "-b", "work");
    write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("work"));
    for (const [file, text] of Object.entries(framedFiles(planOf(["", ""])))) write(worktree, `${DIRECTORY}/${file}`, text);
    commitAll(worktree, "chore: record the frame of the work item");
    write(worktree, "src/part.ts", "export {};\n");
    const code = commitAll(worktree, "feat: build part 1");
    const shots = [`${DIRECTORY}/screenshots/night-watch-dark-build.png`, `${DIRECTORY}/screenshots/night-watch-light-build.png`];
    write(worktree, phaseRecord(1), "# Phase 1\n\n## What this phase found\n\nNothing.\n");
    for (const shot of shots) write(worktree, shot, "png");
    const recorded = commitAll(worktree, "chore: record phase 1 of the build");
    const place = { worktree, branch: "work", directory: join(worktree, DIRECTORY) };
    const at = (commit: string): Standing => ({ ...NOTHING, head: commit, base, implementation: "crafter", phases: [{ phase: 1, open: false, commit: code.slice(0, 8) }, { phase: 2, open: true, commit: null }] });
    const step = { is: "build" as const, phase: 2, of: 2, last: true };
    const args = `${lister}.args`;

    // Nothing changed outside the directory since phase 1's record.
    const still = (await buildStage(place, at(recorded), step, baseAt(base))).shown;
    expect(still).toContain(`\nHeavy runs since \`${recorded.slice(0, 8)}\`, where the build of phase 1 was recorded:\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: no path of its input changed. The work item commits \`${shots[0] ?? ""}\`, \`${shots[1] ?? ""}\` of it.\n`);
    expect(still).toContain(", lists them, and you run it. Since then and before this stage, no path outside the work item's directory changed. Once your last commit stands, ");
    // The last phase's search covers phase 1's commits too: it starts where the branch left the base, and the phase at phase 1's commit (S5 of #1469).
    expect(still).toContain(`\n- The phase starts after: \`${code.slice(0, 8)}\`\n`);
    expect(still).toContain(`\n\n${changedFactsLine(base)}\n\n`);
    // The command of `Fast checks` is read at the head and named last (S1 of #1796).
    expect(still).toContain("\nRun `node checks.mjs`, the command `Fast checks` of `agentory/config.json` names, once over the tree ");

    write(worktree, "src/renderer/view.ts", "export {};\n");
    write(worktree, "src/my part.ts", "export {};\n");
    const drawn = commitAll(worktree, "feat: draw the view");
    const { shown } = await buildStage(place, at(drawn), step, baseAt(base));
    expect(shown).toContain(`\n- \`screenshots\` (\`pnpm run screenshots\`), whose input is \`src/renderer/\`: its input changed in \`src/renderer/view.ts\`. The work item commits \`${shots[0] ?? ""}\`, \`${shots[1] ?? ""}\` of it.\n`);
    expect(shown).toContain(`: \`${shellQuote(lister)}\`, the command \`Tests reading paths\` of \`${CONFIG}\` names, lists them, and you run it. Since then and before this stage, these paths outside the work item's directory changed: \`src/my part.ts\`, \`src/renderer/view.ts\`. `);
    // The command is a line the head holds, which an earlier stage can have written, so neither prompt started it.
    expect(existsSync(args)).toBe(false);

    // The line as the session runs it, once its own commits stand: a file whose name a shell would read, a moved file by both of its paths, and a record of the work item, which is no path of the listing's.
    write(worktree, "src/it's $HOME;x.ts", "export {};\n");
    renameSync(join(worktree, "src/part.ts"), join(worktree, "src/moved.ts"));
    write(worktree, phaseRecord(2), "# Phase 2\n");
    commitAll(worktree, "feat: build part 2");
    const scratch = join(made.base, "scratch folder");
    mkdirSync(scratch);
    const line = (/\n```sh\n(.*)\n```\n/u.exec(shown)?.[1] ?? "").replaceAll("<scratch>", scratch);
    const ran = (text: string): string => execFileSync("/bin/sh", ["-c", text], { cwd: worktree, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    expect(ran(line)).toBe("0");
    expect(readFileSync(args, "utf8").split("\n").filter(Boolean).sort()).toEqual(["src/it's $HOME;x.ts", "src/moved.ts", "src/my part.ts", "src/part.ts", "src/renderer/view.ts"]);
    expect(readFileSync(join(scratch, "test-files.txt"), "utf8")).toBe("test/part.test.ts\n");
    // A command that fails ends the line with another code, and so does a git that cannot name the paths, which starts no command.
    writeFileSync(`${lister}.fail`, "");
    expect(ran(line)).not.toBe("0");
    rmSync(args);
    expect(ran(line.replace(recorded, "0".repeat(40)))).not.toBe("0");
    expect(existsSync(args)).toBe(false);
  });
});

describe("the fix pass's record (#54)", () => {
  /** A repository on `BRANCH` whose one commit after `main` is the build, built once for the group; each case commits the routing and round 1 on its copy. */
  const reviewedWork = world(() => commandWorld());

  it("commits the record of a fix pass whose session named an id a verdict block cannot name with the routing's trailer alone, and one with an id with `AICD-Built-By:`", async () => {
    for (const [by, body] of [["two words", TRAILER], ["s-1", `${TRAILER}\nAICD-Built-By: s-1`]] as const) {
      const { repo } = await reviewedWork.copy(cleanups);
      write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
      const routed = commitAll(repo, "chore: declare the work item's routing");
      write(repo, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${routed} against main`, [1]));
      commitAll(repo, "chore: record review round 1");
      const place = { worktree: repo, branch: BRANCH, directory: join(repo, DIRECTORY) };
      const standing = await standingOf(repo, place.directory, head(repo), "main", "worktree");
      const step = stepOwed(standing);
      if (step.is !== "fix-pass") throw new Error(`the records owe ${step.is}, where the case reads a fix pass`);
      const fix = commitFix(repo);
      const committed = await fixPassCommitted(place, standing, step);
      // A record of the work item's directory the pass corrected and left, as its definition gives it to, is committed with the round record (round 4 of #147).
      write(repo, MEMO, READING_MEMO);
      // A shot of the work item's `screenshots/` folder the pass took again is committed with it (#1281).
      write(repo, `${DIRECTORY}/screenshots/view-dark.png`, "a shot taken again\n");
      await recordFixPass(place, standing, step, { committed, answer: closesBlock(1, `fixed ${fix}`), builtBy: by, second: false });
      expect(commitsAfterMain(repo).at(-1), by).toEqual({ subject: "chore: record the fix pass of round 1", body, paths: [`${DIRECTORY}/gaps.md`, `${DIRECTORY}/screenshots/view-dark.png`, `${DIRECTORY}/trail/rounds/round-1.md`] });
      expect(status(repo), by).toEqual([]);
    }
  });
});

describe("a round and a fix pass held to the round record (#869)", () => {
  /** A repository on `BRANCH` whose one commit after `main` is the build, built once for the group. */
  const reviewedWork = world(() => commandWorld());
  const RECORD = `${DIRECTORY}/trail/rounds/round-1.md`;
  const DECISIONS = `${DIRECTORY}/decisions.md`;
  const RULE = "a pass hands back one `closes:` block for each open finding it answers and none for a closed one, and it edits no line of the round record";
  const WHY = "Why it matters: finding 1 leaves a sentence with no end.\n";
  const REWRITTEN = "- The worktree did not hold the round record as the branch commits it, so Owlery wrote it back before the pass: any close block the worktree's text held was never committed, and you hand back one for each finding you answer.";
  type Place = { worktree: string; branch: string; directory: string };

  /** A copy of the world whose branch holds the routing, committed with the closing memo `memo` where one is given: the place, the base's commit and the routing's commit, which round 1 targets. */
  const routed = async (memo?: string) => {
    const { repo, main } = await reviewedWork.copy(cleanups);
    write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
    if (memo !== undefined) write(repo, MEMO, memo);
    const target = commitAll(repo, "chore: declare the work item's routing");
    const place: Place = { worktree: repo, branch: BRANCH, directory: join(repo, DIRECTORY) };
    return { repo, main, target, place };
  };
  /** The same, with round 1's record committed as `record` writes it on the target, finding 1 at `feature.txt:1` where none is given. */
  const reviewed = async (record = (target: string): string => roundRecord(HEADING(1), `${target} against main`, [1]), memo?: string) => {
    const on = await routed(memo);
    write(on.repo, RECORD, record(on.target));
    return { ...on, at: commitAll(on.repo, "chore: record review round 1") };
  };
  /** The fix pass the records owe at the worktree's head, as the daemon reads them before a pass. */
  const owed = async (place: Place) => {
    const standing = await standingOf(place.worktree, place.directory, head(place.worktree), "main", "worktree");
    const step = stepOwed(standing);
    if (step.is !== "fix-pass") throw new Error(`the records owe ${step.is}, where the case reads a fix pass`);
    return { standing, step };
  };
  /** Records a fix pass whose answer is `answer`, on a standing read at `read` where one is given, and at the worktree's head otherwise. */
  const pass = async (place: Place, answer: string, read?: Awaited<ReturnType<typeof owed>>) => {
    const { standing, step } = read ?? (await owed(place));
    return recordFixPass(place, standing, step, { committed: await fixPassCommitted(place, standing, step), answer, builtBy: null, second: false });
  };
  const lastSubject = (repo: string): string | undefined => commitsAfterMain(repo).at(-1)?.subject;

  /** The work item of `reviewed` with two decisions the person reversed, and a pass that left two commits, the first of which closes the round's finding. */
  const reversed = async () => {
    const decided = (text: string, says: string): string => withDecision(text, { kind: "default", decided: says, grounds: "The code names none." });
    const stood = withReversal(withReversal(decided(decided("", "Leave the commits unsigned."), "Start from main."), 1, "Sign them with my key."), 2, "Start from the release.");
    const { repo, target, place } = await reviewed();
    write(repo, DECISIONS, stood);
    const before = commitAll(repo, "chore: record the person's word");
    const fix = commitFix(repo);
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "fix: a later commit of the pass");
    return { repo, target, place, stood, before, fix, said: `${closesBlock(1, `fixed ${fix}`)}\n${reversalBlock(1, "returned", "This session holds no key of yours.")}` };
  };

  it("commits nothing of a pass whose block on a reversal does not hold, and leaves the decision as the person did (#2048 S5)", async () => {
    const { repo, place, stood, said } = await reversed();
    await expect(pass(place, `${said}\n${reversalBlock(3, "applied 0000000")}`)).rejects.toThrow("its answer says what became of a reversal of decision 3, and the pass got none of that decision");
    expect([commitsAfterMain(repo).at(-1)?.subject, git(repo, "show", `HEAD:${DECISIONS}`), status(repo)]).toEqual(["fix: a later commit of the pass", stood, []]);
  });

  it("commits what the answer says became of a reversal with the round record, and the step beside one not carried out in the same commit (#2048 S1, S2)", async () => {
    const { repo, target, place, before, fix, said } = await reversed();
    await pass(place, `${said}\n${reversalBlock(2, `applied ${fix.slice(0, 7)}`)}`);
    expect(commitsAfterMain(repo).at(-1)).toMatchObject({ subject: "chore: record the fix pass of round 1", paths: [DECISIONS, RECORD] });
    const held = readDecisionRecord(git(repo, "show", `HEAD:${DECISIONS}`));
    // The commit the pass named, which is neither the head it left nor the round's target.
    expect(held.decisions.map(({ state }) => state)).toEqual([{ is: "returned", message: "Sign them with my key.", why: "This session holds no key of yours." }, { is: "applied", message: "Start from the release.", commit: fix }]);
    expect(held.steps.map(({ grounds, by, state }) => [grounds, by, state])).toEqual([["On the reversal of decision 1: This session holds no key of yours.", "owlery", "left"]]);
    expect([status(repo), [target, before].includes(fix)]).toEqual([[], false]);
  });

  it("writes no round record where the worktree's head moved during the round, and where the round left a change outside the work item's directory", async () => {
    for (const leave of [(repo: string) => void commitFix(repo), (repo: string) => write(repo, "notes.txt", "notes\n")]) {
      const { repo, place } = await routed();
      const standing = await standingOf(repo, place.directory, head(repo), "main", "worktree");
      const step = stepOwed(standing);
      if (step.is !== "round") throw new Error(`the records owe ${step.is}, where the case reads a round`);
      leave(repo);
      const refused = recordRound(place, standing, step, roundRecord(HEADING(1), step.target));
      await (head(repo) === standing.head ? expect(refused).rejects.toThrow(new ChainStop("the worktree holds a change no commit holds outside the work item's directory, at notes.txt")) : expect(refused).rejects.toThrow(new ChainStop(`the worktree's head moved during the round, from ${standing.head.slice(0, 7)} to ${head(repo).slice(0, 7)}, so the round read another tree than its target`)));
      expect(existsSync(join(repo, RECORD))).toBe(false);
    }
  });

  it("commits nothing where the pass amended the commit that holds the record, left a change no commit holds outside the directory, edited the proofer's block or appended a close block by hand, or closed a finding with a commit the branch does not hold or one the round's target held (#869 S4, S7 of #863)", async () => {
    const amended = await reviewed();
    const read = await owed(amended.place);
    git(amended.repo, "commit", "--amend", "--quiet", "-m", "chore: record review round 1", "-m", "Amended by the crafter.");
    const fix = commitFix(amended.repo);
    await expect(pass(amended.place, closesBlock(1, `fixed ${fix}`), read)).rejects.toThrow(new ChainStop(`the worktree's head ${fix.slice(0, 7)} does not descend from ${amended.at.slice(0, 7)}, the head the chain read before the pass`));
    expect([lastSubject(amended.repo), status(amended.repo)]).toEqual(["fix: end the greeting", []]);

    const outside = await reviewed();
    const fixed = commitFix(outside.repo);
    writeFileSync(join(outside.repo, "feature.txt"), "A greeting, changed again\n");
    await expect(pass(outside.place, closesBlock(1, `fixed ${fixed}`))).rejects.toThrow(new ChainStop("the worktree holds a change no commit holds outside the work item's directory, at feature.txt"));
    expect(lastSubject(outside.repo)).toBe("fix: end the greeting");

    const edited = await reviewed();
    const editedFix = commitFix(edited.repo);
    writeFileSync(join(edited.repo, RECORD), readFileSync(join(edited.repo, RECORD), "utf8").replace("severity: must", "severity: should"));
    await expect(pass(edited.place, closesBlock(1, `fixed ${editedFix}`))).rejects.toThrow(`the round record at ${RECORD} differs from the committed one at line 12: ${RULE}`);
    expect([lastSubject(edited.repo), status(edited.repo)]).toEqual(["fix: end the greeting", [` M ${RECORD}`]]);

    const appended = await reviewed();
    const appendedFix = commitFix(appended.repo);
    closeFinding(appended.repo, RECORD, 1, `fixed ${appendedFix}`);
    await expect(pass(appended.place, closesBlock(1, `fixed ${appendedFix}`))).rejects.toThrow(`the round record at ${RECORD} differs from the committed one at line 18: ${RULE}`);
    expect(lastSubject(appended.repo)).toBe("fix: end the greeting");

    const unheld = await reviewed();
    await expect(pass(unheld.place, closesBlock(1, `fixed ${A}`))).rejects.toThrow(`finding 1 is closed \`fixed ${A}\`, and the branch holds no such commit`);
    const early = await reviewed();
    await expect(pass(early.place, closesBlock(1, `fixed ${early.target}`))).rejects.toThrow(`finding 1 is closed \`fixed ${early.target}\`, and the round's target already held that commit`);
    expect([lastSubject(unheld.repo), lastSubject(early.repo), status(early.repo)]).toEqual(["chore: record review round 1", "chore: record review round 1", []]);
  });

  it("commits nothing where a fixed names a commit that changed no path its finding's location names, as the record writes the place, a `\\` naming no path git prints with a `/`, and takes one whose close block names a folder the fix went to", async () => {
    /** A commit that changes a file the finding does not name. */
    const elsewhere = (repo: string): string => {
      write(repo, "notes/greeting.md", "The greeting ends with a full stop.\n");
      return commitAll(repo, "docs: note the greeting");
    };
    const went = /^finding 1 is closed `fixed [0-9a-f]{40}`, and that commit changed no path its `location:` lines name: a fix that went elsewhere names its path on a `location:` line of the close block$/u;
    const untouched = await reviewed();
    await expect(pass(untouched.place, closesBlock(1, `fixed ${elsewhere(untouched.repo)}`))).rejects.toThrow(went);
    expect([lastSubject(untouched.repo), status(untouched.repo)]).toEqual(["docs: note the greeting", []]);
    const backslashed = await reviewed((target) => roundRecord(HEADING(1), `${target} against main`, [1]).replace("location: `feature.txt:1`", "location: `notes\\greeting.md`"));
    await expect(pass(backslashed.place, closesBlock(1, `fixed ${elsewhere(backslashed.repo)}`))).rejects.toThrow(went);
    // The folder is written with its trailing `/`, which the comparison drops as the check's does.
    const located = await reviewed();
    const noted = elsewhere(located.repo);
    await pass(located.place, closesBlock(1, `fixed ${noted}\nlocation: \`notes/\``));
    expect([lastSubject(located.repo), git(located.repo, "show", `HEAD:${RECORD}`)]).toEqual(["chore: record the fix pass of round 1", expect.stringContaining(`verdict: fixed ${noted}\n`)]);
  });

  it("writes the round record back as committed before the pass where the worktree holds another text of it, a change of the proofer's text, a close block no commit holds, or Owlery's text a cut left staged, reads the finding open as the head holds it, says so in the pass's prompt and names no draft, and records the pass's closes on the record as committed, its fix's commit carrying none of the cut's text (#869 S13)", async () => {
    const leaves: [string, (repo: string) => string | null][] = [
      ["an edit of the proofer's text", (repo) => (writeFileSync(join(repo, RECORD), readFileSync(join(repo, RECORD), "utf8").replace("severity: must", "severity: should")), null)],
      ["a close block an earlier build appended", (repo) => (closeFinding(repo, RECORD, 1, `fixed ${A}`), null)],
      [
        "Owlery's text staged and not committed",
        (repo) => {
          const cut = commitFix(repo);
          closeFinding(repo, RECORD, 1, `fixed ${cut}`);
          git(repo, "add", "--", RECORD);
          return cut;
        },
      ],
    ];
    for (const [name, leave] of leaves) {
      const on = await reviewed();
      const committed = readFileSync(join(on.repo, RECORD), "utf8");
      const cut = leave(on.repo);
      const read = await owed(on.place);
      expect(read.step, name).toMatchObject({ round: 1, open: [1] });
      const { prompt } = await fixPassStage(on.place, read.standing, read.step, baseAt(on.main));
      expect(prompt.shown, name).toContain(`\n${REWRITTEN}\n`);
      expect(prompt.shown, name).not.toContain("These paths held a change no commit holds");
      expect([readFileSync(join(on.repo, RECORD), "utf8"), status(on.repo)], name).toEqual([committed, []]);
      const fix = commitFix(on.repo);
      expect(git(on.repo, "show", "--name-only", "--format=", fix).trim(), name).toBe("feature.txt");
      await pass(on.place, closesBlock(1, `fixed ${fix}`), read);
      const recorded = git(on.repo, "show", `HEAD:${RECORD}`);
      expect(recorded, name).toBe(committed.replace(WHY, `${WHY}${closeBlock(`fixed ${fix}`)}`));
      if (cut !== null) expect(recorded, name).not.toContain(cut);
    }
    // A worktree that holds the record as committed is written nothing, and its prompt says nothing of it.
    const kept = await reviewed();
    const read = await owed(kept.place);
    expect((await fixPassStage(kept.place, read.standing, read.step, baseAt(kept.main))).prompt.shown).not.toContain(REWRITTEN);
  });

  it("gives a later part's fix pass the findings at a chain's second finding where only the part before it was settled (#2010)", async () => {
    const on = await reviewed((target) => closedRecord(1, `${target} against main`, { 1: "rejected" }));
    const settled = [{ finding: 1, settles: "reject" as const, grounds: "The code says it does not hold." }];
    write(on.repo, `${DIRECTORY}/decisions.md`, withDecision("", { kind: "route", decided: settlementDecided(1, settled), grounds: settlementGrounds(1, settled), by: "orchestrator" }));
    const first = commitAll(on.repo, "chore: record the orchestrator's judgment after round 1");
    write(on.repo, `${DIRECTORY}/trail/rounds/round-2.md`, linedRecord(HEADING(2), `${first}, fixes ${on.target}..${first}`, [1], { lines: { 1: "reopens: round-1#1" } }));
    commitAll(on.repo, "chore: record review round 2");
    const shown = async (): Promise<string> => {
      const read = await owed(on.place);
      expect(read.step).toMatchObject({ round: 2, open: [1] });
      return (await fixPassStage(on.place, read.standing, read.step, baseAt(on.main))).prompt.shown;
    };
    expect(await shown()).not.toContain("second finding");
    // The base comes to hold round 1, as the merge of the part before leaves it.
    git(on.repo, "branch", "--force", "main", first);
    expect(await shown()).toContain("\n- The open findings at a chain's second finding,");
  });

  it("gives the fix pass the findings at a chain's second finding where no settlement stands, and none once the orchestrator's settlement of the round stands (scenario 22)", async () => {
    const on = await reviewed();
    const fix = commitFix(on.repo);
    closeFinding(on.repo, RECORD, 1, `fixed ${fix}`);
    const at = commitAll(on.repo, "chore: record the fix pass of round 1");
    const second = `${DIRECTORY}/trail/rounds/round-2.md`;
    const text = linedRecord(HEADING(2), `${at}, fixes ${on.target}..${at}`, [1], { lines: { 1: "reopens: round-1#1" } });
    write(on.repo, second, text);
    commitAll(on.repo, "chore: record review round 2");
    const shown = async (): Promise<string> => {
      const read = await owed(on.place);
      expect(read.step).toMatchObject({ round: 2, open: [1] });
      return (await fixPassStage(on.place, read.standing, read.step, baseAt(on.main))).prompt.shown;
    };
    expect(await shown()).toContain("\n- The open findings at a chain's second finding,");
    const settled = [{ finding: 1, settles: "fix" as const, grounds: "The code shows where the stop goes." }];
    write(on.repo, `${DIRECTORY}/decisions.md`, withDecision("", { kind: "route", decided: settlementDecided(2, settled), grounds: settlementGrounds(2, settled), by: "orchestrator" }));
    write(on.repo, second, withSettlementCloses(text, settled)(1));
    commitAll(on.repo, "chore: record the orchestrator's judgment after round 2");
    const after = await shown();
    expect(after).toContain("\n- The orchestrator's settlement, decision 1, left these to fix, each with its grounds:\n  - finding 1: The code shows where the stop goes.\n");
    expect(after).not.toContain("second finding");
  });

  it("commits nothing where the pass's closing memo does not read, or where a commit of the pass removed the memo the round's target held, read after the pass as a pane's chain command reads it, names why in the pass's prompt, and commits the record once the memo reads (#1626 A2 to A5)", async () => {
    const on = await reviewed(undefined, READING_MEMO);
    const fix = commitFix(on.repo);
    write(on.repo, MEMO, OLD_FORM_MEMO);
    const read = await owed(on.place);
    expect((await fixPassStage(on.place, read.standing, read.step, baseAt(on.main))).prompt.shown).toContain(memoSaid(OLD_FORM_SAYS));
    await expect(pass(on.place, closesBlock(1, `fixed ${fix}`))).rejects.toThrow(`${OLD_FORM_STOPS}; the round record at ${RECORD} stands as committed again, and the pass hands back its closes again`);
    expect([lastSubject(on.repo), status(on.repo)]).toEqual(["fix: end the greeting", [` M ${MEMO}`]]);
    // A commit of the pass's own that removes the memo: the head read after the pass holds none, and the round's target does.
    git(on.repo, "rm", "--quiet", "--force", "--", MEMO);
    git(on.repo, "commit", "--quiet", "-m", "chore: drop the closing memo");
    const removed = `the closing memo ${MEMO} was removed: the branch held it at ${on.target.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo`;
    // The prompt `owed` hands after that commit reads the memo where the pass's record commit reads it, at the round's target too.
    const after = await owed(on.place);
    expect((await fixPassStage(on.place, after.standing, after.step, baseAt(on.main))).prompt.shown).toContain(memoSaid(removed));
    await expect(pass(on.place, closesBlock(1, `fixed ${fix}`))).rejects.toThrow(`${removed}. ${MEMO_HOLDS}`);
    expect(lastSubject(on.repo)).toBe("chore: drop the closing memo");
    write(on.repo, MEMO, READING_MEMO);
    const mended = await owed(on.place);
    expect((await fixPassStage(on.place, mended.standing, mended.step, baseAt(on.main))).prompt.shown).not.toContain("Owlery would not commit this stage's record");
    await pass(on.place, closesBlock(1, `fixed ${fix}`), mended);
    expect(commitsAfterMain(on.repo).at(-1)).toMatchObject({ subject: "chore: record the fix pass of round 1", paths: [MEMO, RECORD] });
  });

  it("holds no row a commit after the round's record closed in free text before the pass started, as the daemon reads the order before a pass, and holds one the pass closed so, by a commit of its own too (S4 and S5 of #1792)", async () => {
    const on = await reviewed(undefined, memoOf({ answerer: "the orchestrator" }, { answerer: "before the inspection" }));
    write(on.repo, MEMO, memoOf(FREE_CLOSE, { answerer: "before the inspection" }));
    commitAll(on.repo, "docs: close a row in free text");
    const read = await owed(on.place);
    expect((await fixPassStage(on.place, read.standing, read.step, baseAt(on.main))).prompt.shown).not.toContain("Owlery would not commit this stage's record");
    const fix = commitFix(on.repo);
    write(on.repo, MEMO, memoOf(FREE_CLOSE, { answerer: "before the inspection", closure: "seen on screen" }));
    commitAll(on.repo, "docs: close the other row");
    await expect(pass(on.place, closesBlock(1, `fixed ${fix}`), read)).rejects.toThrow(`the closing memo ${MEMO} holds a row out of its form: row 2 at line 13 was closed since the stage started`);
    write(on.repo, MEMO, memoOf(FREE_CLOSE, { answerer: "before the inspection", closure: "recorded in `trail/rounds/round-1.md`: the finding" }));
    await pass(on.place, closesBlock(1, `fixed ${fix}`), read);
    expect(lastSubject(on.repo)).toBe("chore: record the fix pass of round 1");
  });
});

describe("the closing memo where a crafter's build writes it (#1626)", () => {
  const FOUND = `# Phase 1: ${NAME}\n\n## What this phase found\n\nNothing.\n`;
  const NONE = ["# Closing memo", "", "```aicd", "unverified: none", "grounds: Every run was taken.", "```", ""].join("\n");
  /**
   * A repository on `main` whose frame of one phase is committed, with the
   * closing memo `memo` where one is given, then a stage's commit of code and
   * the phase's record written: the place, the standing read at the frame's
   * commit, the step, the base and the code's commit.
   */
  const built = (memo?: string) => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const worktree = made.repo;
    const base = head(worktree);
    write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main"));
    for (const [file, text] of Object.entries(framedFiles(planOf([""])))) write(worktree, `${DIRECTORY}/${file}`, text);
    if (memo !== undefined) write(worktree, MEMO, memo);
    const at = commitAll(worktree, "chore: record the frame of the work item");
    write(worktree, "src/part.ts", "export {};\n");
    const code = commitAll(worktree, "feat: build the part");
    write(worktree, phaseRecord(1), FOUND);
    const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
    const standing: Standing = { ...NOTHING, head: at, base, implementation: "crafter", phases: [{ phase: 1, open: true, commit: null }] };
    return { worktree, place, standing, step: { is: "build" as const, phase: 1, of: 1, last: true }, base, code };
  };
  const PLAN = `${DIRECTORY}/frame/plan.md`;
  /** The subject of the worktree's newest commit and the paths it changed. */
  const newest = (worktree: string): string[] => git(worktree, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter(Boolean);

  it("commits a phase whose closing memo holds an open row or `unverified: none`, and one whose branch and worktree hold none, and stops one whose memo is of the old form, holds no block, holds a line the reader refuses or is a link, with the memo's path, each line and reason, committing nothing and leaving the Status cell and what the stage left, which commits once the memo reads (A1, A2, A3)", async () => {
    for (const [name, memo, paths] of [["an open row", READING_MEMO, [PLAN, MEMO, phaseRecord(1)]], ["none", NONE, [PLAN, MEMO, phaseRecord(1)]], ["no memo", null, [PLAN, phaseRecord(1)]]] as const) {
      const { worktree, place, standing, step } = built();
      if (memo !== null) write(worktree, MEMO, memo);
      await recordBuild(place, standing, step, { answer: "The phase is built.", builtBy: "s-1" });
      expect(newest(worktree), name).toEqual(["chore: record phase 1 of the build", ...paths]);
    }
    const refused: [string, (worktree: string) => void, string][] = [
      ["the old form", (worktree) => write(worktree, MEMO, OLD_FORM_MEMO), OLD_FORM_STOPS],
      ["no block", (worktree) => write(worktree, MEMO, "# Closing memo\n\nNothing was left.\n"), `the closing memo ${MEMO} does not read: gaps.md holds no row block and no \`unverified: none\` block of the closing memo's form. ${MEMO_HOLDS}`],
      ["a line the reader refuses", (worktree) => write(worktree, MEMO, READING_MEMO.replace("state: open", "state: done")), `the closing memo ${MEMO} does not read: gaps.md cannot be read at line 9: \`state: done\` does not read whole as \`state: <value>\`: a row's state is \`open\` or \`closed\`. ${MEMO_HOLDS}`],
      ["a link", (worktree) => symlinkSync(join(worktree, "src", "part.ts"), join(worktree, MEMO)), `the closing memo ${MEMO} cannot be read: gaps.md is a link, and Owlery reads it only as a file of its own. ${MEMO_HOLDS}`],
    ];
    for (const [name, leave, sentence] of refused) {
      const { worktree, place, standing, step, code } = built();
      leave(worktree);
      await expect(recordBuild(place, standing, step, { answer: "The phase is built.", builtBy: "s-1" }), name).rejects.toThrow(new ChainStop(sentence));
      expect([head(worktree), readFileSync(join(worktree, PLAN), "utf8"), status(worktree)], name).toEqual([code, planOf([""]), [`?? ${MEMO}`, `?? ${phaseRecord(1)}`]]);
      rmSync(join(worktree, MEMO));
      write(worktree, MEMO, READING_MEMO);
      await recordBuild(place, standing, step, { answer: "The phase is built.", builtBy: "s-1" });
      expect(newest(worktree), name).toEqual(["chore: record phase 1 of the build", PLAN, MEMO, phaseRecord(1)]);
    }
  });

  it("stops a phase whose closing memo holds an open row that says no kind, one whose phase the plan does not hold, or a row the stage closed in free text, committing nothing, names the row in the next stage's prompt, and commits the phase once the rows are spelt, with a row closed in free text before the stage as it stood (S1 to S5 of #1792)", async () => {
    const { worktree, place, standing, step, base, code } = built(memoOf(FREE_CLOSE, { answerer: "the orchestrator" }, { answerer: "before the inspection" }));
    expect((await buildStage(place, standing, step, baseAt(base))).shown).toContain("row 2 at line 13 is open, and its `answerer:` line opens with no kind of open row. In that form");
    write(worktree, MEMO, memoOf(FREE_CLOSE, { answerer: "a later act, phase 2" }, { answerer: "before the inspection", closure: "seen on screen" }));
    const held = `the closing memo ${MEMO} holds a row out of its form: row 2 at line 13 is open, and its \`answerer:\` line names phase 2, and frame/plan.md at the head ${code.slice(0, 7)} holds no such phase; row 3 at line 20 was closed since the stage started, and its \`closure:\` line opens with neither opening of a closed row. In that form an open row's \`answerer:\` line opens with one of "the broad gate", "a later act, phase <N>", "a later part", "the pull request checks, \`<path>\`", "the person", "before the inspection", and a closed row's \`closure:\` line opens with one of "ran \`<command>\` at \`<commit>\`", "recorded in \`<path>\`"`;
    await expect(recordBuild(place, standing, step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(`${held}. Owlery commits the stage's record only once ${ROWS_HOLD_UNTIL}`));
    expect([head(worktree), readFileSync(join(worktree, PLAN), "utf8")]).toEqual([code, planOf([""])]);
    const next: Standing = { ...standing, head: code };
    expect((await buildStage(place, next, step, baseAt(base))).shown).toContain(memoSaid(held, ROWS_HOLD_UNTIL));
    write(worktree, MEMO, memoOf(FREE_CLOSE, { answerer: "a later act, phase 1: the settle" }, { answerer: "before the inspection", closure: `ran \`make\` at \`${code.slice(0, 7)}\`: it passed` }));
    expect((await buildStage(place, next, step, baseAt(base))).shown).not.toContain("Owlery would not commit this stage's record");
    await recordBuild(place, next, step, { answer: "The phase is built.", builtBy: "s-1" });
    expect(newest(worktree)).toEqual(["chore: record phase 1 of the build", PLAN, MEMO, phaseRecord(1)]);
  });

  it("stops a phase whose stage removed the memo the branch held where it started, in the worktree or by a commit of its own, saying that a row is closed by its `state:` line; gives back the question of a stage that left no phase record with no read of the memo, and stops a stage that wrote its record and asks (A4, A6)", async () => {
    const { worktree, place, standing, step, code } = built(READING_MEMO);
    const removed = `the closing memo ${MEMO} was removed: the branch held it at ${standing.head.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo. ${MEMO_HOLDS}`;
    rmSync(join(worktree, MEMO));
    await expect(recordBuild(place, standing, step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(removed));
    expect(head(worktree)).toBe(code);
    git(worktree, "rm", "--quiet", "--cached", "--", MEMO);
    git(worktree, "commit", "--quiet", "-m", "chore: drop the closing memo");
    await expect(recordBuild(place, standing, step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(removed));
    const asked = `I cannot build past one question.\n\n${askBlock({ asks: "Which greeting?", grounds: "The frame names none." })}`;
    await expect(recordBuild(place, standing, step, { answer: asked, builtBy: "s-1" })).rejects.toThrow(new ChainStop(removed));
    rmSync(join(worktree, phaseRecord(1)));
    expect((await recordBuild(place, standing, step, { answer: asked, builtBy: "s-1" })).asks.map(({ asks }) => asks)).toEqual(["Which greeting?"]);
    expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe("chore: drop the closing memo");
  });

  it("stops the next build stage of the phase, read at the head an earlier stage's commit that removed the memo left, and names the removal in that stage's prompt, from the commits since the chain's base (A4, A5)", async () => {
    const { worktree, place, standing, step, base, code } = built(READING_MEMO);
    git(worktree, "rm", "--quiet", "--", MEMO);
    git(worktree, "commit", "--quiet", "-m", "chore: drop the closing memo");
    const dropped = head(worktree);
    const next: Standing = { ...standing, head: dropped };
    const removed = `the closing memo ${MEMO} was removed: the branch held it at ${code.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo`;
    expect((await buildStage(place, next, step, baseAt(base))).shown).toContain(memoSaid(removed));
    await expect(recordBuild(place, next, step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(`${removed}. ${MEMO_HOLDS}`));
    expect([head(worktree), status(worktree)]).toEqual([dropped, [`?? ${phaseRecord(1)}`]]);
  });

  it("stops the next build stage of a first phase where a commit of the plan alone stands after the commit that removed the memo, and names the removal in its prompt (A4, A5)", async () => {
    const { worktree, place, standing, step, base, code } = built(READING_MEMO);
    git(worktree, "rm", "--quiet", "--", MEMO);
    git(worktree, "commit", "--quiet", "-m", "chore: drop the closing memo");
    // A correction row or a fold commits the plan alone while the chain rests, and `phaseCommits` then takes that commit as the first phase's start.
    write(worktree, PLAN, `${readFileSync(join(worktree, PLAN), "utf8")}\nA correction row of the run.\n`);
    git(worktree, "add", "--", PLAN);
    git(worktree, "commit", "--quiet", "-m", "docs: correct the plan");
    const next: Standing = { ...standing, head: head(worktree) };
    const removed = `the closing memo ${MEMO} was removed: the branch held it at ${code.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo`;
    expect((await buildStage(place, next, step, baseAt(base))).shown).toContain(memoSaid(removed));
    write(worktree, "src/more.ts", "export {};\n");
    git(worktree, "add", "--", "src/more.ts");
    git(worktree, "commit", "--quiet", "-m", "feat: build more of the part");
    const more = head(worktree);
    await expect(recordBuild(place, next, step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(`${removed}. ${MEMO_HOLDS}`));
    expect([head(worktree), status(worktree)]).toEqual([more, [`?? ${phaseRecord(1)}`]]);
  });

  /** A base given by its name, as the daemon's chain hands a build its base (#1638): a branch the round block's target takes. */
  const BASE = "release/v0.12.0";
  const named = (commit: string): ChainBase => ({ named: BASE, commit, reads: BASE, branch: BASE });
  /** The sentence of a memo the branch held at `at` and the worktree holds none of. */
  const removedAt = (at: string): string => `the closing memo ${MEMO} was removed: the branch held it at ${at.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo`;
  /** Moves the base `BASE` by another work item's commit of `path`, which the branch `main` does not merge, and gives that commit. */
  const moveBase = (worktree: string, path: string, text: string): string => {
    git(worktree, "checkout", "--quiet", BASE);
    write(worktree, path, text);
    git(worktree, "add", "--", path);
    git(worktree, "commit", "--quiet", "-m", "feat: another work item merged into the base");
    const moved = head(worktree);
    git(worktree, "checkout", "--quiet", "main");
    return moved;
  };

  it("reads a build's memo from the commit the branch last shared with a base given by its name: a memo only the base's tip holds stops nothing, a removal while the tip holds the memo is named at the branch's commit, and a removal before a merge of the moved base still stops the next stage (#1638 A1, A2, A3)", async () => {
    // A1: the base's tip takes the work item's memo by a commit the branch has not merged, and the branch never held one.
    const never = built();
    git(never.worktree, "branch", BASE, never.base);
    const tip = moveBase(never.worktree, MEMO, READING_MEMO);
    const onName: Standing = { ...never.standing, base: BASE };
    expect((await buildStage(never.place, onName, never.step, named(tip))).shown).not.toContain("Owlery would not commit this stage's record");
    await recordBuild(never.place, onName, never.step, { answer: "The phase is built.", builtBy: "s-1" });
    expect(newest(never.worktree)).toEqual(["chore: record phase 1 of the build", PLAN, phaseRecord(1)]);
    // A2: the branch held the memo and removed it by a commit, while the base's tip takes the same memo.
    const removed = built(READING_MEMO);
    git(removed.worktree, "branch", BASE, removed.base);
    git(removed.worktree, "rm", "--quiet", "--", MEMO);
    git(removed.worktree, "commit", "--quiet", "-m", "chore: drop the closing memo");
    const dropped = head(removed.worktree);
    const held = moveBase(removed.worktree, MEMO, READING_MEMO);
    const next: Standing = { ...removed.standing, base: BASE, head: dropped };
    expect((await buildStage(removed.place, next, removed.step, named(held))).shown).toContain(memoSaid(removedAt(removed.code)));
    await expect(recordBuild(removed.place, next, removed.step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(`${removedAt(removed.code)}. ${MEMO_HOLDS}`));
    expect([head(removed.worktree), status(removed.worktree)]).toEqual([dropped, [`?? ${phaseRecord(1)}`]]);
    // A3: the branch removed its memo, then merged the base that another work item moved.
    const merged = built(READING_MEMO);
    git(merged.worktree, "branch", BASE, merged.base);
    git(merged.worktree, "rm", "--quiet", "--", MEMO);
    git(merged.worktree, "commit", "--quiet", "-m", "chore: drop the closing memo");
    const moved = moveBase(merged.worktree, "src/other.ts", "export const other = 1;\n");
    git(merged.worktree, "merge", "--quiet", "--no-ff", "--no-edit", BASE);
    const after: Standing = { ...merged.standing, base: BASE, head: head(merged.worktree) };
    expect((await buildStage(merged.place, after, merged.step, named(moved))).shown).toContain(memoSaid(removedAt(merged.code)));
    await expect(recordBuild(merged.place, after, merged.step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(`${removedAt(merged.code)}. ${MEMO_HOLDS}`));
  });

  it("names, whole, the commit the head last shared with a base given by its name as the start of a first phase with no commit of the plan alone, in the build's prompt, and by its first seven characters where the record commit finds no commit of the phase (#1638 A5)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const worktree = made.repo;
    const shared = head(worktree);
    git(worktree, "branch", BASE, shared);
    const moved = moveBase(worktree, "src/other.ts", "export const other = 1;\n");
    write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main"));
    for (const [file, text] of Object.entries(framedFiles(planOf([""])))) write(worktree, `${DIRECTORY}/${file}`, text);
    const at = commitAll(worktree, "chore: record the frame of the work item");
    write(worktree, phaseRecord(1), FOUND);
    const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
    const standing: Standing = { ...NOTHING, head: at, base: BASE, implementation: "crafter", phases: [{ phase: 1, open: true, commit: null }] };
    const step = { is: "build" as const, phase: 1, of: 1, last: true };
    expect((await buildStage(place, standing, step, named(moved))).shown).toContain(`\n- The phase starts after: \`${shared}\`\n`);
    await expect(recordBuild(place, standing, step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(`the phase holds no commit of the build after ${shared.slice(0, 7)}, where it starts`));
    expect([head(worktree), status(worktree)]).toEqual([at, [`?? ${phaseRecord(1)}`]]);
  });

  it("names in a build's prompt why the memo would stop the phase's record commit, and holds no such line where the memo reads or none stands (A5)", async () => {
    const { worktree, place, standing, step, base } = built();
    const prompt = async (): Promise<string> => (await buildStage(place, standing, step, baseAt(base))).shown;
    expect(await prompt()).not.toContain("Owlery would not commit this stage's record");
    write(worktree, MEMO, OLD_FORM_MEMO);
    expect(await prompt()).toContain(`\n- The closing memo: \`${MEMO}\`${memoSaid(OLD_FORM_SAYS)}`);
    write(worktree, MEMO, READING_MEMO);
    expect(await prompt()).not.toContain("Owlery would not commit this stage's record");
  });
});
