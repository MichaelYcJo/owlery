// layer: process
// Whether the commits of the default branch that a release's head lacks
// change nothing (`src/daemon/base-adds-nothing.ts`, #1696's `frame/design.md`
// S2 to S8), on real git: a repository with a bare remote beside it, whose
// `main` takes each release as GitHub's merge would. No case calls `gh` or
// reaches a network. The daemon's close that asks it stands in
// `daemon-release-close.test.ts`, and the merge's turn in
// `release-merge.test.ts`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { baseChangeSays } from "../src/daemon/base-adds-nothing";
import { releaseGit } from "../src/daemon/release-close-github";
import { git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The ways on each held sentence ends with. */
const WAYS = "Merge `main` into `release/next` by a merge commit, which keeps the commits of `main`, and Owlery merges once the checks have passed on it, or merge the pull request on GitHub yourself.";

/** A repository on `release/next`, cut from a `main` that a bare remote `origin` holds, with the reads of the module there. */
function world() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const remote = join(made.base, "remote.git");
  git(made.base, "init", "--quiet", "--bare", remote);
  git(made.repo, "remote", "add", "origin", remote);
  git(made.repo, "push", "--quiet", "origin", "main");
  git(made.repo, "switch", "--quiet", "-c", "release/next");
  const env = Object.fromEntries(Object.entries(process.env).filter((entry): entry is [string, string] => entry[1] !== undefined));
  const ended = new AbortController();
  const asked = releaseGit(made.repo, { gh: ["gh"], env, cwd: made.repo, limitMs: 30_000, ended: ended.signal });
  const at = (ref: string): string => git(made.repo, "rev-parse", ref).trim();
  /** Commits files, each holding its own name, on the branch checked out, and gives the commit. */
  const commit = (...files: string[]): string => {
    for (const file of files) writeFileSync(join(made.repo, file), `${file}\n`);
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", files.join(" "));
    return at("HEAD");
  };
  /** Makes a commit of the tree of `tree` over the parents and moves the remote's `main` to it. */
  const toMain = (tree: string, ...parents: string[]): string => {
    const merge = git(made.repo, "commit-tree", `${tree}^{tree}`, ...parents.flatMap((parent) => ["-p", parent]), "-m", "into main").trim();
    git(made.repo, "push", "--quiet", "origin", `${merge}:refs/heads/main`);
    return merge;
  };
  /** Does `work` with the remote's `main` checked out, pushes what it leaves there, and checks `release/next` out again. */
  const onMain = (work: () => void): string => {
    git(made.repo, "fetch", "--quiet", "origin");
    git(made.repo, "switch", "--quiet", "--detach", "origin/main");
    work();
    const tip = at("HEAD");
    git(made.repo, "push", "--quiet", "origin", "+HEAD:refs/heads/main");
    git(made.repo, "switch", "--quiet", "release/next");
    return tip;
  };
  const says = (head = at("release/next")) => baseChangeSays(asked, { remote: "origin", base: "main", branch: "release/next", head });
  return { ...made, remote, ended, at, commit, toMain, onMain, says };
}

/** The tree of git's own merge of two commits, or a failure where they conflict. */
const mergedTree = (repo: string, one: string, other: string): string => git(repo, "merge-tree", "--write-tree", one, other).trim();

describe("what of the default branch holds a release's merge", () => {
  it("is nothing where main holds the merge commits of two earlier releases of the branch, and git's merge then has the head's tree (S1, S2)", async () => {
    const w = world();
    const first = w.commit("first");
    w.toMain(first, "main", first);
    const second = w.commit("second");
    const tip = w.onMain(() => git(w.repo, "merge", "--quiet", "--no-ff", "-m", "Release 2", second));
    const head = w.commit("third");
    expect(git(w.repo, "rev-list", "--count", `${head}..${tip}`).trim()).toBe("2");
    expect(await w.says()).toBeNull();
    expect(mergedTree(w.repo, tip, head)).toBe(w.at(`${head}^{tree}`));
  });

  it("names both branches, the files a commit made on main alone changed, three at most with how many more, and the two ways on, and is nothing again once the change was taken back on main (S3, S6)", async () => {
    const w = world();
    const first = w.commit("first");
    w.toMain(first, "main", first);
    w.commit("second");
    w.onMain(() => w.commit("hotfix"));
    expect(await w.says()).toBe(`\`main\` holds changes \`release/next\` was not checked with: it changed \`hotfix\` since the last commit the two share, so Owlery does not merge the release's pull request. ${WAYS}`);
    w.onMain(() => w.commit("a", "b", "c"));
    expect(await w.says()).toContain("it changed `a`, `b`, `c` and 1 more file since");
    w.onMain(() => git(w.repo, "revert", "--no-edit", "HEAD", "HEAD~1"));
    expect(await w.says()).toBeNull();
  });

  it("names a release's files where it was squashed into main, though git merges the two with no conflict (S4)", async () => {
    const w = world();
    const first = w.commit("first");
    const tip = w.toMain(first, "main");
    const head = w.commit("second");
    expect(mergedTree(w.repo, tip, head)).toBe(w.at(`${head}^{tree}`));
    expect(await w.says()).toContain("it changed `first` since the last commit the two share");
  });

  it("says git cannot tell what main changed where the two share no commit, and where they share two newest commits (S5)", async () => {
    const untold = (share: string) => `\`main\` holds commits \`release/next\` lacks, and git cannot tell what they change, since the two share ${share}, so Owlery does not merge the release's pull request. ${WAYS}`;
    const none = world();
    none.commit("first");
    none.onMain(() => {
      git(none.repo, "switch", "--quiet", "--orphan", "other");
      none.commit("other");
    });
    expect(await none.says()).toBe(untold("no commit"));
    const two = world();
    const release = two.commit("first");
    const hotfix = two.onMain(() => two.commit("hotfix"));
    two.onMain(() => git(two.repo, "merge", "--quiet", "--no-ff", "-m", "Release 1", release));
    git(two.repo, "merge", "--quiet", "--no-ff", "-m", "the hotfix", hotfix);
    expect(await two.says()).toBe(untold("more than one newest commit"));
  });

  it("carries git's words where the fetch fails, and where the clone does not hold the head (S7)", async () => {
    const w = world();
    const opening = "Owlery could not read what the commits of `main` that `release/next` lacks change, so it does not merge the release's pull request, and reads it again: ";
    expect(await w.says("1".repeat(40))).toContain(`${opening}git rev-parse exited with code 128: `);
    rmSync(w.remote, { recursive: true });
    const failed = await w.says();
    expect(failed).toContain(`${opening}git fetch exited with code 128: `);
    expect(failed).toContain("remote.git");
  });

  it("ends a fetch under way at the daemon's close and gives a sentence, so no merge goes on (S8)", async () => {
    const w = world();
    const folder = join(w.base, "held");
    mkdirSync(folder);
    const pid = join(folder, "pid");
    git(w.repo, "config", "remote.origin.uploadpack", standIn(join(folder, "upload-pack"), `echo $$ > '${pid}.new'; mv '${pid}.new' '${pid}'; while [ -e "$0" ]; do sleep 0.02; done`));
    const says = w.says();
    const held = await until(() => (existsSync(pid) ? Number(readFileSync(pid, "utf8")) : undefined), "the process id of the held fetch");
    w.ended.abort();
    expect(await says).toMatch(/^Owlery could not read .* ended git fetch\.$/u);
    await until(() => (runs(held) ? undefined : true), "the end of the held fetch");
  });
});
