// What turns a stage's answer into a committed record of a work item, and
// what a stage is handed before it runs. The daemon's chain
// (`daemon-chain-run.ts#ChainRunSubject.runChain`), whose stages are headless sessions, and the chain
// command (`chain-command.ts`), which a pane's session calls with each role's
// answer, share it. So a record is written under one set of checks whoever ran
// the stage, and the daemon's reader of an inspection and the pull request check
// read the same records from both (docs/architecture.md, "Records are
// committed to the repository"). The daemon's creation of a work item from an
// issue calls it too, for the issue's record, its routing and its batch
// (`recordIssue`).
//
// The module runs no session and no command, keeps no stage and no ledger,
// and reads no stored work item: it is given a worktree, the work item's
// directory, the standing the order was read from and the answer. Each
// refusal is thrown as a `ChainStop`, with nothing written, unless the
// function says otherwise.
import { existsSync, lstatSync } from "node:fs";
import { basename, join, posix, relative } from "node:path";
import {
  type Ask,
  BUILT_BY_TRAILER,
  PHASE_FOUND,
  PHASES_FOLDER,
  PLAN_FILE,
  BEFORE_BUILD_SUBJECT,
  buildPrompt,
  buildSubject,
  isRecordSubject,
  phaseFile,
  EARLIER_BUILT_BY_TRAILER,
  ROUTING_TRAILER,
  type ChainBase,
  ChainStop,
  DESIGN_FILE,
  FRAME_FILES,
  FRAME_FOLDER,
  FRAME_SUBJECT,
  type Fold,
  GATE_SUBJECT,
  type OrchestratorRoute,
  REFUSALS_FILE,
  ROUNDS_FOLDER,
  ROUTE_SUBJECT,
  type StagePrompt,
  type StageRefusals,
  type Standing,
  type RouteAnswer,
  type Step,
  VERDICT_SUBJECT,
  asksOf,
  dayOf,
  fixPassPrompt,
  fixPassRecord,
  fixPassSubject,
  type HeavyRuns,
  fixedCommitsHeld,
  frameFoot,
  framePrompt,
  inFolder,
  issueRecordPath,
  judgedRoutingText,
  lookStep,
  modelQuestions,
  refusalsText,
  reframePrompt,
  reframeSubject,
  roundFile,
  roundPrompt,
  roundRecordOf,
  routePrompt,
  routeQuestion,
  routingText,
  inspectionPrompt,
  stepOwed,
} from "./chain";
import type { ModelChoice, StageName } from "../shared/stage-models";
import { type DecisionRecord, RECORD_FILE, ROUTING_FILE, changedRecord, readDecisionRecord, routeRows, withApplied, withBatchQuestion, withNoBatch, withStep, workItemDirectories, writeRecord } from "./decision-record";
import { ISSUE_FILE, issueRecordText } from "./issue-record";
import { withClosed } from "./plan-record";
import type { RouteModels } from "./stage-models";
import type { PickedIssue } from "./issues";
import { THE_SESSION, gfmLines, isSessionId, stripped, walk } from "./record-blocks";
import { writeRecordFile } from "./record-writer";
import { CHECK_INPUTS_KEY, defaultGateInput, heavyCommandsFrom, heavyInputsOf, readRecordsPlace, rootOf, testsReadingOf } from "./records-place";
import { repositoryFileText } from "./repository-file";
import { GATE_FILE, INSPECTION_FILE, type Verdict, gateText, inspectionText, readInspection, sectionOf } from "./inspection-records";
import { type CommitBounds, changedOutside, commitNamed, commitPaths, diffBetween, fileAt, filesAt, holdsCommit, lineCommits, lineSubjects, pathsBetween, sharedCommit, slugFor, trailerValues, uncommittedPaths, worktreeHead } from "./worktrees";

/** Where a work item's records are written: its worktree, the branch the worktree is on, and the work item's directory, a folder of the worktree; and the bounds of each commit made there (`worktrees.ts#commitPaths`), the default limit and no signal where none are given. */
export interface Place {
  worktree: string;
  branch: string;
  directory: string;
  bounds?: CommitBounds;
  /** A change of the work item's record of decisions that the stage's commit carries: the steps its answer left for the person and the mark of its edit of an ignored `.env` file (`daemon-chain-stage.ts#ChainStageSubject.runStage`). */
  left?: RecordChange | null;
}

/** A change of the text of a work item's record of decisions. */
export type RecordChange = (text: string) => string;

/**
 * Runs what writes or commits in a worktree in its turn. The daemon gives its
 * queue of the worktree's commits, so a record's commit follows every commit
 * of a person's word that was asked for there. The chain command gives none,
 * and the act then runs at once: nothing else of its process commits.
 */
export type InTurn = <T>(act: () => Promise<T>) => Promise<T>;

/**
 * What a caller gives a crafter's stage to run the command of `Tests
 * reading paths` with (`gate.ts#runListing`): the command line, the paths
 * it is given, each from the worktree's top, and the worktree it runs in;
 * it gives the code the command exited with, null where the command was
 * ended before it exited, and what it printed.
 */
export type Lists = (command: string, paths: readonly string[], worktree: string) => Promise<{ exitCode: number | null; output: string }>;

/** The stage a subject of Owlery's names where it is the subject of the commit that records a phase (`chain.ts#buildSubject`) or a fix pass (`chain.ts#fixPassSubject`), and null for any other subject. */
function stageRecorded(subject: string): { phase: number } | { round: number } | null {
  const [, phase] = /^chore: record phase (\d+) of the build$/u.exec(subject) ?? [];
  if (phase !== undefined && buildSubject(Number(phase)) === subject) return { phase: Number(phase) };
  const [, round] = /^chore: record the fix pass of round (\d+)$/u.exec(subject) ?? [];
  if (round !== undefined && fixPassSubject(Number(round)) === subject) return { round: Number(round) };
  return null;
}

/**
 * The newest building stage's end on the branch: the newest commit on the
 * head's own line after the commit it last shared with the base whose
 * subject is one Owlery writes for the record of a phase or of a fix pass,
 * with the stage it records. Where no such commit stands, as on a branch
 * built in a pane, it gives with no stage the commit where the branch left
 * its base: the first parent of the oldest commit on that line, or the
 * shared commit where the line holds none. Once the branch has merged its
 * base, the commit it last shared with the base is the base's merged tip,
 * so the first parent is what keeps the paths that merge brought among
 * those read. A merge on that line is one commit, so a merge of the base is
 * read as a commit after the stage it follows. The base is read as the
 * chain reads the branch against it, by `base.reads`, and not by the name
 * round 1's record gives (`Standing.base`), which names no commit once that
 * branch is gone. It throws a `ChainStop` where git names no commit the
 * head shares with it, so the stage starts no session.
 */
export async function runsSince(worktree: string, standing: Standing, base: ChainBase): Promise<HeavyRuns["since"]> {
  const fork = await sharedCommit(worktree, standing.head, base.reads);
  if (fork === null) throw new ChainStop(`the branch and its base ${base.named} share no commit, so no commit stands to read the heavy runs since`);
  const line = await lineSubjects(worktree, fork, standing.head);
  for (const { commit, subject } of line) {
    const stage = stageRecorded(subject);
    if (stage !== null) return { commit, stage };
  }
  const oldest = line.at(-1);
  const left = oldest === undefined ? null : await commitNamed(worktree, `${oldest.commit}^`);
  return { commit: left ?? fork, stage: null };
}

/**
 * The heavy runs a crafter's prompt names (`chain.ts#heavyRunsLines`), read
 * at the head: the records root's `config.json` as the head holds it, the
 * root being the folder that holds `threads/`, as `chain.ts#standingOf`
 * reads it; the commit `runsSince` gives; for each heavy command whose input
 * `records-place.ts#heavyInputsOf` reads, the paths git selects by its
 * pathspecs between that commit and the head (`worktrees.ts#pathsBetween`),
 * with every path outside the work item's directory as the input where its
 * entry did not read or git refuses a pathspec of it, and the files the head
 * holds in the folder of the work item's directory named as the command;
 * and, where `Tests reading paths` names a command, what `lists` gives for
 * the paths changed outside the work item's directory since that commit,
 * each line a file the worktree holds, once each. The command is run once,
 * and not where no such path changed. A command that exits with a code
 * other than 0, or is ended, names no file, and the block quotes the first
 * line it printed.
 */
