// Which files git ignores changed in a work item's worktree while a stage
// whose session may write ran (issue #2028, S27 to S31): a read of them
// before each such stage and one after it (`ignored-files.ts`), of the
// worktree and of each submodule in it, and what all of them came to, which
// the record of a check names (`gate-where.ts`).
//
// The daemon runs git for the list, and a thread of its own reads the disk,
// so no window and no other work item waits on it, and the thread's memory
// goes with it. A read ends at its bound, `READ_LIMIT_MS`, which bounds what
// the thread can hold by then too. A read that failed or ended there fails no
// stage and no check: the stage is then kept among those that were not read,
// and the log says why.
//
// Each work item has a folder in the daemon's run folder. It holds the read
// before the stage that runs, so where the daemon ends first the next one
// reads the worktree against it, before the next such stage or check; what
// the comparisons so far came to; and the state that `Kept` is.
import { mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
import type { ChainStage, ChainStageKind } from "../shared/protocol-chain";
import { execGit } from "./bounded-git";
import { stageName } from "./chain/says";
import { type ChangedFolder, type IgnoredRead, readIgnored } from "./ignored-files";
import { isRecord } from "./json-values";
import type { ReadOf } from "./run-files-kept";
import { ignoredInside } from "./submodule-look";
import { writeWholeFile } from "./whole-file";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";

/** The folder of the run folder that holds the reads, one folder for each work item. */
export const IGNORED_FOLDER = "ignored-files";

/** How long, in milliseconds, one read may take, git's list and the thread together, before it ends unread. On 2026-12-31 a read of 10,078 files took 0.3 to 0.4 s, the first of a process 1 s, and added up to 27 MB while it ran, and one of 100,000 files 1.6 to 1.9 s and up to 40 MB, on a Mac at a load of 34 to 37, so the bound leaves a worktree of some hundred thousand files its read, and a stage waits for no longer. */
export const READ_LIMIT_MS = 10_000;

/** The number of the state's form. A build takes no state of another. */
const FORM = 1;

/** What the reads of a work item's worktree came to: the files that changed while a stage that may write ran, by the folders git lists; the stages that were not read, each by its name (`chain/says.ts#stageName`); and whether any stage was read. */
export interface IgnoredSaid {
  folders: ChangedFolder[];
  unread: string[];
  read: boolean;
}

/** What is kept of a work item's reads: what they came to, and the stage whose read before it stands and has none after it yet. */
interface Kept extends IgnoredSaid {
  stands: string | null;
}

/** The reads around one stage: `begins` once its session is listed, and `ends` once its process has ended. */
export interface StageReads {
  begins(stage: string): void;
  ends(): Promise<void>;
}

/** The kinds of a chain's stages whose session may write, as its role's grant has it (`role-grants.ts#grantOf`). */
const WRITING: readonly ChainStageKind[] = ["frame", "build", "fix-pass"];

/** The names of the listed stages whose session may write, each once, in their order. */
export function writingStages(stages: readonly Pick<ChainStage, "kind" | "round">[]): string[] {
  return [...new Set(stages.filter(({ kind }) => WRITING.includes(kind)).map(({ kind, round }) => stageName(kind, round)))];
}

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));
const listOf = (value: unknown): value is string[] => Array.isArray(value) && value.every((each) => typeof each === "string");

/** What the state's file of a work item holds, or null where none stands, where it is of another work item or form, and where it does not read. */
function keptAt(file: string, { createdAt, worktree }: ReadOf): Kept | null {
  try {
    const value: unknown = JSON.parse(readFileSync(file, "utf8"));
    if (!isRecord(value) || value.form !== FORM || value.createdAt !== createdAt || value.worktree !== worktree) return null;
    const { folders, unread, read, stands } = value;
    if (!Array.isArray(folders) || !listOf(unread) || typeof read !== "boolean" || !(stands === null || typeof stands === "string")) return null;
    return { folders: folders as ChangedFolder[], unread, read, stands };
  } catch {
    return null;
  }
}

