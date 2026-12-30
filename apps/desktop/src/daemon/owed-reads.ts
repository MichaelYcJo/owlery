// What the daemon last read of what each work item owes a commit of: the
// words of the person's that its record holds and the record at the
// worktree's HEAD does not, and the branch's new name where the `routing.md`
// HEAD holds names another branch. The word's subject
// (`daemon-word.ts#WordSubject`) has it read, and commits what is owed: the
// tries of that commit, the pass over them and the worktree's turn stand
// there. The tree is the store of both: what stands here is what the last read
// found, and a daemon that starts reads it again.
//
// It also writes the branch's new name into `routing.md` again where somebody
// took it out before its commit, since only what was read of that file says
// where it stands once no directory names the branch (`routing-again.ts`).
import { join, relative } from "node:path";
import { fileAt } from "./commit-reads";
import { RECORD_FILE, ROUTING_FILE, workItemDirectory } from "./decision-record";
import { type OwedWords, holdsWords, mergeWords, owedWords, readDecisionRecord } from "./decision-record-text";
import type { Held } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { readsAsHead, writesName } from "./routing-again";
import { nameOwed, owedCount } from "./word-commit";
import { whyNoCommit } from "./worktree-stands";

/** The text of a file of a work item's directory, or null where the work item has no directory, where no such file stands and where it cannot be read. */
export function textIn(directory: string | null, file: string): string | null {
  try {
    return directory === null ? null : repositoryFileText(join(directory, file));
  } catch {
    return null;
  }
}

/** The words of the person's that a merge they gave Owlery waits for the commit of (`decision-record-text.ts#mergeWords`). */
export type MergeWords = ReturnType<typeof mergeWords>;

/** What the daemon last read of the person's words in a work item's record that no commit holds: the record's text and the branch's head it asked git at, what was owed there, and which of it a merge waits for. */
interface OwedRead {
  text: string;
  head: string | null;
  words: OwedWords;
  merge: MergeWords;
}

/** What the daemon last read of the branch's name in the `routing.md` of a work item's directory: the text the worktree holds and the branch's head it asked git at, whether the name was owed there (`word-commit.ts#nameOwed`), and the file, with the head's text of it. */
interface NameRead {
  file: string;
  committed: string | null;
  text: string;
  head: string | null;
  owed: boolean;
}

/** What a work item owes a commit of: the words of the person's its record owes, none where the branch's new name alone is owed, and the text of what the commit holds (`owedTexts`), which a try that fails keeps. */
export interface Owed {
  words: OwedWords;
  text: string;
}

/** The words of a work item that owes its branch's new name alone. */
export const NO_WORDS: OwedWords = { reversed: [], answered: [], taken: [] };

/** The texts of the files a commit of what is owed is made for, as one: the record's where a word is owed, and null otherwise, and the routing's, whose change by somebody else holds either back until it is taken out (`daemon-word.ts#WordSubject.routingCarried`). */
export function owedTexts(record: string | null, routing: string | null): string {
  return JSON.stringify([record, routing]);
}

/** What was last read of what each work item owes, by its id. `headOf` gives the branch's head as the daemon last read it, or null where it read none. */
export class OwedReads {
  private readonly words = new Map<number, OwedRead>();
  private readonly names = new Map<number, NameRead>();

  constructor(private readonly headOf: (workItemId: number) => string | null) {}

