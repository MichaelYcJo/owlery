// Reading a source repository of a shared workflow or inspector module with
// the person's own git: the commit the source's `HEAD` names, and the files
// and folders a commit holds under `agentory/workflows/` and
// `agentory/inspectors/`, the paths a repository keeps its own at. A read
// fetches into a bare repository of its own under the system's temporary
// folder, which it removes when it ends, so nothing of a source stays on the
// machine between reads (docs/architecture.md, *Memory design*). It fetches
// one commit at a time, with its trees and no file, and then the files it
// reads by their ids, so a source's history and its other paths are not
// fetched where the host serves a part of a commit.
//
// Each git runs with no terminal prompt, as the leader of a process group of
// its own, under a time limit counted from its start: at the limit, or at the
// daemon's close, the group is ended, so a transport git started ends with
// it. The keeper of the reads, `SourceReads`, refuses a read asked for after
// its close and resolves its close once every read asked for before has
// ended and removed its folder. The same keeper reads the checkout's commit,
// which needs no network, so the close waits for those git too.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "../shared/protocol-repository";
import { type GitStart, gitStart } from "./git-hooks";
import { REPOSITORY_FILE_BYTES } from "./repository-file";

/** How long, in milliseconds, one git of a read runs before it is ended. */
export const SOURCE_READ_MS = 30_000;

/** How long, in milliseconds, an ended git is given after SIGTERM before its group is sent SIGKILL. */
const END_GRACE_MS = 2_000;

/** How long, in milliseconds, a git that exited is given for its pipes to deliver what it printed, where a process it left holds them open. */
const PRINTED_GRACE_MS = 300;

/** The most of what one git prints that a read keeps: a listing of the two folders, or the bytes of every plain file within the bound that one commit holds there, which one git prints. A commit whose files there pass it is not read. */
const PRINTED_BYTES = 64 * 1024 * 1024;

/** The folders of a commit a read lists, from the repository's top: where a repository keeps its workflows and its inspector modules. */
export const SOURCE_FOLDERS = [`${ROOT}/workflows`, `${ROOT}/inspectors`] as const;

/** The modes git gives a plain file: one it cannot run, and one it can. A link and a submodule have other modes. */
export const PLAIN_MODES = ["100644", "100755"];

/** What a commit holds at one path: its mode and object as git lists them, its size in bytes where the read listed sizes, which a read of a commit's files does and a read of its tree alone does not, and 0 otherwise, and its bytes where it is a plain file within `REPOSITORY_FILE_BYTES` and the read asked for them. */
export interface TreeFile {
  mode: string;
  object: string;
  bytes: number;
  content: Buffer | null;
}

/** What a commit holds under `SOURCE_FOLDERS`, by each path from the repository's top. A folder has no entry of its own. */
export type Tree = ReadonlyMap<string, TreeFile>;

/** A source that could not be read: its message is the sentence the dialog shows, which names the address and says why, with git's first line where git printed one. `ended` is true where git was ended, at its limit or at the close, so git gave no answer of the source's. */
export class SourceUnread extends Error {
  constructor(
    message: string,
    readonly ended = false,
  ) {
    super(message);
  }
}

/** How one git ended: its exit code, null where a signal ended it or it could not start, what it printed on each stream, and why the read ended it, at the limit or at the close, or null where it did not. */
interface Ran {
  code: number | null;
  stdout: Buffer;
  stderr: string;
  ended: string | null;
}

/** The first line of what git printed that is not empty and no warning or hint, which says why it failed, without `fatal: ` or `error: ` before it. */
function firstLine(printed: string): string | null {
  const line = printed
    .split("\n")
    .map((text) => text.trim())
    .find((text) => text !== "" && !/^(warning|hint): /u.test(text));
  return line === undefined ? null : line.replace(/^(fatal|error): /u, "");
}

