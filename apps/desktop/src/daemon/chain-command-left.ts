// What the chain command does with the steps a role's answer leaves for the
// person: the subcommands that record an answer, `route`, `round`,
// `fix-pass`, `comments` and `inspect`, run inside `recordingSteps`, so the
// commit of the record each makes carries the steps, what it prints names
// them under `left`, and a refusal names those no commit holds. The steps are
// read by `chain/answer-steps.ts` and written by
// `stage-outcome.ts#stageChange`, as the daemon's chain does. A refused call
// takes those it wrote out of the worktree's record again. This module
// commits nothing itself.
import { rmSync } from "node:fs";
import { join, relative } from "node:path";
import type { ChainStageKind } from "../shared/protocol-chain";
import { type AnswerSteps, answerStepsOf } from "./chain/answer-steps";
import type { LeavesStep } from "./chain/answers";
import { chainStoppedSays, stageName } from "./chain/says";
import { type CommandContext, Refusal, here } from "./chain-command-here";
import { fileReadAt } from "./commit-reads";
import { RECORD_FILE, writeRecord } from "./decision-record";
import { addedBlockIn, addedBlocks, oneLine, readDecisionRecord, withoutAddedBlock } from "./decision-record-text";
import { recordRespelling } from "./machine-paths";
import { repositoryFileText } from "./repository-file";
import type { Place } from "./stage-commit";
import { sameStep, stageChange, stepsOwed } from "./stage-outcome";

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
    .steps.filter((held) => held.state === "left" && steps.some((step) => sameStep(held, step)))
    .map(({ does }) => does);

/** What a refused call says of the steps no commit holds. */
export const stepsUncommittedSays = (steps: readonly LeavesStep[]): string => `No commit holds what the answer leaves for the person: ${steps.map(({ does }) => `"${oneLine(does)}"`).join(", ")}. The same call with the file records ${steps.length === 1 ? "it" : "them"} once the cause is mended.`;

/** The text of the record of decisions the worktree's head holds, empty where it holds none. It throws where the worktree, its head or the record there cannot be read. */
async function committedRecord(context: CommandContext): Promise<string> {
  const { worktree, head, directory } = await here(context);
  return directory === null ? "" : ((await fileReadAt(worktree, head, relative(worktree, join(directory, RECORD_FILE)).split("\\").join("/"))) ?? "");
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
 *
 * Before that sentence, the steps the refused call wrote go out of the
 * worktree's record of decisions again, where no commit holds them and each
 * stands as the call wrote it: the view would list them, and one the person
 * marked taken there would be left a second time by the same call. A record
 * the call made for them alone goes with them. A refused `route` leaves its
 * step in place, since the next `route` commits the judgment and the step it
 * left (`stages-before-build.ts#commitLeftRoute`). Nothing goes where the
 * head cannot be read.
 *
 * Where the call was refused before the records owed its stage, its answer
 * may stand recorded already. A step the head's record holds as taken, by the
 * same role and on the same grounds, is then this answer's, and is not
 * named. Where the records owed the stage, such a step is of an earlier run,
 * and the answer's own is named.
 */
export async function recordingSteps(context: CommandContext, role: string, read: () => string, record: (handed: HandedAnswer) => Promise<object>): Promise<object> {
  let answer: AnswerSteps | null = null;
  let passed = false;
  let left: string[] = [];
  let owed = false;
  const takeOut: ((committed: string) => void)[] = [];
  const respell = recordRespelling(context.cwd, context.env);
  // Each text of the stage comes out of its answer, so a step is told from the record's in one spelling.
  const answered = (): AnswerSteps => answerStepsOf(respell(read()), role);
  const take = (): TakenAnswer => {
    const { rest, steps, refused } = (answer = answered());
    return {
      rest,
      at: (place, kind, round) => {
        owed = true;
        if (refused !== null) throw refused;
        const change = stageChange(steps, [], { role, stage: stageName(kind, round) }, [], () => {});
        if (change === null) return place;
        return {
          ...place,
          left: (text, staysOwed) => {
            const changed = change(text, staysOwed);
            left = doneBy(changed, steps);
            if (kind === "route") return changed;
            const file = join(place.directory, RECORD_FILE);
            const made = repositoryFileText(file) === null;
            takeOut.push((committed) => {
              const loose = addedBlocks(text, changed).filter((block) => addedBlockIn(committed, block) === null);
              const stands = repositoryFileText(file) ?? "";
              const without = loose.reduce((next, block) => (addedBlockIn(next, block) === "as added" ? withoutAddedBlock(next, block) : next), stands);
              if (without === stands) return;
              // The blank lines that parted the steps from the text above them go too, since a change of the record beside a verdict makes the inspection lapse (`left-steps.ts`).
              const back = without.trimEnd() === text.trimEnd();
              if (back && made) rmSync(file);
              else writeRecord(place.worktree, place.directory, () => (back ? text : without));
            });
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
    let committed = "";
    try {
      committed = await committedRecord(context);
      for (const each of takeOut) each(committed);
    } catch {
      // What cannot be read or written stays as it stands, and the sentence below names the steps.
    }
    try {
      answer ??= answered();
    } catch {
      throw error;
    }
    // One that stands `left` at the head is in no step `stepsOwed` gives, so what matches here is taken.
    const recorded = (step: LeavesStep): boolean => !owed && readDecisionRecord(committed).steps.some((held) => held.by === role && sameStep(held, step) && held.grounds.startsWith(oneLine(step.grounds)));
    const uncommitted = stepsOwed(committed, answer.steps).filter((step) => !recorded(step));
    if (uncommitted.length === 0) throw error;
    const message = error instanceof Error ? error.message : String(error);
    throw new Refusal(`${(error instanceof Refusal ? message : chainStoppedSays(message)).trimEnd()}\n${stepsUncommittedSays(uncommitted)}`);
  }
}
