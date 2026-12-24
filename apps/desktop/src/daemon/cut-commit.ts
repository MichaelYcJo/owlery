// The commit of a stage's record that the daemon's end cut, finished by the
// next run of the chain from what the daemon kept of it
// (`stage-commit-kept.ts`), with no second session of the stage. The kept
// commit is no position of the chain: it is taken only where its stage is
// the newest the stored chain lists, and finished only where the branch
// still holds the commit it was to be made on and no other text stands at
// its paths. Otherwise the file is removed, and the records say what the
// chain owes. The chain's run (`daemon-chain-run.ts#ChainRunSubject.runChain`)
// calls it at the top of each turn, before it commits or reads anything else
// of the work item. Nothing here starts a session but through the ruling the
// run hands it.
import { join, relative } from "node:path";
import type { Chain, ChainStage } from "../shared/protocol-chain";
import { withStageReplaced } from "./chain/store";
import { ChainStop, StageStopped, stoppedSays } from "./chain/says";
import { FRAME_FOLDER } from "./chain/record-names";
import { fileAt, holdsCommit, lineSubjects, uncommittedPaths, worktreeHead } from "./commit-reads";
import { withoutLive } from "./daemon-chain-start";
import { RECORD_FILE, changedRecord } from "./decision-record";
import { withAddedBlocks, withAppliedReversals } from "./decision-record-text";
import { QUESTIONS_FILE, writeFrameAnswers } from "./frame-answers";
import { writeRecordFile } from "./record-writer";
import type { Held } from "./repositories";
import { repositoryFileText } from "./repository-file";
import type { InTurn, Place } from "./stage-commit";
import { type KeptCommit, type KeptThen, dropKeptCommit, readKept, writeKept } from "./stage-commit-kept";
import { afterFailure, stageEnded } from "./stage-outcome";
import { commitPaths, whyNoCommit } from "./worktree-stands";

/** What the finishing takes of the daemon, each by name. */
export interface CutActs {
  /** The daemon's run folder, or nothing where it was given none. */
  runDir: string | undefined;
  now: () => number;
  /** Whether the daemon closed. */
  closed: () => boolean;
  placeOf: (item: Held["item"], directory: string) => Place;
  turnOf: (item: Held["item"]) => InTurn;
  /** The work item's chain as the store holds it now. */
  chainOf: (workItemId: number) => Chain | null | undefined;
  chainSet: (workItemId: number, chain: Chain) => void;
  /** Reads the reversals the commit took in into the daemon's own copy of the record, once they are written. */
  readsRecord: (held: Held) => void;
  /** Has the orchestrator rule on the questions the stage asked, in the work item's directory given from the filesystem's root and from the worktree's top. */
  ruling: (held: Held, directory: string, inside: string, asks: NonNullable<KeptThen["asks"]>) => Promise<void>;
}

/**
 * Finishes the commit of a stage's record the daemon's end cut, where one is
 * kept of the work item, and gives whether it did, so the chain then reads
 * its records again. A kept commit whose stage is not the stored chain's
 * newest, by its kind, its round and its start, is removed and nothing else
 * happens. One that does not read, that `finishes` cannot finish or that git
 * refuses is removed too, the log says why, and it gives false, so the stage
 * runs again as the records owe it. Where the commit stands, the chain lists
 * the stage as finished, or as failed with the sentence the stage would have
 * failed with, which it then throws as a `StageStopped`, and the questions
 * the stage asked get their ruling. It throws a `ChainStop` with the kept
 * commit left for the next start where the worktree can take no commit now
 * and where the daemon closed meanwhile.
 */
export async function finishCut(held: Held, acts: CutActs): Promise<boolean> {
  const { item } = held;
  const read = readKept(acts.runDir, item.id);
  if (read.is === "none") return false;
  const newest = item.chain?.stages.at(-1);
  if (read.is === "unread" || !isStage(newest, read.kept)) {
    dropKeptCommit(acts.runDir, item.id);
    if (read.is === "unread") console.error(`the kept commit of a stage of work item ${String(item.id)} does not read, so the stage runs again`);
    return false;
  }
  const { kept } = read;
  const { kind, round, refusals } = kept.stage;
  const directory = join(item.worktree, kept.directory);
  const why = await acts.turnOf(item)(() => finishes(acts.placeOf(item, directory), kept, { keeps: (next) => writeKept(acts.runDir, item.id, next), readsRecord: () => acts.readsRecord(held) }));
  // A close ends git's commit, which then reads as refused, and stores nothing of one that stood.
  if (acts.closed()) throw new ChainStop("the daemon closed");
  if (why !== null) {
    dropKeptCommit(acts.runDir, item.id);
    console.error(`the commit of a stage of work item ${String(item.id)} that the daemon's end cut was not finished, so the stage runs again: ${why}`);
    return false;
  }
  const { asks, stops } = kept.then;
  const chain = acts.chainOf(item.id);
  const listed = chain?.stages.at(-1);
  if (chain && isStage(listed, kept)) acts.chainSet(item.id, { ...chain, stages: withStageReplaced(chain.stages, listed, stageEnded(withoutLive(listed), stops === null ? null : afterFailure(stops), acts.now(), refusals)) });
  dropKeptCommit(acts.runDir, item.id);
  if (stops !== null) throw new StageStopped(stoppedSays(kind, round, afterFailure(stops)));
  if (asks !== null) await acts.ruling(held, directory, relative(item.worktree, directory), asks);
  return true;
}

