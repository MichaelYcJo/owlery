// layer: daemon
// The answers a `Daemon` sends over its socket to the reads of a work item's
// Changes tab (`src/daemon/daemon-diffs.ts`): a source's files with their
// sides, one file's hunks, a file as a commit holds it, and the refusal of
// each in the daemon's words. Every daemon runs on the fake adapter, on a copy
// of one world whose work item's branch merged its base and whose worktree
// holds a staged change, an unstaged one, an untracked file and an ignored
// one, and no case starts an agent. The daemon's close waits for a read
// under way. What git gives each read is `diff-reads.test.ts`'s.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import type { DiffSource } from "../src/shared/protocol-diff";
import { type Client, cleanups, client, daemon, heldGit } from "./daemon-run";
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
  const ready = await c.message("ready");
  return { ...copied, d, c, ready };
}

let nextRequest = 100;

type Answer<K extends ServerMessage["type"]> = Extract<ServerMessage, { type: K }>;

/** Sends a request of the Changes tab, as whatever the case gives, and gives the answer the daemon sent it: its kind's message, or the error's sentence. */
async function asked<K extends "diffFiles" | "diffFile" | "fileAt">(c: Client, answer: K, request: Record<string, unknown>): Promise<Answer<K> | string> {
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
    const { c, ready, repo, worktree } = await standing();
    const branch: DiffSource = { kind: "branch" };
    const answer = await asked(c, "diffFiles", { type: "readDiffFiles", workItemId: 1, source: branch });
    const head = git(worktree, "rev-parse", "HEAD").trim();
    expect(answer).toEqual({ type: "diffFiles", requestId: expect.any(Number), workItemId: 1, source: branch, sides: { from: { commit: git(repo, "rev-parse", "main").trim() }, to: { commit: head } }, files: [{ path: ".gitignore", status: "added", binary: false, added: 1, removed: 0 }, { path: "own.txt", status: "added", binary: false, added: 1, removed: 0 }, { path: "tracked.txt", status: "added", binary: false, added: 1, removed: 0 }], turn: null });
    // The view's list of the branch's changed files names the same files, and not the base's own.
    const listed = (ready.workItems[0]?.changes?.list ?? []).map(({ path }) => path);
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

  it("reads the view's list again where the base moved while the head stayed, so it names the files the branch's source names: none once the base took the branch (scenario 3)", async () => {
    const { c, repo, worktree } = await standing();
    git(repo, "merge", "--quiet", "--ff-only", git(worktree, "rev-parse", "HEAD").trim());
    const inbox = await c.message("inbox", (m) => m.workItems[0]?.aheadOfBase === 0);
    expect(inbox.workItems[0]?.changes).toEqual({ files: 0, added: 0, removed: 0, list: [] });
    expect(await pathsOf(c, { kind: "branch" })).toEqual([]);
  });

  it("refuses in its own words a work item it lists none under, a source it reads none of, a path that is no path inside the worktree, a name that is no commit's hash, a hash git reads no commit at, and a worktree that is gone, and draws nothing else (scenario 13)", async () => {
    const { c, worktree } = await standing();
    expect(await pathsOf(c, { kind: "branch" }, 42)).toBe("no work item 42");
    for (const source of [{ kind: "stage" }, { kind: "commit" }, { kind: "commit", commit: 7 }, "branch", null, [{ kind: "branch" }]]) {
      expect(await pathsOf(c, source), JSON.stringify(source)).toBe(`Owlery reads no source ${JSON.stringify(source)} of a work item's changes.`);
    }
    for (const path of ["../outside.txt", "a/../b.txt", "/etc/passwd", "", "./own.txt", "a//b", 7]) {
      const outside = `Owlery reads a file only by its path inside the work item's worktree, and \`${String(path)}\` is no such path.`;
      expect(await asked(c, "diffFile", { type: "readDiffFile", workItemId: 1, source: { kind: "branch" }, path }), String(path)).toBe(outside);
      expect(await asked(c, "fileAt", { type: "readFileAt", workItemId: 1, commit: "abcdef0", path }), String(path)).toBe(outside);
    }
    expect(await pathsOf(c, { kind: "commit", commit: "HEAD" })).toBe("`HEAD` is no commit's hash.");
    expect(await asked(c, "fileAt", { type: "readFileAt", workItemId: 1, commit: 7, path: "own.txt" })).toBe("`7` is no commit's hash.");
    expect(await pathsOf(c, { kind: "commit", commit: "0123456789abcdef" })).toBe(`Git reads no commit at \`0123456789abcdef\` in the worktree ${worktree}.`);
    rmSync(worktree, { recursive: true, force: true });
    const gone = `The worktree ${worktree} is gone, so Owlery cannot read its changes.`;
    expect(await pathsOf(c, { kind: "branch" })).toBe(gone);
    expect(await asked(c, "diffFile", { type: "readDiffFile", workItemId: 1, source: { kind: "staged" }, path: "own.txt" })).toBe(gone);
    expect(await asked(c, "fileAt", { type: "readFileAt", workItemId: 1, commit: "abcdef0", path: "own.txt" })).toBe(gone);
  });

  it("waits at its close for a read of the Changes tab whose git is still at work, so the close leaves no git of it running", async () => {
    const { d, c, base } = await standing();
    // The diff of the read is held, and nothing else: the reads of the branches run `git diff` with no option before it.
    const held = heldGit(base, '[ "$1" = --literal-pathspecs ] && [ "$2" = diff ]');
    c.send({ type: "readDiffFiles", requestId: nextRequest++, workItemId: 1, source: { kind: "staged" } });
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
});
