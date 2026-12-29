// What Owlery wrote into a work item's `routing.md` and no commit holds yet,
// written there again where somebody took the whole file back (#2037): the
// branch's new name, without which no directory names the branch and the work
// item's records are out of reach, and the route and the models the person's
// answers in the batch chose. Both wait for a commit while the file holds a
// change Owlery did not write (`own-routing.ts`), and the shortest way to take
// that change out, `git checkout` of the file, takes Owlery's own out too.
//
// Neither is kept beside the records. The name is the branch's. What an answer
// chose stands in the record, so `answersAgain` reads at each commit whether it
// is still owed there and makes it again. The one thing no file says is why
// somebody took the file back, and the last failed try of the commit tells it.
import { join, relative } from "node:path";
import { fileAt } from "./commit-reads";
import { RECORD_FILE, ROUTING_FILE } from "./decision-record";
import { owedWords } from "./decision-record-text";
import { type RoutingStands, type SetAnswers, answersOf, notOwnSays } from "./own-routing";
import { writeRecordFile } from "./record-writer";
import { repositoryFileText } from "./repository-file";
import { withBranch } from "./routing-declaration";
import type { WordTries } from "./word-tries";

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

/**
 * The text of a routing that holds `stands` with the route and the models of
 * the person's answers written into it again, or null where nothing is owed
 * there. It is owed while all of these hold:
 *
 * - The last try of the commit, `tried`, was refused over somebody else's
 *   change of the file, which stands there no more, so the file was taken back
 *   for that change. After any other refusal the file held Owlery's own alone,
 *   and taking it back takes back the route itself.
 * - The head's routing is the one that try met. One committed since, by hand
 *   or for a change of the route in the view, is the later word.
 * - The record answers a question that sets the route or a model, and the
 *   head's record does not. A commit that holds the answer ends it.
 *
 * `rewrites` gives the rewrite those answers make of the file as it stands
 * (`daemon-route.ts#RouteSubject.reroutingOf`), or undefined where it holds
 * the route already. A change of the route in the view that waits is the later
 * word too, which each caller asks for itself.
 */
export async function answersAgain(worktree: string, directory: string, stands: RoutingStands, tried: Pick<WordTries, "said" | "head"> | undefined, rewrites: (answers: SetAnswers) => Promise<((text: string) => string) | undefined>): Promise<string | null> {
  if (stands.is === "none" || stands.is === "other" || tried === undefined || tried.head === null || tried.said !== notOwnSays(worktree, directory)) return null;
  const at = (commit: string, file: string): Promise<string | null> => fileAt(worktree, commit, relative(worktree, join(directory, file)));
  if ((await at(tried.head, ROUTING_FILE)) !== stands.head) return null;
  const record = repositoryFileText(join(directory, RECORD_FILE));
  if (record === null) return null;
  const answers = answersOf(record, owedWords(await at("HEAD", RECORD_FILE), record).answered);
  if (answers.route === null && answers.models.length === 0) return null;
  return (await rewrites(answers))?.(stands.text) ?? null;
}

/** Writes that text into the file, and gives true. It throws that the file holds another's change where it holds another text than `stands` by now. */
export function writesAnswers(worktree: string, directory: string, stands: RoutingStands, again: string): true {
  const file = join(directory, ROUTING_FILE);
  if (stands.is === "none" || repositoryFileText(file) !== stands.text) throw new Error(notOwnSays(worktree, directory));
  writeRecordFile(worktree, file, again);
  return true;
}
