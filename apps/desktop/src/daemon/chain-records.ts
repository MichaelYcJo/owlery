// What a work item's records say of its chain, as the daemon reads them in
// the work item's directory of its worktree, committed or not, in the copy
// of it the store of an archive that removed the folder holds, or, where the
// folder is gone and no such store gives it, in a commit of the work item's
// branch: whether the frame stands, how many rounds are recorded, the commit
// of the gate's last run and the inspector's last verdict. The lists carry
// this verdict for an archived work item alone, and this frame for one and
// until the daemon has a reading of the frame at the branch's head: a live
// one's are read at that head (`inspection-state.ts#verdictAt` and
// `chain/standing.ts#frameAt`), since its chain starts from what the head
// holds. The window draws the approval line from the facts the lists carry,
// the work item's questions, its chain and the stage a pane's session runs
// through the chain command (`WorkItem.paneStage`); no hook and no session is
// read.
//
// The files are handed over (`record-files.ts#RecordFiles`), so one judgment
// holds for each of those places. The text of the gate's record and of the
// inspection is read, and one that cannot be read, as a link or a file over
// the bound of `repository-file.ts`, gives nothing. The frame and the rounds
// are not read, only looked at: a link and what is no plain file count for
// none of them, and a `trail/rounds` that is a link or no folder holds no
// round.
//
// A record whose reader refuses a line gives nothing, wherever the line
// stands, as the pull request check reads it
// (`pr-check/skills/code-review/scripts/chain_check.py#inspection` and its
// gate record's arm). Of the blocks the last is the newest. The two records
// are parsed in `inspection-records.ts`, which the chain reads them with too, so
// each block has one parser. No round record is parsed: a round is a file's
// name.
import type { Recorded } from "../shared/protocol-chain";
import { DESIGN_FILE, FRAME_FOLDER, ROUNDS_FOLDER } from "./chain/record-names";
import { GATE_FILE, INSPECTION_FILE, newestRunOf, readGate, readInspection } from "./inspection-records";
import type { RecordFiles } from "./record-files";

/** What a work item holds of its records where it has no directory of its own, or the directory holds none of them. */
export const NOTHING_RECORDED: Recorded = { framed: false, rounds: 0, gate: null, verdict: null };

/** The name of a round record: `round-`, a whole number from 1 with no leading zero, and `.md`. */
const ROUND = /^round-[1-9][0-9]*\.md$/;

/** The commit the broad gate's newest run of a gate record names, the newest block with no `check:` line (`inspection-records.ts#newestRunOf`), as `inspection-records.ts#readGate` reads the record, or null where it holds no such run, where that run's block holds an `on-base:` or `on-base-by-hand:` line, which records a run that failed (`chain/standing.ts#standingOf` stops the chain on it), and where the reader refuses a line of it, so a later run of another check of the inspector module moves nothing it names. A fence named as not read decides nothing. */
export function lastRun(text: string): string | null {
  const { runs, refusals } = readGate(text);
  const newest = refusals.length > 0 ? undefined : newestRunOf(runs, null);
  return newest === undefined || newest.failedAtBase !== null ? null : newest.commit;
}

/** The newest verdict of an inspection, as `inspection-records.ts#readInspection` reads the record, or null where it holds none and where the reader refuses a line of it: the verdict's word, the commit its `target:` names, and the reason of a `withheld` or the question of an `undecided`. */
export function lastVerdict(text: string): Recorded["verdict"] {
  const { verdicts, refusals } = readInspection(text);
  const newest = refusals.length > 0 ? undefined : verdicts.at(-1);
  return newest === undefined ? null : { is: newest.is, commit: newest.commit, says: newest.says };
}

/** A file's text, or null where none stands and where it cannot be read. */
function textOf(files: RecordFiles, path: string): string | null {
  try {
    return files.text(path);
  } catch {
    return null;
  }
}

/** What the files of a work item's directory say of its chain. */
export function readChainRecords(files: RecordFiles): Recorded {
  const gate = textOf(files, GATE_FILE);
  const inspection = textOf(files, INSPECTION_FILE);
  return {
    framed: files.plainFile(`${FRAME_FOLDER}/${DESIGN_FILE}`),
    rounds: files.plainFilesIn(ROUNDS_FOLDER).filter((name) => ROUND.test(name)).length,
    gate: gate === null ? null : lastRun(gate),
    verdict: inspection === null ? null : lastVerdict(inspection),
  };
}
