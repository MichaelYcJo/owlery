// The commit of a stage's record, or of what a failed stage left for the
// person, asked or changed on the machine, that the daemon's end cut or that
// git refused once, finished by the next run of the chain from what the daemon
// kept of it (`stage-commit-kept.ts`), with no second session of the stage.
// The kept commit is no position of the chain: it is taken only where its
// stage is the newest the stored chain lists. The first question is whether
// the branch's head holds the stage's record already, in any text, as the
// chain's order reads it (`landed`): the stage is then recorded, and only what
// no commit holds of it is committed. Where the records still owe the stage,
// its commit is made on the head as it stands. Where that cannot be, or is
// refused a second time, what Owlery wrote of it is taken back but for what
// the stage left for the person, asked or changed, a decision in the work
// item's record says why, and the stage runs again. The chain's run
// (`daemon-chain-run.ts#ChainRunSubject.runChain`) calls it at the top of each
// turn, before it commits or reads anything else of the work item. Nothing
// here starts a session: a question the stage asked is a block of the commit,
// and the order owes its ruling once that commit stands.
import { existsSync, lstatSync, rmSync } from "node:fs";
import { basename, join, relative } from "node:path";
import type { Chain, ChainStage } from "../shared/protocol-chain";
import { COMMENTS_FOLDER, CUT_STAGE_SUBJECT, DESIGN_FILE, FRAME_FOLDER, GATE_FAILURES_FOLDER, MERGES_FOLDER, REFUSALS_FILE, ROUTING_TRAILER, STAGE_QUESTIONS_SUBJECT, STAGE_STEPS_SUBJECT, frameFoot } from "./chain/record-names";
import { signedGrounds } from "./chain/answer-steps";
import { reversalsStand, stepBeside, withKeptRecord, withReversalsBack } from "./chain/reversal-answers";
import { ChainStop, StageStopped, commitAgainSays, firstRefusal, listedWords, stageName, stoppedSays } from "./chain/says";
import { withStageQuestions } from "./chain/stage-questions";
import { inFolder } from "./chain/step";
import { withStageReplaced } from "./chain/store";
import { openComments, readBatchRecord } from "./comment-batch";
import { blobIdAt, fileAt, holdsCommit, lineSubjects, uncommittedPaths, worktreeHead } from "./commit-reads";
import { chainBranch } from "./daemon-chain-branch";
import { OWLERY_DECIDES } from "./daemon-chain-stage";
import { withoutLive } from "./daemon-chain-start";
import { RECORD_FILE, changedRecord, workItemDirectory } from "./decision-record";
import { failureAlone } from "./chain/taken-back";
import { type AddedBlock, addedBlockIn, readDecisionRecord, withAddedBlocks, withDecision, withStepGrounds, withoutAddedBlock, withoutBlock } from "./decision-record-text";
import { QUESTIONS_FILE, writeFrameAnswers } from "./frame-answers";
import { readFailureRecord } from "./gate-failure-record";
import { readInspection } from "./inspection-records";
import { readMergeRecord } from "./merge-record";
import { WRITING_KINDS } from "./ignored-reads";
import { recordRespelling } from "./machine-paths";
import { PhasesUnread, readPhases, withClosed } from "./plan-record";
import { writeRecordFile } from "./record-writer";
import type { Held } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { readRoundRecord } from "./round-record";
import { dropRunFiles } from "./run-files-kept";
import { givesWorktree, recordsLeftOf, unplacedSays } from "./session-left";
import { HeldRecords, stageRecords } from "./session-record";
import { type GivenBack, entryText, isFileEntry, stillOwed } from "./given-back";
import { type InTurn, type Place, commitSwept, firstWords } from "./stage-commit";
import { KEPT_KINDS, type KeptCommit, type KeptStage, dropKeptCommit, isStage, markRefused, readKept, writeKept } from "./stage-commit-kept";
import { FAILED_STAGE_SUBJECT, type LocalDecision, afterFailure, stageEnded } from "./stage-outcome";
import { type KeptCopy, copiedFile, copySays, keepCopy, pathSaid, removeCopy, takenBackFolder } from "./taken-back-copies";
import { gitIn } from "./worktree-git";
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
  /** Reads the record of decisions into the daemon's own copy, once the finishing or a take-back wrote it. */
  readsRecord: (held: Held) => void;
}

/** Why a kept commit does not stand: it was refused, by git, by the limit of one commit or by a write, or something moved under it, so it is not made. */
interface Unfinished {
  is: "refused" | "moved";
  why: string;
}

