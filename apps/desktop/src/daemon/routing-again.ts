// What Owlery wrote into a work item's `routing.md` and no commit holds yet,
// written there again where somebody took the whole file back (#2037): the
// branch's new name, without which no directory names the branch and the work
// item's records are out of reach, and the route and the models the person's
// answers in the batch chose. Both wait for a commit while the file holds a
// change Owlery did not write (`own-routing.ts`), and the shortest way to take
// that change out, `git checkout` of the file, takes Owlery's own out too.
//
// Each is written only over a file that reads as the head's, so no text of
// anybody's goes. The name always is, since the branch bears it. What the
// answers wrote is, only while it is the person's last word on the route:
// - The daemon last saw the file hold somebody else's change. Over a file that
//   held Owlery's own alone, the person took that back.
// - The head holds the text the answers were given over, so no route committed
//   since goes.
// - The record holds the same answers.
// A change of the route in the view that waits is the later word, so its
// commit is made over what the answers wrote, and until then the file is left.
//
// The daemon keeps this in memory, so a daemon that started since writes none
// again. The caller holds the worktree's turn where it writes.
import { dirname, join } from "node:path";
import { RECORD_FILE } from "./decision-record";
import { type RoutingStands, answersMove, answersOf } from "./own-routing";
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

/** Writes the branch's name into its row again, over what the person's answers wrote where that is given (`AnsweredRoutings.again`). */
export function writesName(worktree: string, file: string, branch: string, again: string | null): void {
  writeRecordFile(worktree, file, withBranch(again ?? repositoryFileText(file) ?? "", branch), (stood) => withBranch(stood ?? "", branch));
}

/** What the record beside the routing answers of the route and the models, as one text, or null where it cannot be read. */
function answersBeside(file: string): string | null {
  try {
    return JSON.stringify(answersOf(repositoryFileText(join(dirname(file), RECORD_FILE))));
  } catch {
    return null;
  }
}

/** The rewrite of a routing the person's answers make, where they make one, and the act that keeps what it wrote, once the record holds the answers. */
export interface Rewritten {
  routing?: (text: string) => string;
  keeps?: () => void;
}

/** The routing as the person's answers in the batch wrote it, by the work item's id, while no commit holds it: the head's text they were given over, the text with them, the answers the record held then, and whether the file last held somebody else's change beside them. */
export class AnsweredRoutings {
  private readonly kept = new Map<number, { head: string; text: string; answers: string | null; beside: boolean }>();

  /** The rewrite `routing` of the person's answers over a file that held `stands`, `route` the route they name, or null, and `viewed` as `own-routing.ts#ownRouting` has it. A model answered once the whole file was taken back, and before the next try of a commit, goes over what the earlier answers wrote there. */
  rewritten(id: number, file: string, stands: RoutingStands, routing: ((text: string) => string) | undefined, route: string | null, viewed: boolean): Rewritten {
    const held = stands.is === "same" && route === null && !viewed ? stands.text : null;
    const again = held === null ? null : this.again(id, file);
    const over = again === null || routing === undefined ? routing : (text: string) => routing(text === held ? again : text);
    return { ...(over === undefined ? {} : { routing: over }), keeps: () => this.keep(id, file, stands, over, route) };
  }

  /** Keeps what the person's answers wrote. Over somebody else's change their rewrite is made on what earlier answers wrote, and nothing is kept where that does not hold the route. */
  private keep(id: number, file: string, stands: RoutingStands, routing: ((text: string) => string) | undefined, route: string | null): void {
    const earlier = this.kept.get(id);
    this.kept.delete(id);
    if (stands.is === "none") return;
    const base = stands.is !== "other" ? stands.text : earlier?.head === stands.head ? earlier.text : null;
    if (base === null) return;
    const text = routing === undefined ? base : routing(base);
    if (!answersMove(text, text, { route, models: [] })) this.kept.set(id, { head: stands.head, text, answers: answersBeside(file), beside: stands.is === "other" });
  }

  /** Takes what a commit found the file to hold: whether somebody else's change stands there now, and nothing is kept past a commit that changed the file. */
  looks(id: number, stands: RoutingStands): void {
    const kept = this.kept.get(id);
    if (kept === undefined || stands.is === "none") return;
    if (stands.head !== kept.head) this.kept.delete(id);
    else if (stands.is !== "same") kept.beside = stands.is === "other";
  }

  /** The text the answers wrote, where somebody took the whole file back and it is still the person's word (the module's comment), and null otherwise. */
  again(id: number, file: string): string | null {
    const kept = this.kept.get(id);
    return kept !== undefined && kept.beside && kept.text !== kept.head && readsAsHead(file, kept.head) && answersBeside(file) === kept.answers ? kept.text : null;
  }

  /** Writes that text into the file, which holds `stands`, and says whether it did. */
  writes(id: number, worktree: string, file: string, stands: RoutingStands): boolean {
    const again = stands.is === "same" ? this.again(id, file) : null;
    if (again !== null) writeRecordFile(worktree, file, again);
    return again !== null;
  }
}
