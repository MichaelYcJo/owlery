// The store of the unsaved edits: each work item's unsaved edit of a file, as
// a client last handed it over, in a file of its own, `<work item id>.json`
// of the folder `unsaved-edits/` of the daemon's run folder, read at the
// daemon's start and written whole at each hand-over, so the text outlives
// the window's page, the app and the daemon. Nothing of it reaches the
// person's repository. The text of a file git ignores, such as `.env`,
// stands there too, so each file is readable by the person alone
// (`whole-file.ts#writeWholeFile`). One edit's shape is
// `shared/protocol-unsaved-edits.ts#UnsavedEdit`, and the daemon's handlers
// of the messages stand in `daemon-unsaved-edits.ts`. One file for each work
// item, and not one file for every work item as `line-comments.json` is,
// since a text changes at each hand-over while the person types, and a store
// in one file would write every work item's text again at each.
import { mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { UnsavedEdit } from "../shared/protocol-unsaved-edits";
import { keptPath, readJson } from "./repositories";
import { writeWholeFile } from "./whole-file";

/** The store's folder in the run folder. */
export const UNSAVED_EDITS_FOLDER = "unsaved-edits";

/** The name of a work item's file in the store's folder, its id caught. A kept-aside file, and the partial file a write goes through, take no such name. */
const WORK_ITEM_FILE = /^([1-9][0-9]*)\.json$/u;

/** An edit as a file holds it, with no field but the three of `UnsavedEdit`, a path that is not empty among them, or null where this build does not read it. */
export function editOf(value: unknown): UnsavedEdit | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const { path, text, read, ...rest } = value as Record<string, unknown>;
  if (Object.keys(rest).length > 0) return null;
  return typeof path === "string" && path !== "" && typeof text === "string" && typeof read === "string" ? { path, text, read } : null;
}

/** What the store holds of one work item's edit: its path, and its whole edit only where no file of the run folder keeps it. */
interface Held {
  path: string;
  edit: UnsavedEdit | null;
}

/**
 * The daemon's unsaved edits, one for each work item at most. A folder that
 * is absent reads as no edit. At its start the store reads each file of the
 * folder named for a work item; a file that holds no JSON, or a shape this
 * build does not read, as one a later build wrote, is kept aside in the same
 * folder as `<work item id>-unread-<YYYYMMDDTHHMMSSZ>.json`
 * (`repositories.ts#keptPath`), its work item holds no edit, and the log says
 * where the file went. Where it cannot be moved, the store keeps that work
 * item's edit in memory alone, so nothing writes over the file; where the
 * folder cannot be read, it keeps every edit in memory alone. Each hand-over
 * writes the work item's file whole before the store holds it, so a hand-over
 * whose write throws is refused with what refused the write, and the file
 * and the store hold the earlier edit. The store holds in memory the path of
 * each edit a file keeps, and reads the text from the file when it is asked
 * for. Given no run folder, the store keeps each edit in memory alone.
 */
export class UnsavedEditStore {
  private readonly held = new Map<number, Held>();
  private readonly folder: string | undefined;
  // The work items whose file this build could neither read nor move aside.
  private readonly stuck = new Set<number>();
  private readonly kept: string[] = [];

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    if (runDir === undefined) return;
    const folder = join(runDir, UNSAVED_EDITS_FOLDER);
    let names: string[];
    try {
      names = readdirSync(folder);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") this.folder = folder;
      else console.error(`Owlery could not read its unsaved edits at ${folder}, so it started with none and keeps none past its end: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    this.folder = folder;
    for (const name of names.sort()) {
      const id = WORK_ITEM_FILE.exec(name)?.[1];
      if (id === undefined) continue;
      const edit = editOf(readJson(join(folder, name)));
      if (edit === null) this.keepAside(Number(id), now());
      else this.held.set(Number(id), { path: edit.path, edit: null });
    }
  }

  /** The work item's file in the store's folder. */
  private fileOf(workItemId: number): string {
    return join(this.folder ?? "", `${String(workItemId)}.json`);
  }

  /** Whether a file of the run folder keeps the work item's edit. */
  private filed(workItemId: number): boolean {
    return this.folder !== undefined && !this.stuck.has(workItemId);
  }

  /** Moves a refused file to a name no work item's file takes, and says so in the log. Where the move fails, the store keeps the work item's edit in memory alone. */
  private keepAside(workItemId: number, time: number): void {
    const file = this.fileOf(workItemId);
    try {
      const path = keptPath(this.folder ?? "", String(workItemId), time);
      renameSync(file, path);
      this.kept.push(path);
      console.error(`Owlery could not read the unsaved edit of work item ${String(workItemId)}, so it kept the file as ${path} and keeps no edit of the work item.`);
    } catch (error) {
      this.stuck.add(workItemId);
      console.error(`Owlery could not read the unsaved edit of work item ${String(workItemId)} at ${file}, nor move it aside, so it keeps no edit of the work item past its end: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** Where the store kept each file it could not read at its start, in the order of the files' names. */
  keptAs(): string[] {
    return [...this.kept];
  }

  /** The ids of the work items the store holds an edit of. */
  workItemIds(): number[] {
    return [...this.held.keys()];
  }

  /** The path of the file whose edit the store holds for the work item, or null where it holds none. */
  pathOf(workItemId: number): string | null {
    return this.held.get(workItemId)?.path ?? null;
  }

  /** The edit the store holds for the work item, or null where it holds none, or where its file no longer stands or no longer reads. */
  get(workItemId: number): UnsavedEdit | null {
    const held = this.held.get(workItemId);
    if (held === undefined) return null;
    if (held.edit !== null) return { ...held.edit };
    return editOf(readJson(this.fileOf(workItemId)));
  }

  /** Holds the edit as the work item's, in place of the one held before, once its file is written. A write that throws leaves the file and the store as they were. */
  keep(workItemId: number, edit: UnsavedEdit): void {
    const { path, text, read } = edit;
    if (this.filed(workItemId)) {
      mkdirSync(this.folder ?? "", { recursive: true, mode: 0o700 });
      writeWholeFile(this.fileOf(workItemId), `${JSON.stringify({ path, text, read })}\n`);
      this.held.set(workItemId, { path, edit: null });
    } else this.held.set(workItemId, { path, edit: { path, text, read } });
  }

  /** Lets go the work item's edit, its file first, and says whether the store held one. A removal that throws leaves the store holding the edit. */
  drop(workItemId: number): boolean {
    if (!this.held.has(workItemId)) return false;
    if (this.filed(workItemId)) rmSync(this.fileOf(workItemId), { force: true });
    this.held.delete(workItemId);
    return true;
  }
}
