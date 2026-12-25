// How the window shows the text of a setup command, or of the patterns a
// setup copies, that a file of a repository or the person gave, and the
// command of a gate in a work item's view: whole, with a
// visible sign in the place of each character a person could not see. A
// person approves the text itself and not this showing of it, so what a
// client sends back is always the text as the daemon gave it. Like every
// module of this folder, it draws nothing.
import type { SetupCommandFrom } from "../../shared/protocol-work-item";

/**
 * The characters a page draws as nothing, as an empty space or by turning the
 * order of the text beside them: the controls, the marks of direction and of
 * no width, the characters with no glyph of their own, every space but the
 * plain one, and the blank Braille cell. A line break and a tab are drawn as
 * themselves.
 */
const UNSEEN = /(?![\n\t ])[\p{C}\p{Z}\p{Default_Ignorable_Code_Point}⠀]/gu;

/** The sign of a character a person could not see: its code point, as `⟨U+202E⟩`. */
function signOf(character: string): string {
  return `⟨U+${(character.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}⟩`;
}

/** A setup's text, or a gate's command, as the window shows it: without the spaces, tabs and line breaks at its ends, and with a sign in the place of each character a person could not see (`UNSEEN`), at its ends too. */
export function shownText(text: string): string {
  return text.replace(/^[\n\t ]+|[\n\t ]+$/gu, "").replace(UNSEEN, signOf);
}

/** Whether a setup's text holds a character a person could not see, so its showing differs from it by more than the white space at its ends. */
export function holdsUnseen(text: string): boolean {
  return text.search(UNSEEN) !== -1;
}

/** What the form and the restore dialog say of a setup that names files to copy, whoever's patterns name them. */
export const COPIES_SAYS = "Copies the ignored files the setup names from the main checkout.";

/** Whose command a new worktree runs, in the window's words: the person's own, or the repository's, which is also the only one a daemon of an earlier build runs. */
export function whoseCommand(from: SetupCommandFrom | undefined): string {
  return from === "person" ? "your setup command" : "the repository's setup command";
}