  /**
   * Reads which words of the person's the work item's record in its
   * worktree holds that the record at the worktree's HEAD does not
   * (`decision-record-text.ts#owedWords`), and whether the `routing.md` HEAD
   * holds names another branch than the work item's
   * (`word-commit.ts#nameOwed`), keeps both readings, and gives what is owed,
   * or null where neither is. Git is asked for the routing where the
   * worktree holds one the daemon can read, and, unless `fresh`, only where
   * its text or the branch's head is another than when it last asked. Git is
   * asked for the record only where the
   * record holds a decision that stands `reversed`, a question that stands
   * `answered` or a step that stands `taken`, and, unless `fresh`, only where the record's text or
   * the branch's head, as the daemon last read it, is another than when it
   * last asked. A file that cannot be read owes nothing, as a work item
   * with no directory of its own does.
   */
  async read({ item }: Held, fresh: boolean): Promise<Owed | null> {
    const { id, worktree, branch } = item;
    // Both files are read with the branch in one turn of the daemon's thread, so a rename that writes the routing while git answers is met by the next read, at another text.
    const directory = workItemDirectory(worktree, branch);
    const text = textIn(directory, RECORD_FILE);
    const routing = textIn(directory, ROUTING_FILE);
    const head = this.headOf(id);
    const committed = (file: string): Promise<string | null> => fileAt(worktree, "HEAD", relative(worktree, join(directory ?? worktree, file)));
    let read: OwedRead | undefined;
    const record = readDecisionRecord(text ?? "");
    if (text !== null && holdsWords(record)) {
      read = this.words.get(id);
      if (fresh || read?.text !== text || read.head !== head) {
        const words = owedWords(await committed(RECORD_FILE), text);
        read = { text, head, words, merge: mergeWords(record.steps, words) };
        this.words.set(id, read);
      }
    } else {
      this.words.delete(id);
    }
    let name: NameRead | undefined;
    if (routing !== null) {
      name = this.names.get(id);
      if (fresh || name?.text !== routing || name.head !== head) {
        const atHead = await committed(ROUTING_FILE);
        name = { file: join(directory ?? worktree, ROUTING_FILE), committed: atHead, text: routing, head, owed: nameOwed(atHead, branch) };
        this.names.set(id, name);
      }
    } else if (!this.nameTakenOut(item)) {
      this.names.delete(id);
    }
    const words = read !== undefined && owedCount(read.words) > 0 ? read : null;
    return words === null && name?.owed !== true ? null : { words: words?.words ?? NO_WORDS, text: owedTexts(words?.text ?? null, routing) };
  }

  /** The words of the person's in the work item's record that no commit holds, as last read, and none where nothing was. */
  wordsOf(workItemId: number): OwedWords {
    return this.words.get(workItemId)?.words ?? NO_WORDS;
  }

  /** Those of them that a merge the person gave Owlery waits for, by the rule that merge is judged by (`pull-request-watch.ts#unreadBeforeMerge`). */
  mergeWordsOf(workItemId: number): MergeWords {
    return this.words.get(workItemId)?.merge ?? NO_WORDS;
  }

  /** Whether the daemon last read a word of the person's in the work item's record that no commit holds. */
  owesWord(workItemId: number): boolean {
    return owedCount(this.wordsOf(workItemId)) > 0;
  }

  /** Whether the daemon last read that the `routing.md` HEAD holds names another branch than the work item's. */
  owesName(workItemId: number): boolean {
    return this.names.get(workItemId)?.owed === true;
  }

  /** Whether the work item owes a commit: of a word of the person's, or of its branch's new name. */
  owes(workItemId: number): boolean {
    return this.owesWord(workItemId) || this.owesName(workItemId);
  }

  /** Whether the file that a commit of the branch's new name waited for reads as the head's again, so that no directory names the branch (`routing-again.ts`). */
  nameTakenOut(item: Held["item"]): boolean {
    return this.takenOut(item) !== null;
  }

  /** Writes the branch's new name into that file again, where the worktree takes a commit. It throws why it does not, and does nothing where nobody took the name out. */
  async writeNameAgain(item: Held["item"]): Promise<void> {
    if (!this.nameTakenOut(item)) return;
    const { worktree, branch } = item;
    const why = branch === null ? null : await whyNoCommit(worktree, branch);
    if (why !== null) throw new Error(why);
    // The file and the name are read again once git has answered.
    const read = this.takenOut(item);
    if (read !== null && item.branch !== null) writesName(worktree, read.file, item.branch);
  }

  /** What was read of the file the branch's new name was taken out of, or null where nobody took it out. */
  private takenOut({ id, worktree, branch }: Held["item"]): NameRead | null {
    const read = this.names.get(id);
    return read?.owed === true && workItemDirectory(worktree, branch) === null && readsAsHead(read.file, read.committed) ? read : null;
  }
}