async function heavyRunsOf(worktree: string, standing: Standing, base: ChainBase, lists: Lists): Promise<HeavyRuns> {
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
      // A declaration git refuses costs a run and never skips one, as the broad gate's does (`chain.ts#standingOf`).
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
  return { directory, since, runs, unread, tests };
}

/** Whether a path, from the worktree's top, names a plain file the worktree holds, through no link. */
function isFileIn(worktree: string, path: string): boolean {
  try {
    return lstatSync(join(worktree, path)).isFile();
  } catch {
    return false;
  }
}

const AT_ONCE: InTurn = (act) => act();

/**
 * Makes one commit of a chain in a work item's worktree: it runs `write`,
 * applies the place's `left` to the record of decisions, written into the
 * file only where it changes it, appends one row to `trail/refusals.md` for each call the stage's role's
 * rule refused (`chain.ts#refusalsText`), then commits the files given, each
 * a file of the work item's directory, with the work item's record of
 * decisions and its refusals where each stands, together and nothing else
 * (`worktrees.ts#commitPaths`) under the place's bounds, with the subject given, the trailer
 * `IADD-Routing:` that names the directory, and below it each trailer the
 * stage gives. It throws a `ChainStop` with what a write refused, or with
 * git's first words where the commit failed, a hook's refusal among them:
 * the files then stand written and not committed.
 */
export function commitRecords(place: Place, files: readonly [string, ...string[]], subject: string, stage: { write?: () => void; refused?: StageRefusals; trailers?: readonly string[] } = {}, inTurn: InTurn = AT_ONCE): Promise<void> {
  const { worktree, branch, directory, bounds } = place;
  return inTurn(async () => {
    const record = join(directory, RECORD_FILE);
    const refusals = join(directory, REFUSALS_FILE);
    try {
      stage.write?.();
      if (place.left) {
        const changed = changedRecord(directory, place.left);
        if (changed.after !== changed.before) writeRecordFile(worktree, record, changed.after);
      }
      if (stage.refused !== undefined && stage.refused.calls.length > 0) writeRecordFile(worktree, refusals, refusalsText(repositoryFileText(refusals), basename(directory), stage.refused));
    } catch (error) {
      throw new ChainStop(error instanceof Error ? error.message : String(error));
    }
    const [first, ...others] = [...new Set([...files, ...[record, refusals].filter((file) => existsSync(file))])].map((file) => relative(worktree, file));
    try {
      await commitPaths(worktree, branch, [first ?? "", ...others], subject, [`${ROUTING_TRAILER}: ${basename(directory)}`, ...(stage.trailers ?? [])], bounds);
    } catch (error) {
      const [said] = (error instanceof Error ? error.message : String(error)).split("\n");
      throw new ChainStop(`${relative(worktree, files[0])} was written and not committed: ${said ?? ""}`);
    }
  });
}

/** Throws a `ChainStop` where the worktree holds a change no commit holds, or an untracked file, outside the work item's directory. */
export async function noChangeOutside(worktree: string, directory: string): Promise<void> {
  const inside = relative(worktree, directory);
  const loose = (await uncommittedPaths(worktree)).filter((path) => !inFolder(path, inside));
  if (loose.length > 0) throw new ChainStop(`the worktree holds a change no commit holds outside the work item's directory, at ${loose[0] ?? ""}${loose.length > 1 ? ` and ${String(loose.length - 1)} more` : ""}`);
}

/** Why a broad gate cannot run on the worktree as the head's tree, as the second half of a sentence, or null where it can: the worktree holds a change no commit holds, or an untracked file, outside the work item's directory. */
export async function looseOutside(worktree: string, directory: string): Promise<string | null> {
  try {
    await noChangeOutside(worktree, directory);
    return null;
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    return error.message;
  }
}

// ---------------------------------------------------------------------------
// The batch: the questions for the person of a work item handed over from an
// issue, which the step before its build writes in its own commit.

/** Whether a record holds its batch: a question asked in the batch, open or answered, or the block of a batch that held none. */
function holdsBatch(record: DecisionRecord): boolean {
  return record.noBatch !== null || record.questions.some((question) => question.asked === "batch");
}

/** The grounds of the batch a creation writes where the routing declares the route and names no framer. The routing's rows may hold the person's answer in the form, the rows a creation writes where its client sent no route, or a picked branch's own, so the grounds name the routing and no one who chose it. */
export const CHOSEN_NO_BATCH = "The routing declares the work item's route, and the route runs no design stage.";

/** The grounds of the batch a frame writes where the framer left no question for the person and no judgment of the route stands. */
export const FRAMED_NO_BATCH = "The framer left no question for the person, and the routing holds no judgment of the route to ask about.";

/** The grounds of the batch the daemon writes before the first stage that builds, where the records owed no step that writes one (`recordNoBatch`). */
export const BEFORE_BUILD_NO_BATCH = "No step before the build asked the person: the records owed no judgment of the route and no frame.";

/**
 * Writes the batch of a work item of a request whose records owe no step
 * that writes one, the judgment of a route left to the orchestrator and the
 * frame, before its first stage that builds: the block `batch: none` with
 * `BEFORE_BUILD_NO_BATCH` (`decision-record.ts#withNoBatch`), into the
 * directory's `decisions.md` as the worktree holds it, in a new record where
 * none stands, through the writer of a work item's records in the
 * worktree's turn, and a commit of that file alone (`commitRecords`) with
 * `chain.ts#BEFORE_BUILD_SUBJECT`. The work item then holds its batch, so it waits
 * only for the answers its request's other work items hold, and holds none
 * of them. A record that stands and cannot be read, one that holds a batch
 * by then, which the writer refuses, and a commit that fails throw a
 * `ChainStop`, with nothing committed.
 */
export async function recordNoBatch(place: Place, inTurn: InTurn = AT_ONCE): Promise<void> {
  const write = (): void => void writeRecord(place.worktree, place.directory, (text) => withNoBatch(text, BEFORE_BUILD_NO_BATCH));
  await commitRecords(place, [join(place.directory, RECORD_FILE)], BEFORE_BUILD_SUBJECT, { write }, inTurn);
}

/** The values a `Who can answer` cell of `frame/questions.md` takes, as the framer's form gives them. */
const ANSWERERS = ["a person", "a measurement", "the work"] as const;

/** The columns of the table of `frame/questions.md` the batch reads, by their heads. */
const QUESTION_COLUMNS = ["Question", "Who can answer", "Options & what each implies", "Default until answered", "Status"] as const;

/** The cells of a table's row, a line that opens with `|`, split at each `|` not written `\|`, with the white space at each cell's ends removed and each `\|` read as `|`. */
function cellsOf(line: string): string[] {
  const inner = stripped(line).replace(/^\|/u, "").replace(/(?<!\\)\|$/u, "");
  return inner.split(/(?<!\\)\|/u).map((cell) => stripped(cell).replaceAll("\\|", "|"));
}

/**
 * The open rows a person answers in the tables of a `frame/questions.md`,
 * each with its `Question`, `Options & what each implies` and `Default until
 * answered` cells. A table is one whose head, a line a renderer shows
 * (`record-blocks.ts#walk`), holds a `Who can answer` cell; its rows are the
 * lines that open with `|` after its delimiter line. It throws, naming the
 * 1-based line, where such a head lacks a column the batch reads, where a
 * row holds another count of cells than its head, and where a row's `Who can
 * answer` cell holds none of the form's three values.
 */
function personRows(questions: string): { question: string; options: string; fallback: string }[] {
  const lines = gfmLines(questions);
  const { kinds } = walk(lines);
  const rows: { question: string; options: string; fallback: string }[] = [];
  for (let at = 0; at < lines.length; at += 1) {
    const line = lines[at] ?? "";
    if (kinds[at] !== "live" || !stripped(line).startsWith("|")) continue;
    const head = cellsOf(line);
    if (!head.includes("Who can answer")) continue;
    const column = (name: (typeof QUESTION_COLUMNS)[number]): number => {
      const index = head.indexOf(name);
      if (index < 0) throw new Error(`line ${String(at + 1)} heads a table of questions with no \`${name}\` column`);
      return index;
    };
    const [question, who, options, fallback, status] = QUESTION_COLUMNS.map(column) as [number, number, number, number, number];
    // The delimiter line follows the head, and each line after it that opens with `|` is a row.
    let row = at + 2;
    for (; row < lines.length && kinds[row] === "live" && stripped(lines[row] ?? "").startsWith("|"); row += 1) {
      const cells = cellsOf(lines[row] ?? "");
      if (cells.length !== head.length) throw new Error(`line ${String(row + 1)} holds ${String(cells.length)} cells, and the table's head ${String(head.length)}`);
      const answerer = cells[who] ?? "";
      if (!(ANSWERERS as readonly string[]).includes(answerer)) throw new Error(`line ${String(row + 1)} answers \`Who can answer\` with ${answerer === "" ? "nothing" : `\`${answerer}\``}, and the cell takes \`a person\`, \`a measurement\` or \`the work\``);
      if (answerer === "a person" && cells[status] === "open") rows.push({ question: cells[question] ?? "", options: cells[options] ?? "", fallback: cells[fallback] ?? "" });
    }
    at = row - 1;
  }
  return rows;
}

