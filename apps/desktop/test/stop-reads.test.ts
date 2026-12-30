// layer: process
// What the daemon's stop ends (`src/daemon/under-way.ts`), at each place that
// starts it: a git of `bounded-git.ts`, one that deletes a worktree's files,
// the reading of the hooks' names before a git (`src/daemon/git-hooks.ts`), a
// snapshot, the copying of a new worktree's files and a `gh`; and the end of a
// process whose file read never ends (`src/daemon/stop-limit.ts`). A program
// that hangs takes the place of what a folder that does not answer holds up.
// When a stop ends what, from values, is `stop-limit.test.ts`'s, and what a
// running daemon's acts leave `daemon-stop-reads.test.ts`'s.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterEach, describe, expect, it, vi } from "vitest";
import { commitRunner, setGitLimit } from "../src/daemon/bounded-git";
import { runProcess } from "../src/daemon/github";
import { closeEnded, endReads, killUnderWay, namesUnderWay, sinceDeletion, stoppedNames } from "../src/daemon/under-way";
import { gitIn } from "../src/daemon/worktree-git";
import { removeWorktree } from "../src/daemon/worktree-loss";
import { addWorktree } from "../src/daemon/worktree-making";
import { beginSetup, copyIncluded, COPY_ENDED, DAEMON_STOPPED } from "../src/daemon/worktree-setup";
import { snapshotWorktree } from "../src/daemon/worktree-snapshot";
import { heldGit } from "./daemon-run";
import { gitThat, hangingProgram } from "./hanging-hook";
import { ownPath } from "./own-repository";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { STATE_MS, until } from "./waits";
import { cleanups, repository, worktrees } from "./worktrees-cases";

/** How long a git that starts after the reads were ended may run in a case, which gives one that has to answer the suite's bound. */
const late = vi.hoisted(() => ({ ms: 2000 }));
vi.mock("../src/daemon/under-way", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/daemon/under-way")>()),
  get LATE_GIT_MS() {
    return late.ms;
  },
}));

/** What a case does at the start of its clone, before the start's caller goes on. */
const clone = vi.hoisted(() => ({ program: "", started: () => {} }));
vi.mock("node:child_process", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:child_process")>();
  const started = (program: string, ...rest: unknown[]): unknown => {
    const child = (actual.spawn as (...all: unknown[]) => unknown)(program, ...rest);
    if (program === clone.program) clone.started();
    return child;
  };
  return { ...actual, spawn: started };
});

