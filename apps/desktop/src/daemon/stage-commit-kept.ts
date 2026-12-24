// The commit of a finished stage's record, as the daemon keeps it until that
// commit stands: one file for each work item in the daemon's run folder. A
// stage's commit runs the repository's hooks, which can take minutes, and a
// daemon that ends meanwhile leaves what it wrote with no commit. So the
// daemon writes here, before its first write into the worktree, what the
// commit holds, the head it is made on and what follows it
// (`stage-commit.ts#commitRecords`), and the chain's next run finishes the
// commit from it (`cut-commit.ts#finishCut`). This module holds the file's
// form, its write, its read and its removal, and reads no worktree.
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import type { ChainStage, ChainStageKind } from "../shared/protocol-chain";
import type { Ask } from "./chain/answers";
import { storedKind } from "./chain/store";
import type { AddedBlock, AppliedReversal } from "./decision-record-text";
import { isRecord } from "./json-values";
import type { Asker } from "./judgment-records";
import { writeWholeFile } from "./whole-file";

/** The folder of the run folder that holds the kept commits, one file for each work item. */
export const STAGE_COMMITS_FOLDER = "stage-commits";

/** The number of the file's form, which a build that reads another number takes no commit from. */
const FORM = 1;

/** The kinds of the stages whose answer comes from a framer, a crafter, a proofer or an inspector. No stage of another kind keeps its commit. */
export const KEPT_KINDS: readonly ChainStageKind[] = ["frame", "build", "round", "fix-pass", "inspection"];

/** The stage a kept commit records, as the stored chain lists it. */
export type KeptStage = Pick<ChainStage, "kind" | "round" | "startedAt" | "refusals">;

/** A file whose whole text Owlery gives in the commit: its path from the worktree's top, with `/`, the text that stood and the one the commit holds, each null where no file stands. */
export interface KeptText {
  path: string;
  before: string | null;
  after: string | null;
}

/** What follows the commit: the questions the orchestrator rules on, as `daemon-chain-run.ts#ChainRunSubject.runRuling` takes them, or null, and the sentence the stage fails or the chain stops with, or null. */
export interface KeptThen {
  asks: { asked: Asker; round: number; questions: Ask[] } | null;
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
  /** The blocks the commit adds to the record of decisions. */
  blocks: AddedBlock[];
  /** The reversals the commit marks `applied`. */
  applied: AppliedReversal[];
  subject: string;
  trailers: string[];
  /** Git's first words where the commit was refused once, or null. */
  refused: string | null;
  then: KeptThen;
}

/** What a commit of a stage's record is kept with, before Owlery writes the first of its files into the worktree, what marks it refused and what lets it go. */
export interface CommitKeeper {
  /** Keeps the commit. It throws why it could not, with nothing kept. */
  keep: (commit: Omit<KeptCommit, "stage">) => void;
  /** Writes into what is kept that the commit was refused, with git's first words or why Owlery could not write a file of it, so the chain's next run makes it once more. A daemon that closed writes nothing: its close ends git's commit, which is no refusal. Where the run folder refuses the write, the log says so and the commit stays kept as one the daemon's end cut. */
  refused: (why: string) => void;
  /** Removes what is kept, once the commit stands. A daemon that closed removes nothing: it stores nothing of the stage and rules on no question of it, so the next daemon reads from the file what the commit came to and what follows it. */
  drop: () => void;
}

/** What follows a stage's commit: the stop where one is given, before which no question is ruled on, and otherwise the questions asked, where any was. */
export function keptThen(asked: Asker, round: number, questions: Ask[], stops: string | null = null): KeptThen {
  return { asks: stops !== null || questions.length === 0 ? null : { asked, round, questions }, stops };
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

const isText = (value: unknown): value is string => typeof value === "string";
const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);
const isWhole = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const isList = <T>(value: unknown, is: (each: unknown) => each is T): value is T[] => Array.isArray(value) && value.every(is);

const isStage = (value: unknown): value is KeptStage => isRecord(value) && isText(value.kind) && storedKind(value.kind) === (value.kind as ChainStageKind) && isWhole(value.round) && typeof value.startedAt === "number" && isWhole(value.refusals);
const isKeptText = (value: unknown): value is KeptText => isRecord(value) && isText(value.path) && isTextOrNull(value.before) && isTextOrNull(value.after);
const isCell = (value: unknown): value is KeptCommit["cell"] => value === null || (isRecord(value) && isText(value.path) && isWhole(value.phase));
const isBlock = (value: unknown): value is AddedBlock => isRecord(value) && isText(value.text) && (value.is === "batch" ? value.id === null : ["step", "decision", "question"].includes(value.is as string) && isWhole(value.id));
const isApplied = (value: unknown): value is AppliedReversal => isRecord(value) && isWhole(value.id) && isText(value.commit);
const isOption = (value: unknown): value is Ask["options"][number] => isRecord(value) && isText(value.label) && isText(value.implies);
const isAsk = (value: unknown): value is Ask => isRecord(value) && isText(value.asks) && isText(value.grounds) && isList(value.options, isOption) && isTextOrNull(value.default);
const ASKERS: readonly string[] = ["build", "round", "fix-pass", "inspection"] satisfies Asker[];
const isAsks = (value: unknown): value is KeptThen["asks"] => value === null || (isRecord(value) && ASKERS.includes(value.asked as string) && isWhole(value.round) && isList(value.questions, isAsk));
const isThen = (value: unknown): value is KeptThen => isRecord(value) && isAsks(value.asks) && isTextOrNull(value.stops);

/** The kept commit a value of JSON holds, with the fields of the form alone, or null where the value's `form` is another build's or a field is of another shape. */
export function keptCommitOf(value: unknown): KeptCommit | null {
  if (!isRecord(value) || value.form !== FORM) return null;
  const { stage, directory, head, texts, paths, cell, blocks, applied, subject, trailers, refused, then } = value;
  if (!isStage(stage) || !isText(directory) || !isText(head) || !isList(texts, isKeptText) || !isList(paths, isText) || !isCell(cell) || !isList(blocks, isBlock) || !isList(applied, isApplied)) return null;
  if (!isText(subject) || !isList(trailers, isText) || trailers.length === 0 || !isTextOrNull(refused) || !isThen(then)) return null;
  return { stage, directory, head, texts, paths, cell, blocks, applied, subject, trailers, refused, then };
}

/** What stands of a work item's kept commit: none, one that does not read, or the commit. */
export type KeptRead = { is: "none" } | { is: "unread" } | { is: "kept"; kept: KeptCommit };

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
  return kept === null ? { is: "unread" } : { is: "kept", kept };
}
