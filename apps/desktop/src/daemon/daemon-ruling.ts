// The orchestrator's ruling on questions, a stage of a work item's chain:
// the session that rules on questions (`runRuling`), which the chain's run
// asks for on the question of an inspector's verdict, and the step `ruling`
// of the order, the ruling on a stage's questions that stand in the work
// item's record of decisions with none (`runOwedRuling`). The chain's run
// (`daemon-chain-run.ts#ChainRunSubject`) calls each with the acts it takes
// (`RulingActs`). What a ruling writes stands in
// `judgment-records.ts#rulingRecord`, the act that records it in
// `record-judgment.ts#recordJudgment`, and what ties one to a stage's question
// in `chain/stage-rulings.ts`. Nothing here keeps state.
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Ask } from "./chain/answers";
import type { AskedIn } from "./chain/inspector-ruling";
import { ORCHESTRATOR, rulingPrompt, rulingsOf } from "./chain/judgments";
import { unruledQuestions } from "./chain/stage-rulings";
import type { Step } from "./chain/step";
import type { ChainStageSubject } from "./daemon-chain-stage";
import { RECORD_FILE } from "./decision-record";
import { readDecisionRecord } from "./decision-record-text";
import { type Asker, rulingRecord, rulingStage } from "./judgment-records";
import { type JudgmentActs, recordJudgment } from "./record-judgment";
import type { Held } from "./repositories";
import { repositoryFileText } from "./repository-file";

/** What a ruling takes of the chain's run: the act that runs a stage's session, and the acts a judgment is recorded with. */
export interface RulingActs {
  runStage: ChainStageSubject["runStage"];
  judgment: JudgmentActs;
}

/**
 * Asks the orchestrator to rule on questions
 * (`chain/judgments.ts#rulingPrompt`), once a commit holds them. `inside` is the work item's directory from the
 * worktree's top. The prompt names the asking stage's role, and the ruling's
 * stage is listed at the round `judgment-records.ts#rulingStage` gives: for a
 * build's questions `round` is the phase, and the stage is listed at round
 * 0, since no round has run. Its answer holds one `rules:` block for each
 * question, and the daemon records each ruling and commits the record of
 * decisions, as `judgment-records.ts#rulingRecord` gives them
 * (`record-judgment.ts#recordJudgment`): a decision by `orchestrator`, with its `heavy:` line
 * where the ruling holds one, or a step `left` for the person, under the
 * subject of a judgment during the build of the phase, after the round, or
 * on the inspector's question. No ruling stops the chain: it goes on to
 * the step its records owe. The question of an inspector's `undecided`
 * verdict and a stage's question that the record holds, whose `id` is given,
 * stay owed their ruling where the commit fails: the next run then commits
 * the ruling the worktree's record holds
 * (`daemon-chain-run.ts#ChainRunSubject.runInspection`, `runOwedRuling`). An answer
 * that does not rule on each question once fails the stage, and nothing is
 * recorded. The stage is stored as a `ruling`, apart from the stages stored
 * as a `judgment` (`shared/protocol-chain.ts#CHAIN_STAGE_KINDS`).
 * `verdict` is given for an inspector's question: the run that asked it,
 * the blob of `inspection.md` it stands in, and `defers`, which is true once
 * the inspection holds more `undecided` verdicts than the ceiling of
 * rulings (`chain/step.ts#inspectionBefore`). A ruling may then also be a
 * `defer`: the daemon records the question as carried to the person, one
 * decision of the kind `route` with a `heavy:` line, and the inspector's
 * later runs answer `cleared` or `withheld` alone.
 */
export async function runRuling(acts: RulingActs, { item }: Held, directory: string, inside: string, asked: Asker, round: number, asks: readonly (Ask & { id?: number })[], verdict?: AskedIn & { defers: boolean }): Promise<void> {
  const defers = verdict?.defers ?? false;
  const stage = rulingStage(asked, round);
  const prompt = rulingPrompt({ round, worktree: item.worktree, directory: inside, by: stage.by, asked, asks, decisions: existsSync(join(directory, RECORD_FILE)), defers });
  await acts.runStage(item.id, "ruling", stage.round, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
    await recordJudgment(acts.judgment, item, directory, rulingRecord(directory, asked, round, rulingsOf(answer, asks.length, defers), asks, verdict), { refused, left });
  });
}

/**
 * Runs the step `ruling`: the ruling on the questions of one stage that have
 * none in the record of decisions the head holds. Where the worktree's record
 * holds the ruling on one of them, which a daemon that ended before its
 * commit, or a commit that failed, leaves, it commits that record as it
 * stands under the ruling's subject and starts no session, and the next turn
 * reads which questions still lack one. Otherwise the orchestrator is asked
 * for them all (`runRuling`), and each ruling opens its grounds with its
 * question's id.
 */
export async function runOwedRuling(acts: RulingActs, held: Held, directory: string, inside: string, { at, asks }: Extract<Step, { is: "ruling" }>): Promise<void> {
  const { decisions, steps, questions } = readDecisionRecord(repositoryFileText(join(directory, RECORD_FILE)) ?? "");
  if (unruledQuestions({ stageQuestions: asks, decisions, steps, questions }).length < asks.length) await recordJudgment(acts.judgment, held.item, directory, rulingRecord(directory, at.stage, at.number, [], []));
  else await runRuling(acts, held, directory, inside, at.stage, at.number, asks);
}
