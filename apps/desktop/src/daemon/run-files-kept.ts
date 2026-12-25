// The read of a worktree's files that another program runs, taken before a
// stage's session (`run-files.ts#runFilesBefore`, #469), as the daemon keeps
// it until what the stage did to those files is written down: one file for
// each work item in the daemon's run folder. A daemon that ends while the
// session runs takes no read after it, and the next stage that writes would
// find the session's files as ones that stood before it. So that stage is read
// against this one. This module holds the file's form, its write, its read and
// its removal, and reads no worktree.
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { isRecord } from "./json-values";
import type { RunFiles } from "./run-files";
import { writeWholeFile } from "./whole-file";

/** The folder of the run folder that holds the kept reads, one file for each work item. */
export const RUN_FILES_FOLDER = "run-files";

/** The number of the file's form. A build takes no read from a file of another. */
const FORM = 1;

/** The work item a read is kept for: its id, and when it was made and where its worktree stands, since an id a lost list of work items gave once can name another. */
export interface ReadOf {
  id: number;
  createdAt: number;
  worktree: string;
}

const fileOf = (runDir: string, workItemId: number): string => join(runDir, RUN_FILES_FOLDER, `${String(workItemId)}.json`);

/** Keeps the read before a stage's session, in place of any before it, readable by the user alone. Where the run folder refuses it, or the daemon was given none, nothing is kept and the log says why. */
export function keepRunFiles(runDir: string | undefined, { id, createdAt, worktree }: ReadOf, { head, merging, files, staged }: RunFiles): void {
  if (runDir === undefined) return;
  try {
    const file = fileOf(runDir, id);
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    writeWholeFile(file, JSON.stringify({ form: FORM, createdAt, worktree, head, merging, files: [...files], staged: [...staged] }));
  } catch (error) {
    console.error(`the files of ${worktree} that another program runs were read and not kept, so an end of the daemon during the stage leaves its edits of them unnamed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

const isText = (value: unknown): value is string => typeof value === "string";
const isFile = (value: unknown): value is [string, { is: string; at: string[] }] => Array.isArray(value) && value.length === 2 && isText(value[0]) && isRecord(value[1]) && isText(value[1].is) && Array.isArray(value[1].at) && value[1].at.every(isText);

const isStaged = (value: unknown): value is [string, string] => Array.isArray(value) && value.length === 2 && value.every(isText);

/** The read kept of a work item, or null where none is, or it does not read, or is another work item's: the stage is then read against a new one. */
export function keptRunFiles(runDir: string | undefined, { id, createdAt, worktree }: ReadOf): RunFiles | null {
  if (runDir === undefined) return null;
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(fileOf(runDir, id), "utf8"));
  } catch {
    return null;
  }
  if (!isRecord(value) || value.form !== FORM || value.createdAt !== createdAt || value.worktree !== worktree) return null;
  const { head, merging, files, staged } = value;
  if (!isText(head) || !(merging === null || isText(merging)) || !Array.isArray(files) || !files.every(isFile) || !Array.isArray(staged) || !staged.every(isStaged)) return null;
  return { head, merging, files: new Map(files), staged: new Map(staged) };
}

/** Removes the kept read of a work item, where one stands. A removal that fails is logged. */
export function dropRunFiles(runDir: string | undefined, workItemId: number): void {
  if (runDir === undefined) return;
  try {
    rmSync(fileOf(runDir, workItemId), { force: true });
  } catch (error) {
    console.error(`the kept read of the files another program runs of work item ${String(workItemId)} was not removed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
