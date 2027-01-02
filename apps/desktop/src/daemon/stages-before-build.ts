// The steps of a work item before its build: its directory with its routing,
// the record of the issue it is made from, the batch of questions for the
// person, the orchestrator's judgment of a route left to it, with the commit
// of one an earlier run left uncommitted and of what one at the head still
// owes the record of decisions, and the frame.
// It gives the prompts of the route's and the frame's stages, and commits
// what each step leaves. The daemon's chain (`daemon-chain-run.ts#ChainRunSubject.runChain`) and the chain
// command (`chain-command.ts`) share them, and the daemon's creation of a
// work item from an issue calls `recordIssue`. `recordIssue` commits the
// files it writes itself, and every other step commits through
// `stage-commit.ts#commitRecords`.
//
// The module runs no session and no command, keeps no stage and no ledger,
// and reads no stored work item: it is given a worktree, the work item's
// directory, the standing the order was read from and the answer, and for
// the frame stage's choice of the work items beside the work item
// (`workItemsBeside`), the store's work items. Each
// refusal is thrown as a `ChainStop`, with nothing written, unless the
// function says otherwise.
import { existsSync } from "node:fs";
import { basename, join, posix, relative } from "node:path";
import { BEFORE_BUILD_SUBJECT, ROUTING_TRAILER, DESIGN_FILE, FRAME_FILES, FRAME_FOLDER, FRAME_SUBJECT, PLAN_FILE, REFUSALS_FILE, ROUTE_OWES_SUBJECT, ROUTE_SUBJECT, frameFoot, reframeSubject } from "./chain/record-names";
import type { ChainBase } from "./chain/standing";
import { ChainStop, stageName } from "./chain/says";
import { type Fold, type Standing, inFolder } from "./chain/step";
import { stepUnder } from "./chain/skeletons";
import { OWL_CHAIN_SKELETON, type SkeletonName } from "../shared/protocol-skeletons";
import { earlierMusts } from "./chain/earlier-musts";
import { type OrchestratorRoute, lookStep, routePrompt } from "./chain/judgments";
import { type StagePrompt, framePrompt, issueRecordPath, reframePrompt } from "./chain/prompts";
import type { StageRefusals } from "./chain/answers";
import { type RouteAnswer, dayOf, judgedRoutingText, modelQuestions, routeQuestion, routingText } from "./chain/routing";
import type { ModelChoice, StageName } from "../shared/stage-models";
import type { CommitBounds } from "./bounded-git";
import { type DecisionRecord, type NewBatchQuestion, oneLine, readDecisionRecord, withBatchQuestion, withNoBatch, withStep } from "./decision-record-text";
import { RECORD_FILE, ROUTING_FILE, changedRecord, workItemDirectories, writeRecord } from "./decision-record";
import { ISSUE_FILE, issueRecordText, readIssueRecord } from "./issue-record";
import { recordRespelling } from "./machine-paths";
import { PrerequisitesUnread, planUnreadSays, readPrerequisites } from "./prerequisites-record";
import type { Release } from "../shared/protocol-release";
import { releaseOrderSays, versionMoveSays } from "./release-opening";
import type { RouteModels } from "./stage-models";
import { type LeftRoute, judgmentOf, lookOwed, routingLeft, waitingJudgment } from "./route-left";
import type { PickedIssue } from "./issues";
import { heldJudgment, holdJudgment, judgmentWaitsFile, letJudgmentGo } from "./judgment-waits";
import { framerQuestions } from "./frame-questions";
import { writeRecordFile } from "./record-writer";
import { rootOf } from "./records-place";
import { repositoryFileText } from "./repository-file";
import { chosenModels, routeApplies, routeRows, withModels } from "./routing-declaration";
import { type OpenStage, judgedModelsOf } from "./judged-models";
import { AT_ONCE, type InTurn, type Place, commitRecords, outsideSays } from "./stage-commit";
import { changedOutside, fileAt, uncommittedPaths, worktreeHead } from "./commit-reads";
import { commitPaths } from "./worktree-stands";
import { smallChangeAt } from "./small-change";
import { slugFor } from "./worktrees";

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
 * `BEFORE_BUILD_NO_BATCH` (`decision-record-text.ts#withNoBatch`), into the
 * directory's `decisions.md` as the worktree holds it, in a new record where
 * none stands, through the writer of a work item's records in the
 * worktree's turn, and a commit of that file alone (`stage-commit.ts#commitRecords`) with
 * `chain/record-names.ts#BEFORE_BUILD_SUBJECT`. The work item then holds its batch, so it waits
 * only for the answers its request's other work items hold, and holds none
 * of them. A record that stands and cannot be read, one that holds a batch
 * by then, which the writer refuses, and a commit that fails throw a
 * `ChainStop`, with nothing committed.
 */
export async function recordNoBatch(place: Place, inTurn: InTurn = AT_ONCE): Promise<void> {
  const write = (): void => void writeRecord(place.worktree, place.directory, (text) => withNoBatch(text, BEFORE_BUILD_NO_BATCH));
  await commitRecords(place, [join(place.directory, RECORD_FILE)], BEFORE_BUILD_SUBJECT, { write }, inTurn);
}

