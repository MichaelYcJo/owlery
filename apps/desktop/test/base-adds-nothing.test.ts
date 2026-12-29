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
  const cli = { gh: ["gh"] as [string], env, cwd: made.repo, limitMs: 30_000, ended: ended.signal };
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
  /** The remote's `main`, as GitHub names it in its comparison. */
  const named = (): string => git(remote, "rev-parse", "refs/heads/main").trim();
  const judged = ({ folder = made.repo, head = at("release/next"), tip = named() }: { folder?: string; head?: string; tip?: string | null } = {}) => baseChangeSays({ folder, cli }, { remote: "origin", base: "main", branch: "release/next", head, tip: tip ?? undefined });
  /** The sentence alone of what `judged` gives. */
  const says = async (given?: Parameters<typeof judged>[0]): Promise<string | null> => (await judged(given))?.why ?? null;
  return { ...made, remote, ended, at, commit, toMain, onMain, named, judged, says };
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
    expect(await w.says()).toBe(`\`main\` holds commits \`release/next\` lacks, which changed \`hotfix\` since the last commit the two share, so Owlery does not merge the release's pull request. ${WAYS}`);
    w.onMain(() => w.commit("a", "b", "c"));
    expect(await w.says()).toContain("which changed `a`, `b`, `c` and 1 more file since");
    w.onMain(() => git(w.repo, "revert", "--no-edit", "HEAD", "HEAD~1"));
    expect(await w.says()).toBeNull();
  });

  it("is held where the clone fetches another tip than GitHub names, both named, as from a mirror that lags behind a change GitHub counts, and where GitHub names none", async () => {
    const w = world();
    const first = w.commit("first");
    const release = w.toMain(first, "main", first);
    w.commit("second");
    const mirror = join(w.base, "mirror.git");
    git(w.base, "clone", "--quiet", "--bare", w.remote, mirror);
    const hotfix = w.onMain(() => w.commit("hotfix"));
    git(w.repo, "config", `url.${mirror}.insteadOf`, w.remote);
    const why = "so Owlery cannot tell what the commits `release/next` lacks change, does not merge the release's pull request, and reads it again.";
    expect(await w.says()).toBe(`GitHub names ${hotfix.slice(0, 7)} as the newest commit of \`main\`, and the fetch from \`origin\` brought ${release.slice(0, 7)}, ${why} Where this stays, have \`origin\` fetch from GitHub itself, or merge the pull request on GitHub yourself.`);
    expect(await w.says({ tip: null })).toBe(`GitHub did not name the newest commit of \`main\`, ${why}`);
    // Neither tip was read as GitHub names it, so a later read may answer otherwise (#2016's H3).
    for (const tip of [w.named(), null]) expect(await w.judged({ tip }), String(tip)).toMatchObject({ readFailed: true });
    // Once the two name one tip, it is judged.
    expect(await w.says({ tip: release })).toBeNull();
  });

  it("is read from the commits as they were made, where a replacement ref or a grafts file of the clone hides a change of main", async () => {
    const w = world();
    const first = w.commit("first");
    const release = w.toMain(first, "main", first);
    w.commit("second");
    const hotfix = w.onMain(() => w.commit("hotfix"));
    // The hotfix with the tree of the release before it, under the hotfix's own name.
    git(w.repo, "replace", hotfix, git(w.repo, "commit-tree", `${release}^{tree}`, "-p", release, "-m", "hides the hotfix").trim());
    expect(await w.says()).toContain("which changed `hotfix` since");
    git(w.repo, "replace", "--delete", hotfix);
    // The release's branch made to hold the hotfix, so the shared commit is the hotfix itself.
    writeFileSync(join(w.repo, ".git", "info", "grafts"), `${w.at("release/next")} ${first} ${hotfix}\n`);
    expect(await w.says()).toContain("which changed `hotfix` since");
  });

  it("names the commits main holds and the files they changed, and says nothing of what the branch was checked with, where a release was squashed into main or a fix on main was written again on the branch, though the branch holds the same files and git merges the two with no conflict (S4)", async () => {
    const w = world();
    const first = w.commit("first");
    const tip = w.toMain(first, "main");
    const head = w.commit("second");
    expect(mergedTree(w.repo, tip, head)).toBe(w.at(`${head}^{tree}`));
    const said = (file: string) => `\`main\` holds commits \`release/next\` lacks, which changed \`${file}\` since the last commit the two share, so Owlery does not merge the release's pull request. ${WAYS}`;
    expect(await w.says()).toBe(said("first"));
    const again = world();
    again.commit("first");
    again.onMain(() => again.commit("fix"));
    again.commit("fix");
    expect(git(again.repo, "diff", "--name-only", "origin/main", "release/next")).toBe("first\n");
    expect(await again.says()).toBe(said("fix"));
  });

  it("is held in a shallow clone that lacks the history of either branch above the commits it finds the two share, and is nothing once the command the sentence gives brought the rest (S5)", async () => {
    const w = world();
    const first = w.commit("first");
    git(w.repo, "branch", "topic");
    w.commit("second");
    w.toMain("HEAD", w.toMain(first, "main", first), "HEAD");
    w.commit("third");
    w.commit("fourth");
    git(w.repo, "switch", "--quiet", "topic");
    w.commit("topic");
    git(w.repo, "switch", "--quiet", "release/next");
    git(w.repo, "merge", "--quiet", "--no-ff", "-m", "the topic", "topic");
    git(w.repo, "push", "--quiet", "origin", "release/next");
    const url = `file://${w.remote}`;
    const cut: Record<string, (folder: string) => void> = {
      "the head's history": (folder) => git(w.base, "clone", "--quiet", "--depth", "1", "--branch", "release/next", url, folder),
      "the tip's history": (folder) => {
        git(w.base, "clone", "--quiet", "--depth", "1", "--branch", "main", url, folder);
        git(folder, "fetch", "--quiet", "origin", "release/next");
      },
      "both, with the remote's one branch configured": (folder) => {
        git(w.base, "clone", "--quiet", "--depth", "1", "--branch", "main", url, folder);
        git(folder, "fetch", "--quiet", "--depth", "1", "origin", "release/next");
      },
      // The topic's line reaches the first commit within the depth, and the release's own line is cut above the second, which the two share.
      "the head's history, with an older shared commit in sight": (folder) => git(w.base, "clone", "--quiet", "--depth", "3", "--branch", "release/next", url, folder),
    };
    for (const [index, [what, make]] of Object.entries(cut).entries()) {
      const folder = join(w.base, `shallow-${String(index)}`);
      make(folder);
      expect(await w.says({ folder }), what).toBe("The clone in the repository's folder lacks a part of the history of `main` or `release/next`, so git cannot tell what the commits of `main` that `release/next` lacks change, and Owlery does not merge the release's pull request. Run `git fetch --unshallow origin` in that folder, and Owlery reads it again, or merge the pull request on GitHub yourself.");
      git(folder, "fetch", "--quiet", "--unshallow", "origin");
      expect(await w.says({ folder }), what).toBeNull();
    }
  });

  it("is nothing in a clone whose cut hides nothing of what the two share: in the branch of another remote, or below the shared commit (S5)", async () => {
    const w = world();
    const first = w.commit("first");
    w.toMain(first, "main", first);
    w.commit("second");
    git(w.repo, "push", "--quiet", "origin", "release/next");
    const shallow = (folder: string): string => git(folder, "rev-parse", "--is-shallow-repository").trim();
    const fork = join(w.base, "fork.git");
    git(w.base, "init", "--quiet", "--bare", fork);
    git(w.repo, "switch", "--quiet", "-c", "topic");
    w.commit("one");
    w.commit("two");
    git(w.repo, "push", "--quiet", fork, "topic");
    git(w.repo, "switch", "--quiet", "release/next");
    const whole = join(w.base, "whole");
    git(w.base, "clone", "--quiet", "--branch", "release/next", w.remote, whole);
    git(whole, "fetch", "--quiet", "--depth", "1", `file://${fork}`, "topic:refs/heads/topic");
    const below = join(w.base, "below");
    git(w.base, "clone", "--quiet", "--depth", "2", "--branch", "release/next", `file://${w.remote}`, below);
    for (const folder of [whole, below]) expect([shallow(folder), await w.says({ folder }), shallow(folder)], folder).toEqual(["true", null, "true"]);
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
    // Only a person ends what git read and could not tell (#2016's H3).
    for (const w of [none, two]) expect(await w.judged()).not.toHaveProperty("readFailed");
  });

  it("carries git's words where the fetch fails, and where the clone does not hold the head (S7)", async () => {
    const w = world();
    const opening = "Owlery could not read what the commits of `main` that `release/next` lacks change, so it does not merge the release's pull request, and reads it again: ";
    expect(await w.says({ head: "1".repeat(40) })).toContain(`${opening}git rev-parse exited with code 128: `);
    const tip = w.named();
    rmSync(w.remote, { recursive: true });
    const failed = await w.says({ tip });
    expect(failed).toContain(`${opening}git fetch exited with code 128: `);
    expect(failed).toContain("remote.git");
    expect(await w.judged({ tip })).toMatchObject({ readFailed: true });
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
