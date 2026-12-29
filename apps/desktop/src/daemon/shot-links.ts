// The screenshots' links of a pull request's body, one subject of the daemon:
// the files git carries at a commit under a work item's `screenshots/`, the
// section of the body that links each of them, between its two marker lines,
// and the count that refuses a body which leaves one of them without its
// link. `github.ts` puts the section into the bodies it composes and
// rewrites, and the pull request stage
// (`daemon-pull-request-stage.ts#PullRequestStage.runPullRequest`) and the chain
// command's `body` (`chain-command-stages.ts#body`) count the body before they
// send or write it. `docs/design.md` *A pull request that changes the window
// carries its screenshots* states the rule.
//
// A link is the form the pull request check counts
// (`pr-check/lib/shots.py#LINK`), and the count reads the links of a body as
// that check reads them, so the two find the same links in one body. A text
// that names a shot in another form, a short commit or an address among them,
// is no link: what its writer meant is a reader's judgment, and the count
// names the file.
import { git } from "./worktree-git";

/** The folder under a work item's directory that holds its screenshots. */
export const SHOTS_FOLDER = "screenshots";

/** The line that opens a body's section of the screenshots' links, alone on its line, as `github.ts#markerOf` reads a marker line. */
export const SHOTS_OPEN = "<!-- owlery:shots -->";

/** The line that closes a body's section of the screenshots' links. */
export const SHOTS_CLOSE = "<!-- /owlery:shots -->";

/**
 * The characters Python's `re` reads as `\s` in a text, which the check's
 * pattern keeps out of a link's path. JavaScript's `\s` holds another set:
 * it holds U+FEFF, which Python's does not, and lacks U+001C to U+001F and
 * U+0085, which Python's holds, so the class is spelled out here.
 */
const PYTHON_SPACE = "\\t\\n\\v\\f\\r\\x1c-\\x20\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000";

/**
 * One link of the form the count reads: `![`, an alt text of any characters
 * but `[`, `]` and a line ending, `](../blob/`, a commit of forty characters
 * each of `0-9a-f`, `/`, a path of one or more characters that are no white
 * space as Python reads it and none of `(`, `)` and `?`, then `?raw=true)`.
 * No group crosses a line.
 */
const LINK = new RegExp(`!\\[[^\\[\\]\\r\\n]*\\]\\(\\.\\./blob/(?<commit>[0-9a-f]{40})/(?<path>[^${PYTHON_SPACE}()?]+)\\?raw=true\\)`, "gu");

/** The bytes a link writes as themselves; every other byte of a path's UTF-8 it writes as `%XX`. */
const KEPT_BYTE = /^[A-Za-z0-9\-._~/]$/u;

/** One `%XX` of a link's path, either case. */
const ESCAPE = /^%[0-9A-Fa-f]{2}/u;

/** A path as a link writes it: each byte of its UTF-8 that is not an ASCII letter, a digit, `-`, `.`, `_`, `~` or `/` as `%XX`, in capitals. */
export function linkPath(path: string): string {
  return [...Buffer.from(path, "utf8")].map((byte) => (KEPT_BYTE.test(String.fromCharCode(byte)) ? String.fromCharCode(byte) : `%${byte.toString(16).toUpperCase().padStart(2, "0")}`)).join("");
}

/**
 * A link's path read as Python's `urllib.parse.unquote` reads it with strict
 * UTF-8: each `%XX` is a byte, every other character stands for its own
 * UTF-8, and the bytes are read as UTF-8, a byte order mark at their start
 * kept. A `%` that two hexadecimal digits do not follow stays as it is. Null
 * where the bytes are no UTF-8, since such a path names no file.
 */
function decodedPath(raw: string): string | null {
  const bytes: number[] = [];
  for (let at = 0; at < raw.length; ) {
    const escape = ESCAPE.exec(raw.slice(at, at + 3));
    if (escape !== null) {
      bytes.push(Number.parseInt(raw.slice(at + 1, at + 3), 16));
      at += 3;
      continue;
    }
    const character = String.fromCodePoint(raw.codePointAt(at) ?? 0);
    bytes.push(...Buffer.from(character, "utf8"));
    at += character.length;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(Uint8Array.from(bytes));
  } catch {
    return null;
  }
}

/** One link to the file at `path`, from the repository's top, at `commit`, with the alt text given, cut of `[`, `]` and line endings. */
export function shotLink(commit: string, path: string, alt: string): string {
  return `![${alt.replace(/[[\]\r\n]/gu, "")}](../blob/${commit}/${linkPath(path)}?raw=true)`;
}

/** Every link of a text, each path read as `decodedPath` reads it, with the commits its links name, each once, in the order the text names them. A path that is no UTF-8 is no file's. */
export function linksOf(text: string): Map<string, string[]> {
  const found = new Map<string, string[]>();
  for (const match of text.matchAll(LINK)) {
    const { commit = "", path: raw = "" } = match.groups ?? {};
    const path = decodedPath(raw);
    if (path === null) continue;
    const commits = found.get(path) ?? [];
    if (!commits.includes(commit)) commits.push(commit);
    found.set(path, commits);
  }
  return found;
}

