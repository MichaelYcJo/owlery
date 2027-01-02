// What a stage's session of the daemon's chain did in commits of its own.
//
// To the records that no role writes at that stage (#2037): each record the
// head it left holds otherwise than Owlery held it, and the entry the next
// commit of Owlery's gives the head in its place (`given-back.ts#GivenBack`).
// The texts Owlery held while the session ran are
// `session-record.ts#HeldRecords`'s, which reads the worktree.
//
// And to the rule that no record names a folder of the person's machine
// (#2163, `machine-paths.ts`). A crafter's git is given a filter that stores
// each record by it (`recordFilterFor`), by the session's environment and for
// its worktree alone, so the repository, the person's files and every other
// worktree hold no word of it. A command that asks no filter and a filter of
// the repository's own for the same file pass it by, so the commits are read
// once the session ended (`foldersCommitted`), and what the chain then does
// is `session-commits-kept.ts`'s. The file on the disk, which the filter left
// as the session wrote it, is written as the commit holds it
// (`diskAsCommitted`).
//
// The module makes no commit, and no git of it enters a repository inside the
// worktree.
import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { join, posix, resolve } from "node:path";
import { ROOT } from "../shared/protocol-repository";
import { FRAME_FOLDER, REFUSALS_FILE } from "./chain/record-names";
import { fileAt, gitDirectoryOf } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { QUESTIONS_FILE, answeredRowsAlone } from "./frame-answers";
import { quoted } from "./git-programs";
import { type GivenBack, type TreeChange, type TreeEntry, blobOf, entryText, isFileEntry, stagedChanges, treeChanges, writesIndex } from "./given-back";
import { type Respell, recordRespelling, respelledOver, textOfBytes } from "./machine-paths";
import { rewriteRecordFile } from "./record-writer";
import { blobBytes } from "./respelled-records";
import { writeWholeFile } from "./whole-file";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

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

/** The program of the filter (`record-filter-main.ts`), as the build makes it, and the Node that runs it. */
export interface FilterProgram {
  node: string;
  script: string;
}

/** The name of the filter in git's configuration and attributes. */
const FILTER = "owlery-records";

/** Runs the program whose file is the first argument. Node's own start of a file reads what each folder above it is, which the sandbox of a session's commands refuses in the run folder. */
const RUNS = 'eval(require("node:fs").readFileSync(process.argv[1], "utf8"))';

/** What is answered in the place of a program that did not start: git's greeting, and no file it takes. Git then stores each file as it is, where a filter that ends before it answers fails the git that asked. */
const OFFERS_NOTHING = "0016git-filter-server\\n000eversion=2\\n00000000";

/** A value of git's configuration, in the quotes its file takes. */
const configured = (value: string): string => `"${value.replace(/[\\"]/gu, "\\$&").replaceAll("\n", "\\n")}"`;

/** The text of a file, with no byte order mark, or the empty text where none reads. */
function textOr(file: string): string {
  try {
    return readFileSync(file, "utf8").replace(/^\uFEFF/u, "");
  } catch {
    return "";
  }
}

/**
 * What the git of a session in `worktree` is given so that it stores each file
 * below the records root by the rule (S43): one setting for the session's
 * environment `env`, which includes a file of git's configuration for that
 * worktree alone, and the folder that file stands in, which the session's
 * commands read. The folder is one of `folder`, named by what it holds: the
 * configuration, the filter's program and a file of attributes, in which the
 * person's own attributes come after Owlery's line, so they hold as before and
 * theirs goes first for the same file, as an attribute of the repository does.
 *
 * The filter is not one a commit requires: where it does not start, git stores
 * the file as it is (`OFFERS_NOTHING`), and `foldersCommitted` names the
 * commit. What it says is written nowhere, since git's own words are the
 * session's to read. It runs on the home and the folders of the daemon's
 * environment `own`, whatever a command of the session set. It throws what
 * refused a read or a write.
 */
