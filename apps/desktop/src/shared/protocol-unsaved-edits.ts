// What the daemon keeps of a work item's unsaved edit of a file, and the
// messages that hand it over, let it go and read it back, which `protocol.ts`
// carries. The store stands in `src/daemon/unsaved-edits.ts`, and the
// daemon's handlers of the messages in `src/daemon/daemon-unsaved-edits.ts`.
// The daemon keeps one edit for a work item, the one it took last, so the
// text outlives the window's page, the app and the daemon.

/**
 * One unsaved edit as the daemon keeps it. `path` is the file's path from the
 * worktree's top, as a `readWorktreeFile` takes one. `text` is the whole
 * unsaved text as a save would send it, each line break as the file holds it.
 * `read` is the value `protocol-files.ts#FileEdit.read` that a save of the
 * edit would send: the one the edit started from, or the one read after its
 * last save.
 */
export interface UnsavedEdit {
  path: string;
  text: string;
  read: string;
}

/** A client's hand-over of a work item's unsaved edit, which replaces the edit the daemon kept for it whole, whatever path that edit held. */
export interface KeepUnsavedEdit extends UnsavedEdit {
  type: "keepUnsavedEdit";
  requestId: number;
  workItemId: number;
}

/** A client's word that a work item's unsaved edit is gone. */
export interface DropUnsavedEdit {
  type: "dropUnsavedEdit";
  requestId: number;
  workItemId: number;
}

/** A client's read of the unsaved edit the daemon keeps for a work item. */
export interface ReadUnsavedEdit {
  type: "readUnsavedEdit";
  requestId: number;
  workItemId: number;
}

/** The daemon's answer to a `keepUnsavedEdit`, sent only once the edit is written in its run folder. */
export interface UnsavedEditKept {
  type: "unsavedEditKept";
  requestId: number;
  workItemId: number;
}

/** The daemon's answer to a `dropUnsavedEdit`, sent where it kept no edit for the work item too. */
export interface UnsavedEditDropped {
  type: "unsavedEditDropped";
  requestId: number;
  workItemId: number;
}

/** The daemon's answer to a `readUnsavedEdit`: the edit it keeps for the work item, or null where it keeps none. */
export interface UnsavedEditRead {
  type: "unsavedEdit";
  requestId: number;
  workItemId: number;
  edit: UnsavedEdit | null;
}
