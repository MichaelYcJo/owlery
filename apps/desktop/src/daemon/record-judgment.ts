// The act that records a judgment of a work item's chain: its writes into the
// work item's record of decisions in their order, the commit that carries
// them, and what is taken back where a write fails, from what
// `judgment-records.ts` gives of each judgment; and the settlement of a
// round's open findings and the weighing of its open `should` findings on
// it, with the close blocks of the round's record. A block an earlier run
// wrote, as `judgment-left.ts` or, for a ruling, `chain/inspector-ruling.ts`
// finds it, is written no second time and is never taken back. A commit that
// fails takes no block out of the record. The chain's
// run (`daemon-chain-run.ts#ChainRunSubject`) calls each with the acts it
// takes (`JudgmentActs`). Nothing here starts a session or keeps state.
import { join } from "node:path";
import { type AskedIn, holdsRuling } from "./chain/inspector-ruling";
import { ROUNDS_FOLDER, roundFile } from "./chain/record-names";
import { withSettlementCloses } from "./chain/settlement";
import { ChainStop } from "./chain/says";
import type { Settled, Standing } from "./chain/step";
import { blobIdAt, fileAt } from "./commit-reads";
import { chainBranch } from "./daemon-chain-branch";
import type { ChainStageSubject } from "./daemon-chain-stage";
import type { RecordSubject } from "./daemon-record";
import { RECORD_FILE } from "./decision-record";
import { type Closing, type ClosingLeft, type ClosingOwed, closingLeft } from "./judgment-left";
import { type JudgmentRecord, type Written, settlementRecord, weighingRecord } from "./judgment-records";
import { writeRecordFile } from "./record-writer";
import type { Held } from "./repositories";
import { repositoryFileText } from "./repository-file";

/** The acts of the daemon a judgment is recorded with: the write of a decision and of a step into the record, the take-back of what was written, and the commit of a chain's files. */
export interface JudgmentActs {
  decided: RecordSubject["decided"];
  record: Pick<RecordSubject, "leftStep" | "withdrawn">;
  chainCommit: ChainStageSubject["chainCommit"];
}

/** What the commit of a stage carries beside its files: the calls its role's rule refused and the change of the record its answer left. */
type StageGave = Parameters<ChainStageSubject["chainCommit"]>[4];

/**
 * Makes a judgment's writes into the work item's record of decisions and
 * its commit, as `judgment-records.ts` gives them, in that order: each
 * write in turn that names no block found (`JudgmentWrite.found`), a
 * decision through `Daemon#decided` and a step through
 * `daemon-record.ts#RecordSubject.leftStep`, where one that is not written
 * takes back the writes this call made before it where the judgment says so
 * (`daemon-record.ts#RecordSubject.withdrawn`) and stops the stage with its
 * sentence; then the commit of the judgment's files under its subject,
 * with `stage`'s refused calls and record change, and with the write
 * `closes` gives from the ids of the judgment's blocks, found or written,
 * where it is given, which the commit runs. Where the commit fails, it throws
 * the failure on and leaves every block of the judgment in the record, since
 * the person can write a word on one while the commit waits its turn, and the
 * next run goes on from what the record holds.
 */
export async function recordJudgment(acts: JudgmentActs, item: Held["item"], directory: string, judgment: JudgmentRecord, stage?: StageGave, closes?: (blocks: Written) => () => void): Promise<void> {
  const blocks: Written = { decisions: [], steps: [] };
  const written: Written = { decisions: [], steps: [] };
  for (const write of judgment.writes) {
    const of = write.is === "step" ? "steps" : "decisions";
    if (write.found !== undefined) {
      blocks[of].push(write.found);
      continue;
    }
    const made = write.is === "step" ? acts.record.leftStep(item.id, write.step) : acts.decided(item.id, write.decision);
    if (made === undefined) {
      if (write.withdraws) acts.record.withdrawn(item.id, written);
      throw new ChainStop(write.unwritten);
    }
    blocks[of].push(made.id);
    written[of].push(made.id);
  }
  await acts.chainCommit(item, directory, judgment.files, judgment.subject, closes === undefined ? stage : { ...stage, write: closes(blocks) });
}

