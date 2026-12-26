// What the chain command does with the steps a role's answer leaves for the
// person: the subcommands that record an answer, `route`, `round`,
// `fix-pass`, `comments` and `inspect`, run inside `recordingSteps`, so the
// commit of the record each makes carries the steps, what it prints names
// them under `left`, and a refusal names those no commit holds. The steps are
// read by `chain/answer-steps.ts` and written by
// `stage-outcome.ts#stageChange`, as the daemon's chain does. This module
// commits nothing itself.
import { join, relative } from "node:path";
import type { ChainStageKind } from "../shared/protocol-chain";
import { type AnswerSteps, answerStepsOf } from "./chain/answer-steps";
import type { LeavesStep } from "./chain/answers";
import { chainStoppedSays, stageName } from "./chain/says";
import { type CommandContext, Refusal, here } from "./chain-command-here";
import { fileAt } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { oneLine, readDecisionRecord } from "./decision-record-text";
import type { Place } from "./stage-commit";
import { stageChange, stepsOwed } from "./stage-outcome";

/** A role's answer, as a subcommand records it. */
export interface TakenAnswer {
  /** The answer as the stage's recorder reads it (`chain/answer-steps.ts#AnswerSteps.rest`). */
  rest: string;
  /** The place the stage's record is committed at, with the steps of the answer as its change of the record of decisions (`stage-commit.ts#Place.left`). It throws the refusal of a `leaves:` block that does not read, a `ChainStop`. */
  at: (place: Place, kind: ChainStageKind, round: number) => Place;
}

/** The answer's file, as a subcommand is handed it. */
export interface HandedAnswer {
  /** Reads the file and takes its steps. It throws what the read of the file throws. */
  take: () => TakenAnswer;
  /** Says that the call uses no file, so a refusal names no step of it. */
  passOver: () => void;
}

/** What each step of the answer that stands `left` in the record's text does, as the record holds it, in the record's order. */
const doneBy = (text: string, steps: readonly LeavesStep[]): string[] =>
  readDecisionRecord(text)
    .steps.filter(({ does, how, state }) => state === "left" && steps.some((step) => oneLine(step.does) === does && oneLine(step.how) === how))
    .map(({ does }) => does);

/** What a refused call says of the steps no commit holds. */
export const stepsUncommittedSays = (steps: readonly LeavesStep[]): string => `No commit holds what the answer leaves for the person: ${steps.map(({ does }) => `"${oneLine(does)}"`).join(", ")}. The same call with the file records ${steps.length === 1 ? "it" : "them"} once the cause is mended.`;

/** The text of the record of decisions the worktree's head holds, empty where the worktree, its head or the record cannot be read. */
async function committedRecord(context: CommandContext): Promise<string> {
  try {
    const { worktree, head, directory } = await here(context);
    return directory === null ? "" : ((await fileAt(worktree, head, relative(worktree, join(directory, RECORD_FILE)).split("\\").join("/"))) ?? "");
  } catch {
    return "";
  }
}

/**
 * Runs `record`, a subcommand that records the answer of a stage run as
 * `role`, whose file `read` gives, and gives what it prints with the key
 * `left`: what each step the answer gave does, as the record of decisions the
 * call committed holds it (`doneBy`), and none where the answer gave none or
 * the call used no file. Where `record` throws, whatever refused the call, the
 * sentence is followed by one that names each step of the answer the head's
 * record does not hold (`stage-outcome.ts#stepsOwed`), the file read for it
 * where `record` had not come to that, but for a call that passed the file
 * over. A file that cannot be read adds nothing. An answer that leaves no
 * step changes nothing of what a refused call says.
 */
export async function recordingSteps(context: CommandContext, role: string, read: () => string, record: (handed: HandedAnswer) => Promise<object>): Promise<object> {
  let answer: AnswerSteps | null = null;
  let passed = false;
  let left: string[] = [];
  const take = (): TakenAnswer => {
    const { rest, steps, refused } = (answer = answerStepsOf(read(), role));
    return {
      rest,
      at: (place, kind, round) => {
        if (refused !== null) throw refused;
        const change = stageChange(steps, [], { role, stage: stageName(kind, round) }, [], () => {});
        if (change === null) return place;
        return {
          ...place,
          left: (text, owed) => {
            const changed = change(text, owed);
            left = doneBy(changed, steps);
            return changed;
          },
        };
      },
    };
  };
  try {
    return {
      ...(await record({
        take,
        passOver: () => {
          passed = true;
        },
      })),
      left,
    };
  } catch (error) {
    if (passed) throw error;
    try {
      answer ??= answerStepsOf(read(), role);
    } catch {
      throw error;
    }
    const uncommitted = answer.steps.length === 0 ? [] : stepsOwed(await committedRecord(context), answer.steps);
    if (uncommitted.length === 0) throw error;
    const message = error instanceof Error ? error.message : String(error);
    throw new Refusal(`${(error instanceof Refusal ? message : chainStoppedSays(message)).trimEnd()}\n${stepsUncommittedSays(uncommitted)}`);
  }
}
