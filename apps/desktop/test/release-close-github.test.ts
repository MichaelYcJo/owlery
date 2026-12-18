// layer: process
// The reach of a release's close to GitHub and to the release's remote
// (`src/daemon/release-close-github.ts`, #1107, `frame/design.md` A1, A7, A11
// and A13): the pull requests into the release's branch read page after page,
// the release's pull request found or opened, the fetch of a branch, and the
// tag read, made and pushed, never forced, against a bare remote, with a
// stand-in for the person's `gh` of this file. No case reaches GitHub. What the
// close decides from these stands in `release-close.test.ts`, and the daemon's
// subject that calls them in `daemon-release-close.test.ts`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { GitHubCli } from "../src/daemon/github";
import { PULLS_JQ, fetchTip, findReleasePullRequest, openReleasePullRequest, pullRequestsIntoOf, readPullRequestsInto, releaseGit, releasePullRequestOf, remoteTagCommit, tagRelease } from "../src/daemon/release-close-github";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A line of `gh api --jq PULLS_JQ`: one pull request into the branch. */
const line = (number: number, state: "open" | "closed", mergedAt: string | null, title = `work ${String(number)}`, body: string | null = `Closes #${String(number + 1)}`): string => JSON.stringify({ number, title, body, state, merged_at: mergedAt, repository: "owner/project" });

/**
 * A repository `project` whose `main` is pushed to a bare remote `origin`
 * beside it, with a branch `release/v0.8.0` that holds one commit more, and
 * a stand-in for the person's `gh` that notes each call and prints what the
 * file `answer` holds, or fails with the words `fail` holds once. The `gh` and
 * the git of the case run with the run's own configuration of git.
 */
function world() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const remote = join(made.base, "remote.git");
  git(made.base, "init", "--quiet", "--bare", remote);
  git(made.repo, "remote", "add", "origin", remote);
  git(made.repo, "push", "--quiet", "origin", "main");
  git(made.repo, "switch", "--quiet", "-c", "release/v0.8.0");
  writeFileSync(join(made.repo, "work.txt"), "the release's work\n");
  git(made.repo, "add", "work.txt");
  git(made.repo, "commit", "--quiet", "-m", "feat: the release's work");
  git(made.repo, "push", "--quiet", "origin", "release/v0.8.0");
  git(made.repo, "switch", "--quiet", "main");
  const folder = join(made.base, "gh");
  mkdirSync(folder);
  const gh = standIn(
    join(folder, "gh"),
    [
      `d='${folder}'`,
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      'for a; do if [ "$prev" = --body-file ]; then cp "$a" "$d/body"; fi; prev=$a; done',
      'if [ -e "$d/fail" ]; then cat "$d/fail" >&2; rm -f "$d/fail"; exit 1; fi',
      'cat "$d/answer" 2>/dev/null',
    ].join("\n"),
  );
  const env = Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));
  const cli: GitHubCli = { gh: [gh], env, cwd: made.repo, limitMs: 30_000 };
  const read = (name: string): string => (existsSync(join(folder, name)) ? readFileSync(join(folder, name), "utf8") : "");
  return {
    ...made,
    remote,
    cli,
    git: releaseGit(made.repo, cli),
    answer: (text: string) => writeFileSync(join(folder, "answer"), text),
    fail: (words: string) => writeFileSync(join(folder, "fail"), `${words}\n`),
    calls: () => read("calls").split("\n").filter((each) => each !== ""),
    body: () => read("body"),
    /** A merge commit of `release/v0.8.0` into `main` on the remote, as GitHub's merge makes one. */
    merge: (): string => {
      const tip = git(remote, "rev-parse", "refs/heads/release/v0.8.0").trim();
      const main = git(remote, "rev-parse", "refs/heads/main").trim();
      const commit = git(remote, "commit-tree", `${tip}^{tree}`, "-p", main, "-p", tip, "-m", "Merge pull request #90").trim();
      git(remote, "update-ref", "refs/heads/main", commit);
      return commit;
    },
  };
}

