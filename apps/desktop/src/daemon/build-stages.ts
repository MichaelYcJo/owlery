// The stages that build a work item and read the build: a build stage of a
// phase, a review round and a fix pass, each with the prompt it is handed and
// the commit of the record it leaves, and the heavy runs a crafter's prompt
// names (`heavyRunsOf`), which the pass of a batch of line comments and the
// pass on a failure of a check name too (`comment-stages.ts`,
// `gate-failure-stages.ts`). The daemon's chain (`daemon-chain-run.ts#ChainRunSubject.runChain`) and the chain
// command (`chain-command.ts`) share them, and each record is committed
// through `stage-commit.ts#commitRecords`.
//
// The module runs no session and no command, keeps no stage and no ledger,
// and reads no stored work item: it is given a worktree, the work item's
// directory, the standing the order was read from and the answer. Each
// refusal is thrown as a `ChainStop`, with nothing written, unless the
// function says otherwise.
import { existsSync, lstatSync } from "node:fs";
import { basename, join, posix, relative } from "node:path";
import { type Ask, type StageRefusals, ROUND_PASS, asksOf, firstDifference, fixedCommitsHeld, passedRecord, roundRecordOf } from "./chain/answers";
import { BUILT_BY_TRAILER, CUT_STAGE_SUBJECT, PHASE_FOUND, PHASES_FOLDER, PLAN_FILE, buildSubject, isRecordSubject, phaseFile, FRAME_FILES, FRAME_FOLDER, ROUNDS_FOLDER, STAGE_QUESTIONS_SUBJECT, commentsPassSubject, failurePassSubject, fixPassSubject, roundFile } from "./chain/record-names";
import { buildPrompt, type StagePrompt, fixPassPrompt, type HeavyRuns, issueRecordPath, type LapsedRun, roundPrompt } from "./chain/prompts";
import { type ChainBase, mergeRecordsSince } from "./chain/standing";
import { ChainStop } from "./chain/says";
import { atSecond, chainsOf } from "./chain/finding-chains";
import { settledBefore } from "./chain/part-bounds";
import { recurrencesOf } from "./chain/recurrences";
import { type ReversalAnswered, type ReversalSaid, reversalsAnswered, reversalsSaid, withReversalsAnswered, withReversalsBack } from "./chain/reversal-answers";
import { type Standing, type Step, inFolder, readFrom } from "./chain/step";
import { stageRulingGrounds, unruledQuestions } from "./chain/stage-rulings";
import { type AddedBlock, addedBlocks, oneLine, readDecisionRecord, wordsAlone } from "./decision-record-text";
import { QUESTIONS_FILE, answeredRowsAlone } from "./frame-answers";
import { closingIn } from "./left-steps";
import { RECORD_FILE, ROUTING_FILE, changedRecord } from "./decision-record";
import { ISSUE_FILE } from "./issue-record";
import { gfmLines, stripped, walk } from "./markdown-walk";
import { isSessionId } from "./record-blocks";
import { writeRecordFile } from "./record-writer";
import { CHECK_INPUTS_KEY, defaultGateInput, fastChecksOf, heavyCommandsFrom, heavyInputsOf, testsReadingOf } from "./records-place";
import { repositoryFileText } from "./repository-file";
import { INSPECTION_FILE } from "./inspection-records";
import { FAILED_STAGE_SUBJECT } from "./stage-outcome";
import { AT_ONCE, CommitKept, type InTurn, type Place, commitRecords, memoStops, noChangeOutside } from "./stage-commit";
import { type MergeAfter, brought, mergesAfter, roundChanges } from "./round-commits";
import { mergeDrops } from "./merge-drops";
import { earlierRound } from "./merged-rounds";
import type { MergeDropped } from "./chain/merge-drops-lines";
import { workflowChanged } from "./workflow-choice";
import { branchedAt, commitNamed, diffBetween, fileAt, fileReadAt, filesAt, holdsCommit, lineCommits, lineCommitsOutside, lineSubjects, pathsBetween, uncommittedPaths, worktreeHead } from "./commit-reads";
import { git, gitIn } from "./worktree-git";

/**
 * What a caller gives a crafter's stage to run the command of `Tests
 * reading paths` with (`gate.ts#runListing`): the command line, the paths
 * it is given, each from the worktree's top, and the worktree it runs in;
 * it gives the code the command exited with, null where the command was
 * ended before it exited, and what it printed.
 */
export type Lists = (command: string, paths: readonly string[], worktree: string) => Promise<{ exitCode: number | null; output: string }>;

/** The stage a subject of Owlery's names where it is the subject of the commit that records a phase (`chain/record-names.ts#buildSubject`), a fix pass (`chain/record-names.ts#fixPassSubject`), the pass of a batch of line comments (`chain/record-names.ts#commentsPassSubject`) or the pass on a failure of a check (`chain/record-names.ts#failurePassSubject`), and null for any other subject. */
function stageRecorded(subject: string): HeavyRuns["since"]["stage"] {
  const [, phase] = /^chore: record phase (\d+) of the build$/u.exec(subject) ?? [];
  if (phase !== undefined && buildSubject(Number(phase)) === subject) return { phase: Number(phase) };
  const [, round] = /^chore: record the fix pass of round (\d+)$/u.exec(subject) ?? [];
  if (round !== undefined && fixPassSubject(Number(round)) === subject) return { round: Number(round) };
  const [, batch] = /^chore: record the fix pass of line comments, batch (\d+)$/u.exec(subject) ?? [];
  if (batch !== undefined && commentsPassSubject(Number(batch)) === subject) return { batch: Number(batch) };
  const [, failure] = /^chore: record the fix pass of failure (\d+) of a check$/u.exec(subject) ?? [];
  if (failure !== undefined && failurePassSubject(Number(failure)) === subject) return { failure: Number(failure) };
  return null;
}

/**
 * The newest building stage's end on the branch: the newest commit on the
 * head's own line after the commit it last shared with the base whose
 * subject is one Owlery writes for the record of a phase, of a fix pass,
 * of the pass of a batch of line comments or of the pass on a failure of a
 * check, with the stage it records. Where no such commit stands, as on a branch
 * built in a pane, it gives with no stage the commit where the branch left
 * its base: the first parent of the oldest commit on that line, or the
 * shared commit where the line holds none. Once the branch has merged its
 * base, the commit it last shared with the base is the base's merged tip,
 * so the first parent is what keeps the paths that merge brought among
 * those read. It is given where the two share more than one commit too, since
 * the heavy runs ask what this tree was not run with, and not whose work it
 * is. A merge on that line is one commit,
 * so a merge of the base is read as a commit after the stage it follows. The base is read as the
 * chain reads the branch against it, by `base.reads`, and not by
 * `Standing.base`, which names no commit once a branch of that name is gone. It throws a `ChainStop` where git names no commit the
 * head shares with it, so the stage starts no session.
 */
