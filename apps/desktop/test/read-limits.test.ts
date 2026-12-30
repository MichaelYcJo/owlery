// layer: process
// What ends a read of git, or beside it, that hangs while no stop comes
// (#2156, `frame/design.md` S18): the reading of the hooks' names before a git
// (`src/daemon/git-hooks.ts`), where its `git config` or one of its files does
// not answer, a read of a commit's records (`src/daemon/record-at-commit.ts`)
// and the measure of an archive's files (`src/daemon/worktree-archive.ts`).
// Each ends at the limit of a git, says which command and which limit, and
// leaves the next one its own; and each names itself to the daemon's stop. The
// limit of a git itself is `bounded-git.test.ts`'s, and an act of a running
// daemon that comes to it `daemon-read-limits.test.ts`'s.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { commitRunner, setGitLimit } from "../src/daemon/bounded-git";
import { withoutHooks } from "../src/daemon/git-hooks";
import { filesUnderThreads } from "../src/daemon/record-at-commit";
import { routingFound } from "../src/daemon/renamed-routing";
import { SourceReads } from "../src/daemon/source-reads";
import { closeEnded, endReads, namesUnderWay, stoppedNames } from "../src/daemon/under-way";
import { readArchive } from "../src/daemon/worktree-archive";
import { fetchBase } from "../src/daemon/worktree-bases";
import { gitIn } from "../src/daemon/worktree-git";
import { gitThat, hangingProgram, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { git } from "./repositories";
import { until } from "./waits";
import { cleanups, clone, repository } from "./worktrees-cases";

afterEach(() => {
  closeEnded();
  setGitLimit();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A linked worktree of the repository on a branch of its own. */
function linked(made: { base: string; repo: string }): string {
  const at = join(made.base, "linked");
  git(made.repo, "worktree", "add", "--quiet", "-b", "item", at);
  return at;
}

describe("the reading of the hooks' names before a git in a linked worktree", () => {
  it("is over at the git's limit where a file of it never answers, the act is told as of a git that hung, and the next one runs once the file answers (S18)", async () => {
    const made = repository();
    const at = linked(made);
    // The file that says of which repository the worktree is, as a folder that does not answer gives it: a pipe nobody writes to.
    const pointer = join(git(at, "rev-parse", "--absolute-git-dir").trim(), "commondir");
    const held = readFileSync(pointer, "utf8");
    rmSync(pointer);
    execFileSync("mkfifo", [pointer]);
    cleanups.push(() => {
      // Each read the limit gave up still waits on a thread of this process until the pipe is written to.
      if (existsSync(pointer)) execFileSync("/bin/sh", ["-c", `: <> '${pointer}'`]);
    });
    setGitLimit(SHORT_LIMIT_MS);
    const [read, act] = await Promise.all([gitIn(at, ["status", "--porcelain"]), commitRunner({ limitMs: SHORT_LIMIT_MS })(at, ["commit"])]);
    expect(read).toEqual({ failed: true, said: notEnded("status"), printed: [] });
    expect(act).toEqual({ code: null, said: "", ended: notEnded("commit") });
    expect(namesUnderWay()).toEqual([]);
    // One end of the pipe opened both ways lets each reader go, and the file stands in its place again.
    execFileSync("/bin/sh", ["-c", `exec 3<>'${pointer}'; rm '${pointer}'; printf %s "$1" > '${pointer}'; sleep 0.2`, "sh", held]);
    expect(await gitIn(at, ["status", "--porcelain"])).toEqual({ failed: false, said: "", printed: [] });
  });

  it("counts against the limit of a fetch, of a read of a source and of a read of a commit's records, so none lasts twice its limit", async () => {
    // The machine has the three seconds the reading leaves, for what the starts of each act take beside it.
    const [limitMs, readingS, wouldS] = [8000, 5, 6.5];
    const made = clone("main");
    const at = linked(made);
    // An include git finds by itself has each git read the configuration anew.
    git(made.repo, "config", "include.path", "%(prefix)/none");
    const marks = join(made.base, "marks");
    mkdirSync(marks);
    // Each of the three has git ask nothing on a terminal, which no other git here has once this process's own word on it is out. The reading takes most of the limit, and the git after it notes that it ran for longer than what is left.
    const asks = process.env.GIT_TERMINAL_PROMPT;
    delete process.env.GIT_TERMINAL_PROMPT;
    cleanups.push(() => void (asks === undefined || (process.env.GIT_TERMINAL_PROMPT = asks)));
    const late = `[ "$GIT_TERMINAL_PROMPT" = 0 ]`;
    gitThat(cleanups, made.base, late, `if [ "$1" = config ]; then exit 0; fi; sleep ${String(wouldS)}; echo late > '${marks}/late-'"$1"`);
    gitThat(cleanups, marks, `${late} && [ "$1" = config ]`, `sleep ${String(readingS)}; exit 0`);
    setGitLimit(limitMs);
    const said = await Promise.all([
      fetchBase(at, "origin/main", { waitMs: limitMs }).then(({ failure }) => failure),
      new SourceReads({ limitMs }).checkoutTree(at, "HEAD").then(String, (error: Error) => error.message),
      filesUnderThreads(at, "HEAD").then(String, (error: Error) => error.message),
    ]);
    expect(said).toEqual(["origin did not answer in 8 seconds", "git did not answer in 8 seconds and was ended", "git ls-tree did not end in 8 seconds and was ended"]);
    expect(readdirSync(marks).filter((name) => name.startsWith("late-"))).toEqual([]);
  });

  it("has a limit before the git that takes back what Owlery made too, which then does not start (S18)", async () => {
    const made = repository();
    git(made.repo, "branch", "made");
    const { ended } = gitThat(cleanups, made.base, '[ "$1" = config ]', "hang");
    expect(await commitRunner({ limitMs: SHORT_LIMIT_MS, hooks: "none" })(made.repo, ["branch", "-D", "made"])).toEqual({ code: null, said: "", ended: notEnded("branch") });
    await expect(withoutHooks(made.repo, { limitMs: SHORT_LIMIT_MS })).rejects.toThrow(notEnded("config"));
    expect([git(made.repo, "branch", "--list", "made").trim(), await ended()]).toEqual(["made", 2]);
  });
});

describe("a read of a commit's records", () => {
  it("is over at the limit of a git where its caller gives no signal, and a rename is refused with the command and the limit (S18)", async () => {
    const made = repository();
    const { ended } = gitThat(cleanups, made.base, 'case "$*" in *ls-tree*) true ;; *) false ;; esac', "hang");
    setGitLimit(SHORT_LIMIT_MS);
    const found = await routingFound({ repo: made.repo, worktree: join(made.base, "gone"), branch: "main", archivedAway: false }, "other");
    expect(found).toEqual({ refused: `The branch main keeps its name, since Owlery could not read the records at its head: ${notEnded("ls-tree")}. It can be renamed once git can read them.` });
    expect([await ended(), namesUnderWay()]).toEqual([1, []]);
  });

  it("is named to the daemon's stop, which ends it with the reads", async () => {
    const made = repository();
    const { hung, ended } = gitThat(cleanups, made.base, 'case "$*" in *ls-tree*) true ;; *) false ;; esac', "hang");
    const reading = filesUnderThreads(made.repo, "HEAD").then(String, (error: Error) => error.message);
    await until(() => (hung().length === 1 ? true : undefined), "the read that hangs");
    expect(namesUnderWay()).toEqual(["git ls-tree"]);
    endReads();
    expect(await reading).toBe("git ls-tree was ended as Owlery's daemon closed");
    expect([await ended(), stoppedNames()]).toEqual([1, expect.arrayContaining(["git ls-tree"])]);
  });
});

describe("the measure of an archive's files", () => {
  /** A read of what an archive of a linked worktree would keep, whose measure of the whole folder hangs. */
  function measuring() {
    const made = repository();
    const at = linked(made);
    mkdirSync(join(at, "left"));
    writeFileSync(join(at, "left", "out"), "out\n");
    writeFileSync(join(at, ".gitignore"), "left/\n");
    const bin = join(made.base, "du-bin");
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    const du = hangingProgram(cleanups, join(bin, "du"), join(made.base, "hung-measures.txt"), { when: '[ "$3" = . ]', body: '[ "$3" = . ] || exec /usr/bin/du "$@"' });
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    return { ...du, reads: () => readArchive(made.repo, at, { store: join(made.base, "store"), sizes: true }) };
  }
  const MEASURED = { removable: null, leftOut: [{ path: "left/", kilobytes: expect.any(Number) }], freesKilobytes: null };

  it("is over at the limit of a git, and the plan then says no size it does not know (S18)", async () => {
    const { reads, ended } = measuring();
    setGitLimit(SHORT_LIMIT_MS);
    expect(await reads()).toMatchObject(MEASURED);
    expect([await ended(), namesUnderWay()]).toEqual([1, []]);
  });

  it("is named to the daemon's stop too, and the plan then says no size", async () => {
    const { reads, hung, ended } = measuring();
    const reading = reads();
    await until(() => (hung().length === 1 ? true : undefined), "the measure that hangs");
    expect(namesUnderWay()).toEqual(["du"]);
    endReads();
    // The measure of the file left out is over by then or is ended too, so its size is known or not.
    expect(await reading).toMatchObject({ ...MEASURED, leftOut: [{ path: "left/" }] });
    expect([await ended(), stoppedNames()]).toEqual([1, expect.arrayContaining(["du"])]);
  });
});
