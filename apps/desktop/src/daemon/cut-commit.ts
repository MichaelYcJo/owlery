// The commit of a stage's record that the daemon's end cut, or that git
// refused once, finished by the next run of the chain from what the daemon
// kept of it (`stage-commit-kept.ts`), with no second session of the stage.
// The kept commit is no position of the chain: it is taken only where its
// stage is the newest the stored chain lists, and finished only where the
// branch still holds the commit it was to be made on and no other text stands
// at its paths. Where it cannot be finished, or is refused a second time,
// what Owlery wrote of it is taken back, a decision in the work item's record
// says why, and the stage runs again as the records owe it. The chain's run
// (`daemon-chain-run.ts#ChainRunSubject.runChain`) calls it at the top of
// each turn, before it commits or reads anything else of the work item.
// Nothing here starts a session but through the ruling the run hands it.
import { existsSync, lstatSync, rmSync } from "node:fs";
import { basename, join, relative } from "node:path";
import type { Chain, ChainStage } from "../shared/protocol-chain";
import { CUT_STAGE_SUBJECT, FRAME_FOLDER, MERGES_FOLDER, REFUSALS_FILE, ROUTING_TRAILER } from "./chain/record-names";
import { ChainStop, StageStopped, commitAgainSays, stageName, stoppedSays } from "./chain/says";
import { inFolder } from "./chain/step";
import { withStageReplaced } from "./chain/store";
import { blobIdAt, fileAt, holdsCommit, lineSubjects, uncommittedPaths, worktreeHead } from "./commit-reads";
import { chainBranch } from "./daemon-chain-branch";
import { OWLERY_DECIDES } from "./daemon-chain-stage";
import { withoutLive } from "./daemon-chain-start";
import { RECORD_FILE, changedRecord, workItemDirectory } from "./decision-record";
import { type AddedBlock, addedBlockIn, readDecisionRecord, withAddedBlocks, withAppliedReversals, withDecision, withReversalsBack, withoutAddedBlock, withoutBlock } from "./decision-record-text";
import { QUESTIONS_FILE, writeFrameAnswers } from "./frame-answers";
import { readMergeRecord } from "./merge-record";
import { withClosed } from "./plan-record";
import { writeRecordFile } from "./record-writer";
import type { Held } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { type InTurn, type Place, firstWords } from "./stage-commit";
import { KEPT_KINDS, type KeptCommit, type KeptStage, type KeptThen, dropKeptCommit, markRefused, readKept, writeKept } from "./stage-commit-kept";
import { type LocalDecision, afterFailure, stageEnded } from "./stage-outcome";
import { type KeptCopy, copiedFile, keepCopy, pathSaid, removeCopy, takenBackFolder } from "./taken-back-copies";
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
  /** Has the orchestrator rule on the questions the stage asked, in the work item's directory given from the filesystem's root and from the worktree's top. */
  ruling: (held: Held, directory: string, inside: string, asks: NonNullable<KeptThen["asks"]>) => Promise<void>;
}

/** Why a kept commit does not stand: it was refused, by git, by a hook, by the limit of one commit or by a write, or something moved under it, so it is not made. */
interface Unfinished {
  is: "refused" | "moved";
  why: string;
}

