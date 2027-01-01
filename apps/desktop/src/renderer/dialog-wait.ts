// What a dialog says while the daemon has not answered its request: that
// Owlery first finishes what is under way, and that the act then follows. The
// daemon says nothing of its wait, so the window writes the words by its own
// clock, and the words also fit an act that takes long by itself. ./dialog
// begins a wait at a dialog's press and ends it at the answer, and at the
// dialog's next opening.

/** How long a dialog waits for the daemon's answer before it says so, in milliseconds. An answer that comes sooner shows no such words. */
export const WAIT_SAYS_MS = 1000;

/** What a dialog's act does, as its words name it: the act with what it is done to, and the act by its noun. */
export interface WaitingAct {
  does: string;
  act: string;
}

/** The acts whose dialogs say that they wait. A rename of the branch, an archive that removes the folder, a delete and a removal wait for the changes of their repository, and all but a removal that keeps the work items on disk for a worktree's turn. A rename of the name alone waits only behind an earlier rename of the branch, and an archive that keeps the folder for neither. */
export const WAITING_ACTS = {
  rename: { does: "renames the work item", act: "rename" },
  archive: { does: "archives the work item", act: "archive" },
  delete: { does: "deletes the work item", act: "delete" },
  remove: { does: "removes the repository", act: "removal" },
} as const satisfies Record<string, WaitingAct>;

/** What a dialog says of an act the daemon has not answered: that it waits and then follows, that closing the dialog does not take it back, and where a refusal then stands. The dialog keeps room for three lines over its buttons from its opening on (./index.html, `dialog .ends`), which these words fill. */
export function waitSays({ does, act }: WaitingAct): string {
  return `Owlery first finishes what is under way, such as a commit, and then ${does}. "Cancel" does not take the ${act} back: a refusal then stands in the status line.`;
}

/** What the status line says of an act that was refused once its dialog was closed: which act, and the work item or the repository it was asked of, since the answer can come minutes after the press. */
export function refusedSays({ act }: WaitingAct, name: string, refusal: string): string {
  return `The ${act} of "${name}": ${refusal}`;
}

/** The words of one dialog's wait: `begins` at its press, `ends` at the answer, and `refused` for a refusal that finds the dialog closed. */
export interface DialogWait {
  begins: () => void;
  ends: () => void;
  refused: (name: string, refusal: string) => string;
}

/** The wait of a dialog that writes its words into `place`, which holds nothing until they are due. */
export function dialogWait(place: { textContent: string | null }, act: WaitingAct): DialogWait {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const ends = (): void => {
    clearTimeout(timer);
    timer = undefined;
    place.textContent = "";
  };
  const begins = (): void => {
    ends();
    timer = setTimeout(() => (place.textContent = waitSays(act)), WAIT_SAYS_MS);
  };
  return { begins, ends, refused: (name, refusal) => refusedSays(act, name, refusal) };
}
