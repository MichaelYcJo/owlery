// How the window shows the text of a setup command, or of the patterns a
// setup copies, that a file of a repository or the person gave, and the
// command of a gate in a work item's view: whole, with a
// visible sign in the place of each character a person could not see. A
// person approves the text itself and not this showing of it, so what a
// client sends back is always the text as the daemon gave it. Like every
// module of this folder, it draws nothing.
import type { SetupCommandFrom } from "../../shared/protocol-work-item";
import { UNSEEN, signOf } from "../../shared/unseen-text";

/** Each character of a setup's text that is signed: one a person cannot see (`shared/unseen-text.ts#UNSEEN`), and every space but the plain one, which a page draws as an empty space. A line break and a tab are drawn as themselves. */
const SIGNED = new RegExp(`${UNSEEN}|(?! )\\p{Zs}`, "gu");

/** A setup's text, or a gate's command, as the window shows it: without the spaces, tabs and line breaks at its ends, and with a sign in the place of each character a person could not see (`SIGNED`), at its ends too. */
export function shownText(text: string): string {
  return text.replace(/^[\n\t ]+|[\n\t ]+$/gu, "").replace(SIGNED, (character) => signOf(character));
}

/** Whether a setup's text holds a character a person could not see, so its showing differs from it by more than the white space at its ends. */
export function holdsUnseen(text: string): boolean {
  return text.search(SIGNED) !== -1;
}

/** What the form and the restore dialog say of a setup that names files to copy, whoever's patterns name them. */
export const COPIES_SAYS = "Copies the ignored files the setup names from the main checkout.";

/** Whose command a new worktree runs, in the window's words: the person's own, or the repository's, which is also the only one a daemon of an earlier build runs. */
export function whoseCommand(from: SetupCommandFrom | undefined): string {
  return from === "person" ? "your setup command" : "the repository's setup command";
}