/**
 * The record of decisions with the batch a design stage leaves, from the
 * record's text, the text of `frame/questions.md` and the routing the head
 * holds, or null where the record holds its batch already. Where the frame
 * runs again after its first commit was taken back, which a decision by
 * Owlery in the record says (`cut-commit.ts#takesBack`), a record that holds
 * questions of the first batch gains each question below that it does not
 * hold, by its text, and it is null where none is new. A reframe (`after`
 * names its round) hands over no question. It appends a
 * question of the batch (`decision-record-text.ts#withBatchQuestion`) for each
 * open row a person answers in the tables of `frame/questions.md`, as
 * `frame-questions.ts#framerQuestions` reads it, with the framer's named
 * options where the row names them. It then appends the route question
 * where the routing holds a judgment of a route left to the orchestrator
 * (`chain/routing.ts#routeQuestion`, which offers the routes of `skeleton`,
 * the work item's), and after it a question of a model for each
 * recommendation the judged block holds (`chain/routing.ts#modelQuestions`),
 * and where it appended none of them, the block `batch: none` with
 * `FRAMED_NO_BATCH`. It throws what `frame-questions.ts#framerQuestions`
 * throws, what `chain/routing.ts#modelQuestions` throws for a `recommends:`
 * line that does not read, and what the writers throw.
 */
export function batchAtFrame(record: string, questions: string, routing: string, skeleton: SkeletonName = OWL_CHAIN_SKELETON, after: number | null = null): string | null {
  const stands = readDecisionRecord(record);
  const again = after === null && stands.noBatch === null && stands.decisions.some(({ kind, heavy, decided }) => kind === "local" && heavy === null && decided.startsWith(stageName("frame", 0)));
  if (holdsBatch(stands) && !again) return null;
  const held = (question: NewBatchQuestion): boolean => stands.questions.some(({ asks }) => asks === oneLine(question.asks));
  let next = record;
  for (const question of framerQuestions(questions)) if (!held(question)) next = withBatchQuestion(next, question);
  const route = routeQuestion(routing, skeleton);
  if (route !== null) for (const question of [route, ...modelQuestions(routing)]) if (!held(question)) next = withBatchQuestion(next, question);
  if (next === record && holdsBatch(stands)) return null;
  return next === record ? withNoBatch(record, FRAMED_NO_BATCH) : next;
}

/**
 * The work item's directory in a worktree, for a chain: the one whose
 * `routing.md` names the branch. Where none does, it makes one,
 * `<root>/threads/<seconds>-<slug>/`, from the clock given in whole seconds
 * and the slug of the branch's last part, writes its `routing.md`
 * (`chain/routing.ts#routingText`), with the `Automation` row where an answer
 * is given, the rows of the person's route where `route` gives one, with the
 * person's grounds in *Why this way* where `grounds` gives them, as a change
 * in the work item's view does (`daemon-route.ts#RouteSubject.commitRouteChange`), and the
 * `Models` row where `models` holds a stage, through the writer of a work
 * item's records and commits that file alone, under the bounds given, so
 * the first round's target holds it. It throws a `ChainStop` where two
 * directories name the branch, where the worktree holds no records root,
 * where the new directory's name is taken, and what the writer and the
 * commit throw. A directory whose routing does not read
 * as naming the branch, as for a branch's name with a `|` in it, is found by
 * no later step, and the chain then stops on the taken name. Where `route`
 * is null, the routing holds the route the work item's `skeleton` writes
 * where nobody chose one (`chain/routing.ts#routingText`).
 */