/** The settlement or the weighing `owed` names, where the work item's record of decisions holds it as its worktree does, committed or not (`judgment-left.ts#closingLeft`), or null. The round's record is named by the blob the standing's head holds of it. The chain asks before it writes that judgment's prompt, or Owlery's own. */
export async function closingFound(worktree: string, directory: string, standing: Standing, owed: Omit<ClosingOwed, "blob">): Promise<ClosingLeft | null> {
  const blob = await blobIdAt(worktree, standing.head, join(standing.directory, ROUNDS_FOLDER, roundFile(owed.round)));
  return closingLeft(repositoryFileText(join(directory, RECORD_FILE)), { ...owed, blob });
}

/** Whether the work item's record of decisions, as its worktree holds it, has the orchestrator's ruling on the question `asked` names (`chain/inspector-ruling.ts#holdsRuling`). The chain asks where the head's record does not have it, so the ruling found is one an earlier run wrote and did not commit. */
export function rulingFound(directory: string, asked: AskedIn): boolean {
  return holdsRuling(repositoryFileText(join(directory, RECORD_FILE)), asked);
}

/** A settlement or a weighing to record: which of the two, the round, each finding with its value and grounds, who made it, and the id of its decision where the record holds it already. */
export interface ClosingMade {
  what: Closing;
  round: number;
  settled: readonly Settled[];
  by: string;
  id?: number;
}

/**
 * Records a round's settlement, or the weighing of its open `should`
 * findings, as `judgment-records.ts#settlementRecord` or
 * `#weighingRecord` gives it (`recordJudgment`): one decision of the kind `route`, made by
 * `by`, with each finding's value and grounds and, where it defers one, the
 * `heavy:` line that names each deferred finding; for its `follow-up`
 * findings the step that files an issue and the step that keeps in the work
 * item's list those that cost a convenience, made by `owlery`, each where it
 * names one; and a close block under each rejected finding, `rejected`,
 * and each deferred or `follow-up` one, `deferred decision <id>`, in the
 * round's record as the head holds it, with the grounds as the answer
 * (`chain/settlement.ts#withSettlementCloses`). The decision `id` names, and
 * each step for the same findings the record holds (`judgment-left.ts#stepLeft`),
 * are not written again. It commits the two files
 * in one commit of the work item's records alone. A finding left to fix
 * stays open for the fix pass. A record that cannot take the close blocks
 * is refused before the decision is written, a step that is not written
 * takes a decision and a step this call wrote out of the record again before
 * any commit, and a commit that fails leaves the decision and its steps in it.
 */
export async function recordSettlement(acts: JudgmentActs, item: Held["item"], directory: string, standing: Standing, { what, round, settled, by, id }: ClosingMade, stage: StageGave): Promise<void> {
  const findings = standing.rounds.find((each) => each.round === round)?.findings ?? [];
  const path = join(standing.directory, ROUNDS_FOLDER, roundFile(round));
  // The record is closed as the head holds it, so a draft a cut left in the worktree takes no second close block.
  const committed = await fileAt(item.worktree, standing.head, path);
  if (committed === null) throw new ChainStop(`the round record no longer stands at ${path}`);
  const blob = await blobIdAt(item.worktree, standing.head, path);
  const judgment = (what === "weighing" ? weighingRecord : settlementRecord)({ directory, inside: standing.directory, round, settled, by, findings, branch: chainBranch(item), blob, left: { text: repositoryFileText(join(directory, RECORD_FILE)), decision: id ?? null } });
  const [roundPath] = judgment.files;
  // The record's checks and its read-back with the close blocks run here, before the decision is written, so a refusal leaves no decision, no close block and no commit.
  const closed = withSettlementCloses(committed, settled, `the ${what}'s`);
  // The close blocks name the judgment's decision, its first block, and the commit writes them into the round's record.
  await recordJudgment(acts, item, directory, judgment, stage, (blocks) => {
    const text = closed(blocks.decisions[0]!);
    return () => writeRecordFile(item.worktree, roundPath, text);
  });
}
