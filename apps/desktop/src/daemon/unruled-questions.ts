// The questions of a work item's stages that nothing will rule on by itself
// (issue #2013), told to the person as steps: each question with no ruling
// (`chain/stage-rulings.ts#unruledQuestions`) of a work item that merged, whose
// chain starts no more, and of one that is archived or whose worktree is gone,
// whose chain starts only once that ended. What a stage left in a commit the
// daemon still keeps (`stage-commit-kept.ts`) is told with it, since no run
// finishes that commit there. The question of an inspector's `undecided`
// verdict is told the same way (`chain/inspector-ruling.ts`). It stands in
// `inspection.md`, in the work item's directory or in the text of the kept
// commit, and in no block of the record of decisions.
//
// Where the work merged and its worktree stands, the record of decisions comes
// to hold both, by the act that also tells them before a merge Owlery asks for
// (`cut-stage-files.ts#CutStageFilesSubject.afterMerge`). Until it does, and
// where nothing can be written, as in an archive, what the daemon read of the
// record is given the same blocks under the ids the record would give them
// (`daemon-record.ts#RecordSubject`), so the window shows one step at one
// place and none is written twice. A person's word on such a block has the
// blocks written first (`UnruledQuestionsSubject.owed`).
//
// A settle asks the same question from the record the main checkout holds
// (`kept-row-ends.ts`), and not that of an inspector. A person's answer or
// carry there is written into the work item's own record too
// (`UnruledQuestionsSubject.ended`), so it ends the step here.
//
// The first half of the module decides which steps are owed and their words,
// and reads no file. The subject finds the work items, and has the act and the
// person's word write.
import { existsSync } from "node:fs";
import { asksUnruled, UNRULED_OPENS } from "../shared/finding-step";
import { type InspectorQuestion, inspectorQuestion, inspectorQuestionIn, inspectorStep } from "./chain/inspector-ruling";
import { stageRulingGrounds, unruledQuestions } from "./chain/stage-rulings";
import type { CutStageFilesSubject } from "./cut-stage-files";
import type { WordSubject } from "./daemon-word";
import { RECORD_FILE } from "./decision-record";
import { type DecisionRecord, type StageQuestion, readDecisionRecord, withStep, withStepTaken } from "./decision-record-text";
import { INSPECTION_FILE } from "./inspection-records";
import { rowStands, withRowEnded } from "./kept-row-ends";
import type { RecordFiles } from "./record-files";
import { directoryFromTop } from "./record-source";
import type { RecordTaken } from "./records-sent";
import type { Held, RepositoryStore } from "./repositories";
import { firstWords } from "./stage-commit";
import { type WordTries, triedAgain, tryDue } from "./word-tries";

/** What the words of a step say of the work item: whether it merged, and whether a step of it can be marked taken now, which one of an archived work item or of one with no worktree cannot. */
export interface StepSays {
  merged: boolean;
  marks: boolean;
}

/** The blocks of a record the steps are read from. */
type RecordBlocks = Pick<DecisionRecord, "stageQuestions" | "decisions" | "steps" | "questions">;

/** Whether a step is the one Owlery leaves over the stage's question of that id, left or taken. */
const isStepOf = (step: DecisionRecord["steps"][number], id: number): boolean => asksUnruled(step) && step.grounds.startsWith(stageRulingGrounds(id, ""));

/** The questions of the record that owe a step: those with no ruling and no step of Owlery's yet. */
export function questionsOwed(record: RecordBlocks): StageQuestion[] {
  return unruledQuestions(record).filter(({ id }) => !record.steps.some((step) => isStepOf(step, id)));
}

/** How a step is ended: at once, or once the work item can be written into again. */
const MARKS = " Then press \"Mark taken\".";
const MARKS_LATER = " The step can be marked taken once the work item is out of the archive with its folder in place.";
/** What decides a question of a work item that did not merge. */
const BEFORE_START = "The chain has it decided at its next start, once the work item is out of the archive with its folder in place.";

