// The note of a draft release, composed from the release's changelog
// fragments as git's objects hold them (H3 of #1259). The settle removes
// every fragment before the release's tag, so the tagged tree holds none, and
// each fragment is read at the newest commit of the release's range that holds
// it. The range is the commits the tag reaches and the newest release tag
// reachable from the tag's commit's first parent does not, read with full
// history, since the release's merge into the default branch hides the
// fragments from git's default simplification (`frame/design.md` of #1259, G1
// to G3). The release tag and a squash commit's pull request number are read
// the way the settle reads them (`settle.ts`).
//
// It runs git through the `git` it is given, in the repository's main
// checkout, and runs no `gh`. This module reads no stored state and writes
// none.
import { ROOT } from "../shared/protocol-repository";
import { withheldBeside } from "./release-note-findings";
import { type Withheld, partsTold } from "./withheld-findings";

/** The person's git in the repository's folder: it gives what git printed, and throws a sentence where git did not end well (`release-close-github.ts#releaseGit`). */
export type NoteGit = (args: readonly string[]) => Promise<string>;

/** The note composed for a tag (H1's fields of it): its text, the release tag its range starts after, or null where none is reachable, how many fragments it holds, how many of their parts it leaves out, since they name a finding put off as `exposes`, and one sentence of what could not be read, or null where all read. */
export interface ComposedNote {
  note: string;
  since: string | null;
  fragments: number;
  leftOut: number;
  unread: string | null;
}

/** The pattern of a release tag, as the settle reads one. */
export const RELEASE_TAGS = "v[0-9]*";

/** The pathspec of the changelog fragments: the file `changelog.md` of a directory right under the records root's `threads`. */
export const FRAGMENTS = `:(glob)${ROOT}/threads/*/changelog.md`;

/** A pull request's number at the end of a commit's subject, as a squash merge writes it. */
const PULL_REQUEST = /\(#([1-9][0-9]*)\)$/u;

/** A fragment's path, whose one group is its work item's directory. */
const FRAGMENT = new RegExp(`^${ROOT}/threads/([^/]+)/changelog\\.md$`, "u");

/** The first line of a fragment that names its title. */
const HEADING = /^# Changelog: (.*)$/u;

/** A fragment the range adds: its path, the subject of the commit that added it, and the newest commit of the range that holds it. */
interface Added {
  path: string;
  subject: string;
  newest: string;
}

/**
 * The fragments the range adds, in the order its commits added them, the
 * oldest first, from what `git log -z --format=%x01%H%x02%s --name-status`
 * printed oldest first: each commit opens with `\x01`, its name and its
 * subject, then a status and a path for each file, each ended by a NUL. A
 * fragment added twice keeps its first adding commit, and each fragment's
 * newest commit is the last that added or changed it.
 */
export function addedOf(printed: string): Added[] {
  const added = new Map<string, Added>();
  for (const chunk of printed.split("\x01")) {
    const [head = "", ...rest] = chunk.split("\0");
    const split = head.indexOf("\x02");
    if (split < 0) continue;
    const commit = head.slice(0, split);
    const subject = head.slice(split + 1);
    const fields = rest.map((field, index) => (index === 0 ? field.replace(/^\n/u, "") : field)).filter((field) => field !== "");
    for (let index = 0; index + 1 < fields.length; index += 2) {
      const [status = "", path = ""] = [fields[index], fields[index + 1]];
      if (!FRAGMENT.test(path)) continue;
      const known = added.get(path);
      if (known !== undefined) known.newest = commit;
      else if (status === "A") added.set(path, { path, subject, newest: commit });
    }
  }
  return [...added.values()];
}

/** A fragment's block of the note, which is published, and how many parts of the fragment it leaves out, each of which names a finding of `withheld` (`withheld-findings.ts#partsTold`): a line `#<number>` where the adding commit's subject ends in `(#<number>)`, then its text with the white space at its end removed and a first line `# Changelog: <title>` written `## <Title>`. */
export function blockOf(subject: string, text: string, withheld: Withheld): { block: string; leftOut: number } {
  const number = PULL_REQUEST.exec(subject)?.[1];
  const told = partsTold(text, withheld);
  const [first = "", ...rest] = told.text.trimEnd().split("\n");
  const title = HEADING.exec(first)?.[1];
  const heading = title === undefined ? first : `## ${title.charAt(0).toUpperCase()}${title.slice(1)}`;
  const body = [heading, ...rest].join("\n");
  return { block: number === undefined ? body : `#${number}\n${body}`, leftOut: told.gone };
}

/** A list's names as a sentence joins them: `a`, `a and b`, `a, b and c`. */
function joined(names: readonly string[]): string {
  return names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
}

/** The sentence that names the work items whose fragments do not read. */
function unreadSays(directories: readonly string[]): string {
  return directories.length === 1 ? `The changelog fragment of ${joined(directories)} is no text git can show, so the note leaves it out.` : `The changelog fragments of ${joined(directories)} are no text git can show, so the note leaves them out.`;
}

/** The newest release tag reachable from the commit's first parent, or null where the commit has no parent or none is reachable. */
async function sinceOf(git: NoteGit, commit: string): Promise<string | null> {
  try {
    return (await git(["describe", "--tags", "--abbrev=0", "--match", RELEASE_TAGS, `${commit}^`])).trim() || null;
  } catch {
    return null;
  }
}

/**
 * Composes the note of the tag `tag`, which the clone holds, through `git`.
 * A fragment that is no text git can show is left out and named in
 * `unread`. Where git fails before the fragments are read, the note is
 * empty and `unread` says why. It never rejects.
 */
export async function composeNote(git: NoteGit, tag: string): Promise<ComposedNote> {
  let since: string | null = null;
  try {
    const commit = (await git(["rev-parse", "--verify", `refs/tags/${tag}^{commit}`])).trim();
    since = await sinceOf(git, commit);
    const range = since === null ? [commit] : [`refs/tags/${since}..${commit}`];
    const added = addedOf(await git(["log", "--full-history", "--date-order", "--reverse", "-z", "--format=%x01%H%x02%s", "--name-status", "--diff-filter=AM", ...range, "--", FRAGMENTS]));
    const blocks: string[] = [];
    const unread: string[] = [];
    let leftOut = 0;
    for (const fragment of added) {
      let text: string | null;
      try {
        text = await git(["cat-file", "blob", `${fragment.newest}:${fragment.path}`]);
      } catch {
        text = null;
      }
      // A NUL is git's own sign of a file that is no text.
      if (text === null || text.includes("\0")) unread.push(FRAGMENT.exec(fragment.path)?.[1] ?? fragment.path);
      else {
        const made = blockOf(fragment.subject, text, await withheldBeside(git, fragment.newest, fragment.path));
        blocks.push(made.block);
        leftOut += made.leftOut;
      }
    }
    return { note: blocks.join("\n\n"), since, fragments: blocks.length, leftOut, unread: unread.length === 0 ? null : unreadSays(unread) };
  } catch (error) {
    return { note: "", since, fragments: 0, leftOut: 0, unread: `Owlery could not compose the note: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.` };
  }
}