/** The folder of a work item's screenshots, from the repository's top, with `/` at its end. */
function shotsFolder(directory: string): string {
  return `${directory.replace(/\/+$/u, "")}/${SHOTS_FOLDER}/`;
}

/**
 * Every file git carries at the commit under the work item's `screenshots/`,
 * at any depth, each path from the repository's top with its object id, in
 * git's order. A submodule's entry is no file. Empty where git cannot list
 * the commit, as for a commit the clone does not hold. `directory` is the
 * work item's directory from the worktree's top.
 */
export async function shotFiles(worktree: string, commit: string, directory: string): Promise<Map<string, string>> {
  let listed: string;
  try {
    listed = await git(worktree, ["ls-tree", "-r", "-z", commit, "--", shotsFolder(directory)], 64 * 1024 * 1024);
  } catch {
    return new Map();
  }
  const found = new Map<string, string>();
  for (const entry of listed.split("\0")) {
    const tab = entry.indexOf("\t");
    const fields = entry.slice(0, tab).split(" ");
    if (tab !== -1 && fields.length === 3 && fields[1] === "blob") found.set(entry.slice(tab + 1), fields[2] ?? "");
  }
  return found;
}

/**
 * The section of a body that links each of the files, at the commit given,
 * between `SHOTS_OPEN` and `SHOTS_CLOSE`: a heading, a sentence that names
 * the folder, and one list item for each file with its link, in the order
 * given. Null where no file is given, so a work item that committed no
 * screenshot has no section. Every line it writes between its markers opens
 * with `#` or `-`, or is a sentence of its own, so none is a marker line.
 */
export function shotsSection(directory: string, commit: string, paths: readonly string[]): string | null {
  if (paths.length === 0) return null;
  const folder = shotsFolder(directory);
  const items = paths.map((path) => `- ${shotLink(commit, path, path.startsWith(folder) ? path.slice(folder.length) : path)}`);
  return [SHOTS_OPEN, "## Screenshots", "", `Each file under \`${folder}\` as the head commit holds it:`, "", ...items, SHOTS_CLOSE].join("\n");
}

/** A file the count refuses: its path from the repository's top, and whether the body holds no link to it or only links whose commit does not hold it as the head commit does. */
export interface Unlinked {
  path: string;
  why: "none" | "stale";
}

/**
 * The files under the work item's `screenshots/` at `head` that no link of
 * the body holds, in git's order. A link holds a file where its path is the
 * file's and git gives the commit it names the same object for that path as
 * `head`, so a file taken again after its link was written is refused. The
 * count reads every line of the body, as the check does.
 */
export async function unlinkedShots(worktree: string, head: string, directory: string, body: string): Promise<Unlinked[]> {
  const linked = linksOf(body);
  const listed = new Map<string, Map<string, string>>();
  const refused: Unlinked[] = [];
  for (const [path, held] of await shotFiles(worktree, head, directory)) {
    const commits = linked.get(path) ?? [];
    if (commits.length === 0) {
      refused.push({ path, why: "none" });
      continue;
    }
    for (const commit of commits) if (!listed.has(commit)) listed.set(commit, await shotFiles(worktree, commit, directory));
    if (!commits.some((commit) => listed.get(commit)?.get(path) === held)) refused.push({ path, why: "stale" });
  }
  return refused;
}

/** A list's names as a sentence joins them, each in backticks: `` `a` ``, `` `a` and `b` ``, `` `a`, `b` and `c` ``. */
function joinedPaths(paths: readonly string[]): string {
  const named = paths.map((path) => `\`${path}\``);
  return named.length < 2 ? (named[0] ?? "") : `${named.slice(0, -1).join(", ")} and ${named.at(-1) ?? ""}`;
}

/**
 * The second half of a sentence that names each file the count refused: the
 * files the body holds no link to, then those whose every link names a commit
 * that does not hold it as the head commit does.
 */
export function unlinkedSays(refused: readonly Unlinked[]): string {
  const none = refused.filter(({ why }) => why === "none").map(({ path }) => path);
  const stale = refused.filter(({ why }) => why === "stale").map(({ path }) => path);
  const parts = [...(none.length === 0 ? [] : [`holds no link to ${joinedPaths(none)}`]), ...(stale.length === 0 ? [] : [`links ${joinedPaths(stale)} only at a commit that does not hold ${stale.length === 1 ? "it" : "each"} as the head commit does`])];
  return `the body leaves a screenshot the work item committed without its link: it ${parts.join(", and ")}`;
}

/** Counts the body's links (`unlinkedShots`), and throws an error whose message is `unlinkedSays`'s where the count refuses a file, with `heldForPerson`, since the same body is refused at each try. */
export async function refuseUnlinked(worktree: string, head: string, directory: string, body: string): Promise<void> {
  const refused = await unlinkedShots(worktree, head, directory, body);
  if (refused.length > 0) throw Object.assign(new Error(unlinkedSays(refused)), { heldForPerson: true as const });
}
