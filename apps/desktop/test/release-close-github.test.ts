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
import { ReleaseLeft } from "../src/daemon/release-removal";
import { PULLS_JQ, fetchTip, findReleasePullRequest, openReleasePullRequest, pullRequestsIntoOf, readPullRequestsInto, releaseGit, releasePullRequestsOf, remoteTagCommit, tagRelease as tagReleaseIn, unreleasedOf } from "../src/daemon/release-close-github";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { withEnvironment } from "./with-environment";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The release's tag where the person's git signs no tag. The cases of one that signs stand in `daemon-release-signature.test.ts`. */
const tagRelease = (on: Parameters<typeof tagReleaseIn>[0], given: Omit<Parameters<typeof tagReleaseIn>[1], "signing" | "begins">, begins: Parameters<typeof tagReleaseIn>[1]["begins"] = () => () => undefined) => tagReleaseIn(on, { ...given, signing: (make) => make(null), begins });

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
      { number: 1119, title: "work 1119", body: "Closes #1120", mergeCommit: null },
      { number: 1118, title: "work 1118", body: "Closes #1119", mergeCommit: null },
    ]);
    expect(read.repository).toBe("owner/project");
  });

  it("reads a body GitHub gives as null as empty, two that merged at once by number, the merge commit GitHub names or none, and no repository where none merged", () => {
    const at = "2026-12-01T00:00:00Z";
    const sha = "b".repeat(40);
    const named = JSON.stringify({ ...(JSON.parse(line(7, "closed", at, "c", "y")) as object), merge_commit_sha: sha });
    const unnamed = JSON.stringify({ ...(JSON.parse(line(6, "closed", at, "d", "z")) as object), merge_commit_sha: null });
    expect(pullRequestsIntoOf([line(9, "closed", at, "b", null), line(8, "closed", at, "a", "x"), named, unnamed].join("\n")).merged).toEqual([
      { number: 6, title: "d", body: "z", mergeCommit: null },
      { number: 7, title: "c", body: "y", mergeCommit: sha },
      { number: 8, title: "a", body: "x", mergeCommit: null },
      { number: 9, title: "b", body: "", mergeCommit: null },
    ]);
    expect(pullRequestsIntoOf("").repository).toBeNull();
  });

  it("refuses a line it does not read, with a sentence", () => {
    const sha = (value: unknown) => JSON.stringify({ ...(JSON.parse(line(1, "closed", "2026-12-01T00:00:00Z")) as object), merge_commit_sha: value });
    for (const text of ["not json", JSON.stringify({ number: 1, title: "a", body: "", state: "open", merged_at: null }), JSON.stringify({ number: 1.5, title: "a", body: "", state: "open", merged_at: null, repository: "o/p" }), line(1, "closed", "no date"), sha("HEAD"), sha("A".repeat(40)), sha(7)]) {
      expect(() => pullRequestsIntoOf(text), text).toThrow("gh api printed a pull request Owlery does not read");
    }
  });

  it("lists, of the pull requests merged into a branch an earlier release closed from, those whose merge commit the branch's tip holds and the default branch's tip does not, and those GitHub names no merge commit for, in their order, every one where the default branch's tip holds none, and none whose merge commit the clone does not hold (#1672's C5, C6)", async () => {
    const w = world();
    const earlier = git(w.remote, "rev-parse", "refs/heads/release/v0.8.0").trim();
    const before = git(w.remote, "rev-parse", "refs/heads/main").trim();
    const merge = w.merge();
    git(w.repo, "switch", "--quiet", "release/v0.8.0");
    git(w.repo, "commit", "--quiet", "--allow-empty", "-m", "feat: the next release's work");
    git(w.repo, "push", "--quiet", "origin", "release/v0.8.0");
    const later = await fetchTip(w.git, "origin", "release/v0.8.0");
    expect(await fetchTip(w.git, "origin", "main")).toBe(merge);
    const merged = [
      { number: 1, title: "the earlier release's work", body: "", mergeCommit: earlier },
      { number: 3, title: "a merge GitHub names no commit for", body: "", mergeCommit: null },
      { number: 2, title: "the next release's work", body: "", mergeCommit: later },
    ];
    expect((await unreleasedOf(w.git, { base: merge, tip: later }, merged)).map(({ number }) => number)).toEqual([3, 2]);
    expect((await unreleasedOf(w.git, { base: before, tip: later }, merged)).map(({ number }) => number)).toEqual([1, 3, 2]);
    expect(await unreleasedOf(w.git, { base: merge, tip: later }, [])).toEqual([]);
    expect(await unreleasedOf(w.git, { base: merge, tip: later }, [{ number: 4, title: "a merge the clone does not hold", body: "", mergeCommit: "c".repeat(40) }])).toEqual([]);
    await expect(unreleasedOf(w.git, { base: merge, tip: "c".repeat(40) }, merged)).rejects.toThrow(/^git rev-list exited with code 128/u);
  });

  it("asks git nothing where GitHub names no merge commit of a pull request merged into the branch, and lists each of them", async () => {
    const asked = (): Promise<string> => Promise.reject(new Error("git was asked"));
    const merged = [{ number: 5, title: "a merge GitHub names no commit for", body: "", mergeCommit: null }];
    expect(await unreleasedOf(asked, { base: "0".repeat(40), tip: "0".repeat(40) }, merged)).toEqual(merged);
    expect(await unreleasedOf(asked, { base: "0".repeat(40), tip: "0".repeat(40) }, [])).toEqual([]);
  });

  it("lists none of the pull requests merged into a branch before it was removed and cut again from the default branch an earlier release was squashed into, in a clone made after the removal and in one that fetched the old branch, and lists those merged into it since (round 2's finding 1)", async () => {
    const w = world();
    // The clone `w.repo` fetches the branch as release 0.8.0 left it, whose work merged into it as #1.
    const earlier = await fetchTip(w.git, "origin", "release/v0.8.0");
    // 0.8.0's pull request is squashed into main, and the branch is removed, as GitHub's setting that deletes a merged head branch removes it.
    const squash = git(w.remote, "commit-tree", `${earlier}^{tree}`, "-p", git(w.remote, "rev-parse", "refs/heads/main").trim(), "-m", "Release 0.8.0 (#90)").trim();
    git(w.remote, "update-ref", "refs/heads/main", squash);
    git(w.remote, "update-ref", "-d", "refs/heads/release/v0.8.0");
    // The branch is cut again from main, and the next release's work merges into it as #2.
    const next = git(w.remote, "commit-tree", `${squash}^{tree}`, "-p", squash, "-m", "feat: the next release's work").trim();
    git(w.remote, "update-ref", "refs/heads/release/v0.8.0", next);
    const fresh = join(w.base, "fresh");
    git(w.base, "clone", "--quiet", "--no-local", w.remote, fresh);
    await expect(releaseGit(fresh, w.cli)(["cat-file", "-e", earlier])).rejects.toThrow(/^git cat-file exited/u);
    const merged = [
      { number: 1, title: "the earlier release's work", body: "", mergeCommit: earlier },
      { number: 2, title: "the next release's work", body: "", mergeCommit: next },
    ];
    // What each clone lists, or the sentence it threw, so one line shows both.
    const listed: (number[] | string)[] = [];
    for (const clone of [releaseGit(fresh, w.cli), w.git]) {
      const tip = await fetchTip(clone, "origin", "release/v0.8.0");
      const base = await fetchTip(clone, "origin", "main");
      listed.push(await unreleasedOf(clone, { base, tip }, merged).then((own) => own.map(({ number }) => number), (error: unknown) => String(error)));
    }
    expect(listed).toEqual([[2], [2]]);
  });

  it("throws the words of a call that fails (A13)", async () => {
    const w = world();
    w.fail("HTTP 502: Bad Gateway");
    await expect(readPullRequestsInto(w.cli, "release/v0.8.0")).rejects.toThrow("gh api repos/{owner}/{repo}/pulls?base=release%2Fv0.8.0&state=all&per_page=100 exited with code 1: HTTP 502: Bad Gateway");
  });
});