export async function runsSince(worktree: string, standing: Standing, base: ChainBase): Promise<HeavyRuns["since"]> {
  const fork = await branchedAt(worktree, standing.head, base.reads);
  if (fork === null) throw new ChainStop(`the branch and its base ${base.reads} share no commit, so no commit stands to read the heavy runs since`);
  const line = await lineSubjects(worktree, fork.commit, standing.head);
  for (const { commit, subject } of line) {
    const stage = stageRecorded(subject);
    if (stage !== null) return { commit, stage };
  }
  const oldest = line.at(-1);
  const left = oldest === undefined ? null : await commitNamed(worktree, `${oldest.commit}^`);
  return { commit: left ?? fork.commit, stage: null };
}

/**
 * The heavy runs a crafter's prompt names (`chain/prompts.ts#heavyRunsLines`),
 * read at the head: the records root's `config.json` as the head holds it, the
 * root being the folder that holds `threads/`, as
 * `chain/standing.ts#standingOf` reads it; the commit `runsSince` gives; for
 * each heavy command whose input `records-place.ts#heavyInputsOf` reads, the
 * paths git selects by its pathspecs between that commit and the head
 * (`commit-reads.ts#pathsBetween`), with every path outside the work item's
 * directory as the input where its entry did not read or git refuses a pathspec
 * of it, and the files the head holds in the folder of the work item's
 * directory named as the command; and, where `Tests reading paths` names a
 * command, what `lists` gives for the paths changed outside the work item's
 * directory since that commit, each line a file the worktree holds, once each.
 * The command is run once, and not where no such path changed. A command that
 * exits with a code other than 0, or is ended, names no file, and the block
 * quotes the first line it printed. The command of `Fast checks` is given
 * as that `config.json` names it (`records-place.ts#fastChecksOf`), and is
 * not run.
 */
export async function heavyRunsOf(worktree: string, standing: Standing, base: ChainBase, lists: Lists): Promise<HeavyRuns> {
  const directory = standing.directory.split("\\").join("/");
  const text = await fileAt(worktree, standing.head, posix.join(posix.dirname(posix.dirname(directory)), "config.json"));
  const heavy = heavyCommandsFrom(text);
  const { inputs, unread } = heavyInputsOf(text, heavy);
  const since = await runsSince(worktree, standing, base);
  const outside = defaultGateInput(directory);
  const runs: HeavyRuns["runs"][number][] = [];
  for (const { name, pathspecs, unread: why } of inputs) {
    let input = pathspecs ?? outside;
    let refused = why;
    let changed: string[];
    try {
      changed = await pathsBetween(worktree, since.commit, standing.head, input);
    } catch (error) {
      // A declaration git refuses costs a run and never skips one, as the broad gate's does (`chain/standing.ts#standingOf`).
      refused = `git refuses a pathspec of \`${name}\` of \`${CHECK_INPUTS_KEY}\` (${(error instanceof Error ? error.message : String(error)).split("\n")[0] ?? ""})`;
      input = outside;
      changed = await pathsBetween(worktree, since.commit, standing.head, input);
    }
    runs.push({ name, command: heavy[name] ?? "", input, changed, refused, files: await filesAt(worktree, standing.head, posix.join(directory, name)) });
  }
  const reading = testsReadingOf(text);
  let tests: HeavyRuns["tests"] = null;
  if (reading !== null && "unread" in reading) tests = reading;
  else if (reading !== null) {
    const asked = await pathsBetween(worktree, since.commit, standing.head, outside);
    if (asked.length === 0) tests = { command: reading.command, asked: 0, files: [], failed: null };
    else {
      const { exitCode, output } = await lists(reading.command, asked, worktree);
      const first = output.split("\n").find((line) => line.trim() !== "")?.trim() ?? "";
      if (exitCode === 0) {
        const files = [...new Set(output.split("\n").map((line) => line.trim()))].filter((path) => path !== "" && isFileIn(worktree, path));
        tests = { command: reading.command, asked: asked.length, files, failed: null };
      } else {
        const failed = exitCode === null ? `it was ended before it exited${first === "" ? "" : `, after it printed: ${first}`}` : `it exited with code ${String(exitCode)}${first === "" ? "" : `: ${first}`}`;
        tests = { command: reading.command, asked: asked.length, files: null, failed };
      }
    }
  }
  return { directory, since, runs, unread, tests, fast: fastChecksOf(text) };
}