describe("the pull requests into a release's branch", () => {
  it("reads every page gh api prints, the open ones by number and the merged ones in the order they merged, with the repository they merged in", async () => {
    const w = world();
    const merged = Array.from({ length: 120 }, (_, index) => line(1000 + index, "closed", new Date(Date.UTC(2026, 11, 1) + (120 - index) * 60_000).toISOString()));
    w.answer([line(7, "open", null, "chore: settle"), line(3, "open", null, "docs: a note"), line(50, "closed", null), ...merged].join("\n"));
    const read = await readPullRequestsInto(w.cli, "release/v0.8.0");
    expect(w.calls()).toEqual([`api repos/{owner}/{repo}/pulls?base=release%2Fv0.8.0&state=all&per_page=100 --paginate --jq ${PULLS_JQ}`]);
    expect(read.open).toEqual([
      { number: 3, title: "docs: a note" },
      { number: 7, title: "chore: settle" },
    ]);
    expect(read.merged).toHaveLength(120);
    expect(read.merged.slice(0, 2)).toEqual([
      { number: 1119, title: "work 1119", body: "Closes #1120" },
      { number: 1118, title: "work 1118", body: "Closes #1119" },
    ]);
    expect(read.repository).toBe("owner/project");
  });

  it("reads a body GitHub gives as null as empty, two that merged at once by number, and no repository where none merged", () => {
    const at = "2026-12-01T00:00:00Z";
    expect(pullRequestsIntoOf([line(9, "closed", at, "b", null), line(8, "closed", at, "a", "x")].join("\n")).merged).toEqual([
      { number: 8, title: "a", body: "x" },
      { number: 9, title: "b", body: "" },
    ]);
    expect(pullRequestsIntoOf("").repository).toBeNull();
  });

  it("refuses a line it does not read, with a sentence", () => {
    for (const text of ["not json", JSON.stringify({ number: 1, title: "a", body: "", state: "open", merged_at: null }), JSON.stringify({ number: 1.5, title: "a", body: "", state: "open", merged_at: null, repository: "o/p" }), line(1, "closed", "no date")]) {
      expect(() => pullRequestsIntoOf(text)).toThrow("gh api printed a pull request Owlery does not read");
    }
  });

  it("throws the words of a call that fails (A13)", async () => {
    const w = world();
    w.fail("HTTP 502: Bad Gateway");
    await expect(readPullRequestsInto(w.cli, "release/v0.8.0")).rejects.toThrow("gh api repos/{owner}/{repo}/pulls?base=release%2Fv0.8.0&state=all&per_page=100 exited with code 1: HTTP 502: Bad Gateway");
  });
});

describe("the release's pull request", () => {
  it("takes an open one first, the lowest number, then the newest merged, and none that closed without a merge (A10, A11)", () => {
    const of = (number: number, state: string) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, state });
    expect(releasePullRequestOf(JSON.stringify([of(5, "MERGED"), of(9, "OPEN"), of(8, "OPEN")]))).toEqual({ number: 8, url: "https://github.com/owner/project/pull/8" });
    expect(releasePullRequestOf(JSON.stringify([of(5, "MERGED"), of(6, "MERGED"), of(7, "CLOSED")]))).toEqual({ number: 6, url: "https://github.com/owner/project/pull/6" });
    expect(releasePullRequestOf(JSON.stringify([of(7, "CLOSED")]))).toBeNull();
    expect(() => releasePullRequestOf(JSON.stringify([{ number: 1 }]))).toThrow("gh pr list printed no list of pull requests Owlery reads");
  });

  it("takes no pull request GitHub lists from another repository's fork of the release branch's name (#1510)", () => {
    const of = (number: number, state: string, isCrossRepository: boolean) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, state, isCrossRepository });
    expect(releasePullRequestOf(JSON.stringify([of(4, "OPEN", true), of(8, "OPEN", false), of(12, "MERGED", true)]))).toEqual({ number: 8, url: "https://github.com/owner/project/pull/8" });
    expect(releasePullRequestOf(JSON.stringify([of(4, "OPEN", true), of(5, "MERGED", false), of(12, "MERGED", true)]))).toEqual({ number: 5, url: "https://github.com/owner/project/pull/5" });
    expect(releasePullRequestOf(JSON.stringify([of(4, "OPEN", true), of(12, "MERGED", true)]))).toBeNull();
  });

  it("is looked for from the release's branch into the default branch, with whether each stands in a fork", async () => {
    const w = world();
    w.answer("[]");
    expect(await findReleasePullRequest(w.cli, "release/v0.8.0", "main")).toBeNull();
    expect(w.calls()).toEqual(["pr list --head release/v0.8.0 --base main --state all --json number,url,state,isCrossRepository --limit 100"]);
  });

  it("is opened ready with its title and its body, and read by the address gh printed (A1)", async () => {
    const w = world();
    w.answer("Creating pull request\nhttps://github.com/owner/project/pull/90\n");
    expect(await openReleasePullRequest(w.cli, { branch: "release/v0.8.0", base: "main", title: "Release 0.8.0", body: "the body\n" })).toEqual({ number: 90, url: "https://github.com/owner/project/pull/90" });
    expect(w.calls()[0]).toMatch(/^pr create --head release\/v0\.8\.0 --title Release 0\.8\.0 --body-file \S+body\.md --base main$/u);
    expect(w.body()).toBe("the body\n");
    w.answer("https://github.com/owner/project/issues/90\n");
    await expect(openReleasePullRequest(w.cli, { branch: "release/v0.8.0", base: "main", title: "Release 0.8.0", body: "" })).rejects.toThrow("gh pr create printed https://github.com/owner/project/issues/90, which is no address of a pull request");
  });
});

