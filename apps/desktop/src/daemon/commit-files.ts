// What a commit holds under the records root `agentory/`, kept in memory once
// git has said it (#2073). A chain computes where its work item stands anew
// before each stage, from the records its commits hold, so it asked git for
// the same file of the same commit several times over. A commit's whole id
// names one content for good, so an answer read by one cannot age.
//
// The first read of a commit lists all it holds under the root with one git,
// and each text is read once by the id of the object that holds it, which
// every commit with that text shares. Only a plain file and a link are
// answered from here, and that a path holds nothing. What else a reader asks,
// it asks git itself, by the call it gives: a name that can move, as `HEAD`, a
// branch's name, a shortened id or the index; a path outside the root, or one
// git reads otherwise than as it is spelt; a folder or a submodule in a file's
// place; and any read in a folder that is not the top of a worktree.
//
// What is kept belongs to the folder a caller named and to the `.git` that
// stood there, so a folder made again at a path is asked anew, and one that is
// gone fails in git's words. An answer is kept only of a git that ended by
// itself and printed what it was asked. Where such a git fails by itself, as
// the list does where the repository lost a folder of another work item, each
// reader that waited runs the call it gives, whose answer is not kept. The end
// of a git ended at its limit or by the daemon's close is given to those that
// waited, and the next reader asks git again. Nothing is written to disk.
//
// One name can still give another content under one id: a commit a person
// replaces with `git replace` after its first read is read as it was for as
// long as that read is kept, at the latest until the daemon starts again.
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { ROOT } from "../shared/protocol-repository";
import { endedAtClose, gitLimitMs, overdue } from "./bounded-git";
import { boundRead } from "./read-bound";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** How many bytes of memory the answers kept take together. */
export const KEPT_BYTES = 8 * 1024 * 1024;

/** What one answer takes beside its key and its text: its place in the map and the strings' own heads. */
const ANSWER_BYTES = 200;

/** How long, in milliseconds, after a git started another reader of the same answer still waits for it. One that comes later starts its own, so a git that a folder holds keeps nobody but those who asked with it, and ends nobody's read much before that read's own limit. */
const JOIN_MS = 2000;

/** What a string takes in memory: a byte for each of its characters where all are ASCII, and two otherwise. */
const bytesOf = (text: string): number => (Buffer.byteLength(text) === text.length ? text.length : 2 * text.length);

/** Texts by a key, up to `bound` bytes of memory with their keys: the one asked for longest ago leaves first. A text that takes more than the bound alone is not kept, and takes none of the others' places. */
export class KeptTexts {
  readonly #texts = new Map<string, { text: string; bytes: number }>();
  #bytes = 0;

  constructor(readonly bound: number) {}

  /** What the texts kept take together. */
  get bytes(): number {
    return this.#bytes;
  }

  get(key: string): string | undefined {
    const kept = this.#texts.get(key);
    if (kept === undefined) return undefined;
    // A map gives its keys in the order they were set, so the one set again is the last to leave.
    this.#texts.delete(key);
    this.#texts.set(key, kept);
    return kept.text;
  }

  /** Keeps the text, and gives whether it did. */
  keep(key: string, text: string): boolean {
    this.#drop(key);
    const bytes = bytesOf(key) + bytesOf(text) + ANSWER_BYTES;
    if (bytes > this.bound) return false;
    for (const oldest of this.#texts.keys()) {
      if (this.#bytes + bytes <= this.bound) break;
      this.#drop(oldest);
    }
    this.#texts.set(key, { text, bytes });
    this.#bytes += bytes;
    return true;
  }

  #drop(key: string): void {
    this.#bytes -= this.#texts.get(key)?.bytes ?? 0;
    this.#texts.delete(key);
  }
}

const kept = new KeptTexts(KEPT_BYTES);
/** The gits under way, by the key their answer is kept under, each with when it started. */
const asked = new Map<string, { began: number; answer: Promise<string | null> }>();

/** What is kept of a commit whose list is not: one longer than the whole bound, one of a name that was no whole id after all, or one that holds nothing. Its readers ask git. No list of git's holds it. */
const UNLISTED = "unlisted";

/** What git prints for the arguments in the folder, from memory where it is kept under `key`, and from the git another reader started within `JOIN_MS`; or null where that git failed by itself, and each reader that waited is to ask git its own way. `keeps` gives what is kept of what git printed, which is nothing of a git that failed or was ended. It throws the words of a git ended at its limit or by the daemon's close to each that waited, since a second git would take the reader's time twice. */
async function printed(folder: string, key: string, args: string[], keeps: (text: string) => void): Promise<string | null> {
  const text = kept.get(key);
  if (text !== undefined) return text;
  const under = asked.get(key);
  if (under !== undefined && performance.now() - under.began < JOIN_MS) return under.answer;
  const began = performance.now();
  const answer = git(folder, args, BRANCH_OUTPUT_BYTES)
    .then((said) => {
      keeps(said);
      return said;
    })
    .catch((error: Error) => {
      if ((error.cause as { ended?: true } | undefined)?.ended === true) throw error;
      return null;
    })
    .finally(() => asked.delete(key));
  asked.set(key, { began, answer });
  return answer;
}

