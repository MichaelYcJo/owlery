// layer: process
// The start of a git under a limit (`src/daemon/bounded-git.ts`): that a git
// a program of the repository holds is ended with it, for a write, a read and
// each module that starts such a git by itself, and that a git which ends by
// itself gives what `execFile` gives of it. The limit and the signal of a
// commit are `worktree-stands.test.ts`'s. Each case runs git in a temporary
// repository.
import { execFile, type ExecFileException, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterEach, describe, expect, it } from "vitest";
import { commandOf, commitRunner, execGit, GIT_LIMIT_MS, gitLimitMs, gitWith, setGitLimit } from "../src/daemon/bounded-git";
import { sourceFiles } from "../src/daemon/diff-reads";
import { readFolder } from "../src/daemon/file-reads";
import { commitStaged } from "../src/daemon/hand-commit";
import { changeIndex } from "../src/daemon/index-acts";
import { mergeDrops } from "../src/daemon/merge-drops";
import { mergeResolution } from "../src/daemon/merge-resolution";
import { testMerge } from "../src/daemon/merge-tree";
import { takeMergeBack } from "../src/daemon/merge-take-back";
import { git as recordsGit } from "../src/daemon/records-place";
import { sharedState } from "../src/daemon/shared-state";
import { git as gitText, gitIn } from "../src/daemon/worktree-git";
import { hangingProgram, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { ownPath } from "./own-repository";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  setGitLimit();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A repository whose `README.md` was touched, so git reads its text again and writes the index anew, with the name of a program of its own and the file its hung processes are noted in. */
function touched(name?: string) {
  const made = repository(name);
  utimesSync(join(made.repo, "README.md"), 1, 1);
  return { ...made, hook: join(made.repo, ".git", "hooks", "post-index-change"), program: join(made.repo, ".git", "program"), pids: join(made.base, "hung.txt") };
}

/** The words a call was refused with. */
const refusal = (call: Promise<unknown>): Promise<string> => call.then((given) => `no refusal, but ${JSON.stringify(given)}`, (error: Error) => error.message);

describe("a git that a program of the repository holds", () => {
  it("is ended at the limit with the hook it waits for, for a write and for a read, and the sentence names the command and the limit, not an option before it (A1)", async () => {
    const [write, read] = [touched("write"), touched("read")];
    const hooks = [write, read].map((made) => hangingProgram(cleanups, made.hook, made.pids));
    setGitLimit(SHORT_LIMIT_MS);
    const [wrote, was] = await Promise.all([refusal(gitText(write.repo, ["-c", "core.quotePath=false", "reset", "--quiet"])), gitIn(read.repo, ["status", "--porcelain"])]);
    expect(wrote).toBe(notEnded("reset"));
    expect(was).toEqual({ failed: true, said: notEnded("status"), printed: [] });
    expect(await Promise.all(hooks.map(({ ended }) => ended()))).toEqual([1, 1]);
  });

  it("is ended by SIGKILL with a hook that ignores SIGTERM and holds none of git's pipes (A1)", async () => {
    const made = touched();
    const { hung } = hangingProgram(cleanups, made.hook, made.pids, { deaf: true });
    setGitLimit(SHORT_LIMIT_MS);
    expect(await refusal(gitText(made.repo, ["status", "--porcelain"]))).toBe(notEnded("status"));
    // The answer comes after the end of the last process of git's group, but the system can still name one it was sent the signal a moment ago.
    await expect.poll(() => hung().length === 1 && hung().every((pid) => !alive(pid)), { timeout: 1000 }).toBe(true);
  });

  it("has the time its caller gives to take back what it wrote before it is killed, two seconds where it gives none, and what it started and left is ended two seconds after its exit (C3)", async () => {
    /** A stand-in for a git that takes four seconds to end at a SIGTERM, whose configuration names nothing, and what the runner gives of it. */
    const ended = async (name: string, graceMs: number | undefined, traps = "sleep 4; echo took > took; exit 5") => {
      const { base } = repository(name);
      standIn(join(base, "git"), `[ "$1" != config ] || exit 0\ntrap '${traps}' TERM\necho begun > begun\nwhile :; do sleep 0.05; done`);
      const given = await commitRunner({ limitMs: SHORT_LIMIT_MS, graceMs, env: { PATH: `${base}:${process.env.PATH ?? ""}` } })(base, ["worktree", "add"]);
      return { code: given.code, ended: given.ended, took: existsSync(join(base, "took")), begun: existsSync(join(base, "begun")) };
    };
    const says = { ended: notEnded("worktree add"), begun: true };
    expect(await Promise.all([ended("long", 60_000), ended("short", undefined), ended("bounded", 500)])).toEqual([
      { ...says, code: 5, took: true },
      { ...says, code: null, took: false },
      { ...says, code: null, took: false },
    ]);
    // The minute git has is git's alone: a hook that ignores the SIGTERM goes once git has exited.
    const made = touched();
    const { ended: gone } = hangingProgram(cleanups, made.hook, made.pids, { deaf: true });
    const status = await commitRunner({ limitMs: SHORT_LIMIT_MS, graceMs: 600_000 })(made.repo, ["status", "--porcelain"]);
    expect([status.ended, await gone()]).toEqual([notEnded("status"), 1]);
  });

  it("gives what git gave where git ended by itself and a process its hook left in the background holds the pipe, and ends that process at the limit", async () => {
    const made = touched();
    const left = hangingProgram(cleanups, made.program, made.pids);
    hangingProgram(cleanups, made.hook, join(made.base, "none.txt"), { when: "false", body: `'${made.program}' &` });
    setGitLimit(SHORT_LIMIT_MS);
    writeFileSync(join(made.repo, "new.txt"), "new\n");
    expect(await gitText(made.repo, ["status", "--porcelain"])).toBe("?? new.txt\n");
    expect(await left.ended()).toBe(1);
  });

  it("is ended in each module that starts such a git by itself: with a file system monitor in the reads of a diff, of a folder and of the records place, in an index act and in the person's own commit, and with a clean filter in the setup's git and in the take-back of a merge (A3)", async () => {
    const made = touched();
    const monitor = hangingProgram(cleanups, made.program, made.pids);
    git(made.repo, "config", "core.fsmonitor", made.program);
    const place = { worktree: made.repo, branch: "main", baseCommit: null, baseBranch: null };
    const filtered = touched("filtered");
    git(filtered.repo, "checkout", "--quiet", "-b", "side");
    writeFileSync(join(filtered.repo, "README.md"), "side\n");
    git(filtered.repo, "commit", "--quiet", "-am", "side");
    git(filtered.repo, "checkout", "--quiet", "main");
    git(filtered.repo, "merge", "--quiet", "--no-ff", "--no-commit", "side");
    const filter = hangingProgram(cleanups, filtered.program, filtered.pids);
    git(filtered.repo, "config", "filter.held.clean", filtered.program);
    writeFileSync(join(filtered.repo, ".git", "info", "attributes"), "*.md filter=held\n");
    writeFileSync(join(filtered.repo, "README.md"), "written after\n");
    const kept = join(filtered.base, "kept");
    mkdirSync(kept);
    setGitLimit(SHORT_LIMIT_MS);
    const [files, folder, records, act, commit, setup, back] = await Promise.all([
      refusal(sourceFiles(place, { kind: "unstaged" })),
      refusal(readFolder(place, "")),
      refusal(recordsGit(made.repo, ["status", "--porcelain"])),
      refusal(changeIndex(made.repo, "stage", "README.md", null)),
      refusal(commitStaged(made.repo, "Mine")),
      gitWith(filtered.repo, ["hash-object", "--stdin", "--path=a.md"], "a\n"),
      takeMergeBack(filtered.repo, kept),
    ]);
    expect({ files, folder, records, act, commit }).toEqual({ files: notEnded("diff"), folder: notEnded("ls-files"), records: notEnded("status"), act: notEnded("ls-files"), commit: notEnded("diff") });
    expect({ setup, back }).toEqual({ setup: { code: null, stdout: "", stderr: notEnded("hash-object") }, back: { failed: notEnded("add"), copies: [] } });
    expect(await monitor.ended()).toBeGreaterThan(0);
    expect(await filter.ended()).toBeGreaterThan(0);
  });

  it("is ended with a merge driver of the repository's in the reads of a merge commit and of a merge under way, in the merge of what two names share and in the test of a merge (A3)", async () => {
    const made = touched();
    const lines = Array.from({ length: 20 }, (_, at) => `line ${String(at)}\n`);
    const put = (at: number): void => writeFileSync(join(made.repo, "f.txt"), lines.with(at, "changed\n").join(""));
    writeFileSync(join(made.repo, "f.txt"), lines.join(""));
    git(made.repo, "add", "f.txt");
    git(made.repo, "commit", "--quiet", "-m", "shared");
    for (const [branch, at] of [["one", 1], ["two", 18]] as const) {
      git(made.repo, "checkout", "--quiet", "-b", branch, "main");
      put(at);
      git(made.repo, "commit", "--quiet", "-am", branch);
      git(made.repo, "branch", `${branch}-alone`);
    }
    // Each of the two takes the other's first commit, so they share two commits, and neither holds the other.
    git(made.repo, "merge", "--quiet", "--no-edit", "one-alone");
    git(made.repo, "checkout", "--quiet", "one");
    git(made.repo, "merge", "--quiet", "--no-edit", "two-alone");
    git(made.repo, "checkout", "--quiet", "one-alone");
    git(made.repo, "merge", "--quiet", "--no-ff", "--no-commit", "two-alone");
    const driver = hangingProgram(cleanups, made.program, made.pids);
    git(made.repo, "config", "merge.held.driver", made.program);
    writeFileSync(join(made.repo, ".git", "info", "attributes"), "f.txt merge=held\n");
    setGitLimit(SHORT_LIMIT_MS);
    const [resolution, drops, shared, tested] = await Promise.all([mergeResolution(made.repo, "one"), mergeDrops(made.repo), sharedState(made.repo, "one", "two"), testMerge(made.repo, "one-alone", "two-alone", SHORT_LIMIT_MS)]);
    expect([resolution.why, drops.why]).toEqual([notEnded("show"), notEnded("merge-tree")]);
    expect([shared.commits.length, shared.state]).toEqual([2, null]);
    expect(tested).toEqual({ merges: null, why: notEnded("merge-tree") });
    expect(await driver.ended()).toBe(4);
  });
});

/** Whether a process of that id runs. */
function alive(pid: number): boolean {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
}

describe("a git that ends by itself", () => {
  /** What a callback of `execFile` was given of one git, with the parts of its error a caller reads. */
  type Given = { message: string | null; code: unknown; stdout: string | Buffer; stderr: string | Buffer };
  const given = (error: Error | ExecFileException | null, stdout: string | Buffer, stderr: string | Buffer): Given => ({ message: error?.message ?? null, code: error === null ? null : (error as ExecFileException).code, stdout, stderr });

  it("is refused, and the process goes on, where the process has no file descriptor left to start it with (A2)", async () => {
    const { base } = repository();
    const script = join(base, "full.cjs");
    // The process that runs out is one of the case's own, since a full one can open nothing.
    await build({
      entryPoints: [ownPath("apps/desktop/test/full-process.ts", __filename)],
      outfile: script,
      bundle: true,
      platform: "node",
      format: "cjs",
      logLevel: "error",
    });
    expect(execFileSync("/bin/sh", ["-c", 'ulimit -n 200; exec "$0" "$1"', process.execPath, script], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, encoding: "utf8" })).toBe("refused: spawn git EMFILE\n");
  });

  it("gives what `execFile` gives of it: what it printed as text and as bytes, its exit code and its words, one that prints none, one that prints more than it may, and one that does not start (A2)", async () => {
    const { repo, base } = repository();
    for (const [args, options] of [
      [["log", "--format=%s%n한글"], {}],
      [["rev-parse", "--verify", "none"], {}],
      [["show-ref", "--verify", "--quiet", "refs/heads/none"], {}],
      [["log", "--format=%H"], { maxBuffer: 10 }],
      [["status"], { cwd: join(base, "gone") }],
    ] as const) {
      const at = { cwd: repo, ...options };
      expect(await new Promise((done) => execGit(args, { ...at, encoding: "utf8" }, (...all) => done(given(...all))))).toEqual(await new Promise((done) => execFile("git", args, { ...at, encoding: "utf8" }, (...all) => done(given(...all)))));
      expect(await new Promise((done) => execGit(args, { ...at, encoding: "buffer" }, (...all) => done(given(...all))))).toEqual(await new Promise((done) => execFile("git", args, { ...at, encoding: "buffer" }, (...all) => done(given(...all)))));
    }
    expect(await gitWith(repo, ["hash-object", "--stdin"], "a\n")).toEqual({ code: 0, stdout: "78981922613b2afb6025042ff6bd878ac1994e85\n", stderr: "" });
  });

  it("has ten minutes where nobody names another limit", () => {
    setGitLimit(5);
    expect(gitLimitMs()).toBe(5);
    setGitLimit();
    expect([gitLimitMs(), GIT_LIMIT_MS]).toEqual([600_000, 600_000]);
  });
});

it("a command is named without the options before it, and `git worktree` with what it does", () => {
  expect([["status", "-z"], ["--literal-pathspecs", "-c", "a=b", "-C", "/x", "add", "--", "f"], ["worktree", "remove", "--force", "/x"], []].map(commandOf)).toEqual(["git status", "git add", "git worktree remove", "git"]);
});
