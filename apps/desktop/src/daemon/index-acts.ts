// The index acts of a work item's Changes tab (`changeIndex`): a file or one
// hunk put into git's index from the changes not staged, or taken out of it
// from the staged changes, in the work item's worktree. An act reads the
// file's hunks again, with the options the tab read them with
// (`diff-reads.ts`), and acts only where the file still holds the hunk it
// names, with the same four numbers and the same lines. A hunk is staged by
// applying it, as git printed it under its file's head, to the index with
// `git apply --cached`, and unstaged by applying the staged hunk reversed, so
// the index keeps whatever else the person, a shell or an agent staged. A
// whole file is staged with `git add` and unstaged with `git reset`. A
// submodule is staged with `git update-index`, which reads the commit its
// folder stands at and starts nothing. A `git add` runs a `git status` inside
// a submodule whose commit is the index's, as where it went back since the act
// read it, and with it what the submodule's own configuration names (#314).
// Applying a patch does not ask the ignore rules, so a stage asks them itself, and
// refuses every path they name, tracked or not. A path git lists as unmerged
// is refused, since `git add` of it would resolve the conflict. No lock of
// git's is removed: where another git holds the index, the act fails with
// git's words.
import { lstat, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { DiffHunk, DiffLine } from "../shared/protocol-diff";
import { ACT_SOURCE, type IndexAct } from "../shared/protocol-hand-git";
import { type CommitBounds, commitRunner, execGit } from "./bounded-git";
import { DIFF_FILE_BYTES, DIFF_OPTIONS, sourceFile } from "./diff-reads";
import { readDiff } from "./diff-text";
import { onIndexCopy } from "./index-copy";

/** The mark git prints before a line of each kind. */
const MARKS: Readonly<Record<DiffLine["kind"], string>> = { context: " ", added: "+", removed: "-" };

/** The words of what an act did not do, in its refusals. */
const NOT_DONE: Readonly<Record<IndexAct, string>> = { stage: "Nothing was staged", unstage: "Nothing was unstaged" };

/** The words of a source, in a refusal that says it no longer holds a file. */
const SOURCE_WORDS: Readonly<Record<IndexAct, string>> = { stage: "the changes not staged", unstage: "the staged changes" };

/** Whether two hunks are one: the same four numbers, and lines of the same kinds and texts, each ending in a newline or not alike. A line's numbers follow from the hunk's, and its `@@` line's text after the numbers is git's, so neither is compared. */
export function sameHunk(one: DiffHunk, other: DiffHunk): boolean {
  if (one.oldStart !== other.oldStart || one.oldLines !== other.oldLines || one.newStart !== other.newStart || one.newLines !== other.newLines || one.lines.length !== other.lines.length) return false;
  return one.lines.every((line, at) => {
    const twin = other.lines[at]!;
    return line.kind === twin.kind && line.text === twin.text && (line.noNewline === true) === (twin.noNewline === true);
  });
}

/** One hunk's text as git prints it: its `@@` line, each line after its mark, and git's note after the line that ends with no newline. */
export function hunkText(hunk: DiffHunk): string {
  const lines = hunk.lines.flatMap((line) => [`${MARKS[line.kind]}${line.text}`, ...(line.noNewline === true ? ["\\ No newline at end of file"] : [])]);
  return `${[hunk.header, ...lines].join("\n")}\n`;
}

/** One file of git's diff: its path, the lines of its head up to its first hunk, and its hunks. */
interface PrintedFile {
  path: string;
  head: string;
  hunks: DiffHunk[];
}

/** The files git's diff printed, each cut from its `diff --git` line to the next one. A path whose kind changed is two files of one path, each with its own head. */
function printedFiles(printed: string): PrintedFile[] {
  const lines = printed.split("\n");
  if (lines.at(-1) === "") lines.pop();
  const starts = lines.flatMap((line, at) => (line.startsWith("diff --git ") ? [at] : []));
  return starts.flatMap((start, index) => {
    const own = lines.slice(start, starts[index + 1] ?? lines.length);
    const [file] = readDiff(`${own.join("\n")}\n`);
    if (file === undefined) return [];
    // A line of a hunk opens with its mark, so the first line that opens with `@@ -` is the first hunk's head.
    const first = own.findIndex((line) => line.startsWith("@@ -"));
    return [{ path: file.path, head: `${own.slice(0, first === -1 ? own.length : first).join("\n")}\n`, hunks: file.hunks }];
  });
}

/** Runs a git that reads, with paths read as they are, and gives what it printed, or null past `bound` bytes. `env` is git's environment, the daemon's own where none is given. It throws git's words where git failed. */
function gitRead(worktree: string, args: string[], bound = 1024 * 1024, env?: NodeJS.ProcessEnv): Promise<string | null> {
  return new Promise((resolve, reject) => {
    execGit(["--literal-pathspecs", ...args], { cwd: worktree, encoding: "utf8", maxBuffer: bound, env }, (error, stdout, stderr) => {
      if ((error as { code?: unknown } | null)?.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") resolve(null);
      else if (error) reject(new Error(stderr.trim() || error.message));
      else resolve(stdout);
    });
  });
}

/** Whether the repository's ignore rules name the path, tracked or not, as `git check-ignore --no-index` reads them. It throws git's words where git fails other than by naming nothing. */
function ignored(worktree: string, path: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    execGit(["check-ignore", "--no-index", "--quiet", "--", path], { cwd: worktree, encoding: "utf8" }, (error, _stdout, stderr) => {
      // Exit code 1: the rules name no path given.
      if (error === null) resolve(true);
      else if (error.code === 1) resolve(false);
      else reject(new Error(String(stderr).trim() || error.message));
    });
  });
}