/**
 * The record of decisions with the batch a design stage leaves, from the
 * record's text, the text of `frame/questions.md` and the routing the head
 * holds, or null where the record holds its batch already. It appends a
 * question of the batch (`decision-record.ts#withBatchQuestion`) for each
 * open row a person answers in the table of `frame/questions.md`
 * (`personRows`): what the `Question` cell asks, the `Options & what each
 * implies` cell as its grounds, or the `Question` cell where that one is
 * empty, by `framer`, with one option, `Default`, which implies the `Default
 * until answered` cell and is the default. It then appends the route
 * question where the routing holds a judgment of a route left to the
 * orchestrator (`chain.ts#routeQuestion`), and after it a question of a
 * model for each recommendation the judged block holds
 * (`chain.ts#modelQuestions`), and where it appended none of them,
 * the block `batch: none` with `FRAMED_NO_BATCH`. It throws what
 * `personRows` throws, what `chain.ts#modelQuestions` throws for a
 * `recommends:` line that does not read, and what the writers throw.
 */
export function batchAtFrame(record: string, questions: string, routing: string): string | null {
  if (holdsBatch(readDecisionRecord(record))) return null;
  let next = record;
  for (const row of personRows(questions)) next = withBatchQuestion(next, { asks: row.question, grounds: row.options === "" ? row.question : row.options, by: "framer", options: [{ label: "Default", implies: row.fallback }], default: "Default" });
  const route = routeQuestion(routing);
  if (route !== null) for (const question of [route, ...modelQuestions(routing)]) next = withBatchQuestion(next, question);
  return next === record ? withNoBatch(record, FRAMED_NO_BATCH) : next;
}

/**
 * The work item's directory in a worktree, for a chain: the one whose
 * `routing.md` names the branch. Where none does, it makes one,
 * `<root>/threads/<seconds>-<slug>/`, from the clock given in whole seconds
 * and the slug of the branch's last part, writes its `routing.md`
 * (`chain.ts#routingText`), with the `Automation` row where an answer is
 * given, the rows of the person's route where `route` gives one, with the
 * person's grounds in *Why this way* where `grounds` gives them, as a change
 * in the work item's view does (`daemon-route.ts#RouteSubject.commitRouteChange`), and the
 * `Models` row where `models` holds a stage, through the writer of a work
 * item's records and commits that file alone, under the bounds given, so
 * the first round's target holds it. It throws a `ChainStop` where two
 * directories name the branch, where the worktree holds no records root,
 * where the new directory's name is taken, and what the writer and the
 * commit throw. A directory whose routing does not read
 * as naming the branch, as for a branch's name with a `|` in it, is found by
 * no later step, and the chain then stops on the taken name.
 */
export async function declaredDirectory(worktree: string, branch: string, now: number, inTurn: InTurn = AT_ONCE, automation: "yes" | "no" | null = null, bounds: CommitBounds = {}, route: RouteAnswer | null = null, models: ReadonlyMap<StageName, ModelChoice> = new Map(), grounds: string | null = null): Promise<string> {
  const directories = workItemDirectories(worktree, branch);
  const [found] = directories;
  if (directories.length > 1) throw new ChainStop(`two directories of the worktree's records name the branch ${branch}`);
  if (found !== undefined) return found;
  const root = rootOf(worktree);
  if (root === null) throw new ChainStop("the worktree holds no place for work records");
  const { name, directory } = newDirectory(worktree, root, branch, now);
  const file = join(directory, ROUTING_FILE);
  // The day as the person's own clock has it, which is the day the chain first started.
  const text = routingText(name, branch, dayOf(now), automation, route, null, models, grounds);
  await commitRecords({ worktree, branch, directory, bounds }, [file], "chore: declare the work item's routing", { write: () => writeRecordFile(worktree, file, text) }, inTurn);
  return directory;
}

/** A new directory of the root's `threads/` for the branch, `<seconds>-<slug>` from the clock given and the slug of the branch's last part. It throws a `ChainStop` where the name is taken. */
function newDirectory(worktree: string, root: string, branch: string, now: number): { name: string; directory: string } {
  const name = `${String(Math.floor(now / 1000))}-${slugFor(branch.slice(branch.lastIndexOf("/") + 1)) || "work-item"}`;
  const directory = join(worktree, root, "threads", name);
  if (existsSync(directory)) throw new ChainStop(`${relative(worktree, directory)} stands already, and its routing names another branch`);
  return { name, directory };
}

/**
 * Writes the record of the issue a work item is made from into the work
 * item's directory in its worktree, and commits it, at the work item's
 * creation (`Daemon`'s `createWorkItem`). Where no directory names the
 * branch, it makes one, `<root>/threads/<seconds>-<slug>/` as
 * `declaredDirectory` names one, with a `routing.md` (`chain.ts#routingText`)
 * of the person's answer on the route where `route` gives one, and of the
 * issue, with the framer and the crafter in its rows where `handedOver`
 * says a hand-over made the work item, beside the `issue.md`
 * (`issue-record.ts#issueRecordText`). Where one
 * names it, as for a branch the person picked, it writes `issue.md` there,
 * and the routing that stands there holds the route. Where that routing, the
 * one written or the one that stands, holds no `route` block that leaves the
 * route to the orchestrator and no `Planning` row that reads `framer`, and
 * the directory's `decisions.md` holds no batch, it writes the block
 * `batch: none` there with `CHOSEN_NO_BATCH` (`decision-record.ts#withNoBatch`),
 * in a new record where none stands: the work item's batch is then written,
 * and holds no question. A route left to the orchestrator writes its batch
 * with its judgment (`recordRouteJudgment`), and a routing that names a
 * framer with its frame (`recordFrame`).
 * It commits the files it wrote together and nothing else, on the branch,
 * with the trailer `IADD-Routing:` that names the directory, under the bounds
 * given (`worktrees.ts#commitPaths`), and gives the directory. It throws,
 * with a sentence, where the worktree holds no records root, where two
 * directories name the branch, where the directory holds an `issue.md`
 * already, where the new directory's name is taken, where a write is
 * refused or the record of decisions that stands cannot be read, and where
 * the commit fails, with git's first words, a hook's
 * among them: the files then stand written and not committed, and the
 * caller removes the worktree.
 */
export async function recordIssue(worktree: string, branch: string, issue: PickedIssue, now: number, bounds: CommitBounds = {}, route: RouteAnswer | null = null, handedOver = false): Promise<string> {
  const root = rootOf(worktree);
  if (root === null) throw new ChainStop("the worktree holds no place for work records");
  const directories = workItemDirectories(worktree, branch);
  if (directories.length > 1) throw new ChainStop(`two directories of the worktree's records name the branch ${branch}`);
  const [found] = directories;
  const made = found === undefined ? newDirectory(worktree, root, branch, now) : null;
  const directory = found ?? made?.directory ?? "";
  const record = join(directory, ISSUE_FILE);
  if (existsSync(record)) throw new ChainStop(`${relative(worktree, record)} stands already, so the work item carries an issue, and it takes no second one`);
  const files: [string, string][] = [...(made === null ? [] : [[join(directory, ROUTING_FILE), routingText(made.name, branch, dayOf(now), null, route, issue.number, new Map(), null, handedOver)] as [string, string]]), [record, issueRecordText(issue, now)]];
  const written = files.map(([file]) => file);
  try {
    for (const [file, text] of files) writeRecordFile(worktree, file, text);
    const rows = routeRows(repositoryFileText(join(directory, ROUTING_FILE)) ?? "");
    if (rows !== null && rows.left === null && rows.planning !== "framer") {
      // The record a picked branch holds stays as it is where it holds its batch already.
      writeRecord(worktree, directory, (text) => {
        if (holdsBatch(readDecisionRecord(text))) return text;
        written.push(join(directory, RECORD_FILE));
        return withNoBatch(text, CHOSEN_NO_BATCH);
      });
    }
  } catch (error) {
    throw new ChainStop(error instanceof Error ? error.message : String(error));
  }
  const [first, ...others] = written.map((file) => relative(worktree, file));
  const subject = made === null ? `chore: record issue #${String(issue.number)}, which the work item is made from` : `chore: declare the routing of the work item made from issue #${String(issue.number)}, and record the issue`;
  try {
    await commitPaths(worktree, branch, [first ?? "", ...others], subject, [`${ROUTING_TRAILER}: ${basename(directory)}`], bounds);
  } catch (error) {
    const [said] = (error instanceof Error ? error.message : String(error)).split("\n");
    throw new ChainStop(`the commit of the issue's record failed: ${said ?? ""}`);
  }
  return directory;
}