describe("the fetch and the tag", () => {
  it("fetches a branch of the remote and gives the commit it read", async () => {
    const w = world();
    expect(await fetchTip(w.git, "origin", "release/v0.8.0")).toBe(git(w.remote, "rev-parse", "refs/heads/release/v0.8.0").trim());
    await expect(fetchTip(w.git, "origin", "release/v9")).rejects.toThrow("git fetch exited with code 128");
  });

  it("makes the annotated tag v<version> on the merge commit and pushes it, and takes it as it stands at the next read (A7, A10)", async () => {
    const w = world();
    const commit = w.merge();
    expect(await remoteTagCommit(w.git, "origin", "v0.8.0")).toBeNull();
    expect(await tagRelease(w.git, { remote: "origin", defaultBranch: "main", version: "0.8.0", mergeCommit: commit })).toEqual({ tagged: true });
    expect(git(w.remote, "cat-file", "-t", "refs/tags/v0.8.0").trim()).toBe("tag");
    expect(git(w.remote, "rev-parse", "refs/tags/v0.8.0^{commit}").trim()).toBe(commit);
    expect(git(w.remote, "for-each-ref", "--format=%(contents:subject)", "refs/tags/v0.8.0").trim()).toBe("Release 0.8.0");
    expect(await remoteTagCommit(w.git, "origin", "v0.8.0")).toBe(commit);
    expect(await tagRelease(w.git, { remote: "origin", defaultBranch: "main", version: "0.8.0", mergeCommit: commit })).toEqual({ tagged: true });
  });

  it("pushes an annotated local tag of the name that stands on the merge commit, and makes none", async () => {
    const w = world();
    const commit = w.merge();
    git(w.repo, "fetch", "--quiet", "origin", "main");
    git(w.repo, "tag", "-a", "-m", "the person's own message", "v0.8.0", commit);
    expect(await tagRelease(w.git, { remote: "origin", defaultBranch: "main", version: "0.8.0", mergeCommit: commit })).toEqual({ tagged: true });
    expect(git(w.remote, "rev-parse", "refs/tags/v0.8.0^{commit}").trim()).toBe(commit);
    expect(git(w.remote, "for-each-ref", "--format=%(contents:subject)", "refs/tags/v0.8.0").trim()).toBe("the person's own message");
  });

  it("stops at a tag of the name on another commit, on the remote or in the clone, names both commits, and moves nothing (A11)", async () => {
    const w = world();
    const first = git(w.repo, "rev-parse", "main").trim();
    const commit = w.merge();
    git(w.repo, "tag", "v0.8.0", first);
    const local = await tagRelease(w.git, { remote: "origin", defaultBranch: "main", version: "0.8.0", mergeCommit: commit });
    expect(local).toEqual({ tagged: false, says: `The tag \`v0.8.0\` stands in the clone at ${first.slice(0, 7)}, not on the merge commit ${commit.slice(0, 7)} of the release's pull request, so the close stopped and moved nothing.` });
    expect(git(w.remote, "tag", "--list")).toBe("");
    git(w.repo, "push", "--quiet", "origin", "v0.8.0");
    const remote = await tagRelease(w.git, { remote: "origin", defaultBranch: "main", version: "0.8.0", mergeCommit: commit });
    expect(remote).toEqual({ tagged: false, says: `The tag \`v0.8.0\` stands on the remote origin at ${first.slice(0, 7)}, not on the merge commit ${commit.slice(0, 7)} of the release's pull request, so the close stopped and moved nothing.` });
    expect(git(w.remote, "rev-parse", "refs/tags/v0.8.0").trim()).toBe(first);
  });
});