/**
 * Finishes the commit of a stage's record the daemon keeps of the work item,
 * where it keeps one, and gives whether it did, so the chain then reads its
 * records again. A kept commit whose stage is not the stored chain's newest,
 * by its kind, its round and its start, is removed and nothing else happens.
 * Where the worktree holds a record as a commit of the stage's session left
 * it, with no change since, the file first gets the entry the head is given
 * back of it (`KeptCommit.back`), so the commit holds the stage's blocks in
 * Owlery's text and not in the session's.
 *
 * Where the commit stands, the chain lists the stage as finished, or as
 * failed with the sentence the stage would have failed with, which it then
 * throws as a `StageStopped`. Where the chain stopped with that sentence
 * already, which the stage's stored failure shows, a start since then goes
 * on: the stage stays as it is listed, and it gives false. An inspection whose verdict is `withheld` is listed as finished,
 * and the chain stops with that verdict's sentence, as after a commit
 * nothing cut. Where it is refused for the first time, as one the daemon's end
 * cut is, it stays kept with the refusal, the chain lists the stage as failed
 * with it, and it throws a `StageStopped` with git's first words.
 *
 * Where the branch's head holds the stage's record in any text (`landed`),
 * the stage is recorded: nothing of it is taken back, and what of it no
 * commit holds is committed, however often git refused that. Otherwise, where
 * it was refused before and is refused again, and where the branch or
 * a file moved from under it (`finishes`), what Owlery wrote of it is taken
 * back and a decision by Owlery that says why is committed alone
 * (`takesBack`). The chain then lists the stage as failed with that and with
 * the whole path of each copy the take-back kept, which no commit holds, the
 * kept commit is removed, and it gives false, so the stage runs again as the
 * records owe it, after the ruling on each question it asked, which the commit
 * of that decision holds. The pass on a merge of the base does not run again
 * where the branch holds its merge, which the records owe a round
 * (`tookMerge`). A kept commit that does not read names nothing to take back:
 * the decision is made of the chain's newest stage where that is one that
 * keeps its commit and has not finished, and otherwise the file is removed
 * and the log says so.
 *
 * It throws a `ChainStop` with the kept commit left for the next start where
 * Owlery put nothing back of the newest stage's session
 * (`ChainStage.recordsLeft`) and the worktree does not stand on the work
 * item's branch, no directory names that branch, or a record no role writes at
 * that stage holds a change no commit holds, also where no commit is kept;
 * otherwise the stage no longer says so, and the person's words go on. So does
 * it where a record the worktree holds as the session committed it cannot be
 * put back there, where the worktree can take no commit now, where the daemon
 * closed meanwhile, where the stage's record does not read as a
 * person left it (`landed`), where a build's plan holds a person's change that
 * no commit holds, where a text the stage would write over cannot be copied and
 * where the commit of that decision is refused too. The stop over a change no
 * commit holds names each such record that the session had committed too and
 * the kept commit still gives back, since a commit of the person's settles it.
 */