describe("the release's pull request", () => {
  /** A pull request as `gh pr list` prints it, with the merge commit and the head GitHub names, where one is given. */
  const of = (number: number, state: string, more: { mergeCommit?: string | null; head?: string | null; isCrossRepository?: boolean } = {}) => {
    const { mergeCommit, head, ...rest } = more;
    return { number, url: `https://github.com/owner/project/pull/${String(number)}`, state, ...rest, ...(mergeCommit === undefined ? {} : { mergeCommit: mergeCommit === null ? null : { oid: mergeCommit } }), ...(head === undefined ? {} : { headRefOid: head }) };
  };
  const pull = (number: number) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}` });
  const SHA = "a".repeat(40);

  it("reads an open one, the lowest number, and the merged ones, the highest number first, each with the head GitHub names, and none that closed without a merge (A10, A11)", () => {
    expect(releasePullRequestsOf(JSON.stringify([of(5, "MERGED", { head: SHA }), of(9, "OPEN"), of(8, "OPEN")]))).toEqual({ open: pull(8), merged: [{ ...pull(5), head: SHA }] });
    expect(releasePullRequestsOf(JSON.stringify([of(5, "MERGED", { head: SHA }), of(6, "MERGED", { head: null }), of(7, "CLOSED")]))).toEqual({ open: null, merged: [{ ...pull(6), head: null }, { ...pull(5), head: SHA }] });
    expect(releasePullRequestsOf(JSON.stringify([of(7, "CLOSED"), of(4, "MERGED")]))).toEqual({ open: null, merged: [{ ...pull(4), head: null }] });
    for (const text of [JSON.stringify([{ number: 1 }]), JSON.stringify([of(5, "MERGED", { head: "HEAD" })]), JSON.stringify([{ ...of(5, "MERGED"), headRefOid: { oid: SHA } }])]) {
      expect(() => releasePullRequestsOf(text), text).toThrow("gh pr list printed no list of pull requests Owlery reads");
    }
  });

  it("takes no pull request GitHub lists from another repository's fork of the release branch's name (#1510)", () => {
    expect(releasePullRequestsOf(JSON.stringify([of(4, "OPEN", { isCrossRepository: true }), of(8, "OPEN", { isCrossRepository: false }), of(12, "MERGED", { isCrossRepository: true })]))).toEqual({ open: pull(8), merged: [] });
    expect(releasePullRequestsOf(JSON.stringify([of(4, "OPEN", { isCrossRepository: true }), of(5, "MERGED", { isCrossRepository: false, head: SHA }), of(12, "MERGED", { isCrossRepository: true, head: SHA })]))).toEqual({ open: null, merged: [{ ...pull(5), head: SHA }] });
  });

  it("is looked for from the release's branch into the default branch, with whether each stands in a fork and its head", async () => {
    const w = world();
    w.answer("[]");
    expect(await findReleasePullRequest(w.cli, { branch: "release/v0.8.0", base: "main", tip: "0".repeat(40) })).toBeNull();
    expect(w.calls()).toEqual(["pr list --head release/v0.8.0 --base main --state all --json number,url,state,isCrossRepository,headRefOid --limit 100"]);
  });

  it("takes, on a branch an earlier release closed from, no merged pull request whose head is not the branch's tip, nor one GitHub names no head for, and takes the one whose head it is, the open one first (#1672's C1 to C3)", async () => {
    const w = world();
    const first = git(w.remote, "rev-parse", "refs/heads/release/v0.8.0").trim();
    const merge = w.merge();
    // The next release's work comes to the same branch after the first release's merge.
    git(w.repo, "switch", "--quiet", "release/v0.8.0");
    writeFileSync(join(w.repo, "later.txt"), "the next release's work\n");
    git(w.repo, "add", "later.txt");
    git(w.repo, "commit", "--quiet", "-m", "feat: the next release's work");
    git(w.repo, "push", "--quiet", "origin", "release/v0.8.0");
    const later = await fetchTip(w.git, "origin", "release/v0.8.0");
    await fetchTip(w.git, "origin", "main");
    const find = (tip: string) => findReleasePullRequest(w.cli, { branch: "release/v0.8.0", base: "main", tip });
    w.answer(JSON.stringify([of(90, "MERGED", { mergeCommit: merge, head: first })]));
    expect(await find(later)).toBeNull();
    expect(await find(first)).toEqual(pull(90));
    w.answer(JSON.stringify([of(91, "MERGED", { mergeCommit: null, head: null }), of(90, "MERGED", { mergeCommit: merge, head: first })]));
    expect(await find(first)).toEqual(pull(90));
    w.answer(JSON.stringify([of(90, "MERGED", { mergeCommit: merge, head: first }), of(95, "OPEN", { head: later })]));
    expect(await find(later)).toEqual(pull(95));
  });

  it("takes the release's own pull request merged by a squash, whose merge commit holds no commit of the branch, as one merged by a merge commit (round 1's finding 1)", async () => {
    const w = world();
    const tip = await fetchTip(w.git, "origin", "release/v0.8.0");
    const main = git(w.remote, "rev-parse", "refs/heads/main").trim();
    const squash = git(w.remote, "commit-tree", `${tip}^{tree}`, "-p", main, "-m", "Release 0.8.0 (#90)").trim();
    git(w.remote, "update-ref", "refs/heads/main", squash);
    await fetchTip(w.git, "origin", "main");
    w.answer(JSON.stringify([of(90, "MERGED", { mergeCommit: squash, head: tip })]));
    expect(await findReleasePullRequest(w.cli, { branch: "release/v0.8.0", base: "main", tip })).toEqual(pull(90));
  });

  it("takes no merged pull request whose head is not the branch's tip where the clone holds neither that head nor its merge commit, and throws nothing (round 1's finding 1)", async () => {
    const w = world();
    const tip = await fetchTip(w.git, "origin", "release/v0.8.0");
    w.answer(JSON.stringify([of(90, "MERGED", { mergeCommit: SHA, head: "c".repeat(40) })]));
    expect(await findReleasePullRequest(w.cli, { branch: "release/v0.8.0", base: "main", tip })).toBeNull();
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

  it("names in its body no folder of the person's machine that an agent's words named (#2163)", async () => {
    const w = world();
    w.answer("https://github.com/owner/project/pull/90\n");
    await withEnvironment({ HOME: "/Users/ada.b" }, () => openReleasePullRequest(w.cli, { branch: "release/v0.8.0", base: "main", title: "Release 0.8.0", body: `Read in \`${w.cli.cwd}/src/a.ts\` and \`/Users/ada.b/.tool\`.\n` }));
    expect(w.body()).toBe("Read in `src/a.ts` and `~/.tool`.\n");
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

  it("asks right before it makes the tag, or pushes one of the clone, whether that may begin, makes and pushes nothing where it may not, and ends what began once the push has ended, whatever it ended with (#2194)", async () => {
    const w = world();
    const given = { remote: "origin", defaultBranch: "main", version: "0.8.0", mergeCommit: w.merge() };
    const tags = (): string[] => [w.repo, w.remote].map((folder) => git(folder, "tag", "--list").trim());
    await expect(tagRelease(w.git, given, () => null)).rejects.toBeInstanceOf(ReleaseLeft);
    expect(tags()).toEqual(["", ""]);
    git(w.repo, "tag", "-a", "-m", "the person's own message", "v0.8.0", given.mergeCommit);
    await expect(tagRelease(w.git, given, () => null)).rejects.toBeInstanceOf(ReleaseLeft);
    expect(tags()).toEqual(["v0.8.0", ""]);
    const seen: string[] = [];
    const begins = () => (seen.push(`begins ${tags().join("/")}`), () => void seen.push(`ends ${tags().join("/")}`));
    writeFileSync(join(w.remote, "hooks", "pre-receive"), "#!/bin/sh\nexit 1\n", { mode: 0o755 });
    await expect(tagRelease(w.git, given, begins)).rejects.toThrow("git push");
    writeFileSync(join(w.remote, "hooks", "pre-receive"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
    expect(await tagRelease(w.git, given, begins)).toEqual({ tagged: true });
    // One the remote holds on the merge commit is taken with nothing begun.
    expect(await tagRelease(w.git, given, begins)).toEqual({ tagged: true });
    expect(seen).toEqual(["begins v0.8.0/", "ends v0.8.0/", "begins v0.8.0/", "ends v0.8.0/v0.8.0"]);
  });

  it("stops at a tag of the name on another commit, on the remote or in the clone, names both commits, and moves nothing (A11)", async () => {
    const w = world();
    const first = git(w.repo, "rev-parse", "main").trim();
    const commit = w.merge();
    git(w.repo, "tag", "v0.8.0", first);
    const local = await tagRelease(w.git, { remote: "origin", defaultBranch: "main", version: "0.8.0", mergeCommit: commit });
    expect(local).toEqual({ tagged: false, says: `The tag \`v0.8.0\` stands in the clone at ${first.slice(0, 7)}, not on the merge commit ${commit.slice(0, 7)} of the release's pull request, so the close stopped and moved nothing.`, heldForPerson: true, stops: { is: "tag", at: commit } });
    expect(git(w.remote, "tag", "--list")).toBe("");
    git(w.repo, "push", "--quiet", "origin", "v0.8.0");
    const remote = await tagRelease(w.git, { remote: "origin", defaultBranch: "main", version: "0.8.0", mergeCommit: commit });
    expect(remote).toEqual({ tagged: false, says: `The tag \`v0.8.0\` stands on the remote origin at ${first.slice(0, 7)}, not on the merge commit ${commit.slice(0, 7)} of the release's pull request, so the close stopped and moved nothing.`, heldForPerson: true, stops: { is: "tag", at: commit } });
    expect(git(w.remote, "rev-parse", "refs/tags/v0.8.0").trim()).toBe(first);
  });
});
