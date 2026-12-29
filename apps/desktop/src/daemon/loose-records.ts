// The loose records of a work item: those whose file stands in the worktree
// with a text the branch's head does not hold. A stage of the chain writes
// its record whole from the text the head holds, so a start over a loose one
// would write over what somebody left there. The daemon's start
// (`chain-start-refusal.ts#whyNoStart`), the chain command's `start` and
// `owed` (`chain-command-setup.ts#start`, `chain-command-stages.ts#owed`) and
// the send of comments (`comment-send.ts#sendRefused`) ask this module, each
// with an ending of its own, and are refused. The daemon's start is not
// refused over a record that Owlery's own stage or judgment left there and
// that the chain's next run takes up again (`ownLeft`), nor over the text that
// was put back of what a cut stage's session committed, which that start names
// no more (`cut-session-records.ts#CutSessionRecords.standsGiven`).
//
// The module reads the worktree, git and the run folder, and writes nothing.
import { lstatSync } from "node:fs";
import { join, posix } from "node:path";
import type { ChainStage } from "../shared/protocol-chain";
import { COMMENTS_FOLDER, GATE_FAILURES_FOLDER, MERGES_FOLDER, ROUNDS_FOLDER, batchNumber, failureNumber, mergeNumber, roundNumber } from "./chain/record-names";
import { settlementOpens, settlementsOf } from "./chain/settlement";
import { weighingsOf } from "./chain/should-weighing";
import { inFolder } from "./chain/step";
import { DAEMON_ENDED } from "./chain/store";
import { failureAlone } from "./chain/taken-back";
import { blobIdAt, fileAt } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { readDecisionRecord } from "./decision-record-text";
import { GATE_FILE, INSPECTION_FILE } from "./inspection-records";
import { repositoryFileText } from "./repository-file";
import { isStage, readKept } from "./stage-commit-kept";

/** A path with `/` between its parts, as git prints one. */
const slashed = (path: string): string => path.split("\\").join("/");

/** Each folder of the work item's directory that holds numbered records a stage writes whole from the head's text, with what reads a record's number from its name. */
const NUMBERED: readonly { folder: string; number: (name: string) => number | null }[] = [
  { folder: slashed(ROUNDS_FOLDER), number: roundNumber },
  { folder: slashed(COMMENTS_FOLDER), number: batchNumber },
  { folder: slashed(GATE_FAILURES_FOLDER), number: failureNumber },
  { folder: slashed(MERGES_FOLDER), number: mergeNumber },
];

/** Whether a path from the work item's directory is a record that a stage writes whole from the head's text. No other file of the directory is: a stage reads it, adds to it as it stands or leaves it. */
export function writtenWhole(path: string): boolean {
  if (path === INSPECTION_FILE || path === slashed(GATE_FILE)) return true;
  return NUMBERED.some(({ folder, number }) => posix.dirname(path) === folder && number(posix.basename(path)) !== null);
}

/** Whether what stands at `path` in the worktree differs from what `head` holds there. A file Owlery reads no text of, as a link, differs. */
async function differs(worktree: string, head: string, path: string): Promise<boolean> {
  let text: string | null;
  try {
    text = repositoryFileText(join(worktree, path));
  } catch {
    return true;
  }
  return text !== null && text !== (await fileAt(worktree, head, path));
}

/**
 * The loose records of the work item whose directory is `inside`, both from
 * the worktree's top, among `paths`, the paths no commit holds
 * (`commit-reads.ts#uncommittedPaths`), sorted. A record that is gone from
 * the worktree is none, and nor is one whose file reads as the head's and
 * only the index differs. Git is asked for the head's text of a record the
 * status names alone.
 */
export async function looseRecords(worktree: string, inside: string, head: string, paths: readonly string[]): Promise<string[]> {
  const top = slashed(inside);
  const records = paths.filter((path) => inFolder(path, top) && writtenWhole(path.slice(top.length + 1))).sort();
  const read = await Promise.all(records.map((path) => differs(worktree, head, path)));
  return records.filter((_, at) => read[at]);
}

/** What a refusal over loose records says of who would write over them, and of what to do once they are committed or taken back. */
export interface LooseEnding {
  who: string;
  then: string;
}

/** The ending of the daemon's start. */
export const START_ENDING: LooseEnding = { who: "the chain", then: "start again" };

/** The ending of the chain command, whose own command can have left the record: one whose commit a hook refused is made again by that command, and by no commit of the session's. */
export const COMMAND_ENDING: LooseEnding = { who: "the chain", then: "run this command again. Where a command of this chain wrote it and its commit was refused, run that command again instead" };

/** The ending of the send of comments. */
export const SEND_ENDING: LooseEnding = { who: "the send", then: "send again" };

/** The sentence that refuses over the loose records given, the first named and the others counted, or null where there is none. */
export function looseRecordSays(paths: readonly string[], { who, then }: LooseEnding): string | null {
  const [first] = paths;
  if (first === undefined) return null;
  if (paths.length === 1) return `No commit holds the record ${first} as the worktree has it, and ${who} would write over it. Commit it or take it back, and ${then}.`;
  return `No commit holds the record ${first} and ${String(paths.length - 1)} more as the worktree has them, and ${who} would write over them. Commit them or take them back, and ${then}.`;
}