export async function finishCut(held: Held, acts: CutActs): Promise<boolean> {
  const { item } = held;
  const last = item.chain?.stages.at(-1);
  // Nothing of that stage's session was put back, so what it left in a record stands in the worktree, and no read tells it from the person's word, which the next commit of the record would take it for.
  if (last?.recordsLeft === true) {
    const branch = chainBranch(item);
    const now = await whyNoCommit(item.worktree, branch);
    if (now !== null) throw new ChainStop(now);
    const records = workItemDirectory(item.worktree, branch);
    if (records === null) throw new ChainStop(unplacedSays(branch, last));
    const read = new HeldRecords(item.worktree, stageRecords(item.worktree, records, last.kind, last.round));
    const loose = (await uncommittedPaths(item.worktree)).filter((path) => read.isRecord(path)).sort();
    if (loose.length > 0) {
      // A commit of the person's settles a record that the kept commit would give back, and the diff they read shows nothing of what the session committed there, so the stop names it.
      const left = readKept(acts.runDir, item.id);
      const back = left.is === "kept" && isStage(last, left.kept) ? await stillOwed(item.worktree, left.kept.back ?? []) : [];
      const both = back.map(({ path }) => path).filter((path) => loose.includes(path));
      const also = both.length === 0 ? "" : `. A commit of that stage changed ${listedWords(both.map(pathSaid))} too, and a commit of yours keeps what it wrote there, so take that out before you commit`;
      throw new ChainStop(`${listedWords(loose.map(pathSaid))} ${loose.length === 1 ? "holds a change" : "hold changes"} no commit holds, and ${recordsLeftOf(last)}: commit what is yours, take back the rest, and start the chain again${also}`);
    }
    if (acts.closed()) throw new ChainStop("the daemon closed");
    const chain = acts.chainOf(item.id);
    const listed = chain?.stages.at(-1);
    if (chain && listed) {
      const { recordsLeft: _left, ...looked } = listed;
      acts.chainSet(item.id, { ...chain, stages: withStageReplaced(chain.stages, listed, looked) });
    }
  }
  if (readKept(acts.runDir, item.id).is === "none") return false;
  // A merge asked before the chain ran may write the commit's blocks into the record in its turn and give them other ids (`cut-stage-files.ts`), so what is kept is read once that turn ended.
  await acts.turnOf(item)(() => Promise.resolve());
  if (acts.closed()) throw new ChainStop("the daemon closed");
  const read = readKept(acts.runDir, item.id);
  if (read.is === "none") return false;
  const newest = item.chain?.stages.at(-1);
  if (read.is === "unread") {
    const folder = workItemDirectory(item.worktree, chainBranch(item));
    if (newest !== undefined && newest.state !== "finished" && KEPT_KINDS.includes(newest.kind) && folder !== null) await acts.turnOf(item)(() => takesBack(held, folder, null, againDecision(newest, null, "", false), false, acts));
    else console.error(`the kept commit of a stage of work item ${String(item.id)} does not read, and it was removed`);
    dropKeptCommit(acts.runDir, item.id);
    return false;
  }
  const { kept } = read;
  if (!isStage(newest, kept)) {
    dropKeptCommit(acts.runDir, item.id);
    return false;
  }
  const { kind, round, refusals } = kept.stage;
  const directory = join(item.worktree, kept.directory);
  // The finishing and the take-back are one act of the worktree's turn, so no word of the person's is committed between them.
  const ended = await acts.turnOf(item)(async (): Promise<{ is: "stands" } | { is: "said"; merges: boolean } | (Unfinished & { merges: boolean; copies?: KeptCopy[] })> => {
    const place = acts.placeOf(item, directory);
    // A worktree that holds a record as the session's commit left it, as one that was on another branch when the stage ended or that the person put back to the head, gets the entry the head is given back, so what follows writes the stage's blocks into Owlery's text. A text the stage itself writes is left to `finishes`, which writes over the session's text, and would take an entry that lacks a loose change of the person's for a text it does not know.
    if ((kept.back ?? []).length > 0 && (await whyNoCommit(place.worktree, place.branch)) === null) {
      let given: boolean;
      try {
        given = await givesWorktree(place.worktree, (kept.back ?? []).filter(({ path }) => kept.texts.every((text) => text.path !== path)));
      } catch (error) {
        throw new ChainStop(`the worktree holds a record as ${stageName(kind, round).replace(/^[A-Z]/u, (letter) => letter.toLowerCase())} committed it, and Owlery could not put it back there: ${firstWords(error)}`);
      }
      if (given) acts.readsRecord(held);
    }
    const merges = await tookMerge(item.worktree, kept);
    if (await saysAgain(place, kept)) {
      // An earlier build's decision holds none of the stage's questions.
      const unasked = await commitsQuestions(place, kept);
      if (unasked !== null && !acts.closed()) markRefused(acts.runDir, item.id, kept, unasked.why);
      return unasked === null ? { is: "said", merges } : { ...unasked, merges };
    }
    // The kept commit as the finishing leaves it, whose blocks may bear other ids than before (`finishes`).
    let left = kept;
    const keeps = (next: KeptCommit): void => {
      writeKept(acts.runDir, item.id, next);
      left = next;
    };
    const unfinished = await finishes(place, kept, { keeps, readsRecord: () => acts.readsRecord(held) });
    // A close ends git's commit, which then reads as refused, and stores nothing of one that stood.
    if (acts.closed()) throw new ChainStop("the daemon closed");
    if (unfinished === null) return { is: "stands" };
    if (unfinished.is === "refused" && (kept.refused === null || (await landed(item.worktree, left, await worktreeHead(item.worktree))) !== null)) {
      markRefused(acts.runDir, item.id, left, unfinished.why);
      return { ...unfinished, merges };
    }
    const why = unfinished.is === "refused" ? `It was refused again: ${unfinished.why}` : unfinished.why;
    return { is: "moved", why, merges, copies: await takesBack(held, directory, left, againDecision(kept.stage, kept, why, merges), merges, acts) };
  });
  if (acts.closed()) throw new ChainStop("the daemon closed");
  // The decision on the files another program runs stands in the commit, in the kept one or in the record (`withoutKept`), so the read before the session of a stage that writes has done its part.
  if (kind !== "round" && kind !== "inspection") dropRunFiles(acts.runDir, item.id);
  const lists = (failure: string | null): void => {
    const chain = acts.chainOf(item.id);
    const listed = chain?.stages.at(-1);
    if (chain && isStage(listed, kept)) acts.chainSet(item.id, { ...chain, stages: withStageReplaced(chain.stages, listed, stageEnded(withoutLive(listed), failure, acts.now(), refusals)) });
  };
  if (ended.is === "said" || ended.is === "moved") {
    // The next session of the stage is told why the last one stopped, from the stage as the chain lists it (`chain/step.ts#failedPass`).
    if (ended.is === "moved") lists(afterFailure(`Owlery took back the commit of its record${copySays(ended.copies ?? [])}, and ${ended.merges ? "the merge it made stays on the branch with no record" : "the stage runs again"}. ${ended.why}`));
    dropKeptCommit(acts.runDir, item.id);
    return false;
  }
  if (ended.is === "refused") {
    const failure = commitAgainSays(`the commit of its record was refused: ${ended.why}`);
    lists(failure);
    throw new StageStopped(stoppedSays(kind, round, failure));
  }
  const { stops } = kept.then;
  // A `withheld` verdict is what its inspection came to and no failure of it, and its sentence is the chain's whole one (`stage-records.ts#recordVerdict`).
  const withheld = kind === "inspection";
  // The failure as the chain stored it when it stopped with it, but for the clause of a copy written after it. A stage the daemon's end cut or whose commit was refused is stored with another.
  if (stops !== null && newest?.state === "failed" && afterFailure(failureAlone(newest.failure)) === afterFailure(stops)) {
    dropKeptCommit(acts.runDir, item.id);
    return false;
  }
  lists(stops === null || withheld ? null : afterFailure(stops));
  dropKeptCommit(acts.runDir, item.id);
  if (stops !== null) throw new StageStopped(withheld ? stops : stoppedSays(kind, round, afterFailure(stops)));
  return true;
}

/** Whether a kept commit is the one of a merge record (`merge-pass-stages.ts#recordMerge`) whose merge still stands: its pass made the merge before that commit, and the branch holds the base's commit the record names, which a branch rewritten to before the merge does not. */
async function tookMerge(worktree: string, { directory, texts }: KeptCommit): Promise<boolean> {
  const record = texts.find(({ path }) => inFolder(path, `${directory}/${MERGES_FOLDER.split("\\").join("/")}`));
  const base = readMergeRecord(record?.after ?? "").merge?.commit;
  return base !== undefined && (await holdsCommit(worktree, await worktreeHead(worktree), base).catch(() => false));
}

