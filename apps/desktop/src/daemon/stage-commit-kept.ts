// The commit of a finished stage's record, as the daemon keeps it until that
// commit stands: one file for each work item in the daemon's run folder. A
// stage's commit waits for each program git runs at it, such as one that signs
// it, which can take minutes, and a daemon that ends meanwhile leaves what it
// wrote with no commit. So the daemon writes here, before its first write into
// the worktree, what the commit holds, the head it is made on and what follows
// it (`stage-commit.ts#commitRecords`), and the chain's next run finishes the
// commit from it (`cut-commit.ts#finishCut`). It keeps the commit of what a
// failed stage left for the person, asked or changed on the machine the same
// way (`daemon-chain-stage.ts#ChainStageSubject.recordFailed`). Once the work
// merged, no run of the chain finishes it, and it is kept until a commit of
// the branch holds its blocks, what its pass said of each reversal,
// and a step over the question an inspector asked in the text it holds
// (`cut-stage-files.ts#CutStageFilesSubject.afterMerge`). This module holds the
// file's form, its write, its read and its removal, and reads no worktree.
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import type { ChainStage, ChainStageKind } from "../shared/protocol-chain";
import type { Ask } from "./chain/answers";
import { stageQuestion } from "./chain/stage-questions";
import type { ReversalSaid } from "./chain/reversal-answers";
import { storedKind } from "./chain/store";
import { type AddedBlock, type AskingStage, addedStageQuestion } from "./decision-record-text";
import type { GivenBack, TreeEntry } from "./given-back";
import { isRecord } from "./json-values";
import { writeWholeFile } from "./whole-file";

/** The folder of the run folder that holds the kept commits, one file for each work item. */
export const STAGE_COMMITS_FOLDER = "stage-commits";

/** The number of the file's form. A build takes no commit from a file of a form it does not read, and runs that stage again. */
const FORM = 3;

/** The form an earlier build wrote, which is still read: `applied` holds each reversal the pass got with the commit that took it in, and nothing says that one was not carried out. */
const FORM_APPLIED = 2;

/** The form before that one, still read too: as `FORM_APPLIED`, with the questions the stage asked in `then.asks`, and in no block. */
const FORM_ASKS = 1;

/** The kinds of the stages that a session answers, whose commit the daemon keeps: a framer's, a crafter's, a proofer's and an inspector's their record's, and each of them, a judgment of the orchestrator's among them, that of what it left where it failed. The gate and the pull request stage run no session and keep none. */
export const KEPT_KINDS: readonly ChainStageKind[] = ["route", "frame", "build", "round", "fix-pass", "judgment", "ruling", "inspection"];

/** The stage a kept commit records, as the stored chain lists it. */
export type KeptStage = Pick<ChainStage, "kind" | "round" | "startedAt" | "refusals">;

/** A file whose whole text Owlery gives in the commit: its path from the worktree's top, with `/`, the text that stood and the one the commit holds, each null where no file stands. */
export interface KeptText {
  path: string;
  before: string | null;
  after: string | null;
  /** Set on an inspection whose question of an `undecided` verdict ended while the commit was kept, as `ended` of a block. */
  ended?: true;
}

/** What follows the commit: the sentence the stage fails or the chain stops with, or null. `asks` is null: the questions the stage asked are blocks of the commit. */
export interface KeptThen {
  asks: null;
  stops: string | null;
}

/** What one commit of a stage's record holds, what it is made on and what follows it. */
export interface KeptCommit {
  stage: KeptStage;
  /** The work item's directory, from the worktree's top, with `/`. */
  directory: string;
  /** The whole id of the commit it was to be made on. */
  head: string;
  texts: KeptText[];
  /** Every path the commit names, those of `texts`, the record of decisions and the files a session left in the worktree among them. */
  paths: string[];
  /** The plan, one of `texts`, whose Status cell of a build's phase names the head the commit is made on, or null. */
  cell: { path: string; phase: number } | null;
  /** The blocks the commit adds to the record of decisions. `ended` is set on one that the person or a ruling ended in the record while the commit was kept (`cut-stage-files.ts#CutStageFilesSubject.keptOf`): the chain's next run commits it as any other, and once the work merged it is told to the person no more, whatever becomes of that record. */
  blocks: (AddedBlock & { ended?: true })[];
  /** What the pass said became of each reversal it got. The step beside one it returned is one of `blocks`. */
  reversals: ReversalSaid[];
  subject: string;
  trailers: string[];
  /** Git's first words where the commit was refused once, or null. */
  refused: string | null;
  then: KeptThen;
  /** The records a commit of the stage's own session changed, with what the commit gives the head back of each, or nothing where it gives none. They stand apart from `paths`, since the worktree may hold another text of one that no commit of Owlery's takes. An earlier build leaves the field unread, and its commit gives none of them back. */
  back?: GivenBack[];
}

