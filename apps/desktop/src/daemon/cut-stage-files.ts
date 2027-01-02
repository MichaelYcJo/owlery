// What a stage left that the daemon's end cut: the files another program runs
// and the `.env` files that differ from the read the daemon kept from before
// that stage's session (`run-files-kept.ts`), told to the person in heavy
// decisions of the work item's record, in a commit of it. Where the daemon
// keeps the commit of the chain's newest stage (`stage-commit-kept.ts`), whose
// blocks may stand in no record yet, those blocks are what is told: the
// decisions, questions and steps of that commit, in its own words, with what
// its pass said of each reversal, which the
// commit made later finds standing (`cut-commit.ts#finishCut`). Where it
// keeps none, the cut stage's unsigned commits are told with the files, where
// git's settings sign (`role-signing.ts`, #2008): once for the work item, and
// up to the head the session left, where the daemon kept it, since a later
// commit is no agent's. A kept commit that does not read is told as one whose
// decisions, questions and steps may be lost. What the cut stage's session did to
// the records no role writes is put back first and told in the same commit,
// which gives the branch's head back what the session committed there
// (`cut-session-records.ts`, #2037). A decision counts as told where
// it was written since the stage began, whatever an earlier run left in the
// same words. No later stage carries any of it. The chain's run tells it
// before each stage (`daemon-chain-run.ts#ChainRunSubject.runChain`), and each
// merge Owlery asks of GitHub tells it first: the watch's
// (`daemon-pull-request.ts#PullRequestSubject`) and a person's press of
// "Merge" (`daemon-merge-pull-request.ts`), neither of which merges where it
// told something or could not. So do a press that opens the pull request
// (`daemon-open-pull-request.ts`) and the watch's rewrite of its body. Once the work merged, whoever merged it, no run
// of the chain and no such merge comes, so the pass over the work items has it
// told then, with a step for each question nothing ruled on
// (`unruled-questions.ts`). The two reads say that a file differs, and not
// who wrote it, so the decisions name no writer. The first half of the module
// decides which decisions are owed, and the subject takes the reads, the
// commit and the store's write, in the turn of the work item's worktree.
import { join } from "node:path";
import type { Chain, ChainStageKind } from "../shared/protocol-chain";
import type { CommitBounds } from "./bounded-git";
import { withKeptRecord } from "./chain/reversal-answers";
import { inFolder } from "./chain/step";
import { cutStage } from "./chain-restart";
import { type InspectorQuestion, askedBefore, inspectorQuestion, inspectorQuestionIn } from "./chain/inspector-ruling";
import { UNRULED_SUBJECT } from "./chain/record-names";
import { unruledQuestions } from "./chain/stage-rulings";
import { ChainStop, type DiffersSays, ENV_HEAVY, cutDiffers, cutNamed, envDecided, listedWords, stageDiffers, stageName } from "./chain/says";
import { fileAt, worktreeHead } from "./commit-reads";
import { chainBranch } from "./daemon-chain-branch";
import { OWLERY_DECIDES } from "./daemon-chain-stage";
import type { CutSessionRecords } from "./cut-session-records";
import type { RecordSubject } from "./daemon-record";
import type { WordSubject } from "./daemon-word";
import type { WorkItemsSubject } from "./daemon-work-items";
import { RECORD_FILE, workItemDirectory } from "./decision-record";
import { type AddedBlock, addedBlockIn, oneLine, readDecisionRecord, withDecision } from "./decision-record-text";
import { type EnvAround, envAround, stageEnvEdits } from "./env-files";
import { type Planted, noGitSays, noMergeSays } from "./planted-gitlinks";
import { INSPECTION_FILE } from "./inspection-records";
import { plantedNow } from "./planted-gitlinks-kept";
import { placePath } from "./record-source";
import type { Held, RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { RUN_HEAVY, editsSaid, runFilesAfter } from "./run-files";
import { type KeptReads, dropRunFiles, keptRunFiles } from "./run-files-kept";
import { RECORDS_LEFT_WAITS, givesWorktree, overCommitted, recordsLeft } from "./session-left";
import { UNSIGNED_DECIDED, unsignedDecision } from "./role-signing";
import { holdsHead, whyCommitsHold } from "./session-commits-kept";
import { type GivenBack, stillOwed } from "./given-back";
import { commitRecords, firstWords } from "./stage-commit";
import { KEPT_KINDS, type KeptCommit, type KeptText, dropKeptCommit, isStage, notesStood, readKept, writeKept } from "./stage-commit-kept";
import { FAILED_STAGE_SUBJECT, type LocalDecision } from "./stage-outcome";
import { pathSaid } from "./taken-back-copies";
import { whyNoCommit } from "./worktree-stands";

/** The grounds of the decision that names the files another program runs that differ. */
export const CUT_RUN_GROUNDS = "Owlery read the files of the worktree and of its index that another program runs before the stage and again after the daemon's end, and what the commits made between the two reads change. The reads do not say who wrote a file: the stage, the person or another program.";

/** The grounds of the decision that names the `.env` files that differ. */
export const CUT_ENV_GROUNDS = "Owlery read the hash of each `.env` file of the worktree before the stage and again after the daemon's end, and the `.env` files that the commits made between the two reads add or change, and marks none the repository names as one it commits on purpose unless git ignores it. The reads do not say who wrote a file: the stage, the person or another program.";

/** The grounds of a decision that says the files were not read. */
export const CUT_UNREAD_GROUNDS = "With no such decision, a stage that the daemon's end cut reads as one that left no such file.";

/** The grounds and the `heavy:` line of the decision that says a kept commit does not read. */
export const LOST_GROUNDS = "Owlery keeps the commit of a stage's record in a file until that commit stands, and it could not read the file. With no such decision, the stage reads as one that decided, asked and left nothing.";
export const LOST_HEAVY = "A question or a step the stage left to you, or a decision it made in your place, may have reached no record.";

/** The kinds of a chain's stage whose role writes in the worktree, before whose session alone the daemon keeps a read. */
const READ_BEFORE: readonly ChainStageKind[] = ["frame", "build", "fix-pass"];

/** What a chain says of the stage the daemon's end cut: its name in a sentence, or null where the chain's newest stage is not one a read was kept before, and the files another program runs that the newest stage was allowed to write. */
export interface CutSaid {
  stage: string | null;
  allowed: readonly string[];
}

/** What a chain says of the stage the daemon's end cut (`CutSaid`). A stage that works names nothing here, and one that ended holds no files (`ChainStage.runFiles`). */
export function cutSaid(chain: Pick<Chain, "stages"> | null | undefined): CutSaid {
  const newest = chain?.stages.at(-1);
  const cut = cutStage(chain);
  return { stage: cut !== undefined && READ_BEFORE.includes(cut.kind) ? stageName(cut.kind, cut.round) : null, allowed: newest === undefined || newest.state === "working" ? [] : (newest.runFiles ?? []) };
}

/** Whether something may have to be told: a kept read stands, whether or not it reads, or the cut stage names a file it was allowed to write. */
export function mayOwe(kept: KeptReads, { allowed }: CutSaid): boolean {
  return kept.is !== "none" || allowed.length > 0;
}

/** What the reads after the daemon's end gave against the kept one: each kind of file as it differs, or why it was not read, or null where nothing was kept of it to read against. */
export interface CutReads {
  files: Awaited<ReturnType<typeof runFilesAfter>> | null;
  env: { edits: Awaited<ReturnType<typeof stageEnvEdits>> } | { unread: string } | null;
  /** The decision on the stage's unsigned commits (`role-signing.ts#unsignedDecision`), or null where they owe none. */
  unsigned?: LocalDecision | null;
}

/**
 * The decisions of the kind `local` that what a cut stage left owes, by Owlery:
 * one for the files another program runs and one for the `.env` files, each
 * where such a file differs, and the one on its unsigned commits. Where a
 * kind was not read, its decision says so and why, and that of the files
 * another program runs names those the stage was allowed to write, since saying nothing would read as nothing left. One
 * decision says it of both kinds where no kept read reads. A
 * `.env` file nothing was kept of, as where the read before the stage failed,
 * is said nothing of, as it is after a stage that ended. `differs` opens the
 * sentence of what differs.
 */
export function cutDecisions(kept: KeptReads, said: CutSaid, reads: CutReads, differs: DiffersSays = cutDiffers(said.stage)): LocalDecision[] {
  if (!mayOwe(kept, said)) return [];
  const local = (decided: string, grounds: string, heavy: string): LocalDecision => ({ kind: "local", decided, grounds, heavy, by: OWLERY_DECIDES });
  const notRead = (which: string, why: string, allowed: readonly string[] = []): string =>
    `Owlery did not read what became of ${which} since before ${cutNamed(said.stage)}: ${why.replace(/\.+$/u, "")}${allowed.length === 0 ? "" : `; that stage was allowed to write ${listedWords(allowed.map(pathSaid))}`}.`;
  const runs = "the files that another program runs";
  if (kept.is !== "read") return [local(notRead(`${runs} and of the \`.env\` files`, kept.is === "none" ? "it kept no read of them from before the stage" : "the read of them it kept from before the stage does not read", said.allowed), CUT_UNREAD_GROUNDS, RUN_HEAVY)];
  const { files, env } = reads;
  const owed: LocalDecision[] = [];
  if (files === null) owed.push(local(notRead(runs, "its read of them before the stage failed", said.allowed), CUT_UNREAD_GROUNDS, RUN_HEAVY));
  else if ("unread" in files) owed.push(local(notRead(runs, `its read of them after the daemon's end failed: ${files.why}`, said.allowed), CUT_UNREAD_GROUNDS, RUN_HEAVY));
  else if (files.edits.length > 0) owed.push(local(editsSaid(differs, files.edits), CUT_RUN_GROUNDS, RUN_HEAVY));
  if (env !== null && "unread" in env) owed.push(local(notRead("the `.env` files", `its read of them after the daemon's end failed: ${env.unread}`), CUT_UNREAD_GROUNDS, ENV_HEAVY));
  else if (env !== null && env.edits.length > 0) owed.push(local(envDecided(differs, env.edits), CUT_ENV_GROUNDS, ENV_HEAVY));
  if (reads.unsigned) owed.push(reads.unsigned);
  return owed;
}

/** The decisions of `owed` that the text of a record of decisions does not hold in the same words, nor in those at their place in `ended`: a daemon that ended between the write and the removal of the kept read left them there, in the words of a stage that ended where the stage's own end wrote them. A decision whose id `stood` names was written before what is owed came to be, as by an earlier run of the stage, and does not count, but for the one on unsigned commits, which comes once for the work item. */
export function untold(text: string, owed: readonly LocalDecision[], ended: readonly LocalDecision[] = [], stood: readonly number[] = []): LocalDecision[] {
  const { decisions } = readDecisionRecord(text);
  const holds = (each: LocalDecision | undefined): boolean => each !== undefined && decisions.some(({ id, kind, by, decided }) => (each.decided === UNSIGNED_DECIDED || !stood.includes(id)) && kind === each.kind && by === each.by && decided === oneLine(each.decided));
  return owed.filter((each, at) => !holds(each) && !holds(ended[at]));
}

/** The decision that says the kept commit of a stage does not read, by the stage's name. */
export function lostDecision(stage: string): LocalDecision {
  return { kind: "local", decided: `Owlery cannot read the commit it kept of ${stage.replace(/^[A-Z]/u, (letter) => letter.toLowerCase())}, so what that stage decided, asked or left to you may stand nowhere in this work item.`, grounds: LOST_GROUNDS, heavy: LOST_HEAVY, by: OWLERY_DECIDES };
}

/** The blocks of a kept commit that the text of a record of decisions does not hold (`decision-record-text.ts#addedBlockIn`). The block of a batch with no question says nothing to the person and is not among them. */
export function unrecorded(text: string, blocks: readonly AddedBlock[]): AddedBlock[] {
  return blocks.filter((block) => block.is !== "batch" && addedBlockIn(text, block) === null);
}

/** Whether the text of a record of decisions lacks something a kept commit holds of it: a block (`unrecorded`), or what a fix pass said of a reversal it got (`chain/reversal-answers.ts#withKeptRecord`). */
function lacks(text: string, commit: Pick<KeptCommit, "blocks" | "reversals">): boolean {
  return unrecorded(text, commit.blocks).length > 0 || (commit.reversals.length > 0 && withKeptRecord(text, commit).text !== text);
}

/** What a merge that waits says it waits for, and where what was recorded is read: of what differs after a cut stage, and of what the kept commit of a stage holds. */
const CUT_WORDS = { left: "what a stage that the daemon's end cut left", as: " as a heavy decision of the work item", read: "Read it among the work item's decisions." } as const;
const KEPT_WORDS = { left: "what a stage whose commit still waits decided, asked or left to you", as: "", read: "Read it among the work item's decisions, questions and steps." } as const;
const LOST_WORDS = { left: "that it cannot read the commit it kept of a stage", as: ", as a heavy decision of the work item", read: "Read it among the work item's decisions." } as const;

/** An act of Owlery's outside the chain that takes the branch's head, or what its records say, to GitHub, and so waits for what a stage left (`CutStageFilesSubject.beforeTaking`), in the words the wait is told in: what Owlery does not do, that act as a sentence's subject, what the person does once Owlery recorded what was left, where the act does not come again by itself, and whether it waits for the worktree's turn rather than ask for a free one. */
export interface TakingAct {
  does: string;
  waits: string;
  next: string;
  queues: boolean;
}
export const MERGES: TakingAct = { does: "merge the pull request", waits: "The merge", next: "", queues: false };
export const OPENS: TakingAct = { does: "open the pull request", waits: "The pull request", next: " Then press again, where the work item still offers it.", queues: true };
export const REWRITES: TakingAct = { does: "rewrite the pull request's body", waits: "The rewrite of the pull request's body", next: "", queues: false };
export const SENDS_MARKS: TakingAct = { does: "push the steps marked taken to the pull request", waits: "The push of the steps marked taken", next: "", queues: false };

/** Why the act is not made while the work item's chain runs. */
export const chainRunsSays = (workItemId: number, { does }: TakingAct = MERGES): string => `The daemon's chain runs in work item ${String(workItemId)}, so Owlery does not ${does.replace("the pull request", "its pull request")} until the chain rests.`;

/** What the act came to: nothing was owed, or nothing differs, and the caller goes on; it wrote the decisions and committed them, or git refused the commit, with why; or it could not tell them now, with why, and keeps the read. */
export type Told = { is: "nothing" } | { is: "told"; refused: string | null } | { is: "cannot"; why: string };

/** The state of the daemon the act reads and writes, and the acts of other subjects it calls, each by name. */
export interface CutStageFilesUses {
  store: Pick<RepositoryStore, "workItem" | "setWorkItem">;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  workItems: Pick<WorkItemsSubject, "whyNoRun" | "works" | "paneStageOf">;
  word: Pick<WordSubject, "inWorktree" | "inFreeWorktree">;
  record: Pick<RecordSubject, "readRecord" | "flushTimes">;
  /** What the cut stage's session did to the records, and its put-back. */
  sessions: Pick<CutSessionRecords, "holds" | "owes" | "runs" | "left" | "putsBack" | "told">;
  /** The bounds of every commit the daemon makes (`daemon.ts#Daemon.commitBounds`). */
  commitBounds: () => CommitBounds;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
}

export class CutStageFilesSubject {
  /** The ids of the decisions a work item's record held when the act first met something to tell of it that names none itself, as a kept read of an earlier build, until that is let go of: with none known, it is told once too often rather than never. */
  private readonly met = new Map<number, readonly number[]>();

  constructor(
    private readonly options: { runDir?: string },
    private readonly uses: CutStageFilesUses,
  ) {}

  /**
   * Tells what a cut stage left, in the chain's run, once the work item's
   * directory stands and before the run reads the step it owes, and gives
   * whether it wrote or committed anything, after which the run reads its
   * turn again. A commit git refuses is logged: the decisions stand
   * written in the worktree's record, for the next commit of it. It throws a
   * `ChainStop` where the decisions could not be written, and where the commit
   * would have given the head back a record the stage's session changed, since
   * the next stage would read that change: each later start makes it again.
   */
  async beforeStage({ item: asked }: Held): Promise<boolean> {
    const item = this.itemNow(asked);
    if (!this.mayOwe(item)) return false;
    const told = await this.uses.word.inWorktree(item.worktree, () => this.tells(item.id, noGitSays), true);
    if (told.is === "cannot") throw new ChainStop(`Owlery did not record what a stage that the daemon's end cut left: ${told.why}`);
    if (told.is === "told" && told.refused !== null) console.error(`what a cut stage of work item ${String(item.id)} left was written into its record and not committed: ${told.refused}`);
    return told.is === "told";
  }

  /** `beforeStage` of what the cut stage's session did to the records, before the chain's run commits or reads anything of the work item: a commit of its own would take the session's text along. */
  async beforeCommits(held: Held): Promise<boolean> {
    return this.uses.sessions.holds(this.itemNow(held.item)) && this.beforeStage(held);
  }

  /** `beforeTaking` before Owlery asks a merge of the work item's pull request. */
  beforeMerge(held: Held): Promise<string | null> {
    return this.beforeTaking(held, MERGES);
  }

  /** Whether `beforeTaking` may hold an act back, read before any turn is asked for. A commit the daemon keeps says so until the chain's next start, also once the head was given back what that commit owed. */
  holdsTaking(item: Held["item"]): boolean {
    return this.leftToStart(item) || this.mayOwe(item) || holdsHead(this.options.runDir, item.id);
  }

  /**
   * Tells what a cut stage left before Owlery takes the work item's head, or
   * what its records say, to GitHub outside the chain: before a merge, before a
   * person's press opens the pull request, and before the watch rewrites its
   * body (`TakingAct`). It does so in the worktree's turn, where that turn is
   * free or, for the press, once it is, and gives
   * why the act is not made now, as a sentence, or null where nothing had
   * to be told and the act goes on. It reads the work item again, since the
   * caller read it before it waited for its turn of the base. It touches
   * nothing while the chain's next start still has the records of its last stage
   * to look at (`leftToStart`) or waits for the person over a commit that put a
   * folder of their machine into a record
   * (`session-commits-kept.ts#whyCommitsHold`), and while the work item's chain
   * runs, whose kept read is that of the
   * stage at work, and says so, since that chain may leave a commit waiting and
   * rest before the merge is asked. It
   * writes nothing where a session, a pane's stage or the state of the
   * worktree holds a commit. A stage's commit the daemon keeps holds no merge
   * back once its decisions, questions and steps stand in the record: a run
   * of the chain alone finishes it, and a work item whose inspection is
   * cleared may be offered none. Nor does it once the head is given back each
   * record the stage's session changed in a commit of its own, which the
   * same commit does: a merge would take that change, and judges the head by it. The caller may hold the turn
   * of the pull request's base, so a merge never waits for the worktree's
   * (`merge-ask.ts`).
   */
  async beforeTaking({ item: asked }: Held, act: TakingAct): Promise<string | null> {
    const item = this.itemNow(asked);
    if (this.uses.chains.has(item.id)) return chainRunsSays(item.id, act);
    if (this.leftToStart(item)) return `Owlery does not ${act.does}: ${RECORDS_LEFT_WAITS}.`;
    // A stage's session that still runs is read at the chain's next start, and holds the act below.
    const folders = this.uses.sessions.runs(item) ? null : await whyCommitsHold(this.options.runDir, { ...item, branch: chainBranch(item) }, false);
    if (folders !== null) return `Owlery does not ${act.does}. ${folders}`;
    if (!this.mayOwe(item)) return null;
    const words = this.commitOf(item) !== null ? KEPT_WORDS : this.lostOwed(item) ? LOST_WORDS : CUT_WORDS;
    const tell = async (): Promise<Told | { is: "runs" }> => {
      if (this.uses.chains.has(item.id)) return { is: "runs" };
      const why = this.heldBy(item);
      return why === null ? this.tells(item.id, (planted) => noMergeSays(planted, act.waits)) : { is: "cannot", why };
    };
    const { word } = this.uses;
    const told = (await (act.queues ? word.inWorktree(item.worktree, tell, true) : word.inFreeWorktree(item.worktree, tell, true))) ?? { is: "cannot", why: "something is under way in the worktree, such as a commit" };
    if (told.is === "nothing") return null;
    if (told.is === "runs") return chainRunsSays(item.id, act);
    if (told.is === "cannot") return `Owlery does not ${act.does}, since it first records ${words.left}, and could not now: ${told.why.replace(/\.+$/u, "")}.`;
    return `Owlery ${told.refused === null ? "recorded" : "wrote"} ${words.left}${words.as}, ${told.refused === null ? "in a commit on its branch" : `and git did not commit it: ${told.refused.replace(/\.+$/u, "")}`}, so it did not ${act.does}. ${words.read}${act.next}`;
  }

  /**
   * Tells what a stage left once the work merged, whoever merged it, where no
   * run of the chain comes to tell it, and `also` in the same commit: a
   * change of the record's text that gives each question nothing ruled on its
   * step (`unruled-questions.ts`). It takes the worktree's turn where that turn is free, as
   * `beforeMerge` does, and gives null, with nothing written, where it is not
   * and while the chain, a session or a pane's stage holds the worktree. No
   * start of the chain comes to make a kept commit there, so the kept commit
   * goes once a commit of the branch holds its blocks, what its pass said of
   * each reversal and the step over the
   * question of the inspection it holds, and its file with it.
   */
  async afterMerge({ item }: Held, also: (text: string) => string): Promise<Told | null> {
    return this.uses.word.inFreeWorktree(item.worktree, async () => (this.uses.chains.has(item.id) || this.heldBy(item) !== null ? null : this.tells(item.id, noGitSays, also)), true);
  }

  /** Whether something may have to be told of the work item, as `beforeMerge` asks before any turn, but for what the head is given back alone. */
  owes(item: Held["item"]): boolean {
    return this.mayOweWords(item);
  }

  /**
   * Whether the daemon keeps a commit of the chain's newest stage, one that
   * does not read among them. Where `text` gives the record as it was read,
   * each block that stands ended there is marked so in what is kept, before
   * the worktree, the branch or the directory can go: a step taken, a question
   * answered or ruled on, and a decision that no longer stands `decided`. So
   * is the inspection what is kept holds, once the question of its newest
   * verdict ended there or `inspection`, the inspection that was read with the
   * record, holds a later verdict. A
   * mark that cannot be written is logged and made at the next read.
   */
  keptOf(item: Held["item"], text?: string, inspection: string | null = null): boolean {
    const commit = this.commitOf(item);
    if (commit === null || text === undefined || this.uses.isClosed()) return commit !== null || this.lostOf(item) !== null;
    const asked = askedIn(commit);
    const answered = asked !== null && (inspectorQuestionIn(text, asked) === "ended" || (inspection !== null && askedBefore(inspection, asked)));
    const record = readDecisionRecord(text);
    const waits = {
      step: record.steps.filter(({ state }) => state === "left"),
      decision: record.decisions.filter(({ state }) => state.is === "decided"),
      question: record.questions.filter(({ state }) => state.is === "open"),
      ask: unruledQuestions(record),
    };
    const ended = (block: AddedBlock): boolean => block.is !== "batch" && addedBlockIn(text, block) !== null && !waits[block.is].some(({ id }) => id === block.id);
    const read = readKept(this.options.runDir, item.id);
    if (read.is !== "kept" || !(answered || commit.blocks.some(ended))) return true;
    try {
      writeKept(this.options.runDir, item.id, { ...read.kept, texts: answered ? read.kept.texts.map((each) => (each === inspectionIn(read.kept) ? { ...each, ended: true } : each)) : read.kept.texts, blocks: read.kept.blocks.map((block) => (ended(block) ? { ...block, ended: true } : block)) });
    } catch (error) {
      console.error(`what ended of the kept commit of work item ${String(item.id)} was not marked in it: ${firstWords(error)}`);
    }
    return true;
  }

  /** The question of an `undecided` verdict that the inspection of the kept commit holds and that nothing ended (`keptOf`), or null. It stands in that text and in no block. */
  askedOf(item: Held["item"]): InspectorQuestion | null {
    const commit = this.commitOf(item);
    return commit === null ? null : askedIn(commit);
  }

  /** The record's text with what the kept commit holds of it and it lacks (`lacks`), the blocks under the ids the act would give them. Where `keeps`, the kept commit takes those ids, as before the act's own write. */
  withKept(item: Held["item"], text: string, keeps = false): string {
    const commit = this.commitOf(item);
    if (commit === null || !lacks(text, commit)) return text;
    return keeps ? this.withBlocks(item.id, commit, text, () => undefined) : withKeptRecord(text, commit).text;
  }

  /** The record's text with the decision that the kept commit does not read, where that is so and the text does not say it. */
  withLost(item: Held["item"], text: string): string {
    const lost = this.lostOf(item);
    return lost === null ? text : untold(text, [lost.decision], [], lost.stood ?? []).reduce(withDecision, text);
  }

  /** What holds a commit off the work item's worktree beside its chain, as the second half of a sentence, or null: why nothing runs there, a session or an agent that works, or a pane's stage. */
  private heldBy(item: Held["item"]): string | null {
    const { workItems, sessions } = this.uses;
    return sessions.runs(item) ? "the stage's session was not ended yet" : workItems.whyNoRun(item.id) ?? (workItems.works(item.id) ? "a session of the work item, or an agent it started, works" : workItems.paneStageOf(item) !== null ? "a pane of the work item runs a stage" : null);
  }

  /** Whether the chain's next start alone looks at the records its last stage left (`session-left.ts#recordsLeft`): those of a cut stage's session are put back here. */
  private leftToStart(item: Held["item"]): boolean {
    return recordsLeft(item) && !this.uses.sessions.holds(item);
  }

  /** The work item as the store holds it now, or as the caller read it where the store holds it no more. */
  private itemNow(asked: Held["item"]): Held["item"] {
    return this.uses.store.workItem(asked.id)?.item ?? asked;
  }

  /** The decision a kept commit that does not read owes, of the chain's newest stage where that may be the one it records (`cut-commit.ts#finishCut`), with the ids noted in the file, or null. */
  private lostOf(item: Held["item"]): { decision: LocalDecision; stood: readonly number[] | undefined } | null {
    const read = readKept(this.options.runDir, item.id);
    const newest = item.chain?.stages.at(-1);
    if (read.is !== "unread" || newest === undefined || newest.state === "finished" || !KEPT_KINDS.includes(newest.kind)) return null;
    return { decision: lostDecision(stageName(newest.kind, newest.round)), stood: read.stood };
  }

  /** Whether a kept commit does not read and the worktree's record does not say so yet. */
  private lostOwed(item: Held["item"]): boolean {
    const lost = this.lostOf(item);
    if (lost === null) return false;
    const directory = workItemDirectory(item.worktree, chainBranch(item));
    const { decision, stood } = lost;
    return stood === undefined || !holds(() => untold((directory === null ? null : repositoryFileText(join(directory, RECORD_FILE))) ?? "", [decision], [], stood).length === 0);
  }

  /** The kept commit of the chain's newest stage, with the blocks nothing ended (`keptOf`), or null where the daemon keeps none that reads. */
  private commitOf(item: Held["item"]): KeptCommit | null {
    const read = readKept(this.options.runDir, item.id);
    return read.is === "kept" && isStage(item.chain?.stages.at(-1), read.kept) ? { ...read.kept, blocks: read.kept.blocks.filter(({ ended }) => ended !== true) } : null;
  }

  /** Whether something may have to be told of the work item (`mayOwe`, `unrecorded`), read before any turn is asked for. */
  private mayOwe(item: Held["item"]): boolean {
    // Whether the head still holds a record as the stage's session committed it is git's to say, in the turn.
    return this.commitOf(item)?.back !== undefined || this.mayOweWords(item);
  }

  /** Whether a decision, a question or a step, or what a pass said of a reversal, may have to be told of the work item. */
  private mayOweWords(item: Held["item"]): boolean {
    const commit = this.commitOf(item);
    const directory = commit === null ? null : workItemDirectory(item.worktree, chainBranch(item));
    // A record that cannot be read holds none of them, and the act then says why.
    if (commit !== null && !holds(() => !lacks((directory === null ? null : repositoryFileText(join(directory, RECORD_FILE))) ?? "", commit))) return true;
    return this.uses.sessions.owes(item) || this.lostOwed(item) || mayOwe(keptRunFiles(this.options.runDir, item), cutSaid(item.chain));
  }

  /** The act itself, in the worktree's turn: it reads what is kept again, runs no git that could enter one and writes nothing while a repository a stage planted stands in the worktree (`planted-gitlinks-kept.ts#plantedNow`), of which `plantedSays` gives the why, reads the worktree against it, or takes the blocks of the kept commit where one of the chain's newest stage stands, writes what that owes and commits it, and lets go of the kept read and of the files the cut stage names, unless the decisions stand in no record. A daemon that closed meanwhile lets go of nothing. `also`, where it is given, changes the record's text with what is owed beside that, in the same commit. What the cut stage's session did to the records is put back before the directory is read, since it may have taken the branch's name out of the routing. */
  private async tells(workItemId: number, plantedSays: (planted: Planted) => string, also?: (text: string) => string): Promise<Told> {
    const closed: Told = { is: "cannot", why: "the daemon closed" };
    if (this.uses.isClosed()) return closed;
    const held = this.uses.store.workItem(workItemId);
    if (held === undefined) return { is: "cannot", why: "the daemon no longer keeps the work item" };
    const { item } = held;
    const { worktree } = item;
    const kept = keptRunFiles(this.options.runDir, item);
    const said = cutSaid(item.chain);
    if (also === undefined && !this.mayOwe(item)) return { is: "nothing" };
    const planted = await plantedNow(worktree);
    if (planted !== null) return { is: "cannot", why: plantedSays(planted) };
    const branch = chainBranch(item);
    const why = await whyNoCommit(worktree, branch);
    if (why !== null) return { is: "cannot", why };
    const { sessions } = this.uses;
    const session = await sessions.left(item);
    if (session.is === "cannot") return session;
    const directory = workItemDirectory(worktree, branch);
    if (directory === null) return { is: "cannot", why: "the worktree holds no directory of the work item's records" };

    // A kept commit names what its stage left in its own blocks, so nothing is read against the kept read beside it.
    const commit = this.commitOf(item);
    const reads: CutReads = commit === null && kept.is === "read" ? { files: kept.files === null ? null : await runFilesAfter(worktree, kept.files), env: kept.env === null ? null : await this.envSince(worktree, kept.env, item.baseBranch), unsigned: await unsignedDecision(worktree, kept.files?.head ?? kept.env?.head ?? null, null, OWLERY_DECIDES, kept.ended ?? undefined) } : { files: null, env: null };
    const owed = commit === null ? cutDecisions(kept, said, reads) : [];
    // The same in the words of the stage's own end, which stand where that end wrote them and the daemon ended before their commit.
    const ended = commit !== null || said.stage === null ? [] : cutDecisions(kept, said, reads, stageDiffers(said.stage));
    const record = join(directory, RECORD_FILE);
    // A decision the record held before the session tells of an earlier run of the stage. Where nothing says which those are, each that stands now is taken as one.
    const metNow = (): readonly number[] => {
      const met = this.met.get(workItemId) ?? readDecisionRecord(repositoryFileText(record) ?? "").decisions.map(({ id }) => id);
      this.met.set(workItemId, met);
      return met;
    };
    const lost = this.lostOf(item);
    let stoodCut: readonly number[] = [];
    let stoodLost: readonly number[] = [];
    let stoodSession: readonly number[] = [];
    try {
      stoodCut = kept.is === "read" && kept.stood !== undefined ? kept.stood : owed.length === 0 ? [] : metNow();
      if (lost !== null) stoodLost = lost.stood ?? metNow();
      if (session.left?.decision != null) stoodSession = session.left.stood ?? (kept.is === "read" ? kept.stood : undefined) ?? metNow();
    } catch (error) {
      return { is: "cannot", why: firstWords(error) };
    }
    if (lost !== null && this.options.runDir !== undefined) {
      try {
        notesStood(this.options.runDir, workItemId, stoodLost);
      } catch (error) {
        console.error(`the kept commit of work item ${String(workItemId)} does not read and could not be marked as told, so the next daemon tells it again: ${firstWords(error)}`);
      }
    }
    const [of, inEnd] = [session.left?.decision ?? null, session.left?.ended ?? null];
    const owes = (text: string): LocalDecision[] => [...(of === null ? [] : untold(text, [of], inEnd === null ? [] : [inEnd], stoodSession)), ...untold(text, owed, ended, stoodCut), ...(lost === null ? [] : untold(text, [lost.decision], [], stoodLost))];
    // The kept commit's blocks, with the ids the record gives them.
    let blocks = commit?.blocks ?? [];
    const reversals = commit?.reversals ?? [];
    const written = (): boolean => {
      const text = repositoryFileText(record) ?? "";
      return owes(text).length === 0 && !lacks(text, { blocks, reversals }) && (also?.(text) ?? text) === text;
    };
    // Blocks the worktree's record holds were told where the stage ended, since the kept read goes with their write, and their commit stays the kept one's. Where the kept read still stands the daemon ended meanwhile, so they are committed here.
    let told: Told = { is: "nothing" };
    // What the stage's session changed of a record in a commit of its own stands at the head until a commit of Owlery's gives it back, and a merge would take it.
    const gives = commit?.back ?? session.left?.gives ?? [];
    let back: GivenBack[];
    try {
      // No start of the chain comes after the merge to give the worktree its text back.
      if (also !== undefined) await givesWorktree(worktree, gives);
      back = await stillOwed(worktree, gives);
    } catch (error) {
      return { is: "cannot", why: firstWords(error) };
    }
    // The commit made here takes the record of decisions as the worktree holds it, which the chain's next start puts right first where that is the session's text (`cut-commit.ts#finishCut`).
    const over = also === undefined ? await overCommitted(this.options.runDir, item) : null;
    if (over !== null) return { is: "cannot", why: over };
    if (back.length > 0 || owed.length > 0 || (commit !== null && kept.is !== "none") || !holds(written)) {
      try {
        // A record that holds them already, as after a daemon that ended before it let go of the kept read, is written no second time, and the commit then holds what no commit does.
        const [stood, before] = [written(), await worktreeHead(worktree)];
        // The decisions come last, so a block of the kept commit and a step of `also` bear the ids they were shown under (`unruled-questions.ts`).
        const left = (text: string): string => {
          const stands = this.withBlocks(workItemId, commit, text, (named) => (blocks = named));
          return owes(text).reduce(withDecision, also?.(stands) ?? stands);
        };
        await commitRecords({ worktree, branch, directory, bounds: this.uses.commitBounds(), left, back: () => back }, [record], also !== undefined && (commit === null || commit.blocks.length + reversals.length === 0) && lost === null && of === null && owed.length === 0 && back.length === 0 ? UNRULED_SUBJECT : FAILED_STAGE_SUBJECT);
        if (!stood || (await worktreeHead(worktree)) !== before) told = { is: "told", refused: null };
      } catch (error) {
        if (this.uses.isClosed()) return closed;
        // What the head is given back of a cut stage's session is kept in no commit, so the act comes again until one holds it.
        if (!holds(written) || (commit === null && back.length > 0)) return { is: "cannot", why: firstWords(error) };
        told = { is: "told", refused: firstWords(error) };
      }
    }
    if (also !== undefined && (commit !== null || lost !== null)) {
      const committed = (await fileAt(worktree, "HEAD", placePath({ folder: worktree, directory: record }))) ?? "";
      const asked = commit === null ? null : askedIn(commit);
      if (!this.uses.isClosed() && holds(() => !lacks(committed, { blocks, reversals }) && (asked === null || inspectorQuestionIn(committed, asked) !== null) && (lost === null || untold(committed, [lost.decision], [], stoodLost).length === 0))) dropKeptCommit(this.options.runDir, workItemId);
    }
    if (this.uses.isClosed()) return closed;
    if (sessions.owes(item)) sessions.told(item);
    this.letGo(this.uses.store.workItem(workItemId) ?? held);
    return told;
  }

  /** The record's text with the blocks of a kept commit and what its pass said of each reversal, so a step over one stands beside a decision that says so. The kept commit keeps the id each block then bears before the record is written, so the commit made later finds it standing. */
  private withBlocks(workItemId: number, commit: KeptCommit | null, text: string, named: (blocks: KeptCommit["blocks"]) => void): string {
    if (commit === null) return text;
    const added = withKeptRecord(text, commit);
    if (added.blocks.some(({ id }, at) => id !== commit.blocks[at]?.id)) {
      const read = readKept(this.options.runDir, workItemId);
      const ended = read.is === "kept" ? read.kept.blocks.filter((block) => block.ended === true) : [];
      writeKept(this.options.runDir, workItemId, { ...commit, blocks: [...ended, ...added.blocks] });
    }
    named(added.blocks);
    return added.text;
  }

  /** What the `.env` files of the worktree differ by from the read before the stage, or why git could not say. */
  private async envSince(worktree: string, before: EnvAround, baseBranch: string | null): Promise<CutReads["env"]> {
    try {
      return { edits: await stageEnvEdits(worktree, before, await envAround(worktree), baseBranch) };
    } catch (error) {
      return { unread: firstWords(error) };
    }
  }

  /** Removes the kept read, takes the files off the stages that name them, and reads the record again, so the line of the work item counts the decisions and no longer says that a stage wrote a file that runs. */
  private letGo(held: Held): void {
    dropRunFiles(this.options.runDir, held.item.id);
    const commit = readKept(this.options.runDir, held.item.id);
    if (keptRunFiles(this.options.runDir, held.item).is === "none" && (commit.is !== "unread" || commit.stood !== undefined)) this.met.delete(held.item.id);
    const chain = this.uses.store.workItem(held.item.id)?.item.chain;
    if (chain?.stages.some(({ runFiles }) => runFiles !== undefined)) this.uses.store.setWorkItem(held.item.id, { chain: { ...chain, stages: chain.stages.map(({ runFiles: _, ...stage }) => stage) } });
    this.uses.record.readRecord(held);
    this.uses.record.flushTimes();
    this.uses.broadcastInbox();
  }
}

/** The inspection among the texts of a kept commit, or undefined where it holds none. */
const inspectionIn = ({ directory, texts }: KeptCommit): KeptText | undefined => texts.find(({ path }) => path === `${directory}/${INSPECTION_FILE}`);

/** The question of an `undecided` verdict that the inspection of a kept commit holds and that nothing ended, or null. */
function askedIn(commit: KeptCommit): InspectorQuestion | null {
  const inspection = inspectionIn(commit);
  return inspection === undefined || inspection.after === null || inspection.ended === true ? null : inspectorQuestion(inspection.after);
}

/** Whether a read of the record says so, and not where the record cannot be read. */
function holds(read: () => boolean): boolean {
  try {
    return read();
  } catch {
    return false;
  }
}