// ---------------------------------------------------------------------------
// The orchestrator's judgment of a route left to it.

/**
 * The prompt of the orchestrator's judgment of a route left to it
 * (`chain.ts#routePrompt`): the record of the issue where the directory
 * holds one (`chain.ts#issueRecordPath`), and what the branch changed
 * outside the work item's directory since it left its base, each path with
 * its lines, and the diff, which is nothing where it holds no build, and
 * the routing's `Destination` and `Merge` as the head holds them
 * (`decision-record.ts#routeRows`). It throws a `ChainStop` where the
 * head's routing declares no route, which no step `route` is owed on.
 * `history` is the costs of the repository's earlier work items
 * (`chain.ts#routeHistory`), or null where the caller gives none, as the chain command does.
 * `models` is the stages' models in force and the record of the models they
 * ran on, which the prompt lists where the batch will ask a recommendation
 * (`modelsAsked`), and not otherwise.
 */
export async function routeStage(place: Place, standing: Standing, base: ChainBase, history: readonly string[] | null, models: RouteModels): Promise<StagePrompt> {
  const rows = routeRows((await fileAt(place.worktree, standing.head, join(standing.directory, ROUTING_FILE))) ?? "");
  if (rows === null) throw new ChainStop("the routing at the head declares no route, so no judgment of the route is owed");
  const changed = await changedOutside(place.worktree, base.reads, standing.head, standing.directory);
  const asked = await modelsAsked(place, standing);
  return routePrompt({ worktree: place.worktree, directory: standing.directory, issue: existsSync(join(place.worktree, issueRecordPath(standing.directory))), base: base.named, built: standing.built, paths: changed.paths, diff: changed.text, history, destination: rows.destination, merge: rows.merge, models: asked ? models : null });
}

/**
 * Whether the orchestrator's judgment of the route is asked to recommend
 * the stages' models, and its recommendations are written into the judged
 * block: where the head holds the directory's `issue.md`, so the work item
 * was handed over from an issue, and the record of decisions the head holds
 * holds no batch yet, so a batch is still to be written that asks them.
 */
export async function modelsAsked(place: Pick<Place, "worktree">, standing: Pick<Standing, "head" | "directory">): Promise<boolean> {
  if ((await fileAt(place.worktree, standing.head, issueRecordPath(standing.directory))) === null) return false;
  return !holdsBatch(readDecisionRecord((await fileAt(place.worktree, standing.head, join(standing.directory, RECORD_FILE))) ?? ""));
}

/**
 * Writes the orchestrator's judgment of a route the person left to it into
 * the work item's `routing.md` and commits it (`chain.ts#ROUTE_SUBJECT`),
 * for the daemon's chain and the chain command alike: the routing as the
 * head holds it, with the route judged and the block's four lines
 * (`chain.ts#judgedRoutingText`), its `read:` naming the head where the
 * branch holds a build (`Standing.built`) and `nothing built` otherwise, and
 * its day the day of `now` on the person's clock. A judgment of direct on a
 * built branch also leaves the person's look as a step `left` in the work
 * item's record (`chain.ts#lookStep`, `decision-record.ts#withStep`), in the
 * same commit; one made with nothing built writes none, since nothing stands
 * to look at and the order owes the judgment again once a build does. The
 * step is built on the record as the worktree holds it, so a word of the
 * person's that no commit holds yet stands under it, and the commit carries
 * both, as every stage's commit carries the record (`commitRecords`). It
 * computes the step before it writes the routing, so a record the step
 * cannot be written into stops the judgment with nothing written. It refuses, with nothing
 * written, where the worktree's head is no longer the one the standing was
 * read at, and where the standing owes another step than `route`, so a
 * second judgment that raced the first writes nothing, and where the
 * worktree's routing differs from the head's: the person steps in by an
 * edit of the routing (`docs/iadd.md` *A work item's route*), and an edit
 * not committed yet is the person's word on its way. It compares the two
 * again in the worktree's turn, before it writes, so an edit saved while
 * the commit waited is refused the same way. A change outside the
 * work item's directory is no refusal: the judgment made after a creation
 * runs while the person builds, and the commit holds the records alone.
 *
 * The same commit holds the route question of the batch
 * (`chain.ts#routeQuestion`), written into the directory's `decisions.md`
 * in the worktree's turn, before the routing, where the work item was
 * handed over from an issue whose routing names no framer: where the block
 * held no judgment before this one, the head holds the directory's
 * `issue.md`, the routing's `Planning` row does not read `framer`, and the
 * record holds no batch, read as the worktree holds it. So the judgment
 * made again on a built diff writes no second question, a routing that
 * names a framer has its batch written with its frame (`recordFrame`), and
 * a judgment made from a pane's chain command, which calls this too,
 * writes the same batch as the daemon's chain. The question is an open
 * question, so the order then owes `parked` (`chain.ts#stepOwed`). A record
 * that stands and cannot be read refuses the commit with nothing written.
 * It gives whether the commit holds the route question, so its caller says
 * that the route is asked in the batch (`chain.ts#routeJudgedSays`).
 *
 * Where the judgment's prompt listed the stages' models (`modelsAsked`),
 * the judged block keeps each of the judgment's recommendations as a
 * `recommends:` line, and the commit that writes the route question also
 * writes after it a question of a model for each (`chain.ts#modelQuestions`),
 * so a frame that writes the batch later reads them from the block. Where
 * it listed none, the recommendations are written nowhere.
 */
export async function recordRouteJudgment(place: Place, standing: Standing, judged: OrchestratorRoute, now: number, refused?: StageRefusals, inTurn: InTurn = AT_ONCE): Promise<boolean> {
  const { worktree, directory } = place;
  const file = join(directory, ROUTING_FILE);
  const head = await worktreeHead(worktree);
  if (head !== standing.head) throw new ChainStop(`the worktree's head moved during the judgment of the route, from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)}, so the judgment read another tree than the one it would be written on`);
  const owed = stepOwed(standing);
  if (owed.is !== "route") throw new ChainStop("the records owe another step than the orchestrator's judgment of the route, so its answer is not written");
  // The person steps in by an edit of the routing, so an edit no commit holds yet is neither written over nor committed with the judgment.
  const stood = (await fileAt(worktree, head, relative(worktree, file))) ?? "";
  if (repositoryFileText(file) !== stood) throw new ChainStop(`${relative(worktree, file)} holds a change no commit holds, so the orchestrator's judgment is not written over it`);
  const recommends = (await modelsAsked(place, standing)) ? judged.models : [];
  let text: string;
  let modelled: ReturnType<typeof modelQuestions>;
  try {
    text = judgedRoutingText(stood, judged, owed.built ? head : null, dayOf(now), recommends);
    modelled = modelQuestions(text);
  } catch (error) {
    throw new ChainStop(error instanceof Error ? error.message : String(error));
  }
  // The first judgment of a work item handed over from an issue asks its route in the batch, unless a frame writes that batch.
  const handedOver = standing.left?.judged === null && standing.planning !== "framer" && (await fileAt(worktree, head, issueRecordPath(standing.directory))) !== null;
  const asked = handedOver ? routeQuestion(text) : null;
  // Whether the record took the question, read in the worktree's turn: a record that holds its batch by then takes none.
  let wrote = false;
  // The person's look is a step only where something stands to look at.
  const step = judged.route === "direct" && owed.built ? lookStep({ route: "direct", grounds: judged.grounds, look: judged.look }) : null;
  // Read again in the worktree's turn: an edit saved, or committed, while the commit waited for its turn is neither written over nor committed with the judgment.
  const write = (): void => {
    if (repositoryFileText(file) !== stood) throw new Error(`${relative(worktree, file)} holds a change no commit holds, so the orchestrator's judgment is not written over it`);
    // The record first, in one change: the route question of the batch and the step of the person's look are applied together before anything is written, so a record that takes neither refuses the commit with the routing as it stood.
    const changed = asked === null && step === null ? null : changedRecord(directory, (held) => {
      let after = held;
      // A record that holds its batch by then takes no route question.
      if (asked !== null && !holdsBatch(readDecisionRecord(after))) {
        wrote = true;
        for (const question of [asked, ...modelled]) after = withBatchQuestion(after, question);
      }
      return step === null ? after : withStep(after, step);
    });
    writeRecordFile(worktree, file, text);
    if (changed !== null && changed.after !== changed.before) writeRecordFile(worktree, join(directory, RECORD_FILE), changed.after);
  };
  await commitRecords(place, [file], ROUTE_SUBJECT, { write, refused }, inTurn);
  return wrote;
}