/** The kept commit of a build with its phase's Status cell naming `head`, the commit it is made on now, and any other as it is. */
function onHeadNow(worktree: string, kept: KeptCommit, head: string): KeptCommit {
  const { cell } = kept;
  if (cell === null) return kept;
  return { ...kept, texts: kept.texts.map((text) => (text.path === cell.path ? { ...text, after: recordRespelling(worktree)(withClosed(text.before ?? "", cell.phase, head)) } : text)) };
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
 * does, or why it does not. It stands already where a commit of the branch
 * after the kept head is the kept one (`landed`), and a question of the stage
 * the branch's head then lacks is committed alone (`commitsQuestions`). Where the branch's head
 * holds the stage's record in another text, the files a commit since the kept
 * head changed are that commit's: Owlery's own text of one goes back to the
 * head's in the worktree, and the paths no commit since holds, with the
 * blocks and the word on a reversal the head lacks, are committed. A build's plan is
 * then committed again with its Status cell, unless a commit under the
 * build's own subject closed it.
 *
 * Where the records still owe the stage, the commit is not made, and nothing is
 * written, where the branch no longer holds the kept head and where the
 * worktree or the branch's head holds at a path of `texts` a text that is
 * none of these: the two kept, and the kept head's own. The kept head's own
 * is another than the text that stood where a session or an earlier run left
 * a text there no commit holds, and the worktree holds it once a take-back
 * whose decision was refused put it there (`takesBack`). A commit that was
 * refused before takes such another text of the worktree as it stands, since
 * the person who answered the refusal wrote
 * it, and a plan with its Status cell written into it, where that text still
 * holds the stage's record (`landed`). Nor is it made
 * where a file the stage's session left is gone, or a file it changed holds
 * the kept head's text again in the worktree and at the head, as where the
 * person cleaned the worktree, or a frame's design holds the stage's record
 * no more: the commit would stand without the session's work. A file the kept
 * head holds and the worktree lacks reads as one the session removed. It is
 * refused where the record of decisions takes no block and where a write or git
 * refuses it.
 * Otherwise it writes what the worktree lacks: each text, a build's Status
 * cell naming the head the commit is now made on (`onHeadNow`), each block
 * and what the pass said of each reversal once
 * (`chain/reversal-answers.ts#withKeptRecord`), so what
 * the person wrote meanwhile stays, their answer to a reversal the pass
 * returned among it, and each row an answer of the person's
 * owes the frame, as every stage's commit does. It then commits the kept
 * paths that differ from the head, with the record of decisions, on the head
 * as it stands. Where a block took another id, or the Status cell names another
 * commit, the kept commit is written with it before the worktree is, so an
 * end of the daemon meanwhile adds the block no second time and leaves no
 * text of the plan that the kept commit does not name: the plan first goes
 * back to the text that stood before the stage. Each commit made here gives
 * the head back what the kept one owed it of a record the stage's session
 * changed in a commit of its own (`KeptCommit.back`), where the head still
 * holds that change.
 */
async function finishes(place: Place, kept: KeptCommit, acts: { keeps: (kept: KeptCommit) => void; readsRecord: () => void }): Promise<Unfinished | null> {
  const { worktree, branch, directory } = place;
  const now = await whyNoCommit(worktree, branch);
  if (now !== null) throw new ChainStop(now);
  const head = await worktreeHead(worktree);
  const lands = await landed(worktree, kept, head);
  if (lands === "commit") return commitsQuestions(place, kept);
  // A head that git no longer holds is held by no branch.
  if (lands === null && !(await holdsCommit(worktree, head, kept.head).catch(() => false))) return { is: "moved", why: "The branch no longer holds that commit" };
  const blobs = async (path: string): Promise<(string | null)[]> => Promise.all([kept.head, head].map((commit) => blobIdAt(worktree, commit, path).catch(() => null)));
  // The kept paths a commit since the kept head changed, where the head holds the stage's record.
  const since = new Set<string>();
  if (lands === "record") for (const path of kept.paths) if (new Set(await blobs(path)).size > 1) since.add(path);
  // The next phase starts at the build's own record commit, right after the one the Status cell names (`build-stages.ts#phaseCommits`), so where the person's commit closed the cell the build's follows it and the cell names the person's.
  if (kept.cell !== null && since.has(kept.cell.path) && !(await lineSubjects(worktree, kept.head, head).catch(() => [])).some(({ subject }) => subject === kept.subject)) since.delete(kept.cell.path);
  // The texts of the person that the commit takes as they stand.
  const own = new Map<string, string>();
  for (const { path, before, after } of kept.texts.filter((text) => !since.has(text.path))) {
    const known: (string | null | undefined)[] = [before, after, await fileAt(worktree, kept.head, path).catch(() => null)];
    const stands = textAt(join(worktree, path));
    const holds = await fileAt(worktree, head, path);
    if (lands === null && !known.includes(holds)) return { is: "moved", why: `${path} holds another text` };
    if (known.includes(holds) && known.includes(stands)) continue;
    const others = typeof stands === "string" && !known.includes(stands);
    if (lands === null && (!others || kept.refused === null)) return { is: "moved", why: `${path} holds another text` };
    // It throws where the text does not read, whichever way the commit is made.
    if (others && (await landed(worktree, kept, null, path)) === null && lands === null) return { is: "moved", why: `${path} holds another text` };
    const takes = others ? stands : holds;
    if (takes === null || (!others && known.includes(takes))) continue;
    const phase = path === kept.cell?.path ? readPhases(takes).find((each) => each.phase === kept.cell?.phase) : undefined;
    own.set(path, phase !== undefined && (phase.open || phase.commit !== null) ? withClosed(takes, phase.phase, head, true) : takes);
  }
  const record = join(directory, RECORD_FILE);
  const fromTop = (file: string): string => relative(worktree, join(directory, file)).split("\\").join("/");
  const loose = new Set(await uncommittedPaths(worktree));
  // Owlery writes the record of decisions, the refusals and `texts`, and the session left the rest.
  for (const path of lands === "record" ? [] : kept.paths.filter((each) => ![fromTop(RECORD_FILE), fromTop(REFUSALS_FILE), ...kept.texts.map((text) => text.path)].includes(each))) {
    const [stood, holds] = await blobs(path);
    const gone = stood === null ? !existsSync(join(worktree, path)) : !loose.has(path) && holds === stood;
    if (gone || (await landed(worktree, kept, null, path)) === null) return { is: "moved", why: `${path} no longer holds what the stage left` };
  }
  try {
    let { blocks } = kept;
    const { before, after } = changedRecord(directory, (text) => {
      const written = withKeptRecord(withoutAgain(text, kept), kept);
      ({ blocks } = written);
      return written.text;
    });
    const { texts } = onHeadNow(worktree, kept, head);
    const moved = kept.texts.filter(({ path, after }, at) => !since.has(path) && !own.has(path) && after !== texts[at]?.after);
    for (const { path, before, after } of moved) if (before !== null && textAt(join(worktree, path)) === after) writeRecordFile(worktree, join(worktree, path), before);
    if (moved.length > 0 || blocks.some(({ id }, at) => id !== kept.blocks[at]?.id)) acts.keeps({ ...kept, texts: moved.length > 0 ? texts : kept.texts, blocks });
    if (before === null ? kept.blocks.length > 0 : after !== before) writeRecordFile(worktree, record, after);
    if (kept.reversals.length > 0) acts.readsRecord();
    for (const [at, { path, after }] of texts.entries()) {
      const stands = textAt(join(worktree, path));
      // A file another commit holds is that commit's, so Owlery's own text of it does not stay beside it.
      if (since.has(path) && stands !== kept.texts[at]?.after) continue;
      const gives = since.has(path) ? await fileAt(worktree, head, path) : (own.get(path) ?? after);
      if (gives !== null && stands !== gives) writeRecordFile(worktree, join(worktree, path), gives);
    }
    const rest = kept.paths.filter((path) => !since.has(path));
    if (lands === "record") {
      const committed = (await fileAt(worktree, head, fromTop(RECORD_FILE))) ?? "";
      const nowLoose = await uncommittedPaths(worktree);
      if (!rest.some((path) => path !== fromTop(RECORD_FILE) && nowLoose.includes(path)) && withKeptRecord(committed, { blocks, reversals: kept.reversals }).text === committed && (await stillOwed(worktree, kept.back ?? [])).length === 0) return null;
    }
    await commitsLoose(place, rest, kept.subject, kept.trailers, kept.back, WRITING_KINDS.includes(kept.stage.kind));
  } catch (error) {
    return { is: "refused", why: firstWords(error) };
  }
  return null;
}

/** Commits alone each question of the kept commit's blocks that the branch's head holds in no block (`chain/stage-questions.ts#withStageQuestions`), and gives null where the head then holds each, or why the commit was refused. A commit of this build holds its questions, so only one an earlier build kept, which had them beside its blocks (`stage-commit-kept.ts#keptCommitOf`), or whose decision that build committed, leaves any. */
async function commitsQuestions(place: Place, kept: KeptCommit): Promise<Unfinished | null> {
  const { worktree, directory } = place;
  const asked = kept.blocks.flatMap(({ is, text }) => (is === "ask" ? readDecisionRecord(text).stageQuestions : []));
  const record = join(directory, RECORD_FILE);
  const committed = (await fileAt(worktree, await worktreeHead(worktree), relative(worktree, record).split("\\").join("/"))) ?? "";
  if (withStageQuestions(committed, asked) === committed) return null;
  try {
    const { before, after } = changedRecord(directory, (text) => withStageQuestions(text, asked));
    if (after !== before) writeRecordFile(worktree, record, after);
    await commitsLoose(place, [], STAGE_QUESTIONS_SUBJECT, [`${ROUTING_TRAILER}: ${basename(directory)}`]);
    return null;
  } catch (error) {
    return { is: "refused", why: firstWords(error) };
  }
}

/** Commits those of the paths given, from the worktree's top, that differ from the head, with the work item's record of decisions and each row an answer of the person's owes the frame, on the head as it stands. The commit gives the head back each of `back` that it still owes (`given-back.ts#stillOwed`), and, `swept`, as of a stage whose session may write, is made by `stage-commit.ts#commitSwept`. Where the head holds each of them already, by a commit of another subject, nothing is left to commit. It throws git's words where the commit is refused. */
async function commitsLoose(place: Place, paths: readonly string[], subject: string, given: readonly string[], back: readonly GivenBack[] = [], swept = false): Promise<void> {
  const { worktree, branch, directory, bounds } = place;
  const framed = (await writeFrameAnswers(worktree, directory, Date.now())) ? [join(directory, FRAME_FOLDER, QUESTIONS_FILE)] : [];
  const loose = new Set(await uncommittedPaths(worktree));
  const owed = await stillOwed(worktree, back);
  const named = [...new Set([...paths, ...[join(directory, RECORD_FILE), ...framed].map((file) => relative(worktree, file).split("\\").join("/"))])].filter((path) => loose.has(path));
  if (named.length === 0 && owed.length === 0) return;
  const [routing = "", ...trailers] = given;
  if (swept) await commitSwept(place, named, subject, [routing, ...trailers], owed);
  else await commitPaths(worktree, branch, named, subject, [routing, ...trailers], bounds, owed);
}

/** How the grounds of the decision on a kept commit open: they name the commit it was to be made on, which no other run of the stage was to be made on. */
const onHead = (kept: KeptCommit): string => `Its commit was to be made on ${kept.head.slice(0, 7)}.`;

/** The decision that says why a stage runs again, or, for a pass on a merge of the base whose merge stands (`merges`), that it does so with no record: that its first answer was not committed, what first kept the commit from standing, and `why`, one sentence on what then did, or, for a kept commit that does not read (`kept` null), that it does not. */
function againDecision(stage: Pick<KeptStage, "kind" | "round">, kept: KeptCommit | null, why: string, merges: boolean): LocalDecision {
  const first = kept?.refused == null ? "The daemon ended before the commit stood." : `The commit was refused: ${kept.refused.replace(/\.+$/u, "")}.`;
  const grounds = kept === null ? "The daemon's end or a refusal kept its commit from standing, and what Owlery kept of that commit does not read." : `${onHead(kept)} ${first} ${why.replace(/\.+$/u, "")}.`;
  const decided = merges ? `The merge of the base that a pass of round ${String(stage.round)} made stands with no record, since the pass's answer was not committed.` : `${stageName(stage.kind, stage.round)} runs again whole, since its first answer was not committed.`;
  return { kind: "local", decided, grounds, by: OWLERY_DECIDES };
}

/** The ids of the decisions a text holds that say what became of this kept commit, by the head their grounds open with. */
function againIn(text: string, kept: KeptCommit): number[] {
  return readDecisionRecord(text).decisions.filter(({ by, grounds }) => by === OWLERY_DECIDES && grounds.startsWith(onHead(kept))).map(({ id }) => id);
}

/** The grounds of a step a kept commit adds, or null for a block of another kind. */
const groundsOf = (block: AddedBlock): string | null => readDecisionRecord(block.text).steps[0]?.grounds ?? null;

/** A block a kept commit adds as its take-back leaves it: a step with Owlery's sign at the end of its grounds (`chain/answer-steps.ts#signedGrounds`), and any other block as it is. */
function signedBlock(block: AddedBlock, { kind, round }: KeptStage): AddedBlock {
  const grounds = groundsOf(block);
  return grounds === null || block.id === null ? block : { ...block, text: withStepGrounds(block.text, block.id, signedGrounds(grounds, stageName(kind, round))) };
}

/** The text with a step it holds as `from` under the grounds of `to`, with the person's mark where it bears one, and as it is where it holds no such step. */
function withGroundsOf(text: string, from: AddedBlock, to: AddedBlock): string {
  const grounds = groundsOf(to);
  return grounds === null || from.id === null || addedBlockIn(text, from) === null ? text : withStepGrounds(text, from.id, grounds);
}

/** The text without what a take-back wrote whose commit does not stand, as a daemon that ended before it leaves them: such a decision, and the sign on a step the kept commit adds. */
function withoutAgain(text: string, kept: KeptCommit): string {
  const unsigned = kept.blocks.reduce((next, block) => withGroundsOf(next, signedBlock(block, kept.stage), block), text);
  return againIn(unsigned, kept).reduce((next, id) => withoutBlock(next, "decision", id), unsigned);
}

/** Whether the branch's head holds that decision, as where the daemon ended between its commit and the kept file's removal: what Owlery wrote was taken back before that commit. */
async function saysAgain({ worktree, directory }: Place, kept: KeptCommit): Promise<boolean> {
  const text = await fileAt(worktree, await worktreeHead(worktree), relative(worktree, join(directory, RECORD_FILE)).split("\\").join("/"));
  return text !== null && againIn(text, kept).length > 0;
}

/**
 * Takes a kept commit back in the worktree's turn, writes the decision given
 * into the record of decisions and commits that record alone. A file of
 * `texts` that holds Owlery's text is put back to the head's, or removed
 * where the head holds none, and to what the head is given back of it where
 * the stage's session changed the record in a commit, which the commit made
 * here does (`KeptCommit.back`); and every kept path is taken out of the index
 * again; any other text and every file a session wrote stay as they stand.
 * Since the stage that runs next writes over such another text at a path of
 * `texts`, it is first copied into the work item's folder of the run folder
 * (`taken-back-copies.ts#keepCopy`), and the decision's grounds name the copy
 * from there. A reversal the pass answered stands `reversed` again, unless the
 * person answered what the pass said of it, and `withoutKept` says which
 * blocks of the record of decisions go. It gives the copies.
 *
 * It throws a `ChainStop` that names the path, with nothing written, where a
 * text cannot be copied and where a build's plan holds another text that no
 * commit holds: no build starts over a plan with such a change
 * (`build-stages.ts#buildStage`), so the take-back would leave its phase to
 * nobody. It throws one with git's first words where the decision's
 * commit or a write is refused, with that decision taken out of the record
 * again and the copy removed, since the text it holds still stands. What was
 * taken back stays so, and the finishing writes it anew.
 */
async function takesBack(held: Held, directory: string, kept: KeptCommit | null, again: LocalDecision, merges: boolean, acts: CutActs): Promise<KeptCopy[]> {
  const place = acts.placeOf(held.item, directory);
  const { worktree } = place;
  const record = join(directory, RECORD_FILE);
  let undone: string | null = null;
  const head = await worktreeHead(worktree);
  const copies: KeptCopy[] = [];
  const says: string[] = [];
  const folder = takenBackFolder(acts.runDir, held.item.id);
  for (const { path, before, after } of kept?.texts ?? []) {
    if ([null, before, after, await fileAt(worktree, kept?.head ?? head, path), await fileAt(worktree, head, path)].includes(textAt(join(worktree, path)) as string | null)) continue;
    if (path === kept?.cell?.path) throw new ChainStop(`${path} holds a change that no commit holds, and no build starts over it, so nothing of phase ${String(kept.cell.phase)} is taken back: commit that file or put it back, and start the chain again. ${again.grounds}`);
    try {
      if (folder === null) throw new Error("the daemon was given no run folder");
      const copy = await keepCopy(folder, worktree, { files: [{ path, link: lstatSync(join(worktree, path)).isSymbolicLink() }], staged: [] });
      copies.push(copy);
      says.push(` What stood at ${pathSaid(path)} is kept in ${pathSaid(relative(acts.runDir ?? "", copiedFile(copy, path)).split("\\").join("/"))} of Owlery's run folder.`);
    } catch (error) {
      for (const copy of copies) await removeCopy(copy).catch(() => undefined);
      throw new ChainStop(`${path} holds a text that Owlery did not write and could not copy, and the stage that runs again would write over it, so no session starts: ${firstWords(error)}`);
    }
  }
  try {
    const owed = await stillOwed(worktree, kept?.back ?? []);
    for (const { path, after } of kept?.texts ?? []) {
      const file = join(worktree, path);
      if (textAt(file) !== after) continue;
      const given = owed.find((each) => each.path === path);
      const stood = given === undefined ? await fileAt(worktree, head, path) : given.entry === null || !isFileEntry(given.entry) ? null : await entryText(worktree, given.entry);
      if (stood === null) rmSync(file, { force: true });
      else if (stood !== after) writeRecordFile(worktree, file, stood);
    }
    if (kept !== null) await gitIn(worktree, ["reset", "--quiet", "--", ...kept.paths]);
    const committed = (await fileAt(worktree, head, relative(worktree, record).split("\\").join("/"))) ?? "";
    let stood = "";
    const text = changedRecord(directory, (stands) => {
      const without = kept === null ? { stood: stands, written: stands } : withoutKept(withoutAgain(stands, kept), committed, kept, merges);
      ({ stood } = without);
      return without.written;
    }).after;
    writeRecordFile(worktree, record, withDecision(text, { ...again, grounds: `${again.grounds}${says.join("")}` }));
    // A block written for this commit alone goes again where git refuses it, since the kept commit does not name the id it took.
    undone = stood;
    await commitsLoose(place, [], CUT_STAGE_SUBJECT, [`${ROUTING_TRAILER}: ${basename(directory)}`], kept?.back);
  } catch (error) {
    if (undone !== null) writeRecordFile(worktree, record, undone);
    for (const copy of copies) await removeCopy(copy).catch(() => undefined);
    throw new ChainStop(`the decision that says why a stage runs again was not committed, so no session starts and the next start tries again: ${firstWords(error)}`);
  } finally {
    if (!acts.closed()) acts.readsRecord(held);
  }
  return copies;
}

/**
 * The text of the record of decisions without what the kept commit wrote there
 * that the run after the take-back writes anew. What the pass said of a
 * reversal goes, and with it the step beside one it returned, but for one the
 * person answered (`chain/reversal-answers.ts#withReversalsBack`). Of the other
 * blocks the commit adds, these stay:
 *
 * - Each step the stage left, the findings it met among them, since that run
 *   may not leave the act again. A step that stands `left` gets Owlery's sign
 *   (`signedBlock`), whether or not the head holds it, since that run may
 *   leave the same act in other words. One in the same words is not left
 *   again (`stage-outcome.ts#stageChange`), and one the person marked taken
 *   keeps its words.
 * - One that carries a person's word: an answered question, a decision in
 *   another state than it was written in.
 * - One the head holds, as where a commit of a person's word carried the
 *   record. The block of a batch that held no question goes all the same: it
 *   names nothing for the person, and the frame that runs again could write no
 *   question beside it.
 * - The decision on an edit of a `.env` file and the one on a file another
 *   program runs, since the edit stands whatever became of the commit.
 * - Each question the stage asked, which gets its ruling before the stage runs
 *   again: that run may not ask it, and one it asks again in the same words
 *   gets no second block (`chain/stage-questions.ts#withStageQuestions`).
 * - Each block of a pass whose merge stands (`merges`), since no later
 *   session leaves it again. Its stage is not owed again, so its steps get no
 *   sign.
 *
 * A step, and one of the last three, that the end of the daemon left unwritten
 * is written for the decision's commit: `written` holds it and the signs, and
 * `stood` is the text without either, which a refusal of that commit puts
 * back.
 */
function withoutKept(stands: string, committed: string, kept: KeptCommit, merges: boolean): { stood: string; written: string } {
  const { stage, reversals } = kept;
  const text = withReversalsBack(stands, reversals, kept.blocks);
  const beside = reversals.map(({ id }) => stepBeside(kept.blocks, id));
  const blocks = kept.blocks.filter((block) => !beside.includes(block));
  const always = (block: AddedBlock): boolean => merges || block.is === "step" || block.is === "ask" || (block.is === "decision" && readDecisionRecord(block.text).decisions.some(({ kind }) => kind === "local"));
  const stays = (block: AddedBlock): boolean => always(block) || addedBlockIn(text, block) === "worded" || (block.is !== "batch" && addedBlockIn(committed, block) !== null);
  const without = blocks.filter((block) => !stays(block)).reduce(withoutAddedBlock, text);
  // Added first and signed then, so a step the person marked taken is found as the kept commit names it and is added no second time.
  const added = withAddedBlocks(without, blocks.filter(always));
  const signed = merges ? added.text : added.blocks.reduce((next, block) => (addedBlockIn(next, block) === "as added" ? withGroundsOf(next, block, signedBlock(block, stage)) : next), added.text);
  return { stood: without, written: signed };
}

/**
 * What holds the stage's record at the branch's head: `commit` where a commit
 * of the branch after the kept head is the kept one, with its subject and
 * each text as the commit gives it, as where the daemon ended between the
 * commit and the file's removal, or where an earlier daemon's git finished
 * the commit alone; `record` where the head holds the record in any text, so
 * the chain's order owes the stage no second time; and null where the records
 * still owe it. The record is what the order reads of each stage
 * (`chain/standing.ts#standingOf`): the Status cell of a build's phase, a
 * frame's design, with the line of its round for a reframe, a round's
 * record, a merge's, one verdict more of an inspection, and, for a pass on a
 * round, on line comments or on a failed check, a close of each finding,
 * comment or failure the pass closed, or, where it closed none, an answer to
 * each reversal it got (`chain/reversal-answers.ts#reversalsStand`). A pass that
 * closed nothing and answered no reversal leaves no record. The questions of a stage that commits no
 * record (`build-stages.ts#recordBuild`), and what a failed stage left for the person, asked and
 * changed on the machine (`stage-outcome.ts#failedStageCommit`), are recorded
 * where the head holds each block of their commit. So a person's own commit
 * of the record, in the words they or a hook gave it, counts as the stage's.
 * One the stage's own session committed does not: where the head still holds
 * what such a commit left of the record (`KeptCommit.back`), it owes the stage.
 *
 * With no head it reads the worktree's text at `path` in place of the
 * head's: `record` where that text can stand in the kept commit, since it is
 * no record of the stage or still holds what the stage recorded, and null
 * where it holds that no more. A plan can take its Status cell anew, so it
 * stands where it holds the phase.
 *
 * It throws a `ChainStop` with the reader's words where the record does not
 * read, since then nothing says whether the stage is owed. The sentence names
 * the act that ends the stop: a text the branch's head holds is read there
 * again until a commit mends it, and a text the worktree alone holds is
 * committed as it stands by the next start once it reads.
 */
async function landed(worktree: string, kept: KeptCommit, head: string | null, path?: string): Promise<"commit" | "record" | null> {
  const { directory, stage, cell, texts, blocks, reversals } = kept;
  const inside = (file: string): string => `${directory}/${file.split("\\").join("/")}`;
  const mend = head === null ? "Mend that record, and start the chain again" : "Mend that record, commit it, and start the chain again";
  for (const { commit } of head === null ? [] : (await lineSubjects(worktree, kept.head, head).catch(() => [])).filter(({ subject }) => subject === kept.subject)) {
    const same = await Promise.all(texts.map(async ({ path: file, after }) => (await fileAt(worktree, commit, file)) === after));
    if (same.every((each) => each)) return "commit";
  }
  if ([STAGE_QUESTIONS_SUBJECT, STAGE_STEPS_SUBJECT, FAILED_STAGE_SUBJECT].includes(kept.subject)) {
    const holds = head === null ? null : ((await fileAt(worktree, head, inside(RECORD_FILE))) ?? "");
    return holds === null || kept.blocks.every((block) => addedBlockIn(holds, block) !== null) ? "record" : null;
  }
  const gives = texts.find((text) => (cell === null ? text.path !== inside(REFUSALS_FILE) : text.path === cell.path));
  const file = gives?.path ?? inside(`${FRAME_FOLDER}/${DESIGN_FILE}`);
  if (head === null && path !== file) return "record";
  if (head !== null && (await stillOwed(worktree, (kept.back ?? []).filter((each) => each.path === file))).length > 0) return null;
  const text = head === null ? textAt(join(worktree, file)) : await fileAt(worktree, head, file);
  if (typeof text !== "string") return null;
  const reads = <T extends Parameters<typeof firstRefusal>[0]>(read: T): T => {
    const refused = firstRefusal(read, file);
    if (refused !== null) throw new ChainStop(`${refused}. ${mend}`);
    return read;
  };
  // What a text of the record leaves to its stage: the open phases, findings or comments by their numbers, and 0 for a record that lacks its one thing.
  const owes = (record: string | null): number[] => {
    if (record === null) return [0];
    if (cell !== null) return readPhases(record).flatMap(({ phase, open }) => (open ? [phase] : []));
    if (stage.kind === "frame") return stage.round === 0 || frameFoot(record).reframes.some(({ round }) => round === String(stage.round)) ? [] : [0];
    if (stage.kind === "inspection") return reads(readInspection(record)).verdicts.length < readInspection(gives?.after ?? "").verdicts.length ? [0] : [];
    if (inFolder(file, inside(MERGES_FOLDER))) return reads(readMergeRecord(record)).merge === null ? [0] : [];
    if (inFolder(file, inside(COMMENTS_FOLDER))) return openComments(reads(readBatchRecord(record)));
    if (inFolder(file, inside(GATE_FAILURES_FOLDER))) return reads(readFailureRecord(record)).close === null ? [0] : [];
    const { findings } = reads(readRoundRecord(record));
    return stage.kind === "round" ? [] : findings.flatMap(({ number, close }) => (close === null ? [number] : []));
  };
  try {
    if (cell !== null && head === null) return readPhases(text).some(({ phase }) => phase === cell.phase) ? "record" : null;
    const still = stage.kind === "frame" ? [] : owes(gives?.after ?? null);
    // What stood is read from the kept head, whose records the order read: the worktree may have held a text that is no record.
    const fresh = stage.kind === "frame" || stage.kind === "round" || inFolder(file, inside(MERGES_FOLDER));
    const stood = fresh ? null : ((await fileAt(worktree, kept.head, file).catch(() => null)) ?? gives?.before ?? null);
    const answered = owes(stood).filter((each) => !still.includes(each));
    const left = owes(text);
    if (answered.some((each) => left.includes(each))) return null;
    if (head === null || answered.length > 0) return "record";
    return reversals.length > 0 && reversalsStand((await fileAt(worktree, head, inside(RECORD_FILE))) ?? "", reversals, blocks) ? "record" : null;
  } catch (error) {
    if (!(error instanceof PhasesUnread)) throw error;
    throw new ChainStop(`the reader refuses ${error.line === 0 ? "" : `line ${String(error.line)} of `}${file}: ${error.why}. ${mend}`);
  }
}