/** Whether a listed stage is the one a kept commit records. */
function isStage(listed: ChainStage | undefined, { stage }: KeptCommit): listed is ChainStage {
  return listed !== undefined && listed.kind === stage.kind && listed.round === stage.round && listed.startedAt === stage.startedAt;
}

/** The text at a file of the worktree, null where none stands, and undefined where what stands cannot be read as a text of a record. */
function textAt(file: string): string | null | undefined {
  try {
    return repositoryFileText(file);
  } catch {
    return undefined;
  }
}

/**
 * Makes the kept commit stand in the worktree's turn, and gives null where it
 * does, or why it cannot be finished, as the second half of a sentence. It
 * stands already where a commit of the branch after the kept head holds it
 * (`landed`). It cannot be finished where the branch no longer holds the kept
 * head, where the worktree or the branch's head holds at a path of `texts` a
 * text that is neither of the two kept nor the kept head's own, where the
 * record of decisions takes no block, and where a write or git refuses it.
 * Otherwise it writes what the worktree lacks: each text, each block and each
 * reversal once (`decision-record-text.ts#withAddedBlocks`), so what the
 * person wrote meanwhile stays, and each row an answer of the person's owes
 * the frame, as every stage's commit does. It then commits the kept paths
 * that differ from the head, with the record of decisions, on the head as it
 * stands. Where a block took another id, the kept commit is written with it
 * before the worktree is, so an end of the daemon meanwhile adds it no
 * second time.
 */
async function finishes(place: Place, kept: KeptCommit, acts: { keeps: (kept: KeptCommit) => void; readsRecord: () => void }): Promise<string | null> {
  const { worktree, branch, directory, bounds } = place;
  const now = await whyNoCommit(worktree, branch);
  if (now !== null) throw new ChainStop(now);
  const head = await worktreeHead(worktree);
  // A head that git no longer holds is held by no branch.
  if (!(await holdsCommit(worktree, head, kept.head).catch(() => false))) return `the branch no longer holds ${kept.head.slice(0, 7)}, the commit it was to be made on`;
  if (await landed(worktree, kept, head)) return null;
  for (const { path, before, after } of kept.texts) {
    const known: (string | null | undefined)[] = [before, after, await fileAt(worktree, kept.head, path)];
    if (!known.includes(textAt(join(worktree, path))) || !known.includes(await fileAt(worktree, head, path))) return `${path} holds another text`;
  }
  const record = join(directory, RECORD_FILE);
  try {
    if (kept.blocks.length > 0 || kept.applied.length > 0) {
      let { blocks } = kept;
      const { before, after } = changedRecord(directory, (text) => {
        const added = withAddedBlocks(text, kept.blocks);
        blocks = added.blocks;
        return withAppliedReversals(added.text, kept.applied);
      });
      if (blocks.some(({ id }, at) => id !== kept.blocks[at]?.id)) acts.keeps({ ...kept, blocks });
      if (after !== before) writeRecordFile(worktree, record, after);
      if (kept.applied.length > 0) acts.readsRecord();
    }
    for (const { path, after } of kept.texts) if (after !== null && textAt(join(worktree, path)) !== after) writeRecordFile(worktree, join(worktree, path), after);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  const framed = (await writeFrameAnswers(worktree, directory, Date.now())) ? [join(directory, FRAME_FOLDER, QUESTIONS_FILE)] : [];
  const loose = new Set(await uncommittedPaths(worktree));
  const [first, ...others] = [...new Set([...kept.paths, ...[record, ...framed].map((file) => relative(worktree, file).split("\\").join("/"))])].filter((path) => loose.has(path));
  // Where the head holds each of them already, by a commit of another subject, nothing is left to commit.
  if (first === undefined) return null;
  const [routing = "", ...trailers] = kept.trailers;
  try {
    await commitPaths(worktree, branch, [first, ...others], kept.subject, [routing, ...trailers], bounds);
  } catch (error) {
    const [said = ""] = (error instanceof Error ? error.message : String(error)).split("\n");
    return `git refused it: ${said}`;
  }
  return null;
}

/** Whether a commit of the branch after the kept head is the kept one: it carries its subject and holds each text as the commit gives it, as where the daemon ended between the commit and the file's removal, or where an earlier daemon's git finished the commit alone. */
async function landed(worktree: string, kept: KeptCommit, head: string): Promise<boolean> {
  for (const { commit } of (await lineSubjects(worktree, kept.head, head)).filter(({ subject }) => subject === kept.subject)) {
    const texts = await Promise.all(kept.texts.map(async ({ path, after }) => (await fileAt(worktree, commit, path)) === after));
    if (texts.every((same) => same)) return true;
  }
  return false;
}