/** Whether a path, from the worktree's top, names a plain file the worktree holds, through no link. */
function isFileIn(worktree: string, path: string): boolean {
  try {
    return lstatSync(join(worktree, path)).isFile();
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// A build stage.

/** The records of the work item's directory that a build does not write, as `recordBuild` reads them: whether a path from the worktree's top is one, for the phase built. */
export function notTheBuilds(path: string, directory: string, phase: number): boolean {
  const at = (...parts: string[]): string => [directory, ...parts].join("/").split("\\").join("/");
  const trail = at("trail");
  if (path === at(PHASES_FOLDER.split("\\").join("/"), phaseFile(phase))) return false;
  return [at(ROUTING_FILE), at(RECORD_FILE), at(ISSUE_FILE), ...FRAME_FILES.map((file) => at(FRAME_FOLDER, file)), at(INSPECTION_FILE)].includes(path) || inFolder(path, trail);
}

/**
 * The paths among `loose` that the person's words alone changed since `head`:
 * the record of decisions where it is `head`'s with such words and nothing
 * else (`decision-record-text.ts#wordsAlone`), and beside it the frame's
 * `questions.md` where it is `head`'s with the rows of those answers
 * (`frame-answers.ts#answeredRowsAlone`), as a commit of the words that was
 * refused leaves it. The person can give a word at any time, so it is no
 * change a build is refused over, and no draft of an earlier stage. Git is
 * asked only where the record is among the paths, and a read of it that fails
 * is thrown.
 */
async function wordPaths(worktree: string, directory: string, loose: readonly string[], head: string): Promise<string[]> {
  const at = (...parts: string[]): string => [directory, ...parts].join("/").split("\\").join("/");
  const [record, questions] = [at(RECORD_FILE), at(FRAME_FOLDER, QUESTIONS_FILE)];
  if (!loose.includes(record)) return [];
  const [committed, rows] = [await fileReadAt(worktree, head, record), await fileReadAt(worktree, head, questions)];
  try {
    const written = repositoryFileText(join(worktree, record)) ?? "";
    if (!wordsAlone(committed, written)) return [];
    return loose.includes(questions) && answeredRowsAlone(rows, repositoryFileText(join(worktree, questions)) ?? "", committed, written) ? [record, questions] : [record];
  } catch {
    // A file that does not read as plain text, or rows that do not read, are no word of the person's.
    return [];
  }
}

/** Why the worktree's changes no commit holds, but for the person's words (`wordPaths`), touch a record the build does not write, as the second half of a sentence, or null where they touch none: `buildStage` reads it before the session and `recordBuild` before its commit, so the two refuse the same paths with the same sentence. */
function looseRecords(loose: readonly string[], directory: string, phase: number): string | null {
  const touched = loose.filter((path) => notTheBuilds(path, directory, phase));
  return touched.length === 0 ? null : `the worktree holds a change no commit holds to a record the build does not write, at ${touched[0] ?? ""}${touched.length > 1 ? ` and ${String(touched.length - 1)} more` : ""}`;
}

/**
 * A phase's start and its commits up to `head`, read on `head`'s own line
 * (`commit-reads.ts#lineCommits`), so the commits every stage of the phase
 * made are read, one that failed or asked among them, and not those of the
 * stage alone. The start is Owlery's record commit of the nearest phase
 * before it that a commit closed: the commit after the one that phase's
 * Status cell names, which carries `chain/record-names.ts#buildSubject` of that
 * phase. Where no phase before it is so closed, the start is the newest commit
 * on that line after the base that changed `frame/plan.md` and no path outside
 * the work item's `frame/` folder, a fold's or a person's commit of the
 * plan, and `fork`, where the head the stage started from and the base went
 * apart (`forkOf`), where none did, whatever commit that changes a path
 * outside the work item's directory stands before it: a merge of the base,
 * or a person's commit of code, before the plan's last commit is no build.
 * A commit that changed the plan beside code or another record, such as the
 * frame's, which writes `routing.md` too, or a refused stage's, is no start
 * and stays among the phase's commits, where Owlery's own are left out by
 * their subjects, and one that the commit of its failed stage gave back is
 * none either. The phase's commits are the commits after the start or after the
 * head the stage's prompt named (`standing.head`), whichever stands earlier
 * on the line, to `head`, so a stage's own commit that changes the plan is
 * one of them though it is then the plan's newest, less Owlery's own: each
 * that carries a subject Owlery's record commits carry
 * (`chain/record-names.ts#isRecordSubject`) and changes no path outside the
 * directory, a ruling's during the build and the commit of the person's answers
 * among them. `buildStage` and `recordBuild` both read it. It throws a
 * `ChainStop` that names the plan's cell where the commit after the one it
 * names carries another subject or the line holds no such commit. A commit of
 * an earlier stage that changed a record the build does not write refuses
 * nothing here: the commit of that failed stage gave the head the record back.
 * A stage the daemon's end cut gets no such commit, and the chain stops over
 * one of its before it reads the step (`cut-stage-files.ts`).
 */
async function phaseCommits(worktree: string, standing: Standing, phase: number, head: string, fork: string): Promise<{ start: string; commits: { commit: string; subject: string; paths: string[] }[] }> {
  const inside = (path: string): boolean => inFolder(path, standing.directory);
  const line = await lineCommits(worktree, standing.base, head);
  const before = (standing.phases ?? []).filter((each) => each.phase < phase && each.commit !== null).at(-1);
  const plan = [standing.directory, FRAME_FOLDER, PLAN_FILE].join("/").split("\\").join("/");
  let at: number;
  if (before?.commit != null) {
    const named = before.commit;
    const closed = line.findIndex(({ commit }) => commit.startsWith(named));
    at = closed === -1 ? -1 : closed + 1;
    if (line[at]?.subject !== buildSubject(before.phase)) throw new ChainStop(`the Status cell of phase ${String(before.phase)} in ${plan} names \`${named}\`, and the branch's line holds no \`${buildSubject(before.phase)}\` right after it`);
  } else {
    // The newest commit that wrote the plan and nothing outside the frame's folder: a fold's, or a person's commit of the plan.
    const frame = [standing.directory, FRAME_FOLDER].join("/").split("\\").join("/");
    at = -1;
    // A commit of a stage's that failed, or was taken back, and that changes the plan gave it back as it stood before that stage's session, whose own commits of it since Owlery's commit before are then no start.
    let stood = -1;
    for (const [index, { subject, paths }] of line.entries()) {
      if (paths.includes(plan) && paths.every((path) => inFolder(path, frame))) at = index;
      if ([FAILED_STAGE_SUBJECT, CUT_STAGE_SUBJECT].includes(subject) && paths.includes(plan)) at = stood;
      if (isRecordSubject(subject) && paths.every(inside)) stood = at;
    }
  }
  // The stage's own commits, which `head` holds and the head its prompt named does not: none where the two are one, as before a session.
  const own = head === standing.head ? new Set<string>() : new Set((await lineCommits(worktree, standing.head, head)).map(({ commit }) => commit));
  const first = line.findIndex(({ commit }) => own.has(commit));
  const from = first === -1 ? at : Math.min(at, first - 1);
  const commits = line.slice(from + 1).filter(({ subject, paths }) => !(isRecordSubject(subject) && paths.every(inside)));
  return { start: at === -1 ? fork : (line[at]?.commit ?? fork), commits };
}

/**
 * The commit at which the head a build stage started from (`standing.head`)
 * and the chain's base went apart (`commit-reads.ts#branchedAt`), which the
 * stage's prompt and its record commit read alike: where they read the
 * closing memo, before the line from it to the worktree's head
 * (`stage-commit.ts#memoStops`), and the start of a phase with no closed
 * phase before it and no commit of the plan alone (`phaseCommits`). The base
 * the standing gives is a branch's name in the daemon's chain, whose tip can
 * hold a commit the branch never merged, and this commit holds nothing but
 * what the branch and the base both hold, by its whole hash: the commit they
 * last shared, or git's merge of them where they share more than one and git
 * makes it. Where git names none, it is the base as the standing gives it.
 */
async function forkOf(worktree: string, standing: Standing): Promise<string> {
  return (await branchedAt(worktree, standing.head, standing.base))?.commit ?? standing.base;
}

/**
 * A build stage's prompt (`chain/prompts.ts#buildPrompt`): the phase and the
 * plan's phases, the commit the phase starts after, which is the commit the
 * Status cell of the nearest phase before it that a commit closed names, and
 * the commit at which the stage's head and the chain's base went apart
 * (`forkOf`) for a phase with none before it, that same commit as where the
 * work item's own commits start, the records that stand, each
 * commit of the phase an earlier stage of it made (`phaseCommits`), and
 * each path of the worktree no commit holds, which an earlier stage of this
 * phase or the person may have left (`commit-reads.ts#uncommittedPaths`), but
 * for those the person's words alone changed (`wordPaths`), each question an earlier
 * stage of this phase asked that has its ruling, with that ruling and what
 * the person did with it, a reversal's words or a step taken, or the person's
 * own answer as the ruling, as the worktree's record of decisions holds them, why the work item's
 * closing memo would stop the phase's record commit, read at the head the
 * stage starts from, at the commit at which that head and the chain's
 * base went apart (`forkOf`) and at each commit on the branch's line since
 * (`stage-commit.ts#memoStops`), as `recordBuild` reads it, and the heavy runs its
 * change owes, read against the chain's base with `lists` (`heavyRunsOf`).
 * It throws a `ChainStop` before the prompt is built, so no session starts,
 * where such a path, the person's words left out, is a record the build does
 * not write, which `recordBuild` would refuse, and where `runsSince` finds no
 * commit the head shares with the base.
 */
export async function buildStage(place: Place, standing: Standing, step: Extract<Step, { is: "build" }>, base: ChainBase, lists: Lists): Promise<StagePrompt> {
  const { worktree, directory } = place;
  const all = (await uncommittedPaths(worktree)).sort();
  const words = await wordPaths(worktree, standing.directory, all, standing.head);
  const loose = all.filter((path) => !words.includes(path));
  const touched = looseRecords(loose, standing.directory, step.phase);
  if (touched !== null) throw new ChainStop(touched);
  const fork = await forkOf(worktree, standing);
  const { commits } = await phaseCommits(worktree, standing, step.phase, standing.head, fork);
  const before = (standing.phases ?? []).filter((each) => each.phase < step.phase && each.commit !== null).at(-1);
  const earlier = (standing.phases ?? []).filter((each) => each.phase < step.phase).map((each) => each.phase).filter((each) => existsSync(join(directory, PHASES_FOLDER, phaseFile(each))));
  const issue = (await fileAt(worktree, standing.head, issueRecordPath(standing.directory))) !== null;
  const { stageQuestions, decisions, steps, questions } = readDecisionRecord(repositoryFileText(join(directory, RECORD_FILE)) ?? "");
  const ruled = stageQuestions
    .filter(({ at }) => at.stage === "build" && at.number === step.phase)
    .flatMap((question) => {
      if (unruledQuestions({ stageQuestions: [question], decisions, steps, questions }).length > 0) return [];
      const opens = ({ grounds }: { grounds: string }): boolean => grounds.startsWith(stageRulingGrounds(question.id, ""));
      const rulings = [...decisions.filter(opens).map(({ id, decided, state }) => `decision ${String(id)}, "${decided}"${state.is === "reversed" ? `, which the person reversed: "${state.message}"` : ""}`), ...steps.filter(opens).map(({ id, does, state }) => `step ${String(id)}, ${state === "taken" ? "which the person has taken" : "left for the person"}, "${does}"`), ...questions.filter(opens).flatMap(({ id, state }) => (state.is === "answered" ? [`question ${String(id)}, which the person answered: "${state.answer}"`] : []))];
      return [{ asks: question.asks, ruling: rulings.join(" and ") }];
    });
  return buildPrompt({ ruled, worktree, directory: standing.directory, phase: step.phase, of: step.of, last: step.last, head: standing.head, base: standing.base, from: before?.commit ?? fork, fork, issue, decisions: existsSync(join(directory, RECORD_FILE)), gaps: existsSync(join(directory, "gaps.md")), memo: await memoStops(worktree, directory, { held: [standing.head, fork], started: standing.head }), earlier, commits: commits.map(({ commit, subject }) => ({ commit, subject })), drafts: loose, runs: await heavyRunsOf(worktree, standing, base, lists) });
}

/**
 * Reads what a crafter's build of a phase left and commits the phase's
 * records (`chain/record-names.ts#buildSubject`), with `AICD-Routing:`,
 * `AICD-Built-By:` with `builtBy`, and the rows of the calls the stage's rule
 * refused, where each of these holds: neither a commit of the stage's own
 * session, as the place gives what those changed (`stage-commit.ts#Place.back`),
 * nor a change no commit holds changed a record the build
 * does not write: `routing.md`, `decisions.md`, `issue.md`, the three files
 * of the frame, a file of `trail/` other than that phase's record, and
 * `inspection.md`, where a change that is the person's words alone
 * (`wordPaths`) is none and goes into the commit; `builtBy` is an id a verdict block can name
 * (`record-blocks.ts#isSessionId`); the worktree's head descends from the
 * head the prompt named; the phase holds a commit of its own after its
 * start, which an earlier stage of the phase may have made; the worktree
 * holds no change no commit holds outside the work item's directory; and
 * the phase's record `trail/phases/phase-<N>.md` stands as a plain file
 * that holds the heading `## What this phase found` where a renderer shows
 * it; and the work item's closing memo reads, or no memo stands in the
 * worktree, at the head the prompt named, at the commit at which that head
 * and the chain's base went apart (`forkOf`) or at a commit since, and no row
 * of it stops the commit (`stage-commit.ts#memoStops`), so a memo an earlier stage of
 * the phase removed by a commit is read as removed, whatever commit of the
 * plan stands after it.
 * In the worktree's turn, before the commit, the phase's
 * Status cell of `frame/plan.md` is written as the first eight characters,
 * between backticks, of the head the commit is made on
 * (`stage-commit.ts#StageRecords.cell`), and the commit holds the
 * plan and each path of the directory no commit holds. Where one check does
 * not hold it throws a `ChainStop` whose sentence says which, nothing is
 * committed, and what the stage left stays. The check of the records runs
 * first. Where it holds, the answer asks a question and the stage left no
 * phase record, nothing else is checked, and the same phase is owed again.
 * The daemon's chain, which gives the questions as the place's `left`, has
 * them committed alone, with each step the answer left, under
 * `chain/record-names.ts#STAGE_QUESTIONS_SUBJECT`. Where that phase's
 * builds asked each of them before in the same words and the orchestrator
 * ruled on it, the next build would run on the ruling this one had, so once
 * that commit stands it throws a `ChainStop` that names them and what the
 * person can do before the next start, whatever grounds they were asked on. A question on other grounds is then in the
 * commit with no ruling, which the next start asks for first. It gives the
 * questions otherwise, and those of a stage that wrote its record and asks.
 */
export async function recordBuild(place: Place, standing: Standing, step: Extract<Step, { is: "build" }>, given: { answer: string; builtBy: string | null; refused?: StageRefusals }, inTurn: InTurn = AT_ONCE): Promise<{ asks: Ask[] }> {
  const { worktree, directory } = place;
  const asks = asksOf(given.answer);
  const record = join(directory, PHASES_FOLDER, phaseFile(step.phase));
  const recordPath = relative(worktree, record);
  let text: string | null;
  try {
    text = repositoryFileText(record);
  } catch (error) {
    throw new ChainStop(`${recordPath} cannot be read: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}`);
  }
  const head = await worktreeHead(worktree);
  const fork = await forkOf(worktree, standing);
  const { start, commits } = await phaseCommits(worktree, standing, step.phase, head, fork);
  const changed = (place.back?.() ?? []).map(({ path }) => path);
  if (changed.length > 0) throw new ChainStop(`a commit of the phase changed a record the build does not write, at ${changed[0] ?? ""}${changed.length > 1 ? ` and ${String(changed.length - 1)} more` : ""}`);
  const inside = relative(worktree, directory);
  const loose = (await uncommittedPaths(worktree)).filter((path) => inFolder(path, inside)).sort();
  const words = await wordPaths(worktree, standing.directory, loose, head);
  const touched = looseRecords(loose.filter((path) => !words.includes(path)), standing.directory, step.phase);
  if (touched !== null) throw new ChainStop(touched);
  if (text === null && asks.length > 0) {
    if (place.left) {
      // Each question the record holds before this commit has its ruling: the order owes that before it owes a build.
      const { stageQuestions } = readDecisionRecord(repositoryFileText(join(directory, RECORD_FILE)) ?? "");
      const ruled = stageQuestions.filter(({ at }) => at.stage === "build" && at.number === step.phase).map((each) => each.asks);
      const words = asks.map((each) => oneLine(each.asks));
      const stops = words.every((each) => ruled.includes(each)) ? `it left no phase record and asked again what has its ruling already: ${words.map((each) => `"${each}"`).join(" and ")}. The rulings stand in ${relative(worktree, join(directory, RECORD_FILE))}. Before you start the chain again, press "Reverse" on a decision that does not fit, take a step left for you and press "Mark taken", or commit what the build lacks to the branch` : null;
      await commitRecords(place, [join(directory, RECORD_FILE)], STAGE_QUESTIONS_SUBJECT, { stops, owed: true }, inTurn);
      if (stops !== null) throw new ChainStop(stops);
    }
    return { asks };
  }
  if (given.builtBy === null || !isSessionId(given.builtBy)) throw new ChainStop("its session named no id a verdict block can name, and the phase's record commit names the session that built it");
  if (!(await holdsCommit(worktree, head, standing.head))) throw new ChainStop(`the worktree's head ${head.slice(0, 7)} does not descend from ${standing.head.slice(0, 7)}, the head its prompt named`);
  if (commits.length === 0) throw new ChainStop(`the phase holds no commit of the build after ${start.slice(0, 7)}, where it starts`);
  await noChangeOutside(worktree, directory);
  if (text === null) throw new ChainStop(`the build left no ${recordPath}`);
  const lines = gfmLines(text);
  const { kinds } = walk(lines);
  if (!lines.some((line, index) => kinds[index] === "live" && stripped(line) === PHASE_FOUND)) throw new ChainStop(`${recordPath} holds no heading \`${PHASE_FOUND}\``);
  const plan = join(directory, FRAME_FOLDER, PLAN_FILE);
  const files = [plan, ...loose.map((path) => join(worktree, path)).filter((file) => file !== plan)] as [string, ...string[]];
  await commitRecords(place, files, buildSubject(step.phase), { cell: { plan, phase: step.phase }, refused: given.refused, trailers: [`${BUILT_BY_TRAILER}: ${given.builtBy}`], memo: { held: [standing.head, fork], started: standing.head } }, inTurn);
  return { asks };
}

// ---------------------------------------------------------------------------
// A review round.

/**
 * A round's prompt (`chain/prompts.ts#roundPrompt`): the round's target, the
 * paths the reviewed commits changed and their diff. Round 1 reads the branch
 * from where it left its base (`commit-reads.ts#diffBetween`), and a verifying round the commits after the last
 * record's target, or after the commit the branch and its base last shared
 * where the base already holds that record (`chain/step.ts#readFrom`), which
 * the prompt then names. Where a merge or a commit of the base stands among those commits, the paths and
 * the diff are the changes of the commits of the branch's own and each
 * merge's resolution, with none of the content the base alone brought
 * (`round-commits.ts#roundChanges`), and the prompt names each merge whose
 * resolution changed a path, or cannot be read. Under each merge that
 * dropped a run of lines its merged side inserted, among the merges after
 * the last target or, for round 1, among those the branch holds since it
 * left its base, the prompt names each run and quotes the merge's message
 * (`droppedBy`, `chain/merge-drops-lines.ts#droppedLines`). The prompt also names each
 * file of the work item's workflow that the head changed since it left the
 * base (`workflow-choice.ts#workflowChanged`), each path of round 1's diff
 * and of that workflow at which the commits the branch and its base share
 * conflict, the
 * cleared inspection a later commit lapsed, where the head holds one
 * (`lapseOf`), the batches of the person's line comments the last round
 * record's target does not hold (`Standing.batchesAfter`), and the failure
 * records of the work item's checks whose `fixed` close that target does not
 * hold (`Standing.failuresAfter`), and the records of the merges of the base
 * the work item's crafter resolved that it does not hold
 * (`chain/standing.ts#mergeRecordsSince`).
 */
export async function roundStage(place: Place, standing: Standing, step: Extract<Step, { is: "round" }>, base: ChainBase): Promise<StagePrompt> {
  const { worktree } = place;
  const changed = await workflowChanged(worktree, place.directory, standing.head, base.reads);
  // The commits the base holds are none of the branch's own, read at the base's commit the standing was read with, and a base that names no commit leaves out none.
  const held = standing.baseHead;
  const merges = step.from === null ? [] : await mergesAfter(worktree, step.from, standing.head, held);
  // A base that took the last round's commits by a merge commit brings its later work with no merge of the branch's own among the commits after them.
  const own = step.from !== null && (merges.length > 0 || (await brought(worktree, step.from, standing.head, held)));
  const { paths, text, conflicts } = step.from === null || !own ? await diffBetween(worktree, step.from ?? base.reads, standing.head, step.from === null) : { ...(await roundChanges(worktree, step.from, standing.head, held, merges)), conflicts: [] };
  // Round 1 reads each merge the branch holds since it left its base for what it dropped, as its diff reads the branch from there, and a verifying round the merges after the last target (#825, row 14 of its plan's alternatives).
  const fork = step.from === null ? await branchedAt(worktree, standing.head, base.reads) : null;
  const read = step.from !== null ? merges : fork === null ? [] : await mergesAfter(worktree, fork.commit, standing.head, null);
  return roundPrompt({ round: step.round, worktree, directory: standing.directory, target: step.target, earlier: standing.rounds.map(({ round }) => round), part: standing.rounds.at(-1)?.shared, decisions: existsSync(join(place.directory, RECORD_FILE)), paths, diff: text, merges, dropped: await droppedBy(worktree, read), changed, conflicts: [...new Set([...conflicts, ...(changed?.conflicts ?? [])])], lapsed: await lapseOf(worktree, standing), batches: standing.batchesAfter, failures: standing.failuresAfter, merged: await mergeRecordsSince(worktree, standing.head, standing.directory, step.from) });
}

/**
 * What each merge of `merges` dropped (`merge-drops.ts#mergeDrops`), with
 * its commit's message, in their order, for a round's prompt
 * (`chain/merge-drops-lines.ts#droppedLines`). A merge whose resolution
 * changed no path, one git made alone, dropped nothing and is not read. It
 * throws git's words where the message of a merge cannot be read.
 */
async function droppedBy(worktree: string, merges: readonly MergeAfter[]): Promise<MergeDropped[]> {
  const dropped: MergeDropped[] = [];
  for (const { merge, paths, why } of merges) {
    if (paths.length === 0 && why === null) continue;
    const drops = await mergeDrops(worktree, merge);    dropped.push({ merge, message: await git(worktree, ["log", "-1", "--format=%B", merge]), drops });
  }
  return dropped;
}

/**
 * The cleared inspection a later commit lapsed, as a round's prompt names it
 * (`chain/prompts.ts#LapsedRun`): where the newest verdict block of the
 * inspection at the head clears (`Standing.clearedCommit`) and the head holds
 * that commit, its run, which is that block's place in the file, the commit,
 * and each commit after it on the head's own line that changed a path other
 * than the work item's closing records, or changed `decisions.md` otherwise
 * than in left steps alone (`left-steps.ts#closingIn`).
 * Null where no such verdict stands, where the head does not hold its commit,
 * and where no such commit follows it, so the inspection did not lapse.
 */
export async function lapseOf(worktree: string, standing: Pick<Standing, "clearedCommit" | "verdicts" | "head" | "directory">): Promise<LapsedRun | null> {
  const cleared = standing.clearedCommit;
  if (cleared === null || !(await holdsCommit(worktree, standing.head, cleared))) return null;
  const commits = await lineCommitsOutside(worktree, cleared, standing.head, closingIn(worktree, standing.directory));
  return commits.length === 0 ? null : { run: standing.verdicts.length, commit: cleared, commits };
}

/**
 * Writes a proofer's answer as its round's record: it takes the record from
 * the answer (`chain/answers.ts#roundRecordOf`), writes it unchanged to
 * `trail/rounds/round-<N>.md` and commits it, where the worktree's head is
 * still the round's target and the worktree holds no change outside the work
 * item's directory. Where one of those does not hold, or the reader refuses
 * the record, nothing is written. It gives the questions the answer asks
 * above its record (`chain/answers.ts#asksOf`), and an `asks:` block the reader
 * refuses is refused here as well.
 */
export async function recordRound(place: Place, standing: Standing, step: Extract<Step, { is: "round" }>, answer: string, refused?: StageRefusals, inTurn: InTurn = AT_ONCE): Promise<Ask[]> {
  const { worktree, directory } = place;
  const file = join(directory, ROUNDS_FOLDER, roundFile(step.round));
  const record = roundRecordOf(answer, { round: step.round, workItem: basename(directory), target: step.target, earlier: standing.rounds });
  // The record's reader refused a record that holds an `asks:` block, so each question stands above the record's heading.
  const asks = asksOf(answer);
  const head = await worktreeHead(worktree);
  if (head !== standing.head) throw new ChainStop(`the worktree's head moved during the round, from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)}, so the round read another tree than its target`);
  await noChangeOutside(worktree, directory);
  await commitRecords(place, [file], `chore: record review round ${String(step.round)}`, { texts: [[file, record]], refused }, inTurn);
  return asks;
}

// ---------------------------------------------------------------------------
// A fix pass.

/** The round record of a fix pass as the commit the order was read at holds it, which the pass's closes are placed in (`recordFixPass`), and an empty text where that commit holds none. */
export async function fixPassCommitted(place: Place, standing: Standing, step: Extract<Step, { is: "fix-pass" }>): Promise<string> {
  const file = join(place.directory, ROUNDS_FOLDER, roundFile(step.round));
  return (await fileAt(place.worktree, standing.head, relative(place.worktree, file))) ?? "";
}

/** The commit a fix pass's commits follow: the one the commits after the last round are read from (`chain/step.ts#readFrom`), and the head where no round stands. */
function passFrom({ rounds, head }: Pick<Standing, "rounds" | "head">): string {
  const last = rounds.at(-1);
  return last === undefined ? head : readFrom(last);
}

/** Whether the branch holds the record commit of a fix pass on that round's record (`chain/record-names.ts#fixPassSubject`), on the head's own line since the commit a pass's commits follow: what a pane's `fix-pass` reads for a second pass, since the command stores no stage. A pass whose answer changed no record left no such commit, and is none here. */
export async function passRecorded(worktree: string, standing: Pick<Standing, "rounds" | "head">, round: number): Promise<boolean> {
  return (await lineSubjects(worktree, passFrom(standing), standing.head)).some(({ subject }) => subject === fixPassSubject(round));
}

/**
 * A fix pass's prompt (`chain/prompts.ts#fixPassPrompt`), with each open
 * finding whose unit recurs, read from the round records the standing holds
 * (`chain/recurrences.ts#recurrencesOf`), each open finding at a chain's
 * second finding where no settlement of the part under review stands
 * (`chain/finding-chains.ts#atSecond`, `chain/part-bounds.ts#settledBefore`),
 * since after one the rounds of that part already stop fixing every
 * finding, the weighing of the round's open `should` findings and the
 * orchestrator's settlement of the round, each where one stands
 * (`Standing.weighings`, `Standing.settlements`), each path of the worktree
 * no commit holds but the record of decisions, which a fix pass the daemon's end cut
 * left (`commit-reads.ts#uncommittedPaths`), the heavy runs it owes read
 * against the chain's base (`heavyRunsOf`), the sentence the last pass on the
 * record stopped with where the daemon's chain gives one (`stopped`), why the
 * work item's closing memo would stop the pass's record commit, read at the
 * commits `recordFixPass` reads it at (`stage-commit.ts#memoStops`), and the
 * round record the pass's closes are placed in (`fixPassCommitted`). Before
 * it lists those paths it writes that round record over the worktree's where
 * a line of the worktree's differs from it or none stands
 * (`chain/answers.ts#firstDifference`), or where the index holds the record
 * otherwise than the worktree's head, as a cut between `git add` and
 * `git commit` of `worktree-stands.ts#commitPaths` leaves it, and then takes
 * the record's path out of the index again, so the index holds it as the
 * head does and a crafter's commit carries none of it. The order reads the
 * standing at the worktree's head before a pass, so that head holds the
 * record as `committed` does. Where it wrote the record back, the prompt
 * says so: the
 * worktree's round record is Owlery's alone to write, so a text of it no
 * commit holds is a pass's close blocks under an earlier build, or Owlery's
 * text of a pass whose record commit did not land, which the pass's recorder
 * would refuse as the pass's edit.
 */
export async function fixPassStage(place: Place, standing: Standing, step: Extract<Step, { is: "fix-pass" }>, base: ChainBase, lists: Lists, stopped: string | null = null): Promise<{ prompt: StagePrompt; committed: string }> {
  const committed = await fixPassCommitted(place, standing, step);
  const file = join(place.directory, ROUNDS_FOLDER, roundFile(step.round));
  const path = relative(place.worktree, file);
  const left = repositoryFileText(file);
  // A cut between `commitPaths`' `git add` and its commit leaves Owlery's text in the index as well as in the file.
  const staged = (await gitIn(place.worktree, ["diff", "--cached", "--quiet", "--", path])).failed;
  const rewritten = staged || left === null || firstDifference(committed, left) !== null;
  if (rewritten) {
    writeRecordFile(place.worktree, file, committed);
    await gitIn(place.worktree, ["reset", "--quiet", "--", path]);
  }
  // The person's words stand in the record of decisions until their commit, and are no draft of a stage's.
  const record = relative(place.worktree, join(place.directory, RECORD_FILE));
  const drafts = (await uncommittedPaths(place.worktree)).filter((path) => path !== record).sort();
  const weighed = standing.weighings.findLast(({ round }) => round === step.round) ?? null;
  const settled = standing.settlements.findLast(({ round }) => round === step.round) ?? null;
  // Read again from the committed records at each pass, in a daemon's chain and in a pane's alike, and kept nowhere.
  const recurring = recurrencesOf(standing.rounds, step.round, step.open);
  // An earlier part is asked of git only where a settlement stands that may be its own.
  const settles = settled !== null || (standing.settlements.length > 0 && settledBefore(standing.settlements, step.round, await earlierRound(place.worktree, standing)));
  const returning = !settles ? atSecond(chainsOf(standing.rounds, step.round, step.open, standing.directory)) : [];
  return { prompt: fixPassPrompt({ round: step.round, worktree: place.worktree, directory: standing.directory, open: step.open, recurring, returning, weighed, settled, reversals: step.reversals, drafts, stopped, rewritten, memo: await memoStops(place.worktree, place.directory, { held: [standing.head, passFrom(standing)], started: place.started ?? standing.head }), runs: await heavyRunsOf(place.worktree, standing, base, lists) }), committed };
}

/**
 * Commits the round record of a fix pass: `committed`, the record as it was
 * committed before the pass, with a close block placed for each `closes:`
 * block of the pass's answer (`chain/answers.ts#passedRecord`), with each
 * record of the work item's directory a pass writes that no commit holds, `gaps.md`, `changelog.md`, the files of
 * `frame/` and the shots of `screenshots/`, the records and shots the pass corrected or took again (`stage-commit.ts#commitRecords`, `corrected`), written in
 * the worktree's turn and committed where the worktree's head descends from
 * the head the order was read at (`standing.head`), so that a pass that
 * amended, rebased or reset a commit of the branch leaves no record committed
 * on the rewritten branch, the worktree holds no change outside the work
 * item's directory, no line of the record in the worktree differs from
 * `committed` (`chain/answers.ts#firstDifference`), since the pass edits no
 * line of it, the answer closes each finding once
 * and only one the record holds open, the reader refuses no line of the
 * written record, and each `fixed <commit>` names a commit the branch's head
 * holds and the round's target does not, which changed a path its finding's
 * `location:` or its close block's names, and the work item's closing memo
 * reads, or no memo stands in the worktree, at the head the order was read at,
 * at the round's target or at a commit since, and no row of it stops the
 * commit (`stage-commit.ts#memoStops`). The daemon's chain reads the order
 * before the pass; the chain command reads it after the pass, at the head the
 * pass left, so there the first check always holds. Where one does not hold,
 * nothing is written or committed. Where the record's commit is refused
 * after Owlery wrote its text, git or a hook refusing it among the causes,
 * and the daemon's chain keeps that commit, everything Owlery wrote stays in
 * the worktree, and it throws the `stage-commit.ts#CommitKept` that says the
 * chain's next start makes the commit again. Where none is kept, as in a
 * pane and where the run folder took no file, it writes `committed` back over
 * the worktree's record, as `fixPassStage` does before a pass, and takes what
 * it wrote of the reversals out of the record of decisions again
 * (`chain/reversal-answers.ts#withReversalsBack`), so the pass that hands back
 * its closes again answers them. It then throws a
 * `ChainStop` that gives git's first words, says that the record stands as
 * committed again, or names each file it could not write back with why,
 * and says that the pass hands back its closes again: in the daemon's chain
 * the next pass, and in a pane the same call with the answer's file. The record's commit carries what became of each decision the step gave as
 * reversed (`chain/reversal-answers.ts#reversalsAnswered`): `applied` with the
 * commit the answer names, or `returned` with why and with a step left for the
 * person, and nothing of one that stays `reversed`, for which the stage stays
 * owed. An answer whose blocks on the reversals do not read, or name a commit
 * the branch does not hold, is refused with nothing written, as a close is.
 * `second` says whether a pass on the round's record was recorded before this
 * one, and `named` which reversals the pass's prompt named, where that may be
 * fewer than the step gave. The commit holds the trailer
 * `AICD-Built-By:` with `builtBy`, where that is an id a verdict block can
 * name (`record-blocks.ts#isSessionId`): a later inspection reads the sessions
 * that built the work from that trailer. `written` runs once what became of the
 * reversals is written, before the commit. It gives what became of each
 * reversal the step gave, the questions the answer asks
 * (`chain/answers.ts#asksOf`) and the numbers of the findings the pass left
 * open, the last two of which the caller decides on: the record is committed either way.
 * `fails` gives that decision, the sentence the caller fails the pass with or
 * null, which the kept commit names as what follows it.
 */
export async function recordFixPass(
  place: Place,
  standing: Standing,
  step: Extract<Step, { is: "fix-pass" }>,
  given: { committed: string; answer: string; builtBy: string | null; second: boolean; named?: readonly number[] | null; refused?: StageRefusals; written?: () => void; fails?: (open: readonly number[], asks: readonly Ask[]) => string | null },
  inTurn: InTurn = AT_ONCE,
): Promise<{ asks: Ask[]; open: number[]; answered: ReversalAnswered[] }> {
  const { worktree, directory } = place;
  const file = join(directory, ROUNDS_FOLDER, roundFile(step.round));
  const target = passFrom(standing);
  const asks = asksOf(given.answer);
  const head = await worktreeHead(worktree);
  if (!(await holdsCommit(worktree, head, standing.head))) throw new ChainStop(`the worktree's head ${head.slice(0, 7)} does not descend from ${standing.head.slice(0, 7)}, the head the chain read before the pass`);
  await noChangeOutside(worktree, directory);
  const { text, closes, open } = passedRecord({ committed: given.committed, left: repositoryFileText(file), path: relative(worktree, file), answer: given.answer }, ROUND_PASS);
  await fixedCommitsHeld(worktree, closes, head, target);
  // What the pass says of each reversal is read before anything is written, and stands in the record the pass's commit holds, which the next round reads.
  const answered = await reversalsAnswered(worktree, given.answer, step.reversals, head, { asks: asks.length > 0, second: given.second, named: given.named ?? null });
  // The record's text the change was last given, and what it wrote there of the reversals, with the step beside each one returned.
  let wrote: { stood: string; reversals: ReversalSaid[]; blocks: AddedBlock[] } = { stood: "", reversals: [], blocks: [] };
  const change = (record: string): string => {
    const next = withReversalsAnswered(record, answered);
    wrote = { stood: record, reversals: reversalsSaid(record, next), blocks: addedBlocks(record, next) };
    return next;
  };
  const reversed = answered.length === 0 ? {} : { change, written: given.written };
  const trailers = given.builtBy !== null && isSessionId(given.builtBy) ? [`${BUILT_BY_TRAILER}: ${given.builtBy}`] : [];
  const path = relative(worktree, file);
  await inTurn(async () => {
    try {
      await commitRecords(place, [file], fixPassSubject(step.round), { texts: [[file, text]], ...reversed, owed: open.length > 0 || answered.some(({ became }) => became === "reversed"), stops: given.fails?.(open, asks) ?? null, refused: given.refused, trailers, corrected: true, memo: { held: [standing.head, target], started: place.started ?? standing.head } });
    } catch (error) {
      // A commit the daemon keeps is made again by the chain's next start, from the text as it stands.
      if (!(error instanceof ChainStop) || error instanceof CommitKept) throw error;
      // The worktree's round record is Owlery's alone to write, so where no commit of it is kept, as in a pane, its text the commit did not land is taken back.
      let stands = `${ROUND_PASS.record} at ${path} stands as committed again`;
      try {
        writeRecordFile(worktree, file, given.committed);
      } catch (refused) {
        stands = `Owlery could not write ${ROUND_PASS.record} at ${path} back as committed (${refused instanceof Error ? refused.message : String(refused)})`;
      }
      // The next pass writes only into a decision that stands `reversed`.
      if (wrote.reversals.length > 0) {
        const record = join(directory, RECORD_FILE);
        try {
          const { before, after } = changedRecord(directory, (stands) => {
            const back = withReversalsBack(stands, wrote.reversals, wrote.blocks);
            // A step taken out leaves the empty line above it, which alone is no change to leave in the worktree.
            return back.trimEnd() === wrote.stood.trimEnd() ? wrote.stood : back;
          });
          if (after !== before) writeRecordFile(worktree, record, after);
        } catch (refused) {
          stands = `${stands}, Owlery could not take what the pass said of a reversal out of ${relative(worktree, record)} (${refused instanceof Error ? refused.message : String(refused)})`;
        }
      }
      throw new ChainStop(`${error.message}; ${stands}, and the pass hands back its closes again: in the daemon's chain the next pass does, and in a pane the same call with the answer's file does once the cause is mended`);
    }
  });
  return { asks, open, answered };
}
