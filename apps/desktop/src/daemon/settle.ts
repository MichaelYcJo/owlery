// The release's settle: every work item's `decisions.md` read with the
// daemon's reader, the directories a settle keeps with the rows that keep
// each, and the decisions the release made without asking. This module
// removes no directory and runs no other tool: the removal a person starts
// from the window stands in `settle-removal.ts`, and reads a commit with
// `readCommit` below.
//
// A directory is kept while its record holds a `reversed` decision, an `open`
// question or a block the reader refuses: a record that cannot be read is not
// a record with nothing open, and a `decisions.md` that stands and cannot be
// opened stops the reading. So does a link where a work item's directory
// stands, a `decisions.md` or a `threads/` that links to nothing, and a
// directory or a `decisions.md` that `HEAD` holds as a link where the working
// tree lacks the record: a record may stand behind each, so none is read as
// nothing. A notice of the reader is
// named and keeps nothing. The release's work items are the directories the
// working tree holds and the previous release's tag does not.
//
// `readSettle` reads the working tree and asks git four things alone: the
// newest release tag, the directories that tag holds, the subject of the
// commit that added each directory's `routing.md`, and each record `HEAD`
// holds that the working tree lacks. It writes nothing.
//
// `readCommit` reads a commit and nothing else, from git's objects alone, with
// no working tree: each work item's directory the commit holds, with the rows
// of its `decisions.md` and the open rows of its `gaps.md` that keep it, or why
// either cannot be read. `readSettledAt` reads through
// it whether the release the commit holds is settled, which is whether it
// holds no directory the settle would remove (issue #1107, `frame/design.md`
// H2), and the removal reads through it what it removes (issue #139), so the
// two read one rule.
import { execFile, execFileSync } from "node:child_process";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { RECORD_FILE } from "./decision-record";
import { readDecisionRecord, type DecisionBlock, type DecisionKind } from "./decision-record-text";
import { ROOT } from "../shared/protocol-repository";
import { opensWithMarker, rootOf } from "./records-place";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";

/** One row of a record that keeps its directory: a reversed decision, an open question, or a refusal of the reader, at its 1-based line. */
export interface KeptRow {
  line: number;
  why: string;
}

/** A directory the settle keeps, relative to the folder, such as `agentory/threads/<id>`, with each row that keeps it. */
export interface KeptDirectory {
  directory: string;
  rows: KeptRow[];
}

/** A work item of the release, by its directory's name, with the pull request its `routing.md` came in by and its decisions in the record's order. */
export interface ListedWorkItem {
  id: string;
  pullRequest: number | null;
  decisions: DecisionBlock[];
  /** Each block of its record the reader refuses, at its 1-based line with the reader's reason, which the list names and cannot list. */
  refused: KeptRow[];
}

/** What a settle reads of a folder's records. */
export interface SettleReading {
  /** The records root's name, or null where the folder holds none. */
  root: string | null;
  kept: KeptDirectory[];
  notices: { directory: string; line: number; why: string }[];
  /** The ref the release is read from, or null where none is reachable and every work item is the release's. */
  since: string | null;
  release: ListedWorkItem[];
}

/** A work item's closing memo, whose open rows of `## Not verified` keep its directory where a commit is read (`openGapsOf`). */
const GAPS_FILE = "gaps.md";

/** The kinds of decision in the order the grammar gives them, which is the order the list counts them in. */
const KINDS: DecisionKind[] = ["route", "default", "scope", "answered", "chosen", "fold", "local"];

