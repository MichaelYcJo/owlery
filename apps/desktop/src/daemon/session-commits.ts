// What a stage's session of the daemon's chain did, in commits of its own, to
// the records that no role writes at that stage (#2037): each record the head
// it left holds otherwise than Owlery held it, and the entry the next commit
// of Owlery's gives the head in its place (`given-back.ts#GivenBack`). The
// texts Owlery held while the session ran are `session-record.ts#HeldRecords`'s,
// which reads the worktree, and this module reads git alone. It writes nothing
// but the blobs a commit then names, and makes no commit.
import { posix } from "node:path";
import { FRAME_FOLDER, REFUSALS_FILE } from "./chain/record-names";
import { fileAt } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { QUESTIONS_FILE, answeredRowsAlone } from "./frame-answers";
import { type GivenBack, type TreeEntry, blobOf, entryText, isFileEntry, treeChanges } from "./given-back";

/** The texts Owlery held of a stage's records while its session ran, each null where no file stood and undefined where none could be read. */
export interface HeldTexts {
  isRecord: (path: string) => boolean;
  /** The text at the session's start. */
  began: (path: string) => string | null | undefined;
  /** The text Owlery holds since its last write. */
  holds: (path: string) => string | null | undefined;
  /** Each text Owlery held since its first write after the start. */
  wrote: (path: string) => readonly string[];
}

/** One record a commit of the session's changed. */
export interface CommitEdit {
  path: string;
  became: "made" | "removed" | "changed";
  /** For the record of decisions, whose blocks the decision that tells of the change names: each text of Owlery's the change can be read against, the head's before the session and each it held since, and the text the commit left. Null for every other record, and where either is no text. */
  texts: { before: (string | null)[]; after: string } | null;
  gives: GivenBack;
  /** Whether the worktree held a change of the record before the session that no commit held and that is no write of Owlery's. It is no part of what is given back, and stands in the worktree again. */
  loose: boolean;
}

/**
 * Each record of the work item's `directory` that the commits between `from`,
 * the head the session started on, and `head`, the one it left, changed, with
 * the entry the head is given back. A commit that a later one of the session
 * undid changed nothing, and neither did one that holds a record only as
 * Owlery had written it.
 *
 * Whose the text was that stood in the worktree at the start decides both. The
 * record of decisions and the one of refused calls are Owlery's and the
 * person's there, and the next commit of a stage carries each whole. So is
 * the frame's `questions.md` with the rows of the person's answers alone
 * (`frame-answers.ts#answeredRowsAlone`), and in a pass on a merge of the base
 * each record as Owlery's merge left it, but for a path in `merge.drafts`,
 * which the worktree held uncommitted before that merge. Each of these is
 * given back as Owlery holds it. Every other record is given back as `from`
 * holds it, whatever change of it no commit held. It throws git's words where
 * git cannot say.
 */
export async function committedEdits(worktree: string, directory: string, records: HeldTexts, from: string, head: string, merge: { drafts: readonly string[] } | null = null): Promise<CommitEdit[]> {
  const at = (...parts: string[]): string => posix.join(directory, ...parts.map((part) => part.split("\\").join("/")));
  const [record, questions] = [at(RECORD_FILE), at(FRAME_FOLDER, QUESTIONS_FILE)];
  const ownAtStart = async (path: string): Promise<boolean> => {
    if (merge !== null) return !merge.drafts.includes(path);
    if (path !== questions) return [record, at(REFUSALS_FILE)].includes(path);
    try {
      return answeredRowsAlone(await fileAt(worktree, from, questions), records.began(questions) ?? "", await fileAt(worktree, from, record), records.began(record) ?? "");
    } catch {
      // Rows that do not read are no answer of the person's.
      return false;
    }
  };
  const blob = async (path: string, text: string | null): Promise<string | null> => (text === null ? null : blobOf(worktree, path, text));
  const edits: CommitEdit[] = [];
  for (const { path, was, now } of await treeChanges(worktree, from, head, directory)) {
    // What a file may be run as is no text of a record.
    if (!records.isRecord(path) || (was !== null && now !== null && isFileEntry(was) && isFileEntry(now) && was.blob === now.blob)) continue;
    const [own, began, holds] = [await ownAtStart(path), records.began(path), records.holds(path)];
    const texts = [...(own && began !== undefined ? [began] : []), ...records.wrote(path)];
    const blobs = await Promise.all(texts.map((text) => blob(path, text)));
    if ((now === null || isFileEntry(now)) && blobs.includes(now?.blob ?? null)) continue;
    const given = own && holds !== undefined ? await blob(path, holds) : null;
    const entry = own && holds !== undefined ? (given === null ? null : { mode: was !== null && isFileEntry(was) ? was.mode : "100644", blob: given }) : was;
    const text = async (each: TreeEntry | null): Promise<string | null> => (each === null || !isFileEntry(each) ? null : entryText(worktree, each).catch(() => null));
    const after = path === record ? await text(now) : null;
    edits.push({ path, became: was === null ? "made" : now === null ? "removed" : "changed", texts: after === null ? null : { before: [await text(was), ...texts], after }, gives: { path, entry, left: now }, loose: !own && began !== undefined && (await blob(path, began)) !== (was?.blob ?? null) });
  }
  return edits;
}