/** What tells the `.git` that stands in a folder from another at the same path, for a linked worktree's file from what it named before too, or null where none stands there, as in a folder below a worktree's top and in a bare repository. A folder that does not answer holds this no longer than it would hold git: it throws what a git ended then says. */
async function gitThere(folder: string): Promise<string | null> {
  const limitMs = gitLimitMs();
  const bound = boundRead("git ls-tree", { limitMs });
  const cut = new Promise<never>((_, reject) => {
    bound.signal.addEventListener("abort", () => reject(new Error(bound.by() === "limit" ? overdue(["ls-tree"], limitMs) : endedAtClose(["ls-tree"]))), { once: true });
  });
  try {
    return await Promise.race([cut, stat(join(folder, ".git"), { bigint: true }).then((is) => [is.dev, is.ino, is.birthtimeNs, ...(is.isFile() ? [is.mtimeNs] : [])].join(":"), () => null)]);
  } finally {
    bound.over();
  }
}

/** A commit's whole id. Git reads so many digits as an object's id before any branch of that name. */
const WHOLE_ID = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u;

/** Whether git reads the path as it is spelt, in a commit and in its list: no part of it is empty, `.` or `..`, it holds no character that stands for bytes git's print gave no text for, nor one of a pattern, by which `git show` takes a path the commit does not hold for a pathspec, and git, which composes its arguments on macOS, takes it as given. */
const plain = (path: string): boolean => path.split("/").every((part) => part !== "" && part !== "." && part !== "..") && !/[\0\uFFFD*?[\\]/u.test(path) && path === path.normalize("NFC");

/** What a commit holds under the root, as `git ls-tree -r -t -z` prints it, with what its texts are kept under; or null where the reader asks git itself. It throws git's words where that git was ended. */
async function listOf(folder: string, commit: string): Promise<{ list: string; place: string } | null> {
  if (!WHOLE_ID.test(commit)) return null;
  const there = await gitThere(folder);
  if (there === null) return null;
  const place = `${folder}\0${there}\0`;
  const key = `${place}${commit}`;
  const list = await printed(folder, key, ["ls-tree", "-r", "-t", "-z", commit, "--", `${ROOT}/`], (said) => {
    // In a repository whose ids have another length, so many digits can be a branch's name. A list that holds nothing does not show which they are.
    const own = /^[0-7]{6} [a-z]+ ([0-9a-f]+)\t/u.exec(said)?.[1]?.length === commit.length;
    if (!own || !kept.keep(key, said)) kept.keep(key, UNLISTED);
  });
  return list === null || list === UNLISTED ? null : { list, place };
}

/** Where a list names the path, with what stands there, `blob`, `tree` or `commit`, and its object's id, or null where it does not. */
function entryOf(list: string, path: string): { at: number; type: string; id: string } | null {
  const named = `\t${path}\0`;
  for (let at = list.indexOf(named); at !== -1; at = list.indexOf(named, at + 1)) {
    // The words before the tab are an entry's only where this tab is the one git puts before a path, and not one in a path.
    const [, type = "", id = ""] = /^[0-7]{6} ([a-z]+) ([0-9a-f]+)$/u.exec(list.slice(list.lastIndexOf("\0", at) + 1, at)) ?? [];
    if (type !== "") return { at, type, id };
  }
  return null;
}

/** The text of the file, or of the link, at a path from the worktree's top, as a commit holds it, and null where the commit holds nothing there; or what `ask` gives, where git is to be asked itself. It throws git's words where git fails. */
export async function textAt(folder: string, commit: string, path: string, ask: () => Promise<string | null>): Promise<string | null> {
  const listed = path.startsWith(`${ROOT}/`) && plain(path) ? await listOf(folder, commit) : null;
  if (listed === null) return ask();
  const entry = entryOf(listed.list, path);
  if (entry === null) return null;
  if (entry.type !== "blob") return ask();
  // Apart from the key a list is kept under, so the id of a file, named as a commit, is asked of git, which refuses it.
  const key = `${listed.place}blob\0${entry.id}`;
  return (await printed(folder, key, ["cat-file", "blob", entry.id], (said) => void kept.keep(key, said))) ?? ask();
}

/** What a commit holds directly in a folder `inside` and at each path of `beside`, each by its path from the worktree's top, once, in git's order; or what `ask` gives, where git is to be asked itself. It throws git's words where git fails. */
export async function namesAt(folder: string, commit: string, inside: string, beside: readonly string[], ask: () => Promise<string[]>): Promise<string[]> {
  const listed = [inside, ...beside].every((path) => `${path}/`.startsWith(`${ROOT}/`) && plain(path)) ? await listOf(folder, commit) : null;
  if (listed === null) return ask();
  const { list } = listed;
  const holder = entryOf(list, inside);
  const others = beside.map((path) => ({ path, entry: entryOf(list, path) }));
  // Git enters a folder named beside another it enters, and names a submodule by its own path with or without the slash.
  if ((holder !== null && holder.type !== "tree") || others.some(({ entry }) => entry !== null && entry.type !== "blob")) return ask();
  const found = others.flatMap(({ path, entry }) => (entry === null ? [] : [{ path, at: entry.at }]));
  // A folder's entries follow its own, those of the folders in it among them.
  let from = holder === null ? list.length : holder.at + inside.length + 2;
  while (from < list.length) {
    const at = list.indexOf("\t", from);
    const end = list.indexOf("\0", at);
    const path = list.slice(at + 1, end);
    if (!path.startsWith(`${inside}/`)) break;
    if (!path.includes("/", inside.length + 1)) found.push({ path, at });
    from = end + 1;
  }
  return [...new Set(found.sort((one, other) => one.at - other.at).map(({ path }) => path))];
}