export async function recordFilterFor(folder: string, { node, script }: FilterProgram, worktree: string, env: NodeJS.ProcessEnv, own: NodeJS.ProcessEnv = process.env): Promise<{ folder: string; settings: [key: string, value: string][] }> {
  const home = env.HOME || homedir();
  const named = (await git(worktree, ["config", "--type=path", "--default=", "--get", "core.attributesFile"], undefined, { ...env })).replace(/\n$/u, "");
  const attributes = `/${ROOT}/** filter=${FILTER}\n${textOr(named === "" ? join(env.XDG_CONFIG_HOME || join(home, ".config"), "git", "attributes") : resolve(worktree, named))}`;
  const program = readFileSync(script, "utf8");
  const given = { HOME: home, OWLERY_WORKTREES: own.OWLERY_WORKTREES ?? "", OWLERY_RUN_DIR: own.OWLERY_RUN_DIR ?? "", OWLERY_CHAIN: "", NODE_OPTIONS: "", ELECTRON_RUN_AS_NODE: "1" };
  const starts = (at: string): string => `{ ${Object.entries(given).map(([name, value]) => `${name}=${quoted(value)}`).join(" ")} ${quoted(node)} -e ${quoted(RUNS)} ${quoted(at)} || { printf '${OFFERS_NOTHING}'; cat >/dev/null; }; } 2>/dev/null`;
  const made = join(folder, createHash("sha256").update(JSON.stringify([attributes, program, starts("")])).digest("hex").slice(0, 16));
  mkdirSync(made, { recursive: true, mode: 0o700 });
  const at = realpathSync(made);
  const config = `[core]\n\tattributesFile = ${configured(join(at, "attributes"))}\n[filter "${FILTER}"]\n\tprocess = ${configured(starts(join(at, "record-filter.js")))}\n`;
  for (const [name, text] of [["record-filter.js", program], ["attributes", attributes], ["config", config]] as const) if (textOr(join(at, name)) !== text) writeWholeFile(join(at, name), text);
  // Git reads the directory as a pattern.
  const directory = (await gitDirectoryOf(worktree)).replace(/[[\]*?\\]/gu, "\\$&");
  return { folder: at, settings: [[`includeIf.gitdir:${directory}.path`, join(at, "config")]] };
}

/** A commit that put a folder of the person's machine into a record, the paths of those records from the worktree's top, and whether a remote's branch holds the commit, as after a push the person made while the session worked. */
export interface FoldersIn {
  commit: string;
  paths: string[];
  pushed: boolean;
}

/** The text of a file's entry, or null where the entry is no file's or the file is no text. */
async function textIn(worktree: string, entry: TreeEntry | null): Promise<string | null> {
  return entry === null || !isFileEntry(entry) ? null : textOfBytes(await blobBytes(worktree, entry.blob));
}

/** Whether the text holds a line that names a folder of the machine and that none of the texts `stood` holds. */
const adds = (text: string, stood: readonly (string | null)[], respell: Respell): boolean => respelledOver(text, stood.filter((each) => each !== null).join("\n"), respell) !== text;

/**
 * Each commit after `from` up to `to` that put a folder of the machine into a
 * file below the records root, with the paths of those files (S44): those the
 * branch went through first, then the others, each in git's order. A line
 * counts where no file the commit changed there held it before, so a record
 * that was moved adds none.
 *
 * A merge brings commits that are none of the session's, and a remote's branch
 * or the branch `base` holds them. A remote's branch can also hold the
 * session's own, once the person pushed them while it worked. So the commits
 * the branch itself went through, each the first parent of the next, are read
 * whatever remote holds them, but for those of the base, on which a rebase or a
 * fast-forward puts the branch. Every other commit is read where no remote
 * holds it, as one of a branch that the session made and merged.
 *
 * It throws git's words where git cannot say.
 */
