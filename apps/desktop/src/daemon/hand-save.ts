// A person's save of a file of a work item's worktree from its Files tab:
// what a read of the file says of editing it (`editOf`), whether a request
// to save is taken (`saveTaken`), the write of the file whole, and the
// commit of that one path as the person's own (`saveFile`). Whether what
// runs in the work item holds the save, the worktree's turn the save runs in
// and the answer are the subject's (`daemon-hand-git.ts#HandGitSubject`),
// which calls `saveFile` in that turn.
//
// A save commits only where the branch's head, the index and the disk held
// the file alike before it and no ignore rule names it, so the commit holds
// the person's edit and nothing else; a file that held other uncommitted
// work, an untracked file and an ignored file are written and not committed.
// The commit runs as the person's commit from the Changes tab does
// (`hand-commit.ts`): with their identity, the repository's hooks and the
// environment the subject gives, with no trailer, and with what else is
// staged left staged. The closing records of the work item's directory are
// never saved, since no reading of the inspection counts a commit of one
// alone as a change (`chain/step.ts#closingRecord`). The text the window
// holds is a file's bytes only where they are UTF-8 and its line breaks are
// all of one kind, so any other file is read-only.
import { createHash, randomBytes } from "node:crypto";
import { lstat, open, readdir, rename, rm } from "node:fs/promises";
import { basename, dirname, join, relative } from "node:path";
import type { FileSave, FileSaved } from "../shared/protocol-hand-git";
import type { FileEdit } from "../shared/protocol-files";
import { closingRecord } from "./chain/step";
import { type BoundedGit, type CommitBounds, commitRunner } from "./bounded-git";
import { ignoredAmong } from "./commit-reads";
import { workItemDirectories } from "./decision-record";
import { DIFF_FILE_BYTES } from "./diff-reads";
import { ACT_WORDS, sentenceOf } from "./hand-git-act";
import { git, gitIn } from "./worktree-git";
import { whyNoCommit } from "./worktree-stands";

/** What a refusal of a save opens with. */
const NOT_SAVED = ACT_WORDS.save.notDone;

/** A refusal of a save: its words as the client is sent them, with nothing written. */
const refusal = (clause: string): Error => new Error(`${NOT_SAVED}: ${clause}.`);