/** A pull request's number at the end of a commit's subject, as a squash merge writes it. */
const PULL_REQUEST = /\(#([1-9][0-9]*)\)$/;

/** What git prints for those arguments in the folder. Throws where git exits other than 0, with what git said. */
function git(folder: string, ...args: string[]): string {
  try {
    return execFileSync("git", ["-C", folder, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (error) {
    const said = String((error as { stderr?: unknown }).stderr ?? "").trim();
    throw new Error(`git ${args.join(" ")} failed${said === "" ? "" : `: ${said}`}`);
  }
}

/** Throws, naming the path, where what stands there is a link that leads to nothing; returns where nothing stands there at all. */
function nothingStands(folder: string, path: string): void {
  try {
    lstatSync(join(folder, path));
  } catch {
    return;
  }
  throw new Error(`${path} cannot be read: it is a link to nothing`);
}

/**
 * The names of the directories under `threads` in the folder, in order, or
 * none where nothing stands there. A link there, or a `threads` that links to
 * nothing, stops the reading, naming it: a work item's record may stand behind
 * it, so it is not read as nothing.
 */
function directoriesIn(folder: string, threads: string): string[] {
  let entries;
  try {
    entries = readdirSync(join(folder, threads), { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    nothingStands(folder, threads);
    return [];
  }
  const link = entries.find((entry) => entry.isSymbolicLink());
  if (link !== undefined) throw new Error(`${threads}/${link.name} is a link, and the settle reads a work item's directory only where one stands`);
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

/** The record's text, or null where nothing stands at its path. A record that stands and cannot be read throws, naming it, and so does a link to nothing. */
function recordText(folder: string, path: string): string | null {
  try {
    return readFileSync(join(folder, path), "utf8");
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      nothingStands(folder, path);
      return null;
    }
    throw new Error(`${path} cannot be read: ${code ?? String(error)}`);
  }
}

/** The newest release tag reachable from the commit, `HEAD` by default, or null where none is. */
function newestTag(folder: string, commit = "HEAD"): string | null {
  try {
    return git(folder, "describe", "--tags", "--abbrev=0", "--match", "v[0-9]*", commit).trim() || null;
  } catch {
    return null;
  }
}

/** The pull request the commit that added the file came in by, or null where its subject names none or no commit added it. */
function pullRequestOf(folder: string, path: string): number | null {
  const subject = git(folder, "log", "-1", "--diff-filter=A", "--format=%s", "--", path).trim();
  const number = PULL_REQUEST.exec(subject)?.[1];
  return number === undefined ? null : Number(number);
}

/** What the commit, `HEAD` by default, holds under `threads`: each work item's record and each closing memo, by its directory's name, as the object git names, and the name of each entry the commit holds there as a link. */
function headOf(folder: string, threads: string, commit = "HEAD"): { records: Map<string, string>; memos: Map<string, string>; links: Set<string> } {
  const records = new Map<string, string>();
  const memos = new Map<string, string>();
  const links = new Set<string>();
  for (const entry of git(folder, "ls-tree", "-r", "-z", commit, "--", `${threads}/`).split("\0")) {
    const match = /^([0-7]{6}) [a-z]+ ([0-9a-f]+)\t(.*)$/s.exec(entry);
    if (match === null) continue;
    const [, mode, object, path] = match as unknown as [string, string, string, string];
    const [id, file, ...deeper] = path.slice(threads.length + 1).split("/");
    if (id === undefined) continue;
    if (file === undefined && mode === "120000") links.add(id);
    if ((file !== RECORD_FILE && file !== GAPS_FILE) || deeper.length > 0) continue;
    if (mode === "120000") links.add(`${id}/${file}`);
    else (file === RECORD_FILE ? records : memos).set(id, object);
  }
  return { records, memos, links };
}

/** The headings of a closing memo, each spelt exactly so, each at most once, in this order (`openGapsOf`). */
const MEMO_SECTIONS = ["## Scope confirmation", "## Not verified", "## Not done"];

/**
 * The opening of a line of prose under `## Scope confirmation` or `## Not done`: at column 0 a letter, a digit, `*`, `_`, a backtick, `(` or `"`; an image, `![`; an item of a list, `- `, or of a list inside one, `  - `, followed by one of those or an image; or an image inside an item, `  ![`. Where the line's text would open, no list's marker (`* `, or a number and `.` or `)`) and no fence of backticks stands, and no heading of any level, since each opens a block whose content no opening here holds, a heading or a table among it.
 */
const MEMO_PROSE = /^(?:(?: {2})?- | {2}(?=!\[))?(?!\*(?:[ \t]|$)|\d{1,9}[.)](?:[ \t]|$)|`{3})(?:[\p{L}\p{N}*_`("]|!\[)/u;

/**
 * Why each open row of a closing memo's `## Not verified` keeps its
 * directory, in the memo's order, read by a whitelist of the lines the role
 * bundle's form writes (`role-bundle/skills/implement/SKILL.md`, the
 * paragraph opening "`## Not verified` is read by a machine"), and not by a
 * list of the shapes that may hide a row. A memo lets its directory go only
 * where every line of it is one of these:
 * - a blank line;
 * - the title, `# Closing memo: ` and its words, before any heading;
 * - the headings `## Scope confirmation`, `## Not verified` and
 *   `## Not done`, spelt exactly so, each at most once, in that order, with
 *   `## Not verified` among them;
 * - in `## Not verified`, the head `| Item | Who must answer |`, its
 *   delimiter row and its rows of two cells; or, alone, the block
 *   `- nothing`, its one field `why:` with a reason, at no indent or two
 *   spaces, and the lines that continue the reason indented four spaces,
 *   each opening after its indent as a line of prose opens at column 0, with
 *   no list's marker and no fence, and holding no delimiter row;
 * - in `## Scope confirmation` and `## Not done`, a line of prose that opens
 *   as `MEMO_PROSE` gives, so no heading and no list's marker or fence
 *   where its text opens, and that holds no delimiter row of a table; and
 *   in `## Not done`, a line of a table at column 0, opening and ending
 *   with `|`.
 * A row is closed where the first word of its `Item` cell is `closed` and
 * the item follows it; every other row is open, named with its 1-based
 * line, its `Item` cell and its `Who must answer` cell. Any other line, one
 * that opens with a space, `>`, `|`, `<`, a `#` of any other heading, a
 * fence, an underline, `* ` or a number, or that holds a carriage return
 * that no line feed follows, among them, gives one entry that names it, and
 * never no entry, so its directory is kept as a record that cannot be read
 * is kept: a row the reader cannot see is never read as a row that is
 * closed.
 */
function openGapsOf(text: string): string[] {
  const lines = text.split("\n").map((line) => line.replace(/\r$/u, "").trimEnd());
  const unread = (why: string): string[] => [`${GAPS_FILE}'s Not verified cannot be read: ${why}`];
  /** The cells of a row of a table, or null for a line that is none; a `\|` is a bar inside a cell. */
  const cellsOf = (line: string): string[] | null =>
    /^\|.*(?<!\\)\|$/u.test(line)
      ? line
          .slice(1, -1)
          .split(/(?<!\\)\|/u)
          .map((cell) => cell.replaceAll("\\|", "|").trim())
      : null;
  const delimiter = /:?-+:?[ \t]*\|[ \t]*:?-+/u;
  /** A line that continues the reason of the field `why:`: four spaces in, then text that opens as a line of prose does at column 0, so no heading, list, quote, fence or table stands inside the block `- nothing`. */
  const reasonLine = /^ {4}(?!\*(?:[ \t]|$)|\d{1,9}[.)](?:[ \t]|$)|`{3})[\p{L}\p{N}*_`("]/u;
  const open: string[] = [];
  let titled = false;
  let section = -1;
  let verified = false;
  /** Where `## Not verified` stands in its shape: its table's head read, its delimiter row read, `- nothing` read, its field `why:` read. */
  let shape: "head" | "rows" | "nothing" | "why" | null = null;
  let nothingAt = 0;
  let reason = "";
  for (const [index, line] of lines.entries()) {
    const at = index + 1;
    const outside = (): string[] => unread(`line ${String(at)} is no line the closing memo's form writes there`);
    if (line === "") continue;
    // A carriage return that no line feed follows ends a line in Markdown, so what follows it here could open a heading or a table that no entry reads.
    if (line.includes("\r")) return outside();
    if (!titled && section === -1 && /^# Closing memo: \S/u.test(line)) {
      titled = true;
      continue;
    }
    const heading = MEMO_SECTIONS.indexOf(line);
    if (heading !== -1) {
      if (heading <= section) return outside();
      section = heading;
      verified ||= line === "## Not verified";
      continue;
    }
    if (MEMO_SECTIONS[section] === "## Not verified") {
      if (shape === null && line === "| Item | Who must answer |") shape = "head";
      else if (shape === "head" && /^\|[ \t]*:?-+:?[ \t]*\|[ \t]*:?-+:?[ \t]*\|$/u.test(line)) shape = "rows";
      else if (shape === null && line === "- nothing") {
        shape = "nothing";
        nothingAt = at;
      } else if (shape === "nothing" && /^(?: {2})?why:/u.test(line)) {
        shape = "why";
        reason = line.replace(/^(?: {2})?why:/u, "");
      } else if (shape === "why" && reasonLine.test(line) && !delimiter.test(line)) reason += line;
      else if (shape === "rows") {
        const cells = cellsOf(line);
        if (cells?.length !== 2 || delimiter.test(line) || (cells[0] === "Item" && cells[1] === "Who must answer")) return outside();
        const [item = "", who = ""] = cells;
        const [word, ...rest] = item.split(/\s+/u);
        if (word !== "closed" || rest.length === 0) open.push(`a row of ${GAPS_FILE}'s Not verified is open at line ${String(at)}; item: ${item}; who must answer: ${who}`);
      } else return outside();
      continue;
    }
    if (section === -1) return outside();
    if (MEMO_PROSE.test(line) && !delimiter.test(line)) continue;
    if (MEMO_SECTIONS[section] === "## Not done" && /^\|.*\|$/u.test(line)) continue;
    return outside();
  }
  if (!verified) return unread("it holds no section headed `## Not verified`");
  if (shape === null) return unread("the section is empty");
  if (shape === "head") return unread("its table `| Item | Who must answer |` has no delimiter row");
  if (shape === "why" && reason.trim() === "") return unread(`the block \`- nothing\` at line ${String(nothingAt)} holds its field \`why:\` with no reason`);
  return open;
}

/** Each row of the record that keeps its directory, in the record's order. */
function rowsOf(got: ReturnType<typeof readDecisionRecord>): KeptRow[] {
  const rows: KeptRow[] = [];
  for (const decision of got.decisions) {
    if (decision.state.is === "reversed") rows.push({ line: decision.line, why: `decision ${decision.id} is reversed; decided: ${decision.decided}; reversal: ${decision.state.message}` });
  }
  for (const question of got.questions) {
    if (question.state.is === "open") rows.push({ line: question.line, why: `question ${question.id} is open; asks: ${question.asks}` });
  }
  for (const refusal of got.refusals) rows.push({ line: refusal.line, why: `the reader refuses the line: ${refusal.why}` });
  return rows.sort((a, b) => a.line - b.line);
}

/**
 * What a settle reads of the folder's records: each directory under
 * `<root>/threads/` in the working tree, committed or not, read with the
 * daemon's reader. Where the working tree lacks a record that `HEAD` holds,
 * as a settle that removed a directory and was stopped before its commit
 * leaves it, the record `HEAD`
 * holds decides whether the directory is kept, and nothing else. `since` names
 * the previous release, by default the newest tag reachable from `HEAD`.
 * Throws where git cannot read `since` or `HEAD`, and where a record stands
 * and cannot be read.
 */
export function readSettle(folder: string, since?: string): SettleReading {
  const root = rootOf(folder);
  if (root === null) return { root, kept: [], notices: [], since: since ?? null, release: [] };
  const threads = `${root}/threads`;
  const from = since ?? newestTag(folder);
  const before = new Set(from === null ? [] : git(folder, "ls-tree", "-z", "--name-only", from, `${threads}/`).split("\0").filter((path) => path !== ""));
  const head = headOf(folder, threads);
  const standing = directoriesIn(folder, threads);

  const kept: KeptDirectory[] = [];
  const notices: SettleReading["notices"] = [];
  const release: ListedWorkItem[] = [];
  /** The rows the record `HEAD` holds for a directory whose record the working tree lacks. */
  const rowsAtHead = (id: string): KeptRow[] => {
    for (const link of [id, `${id}/${RECORD_FILE}`]) {
      if (head.links.has(link)) throw new Error(`${threads}/${link} is a link in HEAD, and the settle reads a record only where one stands`);
    }
    const object = head.records.get(id);
    return object === undefined ? [] : rowsOf(readDecisionRecord(git(folder, "cat-file", "blob", object)));
  };
  for (const id of standing) {
    const directory = `${threads}/${id}`;
    const text = recordText(folder, `${directory}/${RECORD_FILE}`);
    const got = readDecisionRecord(text ?? "");
    const rows = text === null ? rowsAtHead(id) : rowsOf(got);
    if (rows.length > 0) kept.push({ directory, rows });
    for (const notice of got.notices) notices.push({ directory, ...notice });
    if (!before.has(directory)) {
      const refused = got.refusals.map((refusal) => ({ line: refusal.line, why: `the reader refuses the line: ${refusal.why}` }));
      release.push({ id, pullRequest: pullRequestOf(folder, `${directory}/routing.md`), decisions: got.decisions, refused });
    }
  }
  for (const id of new Set([...head.records.keys(), ...[...head.links].map((link) => link.split("/")[0] ?? link)])) {
    if (standing.includes(id)) continue;
    const rows = rowsAtHead(id);
    if (rows.length > 0) kept.push({ directory: `${threads}/${id}`, rows });
  }
  kept.sort((a, b) => (a.directory < b.directory ? -1 : a.directory > b.directory ? 1 : 0));
  return { root, kept, notices, since: from, release };
}

/** A directory the commit holds that the settle would remove, or that the reader cannot read: `why` is the reader's reason where it cannot, and null where the directory reads and no row keeps it. */
export interface UnsettledDirectory {
  directory: string;
  why: string | null;
}

/** What a commit holds of the release's work, as `readSettledAt` reads it. */
export interface SettledReading {
  /** The commit's full id. */
  commit: string;
  /** The records root's name, or null where the commit holds none. */
  root: string | null;
  /** The newest release tag reachable from the commit, or null where none is. */
  since: string | null;
  /** Each directory of the release under `<root>/threads/` at the commit that no row keeps, in the order git lists them. The commit reads settled where none stands. */
  unsettled: UnsettledDirectory[];
}

/** The modes a file of a tree holds that git can read as a file, which a link and a submodule do not. */
const FILE_MODES = ["100644", "100755"];

/** The entry of a tree that holds that path at the commit, as `git ls-tree` gives it, or null where none stands. */
function entryAt(folder: string, commit: string, path: string): { mode: string; object: string } | null {
  const match = /^([0-7]{6}) [a-z]+ ([0-9a-f]+)\t/.exec(git(folder, "ls-tree", "-z", commit, "--", path).split("\0")[0] ?? "");
  return match === null ? null : { mode: match[1] as string, object: match[2] as string };
}

/** A work item's directory as a commit holds it under the records root's `threads/`, read with the settle's rule. */
export interface DirectoryAt {
  /** Its path from the repository's top, such as `agentory/threads/<id>`, or `agentory/threads` itself where the commit holds that as a link. */
  directory: string;
  /** Why the reader cannot read it, or null where it reads: a directory that is a link, and one whose `decisions.md` or `gaps.md` is a link or a file git cannot read, each give the reader's reason, both files' in that order. */
  unread: string | null;
  /** Each row of its record that keeps it, in the record's order; none where it is a link, its record is unread, it holds no record or holds no such row. */
  rows: KeptRow[];
  /** Why its `gaps.md` keeps it (`openGapsOf`): each open row of its `## Not verified`, in the memo's order, or one entry where that section is not in the form's shape; none where it is a link, its memo is unread, it holds no memo, or its section is in that shape and holds no open row. */
  gaps: string[];
}

/** What `readCommit` reads of a commit. */
export interface CommitReading {
  /** The commit's full id. */
  commit: string;
  /** The records root's name, or null where the commit holds none. */
  root: string | null;
  /** The newest release tag reachable from the commit, or null where none is or the commit holds no records root. */
  since: string | null;
  /** Each directory under `<root>/threads/` at the commit, in the order git lists them. An entry there that is no directory and no link, a file among them, is none. */
  directories: DirectoryAt[];
}

/**
 * Each work item's directory the commit holds under the records root's
 * `threads/`, read from git's objects alone with the settle's rule: the rows
 * of `rowsOf` of its `decisions.md` and of `openGapsOf` of its `gaps.md` that
 * keep it, and the reader's reason where either cannot be read.
 * Where the commit holds no records root, it holds no directory. With
 * `released` false, each directory the newest release tag reachable from the
 * commit holds is left out, and its files are not read. Every record and
 * memo is read by one `git cat-file --batch` that it awaits, so a commit of
 * many directories holds the daemon's thread no longer than one of a few;
 * where git ends that batch, each is read alone, at the batch's own limit. A
 * file whose object git cannot read, one its store lacks or holds corrupt
 * among them, or holds as no file, is unread, naming the object; where it
 * was read alone, also with git's words where git printed any, and otherwise
 * with the message of the read's error, as for a read that ended with no
 * exit code. Throws where git cannot read the commit, with what git said.
 * It reads no working tree and writes nothing.
 */
export async function readCommit(folder: string, revision: string, released = true): Promise<CommitReading> {
  const commit = git(folder, "rev-parse", "--verify", `${revision}^{commit}`).trim();
  const readme = entryAt(folder, commit, `${ROOT}/README.md`);
  if (readme === null || !FILE_MODES.includes(readme.mode) || !opensWithMarker(git(folder, "cat-file", "blob", readme.object))) return { commit, root: null, since: null, directories: [] };
  const threads = `${ROOT}/threads`;
  const from = newestTag(folder, commit);
  const reading = (directories: DirectoryAt[]): CommitReading => ({ commit, root: ROOT, since: from, directories });
  const place = entryAt(folder, commit, threads);
  if (place?.mode === "120000") return reading([{ directory: threads, unread: `${threads} is a link, and the settle reads work items' directories only where one stands`, rows: [], gaps: [] }]);
  const before = new Set(from === null ? [] : git(folder, "ls-tree", "-z", "--name-only", from, `${threads}/`).split("\0").filter((path) => path !== ""));
  const head = headOf(folder, threads, commit);
  const entries: { mode: string; directory: string; id: string }[] = [];
  for (const entry of git(folder, "ls-tree", "-z", commit, "--", `${threads}/`).split("\0")) {
    const match = /^([0-7]{6}) [a-z]+ [0-9a-f]+\t(.*)$/s.exec(entry);
    if (match === null) continue;
    const [, mode, directory] = match as unknown as [string, string, string];
    if (mode !== "040000" && mode !== "120000") continue;
    if (!released && before.has(directory)) continue;
    entries.push({ mode, directory, id: directory.slice(threads.length + 1) });
  }
  // One git prints every record and every closing memo, as "<object> <type> <size>\n<bytes>\n" for each object on its input in their order, and "<object> missing\n" for one the store lacks or whose head it cannot read. Git ends the whole batch, exiting other than 0, at an object whose head it reads and whose bytes it cannot, as a truncated loose object does; each object is then read alone, awaited one at a time, so that record keeps its directory with git's words and every other one still reads.
  const objects = [...new Set(entries.flatMap(({ id }) => [head.records.get(id), head.memos.get(id)].filter((object) => object !== undefined)))];
  const printed =
    objects.length === 0
      ? Buffer.alloc(0)
      : await new Promise<Buffer | null>((resolve) => {
          const child = execFile("git", ["-C", folder, "cat-file", "--batch"], { encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout) => resolve(error ? null : stdout));
          // A git that exits before it read all of its input closes the pipe, and the write's error is its exit's to tell (`hotfix-prefix.ts#fileAtName`).
          child.stdin?.on("error", () => undefined);
          child.stdin?.end(`${objects.join("\n")}\n`);
        });
  /** Each object's text where git holds it as a file, and otherwise why it is no record. */
  const texts = new Map<string, string>();
  const why = new Map<string, string>();
  if (printed === null) {
    for (const object of objects) {
      // At the batch's own limit, so a record the batch reads whole reads alone too; and every failure, an exit with no code among them, is this object's reason alone.
      const one = await new Promise<{ text: string } | { said: string }>((resolve) => {
        execFile("git", ["-C", folder, "cat-file", "blob", object], { encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) =>
          resolve(error ? { said: stderr.toString("utf8").trim() || error.message.trim() } : { text: stdout.toString("utf8") }),
        );
      });
      if ("text" in one) texts.set(object, one.text);
      else why.set(object, `git cannot read its object ${object}${one.said === "" ? "" : `: ${one.said}`}`);
    }
  } else {
    let at = 0;
    for (const object of objects) {
      const end = printed.indexOf(10, at);
      const [, type = "", size = ""] = printed.subarray(at, end).toString("utf8").split(" ");
      at = end + 1;
      if (!/^\d+$/u.test(size)) {
        why.set(object, `git cannot read its object ${object}`);
        continue;
      }
      if (type === "blob") texts.set(object, printed.subarray(at, at + Number(size)).toString("utf8"));
      else why.set(object, `git holds ${object} there as a ${type}, not a file`);
      at += Number(size) + 1;
    }
  }
  const directories: DirectoryAt[] = [];
  for (const { mode, directory, id } of entries) {
    if (mode === "120000") {
      directories.push({ directory, unread: `${directory} is a link, and the settle reads a work item's directory only where one stands`, rows: [], gaps: [] });
      continue;
    }
    const unread: string[] = [];
    /** The text of the file the directory holds by that name, or null where it holds none or the file is unread, which names why. */
    const textOf = (file: string, object: string | undefined, what: string): string | null => {
      if (head.links.has(`${id}/${file}`)) unread.push(`${directory}/${file} is a link, and the settle reads ${what} only where one stands`);
      else if (object !== undefined && texts.has(object)) return texts.get(object) ?? null;
      else if (object !== undefined) unread.push(`${directory}/${file} cannot be read: ${why.get(object) ?? ""}`);
      return null;
    };
    const record = textOf(RECORD_FILE, head.records.get(id), "a record");
    const memo = textOf(GAPS_FILE, head.memos.get(id), "a closing memo");
    directories.push({ directory, unread: unread.length === 0 ? null : unread.join("; "), rows: record === null ? [] : rowsOf(readDecisionRecord(record)), gaps: memo === null ? [] : openGapsOf(memo) });
  }
  return reading(directories);
}

/**
 * Whether the release the commit holds is settled (issue #1107, `frame/design.md`
 * H2), read from git's objects alone through `readCommit`: no directory stands
 * under the records root's `threads/` at the commit that the newest release
 * tag reachable from the commit does not hold, other than a directory a
 * settle keeps, one whose `decisions.md` holds a row of `rowsOf` or whose
 * `gaps.md` gives an entry of `openGapsOf`. Where the commit holds no records
 * root, it reads settled. A directory that is a link, and one whose
 * `decisions.md` or `gaps.md` is a link or a file git cannot read, is
 * unsettled where no row keeps it, with the reader's reason. Throws where
 * git cannot read the commit, with what git said. It reads no working tree
 * and writes nothing.
 */
export async function readSettledAt(folder: string, revision: string): Promise<SettledReading> {
  const { commit, root, since, directories } = await readCommit(folder, revision, false);
  // A directory the reader cannot read holds no row, so it is named too, with the reader's reason.
  const unsettled = directories.filter((directory) => directory.rows.length === 0 && directory.gaps.length === 0).map(({ directory, unread }) => ({ directory, why: unread }));
  return { commit, root, since, unsettled };
}

const counted = (count: number, word: string): string => `${count} ${word}${count === 1 ? "" : "s"}`;

/** Each block of the release's records the reader refuses, as `<record>:<line>` with the reader's reason, in the order of the directories and the lines. */
function refusedIn(reading: SettleReading): { at: string; why: string }[] {
  return reading.release.flatMap((item) => item.refused.map((row) => ({ at: `${reading.root}/threads/${item.id}/${RECORD_FILE}:${row.line}`, why: row.why })));
}

/** A run of backticks to the next run of the same length, as the Markdown specifications read a code span, or one character they read as markup. */
const MARKUP = /(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)|[\\`*_[\]<>&~|#]/g;

/** A record's value as Markdown that shows what the record holds: its code spans as they stand, and each other markup character escaped with a backslash. */
function literal(value: string): string {
  return value.replace(MARKUP, (match: string, ticks: string | undefined) => (ticks === undefined ? `\\${match}` : match));
}

/** The text as one Markdown code span, its fence a run of backticks longer than any it holds, padded with a space where it opens or ends with one. */
function code(text: string): string {
  const fence = "`".repeat(Math.max(0, ...[...text.matchAll(/`+/g)].map((run) => run[0].length)) + 1);
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

/** A decision's state as the list gives it: its word, with the person's message where it holds one. */
function stateOf(decision: DecisionBlock): string {
  const state = decision.state;
  if (state.is === "decided") return "`decided`";
  const word = state.is === "applied" ? `applied ${state.commit}` : state.is === "carried" ? `carried ${state.home}` : "reversed";
  return `${code(word)}: ${literal(state.message)}`;
}

/**
 * The release's decisions made without asking, as Markdown for the release's
 * pull request and its note: one line per kind that occurs, counting its
 * decisions and those the person reversed, and a line counting and naming
 * each block of the release the reader refuses, which the list cannot list;
 * then each work item that holds a decision, in the order of the directories'
 * names.
 */
export function listMarkdown(reading: SettleReading): string {
  const items = reading.release.filter((item) => item.decisions.length > 0);
  const refused = refusedIn(reading);
  if (items.length === 0 && refused.length === 0) return "No decision was made without asking in this release.\n";
  const all = items.flatMap((item) => item.decisions);
  const lines: string[] = [];
  for (const kind of KINDS) {
    const of = all.filter((decision) => decision.kind === kind);
    if (of.length === 0) continue;
    lines.push(`- \`${kind}\`: ${counted(of.length, "decision")}, ${of.filter((decision) => decision.state.is !== "decided").length} reversed by the person`);
  }
  if (refused.length > 0) lines.push(`- Not listed: ${counted(refused.length, "block")} the reader cannot read (${refused.map((block) => code(block.at)).join(", ")})`);
  for (const item of items) {
    lines.push("", `### ${literal(item.id)}${item.pullRequest === null ? "" : ` (#${item.pullRequest})`}`, "");
    for (const decision of item.decisions) {
      lines.push(`- Decision ${decision.id}, \`${decision.kind}\`: ${literal(decision.decided)}`, `  - Grounds: ${literal(decision.grounds)}`);
      if (decision.by !== null) lines.push(`  - By: ${literal(decision.by)}`);
      lines.push(`  - State: ${stateOf(decision)}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

/** Where the command prints. */
export interface Printer {
  out: (text: string) => void;
  err: (text: string) => void;
}

const USAGE = "usage: settle [--list] [--since <ref>]";

/**
 * The command `pnpm --filter @owlery/desktop run settle`, run in `cwd`, which
 * reads the repository whose top git names there. With no flag it prints each
 * kept directory with its rows, each notice, and then the list, and exits 1
 * where it keeps a directory and 0 where it keeps none. `--list` prints the
 * list alone, names on the error stream each block of the release the reader
 * refuses, and exits 1 where it names one and 0 otherwise. `--since <ref>`
 * names the previous release. A flag it does not know, `--apply` among them,
 * is refused with its usage. It exits 2 where it cannot read or do what it
 * was asked to.
 */
export function command(args: readonly string[], cwd: string, print: Printer): number {
  let list = false;
  let since: string | undefined;
  let wrong: string | null = null;
  for (let at = 0; at < args.length && wrong === null; at += 1) {
    const arg = args[at];
    const next = args[at + 1];
    const ref = next !== undefined && !next.startsWith("--") ? next : undefined;
    if (arg === "--list") list = true;
    else if (arg === "--since" && ref === undefined) wrong = `${arg} names no ref`;
    else if (arg === "--since") {
      since = ref;
      at += 1;
    } else wrong = `settle does not know \`${arg}\``;
  }
  if (wrong !== null) {
    print.err(`${wrong}\n${USAGE}\n`);
    return 2;
  }
  let reading: SettleReading;
  try {
    reading = readSettle(git(cwd, "rev-parse", "--show-toplevel").trim(), since);
  } catch (error) {
    print.err(`settle: ${(error as Error).message}\n`);
    return 2;
  }
  if (list) {
    const refused = refusedIn(reading);
    for (const block of refused) print.err(`settle: not listed ${block.at}: ${block.why}\n`);
    print.out(listMarkdown(reading));
    return refused.length === 0 ? 0 : 1;
  }
  const lines: string[] = [];
  if (reading.root === null) lines.push("The repository holds no records root.");
  for (const kept of reading.kept) {
    lines.push(`kept ${kept.directory}/`);
    for (const row of kept.rows) lines.push(`  ${kept.directory}/${RECORD_FILE}:${row.line}: ${row.why}`);
  }
  for (const notice of reading.notices) lines.push(`notice ${notice.directory}/${RECORD_FILE}:${notice.line}: ${notice.why}`);
  const count = reading.kept.length;
  lines.push(count === 0 ? "Kept no directory." : `Kept ${count} ${count === 1 ? "directory" : "directories"} with an open row.`);
  lines.push("", reading.since === null ? "The release's work items are every work item: no release tag is reachable from HEAD." : `The release's work items are those added since ${reading.since}.`, "");
  print.out(`${lines.join("\n")}\n${listMarkdown(reading)}`);
  return reading.kept.length === 0 ? 0 : 1;
}