// ---------------------------------------------------------------------------
// The frame.

/** The `frame/` folder of the work item's directory, from the worktree's top. */
function frameFolder(standing: Pick<Standing, "directory">): string {
  return `${standing.directory}/${FRAME_FOLDER}`;
}

/**
 * Why the frame's commit refuses the worktree, or null where it does not:
 * `loose`, the worktree's uncommitted paths from its top
 * (`worktrees.ts#uncommittedPaths`), holds a path outside `frame`, the
 * `frame/` folder from the worktree's top, that is neither the place's
 * record of decisions nor its record of refused calls, which the commit takes
 * as every record's commit does (`commitRecords`). `frameStage` reads it
 * before the session and `recordFrame` before its commit, so the two refuse
 * the same paths with the same sentence.
 */
function outsideFrame(loose: readonly string[], place: Pick<Place, "worktree" | "directory">, frame: string): string | null {
  const records = [RECORD_FILE, REFUSALS_FILE].map((file) => relative(place.worktree, join(place.directory, file)));
  const outside = loose.filter((path) => !inFolder(path, frame) && !records.includes(path));
  return outside.length === 0 ? null : `the worktree holds a change no commit holds outside the frame/ folder, at ${outside[0] ?? ""}${outside.length > 1 ? ` and ${String(outside.length - 1)} more` : ""}`;
}

/**
 * The frame stage's prompt (`chain.ts#framePrompt`): the record of the
 * issue where the head holds one, the files of the `frame/` folder the
 * worktree holds and no commit does, which an earlier frame stage left, and
 * `others`, the other work items of the repository with the work item's base
 * branch. `name` is the work item's name, which the prompt gives where the
 * head holds no issue's record. It throws a `ChainStop` before the prompt is
 * built, so no session starts, where the frame's commit would refuse the
 * worktree as it stands (`outsideFrame`).
 */
export async function frameStage(place: Place, standing: Standing, others: readonly { branch: string; directory: string | null; framed: boolean }[], name: string): Promise<StagePrompt> {
  const frame = frameFolder(standing);
  const loose = await uncommittedPaths(place.worktree);
  const outside = outsideFrame(loose, place, frame);
  if (outside !== null) throw new ChainStop(outside);
  const issue = issueRecordPath(standing.directory);
  const held = (await fileAt(place.worktree, standing.head, issue)) !== null;
  const drafts = loose.filter((path) => inFolder(path, frame)).sort();
  return framePrompt({ worktree: place.worktree, directory: standing.directory, head: standing.head, base: standing.base, frame, issue: held ? issue : null, name, drafts, others });
}

/**
 * The framer's mark at the foot of a design, as the pull request check reads
 * it (`chain_check.py#frame_foot`): the last line that is not empty and no
 * `Reframed` line, read as `Framed <date> by <who>, before the build.`, with
 * who made it, or null where that line is no mark (`chain.ts#frameFoot`).
 */
export function frameMarkOf(text: string): { when: string; who: string } | null {
  return frameFoot(text).mark;
}

/**
 * The reframe stage's prompt after a round (`chain.ts#reframePrompt`), for
 * the fold given, which folded findings of that round's record into the
 * frame. It throws a `ChainStop` before the prompt is built, so no session
 * starts, where the frame's commit would refuse the worktree as it stands
 * (`outsideFrame`).
 */
export async function reframeStage(place: Place, standing: Standing, fold: Fold): Promise<StagePrompt> {
  const outside = outsideFrame(await uncommittedPaths(place.worktree), place, frameFolder(standing));
  if (outside !== null) throw new ChainStop(outside);
  return reframePrompt({ round: fold.round, worktree: place.worktree, directory: standing.directory, findings: fold.findings, grounds: fold.grounds });
}

/**
 * Reads the frame a framer's session left in the `frame/` folder of the work
 * item's directory and commits it (`chain.ts#FRAME_SUBJECT`), with each file
 * that folder holds and no commit does, for the daemon's chain, where each of
 * these holds: the worktree's head is still the commit the stage's prompt
 * named; `frame/design.md`, `frame/plan.md` and `frame/questions.md` each
 * stand as a plain file `repository-file.ts#repositoryFileText` reads; the
 * design ends with the framer's mark (`frameMarkOf`); and the worktree holds
 * no change no commit holds outside that folder, but the work item's record
 * of decisions and of refused calls, which the commit takes as every record's
 * does (`commitRecords`, `outsideFrame`). Where the head holds the
 * directory's `issue.md`, the work item was handed over from an issue, and
 * the frame's commit holds its batch too: in the worktree's turn, before the
 * commit, it writes into the directory's `decisions.md` the batch
 * `batchAtFrame` gives from the record as the worktree holds it, the
 * frame's `questions.md` and the routing the head holds, and leaves a
 * record that holds its batch already as it is. Where one check does not
 * hold, where the table of `questions.md` does not read (`batchAtFrame`),
 * where a `recommends:` line of the routing does not read
 * (`chain.ts#modelQuestions`), which names the routing, and where the
 * record cannot be read, it throws a `ChainStop` whose
 * sentence says which, and the files stay in the worktree as the next
 * frame stage's draft. Where `after` names a round, the frame is the reframe
 * after that round, which the orchestrator's fold asked for: it is committed
 * under `chain.ts#reframeSubject` only where the design holds a
 * `Reframed <date> by framer, after round <after>.` line under its mark
 * (`chain.ts#frameFoot`), and otherwise refused as the checks above are.
 */
