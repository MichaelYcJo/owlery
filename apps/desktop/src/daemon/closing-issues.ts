// Which issues a pull request's description closes, as GitHub reads one that
// merges into the default branch (issue #2063's `frame/design.md` H3). GitHub
// reads none of a pull request into another branch, so the release's pull
// request carries them (`release-close.ts#pullRequestBody`), and a build that
// waits for an issue reads them itself (`issue-done.ts#issuePageOf`). The
// message of a merge closes these alone (`merge-message.ts`).
//
// `quiet-text.ts` says what a closing word before a reference is (`CLOSING`)
// and which characters are certainly prose (`placesOf`). It reads no file.
import { ADDRESS, CLOSING, PROSE, TARGET, issueName, placesOf } from "./quiet-text";

/**
 * The issues a description closes, of whichever repository, each as
 * `quiet-text.ts#issueName` gives it and in the description's order. A
 * reference that names no repository is of `repository`, as
 * `<owner>/<name>`. A closing is `close`, `closes`, `closed`,
 * `fix`, `fixes`, `fixed`, `resolve`, `resolves` or `resolved`, in any case,
 * and after it `#<number>`, `<owner>/<name>#<number>`, `GH-<number>`, the
 * issue's address on `github.com`, or a link with a text that leads there. Of
 * a list it reads the first alone. A quoted line closes as any other does.
 *
 * It reads none in code, in a comment or in a link's words, those of a bare
 * address and a mention among them, and none where it is not certain that
 * GitHub reads prose. An issue left open so costs a person a press, and one
 * closed by mistake is lost from the list.
 */
export function issuesClosed(description: string, repository: string): Set<string> {
  // GitHub's renderer reads an address whose scheme or host holds a capital as no issue's.
  const closings = [...description.matchAll(CLOSING)].filter(({ 0: closing, groups = {} }) => groups.of === undefined || closing.includes("https://github.com/"));
  const found = new Set<string>();
  if (closings.length === 0) return found;
  const places = placesOf(description);
  const stands = (from: number, to: number, place: number): boolean => places.subarray(from, to).every((each) => each === place);
  for (const { index, 0: closing, groups = {} } of closings) {
    const end = index + closing.length;
    const { named, of, link, number, issue } = groups;
    // A link's words may be anything. What stands before them is the word and its blanks, and what stands behind them the target.
    const words = link === undefined ? closing.length : closing.indexOf("[") + 1;
    const address = issue === undefined ? closing.length : closing.lastIndexOf("https://");
    // The address ends with the number, or it is another page's.
    const whole = issue === undefined || (link === undefined ? places[end] !== ADDRESS : /[\s)]/u.test(description.charAt(end)));
    if (whole && stands(index, index + Math.min(words, address), PROSE) && stands(index + address, end, link === undefined ? ADDRESS : TARGET)) found.add(issueName({ repository: named ?? of ?? repository, number: Number(number ?? issue) }));
  }
  return found;
}

/** The numbers of the issues of `repository`, whatever its case, that a description closes (`issuesClosed`), ascending and once each (H3). */
export function closingIssues(description: string, repository: string): number[] {
  const own = issueName({ repository, number: 0 }).slice(0, -1);
  return [...issuesClosed(description, repository)].flatMap((issue) => (issue.startsWith(own) ? [Number(issue.slice(own.length))] : [])).sort((a, b) => a - b);
}
