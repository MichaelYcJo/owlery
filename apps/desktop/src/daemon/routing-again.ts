// The branch's new name, which Owlery wrote into a work item's `routing.md` and
// no commit holds yet, written there again where somebody took the whole file
// back (#2037). It waits for a commit while the file holds a change Owlery did
// not write (`own-routing.ts`), and the shortest way to take that change out,
// `git checkout` of the file, takes the name out too. No directory names the
// branch then, and the work item's records are out of reach.
//
// It is written only over a file that reads as the head's, so no text of
// anybody's goes. The daemon keeps in memory which file it was
// (`daemon-word.ts`), so a daemon that started since writes none again. The
// caller holds the worktree's turn.
import { writeRecordFile } from "./record-writer";
import { repositoryFileText } from "./repository-file";
import { withBranch } from "./routing-declaration";

/** Whether the file reads as the text the head holds of it, whatever line ends the checkout gives it. */
export function readsAsHead(file: string, head: string | null): boolean {
  const lines = (text: string | null): string | undefined => text?.replaceAll("\r\n", "\n");
  try {
    return head !== null && lines(repositoryFileText(file)) === lines(head);
  } catch {
    return false;
  }
}

/** Writes the branch's name into its row again. */
export function writesName(worktree: string, file: string, branch: string): void {
  writeRecordFile(worktree, file, withBranch(repositoryFileText(file) ?? "", branch), (stood) => withBranch(stood ?? "", branch));
}