export async function recordFrame(place: Place, standing: Standing, refused?: StageRefusals, inTurn: InTurn = AT_ONCE, after: number | null = null): Promise<void> {
  const { worktree } = place;
  const frame = frameFolder(standing);
  const head = await worktreeHead(worktree);
  if (head !== standing.head) throw new ChainStop(`the worktree's head moved during the frame stage, from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)}, so the frame stands on another tree than the one its prompt named`);
  const texts: string[] = [];
  for (const file of FRAME_FILES) {
    const path = `${frame}/${file}`;
    let text: string | null;
    try {
      text = repositoryFileText(join(worktree, path));
    } catch (error) {
      throw new ChainStop(`${path} cannot be read: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}`);
    }
    if (text === null) throw new ChainStop(`the frame stage left no ${path}`);
    texts.push(text);
  }
  const mark = frameMarkOf(texts[0] ?? "");
  if (mark === null) throw new ChainStop(`${frame}/${DESIGN_FILE} does not end with the framer's mark, \`Framed <date> by framer, before the build.\``);
  if (mark.who !== "framer") throw new ChainStop(`${frame}/${DESIGN_FILE}'s mark names ${mark.who}, and the routing names the framer as the work item's planner`);
  // A reframe that left no line of its round would be owed again at the next step (`chain.ts#gateBefore`), so it is not committed.
  if (after !== null && !frameFoot(texts[0] ?? "").reframes.some(({ who, round }) => who === "framer" && round === String(after))) {
    throw new ChainStop(`${frame}/${DESIGN_FILE} holds no \`Reframed <date> by framer, after round ${String(after)}.\` line under the framer's mark, so the reframe after round ${String(after)} is not committed`);
  }
  const loose = await uncommittedPaths(worktree);
  const outside = outsideFrame(loose, place, frame);
  if (outside !== null) throw new ChainStop(outside);
  const files = loose.filter((path) => inFolder(path, frame)).sort().map((path) => join(worktree, path));
  const [first = join(worktree, frame, DESIGN_FILE), ...more] = files;
  const handedOver = (await fileAt(worktree, head, issueRecordPath(standing.directory))) !== null;
  const routing = handedOver ? ((await fileAt(worktree, head, `${standing.directory}/${ROUTING_FILE}`)) ?? "") : "";
  // A `recommends:` line of the routing that names no stage after the batch or no model is a hand's edit of the routing, which no frame stage mends, so it stops the stage before the frame's commit and names the routing.
  try {
    modelQuestions(routing);
  } catch (error) {
    throw new ChainStop(`${standing.directory}/${ROUTING_FILE} does not give the batch its questions of a model: ${error instanceof Error ? error.message : String(error)}`);
  }
  const batch = (record: string): string => {
    try {
      return batchAtFrame(record, texts[2] ?? "", routing) ?? record;
    } catch (error) {
      throw new Error(`${frame}/${FRAME_FILES[2] ?? ""} does not give the batch its questions: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  await commitRecords(place, [first, ...more], after === null ? FRAME_SUBJECT : reframeSubject(after), { refused, ...(handedOver ? { write: () => void writeRecord(worktree, place.directory, batch) } : {}) }, inTurn);
}

// ---------------------------------------------------------------------------
// A build stage.

/** The records of the work item's directory that a build does not write, as `recordBuild` reads them: whether a path from the worktree's top is one, for the phase built. */
function notTheBuilds(path: string, directory: string, phase: number): boolean {
  const at = (...parts: string[]): string => [directory, ...parts].join("/").split("\\").join("/");
  const trail = at("trail");
  if (path === at(PHASES_FOLDER.split("\\").join("/"), phaseFile(phase))) return false;
  return [at(ROUTING_FILE), at(RECORD_FILE), at(ISSUE_FILE), ...FRAME_FILES.map((file) => at(FRAME_FOLDER, file)), at(INSPECTION_FILE)].includes(path) || inFolder(path, trail);
}

/** Why the worktree's changes no commit holds touch a record the build does not write, as the second half of a sentence, or null where they touch none: `buildStage` reads it before the session and `recordBuild` before its commit, so the two refuse the same paths with the same sentence. */
function looseRecords(loose: readonly string[], directory: string, phase: number): string | null {
  const touched = loose.filter((path) => notTheBuilds(path, directory, phase));
  return touched.length === 0 ? null : `the worktree holds a change no commit holds to a record the build does not write, at ${touched[0] ?? ""}${touched.length > 1 ? ` and ${String(touched.length - 1)} more` : ""}`;
}

/**
 * A phase's start and its commits up to `head`, read on `head`'s own line
 * (`worktrees.ts#lineCommits`), so the commits every stage of the phase
 * made are read, one that failed or asked among them, and not those of the
 * stage alone. The start is Owlery's record commit of the nearest phase
 * before it that a commit closed: the commit after the one that phase's
 * Status cell names, which carries `chain.ts#buildSubject` of that phase.
 * Where no phase before it is so closed, the start is the newest commit on
 * that line after the base that changed `frame/plan.md` and no path outside
 * the work item's `frame/` folder, a fold's or a person's commit of the
 * plan, and the base where none did, whatever commit that changes a path
 * outside the work item's directory stands before it: a merge of the base,
 * or a person's commit of code, before the plan's last commit is no build.
 * A commit that changed the plan beside code or another record, such as the
 * frame's, which writes `routing.md` too, or a refused stage's, is no start
 * and stays among the phase's commits, where Owlery's own are left out by
 * their subjects; a crafter's commit of the frame's files alone can still
 * become the start. The phase's commits are the commits after the start or after the
 * head the stage's prompt named (`standing.head`), whichever stands earlier
 * on the line, to `head`, so a stage's own commit that changes the plan is
 * one of them though it is then the plan's newest, less Owlery's own: each
 * that carries a subject Owlery's record commits carry
 * (`chain.ts#isRecordSubject`) and changes no path outside the directory,
 * a ruling's during the build and the commit of the person's answers among
 * them. `buildStage` and `recordBuild` both read it, so the two refuse the
 * same commits with the same sentence. It throws a `ChainStop` that names
 * the plan's cell where the commit after the one it names carries another
 * subject or the line holds no such commit, and one that names the path
 * where a commit of the phase changed a record the build does not write.
 */
async function phaseCommits(worktree: string, standing: Standing, phase: number, head: string): Promise<{ start: string; commits: { commit: string; subject: string; paths: string[] }[] }> {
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
    at = line.map(({ paths }) => paths.includes(plan) && paths.every((path) => inFolder(path, frame))).lastIndexOf(true);
  }
  // The stage's own commits, which `head` holds and the head its prompt named does not: none where the two are one, as before a session.
  const own = head === standing.head ? new Set<string>() : new Set((await lineCommits(worktree, standing.head, head)).map(({ commit }) => commit));
  const first = line.findIndex(({ commit }) => own.has(commit));
  const from = first === -1 ? at : Math.min(at, first - 1);
  const commits = line.slice(from + 1).filter(({ subject, paths }) => !(isRecordSubject(subject) && paths.every(inside)));
  const touched = [...new Set(commits.flatMap(({ paths }) => paths))].filter((path) => notTheBuilds(path, standing.directory, phase));
  if (touched.length > 0) throw new ChainStop(`a commit of the phase changed a record the build does not write, at ${touched[0] ?? ""}${touched.length > 1 ? ` and ${String(touched.length - 1)} more` : ""}`);
  return { start: at === -1 ? standing.base : (line[at]?.commit ?? standing.base), commits };
}

/**
 * A build stage's prompt (`chain.ts#buildPrompt`): the phase and the plan's
 * phases, the commit the phase starts after, which is the commit the
 * Status cell of the nearest phase before it that a commit closed names, and
 * the base for a phase with none before it, the records that stand, each
 * commit of the phase an earlier stage of it made (`phaseCommits`), and
 * each path of the worktree no commit holds, which an earlier stage of this
 * phase left (`worktrees.ts#uncommittedPaths`), and the heavy runs its
 * change owes, read against the chain's base with `lists` (`heavyRunsOf`).
 * It throws a `ChainStop` before the prompt is built, so no session starts,
 * where such a path or such a commit touches a record the build does not
 * write, which `recordBuild` would refuse, and where `runsSince` finds no
 * commit the head shares with the base.
 */
export async function buildStage(place: Place, standing: Standing, step: Extract<Step, { is: "build" }>, base: ChainBase, lists: Lists): Promise<StagePrompt> {
  const { worktree, directory } = place;
  const loose = (await uncommittedPaths(worktree)).sort();
  const touched = looseRecords(loose, standing.directory, step.phase);
  if (touched !== null) throw new ChainStop(touched);
  const { commits } = await phaseCommits(worktree, standing, step.phase, standing.head);
  const before = (standing.phases ?? []).filter((each) => each.phase < step.phase && each.commit !== null).at(-1);
  const earlier = (standing.phases ?? []).filter((each) => each.phase < step.phase).map((each) => each.phase).filter((each) => existsSync(join(directory, PHASES_FOLDER, phaseFile(each))));
  const issue = (await fileAt(worktree, standing.head, issueRecordPath(standing.directory))) !== null;
  return buildPrompt({ worktree, directory: standing.directory, phase: step.phase, of: step.of, last: step.last, head: standing.head, base: standing.base, from: before?.commit ?? standing.base, issue, decisions: existsSync(join(directory, RECORD_FILE)), gaps: existsSync(join(directory, "gaps.md")), earlier, commits: commits.map(({ commit, subject }) => ({ commit, subject })), drafts: loose, runs: await heavyRunsOf(worktree, standing, base, lists) });
}

/**
 * Reads what a crafter's build of a phase left and commits the phase's
 * records (`chain.ts#buildSubject`), with `IADD-Routing:`, `IADD-Built-By:`
 * with `builtBy`, and the rows of the calls the stage's rule refused,
 * where each of these holds: neither a commit of the phase, from its start
 * or from the head the prompt named, whichever stands earlier
 * (`phaseCommits`), so the stage's own commits are read whatever the start,
 * nor a change no commit holds touches a record the build
 * does not write: `routing.md`, `decisions.md`, `issue.md`, the three files
 * of the frame, a file of `trail/` other than that phase's record, and
 * `inspection.md`; `builtBy` is an id a verdict block can name
 * (`record-blocks.ts#isSessionId`); the worktree's head descends from the
 * head the prompt named; the phase holds a commit of its own after its
 * start, which an earlier stage of the phase may have made; the worktree
 * holds no change no commit holds outside the work item's directory; and
 * the phase's record `trail/phases/phase-<N>.md` stands as a plain file
 * that holds the heading `## What this phase found` where a renderer shows
 * it. In the worktree's turn, before the commit, it writes the phase's
 * Status cell of `frame/plan.md` as the head's first eight characters
 * between backticks (`plan-record.ts#withClosed`), and the commit holds the
 * plan and each path of the directory no commit holds. Where one check does
 * not hold it throws a `ChainStop` whose sentence says which, nothing is
 * committed, and what the stage left stays. The check of the records runs
 * first. Where it holds, the answer asks a question and the stage left no
 * phase record, nothing else is checked or committed and it gives the
 * questions, so the same phase is owed again; a stage that wrote its record
 * and asks is committed and gives them too.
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
  const { start, commits } = await phaseCommits(worktree, standing, step.phase, head);
  const inside = relative(worktree, directory);
  const loose = (await uncommittedPaths(worktree)).filter((path) => inFolder(path, inside)).sort();
  const touched = looseRecords(loose, standing.directory, step.phase);
  if (touched !== null) throw new ChainStop(touched);
  if (text === null && asks.length > 0) return { asks };
  if (given.builtBy === null || !isSessionId(given.builtBy)) throw new ChainStop("its session named no id a verdict block can name, and the phase's record commit names the session that built it");
  if (!(await holdsCommit(worktree, head, standing.head))) throw new ChainStop(`the worktree's head ${head.slice(0, 7)} does not descend from ${standing.head.slice(0, 7)}, the head its prompt named`);
  if (commits.length === 0) throw new ChainStop(`the phase holds no commit of the build after ${start.slice(0, 7)}, where it starts`);
  await noChangeOutside(worktree, directory);
  if (text === null) throw new ChainStop(`the build left no ${recordPath}`);
  const lines = gfmLines(text);
  const { kinds } = walk(lines);
  if (!lines.some((line, index) => kinds[index] === "live" && stripped(line) === PHASE_FOUND)) throw new ChainStop(`${recordPath} holds no heading \`${PHASE_FOUND}\``);
  const plan = join(directory, FRAME_FOLDER, PLAN_FILE);
  // The cell is written in the worktree's turn, on the plan as the worktree holds it, which no change no commit holds touches.
  const write = (): void => writeRecordFile(worktree, plan, withClosed(repositoryFileText(plan) ?? "", step.phase, head));
  const files = [plan, ...loose.map((path) => join(worktree, path)).filter((file) => file !== plan)] as [string, ...string[]];
  await commitRecords(place, files, buildSubject(step.phase), { write, refused: given.refused, trailers: [`${BUILT_BY_TRAILER}: ${given.builtBy}`] }, inTurn);
  return { asks };
}

// ---------------------------------------------------------------------------
// A review round.

/**
 * A round's prompt (`chain.ts#roundPrompt`): the round's target, the paths
 * the reviewed commits changed and their diff. Round 1 reads the branch from
 * where it left its base, and a verifying round the commits after the last
 * record's target.
 */
export async function roundStage(place: Place, standing: Standing, step: Extract<Step, { is: "round" }>, base: ChainBase): Promise<StagePrompt> {
  const { paths, text } = await diffBetween(place.worktree, step.from ?? base.reads, standing.head, step.from === null);
  return roundPrompt({ round: step.round, worktree: place.worktree, directory: standing.directory, target: step.target, earlier: standing.rounds.map(({ round }) => round), decisions: existsSync(join(place.directory, RECORD_FILE)), paths, diff: text });
}

/**
 * Writes a proofer's answer as its round's record: it takes the record from
 * the answer (`chain.ts#roundRecordOf`), writes it unchanged to
 * `trail/rounds/round-<N>.md` and commits it, where the worktree's head is
 * still the round's target and the worktree holds no change outside the work
 * item's directory. Where one of those does not hold, or the reader refuses
 * the record, nothing is written. It gives the questions the answer asks
 * above its record (`chain.ts#asksOf`), and an `asks:` block the reader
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
  await commitRecords(place, [file], `chore: record review round ${String(step.round)}`, { write: () => writeRecordFile(worktree, file, record), refused }, inTurn);
  return asks;
}

// ---------------------------------------------------------------------------
// A fix pass.

/** The round record of a fix pass as the commit the order was read at holds it, which the pass's record is read against (`recordFixPass`), and an empty text where that commit holds none. */
export async function fixPassCommitted(place: Place, standing: Standing, step: Extract<Step, { is: "fix-pass" }>): Promise<string> {
  const file = join(place.directory, ROUNDS_FOLDER, roundFile(step.round));
  return (await fileAt(place.worktree, standing.head, relative(place.worktree, file))) ?? "";
}

/** A fix pass's prompt (`chain.ts#fixPassPrompt`), with each path of the worktree no commit holds but the record of decisions, which a fix pass the daemon's end cut left (`worktrees.ts#uncommittedPaths`), the heavy runs it owes read against the chain's base (`heavyRunsOf`), and the round record the pass's record is read against (`fixPassCommitted`). */
export async function fixPassStage(place: Place, standing: Standing, step: Extract<Step, { is: "fix-pass" }>, base: ChainBase, lists: Lists): Promise<{ prompt: StagePrompt; committed: string }> {
  const committed = await fixPassCommitted(place, standing, step);
  // The person's words stand in the record of decisions until their commit, and are no draft of a stage's.
  const record = relative(place.worktree, join(place.directory, RECORD_FILE));
  const drafts = (await uncommittedPaths(place.worktree)).filter((path) => path !== record).sort();
  return { prompt: fixPassPrompt({ round: step.round, worktree: place.worktree, directory: standing.directory, open: step.open, reversals: step.reversals, drafts, runs: await heavyRunsOf(place.worktree, standing, base, lists) }), committed };
}

/**
 * Commits the round record a fix pass left: the record is read in the
 * worktree and committed where it differs from `committed`, the one
 * committed before the pass, by close blocks alone, the reader refuses no
 * line, each `fixed <commit>` names a commit the branch's head holds and the
 * round's target does not, which changed a path its finding's `location:`
 * or its close block's names, and the worktree holds no change outside the
 * work item's directory. Where one does not hold, nothing is committed. The
 * record's commit carries each decision the step gave as reversed, written
 * `applied` with the branch's head after the pass, and the trailer
 * `IADD-Built-By:` with `builtBy`, where that is an id a verdict block can
 * name (`record-blocks.ts#isSessionId`): a later inspection reads the sessions
 * that built the work from that trailer. `applied` runs once the reversals
 * are written, before the commit. It gives the questions the answer asks
 * (`chain.ts#asksOf`) and the numbers of the findings the pass left open,
 * which the caller decides on: the record is committed either way.
 */
export async function recordFixPass(
  place: Place,
  standing: Standing,
  step: Extract<Step, { is: "fix-pass" }>,
  given: { committed: string; answer: string; builtBy: string | null; refused?: StageRefusals; applied?: () => void },
  inTurn: InTurn = AT_ONCE,
): Promise<{ asks: Ask[]; open: number[] }> {
  const { worktree, directory } = place;
  const file = join(directory, ROUNDS_FOLDER, roundFile(step.round));
  const target = standing.rounds.at(-1)?.target.commit ?? standing.head;
  const asks = asksOf(given.answer);
  const head = await worktreeHead(worktree);
  await noChangeOutside(worktree, directory);
  const left = repositoryFileText(file);
  if (left === null) throw new ChainStop(`the round record no longer stands at ${relative(worktree, file)}`);
  const { closes, open } = fixPassRecord(given.committed, left);
  await fixedCommitsHeld(worktree, closes, head, target);
  // Each reversal the pass was given is taken in at the head the pass left, which the next round reads.
  const write = (): void => {
    if (step.reversals.length === 0) return;
    writeRecord(worktree, directory, (text) => step.reversals.reduce((next, reversal) => withApplied(next, reversal.id, head), text));
    given.applied?.();
  };
  const trailers = given.builtBy !== null && isSessionId(given.builtBy) ? [`${BUILT_BY_TRAILER}: ${given.builtBy}`] : [];
  await commitRecords(place, [file], fixPassSubject(step.round), { write, refused: given.refused, trailers }, inTurn);
  return { asks, open };
}

// ---------------------------------------------------------------------------
// The broad gate.

/**
 * The broad gate's command for a run at the head the order was read at: the
 * `Broad gate` key of the records root's `config.json` in the worktree, with
 * that head and the commit the run's record names as its base. It throws an
 * `Error` whose message is the second half of a sentence, with nothing
 * started, where the worktree's head is no longer that head, where the
 * worktree holds a change outside the work item's directory, where the key
 * holds no command, and where the chain has no base commit. So the command
 * the caller then runs is the one the head commit holds, and the tree it
 * runs on is that commit's.
 */
export async function gateOwed(place: Place, standing: Standing, base: ChainBase): Promise<{ command: string; head: string; base: string }> {
  const { worktree, directory } = place;
  const head = await worktreeHead(worktree);
  if (head !== standing.head) throw new Error(`the worktree's head moved from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)} while Owlery read the records`);
  const loose = await looseOutside(worktree, directory);
  if (loose !== null) throw new Error(loose);
  const command = readRecordsPlace(worktree).broadGate ?? "";
  if (command.trim() === "") throw new Error(`the worktree's config.json names no command under "Broad gate"`);
  if (base.commit === null) throw new Error("the work item records no commit its branch was cut at, so the run's record has no base to name");
  return { command, head, base: base.commit };
}

/**
 * Records a run of the broad gate that exited with 0: where the head and the
 * tree stand as they stood before the run, it appends one run block,
 * `run: <head> against <base commit>`, to `trail/gate.md` as the head holds
 * the file (`inspection-records.ts#gateText`), below the sentence of an earlier
 * run that failed while the machine was over its load where `earlier` gives
 * one, and commits it. It throws a
 * `ChainStop`, with nothing committed, where the head moved during the run
 * and where the command left a change outside the work item's directory.
 */
export async function recordGate(place: Place, run: { head: string; base: string; earlier?: string | null }, inTurn: InTurn = AT_ONCE): Promise<void> {
  const { worktree, directory } = place;
  const file = join(directory, GATE_FILE);
  const after = await worktreeHead(worktree);
  if (after !== run.head) throw new ChainStop(`the worktree's head moved during the run, from ${run.head.slice(0, 7)} to ${after.slice(0, 7)}, so the command did not run on one commit`);
  const left = await looseOutside(worktree, directory);
  if (left !== null) throw new ChainStop(`after the run ${left}`);
  // The record's text is built on the file as the head holds it, so no line the worktree alone holds is committed with the run.
  const stood = await fileAt(worktree, run.head, relative(worktree, file));
  await commitRecords(place, [file], GATE_SUBJECT, { write: () => writeRecordFile(worktree, file, gateText(stood, basename(directory), run, run.earlier ?? null)) }, inTurn);
}

// ---------------------------------------------------------------------------
// The inspection.

/**
 * The inspection's prompt (`chain.ts#inspectionPrompt`) and the `target:`
 * line its verdict carries, `<inspected commit> against <base>`: the step's
 * commit (`Standing.inspected`), the prompt naming the gate's commit where
 * it is an earlier one. The paths and
 * the diff are what changed since the commit the newest verdict block
 * clears, where it clears and is an ancestor of the inspected commit, which a
 * later commit lapsed, and otherwise since the branch left its base, as round 1 reads it.
 */
export async function inspectionStage(place: Place, standing: Standing, step: Extract<Step, { is: "inspection" }>, base: ChainBase): Promise<{ prompt: StagePrompt; target: string }> {
  const { worktree, directory } = place;
  const target = `${step.commit} against ${standing.base}`;
  // An inspection a later commit lapsed, which the newest verdict block names, hands the inspector the part that changed since its commit: the newest block's run is the one before this.
  const cleared = standing.clearedCommit;
  const earlier = cleared !== null && (await holdsCommit(worktree, step.commit, cleared)) ? { run: step.run - 1, commit: cleared } : null;
  const { paths, text: diff } = earlier === null ? await diffBetween(worktree, base.reads, step.commit, true) : await diffBetween(worktree, earlier.commit, step.commit, false);
  const stands = (...path: string[]): boolean => existsSync(join(directory, ...path));
  const prompt = inspectionPrompt({ run: step.run, worktree, directory: standing.directory, target, gate: standing.gateCommit === step.commit ? null : standing.gateCommit, rounds: standing.rounds.map(({ round }) => round), decisions: stands(RECORD_FILE), frame: stands("frame"), phases: stands("trail", "phases"), changelog: stands("changelog.md"), issue: stands(ISSUE_FILE), earlier, paths, diff });
  return { prompt, target };
}

/**
 * Writes an inspector's answer as its run's section of the inspection: it
 * takes the section from the answer (`inspection-records.ts#sectionOf`), puts
 * Owlery's own lines into the section's verdict block, appends the section to
 * `inspection.md` as the head holds the file
 * (`inspection-records.ts#inspectionText`) and commits it, with the rows of
 * the calls the inspector's rule refused,
 * where each of these holds: the answer's first line that opens a run's
 * section is this run's heading, the reader refuses no line of the section,
 * it holds one verdict block, whose `target:` line is the one given and
 * which holds none of Owlery's lines; an inspecting session and its model
 * are named, and the inspecting session is not `the session`, which names a
 * builder; one session or more is named as
 * having built the work, and the inspecting session is none of them; and the
 * worktree's head is the one the step was read at, so the gate still holds
 * there, with no change outside the work item's directory. Where one does
 * not hold, nothing is written.
 *
 * The sessions that built the work are `the session` where the
 * `Implementation` row of the `routing.md` the head holds reads so
 * (`decision-record.ts#routeRows`), then the id of each build stage's and
 * each fix pass's session, read from the trailer `IADD-Built-By:`, and
 * from `Seal-Built-By:` of a commit written before the rename, of
 * the commits on the inspected commit's own line that neither the base's commit
 * nor the base the branch left holds, so of none of the base's commits,
 * whether a merge, a fast-forward or a rebase put it on the branch.
 *
 * It gives the verdict the section stands as.
 */
export async function recordVerdict(
  place: Place,
  standing: Standing,
  step: Extract<Step, { is: "inspection" }>,
  base: ChainBase,
  given: { answer: string; target: string; inspectedBy: string | null; model: string | null; version: string; refused?: StageRefusals },
  inTurn: InTurn = AT_ONCE,
): Promise<Verdict> {
  const { worktree, directory } = place;
  const file = join(directory, INSPECTION_FILE);
  let section: string;
  try {
    section = sectionOf(given.answer, { run: step.run, target: given.target });
  } catch (error) {
    throw new ChainStop(error instanceof Error ? error.message : String(error));
  }
  if (given.inspectedBy === null) throw new ChainStop("its session named no id of its own, and a verdict names the session that inspected");
  if (given.inspectedBy === THE_SESSION) throw new ChainStop(`the inspecting session is named \`${THE_SESSION}\`, which names the session that built the work, and a session that built gives no verdict`);
  if (given.model === null) throw new ChainStop("its session named no model, and a verdict names the model that inspected");
  const head = await worktreeHead(worktree);
  if (head !== standing.head) throw new ChainStop(`the worktree's head moved during the inspection, from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)}, so the broad gate no longer holds at the head the inspector read`);
  await noChangeOutside(worktree, directory);
  const routing = await fileAt(worktree, head, relative(worktree, join(directory, ROUTING_FILE)));
  const passes = base.commit === null ? [] : (await trailerValues(worktree, [base.commit, base.reads], step.commit, [BUILT_BY_TRAILER, EARLIER_BUILT_BY_TRAILER])).filter(isSessionId);
  const builtBy = [...(routeRows(routing ?? "")?.implementation === THE_SESSION ? [THE_SESSION] : []), ...passes];
  const stood = await fileAt(worktree, head, relative(worktree, file));
  let written: string;
  try {
    written = inspectionText(stood, basename(directory), section, { builtBy, inspectedBy: given.inspectedBy, model: given.model, version: given.version });
  } catch (error) {
    throw new ChainStop(error instanceof Error ? error.message : String(error));
  }
  const newest = readInspection(written).verdicts.at(-1);
  if (newest === undefined) throw new ChainStop("the section appended to the inspection holds no verdict");
  await commitRecords(place, [file], VERDICT_SUBJECT, { write: () => writeRecordFile(worktree, file, written), refused: given.refused }, inTurn);
  return newest;
}