/** The work item as `ownLeft` reads it. */
export interface LeftItem {
  id: number;
  chain: { stages: readonly ChainStage[] } | null;
}

/**
 * Those of `loose` that Owlery's own stage or judgment left and that the
 * chain's next run takes up again, so a start over them loses nothing it did
 * not lose before:
 *
 * - each path of the commit the run folder keeps for the chain's newest
 *   stage (`stage-commit-kept.ts`), which the next run finishes;
 * - after a gate that did not finish, `trail/gate.md` where the gate's
 *   command exited with 0 or the daemon's end cut the gate, and a failure
 *   record the head does not hold where the command exited with another code:
 *   the gate runs again and writes each again;
 * - after a fix pass that did not finish, a record of a round, of comments or
 *   of a failure that the head holds, which the next pass puts back to the
 *   head's text, unless the run folder keeps a commit that does not read;
 * - a round's record where the worktree's record of decisions holds a
 *   settlement or a weighing that was made on the round as the head holds it
 *   and closes a finding of it: the next run closes the record by it.
 *
 * What a person changed in one of these files in that moment is not told
 * apart from Owlery's text.
 */
export async function ownLeft(runDir: string | undefined, item: LeftItem, worktree: string, inside: string, head: string, loose: readonly string[]): Promise<string[]> {
  if (loose.length === 0) return [];
  const newest = item.chain?.stages.at(-1);
  const read = readKept(runDir, item.id);
  const kept = read.is === "kept" && isStage(newest, read.kept) ? read.kept.paths.map(slashed) : [];
  const under = (path: string): string => path.slice(slashed(inside).length + 1);
  const heldAtHead = async (path: string): Promise<boolean> => (await fileAt(worktree, head, path)) !== null;
  const own = async (path: string): Promise<boolean> => {
    if (kept.includes(path)) return true;
    const record = under(path);
    const folder = posix.dirname(record);
    if (newest !== undefined && newest.state !== "finished") {
      const exit = newest.gate?.exitCode ?? null;
      if (newest.kind === "gate" && record === slashed(GATE_FILE)) return exit === 0 || (exit === null && failureAlone(newest.failure) === DAEMON_ENDED);
      if (newest.kind === "gate" && folder === slashed(GATE_FAILURES_FOLDER)) return exit !== null && exit !== 0 && !(await heldAtHead(path));
      if (newest.kind === "fix-pass" && read.is !== "unread" && [ROUNDS_FOLDER, COMMENTS_FOLDER, GATE_FAILURES_FOLDER].some((each) => folder === slashed(each)) && (await heldAtHead(path))) return true;
    }
    const round = folder === slashed(ROUNDS_FOLDER) ? roundNumber(posix.basename(record)) : null;
    return round !== null && (await heldAtHead(path)) && closes(repositoryFileText(join(worktree, inside, RECORD_FILE)), round, await blobIdAt(worktree, head, path));
  };
  const owns = await Promise.all(loose.map(own));
  return loose.filter((_, at) => owns[at]);
}

/** Whether a record of decisions holds a settlement or a weighing of the round, made on the round's record at the blob named, that settles a finding with another value than `fix`, so it closes one. The grounds of either open with its round and that blob. */
function closes(text: string | null, round: number, blob: string): boolean {
  if (text === null) return false;
  const { decisions } = readDecisionRecord(text);
  return [...settlementsOf(decisions), ...weighingsOf(decisions)].some((made) => made.settled.some(({ settles }) => settles !== "fix") && decisions.some(({ id, grounds }) => id === made.id && grounds.startsWith(settlementOpens(round, blob))));
}

/** Why the daemon starts no chain over a loose record of the work item, or null: each loose one that is not `ownLeft`'s. */
export async function whyNoStartOver(runDir: string | undefined, item: LeftItem, worktree: string, inside: string, head: string, paths: readonly string[]): Promise<string | null> {
  const loose = await looseRecords(worktree, inside, head, paths);
  const own = await ownLeft(runDir, item, worktree, inside, head, loose);
  return looseRecordSays(loose.filter((path) => !own.includes(path)), START_ENDING);
}

/** Why the chain command hands nothing over a loose record of the work item, or null. No record is told apart as Owlery's: a pane keeps no commit of a stage. */
export async function whyNoCommandOver(worktree: string, inside: string, head: string, paths: readonly string[]): Promise<string | null> {
  return looseRecordSays(await looseRecords(worktree, inside, head, paths), COMMAND_ENDING);
}

/** Why the send writes no record of comments at `file`, given from the worktree's top, a batch the head does not hold, or null: a file stands there. */
export function whyNoBatchOver(worktree: string, file: string): string | null {
  return lstatSync(join(worktree, file), { throwIfNoEntry: false }) !== undefined ? looseRecordSays([slashed(file)], SEND_ENDING) : null;
}
