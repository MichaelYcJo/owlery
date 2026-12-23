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
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { UnsavedEdit } from "../shared/protocol-unsaved-edits";
import { type Refused, type SetAside, StateFile, type Taken, asideSays, readStateFile } from "./state-file";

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

/** The store's reading of a work item's file (`state-file.ts#Reading`). */
function editRead(value: unknown): Taken<UnsavedEdit> {
  const edit = editOf(value);
  return { taken: edit, unread: edit === null };
}

/** What the store says of the file of the work item `named` that it could not read. */
function editSays(named: string, refused: Refused): string {
  return asideSays({ what: `the unsaved edit of ${named}`, did: "started with no unsaved edit of it", lost: "no unsaved edit of the work item" }, refused);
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
 * folder (`state-file.ts#StateFile`), and its work item holds no edit. Where
 * it cannot be moved, the store keeps that work item's edit in memory alone,
 * so nothing writes over the file; where the folder cannot be read, it keeps
 * every edit in memory alone and moves nothing. `setAside()` answers each,
 * a work item named by the title `titleOf` gives, or by its id where it
 * gives none. Each hand-over writes the work item's file whole before the
 * store holds it, so a hand-over whose write throws is refused with what
 * refused the write, and the file and the store hold the earlier edit. The
 * store holds in memory the path of
 * each edit a file keeps, and reads the text from the file when it is asked
 * for. Given no run folder, the store keeps each edit in memory alone.
 */
export class UnsavedEditStore {
  private readonly held = new Map<number, Held>();
  private readonly folder: string | undefined;
  // The file of each work item whose file this build could neither read nor move aside, which takes no write.
  private readonly stuck = new Map<number, StateFile>();
  private readonly asides: SetAside[] = [];

  constructor(runDir: string | undefined, now: () => number = Date.now, titleOf: (workItemId: number) => string | undefined = () => undefined) {
    if (runDir === undefined) return;
    const folder = join(runDir, UNSAVED_EDITS_FOLDER);
    let names: string[];
    try {
      names = readdirSync(folder);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") this.folder = folder;
      else {
        const says = `Owlery could not read its unsaved edits in ${folder}. The folder stays as it is, and no unsaved edit is kept once the daemon stops.`;
        this.asides.push({ refused: folder, keptAs: null, partly: false, says });
        console.error(`${says} The read failed: ${error instanceof Error ? error.message : String(error)}`);
      }
      return;
    }
    this.folder = folder;
    for (const name of names.sort()) {
      const id = Number(WORK_ITEM_FILE.exec(name)?.[1]);
      if (Number.isNaN(id)) continue;
      const title = titleOf(id);
      const named = title === undefined ? `work item ${String(id)}` : `the work item "${title}"`;
      const file = new StateFile(folder, name);
      const edit = file.start(editRead, (refused) => editSays(named, refused), now);
      if (edit !== null) this.held.set(id, { path: edit.path, edit: null });
      const aside = file.setAside();
      if (aside === null) continue;
      this.asides.push(aside);
      if (aside.keptAs === null) this.stuck.set(id, file);
    }
  }

  /** The work item's file in the store's folder, whose path is undefined where no file of the run folder keeps the work item's edit. */
  private fileOf(workItemId: number): StateFile {
    return this.stuck.get(workItemId) ?? new StateFile(this.folder, `${String(workItemId)}.json`);
  }

  /** What became of each file the store could not read at its start, in the order of the files' names, or of its folder where it could not read that. */
  setAside(): SetAside[] {
    return [...this.asides];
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
    const { path } = this.fileOf(workItemId);
    return path === undefined ? null : readStateFile(path, editRead).taken;
  }

  /** Holds the edit as the work item's, in place of the one held before, once its file is written. A write that throws leaves the file and the store as they were. */
  keep(workItemId: number, edit: UnsavedEdit): void {
    const { path, text, read } = edit;
    const file = this.fileOf(workItemId);
    if (this.folder !== undefined && file.path !== undefined) {
      mkdirSync(this.folder, { recursive: true, mode: 0o700 });
      file.write(`${JSON.stringify({ path, text, read })}\n`);
      this.held.set(workItemId, { path, edit: null });
    } else this.held.set(workItemId, { path, edit: { path, text, read } });
  }

  /** Lets go the work item's edit, its file first, and says whether the store held one. A removal that throws leaves the store holding the edit. */
  drop(workItemId: number): boolean {
    if (!this.held.has(workItemId)) return false;
    const { path } = this.fileOf(workItemId);
    if (path !== undefined) rmSync(path, { force: true });
    this.held.delete(workItemId);
    return true;
  }
}