/** The options of the daemon the reads take, each as `daemon.ts#DaemonOptions` states it. */
export interface IgnoredReadsOptions {
  runDir?: string;
  ignoredFilesScript?: string;
  ignoredFilesLimitMs?: number;
}

export class IgnoredReads {
  /** What is kept of each work item, as the state's file should hold it, so a file the disk refused loses no stage while this daemon runs. */
  private readonly held = new Map<number, Kept>();

  /** Aborted once the daemon closes, which ends a read under way. */
  private readonly closing = new AbortController();

  constructor(
    private readonly options: IgnoredReadsOptions,
    private readonly uses: { closes: Promise<void>; isClosed: () => boolean },
  ) {
    void uses.closes.then(() => this.closing.abort(new Error("the daemon closed")));
  }

  private folder(id: number, file = ""): string {
    return join(this.options.runDir ?? "", IGNORED_FOLDER, String(id), file);
  }

  /** What is kept of a work item. Where nothing is, no read of its earlier stages stands, so each of `earlier`, the names of those whose session may write, was not read (S31). */
  private keptOf(of: ReadOf, earlier: readonly string[]): Kept {
    return this.held.get(of.id) ?? keptAt(this.folder(of.id, "state.json"), of) ?? { folders: [], unread: [...earlier], read: false, stands: null };
  }

  private keeps({ id, createdAt, worktree }: ReadOf, kept: Kept): void {
    this.held.set(id, kept);
    try {
      mkdirSync(this.folder(id), { recursive: true, mode: 0o700 });
      writeWholeFile(this.folder(id, "state.json"), JSON.stringify({ form: FORM, createdAt, worktree, ...kept }));
    } catch (error) {
      console.error(`what the files git ignores in ${worktree} came to was not kept: ${messageOf(error)}`);
    }
  }

  /**
   * One read, compared with the one before the stage where `against` says so
   * and written for the next stage where `next` does, or null where it
   * failed, ended at its bound or the daemon closed.
   */
  private async reads(of: ReadOf, against: boolean, next: boolean): Promise<ChangedFolder[] | null> {
    const limitMs = this.options.ignoredFilesLimitMs ?? READ_LIMIT_MS;
    const ended = AbortSignal.any([this.closing.signal, AbortSignal.timeout(limitMs)]);
    try {
      mkdirSync(this.folder(of.id), { recursive: true, mode: 0o700 });
      // Git's listing of a worktree names nothing inside a submodule.
      const listed = [...(await listedIgnored(of.worktree, limitMs)), ...(await Promise.race([ignoredInside(of.worktree), rejects(ended)]))];
      ended.throwIfAborted();
      return await inThread(this.options.ignoredFilesScript, { worktree: of.worktree, listed, against: against ? this.folder(of.id, "before") : null, changed: this.folder(of.id, "changed.json"), into: next ? this.folder(of.id, "next") : null }, ended);
    } catch (error) {
      if (!this.uses.isClosed()) console.error(`the files git ignores in ${of.worktree} were not read: ${messageOf(error)}`);
      return null;
    }
  }

  /** What is kept once a read was compared with the one before the stage that stands, or failed. */
  private settles(of: ReadOf, kept: Kept, folders: ChangedFolder[] | null): Kept {
    const { stands } = kept;
    const settled: Kept = stands === null ? kept : folders === null ? { ...kept, unread: withName(kept.unread, stands), stands: null } : { ...kept, folders, read: true, stands: null };
    this.keeps(of, settled);
    return settled;
  }