/**
 * Finishes the commit of a stage's record the daemon keeps of the work item,
 * where it keeps one, and gives whether it did, so the chain then reads its
 * records again. A kept commit whose stage is not the stored chain's newest,
 * by its kind, its round and its start, is removed and nothing else happens.
 *
 * Where the commit stands, the chain lists the stage as finished, or as
 * failed with the sentence the stage would have failed with, which it then
 * throws as a `StageStopped`, and the questions the stage asked get their
 * ruling. An inspection whose verdict is `withheld` is listed as finished,
 * and the chain stops with that verdict's sentence, as after a commit
 * nothing cut. Where it is refused for the first time, as one the daemon's end
 * cut is, it stays kept with the refusal, the chain lists the stage as failed
 * with it, and it throws a `StageStopped` with git's first words.
 *
 * Where it was refused before and is refused again, and where the branch or
 * a file moved from under it (`finishes`), what Owlery wrote of it is taken
 * back and a decision by Owlery that says why is committed alone
 * (`takesBack`). The chain then lists the stage as failed with that, the
 * kept commit is removed, and it gives false, so the stage runs again as the
 * records owe it. The pass on a merge of the base does not run again where
 * the branch holds its merge, which the records owe a round (`tookMerge`), so
 * the questions it asked get their ruling, and it then gives true. A kept
 * commit that does not read names nothing to take back: the decision is made of the chain's newest stage where that is one
 * that keeps its commit and has not finished, and otherwise the file is
 * removed and the log says so.
 *
 * It throws a `ChainStop` with the kept commit left for the next start where
 * the worktree can take no commit now, where the daemon closed meanwhile,
 * where a text the stage would write over cannot be copied and where the
 * commit of that decision is refused too.
 */
export async function finishCut(held: Held, acts: CutActs): Promise<boolean> {
  const { item } = held;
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
  const ended = await acts.turnOf(item)(async (): Promise<{ is: "stands" } | { is: "said"; merges: boolean } | (Unfinished & { merges: boolean })> => {
    const place = acts.placeOf(item, directory);
    const merges = await tookMerge(item.worktree, kept);
    if (await saysAgain(place, kept)) return { is: "said", merges };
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
    if (unfinished.is === "refused" && kept.refused === null) {
      markRefused(acts.runDir, item.id, left, unfinished.why);
      return { ...unfinished, merges };
    }
    const why = unfinished.is === "refused" ? `It was refused again: ${unfinished.why}` : unfinished.why;
    await takesBack(held, directory, left, againDecision(kept.stage, kept, why, merges), merges, acts);
    return { is: "moved", why, merges };
  });
  if (acts.closed()) throw new ChainStop("the daemon closed");
  const lists = (failure: string | null): void => {
    const chain = acts.chainOf(item.id);
    const listed = chain?.stages.at(-1);
    if (chain && isStage(listed, kept)) acts.chainSet(item.id, { ...chain, stages: withStageReplaced(chain.stages, listed, stageEnded(withoutLive(listed), failure, acts.now(), refusals)) });
  };
  if (ended.is === "said" || ended.is === "moved") {
    // The next session of the stage is told why the last one stopped, from the stage as the chain lists it (`chain/step.ts#failedPass`).
    if (ended.is === "moved") lists(afterFailure(`the commit of its record was taken back, and ${ended.merges ? "the merge it made stays on the branch with no record" : "the stage runs again"}. ${ended.why}`));
    dropKeptCommit(acts.runDir, item.id);
    // No later pass asks the questions of a pass whose merge stands.
    if (!ended.merges || kept.then.asks === null) return false;
    await acts.ruling(held, directory, relative(item.worktree, directory), kept.then.asks);
    return true;
  }
  if (ended.is === "refused") {
    const failure = commitAgainSays(`the commit of its record was refused: ${ended.why}`);
    lists(failure);
    throw new StageStopped(stoppedSays(kind, round, failure));
  }
  const { asks, stops } = kept.then;
  // A `withheld` verdict is what its inspection came to and no failure of it, and its sentence is the chain's whole one (`stage-records.ts#recordVerdict`).
  const withheld = kind === "inspection";
  lists(stops === null || withheld ? null : afterFailure(stops));
  dropKeptCommit(acts.runDir, item.id);
  if (stops !== null) throw new StageStopped(withheld ? stops : stoppedSays(kind, round, afterFailure(stops)));
  if (asks !== null) await acts.ruling(held, directory, relative(item.worktree, directory), asks);
  return true;
}

/** Whether a listed stage is the one a kept commit records. */
function isStage(listed: ChainStage | undefined, { stage }: KeptCommit): listed is ChainStage {
  return listed !== undefined && listed.kind === stage.kind && listed.round === stage.round && listed.startedAt === stage.startedAt;
}

