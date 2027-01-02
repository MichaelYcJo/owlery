// The gate's and the inspection's stages of a work item: what each is handed
// before it runs (`gateOwed`, `inspectionStage`), and what turns the run of a
// check of the inspector module and the inspector's answer into a committed
// record
// (`recordGate`, `recordVerdict`), with the record of a check's failure that
// the daemon's chain hands to a crafter's pass (`recordFailed`). The daemon's chain
// (`daemon-chain-run.ts#ChainRunSubject.runChain`), whose stages are headless
// sessions, and the chain command (`chain-command.ts`), which a pane's session
// calls with each role's answer, share it, as they share
// `stages-before-build.ts` and `build-stages.ts`, and each of the three
// commits a stage's record through `stage-commit.ts#commitRecords`. So a
// record is written under one set of checks whoever ran the stage, and the
// daemon's reader of an inspection and the pull request check read the same
// records from both (docs/architecture.md, "Records are committed to the
// repository"). The daemon's creation of a work item from an issue commits
// the issue's record, its routing and its batch through
// `stages-before-build.ts#recordIssue`, which commits the files it writes
// itself (`worktree-stands.ts#commitPaths`) and not through `commitRecords`.
//
// The commit of a stage's records with the checks before it is
// `stage-commit.ts`'s, the steps before the build `stages-before-build.ts`'s,
// and the build stage, the review round and the fix pass with the heavy runs
// they are handed `build-stages.ts`'s.
//
// The module runs no session and no command, keeps no stage and no ledger,
// and reads no stored work item: it is given a worktree, the work item's
// directory, the standing the order was read from and the answer. Each
// refusal is thrown as a `ChainStop`, with nothing written, unless the
// function says otherwise.
import { existsSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { BUILT_BY_TRAILERS_READ, GATE_FAILURES_FOLDER, GATE_SUBJECT, VERDICT_SUBJECT, failureFile, failureSubject } from "./chain/record-names";
import { type ChainBase, batchesSince } from "./chain/standing";
import { ChainStop, withheldSays } from "./chain/says";
import { type StagePrompt, inspectionPrompt } from "./chain/prompts";
import type { StageRefusals } from "./chain/answers";
import { type Carried, type Standing, type Step, baseWritten, readFrom } from "./chain/step";
import { RECORD_FILE, ROUTING_FILE } from "./decision-record";
import { ISSUE_FILE } from "./issue-record";
import { THE_SESSION, isSessionId } from "./record-blocks";
import { writeRecordFile } from "./record-writer";
import { configTextOf } from "./records-place";
import { CLOSING_MEMO_FILE } from "./closing-memo";
import { type MemoUnread, memoUnread } from "./memo-unread";
import { runnerChanges } from "./test-runner-changes";
import { checkChanges, commandsOf, configPathOf } from "./gate-checks";
import { GATE_FILE, INSPECTION_FILE, type Verdict, baseWord, gateText, holdsNotes, inspectionText, readBaseWord, readInspection, sectionOf } from "./inspection-records";
import { commentsEnded } from "./inspection-runs";
import { routeRows } from "./routing-declaration";
import { type MayResume, type VerdictReads, earlierInspection, inspectionMayResume } from "./session-resume";
import { AT_ONCE, type InTurn, type Place, type RecordChange, commitRecords, looseOutside, noChangeOutside } from "./stage-commit";
import { commitNamed, commitsOutside, diffBetween, fileAt, heldCommit, holdsCommit, newestCommitOf, trailerValues, worktreeHead } from "./commit-reads";
import { BROAD_GATE_CHECK, type Check, WorkflowRefusal } from "./workflow";
import { inspectorChoiceAt, workflowChanged } from "./workflow-choice";
import { type Failure, failureRecordText } from "./gate-failure-record";
import { RAN_IN_WORKTREE, whereDecision } from "./gate-where";
import { oneLine, readDecisionRecord, withDecision } from "./decision-record-text";

// ---------------------------------------------------------------------------
// The gate: the checks of the inspector module.

/**
 * The command of the check of the inspector module named `check`, which the
 * gate's step owes (`chain/step.ts#checkOwed`), for a run at the head the
 * order was read at: its key of the records root's `config.json` in the
 * worktree (`gate-checks.ts#checkCommandOf`), with the check, that head and
 * the commit the run's record names as its base. It reads the command of
 * every check the standing names before it gives the one owed
 * (`gate-checks.ts#commandsOf`). It throws an `Error` whose message is the
 * second half of a sentence, with nothing started, where the worktree's
 * head is no longer that head, where the worktree holds a change outside the
 * work item's directory, where the module names no such check, where the key
 * of any check holds no command, naming the check and the key, and where the
 * chain has no base commit. So the command the caller then runs is the one
 * the head commit holds, and the tree it runs on is that commit's.
 */
export async function gateOwed(place: Place, standing: Standing, base: ChainBase, check: string): Promise<{ command: string; head: string; base: string; check: Check }> {
  const { worktree, directory } = place;
  const head = await worktreeHead(worktree);
  if (head !== standing.head) throw new Error(`the worktree's head moved from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)} while Owlery read the records`);
  const loose = await looseOutside(worktree, directory);
  if (loose !== null) throw new Error(loose);
  const owed = standing.checks.find(({ name }) => name === check);
  if (owed === undefined) throw new Error(`the work item's inspector module names no check ${check}`);
  // The worktree holds no change outside the work item's directory, so its config.json is the head's.
  const command = commandsOf(configTextOf(worktree), standing.checks).get(check) ?? "";
  if (base.commit === null) throw new Error("the work item records no commit its branch was cut at, so the run's record has no base to name");
  return { command, head, base: base.commit, check: owed };
}

/**
 * Records a run of the check `run.check` of the inspector module that exited
 * with 0: where the head and the tree stand as they stood before the run, it
 * appends one run block, `run: <head> against <base commit>`, with a line
 * `check: <name>` where the check is not the broad gate, to `trail/gate.md`
 * as the head holds the file (`inspection-records.ts#gateText`), below the
 * note of a failure its check's pass rejected where `note` gives one
 * (`gate-stage.ts#rejectedNoteSays`), below the sentence of an earlier
 * run that failed while the machine was over its load where `earlier` gives
 * one, with below it the paragraph of the processes that earlier run left
 * where `earlierLeft` gives one, below the notes the run's command left where
 * `notes` gives them (`gate-folder.ts#gateFolder`), below the paragraph of
 * the processes this run left where `left` gives one
 * (`gate-leftovers.ts#leftParagraph`), and below the paragraph of where the
 * check ran, which each run gets (`gate-where.ts#ranWhere`, `where`), and
 * commits it. Where that paragraph names something, the commit's record of
 * decisions holds it too, once (`gate-where.ts#whereDecision`). It throws a
 * `ChainStop`, with nothing committed, where the head moved during the run,
 * where the command left a change outside the work item's directory, and
 * where the reader refuses a line of the notes, with the reader's sentence.
 */
export async function recordGate(place: Place, run: { head: string; base: string; check: string; note?: string | null; earlier?: string | null; earlierLeft?: string | null; notes?: string | null; left?: string | null; where?: string }, inTurn: InTurn = AT_ONCE): Promise<void> {
  const { worktree, directory } = place;
  const file = join(directory, GATE_FILE);
  await headStood(worktree, run.head);
  const left = await looseOutside(worktree, directory);
  if (left !== null) throw new ChainStop(`after the run ${left}`);
  // The record's text is built on the file as the head holds it, so no line the worktree alone holds is committed with the run.
  const stood = await fileAt(worktree, run.head, relative(worktree, file));
  const above = [run.note ?? null, run.earlier ?? null, run.earlierLeft ?? null].filter((text): text is string => text !== null).join("\n\n");
  await commitRecords(place, [file], GATE_SUBJECT, { write: () => writeRecordFile(worktree, file, gateText(stood, basename(directory), { head: run.head, base: run.base, check: run.check === BROAD_GATE_CHECK.name ? null : run.check }, above === "" ? null : above, run.notes ?? null, run.left ?? null, run.where)), change: decidesWhere(run.where ?? RAN_IN_WORKTREE) }, inTurn);
}

/** The change of the record of decisions that a check's paragraph of where it ran owes: the decision in its words, unless the record holds one, and none where it names nothing. */
function decidesWhere(where: string): RecordChange | undefined {
  const decision = whereDecision(where, "owlery");
  if (decision === null) return undefined;
  return (text) => (readDecisionRecord(text).decisions.some(({ decided }) => decided === oneLine(decision.decided)) ? text : withDecision(text, decision));
}

/** Throws a `ChainStop` where the worktree's head is no longer `head`, the commit a run of a check ran on. */
async function headStood(worktree: string, head: string): Promise<void> {
  const after = await worktreeHead(worktree);
  if (after !== head) throw new ChainStop(`the worktree's head moved during the run, from ${head.slice(0, 7)} to ${after.slice(0, 7)}, so the command did not run on one commit`);
}

/**
 * Records a failure of a check that the gate's stage hands to a crafter's
 * pass (`chain/failed-gate.ts#afterFailure`): where the head stands as it
 * stood before the run, it writes the open failure record
 * `trail/gate-failures/failure-<N>.md` of the work item's directory
 * (`gate-failure-record.ts#failureRecordText`), with nothing the command
 * printed, and commits it with the subject
 * `chain/record-names.ts#failureSubject`. A change the command left outside
 * the work item's directory is no part of the commit, and the pass's prompt
 * names it as a draft (`gate-failure-stages.ts#failurePrompt`). It throws a
 * `ChainStop`, with nothing committed, where the head moved during the run
 * and where the record would not read, as for an exit code of 0.
 */
export async function recordFailed(place: Place, failure: Failure, inTurn: InTurn = AT_ONCE): Promise<void> {
  const { worktree, directory } = place;
  await headStood(worktree, failure.head);
  const file = join(directory, GATE_FAILURES_FOLDER, failureFile(failure.number));
  await commitRecords(place, [file], failureSubject(failure.number), { write: () => writeRecordFile(worktree, file, failureRecordText({ workItem: basename(directory), ...failure })) }, inTurn);
}

// ---------------------------------------------------------------------------
// The inspection.

/**
 * The `target:` line the verdict of an inspection owed at a standing carries:
 * the step's commit (`Standing.inspected`), then `against` and the word the
 * record names the base by (`chain/step.ts#baseWritten`) joined with `@` to
 * the commit the base stood at when the standing was read
 * (`inspection-records.ts#baseWord`).
 */
function inspectionTarget(standing: Standing, step: Extract<Step, { is: "inspection" }>): string {
  return `${step.commit} against ${baseWord(baseWritten(standing), standing.baseHead)}`;
}

/**
 * The `target:` line an answer's verdict is recorded with where the prompt it
 * answers was written at an earlier reading of the records, as in a pane: the
 * line the answer holds, where it names the step's commit, the base's word
 * and a commit, whole, that the base now is or holds, since the base may have
 * gained commits while the inspector read; and otherwise the line a prompt
 * written now would give (`inspectionTarget`), which the answer is then
 * refused against (`inspection-records.ts#sectionOf`).
 */
export async function answeredTarget(worktree: string, standing: Standing, step: Extract<Step, { is: "inspection" }>, answer: string): Promise<string> {
  const now = inspectionTarget(standing, step);
  // The answer's own comments left open are ended as the section is taken (`inspection-records.ts#sectionOf`).
  const said = readInspection(commentsEnded(answer)).verdicts.at(-1);
  if (said === undefined || said.commit !== step.commit || standing.baseHead === null) return now;
  const { name, commit } = readBaseWord(said.base);
  if (name !== baseWritten(standing) || commit === null) return now;
  return (await heldCommit(worktree, commit, standing.baseHead)) === commit ? said.target : now;
}

/**
 * The inspection's prompt (`chain/prompts.ts#inspectionPrompt`) and the
 * `target:` line its verdict carries (`inspectionTarget`), the prompt naming
 * the gate's commit where it is an earlier one than the inspected commit. What
 * the branch changed since it left its base is read against the commit of the
 * base that line names. The paths and
 * the diff are what changed since the commit the newest verdict block
 * clears, where it clears and is an ancestor of the inspected commit, which a
 * later commit or the base lapsed, and otherwise since the branch left its
 * base, as round 1 reads it (`commit-reads.ts#diffBetween`). Each path at
 * which it lapsed with the base (`Standing.sinceCleared`) is named with its
 * diff since the branch left its base, on a resumed session too.
 * The prompt names the findings the step owes a confirmation (`Step.owed`),
 * and each file of the work item's workflow that the head changed since it
 * left the base (`workflow-choice.ts#workflowChanged`), each path of those
 * and of a diff from there at which the commits the branch and its base share
 * conflict,
 * each check of the inspector module beyond the broad gate with the commit
 * its newest run names, told as before the target or after it, and each
 * value of `config.json` a check runs or reads that the branch changed up
 * to the inspected commit since it left the base (`gate-checks.ts#checkChanges`).
 * Where the base names the check on GitHub that runs the broad gate
 * (`Standing.testRunner`), it names that check in the place of the gate's
 * record and its commit, with each path the branch changed that the check may
 * run from, and under a name or none it names a change the branch makes of
 * that key (`test-runner-changes.ts#runnerChanges`).
 * It also names, where each holds, that the gate's record at the head holds
 * text the newest run of a check of the inspector module
 * (`Standing.checks`) wrote above that run's block
 * (`inspection-records.ts#holdsNotes`), the last round
 * record's findings fixed in the records alone and the commits after its
 * target that change a path outside the work item's directory
 * (`roundsUnread`), and the rows of the closing memo no round read,
 * or why that memo does not read (`memoRowsUnread`), which the inspector's definition tells it to
 * read. Where the route takes no review round, it names the batches of the
 * person's line comments no cleared inspection read (`batchesCleared`).
 * `carried` is the questions the orchestrator carried to the person, given
 * where the daemon's chain offers `cleared` and `withheld` alone
 * (`chain/step.ts#inspectionBefore`), and null where it offers all three.
 * `mayResume` is what the daemon's chain starts the inspection with where it
 * goes on from the session of the newest one, whose paths and diff are what
 * changed since the commit that inspection read, whatever its verdict reads,
 * and null where it starts on a new session whatever the ledger holds
 * (`session-resume.ts#earlierInspection`).
 */
export async function inspectionStage(place: Place, standing: Standing, step: Extract<Step, { is: "inspection" }>, base: ChainBase, carried: readonly Carried[] | null = null): Promise<{ prompt: StagePrompt; target: string; mayResume: MayResume | null }> {
  const { worktree, directory } = place;
  const target = inspectionTarget(standing, step);
  // The base may gain a commit while the prompt is written, so each read below takes the commit the target names. A chain that reads the branch against another name than the standing's, as where that base is gone, reads that name.
  const against = base.reads === standing.base && standing.baseHead !== null ? standing.baseHead : base.reads;
  // An inspection that lapsed, which the newest verdict block names, hands the inspector the part that changed since its commit: the newest block's run is the one before this.
  const cleared = standing.clearedCommit;
  const earlier = cleared !== null && (await holdsCommit(worktree, step.commit, cleared)) ? { run: step.run - 1, commit: cleared } : null;
  const { paths, text: diff, conflicts } = earlier === null ? await diffBetween(worktree, against, step.commit, true) : await diffBetween(worktree, earlier.commit, step.commit, false);
  // Where that inspection lapsed with the base, the diff since its commit can show nothing, so the prompt carries those paths' own diff.
  const lapsedAt = earlier === null ? [] : (standing.sinceCleared ?? []).flatMap(({ path, on }) => (on === "base" ? [path] : []));
  const withBase = lapsedAt.length === 0 ? null : await diffBetween(worktree, against, step.commit, true, lapsedAt);
  const changed = await workflowChanged(worktree, directory, standing.head, against);
  // A check runs the command the branch's own config.json holds, so the prompt names each value of it a check runs or reads that the branch changed.
  const changes = await checkChanges(worktree, configPathOf(standing.directory), step.commit, against, standing.checks);
  // A check the module orders after the broad gate ran on a commit after the target, which the closing records alone follow it by, so the prompt tells the two orders apart.
  const checks = await Promise.all(standing.beyond.map(async ({ name, commit }) => ({ name, commit: commit === step.commit ? null : commit, after: commit !== null && commit !== step.commit && (await holdsCommit(worktree, commit, step.commit)) })));
  const shares = [...(withBase?.conflicts ?? []), ...(changed?.conflicts ?? [])];
  const stands = (...path: string[]): boolean => existsSync(join(directory, ...path));
  const runner = await runnerChanges(worktree, configPathOf(standing.directory), step.commit, against);
  // Each check of the module writes its own blocks and notes, so the notes are read per check, a block of the broad gate naming no check. Where the base names the check that runs the broad gate, a run of it in the record is owed by no step, and its notes are read for none.
  const noted = standing.checks.filter(({ name }) => standing.testRunner === null || name !== BROAD_GATE_CHECK.name);
  const notes = holdsNotes((await fileAt(worktree, standing.head, join(standing.directory, GATE_FILE))) ?? "", noted.map(({ name }) => (name === BROAD_GATE_CHECK.name ? null : name)));
  const lastRound = await roundsUnread(worktree, standing, step.commit);
  const memo = await memoRowsUnread(worktree, standing, step.commit);
  const batches = standing.review === "straight to the PR" ? await batchesCleared(worktree, standing, step.commit) : [];
  const given = { run: step.run, worktree, directory: standing.directory, target, gate: standing.gateCommit === step.commit ? null : standing.gateCommit, rounds: standing.rounds.map(({ round }) => round), part: standing.rounds.at(-1)?.shared, decisions: stands(RECORD_FILE), frame: stands("frame"), phases: stands("trail", "phases"), changelog: stands("changelog.md"), issue: stands(ISSUE_FILE), earlier, withBase: withBase === null ? null : { paths: lapsedAt, diff: withBase.text }, carried, paths, diff, owed: step.owed, changed, conflicts: [...new Set([...conflicts, ...shares])], checks, checkChanges: changes, notes, lastRound, memo, batches, testRunner: standing.testRunner, runnerChanges: runner };
  const prompt = inspectionPrompt(given);
  const before = earlierInspection(standing, await verdictReads(worktree, standing, step.commit));
  if (before === null || standing.verdictCommit === null) return { prompt, target, mayResume: null };
  const since = await diffBetween(worktree, standing.verdictCommit, step.commit, false);
  return { prompt, target, mayResume: inspectionMayResume(before, inspectionPrompt({ ...given, read: { run: step.run - 1, commit: standing.verdictCommit }, paths: since.paths, diff: since.text, conflicts: shares })) };
}

/**
 * What git says of the commit the newest verdict names, for the inspection
 * of `inspected` (`session-resume.ts#VerdictReads`), or null where no verdict
 * stands or the repository holds no commit of that name. The head the
 * verdict's inspection started on is the parent of the newest commit that
 * changed `inspection.md`, since `recordVerdict` writes none where the head
 * moved. The last round record answers for the earlier ones, since each
 * round's target follows the one before it.
 */
async function verdictReads(worktree: string, standing: Standing, inspected: string): Promise<VerdictReads | null> {
  const { verdictCommit } = standing;
  if (verdictCommit === null) return null;
  const recorded = await newestCommitOf(worktree, join(standing.directory, INSPECTION_FILE));
  const last = standing.rounds.at(-1);
  return {
    startedOn: recorded === null ? null : await commitNamed(worktree, `${recorded}^`),
    held: await holdsCommit(worktree, inspected, verdictCommit),
    roundAfter: last !== undefined && !(await holdsCommit(worktree, verdictCommit, readFrom(last))),
  };
}

/**
 * The records of the batches of the person's line comments that the
 * inspected commit `inspected` holds and the commit of the newest verdict
 * block that clears does not, or every batch it holds where no block clears
 * or the repository holds no commit of that name
 * (`chain/standing.ts#batchesSince`): what an inspection reads where the
 * route takes no review round, and no earlier inspection cleared.
 */
async function batchesCleared(worktree: string, standing: Standing, inspected: string): Promise<string[]> {
  const cleared = standing.verdicts.findLast(({ is }) => is === "cleared");
  const since = cleared === undefined ? null : await commitNamed(worktree, cleared.commit);
  return batchesSince(worktree, inspected, standing.directory, since);
}

/**
 * What the last round record leaves no round to read, for the inspection's
 * prompt: the commit the commits after that round are read from
 * (`chain/step.ts#readFrom`), the findings of it closed `fixed` by a
 * fix of the work item's records alone (`Standing.recordsOnly`), as
 * `round-<N>#<n>`, and the commits of the branch's own after it, up to
 * the inspected commit, that change a path outside the work item's directory,
 * merges and the commits the base holds aside. A commit a close of that record
 * names is among them: the inspector's definition has it read the commits
 * that no `fixed` close names, since the confirmation owed reads those. Null
 * where no round record stands.
 */
async function roundsUnread(worktree: string, standing: Standing, inspected: string): Promise<{ target: string; recordsOnly: string[]; unread: string[] } | null> {
  const last = standing.rounds.at(-1);
  if (last === undefined) return null;
  const recordsOnly = last.findings.flatMap(({ number }) => (standing.recordsOnly.includes(number) ? [`round-${String(last.round)}#${String(number)}`] : []));
  const unread = await commitsOutside(worktree, readFrom(last), inspected, standing.baseHead, standing.directory);
  return { target: readFrom(last), recordsOnly, unread };
}

/** The rows of the closing memo no round read, or why it does not read, from the memo as the inspected commit and the last round record's target hold it (`memo-unread.ts#memoUnread`). */
async function memoRowsUnread(worktree: string, standing: Standing, inspected: string): Promise<MemoUnread> {
  const memoAt = (commit: string): Promise<string | null> => fileAt(worktree, commit, join(standing.directory, CLOSING_MEMO_FILE));
  const last = standing.rounds.at(-1);
  return memoUnread(await memoAt(inspected), last === undefined ? null : { memo: await memoAt(readFrom(last)) });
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
 * which holds none of Owlery's lines, each of whose `confirms:` lines names a
 * finding of the last round record closed `fixed`, and which, where it
 * reads `cleared`, confirms each finding the step owes a confirmation
 * (`Step.owed`); an inspecting session and its model
 * are named, and the inspecting session is not `the session`, which names a
 * builder; one session or more is named as
 * having built the work, and the inspecting session is none of them; and the
 * worktree's head is the one the step was read at, so each check the step
 * found to hold still holds there, with no change outside the work item's directory; and the row and
 * the key of the inspected commit choose a workflow that names an inspector
 * module there (`workflow-choice.ts#inspectorChoiceAt`), whose names the
 * block's `workflow:` and `inspector:` lines hold. Where one does not hold,
 * nothing is written.
 *
 * The sessions that built the work are `the session` where the
 * `Implementation` row of the `routing.md` the head holds reads so
 * (`routing-declaration.ts#routeRows`), then the id of each build stage's and
 * each fix pass's session, read from the trailer `AICD-Built-By:`, from
 * `IADD-Built-By:` of a commit written under the method's earlier name, and
 * from `Seal-Built-By:` of a commit written before the rename to IADD, of
 * the commits on the inspected commit's own line that neither the base's commit
 * nor the base the branch left holds, so of none of the base's commits,
 * whether a merge, a fast-forward or a rebase put it on the branch.
 *
 * Where `offersUndecided` is false, which the daemon's chain gives past the
 * ceiling of rulings, a verdict that reads `undecided` is refused the same
 * way, and nothing is written. The commit the daemon keeps names, as what
 * follows it, the sentence a `withheld` verdict stops the chain with. It
 * gives the verdict the section stands as.
 */
export async function recordVerdict(
  place: Place,
  standing: Standing,
  step: Extract<Step, { is: "inspection" }>,
  base: ChainBase,
  given: { answer: string; target: string; inspectedBy: string | null; model: string | null; version: string; refused?: StageRefusals; offersUndecided?: boolean },
  inTurn: InTurn = AT_ONCE,
): Promise<Verdict> {
  const { worktree, directory } = place;
  const file = join(directory, INSPECTION_FILE);
  let section: string;
  try {
    // A `confirms:` line names a finding of the last record closed `fixed`, and a `cleared` verdict confirms each the step owes.
    const last = standing.rounds.at(-1);
    const confirmable = last === undefined ? [] : last.findings.flatMap(({ number, close }) => (close?.verdict === "fixed" ? [`round-${String(last.round)}#${String(number)}`] : []));
    section = sectionOf(given.answer, { run: step.run, target: given.target, owed: step.owed, confirmable });
  } catch (error) {
    throw new ChainStop(error instanceof Error ? error.message : String(error));
  }
  if (given.inspectedBy === null) throw new ChainStop("its session named no id of its own, and a verdict names the session that inspected");
  if (given.inspectedBy === THE_SESSION) throw new ChainStop(`the inspecting session is named \`${THE_SESSION}\`, which names the session that built the work, and a session that built gives no verdict`);
  if (given.model === null) throw new ChainStop("its session named no model, and a verdict names the model that inspected");
  const head = await worktreeHead(worktree);
  if (head !== standing.head) throw new ChainStop(`the worktree's head moved during the inspection, from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)}, so the head the inspector read is no longer the branch's`);
  await noChangeOutside(worktree, directory);
  let chosen: { workflow: string; inspector: string };
  try {
    chosen = await inspectorChoiceAt(worktree, directory, step.commit);
  } catch (error) {
    if (!(error instanceof WorkflowRefusal)) throw error;
    throw new ChainStop(`its verdict names the workflow the inspected commit chooses, and ${error.message.replace(/^The /u, "the ").replace(/\.$/u, "")}`);
  }
  const routing = await fileAt(worktree, head, relative(worktree, join(directory, ROUTING_FILE)));
  const passes = base.commit === null ? [] : (await trailerValues(worktree, [base.commit, base.reads], step.commit, BUILT_BY_TRAILERS_READ)).filter(isSessionId);
  const builtBy = [...(routeRows(routing ?? "")?.implementation === THE_SESSION ? [THE_SESSION] : []), ...passes];
  const stood = await fileAt(worktree, head, relative(worktree, file));
  let written: string;
  try {
    written = inspectionText(stood, basename(directory), section, { builtBy, inspectedBy: given.inspectedBy, model: given.model, version: given.version, ...chosen });
  } catch (error) {
    throw new ChainStop(error instanceof Error ? error.message : String(error));
  }
  const newest = readInspection(written).verdicts.at(-1);
  if (newest === undefined) throw new ChainStop("the section appended to the inspection holds no verdict");
  if (given.offersUndecided === false && newest.is === "undecided") throw new ChainStop("its verdict is `undecided`, and this inspection offered `cleared` and `withheld` alone, since the ceiling of rulings is past");
  await commitRecords(place, [file], VERDICT_SUBJECT, { texts: [[file, written]], stops: newest.is === "withheld" ? withheldSays(newest.says ?? "") : null, refused: given.refused }, inTurn);
  return newest;
}
