// layer: process
// The settle's worktree and the judgment's commit
// (`src/daemon/release-settle-worktree.ts`, #1633's `frame/design.md` *Scope*
// item 4, H3, A9 and A11), through git in a copy of one temporary
// repository: the worktree made detached and locked at the tip, under the
// folder of worktrees, with no hook of the repository; the commit of the
// paths the judgment takes of what was changed in it, on the tip, with its
// subject and its trailer, no ref and no hook of the repository; the worktree's removal; and the
// settle's worktrees a daemon left, listed for removal (A13). Which
// paths the commit takes is `release-settle-judgment.test.ts`'s, and the
// daemon's steps that run a judgment are `daemon-release-settle-judgment.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ReleaseDirectory } from "../src/daemon/release-settle-judgment";
import { setGitLimit } from "../src/daemon/bounded-git";
import { SETTLE_WORKTREE_PREFIX, SETTLE_WORKTREE_REASON, judgmentCommit, leftSettleWorktrees, makeSettleWorktree, removeSettleWorktree } from "../src/daemon/release-settle-worktree";
import { closeEnded, endReads, namesUnderWay } from "../src/daemon/under-way";
import { gitThat, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  setGitLimit();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const T = "agentory/threads";

function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

/**
 * A repository whose `main`, its tip, holds the policy root `docs` with three
 * documents, `1-a`, a work item's directory with a memo and a design, and
 * `work.txt`, and ignores each `.log` file; its checkout stands on `main` with
 * a file not tracked; and its `post-checkout` hook, and one its configuration
 * names, each write the file `hooked` beside the repository.
 */
const repository = world(() => {
  const { base, repo, root } = temporaryRepository();
  write(repo, ".gitignore", "*.log\n");
  write(repo, "docs/a.md", "# A\n");
  write(repo, "docs/old.md", "# Old\n");
  write(repo, "docs/moved.md", "# Moved\n");
  write(repo, `${T}/1-a/gaps.md`, "# Closing memo: 1-a\n");
  write(repo, `${T}/1-a/frame/design.md`, "# Design\n");
  write(repo, "work.txt", "the work\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "the release's work");
  write(repo, "loose.txt", "not tracked\n");
  standIn(join(repo, ".git/hooks/post-checkout"), `touch '${join(base, "hooked")}'`);
  git(repo, "config", "hook.named.event", "post-checkout");
  git(repo, "config", "hook.named.command", `touch '${join(base, "hooked")}'`);
  return { base, repo, root };
});

/** A copy of the repository, with the person's git as the settle reaches it, its tip, and what a case reads of its checkout. */
async function copied() {
  const w = await repository.copy(cleanups);
  const env = Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));
  return {
    ...w,
    reach: { folder: w.repo, cli: { gh: ["gh"] as [string], env, cwd: w.repo, limitMs: 30_000 } },
    tip: git(w.repo, "rev-parse", "HEAD").trim(),
    /** The clone as the judgment may not change it: its head, its refs and its status. */
    clone: () => [git(w.repo, "rev-parse", "HEAD"), git(w.repo, "for-each-ref"), git(w.repo, "--no-optional-locks", "status", "--porcelain=v1", "--untracked-files=all")],
  };
}

/** The release's directories at the tip, as the judgment reads them. */
const DIRECTORIES: ReleaseDirectory[] = [{ directory: `${T}/1-a`, design: true, memo: null, unread: null }];

