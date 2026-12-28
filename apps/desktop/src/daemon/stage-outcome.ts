// What a chain's stage decides, from the values its subject read
// (`daemon-chain-stage.ts#ChainStageSubject.runStage`): the rank its session
// waits for the machine with, the decision of the kind `local` an edit of a
// `.env` file owes (the one an edit of a file another program runs owes is
// `run-files.ts#runFilesDecision`'s, and the one a role's unsigned commit owes
// `role-signing.ts#unsignedDecision`'s), the change of the record of decisions the stage's
// commit carries, the stage as it ends, and, for a stage that failed, the
// commit of its own that records those decisions, the questions its answer
// asked and the steps it left. The subject keeps every read,
// session, listing, commit and throw, and their order, and calls each of
// these where it decided inline before.
import { join } from "node:path";
import type { ChainStage, ChainStageKind } from "../shared/protocol-chain";
import type { HeadlessState } from "../shared/protocol-sessions";
import type { QueueRank } from "./agent-queue";
import { signedGrounds } from "./chain/answer-steps";
import type { LeavesStep } from "./chain/answers";
import { STAGE_QUESTIONS_SUBJECT, STAGE_STEPS_SUBJECT } from "./chain/record-names";
import { ENV_HEAVY, type EnvEdit, envDecided, stageDiffers, stageName } from "./chain/says";
import { withStageQuestions } from "./chain/stage-questions";
import { withoutLine } from "./chain/unread-blocks";
import { RECORD_FILE } from "./decision-record";
import { type NewDecision, type NewStageQuestion, oneLine, readDecisionRecord, withDecision, withStep, withStepGrounds } from "./decision-record-text";
import type { LeftChange, RecordChange } from "./stage-commit";

/** The grounds of a decision of the kind `local` that marks an edit of a `.env` file. */
export const ENV_GROUNDS = "Owlery read the hash of each `.env` file of the worktree before the stage and after it, and the `.env` files that the commits made between the two reads add or change, and marks none the repository names as one it commits on purpose unless git ignores it. The reads do not say who wrote a file: the stage, the person or another program.";

/** Why a stage failed whose session ended other than `finished` and named no error of its own. */
export const SESSION_FAILED = "the session failed";

/** The subject of the commit that records what a failed stage changed on the machine, with the questions it asked and the steps it left where it did, which `chain/record-names.ts#isRecordSubject` reads as Owlery's. */
export const FAILED_STAGE_SUBJECT = "chore: record what a failed stage changed on the machine";

/** A decision of the kind `local`, as a `.env` file or a file another program runs (`run-files.ts#runFilesDecision`) that differs after a stage owes it, as a stage's unsigned commit owes it where git's settings sign (`role-signing.ts#unsignedDecision`), and as a stage whose first answer was not committed owes it (`cut-commit.ts`). */
export type LocalDecision = NewDecision & { kind: "local" };

/** The rank a stage's session waits for the machine with: behind the stages of chains that already started one in their run where its own chain did not (`staged`), and among them where it did (`agent-queue.ts`). */
export function stageRank(staged: boolean): QueueRank {
  return staged ? "running-chain" : "first-stage";
}

/**
 * The decision of the kind `local` a stage owes, from the `.env` files that
 * differ between the reads around it and that Owlery marks
 * (`env-files.ts#stageEnvEdits`): one that names each file, what became of it
 * and where it stands (`chain/says.ts#envDecided`), and no writer, by `by`,
 * heavy by `chain/says.ts#ENV_HEAVY`. It is none where no such file differs,
 * and where the reads gave none, as for a role whose grant writes nowhere or a list git did not give.
 */
export function envDecision(edits: readonly EnvEdit[] | null, kind: ChainStageKind, round: number, by: string): LocalDecision | null {
  if (edits === null || edits.length === 0) return null;
  return { kind: "local", decided: envDecided(stageDiffers(stageName(kind, round)), edits), grounds: ENV_GROUNDS, heavy: ENV_HEAVY, by };
}

/** Whose the steps of an answer are: the role that left them, and the name of its stage (`chain/says.ts#stageName`), which Owlery's sign on a step gives. */
export interface StepsOf {
  role: string;
  stage: string;
}

/** Whether a step of the record is the one given, by what it does and how, the line of an answer's block that was not read aside (`chain/unread-blocks.ts#withoutLine`). */
export const sameStep = (held: { does: string; how: string }, step: LeavesStep): boolean => withoutLine(held.does) === withoutLine(oneLine(step.does)) && held.how === oneLine(step.how);

/** Whether the record's text holds a step that stands `left` in the words of the one given, by what it does and how, whoever left it. */
const standsLeft = (text: string, step: LeavesStep): boolean => readDecisionRecord(text).steps.some((held) => held.state === "left" && sameStep(held, step));

/**
 * The change of the record of decisions a stage's commit carries
 * (`stage-commit.ts#Place.left`): a step `left` for each of `steps`, the
 * actions the answer leaves, the findings it hands over from outside the
 * work item and the blocks of it that Owlery did not read (`chain/answer-steps.ts#answerStepsOf`), by the role and, where
 * the commit leaves the stage owed, with Owlery's sign
 * (`chain/answer-steps.ts#signedGrounds`), then each question the answer asks
 * (`chain/stage-questions.ts#questionsOfStage`), then each decision of the
 * kind `local` the stage owes, in the order given; none where it owes none of
 * these. A question the record holds already is not written again
 * (`chain/stage-questions.ts#withStageQuestions`). A step that already stands
 * `left` in the same words, by what it does and how, is not left again,
 * whoever left it, nor is one for a block that was not read whose line alone
 * moved (`sameStep`): a stage that runs again finds there the one its first
 * answer left (`cut-commit.ts#withoutKept`). One the person marked `taken` is
 * left anew, since the action may be owed again. Applying the change calls
 * `taken` where it writes such decisions, so the subject knows the stage's own
 * commit took them in, even where the stage fails after that commit.
 */