/** Whether git lists the path as unmerged in the index. */
async function unmerged(worktree: string, path: string): Promise<boolean> {
  const printed = (await gitRead(worktree, ["ls-files", "--unmerged", "-z", "--", path])) ?? "";
  return printed.split("\0").some((entry) => entry.slice(entry.indexOf("\t") + 1) === path);
}

/** The diff of one path in the act's source, as the Changes tab read it (`diff-reads.ts#sourceFile`), that of the changes not staged on a copy of the index as the tab's read is, or null past `DIFF_FILE_BYTES`. */
function sourceDiff(worktree: string, act: IndexAct, path: string): Promise<string | null> {
  // The revisions `diff-reads.ts` reads each source with: the worktree against the index, and the index against the worktree's head.
  const revisions = act === "stage" ? ["-2"] : ["--cached", "HEAD"];
  const read = (env?: NodeJS.ProcessEnv): Promise<string | null> => gitRead(worktree, ["diff", ...DIFF_OPTIONS, "-U3", ...revisions, "--", path], DIFF_FILE_BYTES, env);
  return act === "stage" ? onIndexCopy(worktree, read) : read();
}

/**
 * Puts a file or one hunk into the index of a worktree, or takes one out of
 * it. `stage` reads the changes not staged, `unstage` the staged changes,
 * and `hunk` null names the whole file. The act reads the path's hunks again
 * now, and acts only on the hunk with the four numbers and the lines `hunk`
 * gives; for a whole file, only where the source still holds the path. An
 * untracked file's one hunk, which git prints for no file of the index, is
 * staged by adding the file. The commands that write the index run under
 * `bounds`, as `bounded-git.ts#commitRunner` states.
 *
 * It throws a sentence, with the index as it stood, for a stage of a path the
 * ignore rules name, for an unmerged path, for a repository inside the
 * worktree that no submodule registers staged whole, for a submodule staged
 * whole whose commit did not move, for a hunk the file no longer holds, for a
 * file the source no longer holds, and for a hunk of a file whose diff passes
 * `DIFF_FILE_BYTES`. A registered submodule whose commit moved, staged whole,
 * moves its link to the commit its folder holds, and a tracked file whose
 * place a folder took stages its removal alone. Where git fails, as where
 * another git holds the index's lock, it throws git's words, and where the bounds end git, why they did.
 */