/** Whether a kept commit is the one of a merge record (`merge-pass-stages.ts#recordMerge`) whose merge still stands: its pass made the merge before that commit, and the branch holds the base's commit the record names, which a branch rewritten to before the merge does not. */
async function tookMerge(worktree: string, { directory, texts }: KeptCommit): Promise<boolean> {
  const record = texts.find(({ path }) => inFolder(path, `${directory}/${MERGES_FOLDER.split("\\").join("/")}`));
  const base = readMergeRecord(record?.after ?? "").merge?.commit;
  return base !== undefined && (await holdsCommit(worktree, await worktreeHead(worktree), base).catch(() => false));
}

/** The kept commit of a build with its phase's Status cell naming `head`, the commit it is made on now, and any other as it is. */
function onHeadNow(kept: KeptCommit, head: string): KeptCommit {
  const { cell } = kept;
  if (cell === null) return kept;
  return { ...kept, texts: kept.texts.map((text) => (text.path === cell.path ? { ...text, after: withClosed(text.before ?? "", cell.phase, head) } : text)) };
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
 * after the kept head holds it (`landed`). It is not made, and nothing is
 * written, where the branch no longer holds the kept head and where the
 * worktree or the branch's head holds at a path of `texts` a text that is
 * none of these: the two kept, and the kept head's own. The kept head's own
 * is another than the text that stood where a session or an earlier run left
 * a text there no commit holds, and the worktree holds it once a take-back
 * whose decision was refused put it there (`takesBack`). Nor is it made
 * where a file the stage's session left is gone, or a file it changed holds
 * the kept head's text again in the worktree and at the head, as where the
 * person cleaned the worktree: the commit would stand without the session's
 * work. A file the kept head holds and the worktree lacks reads as one the
 * session removed. It is refused where
 * the record of decisions takes no block and where a write or git refuses it.
 * Otherwise it writes what the worktree lacks: each text, a build's Status
 * cell naming the head the commit is now made on (`onHeadNow`), each block
 * and each reversal once (`decision-record-text.ts#withAddedBlocks`), so what
 * the person wrote meanwhile stays, and each row an answer of the person's
 * owes the frame, as every stage's commit does. It then commits the kept
 * paths that differ from the head, with the record of decisions, on the head
 * as it stands. Where a block took another id, or the Status cell names another
 * commit, the kept commit is written with it before the worktree is, so an
 * end of the daemon meanwhile adds the block no second time and leaves no
 * text of the plan that the kept commit does not name: the plan first goes
 * back to the text that stood before the stage.
 */
async function finishes(place: Place, kept: KeptCommit, acts: { keeps: (kept: KeptCommit) => void; readsRecord: () => void }): Promise<Unfinished | null> {
  const { worktree, branch, directory } = place;
  const now = await whyNoCommit(worktree, branch);
  if (now !== null) throw new ChainStop(now);
  const head = await worktreeHead(worktree);
  // A head that git no longer holds is held by no branch.
  if (!(await holdsCommit(worktree, head, kept.head).catch(() => false))) return { is: "moved", why: "The branch no longer holds that commit" };
  if (await landed(worktree, kept, head)) return null;
  for (const { path, before, after } of kept.texts) {
    const known: (string | null | undefined)[] = [before, after, await fileAt(worktree, kept.head, path)];
    if (!known.includes(textAt(join(worktree, path))) || !known.includes(await fileAt(worktree, head, path))) return { is: "moved", why: `${path} holds another text` };
  }
  const record = join(directory, RECORD_FILE);
  const fromTop = (file: string): string => relative(worktree, join(directory, file)).split("\\").join("/");
  const loose = new Set(await uncommittedPaths(worktree));
  // Owlery writes the record of decisions, the refusals and `texts`, and the session left the rest.
  for (const path of kept.paths.filter((each) => ![fromTop(RECORD_FILE), fromTop(REFUSALS_FILE), ...kept.texts.map((text) => text.path)].includes(each))) {
    const [stood, holds] = await Promise.all([kept.head, head].map((commit) => blobIdAt(worktree, commit, path).catch(() => null)));
    if (stood === null ? !existsSync(join(worktree, path)) : !loose.has(path) && holds === stood) return { is: "moved", why: `${path} no longer holds what the stage left` };
  }
  try {
    let { blocks } = kept;
    const { before, after } = changedRecord(directory, (text) => {
      const added = withAddedBlocks(withoutAgain(text, kept), kept.blocks);
      blocks = added.blocks;
      return withAppliedReversals(added.text, kept.applied);
    });
    const { texts } = onHeadNow(kept, head);
    const moved = kept.texts.filter(({ after }, at) => after !== texts[at]?.after);
    for (const { path, before, after } of moved) if (before !== null && textAt(join(worktree, path)) === after) writeRecordFile(worktree, join(worktree, path), before);
    if (moved.length > 0 || blocks.some(({ id }, at) => id !== kept.blocks[at]?.id)) acts.keeps({ ...kept, texts, blocks });
    if (before === null ? kept.blocks.length > 0 : after !== before) writeRecordFile(worktree, record, after);
    if (kept.applied.length > 0) acts.readsRecord();
    for (const { path, after } of texts) if (after !== null && textAt(join(worktree, path)) !== after) writeRecordFile(worktree, join(worktree, path), after);
    await commitsLoose(place, kept.paths, kept.subject, kept.trailers);
  } catch (error) {
    return { is: "refused", why: firstWords(error) };
  }
  return null;
}

/** Commits those of the paths given, from the worktree's top, that differ from the head, with the work item's record of decisions and each row an answer of the person's owes the frame, on the head as it stands. Where the head holds each of them already, by a commit of another subject, nothing is left to commit. It throws git's words where the commit is refused. */
async function commitsLoose({ worktree, branch, directory, bounds }: Place, paths: readonly string[], subject: string, given: readonly string[]): Promise<void> {
  const framed = (await writeFrameAnswers(worktree, directory, Date.now())) ? [join(directory, FRAME_FOLDER, QUESTIONS_FILE)] : [];
  const loose = new Set(await uncommittedPaths(worktree));
  const [first, ...others] = [...new Set([...paths, ...[join(directory, RECORD_FILE), ...framed].map((file) => relative(worktree, file).split("\\").join("/"))])].filter((path) => loose.has(path));
  if (first === undefined) return;
  const [routing = "", ...trailers] = given;
  await commitPaths(worktree, branch, [first, ...others], subject, [routing, ...trailers], bounds);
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

/** The text without such a decision, which a daemon that ended before its commit stood leaves. */
const withoutAgain = (text: string, kept: KeptCommit): string => againIn(text, kept).reduce((next, id) => withoutBlock(next, "decision", id), text);

/** Whether the branch's head holds that decision, as where the daemon ended between its commit and the kept file's removal: what Owlery wrote was taken back before that commit. */
async function saysAgain({ worktree, directory }: Place, kept: KeptCommit): Promise<boolean> {
  const text = await fileAt(worktree, await worktreeHead(worktree), relative(worktree, join(directory, RECORD_FILE)).split("\\").join("/"));
  return text !== null && againIn(text, kept).length > 0;
}

/**
 * Takes a kept commit back in the worktree's turn, writes the decision given
 * into the record of decisions and commits that record alone. A file of
 * `texts` that holds Owlery's text is put back to the head's, or removed
 * where the head holds none, and every kept path is taken out of the index
 * again; any other text and every file a session wrote stay as they stand.
 * Since the stage that runs next writes over such another text at a path of
 * `texts`, it is first copied into the work item's folder of the run folder
 * (`taken-back-copies.ts#keepCopy`), and the decision's grounds name the copy
 * from there. A reversal the commit marked `applied` stands `reversed` again,
 * and `withoutKept` says which blocks of the record of decisions go.
 *
 * It throws a `ChainStop` that names the path where a text cannot be copied,
 * with nothing written, and one with git's first words where the decision's
 * commit or a write is refused, with that decision taken out of the record
 * again and the copy removed, since the text it holds still stands. What was
 * taken back stays so, and the finishing writes it anew.
 */
async function takesBack(held: Held, directory: string, kept: KeptCommit | null, again: LocalDecision, merges: boolean, acts: CutActs): Promise<void> {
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
    for (const { path, after } of kept?.texts ?? []) {
      const file = join(worktree, path);
      if (textAt(file) !== after) continue;
      const stood = await fileAt(worktree, head, path);
      if (stood === null) rmSync(file, { force: true });
      else if (stood !== after) writeRecordFile(worktree, file, stood);
    }
    if (kept !== null) await gitIn(worktree, ["reset", "--quiet", "--", ...kept.paths]);
    const committed = (await fileAt(worktree, head, relative(worktree, record).split("\\").join("/"))) ?? "";
    const text = changedRecord(directory, (stands) => (kept === null ? stands : withoutKept(withoutAgain(stands, kept), committed, kept, merges))).after;
    writeRecordFile(worktree, record, withDecision(text, { ...again, grounds: `${again.grounds}${says.join("")}` }));
    undone = text;
    await commitsLoose(place, [], CUT_STAGE_SUBJECT, [`${ROUTING_TRAILER}: ${basename(directory)}`]);
  } catch (error) {
    if (undone !== null) writeRecordFile(worktree, record, undone);
    for (const copy of copies) await removeCopy(copy).catch(() => undefined);
    throw new ChainStop(`the decision that says why a stage runs again was not committed, so no session starts and the next start tries again: ${firstWords(error)}`);
  } finally {
    if (!acts.closed()) acts.readsRecord(held);
  }
}

/**
 * The text of the record of decisions without what the kept commit wrote
 * there, with the text the head holds. Of the blocks the commit adds, these
 * stay:
 *
 * - One that carries a person's word: a step that stands `taken`, an
 *   answered question, a decision in another state than it was written in.
 * - A question or a decision the head holds, as where a commit of a person's
 *   word carried the record. A step the head holds goes, since the stage
 *   leaves it again, and so does the block of a batch that held no question,
 *   since the frame writes its batch again.
 * - The decision on an edit of a `.env` file, since the edit stands whatever
 *   became of the commit.
 * - Each block of a pass whose merge stands (`merges`), since no later
 *   session leaves it again.
 *
 * One of the last two that the end of the daemon left unwritten is written.
 */
function withoutKept(text: string, committed: string, { blocks, applied }: KeptCommit, merges: boolean): string {
  const always = (block: AddedBlock): boolean => merges || (block.is === "decision" && readDecisionRecord(block.text).decisions.some(({ kind }) => kind === "local"));
  const stays = (block: AddedBlock): boolean => always(block) || addedBlockIn(text, block) === "worded" || ((block.is === "question" || block.is === "decision") && addedBlockIn(committed, block) !== null);
  const without = blocks.filter((block) => !stays(block)).reduce(withoutAddedBlock, text);
  return withReversalsBack(withAddedBlocks(without, blocks.filter(always)).text, applied);
}

/** Whether a commit of the branch after the kept head is the kept one: it carries its subject and holds each text as the commit gives it, as where the daemon ended between the commit and the file's removal, or where an earlier daemon's git finished the commit alone. */
async function landed(worktree: string, kept: KeptCommit, head: string): Promise<boolean> {
  for (const { commit } of (await lineSubjects(worktree, kept.head, head)).filter(({ subject }) => subject === kept.subject)) {
    const texts = await Promise.all(kept.texts.map(async ({ path, after }) => (await fileAt(worktree, commit, path)) === after));
    if (texts.every((same) => same)) return true;
  }
  return false;
}