/** The step a question owes, as `withStep` takes it (H2): what it asks, its options and its default with what ends the step, and which stage asked it. */
export function unruledStep({ id, asks, grounds, by, at, options, default: fallback }: StageQuestion, { merged, marks }: StepSays): Parameters<typeof withStep>[1] {
  const offered = options.length === 0 ? "" : ` Its options: ${options.map(({ label, implies }) => `\`${label}\`${implies === "" ? "" : ` (${implies})`}`).join(", ")}.${fallback === null ? "" : ` Its default: \`${fallback}\`.`}`;
  const how = merged
    ? `No stage decides it any more, since the work has merged.${offered} Where your answer asks for a change, give it an issue or a work item of its own. Where you answered it already, as at a settle, that answer stands.${marks ? MARKS : MARKS_LATER}`
    : `${BEFORE_START}${offered}`;
  return { does: `${UNRULED_OPENS}${asks}`, how, grounds: stageRulingGrounds(id, `the ${by} asked it at \`${at.stage} ${String(at.number)}\`, and this record holds no ruling on it. ${grounds}`), by: "owlery" };
}

/** The step the question of an inspector's `undecided` verdict owes, in the form of `unruledStep`. No settle asks that question, so it names none. */
export function undecidedStep(asked: InspectorQuestion, { merged, marks }: StepSays): Parameters<typeof withStep>[1] {
  const { does, opens } = inspectorStep(asked);
  const how = merged
    ? `No inspection comes after it any more, since the work has merged. Where your answer asks for a change, give it an issue or a work item of its own. Where it was answered already, as in a pane, that answer stands.${marks ? MARKS : MARKS_LATER}`
    : BEFORE_START;
  return { does, how, grounds: `${opens}the inspector asked it in place of a verdict in \`${INSPECTION_FILE}\`, and this record holds no ruling on it.`, by: "owlery" };
}

/** The record's text with the step of each question that owes one at its end, `asked`, the question of the inspection's newest verdict, last, and as it stands where none does. */
export function withUnruledSteps(text: string, says: StepSays, asked: InspectorQuestion | null = null): string {
  const told = questionsOwed(readDecisionRecord(text)).reduce((next, question) => withStep(next, unruledStep(question, says)), text);
  return asked === null || inspectorQuestionIn(told, asked) !== null ? told : withStep(told, undecidedStep(asked, says));
}

/** The record's text with a stage's question ended as a person ended it at a settle: the ruling that settle wrote, where the question has none here, and Owlery's step over it taken. */
export function withQuestionEnded(text: string, end: AskEnd): string {
  const ruled = rowStands(text, end) ? withRowEnded(text, end) : text;
  const step = readDecisionRecord(ruled).steps.find((each) => each.state === "left" && isStepOf(each, end.id));
  return step === undefined ? ruled : withStepTaken(ruled, step.id);
}

/** What a person ended a stage's question with at a settle: an answer, or a carry to an issue. */
export type AskEnd = { is: "ask"; id: number } & ({ answer: string } | { issue: number });

/** The state of the daemon the subject reads, and the acts of other subjects it calls, each by name. */
export interface UnruledQuestionsUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "workItem" | "workItems">;
  /** What was last read of each work item's branch, by the work item's id: the head it was read at among it. */
  branches: ReadonlyMap<number, { head: string }>;
  cutFiles: Pick<CutStageFilesSubject, "owes" | "afterMerge" | "keptOf" | "askedOf" | "withKept" | "withLost">;
  /** The write of a person's word into a work item's record, and the record's text as its worktree holds it. */
  word: Pick<WordSubject, "personWrote" | "recordText">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends every client the lists. */
  broadcastInbox: () => void;
}

/** The text of the inspection among the files, or null where none stands and where it cannot be read. */
function inspectionOf(files: Pick<RecordFiles, "text">): string | null {
  try {
    return files.text(INSPECTION_FILE);
  } catch {
    return null;
  }
}

const isMerged = ({ item }: Held): boolean => item.pullRequest?.state === "merged";

