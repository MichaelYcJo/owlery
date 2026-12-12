// The edit of the file open in a work item's Files tab, apart from the page
// that draws it (../file-edit): whether the file takes typing and the
// sentence of why not, what ⌘S does, what the file's head says once the
// daemon answered a save or refused it, the words of the unsaved mark, the
// message field and "Save", and how the text a drawing holds is cut from a
// file's whole text and joined back into it, so a save keeps the file's line
// break, its last line's ending and its byte order mark. Like every module
// of this folder, it draws nothing.
import type { WorktreeFileRead } from "../../shared/protocol-files";
import type { FileSaved } from "../../shared/protocol-hand-git";
import { shortCommit } from "./words";

/** What a screen reader hears for the unsaved mark on the file's head and on the tab "Files". */
export const UNSAVED = "unsaved";

/** The message field's name and what it asks for. */
export const MESSAGE_FIELD = { name: "Commit message for the save", asks: "Message" } as const;

/** The words of "Save", and its name where a save commits and where it does not. */
export const SAVE = { label: "Save", commits: "Save the file and commit it with this message (⌘↩)", writes: "Save the file (⌘S)" } as const;

/** What the head says where the daemon is from a build that sends no word on editing or does not know the save (E17). */
export const EDIT_UNKNOWN_SAYS = `Owlery's background process is from an earlier build and saves no file, so the file is read-only here. Choose "Restart Daemon…" from the menu to bring editing.`;

/** What the head adds, after what holds the work item, while an edit is unsaved (E10). */
export const EDIT_KEPT = "The edit is kept here and not saved.";

/**
 * Whether the file takes typing now, and the sentence of why not: a daemon
 * of an earlier build, whose read carries no word on editing or whose lists
 * carry no `handHeld` (E17); the daemon's sentence of why the file itself
 * cannot be edited (E3); and the daemon's sentence of what holds the work
 * item (E2), with `EDIT_KEPT` after it where an edit is unsaved (E10).
 */
export function editIs(read: Pick<WorktreeFileRead, "edit">, handHeld: string | null | undefined, unsaved: boolean): { editable: boolean; says: string | null } {
  if (read.edit == null || handHeld === undefined) return { editable: false, says: EDIT_UNKNOWN_SAYS };
  if (read.edit.readOnly !== null) return { editable: false, says: read.edit.readOnly };
  if (handHeld !== null) return { editable: false, says: unsaved ? `${handHeld} ${EDIT_KEPT}` : handHeld };
  return { editable: true, says: null };
}

/** What ⌘S in the drawing does: nothing where no save can go now, a move of the keyboard to the message field where the save commits and no message is written, and the save otherwise (E4, E5). */
export function saveKeyDoes(state: { can: boolean; commits: boolean; message: string }): "save" | "field" | null {
  if (!state.can) return null;
  return state.commits && state.message.trim() === "" ? "field" : "save";
}

/**
 * What the head says once the daemon answered a save: the commit made; the
 * daemon's sentence of why nothing was committed, after "Saved."; or, where
 * the save was asked to commit and nothing was committed, that the commit was
 * refused and where the change stands, with git's output as `output`, to be
 * drawn as git printed it (E4 to E7).
 */
export function savedSays(saved: FileSaved, commits: boolean): { says: string; output: string | null } {
  if (saved.commit !== null) return { says: `Saved and committed ${shortCommit(saved.commit)}.`, output: null };
  if (commits) return { says: "Saved, and the commit was refused, so the change stands in the Changes tab's changes not staged.", output: saved.uncommitted };
  return { says: `Saved. ${saved.uncommitted ?? ""}`.trimEnd(), output: null };
}

/** What the head says where the daemon refused a save: its own sentence, or, where the daemon does not know the save, that a restart brings editing (E8, E17). */
export function saveRefusalSays(refusal: { message: string; unknown?: true }): string {
  return refusal.unknown === true ? EDIT_UNKNOWN_SAYS : refusal.message;
}

/** A file's whole text cut for a drawing: whether it opens with a byte order mark, its line break, whether its last line ends with one, and the text between, which the drawing holds. */
export interface FileText {
  bom: boolean;
  lineBreak: "\n" | "\r\n";
  endsWithBreak: boolean;
  body: string;
}

/** Cuts a file's whole text, whose line breaks are all of one kind, for a drawing (E18). A text that holds a `\r\n` breaks its lines with it, and any other with `\n`. */
export function fileTextParts(text: string): FileText {
  const bom = text.startsWith("﻿");
  const rest = bom ? text.slice(1) : text;
  const lineBreak = rest.includes("\r\n") ? "\r\n" : "\n";
  const endsWithBreak = rest.endsWith(lineBreak);
  return { bom, lineBreak, endsWithBreak, body: endsWithBreak ? rest.slice(0, -lineBreak.length) : rest };
}

/** The file's whole text from a drawing's lines, joined with the file's line break, with its byte order mark and its last line's ending as the file held them (E18). */
export function fileTextOf(cut: Omit<FileText, "body">, lines: readonly string[]): string {
  return `${cut.bom ? "﻿" : ""}${lines.join(cut.lineBreak)}${cut.endsWithBreak ? cut.lineBreak : ""}`;
}