export function stageChange(steps: readonly LeavesStep[], asks: readonly NewStageQuestion[], { role, stage }: StepsOf, locals: readonly LocalDecision[], taken: () => void): LeftChange | null {
  if (steps.length === 0 && asks.length === 0 && locals.length === 0) return null;
  return (text, owed) => {
    const stepped = steps.reduce((written, step) => (standsLeft(written, step) ? written : withStep(written, { ...step, grounds: owed ? signedGrounds(step.grounds, stage) : step.grounds, by: role })), text);
    const asked = withStageQuestions(stepped, asks);
    if (locals.length === 0) return asked;
    taken();
    return locals.reduce(withDecision, asked);
  };
}

/** Why a stage failed where its session ended in `state`, with the session's own error where it named one; none where the session finished. */
export function sessionFailure(state: HeadlessState, error: string | null): string | null {
  return state === "finished" ? null : (error ?? SESSION_FAILED);
}

/** Why a stage failed where what it left was refused or its commit threw `error`: the error's message, or the value as a text, with no full stop at its end, which the chain's sentence adds (`chain/says.ts#stoppedSays`). */
export function afterFailure(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
}

/** The stage `listed` as it ends at `endedAt`: `finished` where it has no failure, and `failed` with it otherwise, with the count of the calls its role's rule refused, and the limit its session ended at where `reached` names one (`ChainStage.reached`), which only a failed stage keeps. */
export function stageEnded(listed: ChainStage, failure: string | null, endedAt: number, refusals: number, reached?: ChainStage["reached"]): ChainStage {
  const ended: ChainStage = { ...listed, state: failure === null ? "finished" : "failed", failure, endedAt, refusals };
  return failure !== null && reached !== undefined ? { ...ended, reached } : ended;
}

/** The questions of a failed stage's answer that the text of the record of decisions the head holds lacks (`chain/stage-questions.ts#withStageQuestions`): none where the stage's own commit stood before it failed, and none the stage handed back as the record has it. */
export function questionsOwed(committed: string, asks: readonly NewStageQuestion[]): NewStageQuestion[] {
  return asks.filter((ask) => withStageQuestions(committed, [ask]) !== committed);
}

/** The steps of a stage's answer that the text of the record of decisions the head holds lacks (`standsLeft`), which a failed stage owes a commit: none where the stage's own commit stood before it failed. A refused call of the chain command names them, but for one that the head holds as taken and that is its answer's own (`chain-command-left.ts#recordingSteps`). */
export function stepsOwed(committed: string, steps: readonly LeavesStep[]): LeavesStep[] {
  return steps.filter((step) => !standsLeft(committed, step));
}

/**
 * The text with each step of a failed stage's answer left in it once, under
 * Owlery's sign. One that the stage's own commit wrote before git refused it
 * stands in the text already, in the answer's words and by the role, and is
 * signed where it stands. Any other step that stands `left` in the same words
 * was there before the run and keeps its own.
 */
function withFailedSteps(text: string, steps: readonly LeavesStep[], { role, stage }: StepsOf): string {
  return steps.reduce((written, step) => {
    if (!standsLeft(written, step)) return withStep(written, { ...step, grounds: signedGrounds(step.grounds, stage), by: role });
    const own = readDecisionRecord(written).steps.find((each) => each.state === "left" && each.by === role && sameStep(each, step) && each.grounds === oneLine(step.grounds));
    return own === undefined ? written : withStepGrounds(written, own.id, signedGrounds(own.grounds, stage));
  }, text);
}

/** What a failed stage left that no commit holds: the steps and the questions of its answer, and its decisions of the kind `local`. */
export interface FailedLeft {
  steps: readonly LeavesStep[];
  asks: readonly NewStageQuestion[];
  locals: readonly LocalDecision[];
}

/**
 * The commit of its own that a failed stage owes the record of decisions of
 * the work item's `directory`: the steps its answer left (`withFailedSteps`)
 * and the questions it asked that no commit holds, since the stage that runs
 * again may give neither, then its decisions of the kind `local`, since the
 * next stage's reads before it already hold what they name, unless its own
 * commit took them in before the stage failed (`taken`, which `stageChange`
 * notes). None where it owes none of these, and where the work item has no
 * directory. `marks` says whether it holds such a decision, whose subject it
 * then bears, and it bears that of a stage's questions where it holds one and
 * no such decision.
 */
export function failedStageCommit({ steps, asks, locals }: FailedLeft, of: StepsOf, taken: boolean, directory: string | null): { directory: string; files: [string]; subject: string; marks: boolean; left: RecordChange } | null {
  const owed = taken ? [] : locals;
  if ((steps.length === 0 && asks.length === 0 && owed.length === 0) || directory === null) return null;
  const marks = owed.length > 0;
  return { directory, files: [join(directory, RECORD_FILE)], subject: marks ? FAILED_STAGE_SUBJECT : asks.length > 0 ? STAGE_QUESTIONS_SUBJECT : STAGE_STEPS_SUBJECT, marks, left: (text) => owed.reduce(withDecision, withStageQuestions(withFailedSteps(text, steps, of), asks)) };
}