/** Whether the work item merged and no chain of it runs, which may still have a question ruled on: its worktree's record is then what holds the steps. */
const tellable = (held: Held): boolean => isMerged(held) && held.item.chain?.state !== "running";

export class UnruledQuestionsSubject {
  // The text of each work item's record as last read, by its id, with the question of its inspection's newest verdict, while either holds a question that may owe a step or the daemon keeps a commit of the work item: what is shown once the folder and the branch are gone and nothing gives the record any more.
  private readonly texts = new Map<number, { record: string; asked: InspectorQuestion | null }>();
  // The work items whose record owes a block, as last read, by their ids.
  private readonly owing = new Set<number>();
  // The failed tries of the act, by the work item's id: each runs git, so it is made again after the wait of an owed commit and not at each pass.
  private readonly tries = new Map<number, WordTries>();
  // The head of the branch at which the act last looked whether a commit holds what the daemon keeps of a work item that owes nothing more, by the work item's id, so git is asked once at each head.
  private readonly looked = new Map<number, string | null>();
  // The work items whose act is under way, by their ids.
  private readonly running = new Set<number>();
  // What the log last said of a kept block the record cannot take, by the work item's id.
  private readonly said = new Map<number, string>();

  constructor(
    private readonly options: { wordRetryMs?: number },
    private readonly uses: UnruledQuestionsUses,
  ) {}

  /** What the record read, `record`, one of `files`, holds with what it owes the person, or null where it owes nothing: where the work item is not archived, its worktree stands and either it did not merge or its chain runs, since the chain has each question ruled on, and where the record cannot be read. `undecided` says that the newest verdict of the inspection among `files` reads so. */
  shown(held: Held, record: RecordTaken, files: Pick<RecordFiles, "text">, undecided: boolean): DecisionRecord | null {
    const { id } = held.item;
    const kept = this.uses.cutFiles.keptOf(held.item);
    if ("cannotRead" in record || (!kept && !undecided && questionsOwed(record).length === 0)) {
      this.texts.delete(id);
      this.owing.delete(id);
      return null;
    }
    const now = files.text(RECORD_FILE) ?? "";
    const inspection = inspectionOf(files);
    if (kept) this.uses.cutFiles.keptOf(held.item, now, inspection);
    // The kept inspection is newer than the one that stands, unless that one took a verdict since, which `keptOf` marks.
    this.texts.set(id, { record: now, asked: this.uses.cutFiles.askedOf(held.item) ?? (inspection === null ? null : inspectorQuestion(inspection)) });
    return this.shownWithoutFiles(held);
  }

  /** What `shown` gives, from the text the record was last read with, for a work item whose files nothing gives now. */
  shownWithoutFiles(held: Held): DecisionRecord | null {
    const { item } = held;
    const stands = existsSync(item.worktree);
    this.owing.delete(item.id);
    if (!tellable(held) && item.archivedAt === null && stands) return null;
    const text = this.texts.get(item.id)?.record ?? "";
    let owed: string;
    try {
      owed = this.uses.cutFiles.withLost(item, withUnruledSteps(this.uses.cutFiles.withKept(item, text), { merged: isMerged(held), marks: item.archivedAt === null && stands }, this.askedOf(item)));
      this.said.delete(item.id);
    } catch (error) {
      const said = firstWords(error);
      if (this.said.get(item.id) !== said) console.error(`what the kept commit of work item ${String(item.id)} holds is not shown: ${said}`);
      this.said.set(item.id, said);
      return null;
    }
    if (owed === text) return null;
    this.owing.add(item.id);
    return readDecisionRecord(owed);
  }

  /** The question of the inspection's newest verdict, as last read, or as the kept commit alone gives it where nothing of the work item was read since the daemon started. */
  private askedOf(item: Held["item"]): InspectorQuestion | null {
    const read = this.texts.get(item.id);
    return read === undefined ? this.uses.cutFiles.askedOf(item) : read.asked;
  }