export async function foldersCommitted(worktree: string, from: string, to: string, base: string | null): Promise<FoldersIn[]> {
  const records = `:(literal)${ROOT}`;
  const lines = (printed: string): string[] => printed.split("\n").filter((line) => line !== "");
  // The base here, and as each remote holds it. Git passes over one that does not stand.
  const bases = base === null ? [] : [`refs/heads/${base}`, `refs/remotes/${base}`, ...lines(await git(worktree, ["remote"])).map((remote) => `refs/remotes/${remote}/${base}`)];
  const listed = async (...which: string[]): Promise<string[]> => lines(await git(worktree, ["rev-list", "--reverse", "--full-history", ...which, "--ignore-missing", ...bases, "--", records], BRANCH_OUTPUT_BYTES));
  const own = await listed("--first-parent", `${from}..${to}`, "--not");
  const unpushed = new Set(await listed(`${from}..${to}`, "--not", "--remotes"));
  const respell = recordRespelling(worktree);
  const found: FoldersIn[] = [];
  for (const commit of new Set([...own, ...unpushed])) {
    const parents = (await git(worktree, ["rev-parse", `${commit}^@`])).split("\n").filter((line) => line !== "");
    const changes = await Promise.all(parents.map((parent) => treeChanges(worktree, parent, commit, ROOT)));
    // A merge made what it holds otherwise than each of its parents.
    const [first = [], ...others] = changes;
    const made = first.filter(({ path }) => others.every((each) => each.some((change) => change.path === path)));
    const paths: string[] = [];
    // What the commit's parents held: of a merge, which changes every record it brings, in those it made itself.
    let stood: (string | null)[] | undefined;
    for (const { path, now } of made) {
      const text = await textIn(worktree, now);
      if (text === null || !adds(text, [], respell)) continue;
      if (stood === undefined) {
        stood = [];
        for (const { was, path: held } of changes.flat()) if (made.some((each) => each.path === held)) stood.push(await textIn(worktree, was));
      }
      if (adds(text, stood, respell)) paths.push(path);
    }
    if (paths.length > 0) found.push({ commit, paths, pushed: !unpushed.has(commit) });
  }
  return found;
}

/** The bytes of a plain file, or null where none stands. */
function plainBytes(file: string): Buffer | null {
  return lstatSync(file, { throwIfNoEntry: false })?.isFile() === true ? readFileSync(file) : null;
}

/**
 * The text a record on the disk takes where the head holds it otherwise by the
 * rule alone: where each of its lines is the head's, or becomes the head's by
 * the rule. Null where it holds the head's text already, and where a line is
 * neither, which is a change no commit holds. Which lines the filter left as
 * they stood went by git's index at each `git add`, which a merge fills from
 * another branch or empties over a conflict, so no text but these two is read.
 * A line that the head holds with a folder in it and the disk without is such a
 * change too, as of a person who took it out. Git may turn the ends of the
 * lines as it stores a file, so those of the disk stay.
 */
function asHeadHolds(disk: string, head: string, respell: Respell): string | null {
  const plain = (line: string | undefined): string | undefined => line?.replace(/\r$/u, "");
  const [lines, held] = [disk.split("\n"), head.split("\n")];
  const gives = lines.map((line, at) => (plain(line) === plain(held[at]) ? line : respell(line)));
  const text = gives.join("\n");
  return text === disk || gives.length !== held.length || gives.some((line, at) => plain(line) !== plain(held[at])) ? null : text;
}

/**
 * Writes each record that the commits after `from` up to `to`, the worktree's
 * head, changed as the head holds it, where its text on the disk differs from
 * that by the rule alone (S45, `asHeadHolds`), so git lists no change of it
 * once the filter is gone. Any other text there stays.
 *
 * Git keeps the size of the file it stored beside the record's entry of the
 * index, and lists a file of another size as changed without reading it. So
 * the entry of each record those commits changed is written again as it
 * stands, with no size kept, but for one that holds a change staged for the
 * next commit, and git reads the file the next time it is asked.
 */
export async function diskAsCommitted(worktree: string, from: string, to: string): Promise<void> {
  const respell = recordRespelling(worktree);
  const changes: TreeChange[] = await treeChanges(worktree, from, to, ROOT);
  for (const { path, now } of changes) {
    const file = join(worktree, path);
    const text = (bytes: Buffer | null): string | null => (bytes === null ? null : textOfBytes(bytes));
    const disk = text(plainBytes(file));
    if (disk === null || respell(disk) === disk) continue;
    const head = await textIn(worktree, now);
    if (head === null) continue;
    const change = (each: string | null): string | null => (each === null ? null : asHeadHolds(each, head, respell));
    // Read again with the write, since git answered in a later turn of the thread.
    if (plainBytes(file) !== null) rewriteRecordFile(worktree, file, (bytes) => change(text(bytes)), (each) => change(each) ?? each ?? "");
  }
  if (changes.length === 0) return;
  const staged = new Set((await stagedChanges(worktree, ROOT)).map(({ path }) => path));
  await writesIndex(worktree, changes.flatMap(({ path, now }) => (now !== null && isFileEntry(now) && !staged.has(path) ? [{ path, entry: now }] : [])));
}