describe("the settle's worktree", () => {
  it("is made detached and locked at the tip under the folder of worktrees, with no hook of the repository, and removed with its entry (Scope item 4)", async () => {
    const w = await copied();
    const before = w.clone();
    const folder = await makeSettleWorktree(w.reach, w.root, w.tip);
    expect(dirname(folder)).toBe(join(w.root, basename(w.repo)));
    expect(basename(folder)).toMatch(new RegExp(`^${SETTLE_WORKTREE_PREFIX.replace(/\./gu, "\\.")}[0-9a-f]{8}$`, "u"));
    const listed = git(w.repo, "worktree", "list", "--porcelain").split("\n\n").find((entry) => entry.startsWith(`worktree ${folder}\n`));
    expect(listed?.split("\n")).toEqual([`worktree ${folder}`, `HEAD ${w.tip}`, "detached", `locked ${SETTLE_WORKTREE_REASON}`]);
    expect(readFileSync(join(folder, "work.txt"), "utf8")).toBe("the work\n");
    expect(existsSync(join(w.base, "hooked"))).toBe(false);
    expect(w.clone()).toEqual(before);
    await removeSettleWorktree(w.reach, folder);
    expect(existsSync(folder)).toBe(false);
    expect(git(w.repo, "worktree", "list", "--porcelain")).not.toContain(folder);
  });

  it("throws git's words and leaves no worktree where git cannot make it, and a removal git refuses throws nothing", async () => {
    const w = await copied();
    await expect(makeSettleWorktree(w.reach, w.root, "0".repeat(40))).rejects.toThrow(/^git worktree /u);
    expect(git(w.repo, "worktree", "list", "--porcelain")).not.toContain(SETTLE_WORKTREE_PREFIX);
    expect(readdirSync(join(w.root, basename(w.repo)))).toEqual([]);
    await expect(removeSettleWorktree(w.reach, join(w.root, "no-such-worktree"))).resolves.toBeUndefined();
  });

  it.each([
    { by: "the settle's own limit", limitMs: SHORT_LIMIT_MS, says: notEnded("worktree add") },
    { by: "the daemon's close", limitMs: 30_000, says: "git worktree add was ended as Owlery's daemon closed" },
  ])("leaves no worktree where $by ends the git that makes it, and says so (#2207)", async ({ limitMs, says }) => {
    const w = await copied();
    const { hung, ended } = gitThat(cleanups, w.base, '[ "$1 $2" = "worktree add" ]', "hang");
    // Each other git of the daemon's has a limit that neither row's words name.
    setGitLimit(20_000);
    const closing = new AbortController();
    const cli = { ...w.reach.cli, env: { ...w.reach.cli.env, PATH: process.env.PATH ?? "" }, limitMs, ended: closing.signal };
    const making = makeSettleWorktree({ ...w.reach, cli }, w.root, w.tip).then(() => "made", (error: Error) => error.message);
    if (limitMs !== SHORT_LIMIT_MS) {
      await until(() => (hung().length === 1 ? true : undefined), "the git that hangs");
      closing.abort();
    }
    expect(await making).toBe(says);
    await ended();
    expect(git(w.repo, "worktree", "list", "--porcelain")).not.toContain(SETTLE_WORKTREE_PREFIX);
    expect(readdirSync(join(w.root, basename(w.repo)))).toEqual([]);
  });

  it("is removed also where the daemon's close ends its reads while the removal reads the configuration for the hooks it turns off", async () => {
    const w = await copied();
    cleanups.push(closeEnded);
    const folder = await makeSettleWorktree(w.reach, w.root, w.tip);
    const removing = removeSettleWorktree(w.reach, folder);
    // The reading is under way from the turn the removal was called in, so the reads end during it.
    expect(namesUnderWay()).toEqual(["git config"]);
    endReads();
    await removing;
    expect([existsSync(folder), git(w.repo, "worktree", "list", "--porcelain").includes(folder)]).toEqual([false, false]);
  });

  it("lists the settle's worktrees a daemon left in the clone under the folder of worktrees, whether or not their folder stands, and no other worktree, which a removal takes out with their entries (A13)", async () => {
    const w = await copied();
    const kept = await makeSettleWorktree(w.reach, w.root, w.tip);
    const gone = await makeSettleWorktree(w.reach, w.root, w.tip);
    rmSync(gone, { recursive: true, force: true });
    // A worktree of the settle's name with another lock's reason, one with the lock's reason and another name, one of the name under another folder of worktrees, and one unlocked.
    const other = (folder: string, ...lock: string[]) => git(w.repo, "worktree", "add", "--quiet", "--detach", ...lock, folder, w.tip);
    other(join(w.root, basename(w.repo), `${SETTLE_WORKTREE_PREFIX}reason`), "--lock", "--reason", "a person's");
    other(join(w.root, basename(w.repo), "named"), "--lock", "--reason", SETTLE_WORKTREE_REASON);
    other(join(w.base, "elsewhere", basename(w.repo), `${SETTLE_WORKTREE_PREFIX}place`), "--lock", "--reason", SETTLE_WORKTREE_REASON);
    other(join(w.root, basename(w.repo), `${SETTLE_WORKTREE_PREFIX}open`));
    const left = await leftSettleWorktrees(w.reach, w.root);
    expect(left.sort()).toEqual([kept, gone].sort());
    // A folder of worktrees reached through a link names the same worktrees, which git lists by their real path.
    const linked = join(w.base, "linked");
    symlinkSync(w.root, linked);
    expect((await leftSettleWorktrees(w.reach, linked)).sort()).toEqual([kept, gone].sort());
    for (const folder of left) await removeSettleWorktree(w.reach, folder);
    expect(await leftSettleWorktrees(w.reach, w.root)).toEqual([]);
    expect(git(w.repo, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree ")).length).toBe(5);
  });
});

describe("the judgment's commit", () => {
  it("takes on the tip only the paths under the policy root and the memos of the release's directories, each as the worktree holds it, and the paths it leaves out, with no ref written, no file of the worktree added or removed, and the worktree's folder out of the memo (H3, A9)", async () => {
    const w = await copied();
    const folder = await makeSettleWorktree(w.reach, w.root, w.tip);
    cleanups.push(() => removeSettleWorktree(w.reach, folder));
    write(folder, "docs/a.md", "# A\n\nA rule.\n");
    write(folder, "docs/new.md", "# New\n");
    rmSync(join(folder, "docs/old.md"));
    renameSync(join(folder, "docs/moved.md"), join(folder, "docs/there.md"));
    write(folder, "docs/run.log", "ignored\n");
    write(folder, `${T}/1-a/gaps.md`, `# Closing memo: 1-a\n\nrewritten in ${folder}/docs\n`);
    write(folder, `${T}/1-a/frame/design.md`, "# Design, changed\n");
    write(folder, "work.txt", "changed\n");
    const status = git(folder, "status", "--porcelain=v1", "--untracked-files=all");
    const before = w.clone();
    const made = await judgmentCommit(w.reach, { worktree: folder, tip: w.tip, version: "0.15.0", policyRoot: "docs", directories: DIRECTORIES });
    expect(made.takes).toEqual([`${T}/1-a/gaps.md`, "docs/a.md", "docs/moved.md", "docs/new.md", "docs/old.md", "docs/there.md"]);
    expect(made.leaves).toEqual([`${T}/1-a/frame/design.md`, "work.txt"]);
    const commit = made.commit ?? "";
    expect(git(w.repo, "rev-list", "--parents", "-n", "1", commit).trim()).toBe(`${commit} ${w.tip}`);
    expect(git(w.repo, "diff", "--name-status", "--no-renames", w.tip, commit).trim().split("\n")).toEqual([`M\t${T}/1-a/gaps.md`, "M\tdocs/a.md", "D\tdocs/moved.md", "A\tdocs/new.md", "D\tdocs/old.md", "A\tdocs/there.md"]);
    expect(git(w.repo, "show", `${commit}:docs/a.md`)).toBe("# A\n\nA rule.\n");
    // The record names no folder of the person's machine (#2163).
    expect(git(w.repo, "show", `${commit}:${T}/1-a/gaps.md`)).toBe("# Closing memo: 1-a\n\nrewritten in docs\n");
    expect(git(w.repo, "log", "-1", "--format=%s%n%(trailers:key=AICD-Routing,valueonly)", commit).trim()).toBe("docs: settle the rule changes and the open rows of release 0.15.0\nno work item");
    expect(w.clone()).toEqual(before);
    expect(git(folder, "status", "--porcelain=v1", "--untracked-files=all")).toBe(status);
  });

  it("runs no hook of the repository, though the judgment's worktree is one a session wrote in and the commit's index is written there (S4)", async () => {
    const w = await copied();
    const folder = await makeSettleWorktree(w.reach, w.root, w.tip);
    cleanups.push(() => removeSettleWorktree(w.reach, folder));
    write(folder, "docs/a.md", "# A\n\nA rule.\n");
    const ran = join(w.base, "ran");
    for (const name of ["post-index-change", "pre-commit", "post-commit", "reference-transaction"]) standIn(join(w.repo, ".git/hooks", name), `echo ${name} >> '${ran}'`);
    const made = await judgmentCommit(w.reach, { worktree: folder, tip: w.tip, version: "0.15.0", policyRoot: "docs", directories: DIRECTORIES });
    expect(made.takes).toEqual(["docs/a.md"]);
    expect(existsSync(ran) ? readFileSync(ran, "utf8") : "").toBe("");
  });

  it("adds each path it takes as itself, so a policy root whose name holds a pattern's character takes no path the pattern matches (H3)", async () => {
    const w = await copied();
    const folder = await makeSettleWorktree(w.reach, w.root, w.tip);
    cleanups.push(() => removeSettleWorktree(w.reach, folder));
    write(folder, "d*s/rule.md", "# Rule\n");
    write(folder, "docs/rule.md", "# Rule\n");
    const made = await judgmentCommit(w.reach, { worktree: folder, tip: w.tip, version: "0.15.0", policyRoot: "d*s", directories: DIRECTORIES });
    expect(made).toMatchObject({ takes: ["d*s/rule.md"], leaves: ["docs/rule.md"] });
    expect(git(w.repo, "diff", "--name-status", "--no-renames", w.tip, made.commit ?? "").trim()).toBe("A\td*s/rule.md");
  });

  it("makes no commit where the session changed no path it takes, and names each it left out (A11, A16)", async () => {
    const w = await copied();
    const folder = await makeSettleWorktree(w.reach, w.root, w.tip);
    cleanups.push(() => removeSettleWorktree(w.reach, folder));
    expect(await judgmentCommit(w.reach, { worktree: folder, tip: w.tip, version: "0.15.0", policyRoot: "docs", directories: DIRECTORIES })).toEqual({ commit: null, takes: [], leaves: [] });
    write(folder, "docs/a.md", "# A, changed\n");
    write(folder, "work.txt", "changed\n");
    // With no policy root, a document is a path the commit does not take.
    expect(await judgmentCommit(w.reach, { worktree: folder, tip: w.tip, version: "0.15.0", policyRoot: null, directories: DIRECTORIES })).toEqual({ commit: null, takes: [], leaves: ["docs/a.md", "work.txt"] });
  });
});