/** The entries of `git ls-tree -r -z`, with `-l` or without, each by its path. */
function treeOf(printed: string): Map<string, TreeFile> {
  const tree = new Map<string, TreeFile>();
  for (const line of printed.split("\0")) {
    const match = /^(\d+) \S+ (\S+)(?: +(\S+))?\t(.+)$/su.exec(line.replace(/^\n+/u, ""));
    if (match === null) continue;
    const [, mode = "", object = "", size, path = ""] = match;
    tree.set(path, { mode, object, bytes: size !== undefined && /^\d+$/u.test(size) ? Number(size) : 0, content: null });
  }
  return tree;
}

/** A store of a source being read: a bare repository of its own, and the reads git makes in it. */
export interface SourceStore {
  /** The commit the source's `HEAD` names. It throws a `SourceUnread` where git cannot read the source. */
  head(address: string): Promise<string>;
  /** Fetches each of `commits` from the source by its id, with its trees and no file. It throws a `SourceUnread` where git cannot fetch one. */
  fetch(address: string, commits: readonly string[]): Promise<void>;
  /** What a commit fetched before holds under `SOURCE_FOLDERS`: with the bytes of each plain file within the bound where `contents`, which fetches the commit's files there from the source first. It throws a `SourceUnread` where the files cannot be fetched. */
  tree(address: string, commit: string, contents: boolean): Promise<Tree>;
}

/**
 * The daemon's reads of sources, and of a checkout's commit, under one
 * close. `limitMs` bounds each git of a read, `SOURCE_READ_MS` where none is
 * given.
 */
export class SourceReads {
  private readonly closing = new AbortController();
  // Every read asked for that has not ended, its folder's removal among it, which the close waits for.
  private readonly underWay = new Set<Promise<unknown>>();

  constructor(private readonly options: { limitMs?: number } = {}) {}

  /**
   * Runs `work` with a store of its own, a bare repository made for it under
   * the system's temporary folder, and removes the store once `work` has
   * ended, however it ended. A read asked for after the close runs no git,
   * and is refused.
   */
  read<T>(work: (store: SourceStore) => Promise<T>): Promise<T> {
    if (this.closing.signal.aborted) return Promise.reject(new SourceUnread("Owlery is closing, so no source is read.", true));
    return this.track(this.readIn(work));
  }

  /** Holds a read under way until it has ended, so the close waits for it. */
  private track<T>(reading: Promise<T>): Promise<T> {
    this.underWay.add(reading);
    const done = (): void => void this.underWay.delete(reading);
    reading.then(done, done);
    return reading;
  }

  /**
   * What the commit `commit` of the checkout at `folder` holds under
   * `SOURCE_FOLDERS`, with the bytes of each plain file within the bound:
   * none where `commit` is null, a checkout with no commit. It throws git's
   * words where git cannot read the commit.
   */
  checkoutTree(folder: string, commit: string | null): Promise<Tree> {
    if (commit === null) return Promise.resolve(new Map());
    if (this.closing.signal.aborted) return Promise.reject(new Error("Owlery is closing, so the checkout is not read."));
    return this.track(this.contents(folder, commit, null));
  }

  /** Ends every git of a read under way, refuses every read asked for afterwards, and resolves once every read asked for before has ended and removed its store. */
  async close(): Promise<void> {
    this.closing.abort();
    await Promise.all([...this.underWay].map((reading) => reading.catch(() => undefined)));
  }

