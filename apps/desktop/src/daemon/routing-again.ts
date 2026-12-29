// What Owlery wrote into a work item's `routing.md` and no commit holds yet,
// written there again where somebody took the whole file back (#2037): the
// branch's new name, without which no directory names the branch and the work
// item's records are out of reach, and the route and the models the person's
// answers in the batch chose. Both wait for a commit while the file holds a
// change Owlery did not write (`own-routing.ts`), and the shortest way to take
// that change out, `git checkout` of the file, takes Owlery's own out too.
//
// Each writes only over a file that reads as the head's, so no text of
// anybody's goes, and the answers' only while the head holds the very text the
// answer was given over, so no route chosen since goes either. The daemon
// keeps in memory what it wrote (`daemon-word.ts`), so a daemon that started
// since writes none again. The caller holds the worktree's turn.
import { join } from "node:path";
import { ROUTING_FILE } from "./decision-record";
import type { RoutingStands } from "./own-routing";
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

/** What Owlery wrote for the person's answers: the head's text of the routing as they were given, and the text it wrote. */
export interface AnsweredRouting {
  head: string;
  text: string;
}

/** Writes the branch's name into its row again, over what the person's answers wrote where the head, whose text is given, is still the one they were given over. */
export function writesName(worktree: string, file: string, branch: string, head: string | null, wrote: AnsweredRouting | undefined): void {
  const text = wrote !== undefined && wrote.head === head ? wrote.text : (repositoryFileText(file) ?? "");
  writeRecordFile(worktree, file, withBranch(text, branch));
}

/** What the person's answers write over the file as it stands, `routing` giving the text, and undefined where they write nothing there, or where somebody else's change stands in it, which would be written again with them. */
export function answeredRouting(stands: RoutingStands, routing: ((text: string) => string) | undefined): AnsweredRouting | undefined {
  return routing === undefined || stands.is === "none" || stands.is === "other" ? undefined : { head: stands.head, text: routing(stands.text) };
}

/** Writes that text again where the file reads as the head's and the head's is still the one the answers were given over, and says whether it did. */
export function writesAnswers(worktree: string, directory: string, stands: RoutingStands, wrote: AnsweredRouting | undefined): boolean {
  const file = join(directory, ROUTING_FILE);
  if (wrote === undefined || stands.is !== "same" || wrote.head !== stands.head || wrote.text === stands.text || !readsAsHead(file, stands.head)) return false;
  writeRecordFile(worktree, file, wrote.text);
  return true;
}