/** What a commit of a stage's record is kept with, before Owlery writes the first of its files into the worktree, what marks it refused and what lets it go. */
export interface CommitKeeper {
  /** Keeps the commit. It throws why it could not, with nothing kept. */
  keep: (commit: Omit<KeptCommit, "stage">) => void;
  /** Writes into what is kept that the commit was refused, with git's first words or why Owlery could not write a file of it, so the chain's next run makes it once more. A daemon that closed writes nothing: its close ends git's commit, which is no refusal. Where the run folder refuses the write, the log says so and the commit stays kept as one the daemon's end cut. */
  refused: (why: string) => void;
  /** Removes what is kept, once the commit stands. A daemon that closed removes nothing: it stores nothing of the stage, so the next daemon reads from the file what the commit came to and what follows it. */
  drop: () => void;
}

const fileOf = (runDir: string, workItemId: number): string => join(runDir, STAGE_COMMITS_FOLDER, `${String(workItemId)}.json`);

/** Writes the kept commit of a work item in place of any before it, whole and readable by the user alone. It throws what refused the write, and for a daemon given no run folder. */
export function writeKept(runDir: string | undefined, workItemId: number, kept: KeptCommit): void {
  if (runDir === undefined) throw new Error("the daemon was given no run folder");
  const file = fileOf(runDir, workItemId);
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  writeWholeFile(file, JSON.stringify({ form: FORM, ...kept }));
}