  private async readIn<T>(work: (store: SourceStore) => Promise<T>): Promise<T> {
    const folder = mkdtempSync(join(tmpdir(), "owlery-source-"));
    try {
      const made = await this.git(folder, ["init", "--quiet", "--bare"]);
      if (made.code !== 0) throw new Error(firstLine(made.stderr) ?? made.ended ?? "git could not make a repository to read the source in");
      return await work({
        head: (address) => this.head(folder, address),
        fetch: (address, commits) => this.fetch(folder, address, commits),
        tree: (address, commit, contents) => this.contents(folder, commit, contents ? address : undefined),
      });
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }

  /** The sentence of a source whose read by git failed or was ended. */
  private unread(address: string, ran: Ran): SourceUnread {
    if (ran.ended !== null) return new SourceUnread(`\`${address}\` could not be read: ${ran.ended}.`, true);
    const line = firstLine(ran.stderr);
    return new SourceUnread(`\`${address}\` could not be read${line === null ? "" : `: ${line}`}.`);
  }

  private async head(folder: string, address: string): Promise<string> {
    const ran = await this.git(folder, ["ls-remote", address, "HEAD"]);
    if (ran.code !== 0 || ran.ended !== null) throw this.unread(address, ran);
    const commit = /^([0-9a-f]{40}|[0-9a-f]{64})\tHEAD$/mu.exec(ran.stdout.toString("utf8"))?.[1];
    if (commit === undefined) throw new SourceUnread(`\`${address}\` could not be read: its repository names no commit as its HEAD.`);
    return commit;
  }

  private async fetch(folder: string, address: string, objects: readonly string[]): Promise<void> {
    if (objects.length === 0) return;
    // The ids go on git's input, one a line, so the command line stays the same length however many files a commit holds.
    const ran = await this.git(folder, ["fetch", "--quiet", "--no-tags", "--no-write-fetch-head", "--no-recurse-submodules", "--no-auto-maintenance", "--depth=1", "--filter=blob:none", "--stdin", address], `${objects.join("\n")}\n`);
    if (ran.code !== 0 || ran.ended !== null) throw this.unread(address, ran);
  }

  /** What `commit` holds under `SOURCE_FOLDERS` in the repository at `folder`, with the bytes of each plain file within the bound where `from` is given or null, the files fetched from the source `from` first where it is an address. */
  private async contents(folder: string, commit: string, from: string | null | undefined): Promise<Tree> {
    if (from !== null) {
      const listed = await this.git(folder, ["ls-tree", "-r", "-z", commit, "--", ...SOURCE_FOLDERS]);
      if (listed.code !== 0 || listed.ended !== null) throw new Error(firstLine(listed.stderr) ?? listed.ended ?? `git could not list the commit \`${commit}\``);
      const bare = treeOf(listed.stdout.toString("utf8"));
      if (from === undefined) return bare;
      // A file and a link are blobs, and a submodule is a commit git does not fetch, so each blob is fetched and the sizes read once it is here.
      await this.fetch(folder, from, [...new Set([...bare.values()].filter((file) => file.mode !== "160000").map((file) => file.object))]);
    }
    const sized = await this.git(folder, ["ls-tree", "-r", "-l", "-z", commit, "--", ...SOURCE_FOLDERS]);
    if (sized.code !== 0 || sized.ended !== null) throw new Error(firstLine(sized.stderr) ?? sized.ended ?? `git could not list the commit \`${commit}\``);
    const tree = treeOf(sized.stdout.toString("utf8"));
    const readable = [...tree.entries()].filter(([, file]) => PLAIN_MODES.includes(file.mode) && file.bytes <= REPOSITORY_FILE_BYTES);
    if (readable.length === 0) return tree;
    // One git prints every file, as "<id> blob <size>\n<bytes>\n" for each id on its input in their order, and "<id> missing\n" for one the store lacks; what it prints past PRINTED_BYTES is not kept.
    const ran = await this.git(folder, ["cat-file", "--batch"], `${readable.map(([, file]) => file.object).join("\n")}\n`);
    if (ran.code !== 0 || ran.ended !== null) throw new Error(firstLine(ran.stderr) ?? ran.ended ?? `git could not read the files of the commit \`${commit}\``);
    // What is kept reaches PRINTED_BYTES only where git printed that much, so an output cut short never reaches the reading below, and each file there ends at the newline git prints after it.
    if (ran.stdout.length >= PRINTED_BYTES) throw new Error(`The files under \`${SOURCE_FOLDERS[0]}/\` and \`${SOURCE_FOLDERS[1]}/\` at the commit \`${commit}\` hold more than ${String(PRINTED_BYTES / 1024 / 1024)} MiB, which is more than Owlery reads of one commit.`);
    let at = 0;
    for (const [path, file] of readable) {
      const end = ran.stdout.indexOf(10, at);
      const size = end === -1 ? undefined : new RegExp(`^${file.object} blob (\\d+)$`, "u").exec(ran.stdout.subarray(at, end).toString("utf8"))?.[1];
      const after = end + 1 + Number(size ?? Number.NaN);
      if (!(after < ran.stdout.length)) throw new Error(`git could not read \`${path}\` at the commit \`${commit}\``);
      tree.set(path, { ...file, content: ran.stdout.subarray(end + 1, after) });
      at = after + 1;
    }
    return tree;
  }

  /**
   * Runs git in `cwd` with `args`, with `input` on its input where it is
   * given and no input otherwise, with no terminal prompt, and with no lazy
   * fetch of an object the store lacks, as the leader of a process group of
   * its own. It ends the group at the limit and at the close: SIGTERM, then
   * SIGKILL `END_GRACE_MS` later where git has not exited. It never rejects:
   * a git that could not start ends with code null and its error's words.
   */
  private async git(cwd: string, args: string[], input?: string): Promise<Ran> {
    const limitMs = this.options.limitMs ?? SOURCE_READ_MS;
    const ended = this.closing.signal;
    const began = Date.now();
    let start: GitStart = { cwd, first: [], env: process.env };
    try {
      start = await gitStart(cwd, { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "1" }, { limitMs, ended });
    } catch (error) {
      if (!ended.aborted) return { code: null, stdout: Buffer.alloc(0), stderr: error instanceof Error ? error.message : String(error), ended: null };
    }
    return new Promise((resolve) => {
      if (ended.aborted) {
        resolve({ code: null, stdout: Buffer.alloc(0), stderr: "", ended: "Owlery closed before the read" });
        return;
      }
      const child = spawn("git", [...start.first, ...args], { cwd: start.cwd, detached: true, stdio: ["pipe", "pipe", "pipe"], env: start.env });
      // Git's input is closed at once where no input is given, so it reads an end there as it reads one from no input at all. A git that exits before it has read all of its input leaves the rest unwritten, which is no failure of the read: its exit says how it ended.
      child.stdin.on("error", () => undefined);
      child.stdin.end(input);
      const out: Buffer[] = [];
      let outBytes = 0;
      let err = "";
      let why: string | null = null;
      let exited = false;
      let settled = false;
      let kill: NodeJS.Timeout | undefined;
      let grace: NodeJS.Timeout | undefined;
      child.stdout.on("data", (chunk: Buffer) => {
        if (outBytes < PRINTED_BYTES) out.push(chunk);
        outBytes += chunk.length;
      });
      child.stderr.setEncoding("utf8");
      child.stderr.on("data", (text: string) => {
        if (err.length < 64 * 1024) err += text;
      });
      const signal = (name: NodeJS.Signals): void => {
        if (exited || child.pid === undefined) return;
        try {
          // The negative id names the group git leads.
          process.kill(-child.pid, name);
        } catch {
          // The group is gone already.
        }
      };
      const end = (reason: string): void => {
        if (exited || why !== null) return;
        why = reason;
        signal("SIGTERM");
        kill = setTimeout(() => signal("SIGKILL"), END_GRACE_MS);
      };
      const timer = setTimeout(() => end(`git did not answer in ${String(limitMs / 1000)} seconds and was ended`), Math.max(0, limitMs - (Date.now() - began)));
      const onClose = (): void => end("Owlery closed during the read");
      ended.addEventListener("abort", onClose, { once: true });
      const settle = (code: number | null, error?: string): void => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        clearTimeout(kill);
        clearTimeout(grace);
        ended.removeEventListener("abort", onClose);
        resolve({ code, stdout: Buffer.concat(out), stderr: error ?? err, ended: why });
      };
      child.on("error", (error) => settle(null, error.message));
      // A git is over once it has exited, since a process it started may hold its pipes open after it.
      child.on("exit", (code) => {
        exited = true;
        grace = setTimeout(() => settle(code), PRINTED_GRACE_MS);
      });
      child.on("close", (code) => settle(code));
    });
  }
}