  /**
   * The read before a stage whose session may write, or null where the
   * daemon was given no run folder. It is compared with the read that an
   * earlier stage left standing, which the daemon's end cut, so what that
   * stage changed is told. `earlier` names the stages listed before this one
   * whose session may write. The read stands only once the stage `begins`: a
   * session that never began leaves none.
   */
  async before(of: ReadOf, earlier: readonly string[]): Promise<StageReads | null> {
    if (this.options.runDir === undefined) return null;
    const kept = this.keptOf(of, earlier);
    const folders = await this.reads(of, kept.stands !== null, true);
    if (this.uses.isClosed()) return null;
    this.settles(of, kept, folders);
    let unread = folders === null;
    return {
      begins: (stage) => {
        const now = this.keptOf(of, earlier);
        try {
          if (!unread) renameSync(this.folder(of.id, "next"), this.folder(of.id, "before"));
        } catch (error) {
          unread = true;
          console.error(`the read of the files git ignores in ${of.worktree} was not kept: ${messageOf(error)}`);
        }
        this.keeps(of, unread ? { ...now, unread: withName(now.unread, stage) } : { ...now, stands: stage });
      },
      ends: async () => {
        if (!unread) await this.settle(of, earlier);
      },
    };
  }

  /** Reads the worktree against the read that stands, where one does. A daemon that closes meanwhile leaves it standing. */
  private async settle(of: ReadOf, earlier: readonly string[]): Promise<Kept> {
    const kept = this.keptOf(of, earlier);
    if (kept.stands === null) return kept;
    const folders = await this.reads(of, true, false);
    if (this.uses.isClosed()) return kept;
    const settled = this.settles(of, kept, folders);
    rmSync(this.folder(of.id, "before"), { force: true });
    return settled;
  }

  /** What the reads of a work item came to, for the record of a check. A read that the daemon's end left standing is compared first. */
  said(of: ReadOf, earlier: readonly string[]): Promise<IgnoredSaid> {
    return this.options.runDir === undefined ? Promise.resolve({ folders: [], unread: [], read: false }) : this.settle(of, earlier);
  }

  /** Removes what is kept of a work item. A removal that fails is logged. */
  drop(id: number): void {
    this.held.delete(id);
    if (this.options.runDir === undefined) return;
    try {
      rmSync(this.folder(id), { recursive: true, force: true });
    } catch (error) {
      console.error(`the reads of the files git ignores of work item ${String(id)} were not removed: ${messageOf(error)}`);
    }
  }
}

/** A wait that ends with the signal alone, by its reason. Its rejection is nobody's where the race it stands in is over. */
function rejects(ended: AbortSignal): Promise<never> {
  const wait = new Promise<never>((_, reject) => {
    if (ended.aborted) reject(ended.reason as Error);
    else ended.addEventListener("abort", () => reject(ended.reason as Error), { once: true });
  });
  wait.catch(() => undefined);
  return wait;
}

const withName = (names: readonly string[], name: string): string[] => (names.includes(name) ? [...names] : [...names, name]);

/** What git lists as ignored in a worktree, a folder ignored whole as one. It runs no monitor of files that the configuration names. */
function listedIgnored(worktree: string, limitMs: number): Promise<string[]> {
  return new Promise((resolve, reject) => {
    execGit(["-c", "core.fsmonitor=false", "ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--directory"], { cwd: worktree, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES, limitMs }, (error, stdout) => {
      if (error) reject(error);
      else resolve(stdout.split("\0").filter((path) => path !== ""));
    });
  });
}

/** Runs one read in a thread of the script given, the build's `ignored-files.js` (`ignored-files-main.ts`), which ends at the signal. Without a script, as in a case that starts a daemon from its modules, the read runs in this one. */
async function inThread(script: string | undefined, read: IgnoredRead, ended: AbortSignal): Promise<ChangedFolder[]> {
  if (script === undefined) return readIgnored(read);
  const thread = new Worker(script, { workerData: read });
  try {
    return await new Promise<ChangedFolder[]>((resolve, reject) => {
      ended.addEventListener("abort", () => reject(ended.reason as Error), { once: true });
      thread.once("message", resolve);
      thread.once("error", reject);
      thread.once("exit", (code) => reject(new Error(`the thread that reads them ended with the code ${String(code)}`)));
    });
  } finally {
    await thread.terminate();
  }
}