/** Removes the kept commit of a work item, where one stands. A removal that fails is logged. */
export function dropKeptCommit(runDir: string | undefined, workItemId: number): void {
  if (runDir === undefined) return;
  try {
    rmSync(fileOf(runDir, workItemId), { force: true });
  } catch (error) {
    console.error(`the kept commit of work item ${String(workItemId)} was not removed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** Writes a kept commit of a work item again as one that was refused with `why`. Where the run folder refuses the write, the log says so and the file stays as it stood. */
export function markRefused(runDir: string | undefined, workItemId: number, kept: KeptCommit, why: string): void {
  try {
    writeKept(runDir, workItemId, { ...kept, refused: why });
  } catch (error) {
    console.error(`the kept commit of work item ${String(workItemId)} was not marked refused, so its next refusal reads as the first: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** The keeper of one stage's commit of a work item. */
export function commitKeeper(runDir: string | undefined, workItemId: number, stage: KeptStage, closed: () => boolean): CommitKeeper {
  let kept: KeptCommit | null = null;
  return {
    keep: (commit) => {
      writeKept(runDir, workItemId, { stage, ...commit });
      kept = { stage, ...commit };
    },
    refused: (why) => {
      if (kept !== null && !closed()) markRefused(runDir, workItemId, kept, why);
    },
    drop: () => {
      if (!closed()) dropKeptCommit(runDir, workItemId);
    },
  };
}

/** Whether a listed stage is the one a kept commit records. */
export function isStage(listed: ChainStage | undefined, { stage }: KeptCommit): listed is ChainStage {
  return listed !== undefined && listed.kind === stage.kind && listed.round === stage.round && listed.startedAt === stage.startedAt;
}

const isText = (value: unknown): value is string => typeof value === "string";
const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);
const isWhole = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const isList = <T>(value: unknown, is: (each: unknown) => each is T): value is T[] => Array.isArray(value) && value.every(is);

const isKeptStage = (value: unknown): value is KeptStage => isRecord(value) && isText(value.kind) && storedKind(value.kind) === (value.kind as ChainStageKind) && isWhole(value.round) && typeof value.startedAt === "number" && isWhole(value.refusals);
const isKeptText = (value: unknown): value is KeptText => isRecord(value) && isText(value.path) && isTextOrNull(value.before) && isTextOrNull(value.after);
const isCell = (value: unknown): value is KeptCommit["cell"] => value === null || (isRecord(value) && isText(value.path) && isWhole(value.phase));
const isBlock = (value: unknown): value is AddedBlock => isRecord(value) && isText(value.text) && (value.is === "batch" ? value.id === null : ["step", "decision", "question", "ask"].includes(value.is as string) && isWhole(value.id));
const isApplied = (value: unknown): value is { id: number; commit: string } => isRecord(value) && isWhole(value.id) && isText(value.commit);
const isSaid = (value: unknown): value is ReversalSaid => isRecord(value) && isWhole(value.id) && (value.became === "applied" ? isText(value.commit) : value.became === "returned" && isText(value.why));
const isOption = (value: unknown): value is Ask["options"][number] => isRecord(value) && isText(value.label) && isText(value.implies);
const isAsk = (value: unknown): value is Ask => isRecord(value) && isText(value.asks) && isText(value.grounds) && isList(value.options, isOption) && isTextOrNull(value.default);
const ASKERS: readonly string[] = ["build", "round", "fix-pass"] satisfies AskingStage["stage"][];
/** What follows a commit of the first form: the questions the stage asked, with its kind and its round, or null, and the stop. */
interface ThenBefore {
  asks: { asked: AskingStage["stage"]; round: number; questions: Ask[] } | null;
  stops: string | null;
}
const isAsks = (value: unknown): value is ThenBefore["asks"] => value === null || (isRecord(value) && ASKERS.includes(value.asked as string) && isWhole(value.round) && isList(value.questions, isAsk));
const isThen = (value: unknown): value is ThenBefore => isRecord(value) && isAsks(value.asks) && isTextOrNull(value.stops);

const isEntry = (value: unknown): value is TreeEntry | null => value === null || (isRecord(value) && isText(value.mode) && isText(value.blob));
const isGivenBack = (value: unknown): value is GivenBack => isRecord(value) && isText(value.path) && isEntry(value.entry) && isEntry(value.left);

/** The blocks of a commit of the first form with one more for each question it kept beside them, under ids above theirs, so every read of the file gives the same blocks. The finishing gives a block another id where the record holds its own already (`decision-record-text.ts#withAddedBlocks`). */
function withAsks(blocks: readonly AddedBlock[], { asks }: ThenBefore): AddedBlock[] {
  const above = Math.max(0, ...blocks.map(({ id }) => id ?? 0));
  return [...blocks, ...(asks === null ? [] : asks.questions.map((ask, at) => addedStageQuestion(above + at + 1, stageQuestion({ stage: asks.asked, number: asks.round }, ask))))];
}

/** What a value of JSON says of the reversals the commit's pass got, by its form, or null where it is of another shape. A form of an earlier build says `applied` of each. */
function reversalsOf({ form, reversals, applied }: Record<string, unknown>): ReversalSaid[] | null {
  if (form === FORM) return isList(reversals, isSaid) ? reversals : null;
  return isList(applied, isApplied) ? applied.map(({ id, commit }) => ({ id, became: "applied", commit })) : null;
}

/** The kept commit a value of JSON holds, with the fields of the form alone, or null where the value's `form` is neither this build's nor one of the two before it, or a field is of another shape. One of the first form gives the questions its stage asked as blocks of the commit, as this build keeps them. */
export function keptCommitOf(value: unknown): KeptCommit | null {
  if (!isRecord(value) || (value.form !== FORM && value.form !== FORM_APPLIED && value.form !== FORM_ASKS)) return null;
  const { stage, directory, head, texts, paths, cell, blocks, subject, trailers, refused, then, back = [] } = value;
  const reversals = reversalsOf(value);
  if (!isKeptStage(stage) || !isText(directory) || !isText(head) || !isList(texts, isKeptText) || !isList(paths, isText) || !isCell(cell) || !isList(blocks, isBlock) || reversals === null) return null;
  if (!isText(subject) || !isList(trailers, isText) || trailers.length === 0 || !isTextOrNull(refused) || !isThen(then) || (value.form !== FORM_ASKS && then.asks !== null) || !isList(back, isGivenBack)) return null;
  return { stage, directory, head, texts, paths, cell, blocks: withAsks(blocks, then), reversals, subject, trailers, refused, then: { asks: null, stops: then.stops }, ...(back.length === 0 ? {} : { back }) };
}

/** What stands of a work item's kept commit: none, one that does not read, with the ids `notesStood` noted in it, or the commit. */
export type KeptRead = { is: "none" } | { is: "unread"; stood?: readonly number[] } | { is: "kept"; kept: KeptCommit };

/** Reads the kept commit of a work item. A file that cannot be read, that holds no JSON or that `keptCommitOf` takes none from is `unread`. It removes nothing. */
export function readKept(runDir: string | undefined, workItemId: number): KeptRead {
  if (runDir === undefined) return { is: "none" };
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(fileOf(runDir, workItemId), "utf8"));
  } catch (error) {
    return { is: (error as NodeJS.ErrnoException).code === "ENOENT" ? "none" : "unread" };
  }
  const kept = keptCommitOf(value);
  if (kept !== null) return { is: "kept", kept };
  return isRecord(value) && isList(value.stood, isWhole) ? { is: "unread", stood: value.stood } : { is: "unread" };
}

/** Notes in a kept commit that does not read the ids of the decisions the record held before Owlery told that it does not (`cut-stage-files.ts`), so it is told once, over an end of the daemon too, and a later one is told again. What the file holds stays where it is an object of JSON, as one of a later build is, and the file still does not read. It throws what refused the read or the write, with the file as it stood. */
export function notesStood(runDir: string, workItemId: number, stood: readonly number[]): void {
  const file = fileOf(runDir, workItemId);
  const text = readFileSync(file, "utf8");
  let value: unknown = null;
  try {
    value = JSON.parse(text);
  } catch {
    // A file cut short holds nothing to keep.
  }
  writeWholeFile(file, JSON.stringify({ ...(isRecord(value) ? value : {}), stood }));
}
