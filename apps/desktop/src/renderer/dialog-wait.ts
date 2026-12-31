// What a dialog says while the daemon has not answered its request: that
// Owlery first finishes what the act has to wait for, and that the act then
// follows. The daemon says nothing of its wait, so the window writes the
// words by its own clock, and the words also fit an act that takes long by
// itself. ./dialog begins a wait at a dialog's press and ends it at the
// answer, and at the dialog's next opening.

/** How long a dialog waits for the daemon's answer before it says so, in milliseconds. An answer that comes sooner shows no such words. */
export const WAIT_SAYS_MS = 1000;

/** What a dialog's act does, as its words name it: the act with what it is done to, and the act by its noun. */
export interface WaitingAct {
  does: string;
  act: string;
}

/** The acts whose dialogs say that they wait: each waits for the changes of its repository, and all but the removal of a repository whose work items stay on disk for a worktree's turn. */
export const WAITING_ACTS = {
  rename: { does: "renames the work item", act: "rename" },
  archive: { does: "archives the work item", act: "archive" },
  delete: { does: "deletes the work item", act: "delete" },
  remove: { does: "removes the repository", act: "removal" },
} as const satisfies Record<string, WaitingAct>;

/** What a dialog says of an act the daemon has not answered: that it waits and then follows, that closing the dialog does not take it back, and where a refusal then stands. */
export function waitSays({ does, act }: WaitingAct): string {
  return `Owlery first finishes what the ${act} has to wait for, such as a commit under way, and then ${does}. "Cancel" only closes this dialog and does not take the ${act} back. If you close it and the ${act} is refused, the status line says why.`;
}

/** The words of one dialog's wait: `begins` at its press, and `ends` at the answer. */
export interface DialogWait {
  begins: () => void;
  ends: () => void;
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
  return { begins, ends };
}