export async function changeIndex(worktree: string, act: IndexAct, path: string, hunk: DiffHunk | null, bounds: CommitBounds = {}): Promise<void> {
  const refused = (why: string): Error => new Error(`${NOT_DONE[act]}: ${why}`);
  if (act === "stage" && (await ignored(worktree, path))) throw refused(`the repository's ignore rules name \`${path}\`, and Owlery stages no path they name.`);
  if (await unmerged(worktree, path)) throw refused(`\`${path}\` is unmerged, and Owlery leaves a conflict to the person's own git.`);
  const write = commitRunner(bounds);
  const run = async (args: string[]): Promise<void> => {
    const ran = await write(worktree, ["--literal-pathspecs", ...args]);
    if (ran.ended !== null) throw new Error(ran.ended);
    if (ran.code !== 0) throw new Error(ran.said || `git ${args[0] ?? ""} failed`);
  };
  const place = { worktree, branch: null, baseCommit: null, baseBranch: null };
  if (hunk === null) {
    const body = await sourceFile(place, { kind: ACT_SOURCE[act] }, path);
    if (body.kind === "gone") throw refused(`${SOURCE_WORDS[act]} no longer hold \`${path}\`.`);
    // Git stages a submodule's commit, so an `add` of one whose files alone changed would stage nothing and say nothing.
    if (body.kind === "text" && body.submodule !== undefined && body.hunks.length === 0) throw refused(`git stages the commit of the submodule \`${path}\`, which did not move, and its files are committed inside it.`);
    if (act === "unstage") return run(["reset", "--quiet", "--", path]);
    if ((await lstat(join(worktree, path)).catch(() => null))?.isDirectory() === true) {
      // What the index holds at the folder's path, as `<mode> <object> <stage>\t<path>`: nothing for a repository inside the worktree that no submodule registers, a link (mode 160000) for a registered submodule, and a file's entry where a folder now stands in the file's place.
      const indexed = ((await gitRead(worktree, ["ls-files", "--stage", "-z", "--", path])) ?? "").split("\0").find((entry) => entry.slice(entry.indexOf("\t") + 1) === path);
      // `git add` of a repository no submodule registers would make it a link to that repository's commit.
      if (indexed === undefined) throw refused(`\`${path}\` is a repository of its own inside the worktree, which Owlery does not stage.`);
      // The changes not staged list a file whose place a folder took as deleted: its removal is staged, and nothing of the folder.
      if (!indexed.startsWith("160000 ")) return run(["rm", "--cached", "--quiet", "--", path]);
      // A registered submodule's link moves to the commit its folder holds, as its hunk's act moves it.
      return run(["update-index", "--add", "--", path]);
    }
    // A submodule whose folder is gone has its link's removal staged, as a deleted file has its own.
    return run(["add", "--all", "--", path]);
  }
  const printed = await sourceDiff(worktree, act, path);
  if (printed === null) throw refused(`the diff of \`${path}\` is too large to ${act} one hunk of it. ${act === "stage" ? "Stage" : "Unstage"} the whole file.`);
  for (const file of printedFiles(printed)) {
    if (file.path !== path) continue;
    const found = file.hunks.find((each) => sameHunk(each, hunk));
    if (found !== undefined) return applied(worktree, `${file.head}${hunkText(found)}`, act === "unstage", run);
  }
  // An untracked file is in no diff of git's, and its one hunk is the file whole.
  if (act === "stage" && printed === "") {
    const body = await sourceFile(place, { kind: "unstaged" }, path);
    if (body.kind === "text" && body.hunks.some((each) => sameHunk(each, hunk))) return run(["add", "--", path]);
  }
  throw refused(`\`${path}\` changed since the view read it, and no longer holds that hunk.`);
}

/** Applies a patch to the index, reversed where `reverse`, from a file of its own under the system's temporary folder, removed after. */
async function applied(worktree: string, patch: string, reverse: boolean, run: (args: string[]) => Promise<void>): Promise<void> {
  const folder = await mkdtemp(join(tmpdir(), "owlery-hunk-"));
  try {
    const file = join(folder, "hunk.patch");
    await writeFile(file, patch);
    await run(["apply", "--cached", ...(reverse ? ["--reverse"] : []), file]);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
