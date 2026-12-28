// Which issues a pull request's description closes, as GitHub reads one that
// merges into the default branch (issue #2063's `frame/design.md` H3). GitHub
// reads none of a pull request into another branch, so the release's pull
// request carries them (`release-close.ts#pullRequestBody`), and a build that
// waits for an issue reads them itself (`issue-done.ts#issuePageOf`).
//
// `quiet-text.ts` says what a closing word before a reference is (`CLOSING`)
// and which characters are certainly prose (`placesOf`). It reads no file.
import { ADDRESS, CLOSING, PROSE, TARGET, placesOf } from "./quiet-text";

/**
 * The issues of `repository`, as `<owner>/<name>` whatever its case, that a
 * description closes, ascending and once each: `close`, `closes`, `closed`,
 * `fix`, `fixes`, `fixed`, `resolve`, `resolves` or `resolved`, in any case,
 * and after it `#<number>`, `<owner>/<name>#<number>`, `GH-<number>`, the
 * issue's address on `github.com`, or a link with a text that leads there. Of
 * a list it reads the first alone. A quoted line closes as any other does.
 *
 * It reads none in code, in a comment or in a link's words, those of a bare
 * address and a mention among them, and none where it
 * is not certain that GitHub reads prose. An issue left open so costs a
 * person a press, and one closed by mistake is lost from the list.
 */
export function closingIssues(description: string, repository: string): number[] {
  const own = repository.toLowerCase();
  // GitHub's renderer reads an address whose scheme or host holds a capital as no issue's.
  const closings = [...description.matchAll(CLOSING)].filter(({ 0: closing, groups = {} }) => (groups.named ?? groups.of ?? own).toLowerCase() === own && (groups.of === undefined || closing.includes("https://github.com/")));
  if (closings.length === 0) return [];
  const places = placesOf(description);
  const stands = (from: number, to: number, place: number): boolean => places.subarray(from, to).every((each) => each === place);
  const found = new Set<number>();
  for (const { index, 0: closing, groups = {} } of closings) {
    const end = index + closing.length;
    const { link, number, issue } = groups;
    // A link's words may be anything. What stands before them is the word and its blanks, and what stands behind them the target.
    const words = link === undefined ? closing.length : closing.indexOf("[") + 1;
    const address = issue === undefined ? closing.length : closing.lastIndexOf("https://");
    // The address ends with the number, or it is another page's.
    const whole = issue === undefined || (link === undefined ? places[end] !== ADDRESS : /[\s)]/u.test(description.charAt(end)));
    if (whole && stands(index, index + Math.min(words, address), PROSE) && stands(index + address, end, link === undefined ? ADDRESS : TARGET)) found.add(Number(number ?? issue));
  }
  return [...found].sort((a, b) => a - b);
}