  /** The record's text with what it owes a merged work item's person, which a word of theirs is then written into, under the ids `shown` gave the blocks, and as it stands for any other work item and while the chain runs. */
  owed(workItemId: number, text: string): string {
    const held = this.uses.store.workItem(workItemId);
    if (held === undefined || !tellable(held)) return text;
    return withUnruledSteps(this.uses.cutFiles.withKept(held.item, text, true), { merged: true, marks: true }, this.askedOf(held.item));
  }

  /**
   * Has the record of a merged work item that is not archived hold what it owes
   * the person, in a commit, and gives the promise of that act's end, which the
   * pass over the work items does not wait for. Where nothing is owed and the
   * daemon still keeps a commit of the work item, the act looks once at each
   * head whether the branch holds it, and lets it go then. It does nothing
   * where nothing is owed and nothing kept, where the worktree is gone, while the chain, a session, a pane's stage or another act
   * holds the worktree, which the next pass asks again, and before the wait
   * after a failed try is over (`word-tries.ts#tryDue`). A commit git or a hook
   * refuses leaves the blocks written, so they are owed no more, and the log
   * says why.
   */
  async tell({ item: { id } }: Held): Promise<void> {
    const held = this.uses.store.workItem(id);
    if (held === undefined || !tellable(held) || held.item.archivedAt !== null || this.running.has(id) || this.uses.isClosed()) return;
    const at = { text: "", head: this.uses.branches.get(id)?.head ?? null };
    if (!existsSync(held.item.worktree) || !tryDue(this.tries.get(id), { now: Date.now(), released: false, ...at })) return;
    this.running.add(id);
    let failed: string | null = null;
    let owes = true;
    try {
      owes = this.owing.has(id) || this.uses.cutFiles.owes(held.item);
      if (!owes && (!this.uses.cutFiles.keptOf(held.item) || this.looked.get(id) === at.head)) return void this.tries.delete(id);
      const told = await this.uses.cutFiles.afterMerge(held, (text) => withUnruledSteps(text, { merged: true, marks: true }, this.askedOf(held.item)));
      if (told?.is === "told" && told.refused !== null) console.error(`what the stages of work item ${String(id)} left was written into its record after its merge and not committed: ${told.refused}`);
      if (told?.is === "cannot") failed = told.why;
      else if (told !== null) this.looked.set(id, at.head);
    } catch (error) {
      failed = firstWords(error);
    } finally {
      this.running.delete(id);
    }
    if (failed === null || this.uses.isClosed()) return void this.tries.delete(id);
    const tried = this.tries.get(id);
    if (owes && failed !== tried?.said) console.error(`what the stages of work item ${String(id)} left was not written into its record after its merge: ${failed}`);
    // Each wait is the first one: what holds the worktree off its branch may end at any time, and a try asks git one thing.
    this.tries.set(id, triedAgain(undefined, { said: failed, now: Date.now(), retryMs: this.options.wordRetryMs, ...at }));
  }

  /** Writes a person's answer or carry of a stage's question, made at a settle of the repository's main checkout in that directory, into the record of each work item of the repository whose own directory it is, as the person's word (`withQuestionEnded`). A work item with no folder, and a record that holds neither the question nor a step over it, is passed over, and a word that is refused is logged: the answer stands in the main checkout. */
  async ended(repositoryId: number, directory: string, end: AskEnd): Promise<void> {
    for (const held of this.uses.store.workItems()) {
      const { repository, item } = held;
      if (repository.id !== repositoryId || item.worktree === repository.folder || directoryFromTop(item) !== directory) continue;
      try {
        const text = this.uses.word.recordText(held);
        if (text === null || withQuestionEnded(text, end) === text) continue;
        await this.uses.word.personWrote(item.id, (now) => withQuestionEnded(now, end));
      } catch (error) {
        console.error(`what the person said of question ${String(end.id)} at a settle was not written into the record of work item ${String(item.id)}: ${firstWords(error)}`);
      }
    }
    this.uses.broadcastInbox();
  }

  /** Lets go of what was read of a work item the daemon no longer keeps. */
  drop(workItemId: number): void {
    for (const kept of [this.texts, this.owing, this.looked, this.tries, this.said]) kept.delete(workItemId);
  }
}
