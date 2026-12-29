// What the session of a stage that the daemon's end cut did to the records no
// role writes at that stage (#2037), put back by the next daemon from the texts
// the one before it kept (`session-texts-kept.ts`). A daemon that ends takes no
// look after the session, so this one holds those texts from its start, its own
// writes meanwhile among them, and puts back what differs as after a stage that
// ended (`session-put-back.ts`): at the chain's next start, before anything reads
// the worktree, and before Owlery takes the head to GitHub. Until the change is
// told, the stage says that the records are left to look at
// (`ChainStage.recordsLeft`), so no commit of a word or of a route takes the
// session's text with it (`session-left.ts`). A cut stage of which no text is
// kept, or whose texts do not read, gets nothing back, and a decision says that
// Owlery did not read its records. Where the daemon before closed, it kept which
// records the session had changed (`session-record.ts#HeldRecords.closes`), and a
// later change of any other stays, since no session of the stage made it. A record that a commit changed after the head
// the daemon before found once the session had ended is held as that commit has
// it, since no session of the stage made it. Where git holds the commits of that
// time no more, the worktree is put back and the decision says that what the stage
// committed was not read. The telling is
// `cut-stage-files.ts`'s, which makes the commit. A stage whose commit the daemon
// keeps (`stage-commit-kept.ts`) was looked at before that commit was made, and
// is none of this module's.
import { join, posix } from "node:path";
import { cutStage } from "./chain-restart";
import { cutDiffers, cutNamed, stageName } from "./chain/says";
import { withStageReplaced } from "./chain/store";
import { branchHead } from "./branch-since-base";
import { commitsNamed } from "./commit-reads";
import { chainBranch } from "./daemon-chain-branch";
import { OWLERY_DECIDES } from "./daemon-chain-stage";
import { RECORD_FILE } from "./decision-record";
import { readDecisionRecord } from "./decision-record-text";
import { type GivenBack, blobOf, entryText, isFileEntry, stillOwed, textAsCommitted, treeChanges } from "./given-back";
import type { RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { givesWorktree } from "./session-left";
import { putBackSession } from "./session-put-back";
import { HeldRecords, type PutBack, RECORDS_HEAVY, endedSays, recordsDecision } from "./session-record";
import { type KeptSession, type SessionTexts, dropSessionTexts, keepSessionTexts, keptSessionTexts } from "./session-texts-kept";
import { firstWords } from "./stage-commit";
import { KEPT_KINDS, isStage, readKept } from "./stage-commit-kept";
import type { LocalDecision } from "./stage-outcome";
import { takenBackFolder } from "./taken-back-copies";
import type { Chain, ChainStage } from "../shared/protocol-chain";

/** The grounds of the decision on what a cut stage's session left in the records. */
export const CUT_RECORDS_GROUNDS = "Owlery read these records right before the stage's session started and once the next daemon ran, in the worktree and at the head of the branch as that daemon or the one before it found it after the session, and left out what its own code wrote between the reads. A daemon that closes also reads which records the stage had changed, and a later change of any other is not the stage's. Otherwise the reads do not tell the stage from a person who wrote by hand meanwhile, between the two daemons among it, or who committed by hand before that head was found, so a person who made the change makes it again.";

/** The grounds of the decision that says the records were not read. */
export const CUT_RECORDS_UNREAD_GROUNDS = "Owlery puts a record back from the text it held as the stage's session started, and has none here, so it put nothing back. With no such decision, the stage reads as one that changed no such record.";

/** The grounds of the decision that says what the stage committed was not read. */
export const CUT_COMMITS_UNREAD_GROUNDS = "Owlery reads what a stage committed between the commit its session started on and the one it left, and git drops such a commit once somebody rewrote the branch and its time ran out. With no such decision, the stage reads as one that committed no change of these records.";

/** What a cut stage's session owes the record and the head: the decision, null where nothing differed, the same in the words of a stage that ended, which stand where that end wrote them, what the next commit gives the head back, and the ids of the decisions the record held before the session, undefined where nothing says which those are. */
export interface CutSessionLeft {
  decision: LocalDecision | null;
  ended: LocalDecision | null;
  gives: GivenBack[];
  stood: readonly number[] | undefined;
}

/** What this module reads of a work item. */
interface Item {
  id: number;
  createdAt: number;
  worktree: string;
  branch: string | null;
  chain?: Chain | null;
  pullRequest?: { state: string } | null;
}

/** The records of a cut stage's session as this daemon holds them, with what the last look at them found that the head is given back. */
interface Holding {
  startedAt: number;
  texts: SessionTexts;
  records: HeldRecords;
  gives: GivenBack[];
}

export class CutSessionRecords {
  private readonly holding = new Map<number, Holding>();

  constructor(
    private readonly options: { runDir?: string },
    private readonly store: Pick<RepositoryStore, "workItem" | "workItems" | "setWorkItem">,
  ) {}

  /** Holds the kept texts of each cut stage from the daemon's start, before anything of this daemon writes a record, and has the stage say that its records are left to look at. */
  resume(): void {
    for (const { item } of this.store.workItems()) if (this.holds(item)) this.says(item.id, true);
  }

  /** Whether the texts of the cut stage's session are held, and what it left is not told yet. */
  holds(item: Item): boolean {
    return this.heldOf(item) !== null;
  }

  /** Whether a cut stage has something to be told: what its session left, or that Owlery did not read it. Once the work merged, a stage of an earlier build, which kept no text, is told nothing of. */
  owes(item: Item): boolean {
    const { is } = this.keptOf(item);
    return is === "held" || is === "unread" || (is === "none" && item.pullRequest?.state !== "merged");
  }

  /** Whether the process of the cut stage may still run: its id is taken off the stage once the daemon ended it (`daemon-chain-start.ts#ChainStartSubject.resumeCut`). */
  runs(item: Item): boolean {
    return cutStage(item.chain)?.pid !== undefined && this.holds(item);
  }

  /**
   * Puts back what the cut stage's session changed, in the worktree's turn,
   * which the caller holds, and gives why it could not, as a sentence, or null.
   * It does nothing where no texts are held, and nothing where the worktree
   * stands elsewhere than on the work item's branch, which the caller's next
   * read refuses with why. A second call puts back what the first could not,
   * and each record that the worktree holds as the session committed it again.
   */
  async putsBack(item: Item): Promise<string | null> {
    const held = this.heldOf(item);
    const back = held === null ? null : await this.back(item, held);
    return back === null || back.elsewhere || back.refused === null ? null : `Owlery could not put back what ${cutNamed(this.nameOf(item))} left in the work item's records: ${back.refused.replace(/\.+$/u, "")}. Put that right, and start the chain again.`;
  }

  /**
   * Those of the paths at which the worktree holds the text the head is given
   * back, as the last look found it. A start of the chain finds such a record
   * loose, and it is Owlery's own, which the run commits before its first
   * stage. A record that stood loose before the session is none of them,
   * whether or not the session committed it, since the head is given back what
   * it held.
   */
  async standsGiven({ id, worktree }: Item, paths: readonly string[]): Promise<string[]> {
    const owed = await stillOwed(worktree, (this.holding.get(id)?.gives ?? []).filter(({ path }) => paths.includes(path)));
    const stand = async ({ path, entry }: GivenBack): Promise<boolean> => {
      const text = textIn(join(worktree, path));
      return text !== null && (await blobOf(worktree, path, text)) === entry?.blob;
    };
    const own = await Promise.all(owed.map(stand));
    return owed.filter((_, at) => own[at]).map(({ path }) => path);
  }

  /** Puts back what is left to put back, as `putsBack`, and gives what is owed for the cut stage, null where nothing is, or why it could not be read. */
  async left(item: Item): Promise<{ is: "left"; left: CutSessionLeft | null } | { is: "cannot"; why: string }> {
    if (!this.owes(item)) return { is: "left", left: null };
    const stage = this.nameOf(item);
    const held = this.heldOf(item);
    if (held === null) {
      const why = this.keptOf(item).is === "unread" ? "the text it kept of them from before the stage does not read" : "it kept no text of them from before the stage";
      const decision: LocalDecision = { kind: "local", decided: `Owlery did not read what became of the work item's records since before ${cutNamed(stage)}: ${why}.`, grounds: CUT_RECORDS_UNREAD_GROUNDS, heavy: RECORDS_HEAVY, by: OWLERY_DECIDES };
      return { is: "left", left: { decision, ended: null, gives: [], stood: undefined } };
    }
    const back = await this.back(item, held);
    if (back.elsewhere) return { is: "cannot", why: "the worktree is not on the work item's branch" };
    if (back.refused !== null) return { is: "cannot", why: back.refused };
    const { directory } = held.texts.records;
    const says = (words: Parameters<typeof recordsDecision>[3]): LocalDecision | null => recordsDecision(back, directory, this.options.runDir, words, OWLERY_DECIDES);
    const differs = says({ differs: cutDiffers(stage), grounds: CUT_RECORDS_GROUNDS });
    const unread = `Owlery did not read what was committed in the work item's records since before ${cutNamed(stage)}: git no longer holds the commits of that time.`;
    const decision: LocalDecision | null = !back.unread ? differs : { kind: "local", decided: differs === null ? unread : `${unread} ${differs.decided}`, grounds: differs === null ? CUT_COMMITS_UNREAD_GROUNDS : `${CUT_COMMITS_UNREAD_GROUNDS} ${CUT_RECORDS_GROUNDS}`, heavy: RECORDS_HEAVY, by: OWLERY_DECIDES };
    return {
      is: "left",
      left: { decision, ended: stage === null ? null : says(endedSays(stage)), gives: back.commits.map(({ gives }) => gives), stood: stoodIn(held.records.began(posix.join(directory, RECORD_FILE))) },
    };
  }

  /** Lets go of the texts of a cut stage once what it left is told, or once nothing is: nothing has to be read of it again, and its records are left to nobody. */
  told(item: Item): void {
    const cut = cutStage(item.chain);
    if (cut !== undefined) keepSessionTexts(this.options.runDir, item, cut, null);
    this.letsGo(item.id);
    this.says(item.id, false);
  }

  /** Forgets a work item that left the daemon's lists. */
  drop(workItemId: number): void {
    this.letsGo(workItemId);
    dropSessionTexts(this.options.runDir, workItemId);
  }

  private letsGo(workItemId: number): void {
    this.holding.get(workItemId)?.records.release();
    this.holding.delete(workItemId);
  }

  private nameOf(item: Item): string | null {
    const cut = cutStage(item.chain);
    return cut === undefined ? null : stageName(cut.kind, cut.round);
  }

  /** What is kept of the session of the work item's cut stage: `nothing` where no stage is cut, where it ran no session, and where its commit is kept. */
  private keptOf(item: Item): KeptSession {
    const cut = cutStage(item.chain);
    if (cut === undefined || !KEPT_KINDS.includes(cut.kind)) return { is: "nothing" };
    const commit = readKept(this.options.runDir, item.id);
    return commit.is === "kept" && isStage(cut, commit.kept) ? { is: "nothing" } : keptSessionTexts(this.options.runDir, item, cut);
  }

  /** The records of the cut stage's session as this daemon holds them, from the kept texts where it holds none yet, or null where none are kept. */
  private heldOf(item: Item): Holding | null {
    const cut = cutStage(item.chain);
    const kept = this.keptOf(item);
    if (cut === undefined || kept.is !== "held") {
      this.letsGo(item.id);
      return null;
    }
    const now = this.holding.get(item.id);
    if (now?.startedAt === cut.startedAt) return now;
    this.letsGo(item.id);
    const { texts } = kept;
    const records = new HeldRecords(item.worktree, texts.records, (state) => void keepSessionTexts(this.options.runDir, item, cut, Object.assign(texts, state)), texts);
    const holding: Holding = { startedAt: cut.startedAt, texts, records, gives: [] };
    this.holding.set(item.id, holding);
    return holding;
  }

  /** Puts back what is left to put back, and says whether what the session committed was not read, since git holds the commits of that time no more. */
  private async back(item: Item, holding: Holding): Promise<PutBack & { unread: boolean }> {
    const { texts, records } = holding;
    const branch = chainBranch(item);
    const at = await branchHead(item.worktree, branch);
    let unread = false;
    try {
      unread = [...(await commitsNamed(item.worktree, [texts.from, texts.ended].filter((commit) => commit !== null))).values()].includes(null);
      if (!unread && at !== null && texts.ended === null) {
        // The daemon before ended first, so the head the session left is the one it is found on. It is kept, since a commit made from here on is none of the session's.
        texts.ended = at;
        records.keep();
      } else if (!unread && at !== null && at !== texts.ended && texts.looked === null) {
        texts.settled = await this.settles(item.worktree, texts, records, at);
        records.keep();
      }
    } catch (error) {
      return { edits: [], commits: [], copy: null, refused: `Owlery could not read what was committed after the stage: ${firstWords(error)}`, elsewhere: false, unread };
    }
    const back = await putBackSession({ worktree: item.worktree, branch, directory: texts.records.directory, records, from: texts.from, to: texts.ended, merges: texts.drafts === null ? null : { drafts: texts.drafts }, settled: texts.settled, copies: takenBackFolder(this.options.runDir, item.id) }, !unread && texts.from !== texts.ended);
    // A put-back that wrote nothing holds the records no more, and Owlery's own writes are still to be told from the session's until the next one.
    if (texts.looked === null) {
      this.letsGo(item.id);
      this.heldOf(item);
    } else if (!back.elsewhere && back.refused === null) {
      try {
        // The worktree can hold a record as the session committed it again since it was put back, as after a checkout of the file, and the next commit of Owlery's takes the record of decisions as the worktree holds it.
        holding.gives = back.commits.map(({ gives }) => gives);
        await givesWorktree(item.worktree, holding.gives);
      } catch (error) {
        back.refused = firstWords(error);
      }
    }
    return { ...back, unread };
  }

  /** Holds each record that a commit after the head the session left changed as the branch's head holds it, since no session of the stage made that commit, and gives their paths. A record whose text differs in line ends alone is held as the worktree has it. */
  private async settles(worktree: string, { ended, records: { directory } }: SessionTexts, records: HeldRecords, head: string): Promise<string[]> {
    const settled = ended === null ? [] : (await treeChanges(worktree, ended, head, directory)).filter(({ path, now }) => records.isRecord(path) && (now === null || isFileEntry(now)));
    for (const { path, now } of settled) {
      const text = now === null ? null : await entryText(worktree, now);
      const stands = text === null ? null : textIn(join(worktree, path));
      records.holdsCommitted(path, stands !== null && (await textAsCommitted(worktree, path, stands, text)) === text ? stands : text);
    }
    return settled.map(({ path }) => path);
  }

  /** Has the cut stage say that its records are left to look at, or say so no more. */
  private says(workItemId: number, left: boolean): void {
    const chain = this.store.workItem(workItemId)?.item.chain;
    const cut = cutStage(chain);
    if (!chain || cut === undefined || (cut.recordsLeft === true) === left) return;
    const { recordsLeft: _left, ...rest } = cut;
    const next: ChainStage = left ? { ...rest, recordsLeft: true } : rest;
    try {
      this.store.setWorkItem(workItemId, { chain: { ...chain, stages: withStageReplaced(chain.stages, cut, next) } });
    } catch (error) {
      console.error(`the chain of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

/** The text of a file, or null where none can be read there. */
function textIn(file: string): string | null {
  try {
    return repositoryFileText(file);
  } catch {
    return null;
  }
}

/** The ids of the decisions a text of the record holds, or undefined where the text is none or does not read. */
function stoodIn(text: string | null | undefined): number[] | undefined {
  try {
    return text === undefined ? undefined : readDecisionRecord(text ?? "").decisions.map(({ id }) => id);
  } catch {
    return undefined;
  }
}
