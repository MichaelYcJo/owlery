// The reads of a worktree taken before a stage's session, of its files that
// another program runs (`run-files.ts#runFilesBefore`, #469) and of its `.env`
// files (`env-files.ts#envAround`, #2031), as the daemon keeps them until what
// the stage did to those files is written down: one file for each work item in
// the daemon's run folder. A daemon that ends while the session runs takes no
// read after it, so the next daemon reads the worktree against these
// (`cut-stage-files.ts`). It also keeps the head the session left, once its
// process has ended, since a commit made after that is no agent's (#2008), and
// the ids of the decisions the work item's record held before the session,
// since one of those tells of an earlier run and not of this one.
// This module holds the file's form, its write, its
// read and its removal, and reads no worktree.
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import type { EnvAround } from "./env-files";
import { isRecord } from "./json-values";
import type { RunFiles } from "./run-files";
import { writeWholeFile } from "./whole-file";

/** The folder of the run folder that holds the kept reads, one file for each work item. */
export const RUN_FILES_FOLDER = "run-files";

/** The number of the file's form. A build takes no read from a file of another. */
const FORM = 1;

/** The names of the files that Owlery 0.20.0 looked for, whose kept file says no names. */
const NAMES_OF_0_20_0 = [".claude", ".mcp.json", ".vscode", ".cursor", ".zed", ".idea", ".worktreesetup", ".bashrc", ".bash_profile", ".bash_login", ".profile", ".zshrc", ".zprofile", ".zshenv", ".zlogin"] as const;

/** The work item the reads are kept for: its id, and when it was made and where its worktree stands, since an id a lost list of work items gave once can name another. */
export interface ReadOf {
  id: number;
  createdAt: number;
  worktree: string;
}

const fileOf = (runDir: string, workItemId: number): string => join(runDir, RUN_FILES_FOLDER, `${String(workItemId)}.json`);

/** The reads taken before a stage's session, each null where git could not give it. */
export interface ReadsBefore {
  files: RunFiles | null;
  env: EnvAround | null;
  /** The ids of the decisions the work item's record held before the session, or absent where they are not known: the record did not read, or an earlier build kept the file. */
  stood?: readonly number[];
  /** The branch's head as Owlery first stopped over what a cut build had committed (`cut-stage-files.ts#CutStageFilesSubject.beforeStage`), absent where it has not: a commit after it is no agent's. An earlier build leaves the field unread, and judges the later commits too. */
  stopped?: string;
}

/** Keeps the reads before a stage's session, with the head the session left once it has ended (`ended`), in place of any before them, readable by the user alone. Where both failed, where the run folder refuses the file, which the log then says, or where the daemon was given none, nothing is kept. */
export function keepRunFiles(runDir: string | undefined, { id, createdAt, worktree }: ReadOf, { files, env, stood, stopped }: ReadsBefore, ended: string | null = null): void {
  if (runDir === undefined || (files === null && env === null)) return;
  try {
    const file = fileOf(runDir, id);
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    const ran = files === null ? {} : { names: files.names, head: files.head, merging: files.merging, files: [...files.files], staged: [...files.staged] };
    writeWholeFile(file, JSON.stringify({ form: FORM, createdAt, worktree, ...ran, ...(env === null ? {} : { env: { head: env.head, hashes: [...env.hashes] } }), ...(stood === undefined ? {} : { stood }), ...(ended === null ? {} : { ended }), ...(stopped === undefined ? {} : { stopped }) }));
  } catch (error) {
    console.error(`the files of ${worktree} that another program runs and its .env files were read and not kept, so an end of the daemon during the stage leaves what differs in them unnamed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

const isText = (value: unknown): value is string => typeof value === "string";
const isIds = (value: unknown): value is number[] => Array.isArray(value) && value.every((id) => Number.isSafeInteger(id));
const isFile = (value: unknown): value is [string, { is: string; at: string[] }] => Array.isArray(value) && value.length === 2 && isText(value[0]) && isRecord(value[1]) && isText(value[1].is) && Array.isArray(value[1].at) && value[1].at.every(isText);

/** Whether a value is a pair of texts: a path with an object of git's, or with a hash. */
const isPair = (value: unknown): value is [string, string] => Array.isArray(value) && value.length === 2 && value.every(isText);

/** What is kept of a work item: none, where no file stands or the one that stands is another work item's; one that does not read, as one cut short or of another form; or the reads, with the head the session left, null where the daemon ended before the session did or an earlier build kept the file. */
export type KeptReads = { is: "none" } | { is: "unread" } | ({ is: "read"; ended: string | null } & ReadsBefore);

/** The reads kept of a work item (`KeptReads`). A file an earlier build wrote holds no read of the `.env` files, no ids of decisions, and no names its read looked for, which are then those of that build. A file that does not read is logged with why. */
export function keptRunFiles(runDir: string | undefined, { id, createdAt, worktree }: ReadOf): KeptReads {
  if (runDir === undefined) return { is: "none" };
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(fileOf(runDir, id), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { is: "none" };
    console.error(`the kept read of the files of ${worktree} does not read: ${error instanceof Error ? error.message : String(error)}`);
    return { is: "unread" };
  }
  if (!isRecord(value)) return { is: "unread" };
  if ((typeof value.createdAt === "number" && value.createdAt !== createdAt) || (isText(value.worktree) && value.worktree !== worktree)) return { is: "none" };
  if (value.form !== FORM || value.createdAt !== createdAt || value.worktree !== worktree) return { is: "unread" };
  const files = filesOf(value);
  const env = envOf(value.env);
  const { ended = null, stood, stopped } = value;
  return files === undefined || !(ended === null || isText(ended)) || !(stood === undefined || isIds(stood)) || !(stopped === undefined || isText(stopped)) || env === undefined || (files === null && env === null) ? { is: "unread" } : { is: "read", files, env, ended, ...(stood === undefined ? {} : { stood }), ...(stopped === undefined ? {} : { stopped }) };
}

/** The read of the files another program runs a kept file holds, null where it holds none of its fields, and undefined where they do not read. */
function filesOf({ names = NAMES_OF_0_20_0, head, merging, files, staged }: Record<string, unknown>): RunFiles | null | undefined {
  if ([head, merging, files, staged].every((field) => field === undefined)) return null;
  if (!Array.isArray(names) || !names.every(isText) || !isText(head) || !(merging === null || isText(merging)) || !Array.isArray(files) || !files.every(isFile) || !Array.isArray(staged) || !staged.every(isPair)) return undefined;
  return { names, head, merging, files: new Map(files), staged: new Map(staged) };
}

/** The read of the `.env` files a kept file holds, null where it holds none, and undefined where it does not read. */
function envOf(env: unknown): EnvAround | null | undefined {
  if (env === undefined) return null;
  if (!isRecord(env) || !isText(env.head) || !Array.isArray(env.hashes) || !env.hashes.every(isPair)) return undefined;
  return { head: env.head, hashes: new Map(env.hashes) };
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
