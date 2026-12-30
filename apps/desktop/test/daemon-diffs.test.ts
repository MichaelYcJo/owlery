// layer: daemon
// The answers a `Daemon` sends over its socket to the reads of a work item's
// Changes tab and Files tab (`src/daemon/daemon-diffs.ts`): a source's files
// with their sides, one file's hunks, a file as a commit holds it, a folder of
// the worktree with its marks and a file it holds, and the refusal of each in
// the daemon's words, each source, path and side refused before the read it
// feeds. Every daemon runs on the fake adapter, on a copy
// of one world whose work item's branch merged its base and whose worktree
// holds a staged change, an unstaged one, an untracked file and an ignored
// one, and no case starts an agent. The daemon's close waits for a read
// under way. What git gives each read is `diff-reads.test.ts`'s, and which
// source and path a request may name, with the sentence of each refusal, is
// `diff-request.test.ts`'s.
import { mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import type { DiffSource } from "../src/shared/protocol-diff";
import { type Client, cleanups, client, daemon, heldGit, listsRead } from "./daemon-run";
import { branchedWorktree, git, temporaryRepository, writeStore } from "./repositories";
import { pause, until } from "./waits";
import { world } from "./worlds";

/** Writes each file under the folder, and commits whatever the folder holds where `subject` is given. */
function written(folder: string, files: Record<string, string>, subject?: string): void {
  for (const [path, text] of Object.entries(files)) writeFileSync(join(folder, path), text);
  if (subject === undefined) return;
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", subject);
}

/**
 * The world: a repository whose one work item, number 1, has a branch that
 * added `own.txt`, `tracked.txt` and `.gitignore` and then merged `main`,
 * which gained `base.txt` meanwhile; its worktree holds `tracked.txt`
 * changed and staged, `own.txt` changed and not staged, the untracked
 * `new.txt` and the ignored `owl.log`.
 */
const diffs = world(async () => {
  const made = temporaryRepository();
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const { repo: _repo, ...place } = await branchedWorktree({ folder: made.repo, title: "Diffs", root: made.root });
  written(place.worktree, { "own.txt": "own\n", "tracked.txt": "one\n", ".gitignore": "*.log\n" }, "the branch's own");
  written(made.repo, { "base.txt": "the base's own\n" }, "the base moves on");
  git(place.worktree, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
  written(place.worktree, { "tracked.txt": "two\n" });
  git(place.worktree, "add", "tracked.txt");
  written(place.worktree, { "own.txt": "own, changed\n", "new.txt": "새 파일\n", "owl.log": "ignored\n" });
  writeStore(runDir, made.repo, [{ id: 1, title: "Diffs", createdAt: 1, ...place }]);
  return { base: made.base, repo: made.repo, root: made.root, runDir, worktree: place.worktree };
});

/** A daemon on a copy of the world, and a client of it once its `ready` came. */
async function standing() {
  const copied = await diffs.copy(cleanups);
  const { daemon: d, url } = await daemon({ runDir: copied.runDir, worktreesRoot: copied.root, commitPollMs: 20 });
  const c = await client(url);
  await c.message("ready");
  return { ...copied, d, c, url };
}

let nextRequest = 100;

type Answer<K extends ServerMessage["type"]> = Extract<ServerMessage, { type: K }>;

/** Sends a request of the Changes tab or the Files tab, as whatever the case gives, and gives the answer the daemon sent it: its kind's message, or the error's sentence. */
async function asked<K extends "diffFiles" | "diffFile" | "fileAt" | "folder" | "worktreeFile">(c: Client, answer: K, request: Record<string, unknown>): Promise<Answer<K> | string> {
  const requestId = nextRequest++;
  c.send({ ...request, requestId });
  const got: ServerMessage = await c.until(() => c.messages.find((m) => (m.type === answer || m.type === "error") && "requestId" in m && m.requestId === requestId));
  return got.type === "error" ? got.message : (got as Answer<K>);
}

/** The paths of a source's files, each with its status, as the daemon answers a `readDiffFiles`, or the error's sentence. */
async function pathsOf(c: Client, source: unknown, workItemId: unknown = 1): Promise<string[] | string> {
  const got = await asked(c, "diffFiles", { type: "readDiffFiles", workItemId, source });
  return typeof got === "string" ? got : got.files.map(({ path, status }) => `${status} ${path}`);
}

describe("the reads of the Changes tab", () => {
  it("answers each source's files over the socket: the branch's since the commit it last shares with its base, as the view's list names them, the staged change alone, the unstaged change with the untracked file, and no ignored file (scenarios 3 and 5)", async () => {
    const { c, repo, worktree } = await standing();
    const branch: DiffSource = { kind: "branch" };
    const answer = await asked(c, "diffFiles", { type: "readDiffFiles", workItemId: 1, source: branch });
    const head = git(worktree, "rev-parse", "HEAD").trim();
    expect(answer).toEqual({ type: "diffFiles", requestId: expect.any(Number), workItemId: 1, source: branch, sides: { from: { commit: git(repo, "rev-parse", "main").trim() }, to: { commit: head } }, files: [{ path: ".gitignore", status: "added", binary: false, added: 1, removed: 0 }, { path: "own.txt", status: "added", binary: false, added: 1, removed: 0 }, { path: "tracked.txt", status: "added", binary: false, added: 1, removed: 0 }], turn: null });
    // The view's list of the branch's changed files names the same files, and not the base's own.
    const listed = ((await listsRead(c)).workItems[0]?.changes?.list ?? []).map(({ path }) => path);
    expect(listed).toEqual([".gitignore", "own.txt", "tracked.txt"]);
    expect(await pathsOf(c, { kind: "staged" })).toEqual(["modified tracked.txt"]);
    expect(await pathsOf(c, { kind: "unstaged" })).toEqual(["added new.txt", "modified own.txt"]);
    // A field the source does not have is not carried back.
    const echoed = await asked(c, "diffFiles", { type: "readDiffFiles", workItemId: 1, source: { kind: "staged", extra: 1 } });
    expect(typeof echoed === "string" ? echoed : echoed.source).toEqual({ kind: "staged" });
    const file = await asked(c, "diffFile", { type: "readDiffFile", workItemId: 1, source: { kind: "unstaged" }, path: "new.txt" });
    expect(file).toEqual({ type: "diffFile", requestId: expect.any(Number), workItemId: 1, source: { kind: "unstaged" }, path: "new.txt", body: { kind: "text", hunks: [{ header: "@@ -0,0 +1 @@", oldStart: 0, oldLines: 0, newStart: 1, newLines: 1, lines: [{ kind: "added", text: "새 파일", old: null, new: 1 }] }] } });
    expect(await asked(c, "diffFile", { type: "readDiffFile", workItemId: 1, source: branch, path: "base.txt" })).toMatchObject({ body: { kind: "gone" } });
    const own = git(worktree, "rev-parse", "HEAD^1").trim();
    expect(await asked(c, "fileAt", { type: "readFileAt", workItemId: 1, commit: own.slice(0, 7), path: "tracked.txt" })).toEqual({ type: "fileAt", requestId: expect.any(Number), workItemId: 1, commit: own.slice(0, 7), path: "tracked.txt", text: "one\n", binary: false, tooLarge: false });
    expect(await asked(c, "fileAt", { type: "readFileAt", workItemId: 1, commit: own, path: "base.txt" })).toMatchObject({ text: null, binary: false, tooLarge: false });
  });

  it("lists the unstaged changes with git's words where a filter failed, and shows a file the filter converts, and has the filter run in the main checkout of a repository whose git directory stands apart (#314)", async () => {
    const copied = await diffs.copy(cleanups);
    git(copied.repo, "init", "--quiet", "--separate-git-dir", join(copied.base, "apart.git"));
    git(copied.repo, "config", "filter.f.clean", "sh ./clean");
    written(copied.repo, { clean: "sed 's/changed/stored/'\n" });
    written(copied.worktree, { ".gitattributes": "own.txt filter=f\n" });
    const { url } = await daemon({ runDir: copied.runDir, worktreesRoot: copied.root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    const list = () => asked(c, "diffFiles", { type: "readDiffFiles", workItemId: 1, source: { kind: "unstaged" } });
    const file = async () => JSON.stringify(await asked(c, "diffFile", { type: "readDiffFile", workItemId: 1, source: { kind: "unstaged" }, path: "own.txt" }));
    expect(await list()).not.toHaveProperty("filterFailed");
    expect(await file()).toContain("own, stored");
    rmSync(join(copied.repo, "clean"));
    expect(await list()).toMatchObject({ filterFailed: expect.stringContaining("clean filter 'f' failed"), files: [{ path: ".gitattributes" }, { path: "new.txt" }, { path: "own.txt" }] });
    expect(await file()).toContain("own, changed");
  });

  it("leaves the index as it was where a file of it has another time and the same bytes, for the list of the unstaged source and one file of it (#1204)", async () => {
    const { c, worktree } = await standing();
    // The daemon's read of the branch as the client connects has ended once its lists came.
    await listsRead(c);
    utimesSync(join(worktree, "base.txt"), 1_000_000_000, 1_000_000_000);
    const index = join(git(worktree, "rev-parse", "--absolute-git-dir").trim(), "index");
    const before = readFileSync(index);
    expect(await pathsOf(c, { kind: "unstaged" })).toEqual(["added new.txt", "modified own.txt"]);
    expect(await asked(c, "diffFile", { type: "readDiffFile", workItemId: 1, source: { kind: "unstaged" }, path: "base.txt" })).toMatchObject({ body: { kind: "gone" } });
    expect(readFileSync(index).equals(before)).toBe(true);
  });

  it("reads the view's list again where the base moved while the head stayed, so it names the files the branch's source names: none once the base took the branch (scenario 3)", async () => {
    const { c, repo, worktree } = await standing();
    git(repo, "merge", "--quiet", "--ff-only", git(worktree, "rev-parse", "HEAD").trim());
    const inbox = await c.message("inbox", (m) => m.workItems[0]?.aheadOfBase === 0);
    expect(inbox.workItems[0]?.changes).toEqual({ files: 0, added: 0, removed: 0, list: [] });
    expect(await pathsOf(c, { kind: "branch" })).toEqual([]);
  });

  it("refuses in its own words a work item it lists none under, a path that is no path inside the worktree, a name that is no commit's hash, a hash git reads no commit at, and a worktree that is gone, and draws nothing else (scenario 13)", async () => {
    const { c, worktree } = await standing();
    expect(await pathsOf(c, { kind: "branch" }, 42)).toBe("no work item 42");
    const outside = "Owlery reads a file only by its path inside the work item's worktree, and `../outside.txt` is no such path.";
    expect(await asked(c, "diffFile", { type: "readDiffFile", workItemId: 1, source: { kind: "branch" }, path: "../outside.txt" })).toBe(outside);
    expect(await asked(c, "fileAt", { type: "readFileAt", workItemId: 1, commit: "abcdef0", path: "../outside.txt" })).toBe(outside);
    expect(await pathsOf(c, { kind: "commit", commit: "HEAD" })).toBe("`HEAD` is no commit's hash.");
    expect(await asked(c, "fileAt", { type: "readFileAt", workItemId: 1, commit: 7, path: "own.txt" })).toBe("`7` is no commit's hash.");
    expect(await pathsOf(c, { kind: "commit", commit: "0123456789abcdef" })).toBe(`Git reads no commit at \`0123456789abcdef\` in the worktree ${worktree}.`);
    rmSync(worktree, { recursive: true, force: true });
    const gone = `The worktree ${worktree} is gone, so Owlery cannot read its changes.`;
    expect(await pathsOf(c, { kind: "branch" })).toBe(gone);
    expect(await asked(c, "diffFile", { type: "readDiffFile", workItemId: 1, source: { kind: "staged" }, path: "own.txt" })).toBe(gone);
    expect(await asked(c, "fileAt", { type: "readFileAt", workItemId: 1, commit: "abcdef0", path: "own.txt" })).toBe(gone);
  });

  it("answers a folder of the worktree with its marks against the commit the branch last shares with its base, and a file the worktree holds with whether it differs from a side, over the socket (scenarios 1, 2 and 4)", async () => {
    const { c, repo, worktree } = await standing();
    const shared = git(repo, "rev-parse", "main").trim();
    const entry = (name: string, change: string | null, ignored = false) => ({ name, kind: "file", ignored, change });
    expect(await asked(c, "folder", { type: "readFolder", workItemId: 1, path: "" })).toEqual({
      type: "folder",
      requestId: expect.any(Number),
      workItemId: 1,
      path: "",
      from: shared,
      entries: [entry(".gitignore", "added"), entry("README.md", null), entry("base.txt", null), entry("new.txt", "added"), entry("owl.log", null, true), entry("own.txt", "added"), entry("tracked.txt", "added")],
    });
    const own = git(worktree, "rev-parse", "HEAD^1").trim();
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "own.txt", since: { commit: git(worktree, "rev-parse", "HEAD").trim() } })).toEqual({
      type: "worktreeFile",
      requestId: expect.any(Number),
      workItemId: 1,
      path: "own.txt",
      text: "own, changed\n",
      binary: false,
      tooLarge: false,
      link: null,
      differs: true,
      // An untracked file, whose save commits nothing (`hand-save.test.ts`).
      edit: { read: expect.any(String), readOnly: null, commits: false },
      draft: null,
    });
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "base.txt", since: { commit: own } })).toMatchObject({ text: "the base's own\n", differs: true });
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "base.txt", since: null })).toMatchObject({ differs: null });
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "base.txt", since: "worktree" })).toMatchObject({ differs: false });
  });

  it("reads each time it is asked what the worktree holds then, and each client its own, so a file an agent changes between two reads is two answers (scenario 11)", async () => {
    const { c, worktree, url } = await standing();
    const other = await client(url);
    await other.message("ready");
    mkdirSync(join(worktree, "sub"));
    written(worktree, { "sub/agent.txt": "first\n" });
    const read = async (client: Client, path: string): Promise<unknown> => {
      const got = await asked(client, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path, since: null });
      return typeof got === "string" ? got : got.text;
    };
    expect(await read(c, "sub/agent.txt")).toBe("first\n");
    written(worktree, { "sub/agent.txt": "second\n", "sub/more.txt": "more\n" });
    expect(await read(other, "sub/agent.txt")).toBe("second\n");
    const folders = await Promise.all([asked(c, "folder", { type: "readFolder", workItemId: 1, path: "sub" }), asked(other, "folder", { type: "readFolder", workItemId: 1, path: "" })]);
    expect(folders.map((got) => (typeof got === "string" ? got : got.path))).toEqual(["sub", ""]);
    expect((folders[0] as Answer<"folder">).entries.map(({ name }) => name)).toEqual(["agent.txt", "more.txt"]);
  });

  it("refuses in its own words a work item it lists none under, a folder or file path that is no path inside the worktree, a side that is none, a link among the parts, a folder no place holds and a worktree that is gone, and answers none of them (scenario 10)", async () => {
    const { c, worktree } = await standing();
    expect(await asked(c, "folder", { type: "readFolder", workItemId: 42, path: "" })).toBe("no work item 42");
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 42, path: "own.txt", since: null })).toBe("no work item 42");
    const outside = (path: string) => `Owlery reads a file only by its path inside the work item's worktree, and \`${path}\` is no such path.`;
    expect(await asked(c, "folder", { type: "readFolder", workItemId: 1, path: "../outside" })).toBe(outside("../outside"));
    expect(await asked(c, "folder", { type: "readFolder", workItemId: 1, path: 7 })).toBe(outside("7"));
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "", since: null })).toBe(outside(""));
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "/etc/passwd", since: null })).toBe(outside("/etc/passwd"));
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "own.txt", since: { commit: "HEAD" } })).toBe('Owlery reads no side {"commit":"HEAD"} to compare a file with.');
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "own.txt", since: "staged" })).toBe('Owlery reads no side "staged" to compare a file with.');
    expect(await asked(c, "folder", { type: "readFolder", workItemId: 1, path: "nowhere" })).toBe("The folder nowhere is none that the worktree, git's index or the base holds.");
    symlinkSync("..", join(worktree, "up"));
    expect(await asked(c, "folder", { type: "readFolder", workItemId: 1, path: "up" })).toBe("`up` is a link, and Owlery lists no folder through a link.");
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "up/project/own.txt", since: null })).toBe("`up` is a link, and Owlery reads no file through a link.");
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "up", since: null })).toMatchObject({ text: null, link: ".." });
    rmSync(worktree, { recursive: true, force: true });
    const gone = `The worktree ${worktree} is gone, so Owlery cannot read its changes.`;
    expect(await asked(c, "folder", { type: "readFolder", workItemId: 1, path: "" })).toBe(gone);
    expect(await asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId: 1, path: "own.txt", since: null })).toBe(gone);
  });

  it("waits at its close for a read of a folder whose git is still at work, so the close leaves no git of it running (scenario 12)", async () => {
    const { d, c, base } = await standing();
    // The diff of the folder's marks is held, and nothing else: the reads of the worktree's files run `git --literal-pathspecs diff` as the Changes tab's do.
    const held = heldGit(base, '[ "$1" = --literal-pathspecs ] && [ "$2" = diff ]');
    c.send({ type: "readFolder", requestId: nextRequest++, workItemId: 1, path: "" });
    await until(() => (held.waiting() ? true : undefined), "the held diff of the read");
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that waited for no read would end within it.
    await pause(400, "a close that waited for no read");
    expect(closed).toBe(false);
    held.release();
    await closing;
  });

  it("waits at its close for a read of the Changes tab whose git is still at work, so the close leaves no git of it running and no copy of the index it reads", async () => {
    const { d, c, base } = await standing();
    // The diff of the read is held, and nothing else: the reads of the branches run `git diff` with no option before it.
    const held = heldGit(base, '[ "$1" = --literal-pathspecs ] && [ "$2" = diff ]');
    const temporary = join(base, "tmp");
    mkdirSync(temporary);
    const before = process.env.TMPDIR;
    process.env.TMPDIR = temporary;
    cleanups.push(() => {
      if (before === undefined) delete process.env.TMPDIR;
      else process.env.TMPDIR = before;
    });
    const copies = (): number => readdirSync(temporary).filter((name) => name.startsWith("owlery-index-")).length;
    c.send({ type: "readDiffFiles", requestId: nextRequest++, workItemId: 1, source: { kind: "unstaged" } });
    await until(() => (held.waiting() ? true : undefined), "the held diff of the read");
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that waited for no read would end within it.
    await pause(400, "a close that waited for no read");
    expect([closed, copies()]).toEqual([false, 1]);
    held.release();
    await closing;
    expect(copies()).toBe(0);
  });
});