/** The value `FileEdit.read` gives the bytes of a file: their SHA-256, in hexadecimal. */
export function readOf(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

/** Whether a text's line breaks are not all of one kind: a `\r` that no `\n` follows, or a `\r\n` beside a `\n` that no `\r` comes before. A text with no line break holds one kind. */
export function lineBreaksMixed(text: string): boolean {
  const pairs = text.match(/\r\n/gu)?.length ?? 0;
  const feeds = (text.match(/\n/gu)?.length ?? 0) - pairs;
  const returns = (text.match(/\r/gu)?.length ?? 0) - pairs;
  return returns > 0 || (pairs > 0 && feeds > 0);
}

/** Whether bytes are UTF-8 whole, so the text decoded from them encodes back to them. */
function utf8(bytes: Buffer): boolean {
  try {
    new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    return true;
  } catch {
    return false;
  }
}

/** The first folder above a path, joined from the worktree's top, that holds a `.git` of its own, so the path stands in a repository inside the worktree; or null where none does. */
async function repositoryAbove(worktree: string, parts: readonly string[]): Promise<string | null> {
  for (let at = 1; at < parts.length; at++) {
    const folder = parts.slice(0, at);
    if (await lstat(join(worktree, ...folder, ".git")).then(() => true, () => false)) return folder.join("/");
  }
  return null;
}

/**
 * Why a file of the worktree cannot be edited whatever runs in the work
 * item, as a clause, or null where it can, in this order: a part of its
 * path names an entry of its folder in other letters than the folder holds
 * it by; its path holds a `.git` part; it is a closing record of a
 * directory of the worktree whose `routing.md` names the branch; it stands
 * in a repository inside the worktree; its bytes are not UTF-8; and its line
 * breaks are mixed.
 *
 * The closing records and `.git` are compared with the path letter for
 * letter, as `chain/step.ts#closingRecord` and the pull request check
 * compare the paths git prints, which are the names the folders hold. A
 * volume that ignores case, as a Mac's does, finds a file by other letters
 * too, by a folding of its own. So the first check holds each part to the
 * names its folder lists, in Unicode's composed form, which git on a Mac
 * prints, and reads a part that its folder lists by no such name, and that
 * the volume still finds, as named in other letters. A folder that cannot be
 * listed, or a part the volume does not find, ends that check, and the read
 * of the file says the rest.
 */
async function whyReadOnly(worktree: string, branch: string | null, path: string, bytes: Buffer): Promise<string | null> {
  const parts = path.split("/");
  for (let at = 0; at < parts.length; at++) {
    const folder = join(worktree, ...parts.slice(0, at));
    const names = await readdir(folder).catch(() => null);
    if (names === null) break;
    const part = parts[at]!.normalize("NFC");
    if (names.some((name) => name.normalize("NFC") === part)) continue;
    // The folder lists no entry by these letters. Where the volume still finds one, it found it by its own folding, which no comparison written here repeats. `lstat` takes a link at the part as it stands, which `linkAbove` and the read judge.
    const found = await lstat(join(folder, parts[at]!)).then(
      () => true,
      () => false,
    );
    if (found) return `\`${path}\` names \`${parts.slice(0, at + 1).join("/")}\` in other letters than its folder holds it by, so Owlery saves no file by that path`;
    break;
  }
  if (parts.includes(".git")) return `\`${path}\` stands in a \`.git\` folder, which Owlery saves no file in`;
  if (workItemDirectories(worktree, branch).some((directory) => closingRecord(path, relative(worktree, directory)))) return `\`${path}\` is a closing record of the work item, which no reading of the inspection counts as a change, so Owlery saves none from the window`;
  const repository = await repositoryAbove(worktree, parts);
  if (repository !== null) return `\`${path}\` stands in the repository \`${repository}\` inside the worktree, which commits it itself`;
  if (!utf8(bytes)) return `\`${path}\` holds bytes that are not UTF-8, which a save from the window would rewrite`;
  if (lineBreaksMixed(bytes.toString("utf8"))) return `\`${path}\` mixes its line breaks, which a save from the window would make alike`;
  return null;
}

/**
 * Why a save of the file as the disk holds it now would commit nothing, as a
 * clause, or null where it would commit: an ignore rule names it, tracked or
 * not, as `git check-ignore --no-index` names it; git tracks no such path;
 * or the branch's head, the index and the disk do not hold it alike, as
 * `git status` reads them. The status takes no lock of the index and writes
 * none. It throws git's words where git cannot say.
 */
export async function whyNoSaveCommit(worktree: string, path: string): Promise<string | null> {
  if ((await ignoredAmong(worktree, [path])).length > 0) return `git ignores \`${path}\`, so nothing was committed`;
  const status = await git(worktree, ["--no-optional-locks", "--literal-pathspecs", "status", "--porcelain=v1", "-z", "--untracked-files=all", "--ignored=no", "--", path]);
  if (status === "") return null;
  if (status.startsWith("??")) return `git does not track \`${path}\`, so nothing was committed: the file stands in the Changes tab's changes not staged`;
  return `\`${path}\` held changes no commit holds before the save, so nothing was committed: the change stands in the Changes tab's changes not staged`;
}

/**
 * What a read of a file of the worktree says of editing it
 * (`protocol-files.ts#FileEdit`), from the bytes the read decoded its text
 * from: their `read`, why the file cannot be edited whatever runs, as a
 * sentence, and whether a save of it would commit, false for a file that
 * cannot be edited. Where git cannot say whether a save would commit, the
 * file cannot be edited, and git's words say why.
 */
export async function editOf(worktree: string, branch: string | null, path: string, bytes: Buffer): Promise<FileEdit> {
  const read = readOf(bytes);
  const why = await whyReadOnly(worktree, branch, path, bytes);
  if (why !== null) return { read, readOnly: sentenceOf(why), commits: false };
  try {
    return { read, readOnly: null, commits: (await whyNoSaveCommit(worktree, path)) === null };
  } catch (error) {
    return { read, readOnly: sentenceOf(gitCannotSay(path, error)), commits: false };
  }
}

/** The clause of a file whose save git cannot say would commit or not, with git's words. */
function gitCannotSay(path: string, error: unknown): string {
  return `git cannot say whether a save of \`${path}\` would commit: ${error instanceof Error ? error.message : String(error)}`;
}

/** Whether a client's path names a place inside a worktree by its path from the worktree's top, as a read of the Files tab takes one (`diff-request.ts#pathNamed`). */
function insideWorktree(path: unknown): path is string {
  return typeof path === "string" && path !== "" && !path.split("/").some((part) => part === "" || part === "." || part === "..");
}

/**
 * Whether a client's `saveWorktreeFile` request is taken: its path, its
 * text, its read and its message, each as whatever arrived. It refuses with
 * the first of these that holds: a path that names no place inside the
 * worktree by its path from the worktree's top; a text, a read or a message
 * that is no text; a text past `DIFF_FILE_BYTES` once encoded; and a text
 * that does not encode to UTF-8 and back to itself, as one holding a lone
 * surrogate does not.
 */
export function saveTaken(request: { path: unknown; text: unknown; read: unknown; message: unknown }): { refused: string } | FileSave {
  const { path, text, read, message } = request;
  const refused = (clause: string): { refused: string } => ({ refused: refusal(clause).message });
  if (!insideWorktree(path)) return refused(`Owlery saves a file only by its path inside the work item's worktree, and \`${String(path)}\` is no such path`);
  if (typeof text !== "string") return refused("the request carries no text");
  if (typeof read !== "string") return refused("the request names no read the edit started from");
  if (typeof message !== "string") return refused("the request carries no message");
  const bytes = Buffer.from(text, "utf8");
  if (bytes.length > DIFF_FILE_BYTES) return refused(`the text holds ${String(bytes.length)} bytes, more than the ${String(DIFF_FILE_BYTES)} Owlery saves`);
  if (bytes.toString("utf8") !== text) return refused("the text does not encode to UTF-8 and back to itself");
  return { path, text, read, message };
}

/** The bytes of the file at a path, up to one past `DIFF_FILE_BYTES`, which is enough to tell them from any the window was sent. */
async function bytesOf(full: string): Promise<Buffer> {
  const file = await open(full, "r");
  try {
    const bytes = Buffer.alloc(DIFF_FILE_BYTES + 1);
    let read = 0;
    for (;;) {
      const { bytesRead } = await file.read(bytes, read, bytes.length - read, null);
      if (bytesRead === 0 || read + bytesRead === bytes.length) return bytes.subarray(0, read + bytesRead);
      read += bytesRead;
    }
  } finally {
    await file.close();
  }
}

/** The first of a path's folders, joined from the top, that is a symbolic link, or null where none is. A part that stands nowhere ends the search. */
async function linkAbove(worktree: string, parts: readonly string[]): Promise<string | null> {
  for (let at = 1; at < parts.length; at++) {
    const stat = await lstat(join(worktree, ...parts.slice(0, at))).catch(() => null);
    if (stat === null) return null;
    if (stat.isSymbolicLink()) return parts.slice(0, at).join("/");
  }
  return null;
}

/**
 * Writes the bytes in place of the file whole, with the mode given: into a
 * new file beside it, which is then renamed over it, so a write cut at any
 * point leaves the file with its old bytes whole or its new ones whole, and
 * a link at the path would be replaced and never written through. A write
 * that fails removes the new file.
 */
async function writeWhole(full: string, bytes: Buffer, mode: number): Promise<void> {
  const beside = join(dirname(full), `.${basename(full)}.owlery-save-${randomBytes(6).toString("hex")}`);
  try {
    const file = await open(beside, "wx", mode);
    try {
      await file.writeFile(bytes);
      // The mode given at the open is masked by the process's umask.
      await file.chmod(mode);
      await file.sync();
    } finally {
      await file.close();
    }
    await rename(beside, full);
  } catch (error) {
    await rm(beside, { force: true });
    throw error;
  }
}

/** The commit the worktree's `HEAD` names, whole, or null where git cannot read it. */
async function headOf(worktree: string): Promise<string | null> {
  const read = await gitIn(worktree, ["rev-parse", "--verify", "--quiet", "HEAD"]);
  return read.failed ? null : (read.printed[0] ?? null);
}

/**
 * Commits the one path with the message, as the person's own commit: one
 * `git commit` that names the path, so what else is staged stays staged,
 * under `bounds`, as `bounded-git.ts#commitRunner` states. Git stages
 * the path for such a commit in an index of its own and writes it into the
 * worktree's index only once the commit stands, so where git refuses or the
 * bounds end it the file stands written and not staged, and the answer
 * carries git's output as git printed it, or why the bounds ended it. A git
 * that cannot be started, as with an environment Node refuses to start a
 * process with, is answered the same way, with why it did not start, since
 * the file stands written. A commit that stands after git was ended, as in
 * a hook that runs after it, is given as made.
 */
async function commitOne(worktree: string, path: string, message: string, bounds: CommitBounds): Promise<FileSaved> {
  const before = await headOf(worktree);
  const committed = await commitRunner({ ...bounds, hooks: "kept" })(worktree, ["commit", "-m", message, "--", `:(literal)${path}`]).catch((error: unknown): BoundedGit => ({ code: null, said: `git commit did not start: ${error instanceof Error ? error.message : String(error)}`, ended: null }));
  const after = await headOf(worktree);
  if (after !== null && after !== before) return { commit: after, uncommitted: null };
  return { commit: null, uncommitted: committed.ended === null ? committed.said || `git commit exited with code ${String(committed.code)}` : sentenceOf(committed.ended) };
}

/** Where a save writes, and the environment the person's commit runs with, read only where the save commits. */
export interface SavePlace {
  worktree: string;
  branch: string | null;
  environment: () => Promise<Record<string, string>>;
}

/**
 * Saves a file of a worktree as a request `saveTaken` took asks, once the
 * caller has read that nothing holds the work item
 * (`hand-git-act.ts#saveTurn`). It throws a sentence that opens by saying
 * nothing was saved, with no byte written, for a link among the folders
 * above the path, a path that holds no file now, a file whose bytes are not
 * those `read` names, each read once before git's reads and again after
 * them, just before the write, a file `editOf` reads as one that cannot be edited,
 * and, where the save would commit, an empty message, a message holding a
 * NUL character, a work item with no branch, a worktree that cannot take a
 * commit on it (`worktree-stands.ts#whyNoCommit`) and an environment of the
 * commit the place cannot read, which it reads before the write; and for a
 * write the file's folder does not take, which leaves the file whole. No
 * step after the write throws. Otherwise it writes the text's bytes
 * in place of the file whole, with the file's mode, and commits the path
 * where `whyNoSaveCommit` says the save commits, under `bounds` with the
 * place's environment. It answers with the new commit, or with why nothing
 * was committed: that sentence, git's output where git refused, why the
 * bounds ended it, or why git did not start (`commitOne`).
 */
export async function saveFile(place: SavePlace, save: FileSave, bounds: CommitBounds = {}): Promise<FileSaved> {
  const { worktree, branch } = place;
  const { path, text, read, message } = save;
  const parts = path.split("/");
  const link = await linkAbove(worktree, parts);
  if (link !== null) throw refusal(`\`${link}\` is a link, and Owlery writes no file through a link`);
  const full = join(worktree, path);
  const stat = await lstat(full).catch(() => null);
  if (stat === null || !stat.isFile()) throw refusal(`\`${path}\` is no file now, so the file the edit started from is gone`);
  const bytes = await bytesOf(full);
  if (readOf(bytes) !== read) throw refusal(`\`${path}\` changed on disk since the edit began`);
  const why = await whyReadOnly(worktree, branch, path, bytes);
  if (why !== null) throw refusal(why);
  const uncommitted = await whyNoSaveCommit(worktree, path).catch((error: unknown) => {
    throw refusal(gitCannotSay(path, error));
  });
  // What follows the write: the commit, with the environment it runs with, or why nothing is committed.
  let after: { env: Record<string, string> } | { none: string };
  if (uncommitted !== null) after = { none: uncommitted };
  else {
    if (message.trim() === "") throw refusal("the message is empty");
    if (message.includes("\u0000")) throw refusal("the message holds a NUL character, which git takes in no commit message");
    if (branch === null) throw refusal("the work item has no branch yet");
    const stands = await whyNoCommit(worktree, branch);
    if (stands !== null) throw refusal(stands);
    // Read before the write, so an environment that cannot be read leaves the file as it stood.
    const env = await place.environment().catch((error: unknown) => {
      throw refusal(`the environment the commit runs with could not be read: ${error instanceof Error ? error.message : String(error)}`);
    });
    after = { env };
  }
  // The bytes are read again after git's reads, so a write or a removal that landed while git read is refused and not replaced. A rename cannot compare its target first, so the span of this read and the write stays open.
  const now = await bytesOf(full).catch(() => null);
  if (now === null) throw refusal(`\`${path}\` is no file now, so the file the edit started from is gone`);
  if (readOf(now) !== read) throw refusal(`\`${path}\` changed on disk since the edit began`);
  await writeWhole(full, Buffer.from(text, "utf8"), stat.mode & 0o7777).catch((error: unknown) => {
    throw refusal(`\`${path}\` could not be written: ${error instanceof Error ? error.message : String(error)}`);
  });
  if ("none" in after) return { commit: null, uncommitted: sentenceOf(after.none) };
  return commitOne(worktree, path, message, { ...bounds, env: after.env });
}