export async function declaredDirectory(worktree: string, branch: string, now: number, inTurn: InTurn = AT_ONCE, automation: "yes" | "no" | null = null, bounds: CommitBounds = {}, route: RouteAnswer | null = null, models: ReadonlyMap<StageName, ModelChoice> = new Map(), grounds: string | null = null, skeleton: SkeletonName = OWL_CHAIN_SKELETON): Promise<string> {
  const directories = workItemDirectories(worktree, branch);
  const [found] = directories;
  if (directories.length > 1) throw new ChainStop(`two directories of the worktree's records name the branch ${branch}`);
  if (found !== undefined) return found;
  const root = rootOf(worktree);
  if (root === null) throw new ChainStop("the worktree holds no place for work records");
  const { name, directory } = newDirectory(worktree, root, branch, now);
  const file = join(directory, ROUTING_FILE);
  // The day as the person's own clock has it, which is the day the chain first started.
  const text = routingText(name, branch, dayOf(now), automation, route, null, models, grounds, false, skeleton);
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
 * creation (`daemon-creation.ts#CreationSubject.createWorkItem`). Where no directory names the
 * branch, it makes one, `<root>/threads/<seconds>-<slug>/` as
 * `declaredDirectory` names one, with a `routing.md`
 * (`chain/routing.ts#routingText`) of the person's answer on the route where
 * `route` gives one, and of the issue, with the framer and the crafter in its
 * rows where `handedOver` says a hand-over made the work item, and with the
 * sentences of a release's work item where `release` gives them, beside the
 * `issue.md` (`issue-record.ts#issueRecordText`). Where one
 * names it, as for a branch the person picked, it writes `issue.md` there,
 * and the routing that stands there holds the route. Where that routing, the
 * one written or the one that stands, holds no `route` block that leaves the
 * route to the orchestrator and no `Planning` row that reads `framer`, and
 * the directory's `decisions.md` holds no batch, it writes the block
 * `batch: none` there with `CHOSEN_NO_BATCH` (`decision-record-text.ts#withNoBatch`),
 * in a new record where none stands: the work item's batch is then written,
 * and holds no question. A route left to the orchestrator writes its batch
 * with its judgment (`recordRouteJudgment`), and a routing that names a
 * framer with its frame (`recordFrame`).
 * It commits the files it wrote together and nothing else, on the branch,
 * with the trailer `AICD-Routing:` that names the directory, under the bounds
 * given (`worktree-stands.ts#commitPaths`), and gives the directory. It throws,
 * with a sentence, where the worktree holds no records root, where two
 * directories name the branch, where the directory holds an `issue.md`
 * already, where the new directory's name is taken, where a write is
 * refused or the record of decisions that stands cannot be read, and where
 * the commit fails, with git's first words: the files then stand written and not committed, and the
 * caller removes the worktree.
 */
export async function recordIssue(worktree: string, branch: string, issue: PickedIssue, now: number, bounds: CommitBounds = {}, route: RouteAnswer | null = null, handedOver = false, release: string | null = null): Promise<string> {
  const root = rootOf(worktree);
  if (root === null) throw new ChainStop("the worktree holds no place for work records");
  const directories = workItemDirectories(worktree, branch);
  if (directories.length > 1) throw new ChainStop(`two directories of the worktree's records name the branch ${branch}`);
  const [found] = directories;
  const made = found === undefined ? newDirectory(worktree, root, branch, now) : null;
  const directory = found ?? made?.directory ?? "";
  const record = join(directory, ISSUE_FILE);
  if (existsSync(record)) throw new ChainStop(`${relative(worktree, record)} stands already, so the work item carries an issue, and it takes no second one`);
  const files: [string, string][] = [...(made === null ? [] : [[join(directory, ROUTING_FILE), routingText(made.name, branch, dayOf(now), null, route, issue.number, new Map(), null, handedOver, OWL_CHAIN_SKELETON, release)] as [string, string]]), [record, issueRecordText(issue, now, undefined, recordRespelling(worktree))]];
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
 * (`chain/judgments.ts#routePrompt`): the record of the issue where the
 * directory holds one (`chain/prompts.ts#issueRecordPath`), and what the branch
 * changed outside the work item's directory since it left its base, each path
 * with its lines, and the diff, which is nothing where it holds no build,
 * where it holds one whether the commits from the base to the head are small
 * by the count of `Small change` (`small-change.ts#smallChangeAt`), the base
 * standing for both the commit and the base that reading leaves out, and
 * the routing's `Destination` and `Merge` as the head holds them
 * (`routing-declaration.ts#routeRows`). It throws a `ChainStop` where the
 * head's routing declares no route, which no step `route` is owed on.
 * `history` is the costs of the repository's earlier work items
 * (`chain/judgments.ts#routeHistory`), or null where the caller gives none, as the chain command does.
 * `models` is the stages' models in force, the stages open to the
 * orchestrator's choice of a model with the person's range of each, and the
 * record of the models they ran on, which the prompt lists where the
 * judgment's choices are still to be applied or asked (`modelsAsked`), and
 * not otherwise. It gives with the prompt `open`, the stages it listed as
 * open, or null where it listed no model, which the reader of the answer
 * takes (`chain/judgments.ts#routeJudgmentOf`), so the ranges the prompt
 * listed decide whether each choice is applied or asked, whatever the person
 * changes in Settings while the orchestrator judges. `skeleton` is the work
 * item's, whose routes the prompt offers (`chain/judgments.ts#routePrompt`).
 * `requested` says whether the work item stands in a request, as the daemon's
 * chain knows it, and is true where the caller holds no request, as the chain
 * command does.
 */
export async function routeStage(place: Place, standing: Standing, base: ChainBase, history: readonly string[] | null, models: RouteModels, skeleton: SkeletonName = OWL_CHAIN_SKELETON, requested = true): Promise<StagePrompt & { open: readonly OpenStage[] | null }> {
  const rows = routeRows((await fileAt(place.worktree, standing.head, join(standing.directory, ROUTING_FILE))) ?? "");
  if (rows === null) throw new ChainStop("the routing at the head declares no route, so no judgment of the route is owed");
  const changed = await changedOutside(place.worktree, base.reads, standing.head, standing.directory);
  const asked = await modelsAsked(place, standing, requested);
  const musts = await earlierMusts(place.worktree, standing.head, standing.directory);
  // The count runs from the base to the head, the base standing for the last round's commit, which a judgment of the route has none of; the key is read from the records root's `config.json` as the head holds it, as the order reads it (`chain/standing.ts#standingOf`). The prompt names it only where the branch holds a build.
  const config = posix.join(posix.dirname(posix.dirname(standing.directory)), "config.json");
  const count = await smallChangeAt(place.worktree, standing.head, config, standing.directory, base.reads, base.reads);
  const prompt = routePrompt({ worktree: place.worktree, directory: standing.directory, issue: existsSync(join(place.worktree, issueRecordPath(standing.directory))), base: standing.base, built: standing.built, paths: changed.paths, diff: changed.text, history, musts, destination: rows.destination, merge: rows.merge, models: asked ? models : null, count, skeleton });
  return { ...prompt, open: asked ? models.open : null };
}

/**
 * Whether a work item is one handed over from an issue, the one kind a
 * question of the batch is written for: the head holds its directory's
 * `issue.md`, and it stands in a request, as `requested` says. The record
 * alone does not say so, since a picked branch can carry one, and a question
 * of the batch is answered through the request alone, so one written for a
 * work item in none would park its chain where no screen asks it. The daemon's
 * chain says what the store holds of the request. The chain command of a pane
 * holds no request and says true, and the daemon gives the work item a request
 * of its own when it reads the question the command wrote
 * (`request-hold.ts#takesRequest`).
 */
async function handedOver({ worktree }: Pick<Place, "worktree">, standing: Pick<Standing, "head" | "directory">, requested: boolean): Promise<boolean> {
  return requested && (await fileAt(worktree, standing.head, issueRecordPath(standing.directory))) !== null;
}

/**
 * Whether the orchestrator's judgment of the route is asked to recommend
 * the stages' models, and its recommendations are written into the judged
 * block: where the work item is handed over from an issue (`handedOver`), and
 * the record of decisions the head holds holds no batch yet, so a batch is
 * still to be written that asks them.
 */
export async function modelsAsked(place: Pick<Place, "worktree">, standing: Pick<Standing, "head" | "directory">, requested = true): Promise<boolean> {
  if (!(await handedOver(place, standing, requested))) return false;
  return !holdsBatch(readDecisionRecord((await fileAt(place.worktree, standing.head, join(standing.directory, RECORD_FILE))) ?? ""));
}

/**
 * Writes the orchestrator's judgment of a route the person left to it into
 * the work item's `routing.md` and commits it
 * (`chain/record-names.ts#ROUTE_SUBJECT`), for the daemon's chain and the chain
 * command alike: the routing as the head holds it, with the route judged and
 * the block's four lines (`chain/routing.ts#judgedRoutingText`), its `read:`
 * naming the head where the branch holds a build (`Standing.built`) and
 * `nothing built` otherwise, and its day the day of `now` on the person's
 * clock. A judgment of direct on a built branch also leaves the person's look
 * as a step `left` in the work item's record (`chain/judgments.ts#lookStep`, `decision-record-text.ts#withStep`), in the
 * same commit; one made with nothing built writes none, since nothing stands
 * to look at and the order owes the judgment again once a build does. The
 * step is built on the record as the worktree holds it, so a word of the
 * person's that no commit holds yet stands under it, and the commit carries
 * both, as every stage's commit carries the record (`stage-commit.ts#commitRecords`). It
 * computes the step before it writes the routing, so a record the step
 * cannot be written into stops the judgment with nothing written. It refuses, with nothing
 * written, where the worktree's head is no longer the one the standing was
 * read at, and where the standing owes another step than `route` under
 * `skeleton`, the work item's (`chain/skeletons.ts#stepUnder`), so a
 * second judgment that raced the first writes nothing, and where the
 * worktree's routing differs from the head's, whoever changed it, since
 * the daemon's chain, before it asks for another, and the chain command's
 * `route`, before it reads an answer, commit a judgment left there
 * (`commitLeftRoute`): the person steps in by an
 * edit of the routing (`docs/aicd.md` *A work item's route*), and an edit
 * not committed yet is the person's word on its way. It compares the two
 * again in the worktree's turn, before it writes, so an edit saved while
 * the commit waited is refused the same way. Before it writes the routing it
 * writes that this judgment waits and what it says (`judgment-waits.ts`), by
 * which the next run knows it for Owlery's, and removes that once the commit
 * stands. A change outside the
 * work item's directory is no refusal: the judgment made after a creation
 * runs while the person builds, and the commit holds the records alone.
 *
 * The same commit holds the route question of the batch
 * (`chain/routing.ts#routeQuestion`), written into the directory's
 * `decisions.md` in the worktree's turn, before the routing, where the work
 * item is handed over from an issue whose routing names no framer: where the
 * block held no judgment before this one, the work item is handed over from
 * an issue as `requested` and the head say (`handedOver`), the routing's
 * `Planning` row does not read `framer`, and the
 * record holds no batch, read as the worktree holds it. So the judgment
 * made again on a built diff writes no second question, a routing that
 * names a framer has its batch written with its frame (`recordFrame`), and
 * a judgment made from a pane's chain command, which calls this too,
 * writes the batch whether or not the work item stands in a request. The
 * question is an open
 * question, so the order then owes `parked` (`chain/step.ts#stepOwed`). A
 * record that stands and cannot be read refuses the commit with nothing
 * written. It gives whether the commit holds the route question, so its caller
 * says that the route is asked in the batch
 * (`chain/judgments.ts#routeJudgedSays`).
 *
 * Where the judgment's prompt listed the stages' models (`modelsAsked`),
 * its choices come to what `judged-models.ts#judgedModelsOf` gives against
 * the routing's `Models` row as the head holds it, each by the range the
 * prompt listed for its stage. The judged block keeps each choice asked as a
 * `recommends:` line, and the commit that writes the route question also
 * writes after it a question of a model for each
 * (`chain/routing.ts#modelQuestions`), so a frame that writes the batch later
 * reads them from the block. It keeps each choice applied as an `applies:`
 * line, and writes its model into the `Models` row in the same commit, so
 * the frame stage and every later stage launch on it. Where it listed none,
 * the choices are written nowhere, and the block keeps the `applies:` lines
 * of the judgment before it, as the judgment made again on the built diff
 * does; the row stands as it is. A `Models` row that does not read refuses
 * a judgment that holds a choice, with nothing written.
 */
export async function recordRouteJudgment(place: Place, standing: Standing, skeleton: SkeletonName, judged: OrchestratorRoute, now: number, refused?: StageRefusals, inTurn: InTurn = AT_ONCE, requested = true): Promise<boolean> {
  const { worktree, directory } = place;
  const file = join(directory, ROUTING_FILE);
  const head = await worktreeHead(worktree);
  if (head !== standing.head) throw new ChainStop(`the worktree's head moved during the judgment of the route, from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)}, so the judgment read another tree than the one it would be written on`);
  const owed = stepUnder(skeleton, standing);
  if (owed.is !== "route") throw new ChainStop("the records owe another step than the orchestrator's judgment of the route, so its answer is not written");
  // The person steps in by an edit of the routing, so an edit no commit holds yet is neither written over nor committed with the judgment.
  const stood = (await fileAt(worktree, head, relative(worktree, file))) ?? "";
  if (repositoryFileText(file) !== stood) throw new ChainStop(overEditSays(worktree, file));
  const asksModels = await modelsAsked(place, standing, requested);
  let text: string;
  try {
    const routed = asksModels && judged.models.length > 0 ? chosenModels(routeRows(stood)?.models ?? { reads: true, choice: new Map() }) : new Map<StageName, ModelChoice>();
    const chosen = asksModels ? judgedModelsOf(judged.models, routed) : { applies: [], asks: [] };
    // The lines of the judgment before this one stand, but for a stage this one applies a model to.
    const applies = [...routeApplies(stood).filter(({ stage }) => !chosen.applies.some((each) => each.stage === stage)), ...chosen.applies];
    text = judgedRoutingText(stood, judged, owed.built ? head : null, dayOf(now), chosen.asks, applies);
    if (chosen.applies.length > 0) text = withModels(text, new Map([...routed, ...chosen.applies.map(({ stage, model }): [StageName, ModelChoice] => [stage, model])]));
    // A `recommends:` line the batch could not ask refuses the judgment.
    modelQuestions(text);
  } catch (error) {
    throw new ChainStop(error instanceof Error ? error.message : String(error));
  }
  const asks = await routeAsks(place, standing, skeleton, requested, text);
  // Whether the record took the question, read in the worktree's turn: a record that holds its batch by then takes none.
  let wrote = false;
  // The person's look is a step only where something stands to look at.
  const step = judged.route === "direct" && owed.built ? lookStep({ route: "direct", grounds: judged.grounds, look: judged.look }) : null;
  const [held, waits] = [await judgmentWaitsFile(worktree), waitingJudgment(stood, text)];
  // Read again in the worktree's turn: an edit saved, or committed, while the commit waited for its turn is neither written over nor committed with the judgment.
  const write = (): void => {
    if (repositoryFileText(file) !== stood) throw new Error(overEditSays(worktree, file));
    // The record's text is made before anything is written, so a record that takes neither refuses the commit with the routing as it stood.
    const owes = asks.length === 0 && step === null ? null : routeOwes(directory, asks, () => step);
    wrote = owes?.asked === true;
    holdJudgment(held, waits);
    writeRecordFile(worktree, file, text);
    if (owes !== null && owes.text !== null) writeRecordFile(worktree, join(directory, RECORD_FILE), owes.text);
  };
  await commitRecords(place, [file], ROUTE_SUBJECT, { write, refused }, inTurn);
  letJudgmentGo(held);
  return wrote;
}

/** Why nothing is written into or committed of a routing that holds a change no commit holds which Owlery's own judgment is not. */
function overEditSays(worktree: string, file: string): string {
  return `${relative(worktree, file)} holds a change no commit holds, so the orchestrator's judgment is not written over it`;
}

/** The questions of the batch a judgment of the route owes, from the judged routing's text: the route question and one for each model recommended, for the first judgment of a work item handed over from an issue (`handedOver`), unless a frame writes that batch, and none otherwise. */
async function routeAsks(place: Pick<Place, "worktree">, standing: Standing, skeleton: SkeletonName, requested: boolean, text: string): Promise<NewBatchQuestion[]> {
  return standing.left?.judged !== null ? [] : routeBatch(place, standing, skeleton, requested, text);
}

/** The questions of the batch that ask a judged route, from the judged routing's text: the route question and one for each model recommended, for a work item handed over from an issue (`handedOver`), unless a frame writes that batch or the skeleton holds no such route, and none otherwise. */
async function routeBatch(place: Pick<Place, "worktree">, standing: Standing, skeleton: SkeletonName, requested: boolean, text: string): Promise<NewBatchQuestion[]> {
  if (standing.planning === "framer" || !(await handedOver(place, standing, requested))) return [];
  const route = routeQuestion(text, skeleton);
  return route === null ? [] : [route, ...modelQuestions(text)];
}

/** The text of the directory's record of decisions with what a judgment of the route owes it, in one change: the questions given, where the record holds no batch by then, and the step `step` gives for the record's text. The text is null where that changes nothing, and `asked` says whether it holds the questions. It writes nothing. */
function routeOwes(directory: string, asks: readonly NewBatchQuestion[], step: (record: string) => Parameters<typeof withStep>[1] | null): { text: string | null; asked: boolean } {
  let asked = false;
  let changes = false;
  const { after } = changedRecord(directory, (held) => {
    let next = held;
    if (asks.length > 0 && !holdsBatch(readDecisionRecord(held))) {
      asked = true;
      for (const question of asks) next = withBatchQuestion(next, question);
    }
    const looks = step(held);
    if (looks !== null) next = withStep(next, looks);
    changes = next !== held;
    return next;
  });
  return { text: changes ? after : null, asked };
}

/**
 * The judgment of the route an earlier run wrote into the worktree's
 * `routing.md` and did not commit (`route-left.ts#routingLeft`), by what the
 * worktree holds of it (`judgment-waits.ts`), with the
 * file's text, or null where the file holds what the head's does. It throws
 * a `ChainStop` where the file holds any other change, a judgment somebody
 * else wrote there among them.
 * It writes nothing.
 */
export async function leftRoute(place: Pick<Place, "worktree" | "directory">, standing: Pick<Standing, "head">): Promise<{ judgment: LeftRoute; text: string } | null> {
  const file = join(place.directory, ROUTING_FILE);
  const text = repositoryFileText(file);
  const left = routingLeft((await fileAt(place.worktree, standing.head, relative(place.worktree, file))) ?? "", text, await heldJudgment(place.worktree));
  if (left.is === "same") return null;
  if (left.is === "edit" || text === null) throw new ChainStop(overEditSays(place.worktree, file));
  return { judgment: left.judgment, text };
}

/**
 * Commits the judgment of the route an earlier run left in the worktree
 * (`leftRoute`), as it stands and under the subject every such judgment has,
 * and gives the route it names and whether the commit wrote the route
 * question of the batch, as `recordRouteJudgment` does of a new one. It
 * gives null, with nothing committed, where none is left. Its caller asks it
 * where the records owe the step `route`, before the orchestrator is asked,
 * or, in a pane, before its answer is read (`chain-command-stages.ts#route`).
 *
 * The routing is not written. The same commit carries what the end of the
 * run before kept out of the record of decisions: the questions of the
 * batch where the judgment owes them (`routeAsks`) and the record holds no
 * batch, and the step to look at the change where it owes that and the
 * record holds none (`route-left.ts#lookOwed`). The judgment is committed
 * whatever was built since, and the order then owes one on the built diff
 * where it is due (`chain/step.ts#stepOwed`).
 *
 * It throws a `ChainStop`, with nothing written and nothing committed, where
 * the routing holds a person's change, read again in the worktree's turn, so
 * an edit saved while the commit waited is neither written over nor
 * committed, and what the commit throws.
 */
export async function commitLeftRoute(place: Place, standing: Standing, skeleton: SkeletonName, inTurn: InTurn = AT_ONCE, requested = true): Promise<{ route: OrchestratorRoute["route"]; asked: boolean } | null> {
  const left = await leftRoute(place, standing);
  if (left === null) return null;
  const { worktree, directory } = place;
  const file = join(directory, ROUTING_FILE);
  const asks = await routeAsks(place, standing, skeleton, requested, left.text);
  let asked = false;
  const write = (): void => {
    if (repositoryFileText(file) !== left.text) throw new Error(overEditSays(worktree, file));
    const owes = routeOwes(directory, asks, (record) => lookOwed(left.judgment, record));
    asked = owes.asked;
    if (owes.text !== null) writeRecordFile(worktree, join(directory, RECORD_FILE), owes.text);
  };
  await commitRecords(place, [file], ROUTE_SUBJECT, { write }, inTurn);
  letJudgmentGo(await judgmentWaitsFile(worktree));
  return { route: left.judgment.route, asked };
}

/**
 * Commits what the judgment of the route the head holds still owes the
 * record of decisions, and gives whether it made that commit. The daemon
 * writes a judgment into `routing.md` first and into `decisions.md` second,
 * so where it ended between the two and another commit took `routing.md` to
 * the head, no left judgment stands for `commitLeftRoute`, and the record
 * lacks the judgment's part. That part is the questions of the batch
 * (`routeBatch`), where the work item stands in a request, as `requested`
 * says, and the worktree's record holds no batch, and the step to look at the
 * change (`route-left.ts#lookOwed`), where the head's record holds none. A
 * step that stands in the worktree alone is committed as it stands, and none
 * is added.
 *
 * Its caller asks it at each turn of the daemon's chain, before the turn
 * acts on the step the records owe. It does nothing where the head holds no
 * judgment, at the step `parked`, whose answers come first, and at the step
 * `route`, whose judgment on the built diff rewrites the route the questions
 * would name. Where a ruling on a stage's question is owed, the step read is the
 * one the records owe after it, so neither is missed behind it. It throws what `commitRecords` throws, a record that cannot be
 * read among the causes, with nothing committed.
 */
export async function commitRouteOwes(place: Place, standing: Standing, skeleton: SkeletonName, requested: boolean, inTurn: InTurn = AT_ONCE): Promise<boolean> {
  const judgment = judgmentOf(standing);
  if (judgment === null || ["parked", "route"].includes(stepUnder(skeleton, { ...standing, unruledQuestions: [] }).is)) return false;
  const { worktree, directory } = place;
  const file = join(directory, RECORD_FILE);
  const atHead = async (name: string): Promise<string> => (await fileAt(worktree, standing.head, join(standing.directory, name))) ?? "";
  const asks = holdsBatch(readDecisionRecord(repositoryFileText(file) ?? "")) ? [] : await routeBatch(place, standing, skeleton, requested, await atHead(ROUTING_FILE));
  const looks = judgment.route === "direct" && lookOwed(judgment, await atHead(RECORD_FILE)) !== null;
  if (asks.length === 0 && !looks) return false;
  const write = (): void => {
    const owes = routeOwes(directory, asks, (record) => lookOwed(judgment, record));
    if (owes.text !== null) writeRecordFile(worktree, file, owes.text);
  };
  await commitRecords(place, [file], ROUTE_OWES_SUBJECT, { write }, inTurn);
  return true;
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
 * (`commit-reads.ts#uncommittedPaths`), holds a path outside `frame`, the
 * `frame/` folder from the worktree's top, that is neither the place's
 * record of decisions nor its record of refused calls, which the commit takes
 * as every record's commit does (`stage-commit.ts#commitRecords`). `frameStage` reads it
 * before the session and `recordFrame` before its commit, so the two refuse
 * the same paths with the same sentence (`stage-commit.ts#outsideSays`).
 */
async function outsideFrame(loose: readonly string[], place: Pick<Place, "worktree" | "directory">, frame: string): Promise<string | null> {
  const records = [RECORD_FILE, REFUSALS_FILE].map((file) => relative(place.worktree, join(place.directory, file)));
  const outside = loose.filter((path) => !inFolder(path, frame) && !records.includes(path));
  return outside.length === 0 ? null : outsideSays(place.worktree, "the frame/ folder", outside);
}

/** A work item as the choice of the work items beside the frame reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface BesideItem {
  id: number;
  worktree: string;
  branch: string | null;
  baseBranch: string | null;
  archivedAt: number | null;
}

/** Another work item the frame stage's prompt names: its branch, the folder of its directory from its worktree's top where its branch's head holds that directory's `routing.md`, whether that head holds the directory's `frame/design.md`, and the number of the issue that head's `issue.md` of the directory names, or null where it holds no record the reader reads. */
export interface Beside {
  branch: string;
  directory: string | null;
  framed: boolean;
  issue: number | null;
}

/** What the choice of the work items beside reads, each where `workItemsBeside` asks for it. */
export interface BesideReads {
  /** The store's work items with their repositories, in the store's order (`repositories.ts#RepositoryStore.workItems`). */
  workItems: () => readonly { item: BesideItem; repository: { folder: string } }[];
  /** The one directory of the worktree's records that names the branch, or null (`decision-record.ts#workItemDirectory`). */
  directory: (worktree: string, branch: string) => string | null;
  /** The text of a file at a commit, or null where the commit holds none (`commit-reads.ts#fileAt`). */
  fileAt: (worktree: string, commit: string, path: string) => Promise<string | null>;
}

/**
 * The other work items the frame stage's prompt names beside `item`
 * (`frameStage`'s `others`), from the store's work items in the store's
 * order: each of the repository `repo` whose base branch is the work item's,
 * that is not the work item itself, is not archived and has a branch. A work
 * item with no base branch has none beside it, and the store is not read for
 * it. For each, the directory of its worktree's records that names
 * its branch is read, and where one stands, the work item's own worktree
 * reads at that branch whether it holds the directory's `routing.md`, and
 * where it does, whether it holds its `frame/design.md` and the issue its
 * `issue.md` names (`issue-record.ts#readIssueRecord`). The reads are taken
 * in the store's order, and a work item passed over takes none.
 */
export async function workItemsBeside(item: Pick<BesideItem, "id" | "worktree" | "baseBranch">, repo: string, reads: BesideReads): Promise<Beside[]> {
  if (item.baseBranch === null) return [];
  const beside: Beside[] = [];
  for (const other of reads.workItems()) {
    const { branch } = other.item;
    if (other.item.id === item.id || other.repository.folder !== repo || other.item.archivedAt !== null || other.item.baseBranch !== item.baseBranch || branch === null) continue;
    const found = reads.directory(other.item.worktree, branch);
    const folder = found === null ? null : relative(other.item.worktree, found);
    const routed = folder !== null && (await reads.fileAt(item.worktree, branch, `${folder}/${ROUTING_FILE}`)) !== null;
    const framed = routed && (await reads.fileAt(item.worktree, branch, `${folder}/${FRAME_FOLDER}/${DESIGN_FILE}`)) !== null;
    const issue = routed ? await reads.fileAt(item.worktree, branch, `${folder}/${ISSUE_FILE}`) : null;
    beside.push({ branch, directory: routed ? folder : null, framed, issue: issue === null ? null : (readIssueRecord(issue)?.number ?? null) });
  }
  return beside;
}

/**
 * The frame stage's prompt (`chain/prompts.ts#framePrompt`): the record of the
 * issue where the head holds one, the files of the `frame/` folder the
 * worktree holds and no commit does, which an earlier frame stage left, and
 * `others`, the other work items of the repository with the work item's base
 * branch (`workItemsBeside`). `name` is the work item's name, which the prompt gives where the
 * head holds no issue's record. Where `release` gives the release the work
 * item belongs to (`frame/design.md` H2 of #919) and the head's issue record
 * names the issue the release names for the version's move, the prompt
 * holds the line that says its pull request moves the version
 * (`release-opening.ts#versionMoveSays`, H6). Where `release` gives a release,
 * whatever the work item's issue, the prompt holds the paragraph of the order
 * the person gave it and its issues, with the description a person wrote on a milestone it took as it stood,
 * built from `release` as the caller reads it at this stage
 * (`release-opening.ts#releaseOrderSays`, #1250). `stopped` is the sentence
 * the chain's last frame stage failed with (`chain/step.ts#failedPass`), which
 * the prompt names, so what a check refused is not written again. It throws a `ChainStop` before the prompt is
 * built, so no session starts, where the frame's commit would refuse the
 * worktree as it stands (`outsideFrame`).
 */
export async function frameStage(place: Place, standing: Standing, others: readonly Beside[], name: string, release: Pick<Release, "version" | "versionMove" | "order" | "issues" | "milestone"> | null = null, stopped: string | null = null): Promise<StagePrompt> {
  const frame = frameFolder(standing);
  const loose = await uncommittedPaths(place.worktree);
  const outside = await outsideFrame(loose, place, frame);
  if (outside !== null) throw new ChainStop(outside);
  const issue = issueRecordPath(standing.directory);
  const text = await fileAt(place.worktree, standing.head, issue);
  const drafts = loose.filter((path) => inFolder(path, frame)).sort();
  const moves = release !== null && text !== null && readIssueRecord(text)?.number === release.versionMove;
  return framePrompt({ worktree: place.worktree, directory: standing.directory, head: standing.head, base: standing.base, frame, issue: text !== null ? issue : null, name, drafts, others, versionMove: moves ? versionMoveSays(release.version) : null, release: release === null ? null : releaseOrderSays(release), stopped });
}

/**
 * The framer's mark at the foot of a design, as the pull request check reads
 * it (`chain_check.py#frame_foot`): the last line that is not empty and no
 * `Reframed` line, read as `Framed <date> by <who>, before the build.`, with
 * who made it, or null where that line is no mark
 * (`chain/record-names.ts#frameFoot`).
 */
export function frameMarkOf(text: string): { when: string; who: string } | null {
  return frameFoot(text).mark;
}

/**
 * The reframe stage's prompt after a round (`chain/prompts.ts#reframePrompt`),
 * for the fold given, which folded findings of that round's record into the
 * frame, and the sentence the last such stage failed with, `stopped`. It throws a `ChainStop` before the prompt is built, so no session
 * starts, where the frame's commit would refuse the worktree as it stands
 * (`outsideFrame`).
 */
export async function reframeStage(place: Place, standing: Standing, fold: Fold, stopped: string | null = null): Promise<StagePrompt> {
  const outside = await outsideFrame(await uncommittedPaths(place.worktree), place, frameFolder(standing));
  if (outside !== null) throw new ChainStop(outside);
  return reframePrompt({ round: fold.round, worktree: place.worktree, directory: standing.directory, findings: fold.findings, grounds: fold.grounds, stopped });
}

/**
 * Reads the frame a framer's session left in the `frame/` folder of the work
 * item's directory and commits it (`chain/record-names.ts#FRAME_SUBJECT`), with
 * each file that folder holds and no commit does, for the daemon's chain, where
 * each of these holds: the worktree's head is still the commit the stage's
 * prompt named; `frame/design.md`, `frame/plan.md` and `frame/questions.md`
 * each stand as a plain file `repository-file.ts#repositoryFileText` reads; the
 * design ends with the framer's mark (`frameMarkOf`); the plan names the work
 * its build waits for in a block the reader reads, or in none, stands no block
 * that names such work where the reader does not look, and does not name the
 * issue of the head's `issue.md`
 * (`prerequisites-record.ts#readPrerequisites`); and the worktree holds
 * no change no commit holds outside that folder, but the work item's record
 * of decisions and of refused calls, which the commit takes as every record's
 * does (`stage-commit.ts#commitRecords`, `outsideFrame`). Where the head holds the
 * directory's `issue.md` and the work item stands in a request, as
 * `requested` says, it is handed over from an issue (`handedOver`), and
 * the frame's commit holds its batch too: in the worktree's turn, before the
 * commit, it writes into the directory's `decisions.md` the batch
 * `batchAtFrame` gives from the record as the worktree holds it, the
 * frame's `questions.md` and the routing the head holds, and leaves a
 * record as it is where that gives none. Where one check does not
 * hold, where the table of `questions.md` does not read (`batchAtFrame`),
 * where a `recommends:` line of the routing does not read
 * (`chain/routing.ts#modelQuestions`), which names the routing, and where the
 * record cannot be read, it throws a `ChainStop` whose
 * sentence says which, and the files stay in the worktree as the next
 * frame stage's draft. Where `after` names a round, the frame is the reframe
 * after that round, which the orchestrator's fold asked for: it is committed
 * under `chain/record-names.ts#reframeSubject` only where the design holds a
 * `Reframed <date> by framer, after round <after>.` line under its mark
 * (`chain/record-names.ts#frameFoot`), and otherwise refused as the checks
 * above are. `skeleton` is the work item's, whose routes the batch's route
 * question offers (`batchAtFrame`).
 */
export async function recordFrame(place: Place, standing: Standing, refused?: StageRefusals, inTurn: InTurn = AT_ONCE, after: number | null = null, skeleton: SkeletonName = OWL_CHAIN_SKELETON, requested = true): Promise<void> {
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
  // A reframe that left no line of its round would be owed again at the next step (`chain/step.ts#gateBefore`), so it is not committed.
  if (after !== null && !frameFoot(texts[0] ?? "").reframes.some(({ who, round }) => who === "framer" && round === String(after))) {
    throw new ChainStop(`${frame}/${DESIGN_FILE} holds no \`Reframed <date> by framer, after round ${String(after)}.\` line under the framer's mark, so the reframe after round ${String(after)} is not committed`);
  }
  const issue = await fileAt(worktree, head, issueRecordPath(standing.directory));
  try {
    readPrerequisites(texts[1] ?? "", issue === null ? null : (readIssueRecord(issue)?.number ?? null));
  } catch (error) {
    if (!(error instanceof PrerequisitesUnread)) throw error;
    throw new ChainStop(planUnreadSays(`${frame}/${PLAN_FILE}`, error));
  }
  const loose = await uncommittedPaths(worktree);
  const outside = await outsideFrame(loose, place, frame);
  if (outside !== null) throw new ChainStop(outside);
  const files = loose.filter((path) => inFolder(path, frame)).sort().map((path) => join(worktree, path));
  const [first = join(worktree, frame, DESIGN_FILE), ...more] = files;
  const batched = requested && issue !== null;
  const routing = batched ? ((await fileAt(worktree, head, `${standing.directory}/${ROUTING_FILE}`)) ?? "") : "";
  // A `recommends:` line of the routing that names no stage after the batch or no model is a hand's edit of the routing, which no frame stage mends, so it stops the stage before the frame's commit and names the routing.
  try {
    modelQuestions(routing);
  } catch (error) {
    throw new ChainStop(`${standing.directory}/${ROUTING_FILE} does not give the batch its questions of a model: ${error instanceof Error ? error.message : String(error)}`);
  }
  const batch = (record: string): string => {
    try {
      return batchAtFrame(record, texts[2] ?? "", routing, skeleton, after) ?? record;
    } catch (error) {
      throw new Error(`${frame}/${FRAME_FILES[2] ?? ""} does not give the batch its questions: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  await commitRecords(place, [first, ...more], after === null ? FRAME_SUBJECT : reframeSubject(after), { refused, swept: true, ...(batched ? { change: batch } : {}) }, inTurn);
}