afterEach(() => {
  closeEnded();
  setGitLimit();
  late.ms = 2000;
  clone.program = "";
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const closedOn = (command: string): string => `git ${command} was ended as Owlery's daemon closed`;

describe("a git under way at the end of the reads", () => {
  it("is ended with the sentence that says why, one that starts after it two seconds later, and one that starts once the close ended has its own limit again (S2, S13)", async () => {
    const { repo, base } = repository();
    const { hung, ended } = gitThat(cleanups, base, '[ "$1" = status ]', "hang");
    const read = (): ReturnType<typeof gitIn> => gitIn(repo, ["status", "--porcelain"]);
    const reading = read();
    await until(() => (hung().length === 1 ? true : undefined), "the git that hangs");
    endReads();
    expect(await reading).toEqual({ failed: true, said: closedOn("status"), printed: [] });
    expect(await read()).toEqual({ failed: true, said: closedOn("status"), printed: [] });
    // A git that answers is answered after the end of the reads too.
    late.ms = STATE_MS;
    expect(await gitIn(repo, ["rev-parse", "HEAD"])).toMatchObject({ failed: false });
    closeEnded();
    setGitLimit(3000);
    expect(await read()).toEqual({ failed: true, said: "git status did not end in 3 seconds and was ended", printed: [] });
    // Each of the last two can be ended before its program noted itself.
    expect([await ended(), namesUnderWay(), stoppedNames()]).toEqual([hung().length, [], ["git status"]]);
  });

  it("goes on where it removes a worktree, at the stop's bound too, and so does the making of one that takes back what it wrote (S10)", async () => {
    const { repo, base } = repository();
    const at = join(base, "linked");
    git(repo, "worktree", "add", "--quiet", at);
    const held = heldGit(base, '[ "$1" = worktree ] && [ "$2" = remove ]');
    const removing = gitIn(repo, ["worktree", "remove", at]);
    await until(() => (held.waiting() ? true : undefined), "the held removal");
    endReads();
    killUnderWay();
    expect(sinceDeletion()).toBe(0);
    held.release();
    expect(await removing).toMatchObject({ failed: false });
    expect([existsSync(at), sinceDeletion()]).toEqual([false, expect.any(Number)]);
    expect(sinceDeletion()).toBeGreaterThan(0);

    const making = join(base, "making");
    mkdirSync(making);
    // The configuration it is read for first names nothing.
    standIn(join(making, "git"), `[ "$1" != config ] || exit 0\ntrap 'echo begun > ending; while [ ! -e go ] && [ -e "$0" ]; do sleep 0.02; done; echo took > took; exit 5' TERM\necho begun > begun\nwhile [ -e "$0" ]; do sleep 0.02; done`);
    const signal = new AbortController();
    const run = commitRunner({ limitMs: 60_000, graceMs: 60_000, ended: signal.signal, env: { PATH: `${making}:${process.env.PATH ?? ""}` } })(making, ["worktree", "add"]);
    await until(() => (existsSync(join(making, "begun")) ? true : undefined), "the making of a worktree");
    signal.abort();
    await until(() => (existsSync(join(making, "ending")) ? true : undefined), "the taking back");
    endReads();
    killUnderWay();
    writeFileSync(join(making, "go"), "");
    expect((await run).code).toBe(5);
    expect(existsSync(join(making, "took"))).toBe(true);
  });
});

describe("the reading of the hooks' names before a git in a linked worktree", () => {
  it("is ended with the reads, each caller then told as of a git the close ended, two seconds after its start where it starts later, and killed at the stop's bound (#314)", async () => {
    const { repo, base } = repository();
    const [at, folder] = [join(base, "linked"), join(base, "snapshots")];
    git(repo, "worktree", "add", "--quiet", at);
    const { hung, ended } = gitThat(cleanups, base, '[ "$1" = config ]', "hang");
    const hang = (count: number) => until(() => (hung().length === count ? true : undefined), `${String(count)} readings that hang`);
    const read = (): ReturnType<typeof gitIn> => gitIn(at, ["status", "--porcelain"]);
    const reading = Promise.all([
      read(),
      commitRunner()(at, ["commit"]),
      runProcess("git", ["push"], { cwd: at, env: { PATH: process.env.PATH ?? "" }, limitMs: 600_000 }),
      snapshotWorktree(at, folder, new AbortController().signal).catch(String),
    ]);
    await hang(4);
    expect(namesUnderWay()).toEqual(["git config"]);
    endReads();
    expect(await reading).toEqual([
      { failed: true, said: closedOn("status"), printed: [] },
      { code: null, said: "", ended: closedOn("commit") },
      { code: null, signal: null, error: closedOn("config"), out: "", err: "", stopped: false },
      "Error: The operation was aborted",
    ]);
    expect(await read()).toEqual({ failed: true, said: closedOn("status"), printed: [] });
    // The late reading can be ended before its program noted itself.
    const noted = hung().length;
    closeEnded();
    const last = read();
    await hang(noted + 1);
    killUnderWay();
    expect(await last).toMatchObject({ failed: true });
    expect([await ended(), namesUnderWay(), stoppedNames()]).toEqual([noted + 1, [], expect.arrayContaining(["git config"])]);
  });
});

describe("the reading of the configuration before a git that removes or makes a worktree", () => {
  it("is ended with the reads as any other, so the worktree to remove stays whole and none is made (#314)", async () => {
    const { repo, base } = repository();
    const [at, made] = [join(base, "linked"), join(base, "made")];
    git(repo, "worktree", "add", "--quiet", at);
    const { hung, ended } = gitThat(cleanups, base, '[ "$1" = config ]', "hang");
    const acts = Promise.all([removeWorktree(repo, at, false).catch(String), addWorktree(repo, made, ["--detach"], "HEAD").catch(String)]);
    await until(() => (hung().length === 2 ? true : undefined), "the two readings that hang");
    // Neither puts the stop's limit off, since no git deletes yet.
    expect([namesUnderWay(), sinceDeletion() === 0]).toEqual([["git config"], false]);
    // The gits by which each act reads what stands have to answer after the end of the reads.
    late.ms = STATE_MS;
    endReads();
    expect(await acts).toEqual([`Error: ${closedOn("worktree remove")}`, `Error: ${closedOn("worktree add")}`]);
    expect([await ended(), readdirSync(at).sort(), existsSync(made)]).toEqual([2, [".git", "README.md"], false]);
    expect(worktrees(repo)).toEqual({ [repo]: "refs/heads/main", [at]: "refs/heads/linked" });
  });
});

describe("the other work under way at the end of the reads", () => {
  it("ends a snapshot with the abort's words, and starts no git of one after it (S13)", async () => {
    const { repo, base } = repository();
    const folder = join(base, "snapshots");
    mkdirSync(folder);
    const never = new AbortController().signal;
    const { hung, ended } = gitThat(cleanups, base, '[ "$1" = write-tree ]', "hang");
    const writing = snapshotWorktree(repo, folder, never);
    await until(() => (hung().length === 1 ? true : undefined), "the write of a tree that hangs");
    endReads();
    await expect(writing).rejects.toThrow(/aborted/u);
    await expect(snapshotWorktree(repo, folder, never)).rejects.toThrow(/aborted/u);
    expect([await ended(), readdirSync(folder)]).toEqual([1, []]);
  });

  it("ends the copying of a new worktree's files, leaves no part of a path in its place, names each path not copied, and runs no setup command after it (S7)", async () => {
    const { repo, base } = repository();
    const linked = (name: string): string => {
      const at = join(base, name);
      git(repo, "worktree", "add", "--quiet", at);
      return at;
    };
    writeFileSync(join(repo, ".gitignore"), "a-first\nb-large\nc-last\nd-stands\n");
    git(repo, "add", ".gitignore");
    git(repo, "commit", "--quiet", "-m", "ignore");
    for (const name of ["a-first", "b-large", "c-last", "d-stands"]) writeFileSync(join(repo, name), `${name}\n`);
    writeFileSync(join(repo, ".worktreeinclude"), "a-first\nb-large\nc-last\nd-stands\n");
    const worktree = linked("worktree");
    writeFileSync(join(worktree, "d-stands"), "the worktree's own\n");
    const clone = join(base, "cp");
    // The clone writes half of the second path and hangs.
    const { hung, ended } = hangingProgram(cleanups, clone, join(base, "hung-copies.txt"), { body: 'case "$4" in */b-large) echo half > "$5" ;; *) exec /bin/cp "$@" ;; esac' });
    const copying = copyIncluded(repo, worktree, clone);
    await until(() => (hung().length === 1 ? true : undefined), "the clone that hangs");
    endReads();
    expect(await copying).toEqual({ copied: ["a-first"], copiedCount: 1, failed: [{ path: "b-large", why: COPY_ENDED }, { path: "c-last", why: COPY_ENDED }], failure: null });
    expect([await ended(), readdirSync(worktree).filter((name) => name !== ".git").sort()]).toEqual([1, [".gitignore", "README.md", "a-first", "d-stands"]]);

    const later = linked("later");
    writeFileSync(join(repo, ".worktreesetup"), "touch ran");
    const setup = await beginSetup(repo, later, () => 1, "touch ran", () => ({ approved: "touch ran", own: { command: null, patterns: null } }));
    expect(setup).toMatchObject({ state: "failed", failure: DAEMON_STOPPED, copied: [], failedCopies: expect.arrayContaining([{ path: "a-first", why: COPY_ENDED }]) });
  });

  it("ends the clone of a path that starts as the reads are ended (S7)", async () => {
    const { repo, base } = repository();
    writeFileSync(join(repo, ".gitignore"), "large\n");
    git(repo, "add", ".gitignore");
    git(repo, "commit", "--quiet", "-m", "ignore");
    writeFileSync(join(repo, "large"), "large\n");
    writeFileSync(join(repo, ".worktreeinclude"), "large\n");
    const worktree = join(base, "worktree");
    git(repo, "worktree", "add", "--quiet", worktree);
    clone.program = join(base, "cp");
    clone.started = endReads;
    const { ended } = hangingProgram(cleanups, clone.program, join(base, "hung-copies.txt"));
    expect(await copyIncluded(repo, worktree, clone.program)).toEqual({ copied: [], copiedCount: 0, failed: [{ path: "large", why: COPY_ENDED }], failure: null });
    await ended();
    expect(readdirSync(worktree).filter((name) => name !== ".git").sort()).toEqual([".gitignore", "README.md"]);
  });

  it("leaves the removal of a release's settle worktree to its own limit, at the stop's bound too (S10)", async () => {
    const { repo, base } = repository();
    const at = join(base, "settling");
    git(repo, "worktree", "add", "--quiet", at);
    const held = heldGit(base, '[ "$1" = worktree ] && [ "$2" = remove ]');
    const removing = runProcess("git", ["worktree", "remove", at], { cwd: repo, env: { PATH: process.env.PATH ?? "" }, limitMs: 600_000 });
    await until(() => (held.waiting() ? true : undefined), "the held removal");
    endReads();
    killUnderWay();
    expect(sinceDeletion()).toBe(0);
    held.release();
    expect(await removing).toMatchObject({ code: 0, signal: null });
    expect(existsSync(at)).toBe(false);
  });

  it("leaves a call of gh to its own limit, and kills it at the stop's bound (S13)", async () => {
    const { base } = repository();
    const gh = hangingProgram(cleanups, join(base, "gh"), join(base, "hung-gh.txt"));
    const asked = runProcess(join(base, "gh"), ["pr", "list"], { cwd: base, env: { PATH: process.env.PATH ?? "" }, limitMs: 600_000 });
    await until(() => (gh.hung().length === 1 ? true : undefined), "the gh that hangs");
    endReads();
    expect([namesUnderWay(), stoppedNames()]).toEqual([["gh"], expect.not.arrayContaining(["gh"])]);
    killUnderWay();
    expect(await asked).toMatchObject({ code: null, signal: "SIGKILL" });
    expect(await gh.ended()).toBe(1);
  });
});

describe("a process whose file read never ends", () => {
  it("is gone soon after its stop's steps ended, where `process.exit` waits for the read (S12)", async () => {
    const { base } = repository();
    const [script, pipe] = [join(base, "hanging-read.js"), join(base, "pipe")];
    execFileSync("mkfifo", [pipe]);
    await build({ entryPoints: [ownPath("apps/desktop/test/hanging-read-process.ts", __filename)], outfile: script, bundle: true, platform: "node", format: "cjs", logLevel: "error" });
    const child = spawn(process.execPath, [script, pipe], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: ["ignore", "pipe", "inherit"] });
    cleanups.push(() => void child.kill("SIGKILL"));
    let said = "";
    child.stdout.on("data", (text: Buffer) => (said += text.toString("utf8")));
    const end = await new Promise((resolve) => child.on("close", (code, signal) => resolve([code, signal])));
    // It prints nothing of its limit, which it did not come to.
    expect([end, said]).toEqual([[null, "SIGKILL"], "reading\n"]);
  });
});
