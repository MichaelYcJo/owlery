// The texts Owlery holds of a work item's records while a stage's session runs
// (`session-record.ts#HeldRecords`), as the daemon keeps them in its run
// folder, where no session reaches: one file for each work item. A daemon that
// ends while the session runs takes no look at the records after it, so the
// next daemon reads the worktree and the branch's head against this file
// (`cut-session-records.ts`), and what differs is put back as after a stage
// that ended (#2037).
//
// The file is written as the stage begins, with no text, since a session that
// waits for the machine changes nothing, and again as its process starts, at
// each write of Owlery's meanwhile, at the session's end, with the records the
// session had changed where the daemon closes, and with what the look after it
// found. It goes once the stage is listed as ended. So a cut stage
// that no file names ran under a build that kept none, or in a run folder that
// refused the file. This module holds the file's form, its write, its read and
// its removal, and reads no worktree.
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import type { ChainStage } from "../shared/protocol-chain";
import { isRecord } from "./json-values";
import type { ReadOf } from "./run-files-kept";
import type { HeldState, StageRecords } from "./session-record";
import { writeWholeFile } from "./whole-file";

/** The folder of the run folder that holds these files, one for each work item. */
export const SESSION_TEXTS_FOLDER = "session-texts";

/** The number of the file's form. A build takes no text from a file of another. */
const FORM = 1;

/** The stage whose session the texts are of, as the chain lists it. */
export type TextsStage = Pick<ChainStage, "kind" | "round" | "startedAt">;

/** What is kept of one session: the records it was read for, the branch's head as it started, null where git named none, whose file does not read, the head it left, null until its process ended, the paths of the records that a commit after that head changed, as the look after the session read them, the paths a pass on a merge of the base was handed with a draft, null for any other stage, and the texts. */
export interface SessionTexts extends HeldState {
  records: StageRecords;
  from: string | null;
  ended: string | null;
  settled: string[];
  drafts: string[] | null;
}

const fileOf = (runDir: string, workItemId: number): string => join(runDir, SESSION_TEXTS_FOLDER, `${String(workItemId)}.json`);

/** Keeps the texts of a stage's session in place of any before them, readable by the user alone, or, with `texts` null, that nothing of the stage has to be read against any. It gives whether they are kept. Where the run folder refuses the file, the log says why, and the one before it goes where it can, since its texts are older. */
export function keepSessionTexts(runDir: string | undefined, { id, createdAt, worktree }: ReadOf, { kind, round, startedAt }: TextsStage, texts: SessionTexts | null): boolean {
  if (runDir === undefined) return false;
  try {
    const file = fileOf(runDir, id);
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    writeWholeFile(file, JSON.stringify({ form: FORM, createdAt, worktree, stage: { kind, round, startedAt }, texts }));
    return true;
  } catch (error) {
    console.error(`the texts of the records of ${worktree} were not kept, so an end of the daemon during the stage leaves what its session changed there unread: ${error instanceof Error ? error.message : String(error)}`);
    dropSessionTexts(runDir, id);
    return false;
  }
}

/** What is kept of a cut stage's session: none, where no file stands or the one that stands is another work item's or another stage's; one that does not read, as one cut short or of another form; `nothing`, where nothing has to be read against it; or the texts. */
export type KeptSession = { is: "none" } | { is: "unread" } | { is: "nothing" } | { is: "held"; texts: SessionTexts };

const isText = (value: unknown): value is string => typeof value === "string";
const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);
const isTexts = (value: unknown): value is string[] => Array.isArray(value) && value.every(isText);
const isStands = (value: unknown): boolean => isRecord(value) && (isText(value.text) || (isText(value.unread) && isText(value.mark)));
const isPairs = (value: unknown, is: (each: unknown) => boolean): boolean => Array.isArray(value) && value.every((pair) => Array.isArray(pair) && pair.length === 2 && isText(pair[0]) && is(pair[1]));
const isEdit = (value: unknown): boolean => isRecord(value) && isText(value.path) && [value.held, value.stands].every((each) => each === undefined || isStands(each));
const isLooked = (value: unknown): boolean => value === null || (isRecord(value) && Array.isArray(value.edits) && value.edits.every(isEdit) && (value.copy === null || (isRecord(value.copy) && isText(value.copy.folder) && isTexts(value.copy.paths))));

function isSessionTexts(value: unknown): value is SessionTexts {
  if (!isRecord(value) || !isRecord(value.records)) return false;
  const { directory, files, folder, less } = value.records;
  return isText(directory) && isTexts(files) && isText(folder) && isTexts(less) && isText(value.from) && isTextOrNull(value.ended) && isTexts(value.settled) && (value.drafts === null || isTexts(value.drafts)) && isPairs(value.held, isStands) && isPairs(value.start, isStands) && isPairs(value.since, isTexts) && (value.touched === null || isTexts(value.touched)) && isLooked(value.looked);
}

/** Reads what is kept of the session of a work item's cut stage (`KeptSession`). A file that does not read is logged with why. */
export function keptSessionTexts(runDir: string | undefined, { id, createdAt, worktree }: ReadOf, stage: TextsStage): KeptSession {
  if (runDir === undefined) return { is: "nothing" };
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(fileOf(runDir, id), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { is: "none" };
    console.error(`the kept texts of the records of ${worktree} do not read: ${error instanceof Error ? error.message : String(error)}`);
    return { is: "unread" };
  }
  if (!isRecord(value) || value.form !== FORM || !isRecord(value.stage)) return { is: "unread" };
  if (value.createdAt !== createdAt || value.worktree !== worktree || value.stage.kind !== stage.kind || value.stage.round !== stage.round || value.stage.startedAt !== stage.startedAt) return { is: "none" };
  if (value.texts === null) return { is: "nothing" };
  return isSessionTexts(value.texts) ? { is: "held", texts: value.texts } : { is: "unread" };
}

/** Removes what is kept of a work item's session, where a file stands. A removal that fails is logged. */
export function dropSessionTexts(runDir: string | undefined, workItemId: number): void {
  if (runDir === undefined) return;
  try {
    rmSync(fileOf(runDir, workItemId), { force: true });
  } catch (error) {
    console.error(`the kept texts of the records of work item ${String(workItemId)} were not removed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
