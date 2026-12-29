// layer: process
// Which merged pull request of a branch's name is the branch's own merged
// work (`src/daemon/merged-of-branch.ts`), on a repository of real git whose
// pull request was merged as each of GitHub's three merges leaves the base,
// and how the list `gh` prints is read. The list goes to a stand-in for `gh`,
// so nothing reaches GitHub. The read and the store of the one found, and the
// stage and the press that ask, stand in `chain-merged-by-hand.test.ts`, and
// the look that asks for a repository's work items together in
// `look-merged-by-hand.test.ts`.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type GitHubCli, ghEnvironment } from "../src/daemon/github";
import { type LookedBranch, MERGED_FIELDS, NEWEST_MERGED_ARGS, listedMerged, mergedInRepository, mergedOfBranch, newestMerged, ownMerged } from "../src/daemon/merged-of-branch";
import { createWorktree } from "../src/daemon/worktrees";
import { bareRemote, ghStandIn } from "./chain-run";
import { A, B, type Cleanups, head } from "./chain-work-item";
import { commitFile, git, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

type Merge = "squash" | "merge commit" | "rebase";
const MERGES: readonly Merge[] = ["squash", "merge commit", "rebase"];

/** When the merges of these cases happened, on GitHub's clock. */
const MERGED_AT = Date.parse("2026-12-24T03:00:00Z");

/** Pull request #`number` of this repository as the list gives it, with the commits and the merge commit given, merged into `main` at `MERGED_AT`. */
const listed = (number: number, commits: string[], mergeCommit: string | null, fromFork = false) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, fromFork, base: "main", commits, mergeCommit, mergedAt: MERGED_AT });

/**
 * A repository whose branch `feat` holds two commits, `one` and `two`, after
 * `start`, and whose `main` moved on by a commit of its own and then took
 * `feat` by the merge given, as pull request #7, `pull`.
 */
function merged(by: Merge) {
  const { repo, remove } = temporaryRepository();
  cleanups.push(remove);
  const start = head(repo);
  git(repo, "switch", "--quiet", "-c", "feat");
  const one = commitFile(repo, "one.txt");
  const two = commitFile(repo, "two.txt");
  git(repo, "switch", "--quiet", "main");
  commitFile(repo, "other.txt");
  if (by === "squash") {
    git(repo, "merge", "--quiet", "--squash", "feat");
    git(repo, "commit", "--quiet", "-m", "feat: one and two (#7)");
  } else if (by === "merge commit") git(repo, "merge", "--quiet", "--no-ff", "-m", "Merge pull request #7", "feat");
  else git(repo, "cherry-pick", one, two);
  const merge = head(repo);
  /** Checks a new branch out at the commit given, and gives a commit made on it. */
  const cut = (at: string): string => {
    git(repo, "switch", "--quiet", "--detach", at);
    return commitFile(repo, "next.txt");
  };
  /** The number of the pull request told as the own merged work of a branch at `at`, of a work item that starts from `from` and was made at `made`, by default a day before the merge, whose pull request would merge into `base`. `directory` is the work item's, for a pull request of a pruned upstream's name. */
  const own = async (at: string, from: string | null = start, pulls = [listed(7, [one, two], merge)], made = MERGED_AT - 86_400_000, { base = "main" as string | null, directory = null as string | null, folder = repo } = {}): Promise<number | null> => (await ownMerged(pulls, { worktree: folder, head: at, start: from, made, base }, directory))?.number ?? null;
  return { repo, start, one, two, merge, cut, own };
}

describe("the branch's own merged pull request", () => {
  it.each(MERGES)("is the one whose commits the branch goes on from without its merge, after a %s (S1)", async (by) => {
    const on = merged(by);
    expect(await on.own(on.two)).toBe(7);
    expect(await on.own(on.cut(on.two))).toBe(7);
  });

  it.each(MERGES)("is none where the branch holds the merge commit, after a %s: cut from the base after it, with the base taken in after it, and joined to the first part's head and its merge (S3)", async (by) => {
    const on = merged(by);
    expect(await on.own(on.cut(on.merge), on.merge), "cut from the base").toBeNull();
    // The work item starts before the merge here, so only the merge commit tells the branch from one that ran on.
    on.cut(on.two);
    git(on.repo, "merge", "--quiet", "--no-ff", "-m", "take the base in", "main");
    expect(await on.own(head(on.repo)), "the base taken in").toBeNull();
    on.cut(on.start);
    git(on.repo, "merge", "--quiet", "--no-ff", "-m", "join the first part's head", on.two);
    git(on.repo, "merge", "--quiet", "--no-ff", "-m", "join the first part's merge", on.merge);
    expect(await on.own(head(on.repo)), "joined").toBeNull();
  });

  it.each(MERGES)("is none where the branch holds neither its commits nor its merge, and where the commit the work starts from holds each of its commits the branch holds, after a %s (S3)", async (by) => {
    const on = merged(by);
    expect(await on.own(on.cut(on.start)), "an earlier branch of the name").toBeNull();
    expect(await on.own(on.cut(on.two), on.two), "cut from the first part's head").toBeNull();
    // One commit of it past the start is enough.
    expect(await on.own(on.cut(on.two), on.one), "cut from inside the first part").toBe(7);
  });

  it.each(MERGES)("is none for a work item made on the branch after it merged, from the start `createWorktree` records there, whose next part holds its commits; and is the one for a work item made there before it, up to the second it merged in, after a %s (S3, round 1 finding 1)", async (by) => {
    const on = merged(by);
    const root = mkdtempSync(join(tmpdir(), "owlery-made-after-"));
    cleanups.push(() => rmSync(root, { recursive: true, force: true }));
    const { worktree, baseCommit } = await createWorktree({ folder: on.repo, title: "Next part", root, branch: "feat", base: "main" });
    // A merge commit leaves the base holding the first part, so the start is that part's head and the commits alone tell it.
    expect(baseCommit).toBe(by === "merge commit" ? on.two : on.start);
    const next = commitFile(worktree, "next.txt");
    expect(await on.own(next, baseCommit, undefined, MERGED_AT + 1)).toBeNull();
    for (const made of [MERGED_AT - 1, MERGED_AT]) expect(await on.own(next, baseCommit, undefined, made), String(made)).toBe(by === "merge commit" ? null : 7);
  });

  it("is no fork's, though it holds the branch's commits, and is the repository's own beside it (S4)", async () => {
    const on = merged("squash");
    const fork = listed(6, [on.one, on.two], on.merge, true);
    expect(await on.own(on.two, on.start, [fork])).toBeNull();
    expect(await on.own(on.two, on.start, [fork, listed(7, [on.one, on.two], on.merge)])).toBe(7);
  });

  it("is none that merged into another branch than the base, and is the one that merged into it beside that one; and is whichever merged first in the list where no base can be told (#1953, S4)", async () => {
    const on = merged("squash");
    const elsewhere = { ...listed(6, [on.one, on.two], on.merge), base: "develop" };
    const into = listed(7, [on.one, on.two], on.merge);
    expect(await on.own(on.two, on.start, [elsewhere])).toBeNull();
    expect(await on.own(on.two, on.start, [elsewhere, into])).toBe(7);
    expect(await on.own(on.two, on.start, [elsewhere, into], undefined, { base: null })).toBe(6);
  });

  it("is, for a pull request of a pruned upstream's name, the one a commit of which, held by the branch past the work's start, holds the work item's own `routing.md`; and none of a shared branch the branch was cut from and pulled in, though its later commits stand on the branch past the start (#1953, S6, S7)", async () => {
    const directory = "agentory/threads/1-work";
    const on = merged("squash");
    // The work item's branch was cut from the shared branch at `one` and took `two` in, and then holds its own records and a commit after them.
    git(on.repo, "switch", "--quiet", "--detach", on.two);
    mkdirSync(join(on.repo, directory), { recursive: true });
    writeFileSync(join(on.repo, directory, "routing.md"), "# Routing\n");
    git(on.repo, "add", directory);
    git(on.repo, "commit", "--quiet", "-m", "docs: route the work");
    const routed = head(on.repo);
    const at = commitFile(on.repo, "work.txt");
    const shared = listed(6, [on.one, on.two], on.merge);
    const own = listed(7, [on.two, routed, at], B);
    expect(await on.own(at, on.one, [shared]), "with no record asked for").toBe(6);
    expect(await on.own(at, on.one, [shared], undefined, { directory })).toBeNull();
    expect(await on.own(at, on.one, [shared, own], undefined, { directory })).toBe(7);
    // From another folder of the clone, and with the record in a commit that is not the newest.
    git(on.repo, "rm", "--quiet", "-r", directory);
    git(on.repo, "commit", "--quiet", "-m", "chore: remove the record");
    const removed = head(on.repo);
    mkdirSync(join(on.repo, "folder"));
    expect(await on.own(removed, on.one, [listed(7, [routed, removed], B)], undefined, { directory, folder: join(on.repo, "folder") })).toBe(7);
    // The record of another work item, one the start holds already, and one of a commit the branch does not hold count for nothing.
    expect(await on.own(at, on.one, [own], undefined, { directory: "agentory/threads/2-other" })).toBeNull();
    expect(await on.own(removed, routed, [listed(7, [routed, removed], B)], undefined, { directory })).toBeNull();
    expect(await on.own(on.two, on.one, [own], undefined, { directory })).toBeNull();
  });

  it("is told by the commits the clone holds, where it lacks a commit or the merge commit, and is none where it lacks them all (S7)", async () => {
    const on = merged("squash");
    expect(await on.own(on.two, on.start, [listed(7, [on.one, A], B)])).toBe(7);
    expect(await on.own(on.two, on.start, [listed(7, [on.one], null)])).toBe(7);
    expect(await on.own(on.two, on.start, [listed(7, [A], B)])).toBeNull();
    expect(await on.own(on.two, on.start, [])).toBeNull();
  });

  it("is told with no commit the work starts from recorded, and with one the clone lost, by the commits the branch holds and the merge commit it does not", async () => {
    const on = merged("squash");
    for (const from of [null, A]) {
      expect(await on.own(on.two, from), String(from)).toBe(7);
      expect(await on.own(on.cut(on.start), from), String(from)).toBeNull();
      expect(await on.own(on.cut(on.merge), from), String(from)).toBeNull();
    }
  });

  it("is not told where git fails, which throws git's words", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-no-repository-"));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    await expect(ownMerged([listed(7, [A], B)], { worktree: folder, head: A, start: null, made: 0, base: null }, null)).rejects.toThrow("not a git repository");
  });
});

/** A merged pull request as `gh pr list` prints it, with what `given` names in place of its fields. */
const printed = (given: object = {}): object => ({ number: 7, url: "https://github.com/owner/project/pull/7", isCrossRepository: false, baseRefName: "main", headRefOid: B, commits: [{ oid: A, messageHeadline: "one" }], mergeCommit: { oid: A }, mergedAt: "2026-12-24T03:00:00Z", ...given });

describe("the list of a branch's merged pull requests", () => {
  it("reads each pull request with its listed commits and its head, since gh lists the first 100 commits alone, and a merge commit GitHub names none of as null", () => {
    expect(listedMerged(JSON.stringify([printed(), printed({ number: 8, isCrossRepository: true, mergeCommit: null })]))).toEqual([listed(7, [A, B], A), { ...listed(8, [A, B], null, true), url: "https://github.com/owner/project/pull/7" }]);
    expect(listedMerged("[]")).toEqual([]);
  });

  it("is not read where it is no list, or where a pull request of it lacks a field or holds one of another shape", () => {
    for (const text of ["not json", "{}"]) expect(() => listedMerged(text), text).toThrow("gh pr list printed no list Owlery reads");
    for (const given of [{ number: "7" }, { url: undefined }, { isCrossRepository: undefined }, { baseRefName: undefined }, { headRefOid: "" }, { commits: undefined }, { commits: [{}] }, { commits: [{ oid: "--all" }] }, { mergeCommit: undefined }, { mergeCommit: {} }, { mergedAt: undefined }, { mergedAt: null }, { mergedAt: "soon" }]) expect(() => listedMerged(JSON.stringify([printed(given)])), JSON.stringify(given)).toThrow("gh pr list printed a merged pull request Owlery does not read");
    expect(() => listedMerged("[null]")).toThrow("gh pr list printed a merged pull request Owlery does not read");
  });

  it("is asked for each name in turn with one call, and for no name after the one whose list holds the branch's own (S6, S9)", async () => {
    const on = merged("squash");
    const gh = ghStandIn(cleanups, on.repo);
    const cli: GitHubCli = { gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: on.repo, limitMs: 20_000 };
    const ask = { cli, worktree: on.repo, names: ["feat", "person-named"], pruned: null, head: on.two, start: on.start, made: 0, base: "main" };
    const call = (name: string): string[] => ["pr", "list", "--head", name, "--state", "merged", "--json", MERGED_FIELDS];
    expect(await mergedOfBranch(ask)).toBeNull();
    expect(gh.calls()).toEqual([call("feat"), call("person-named")]);
    gh.answer("merged", { out: JSON.stringify([printed({ commits: [{ oid: on.one }], headRefOid: on.two, mergeCommit: { oid: on.merge } })]) });
    expect((await mergedOfBranch(ask))?.number).toBe(7);
    expect(gh.calls().slice(2)).toEqual([call("feat")]);
    // The name a pruned upstream gives is asked for last, and its list holds no record of the work item here.
    const pruned = { name: "pruned-name", directory: "agentory/threads/1-work" };
    expect(await mergedOfBranch({ ...ask, names: [], pruned })).toBeNull();
    expect(gh.calls().slice(3)).toEqual([call("pruned-name")]);
    expect((await mergedOfBranch({ ...ask, names: ["feat"], pruned }))?.number).toBe(7);
    expect(gh.calls().slice(4)).toEqual([call("feat")]);
    gh.answer("merged", {});
    expect(await mergedOfBranch({ ...ask, names: ["feat"], pruned })).toBeNull();
    expect(gh.calls().slice(5)).toEqual([call("feat"), call("pruned-name")]);
    gh.answer("merged", { err: "HTTP 502\n", exit: 1 });
    await expect(mergedOfBranch(ask)).rejects.toThrow("gh pr list exited with code 1: HTTP 502");
  });
});

describe("the look's question among a repository's newest merged pull requests (#1943)", () => {
  const url = (number: number): string => `https://github.com/owner/project/pull/${String(number)}`;
  const LIST = ["pr", "list", ...NEWEST_MERGED_ARGS];
  const read = (number: number): string[] => ["pr", "view", url(number), "--json", MERGED_FIELDS];

  it("lists the newest hundred, one page of GitHub's, with no commit, and reads no list where one lacks a field or holds one of another shape", () => {
    expect(NEWEST_MERGED_ARGS).toEqual(["--state", "merged", "--limit", "100", "--json", "url,headRefName,isCrossRepository,baseRefName,mergedAt"]);
    const entry = (given: object = {}): object => ({ url: url(7), headRefName: "feat", isCrossRepository: false, baseRefName: "main", mergedAt: "2026-12-24T03:00:00Z", ...given });
    expect(newestMerged(JSON.stringify([entry(), entry({ isCrossRepository: true })]))).toEqual([false, true].map((fromFork) => ({ url: url(7), headBranch: "feat", fromFork, base: "main", mergedAt: MERGED_AT })));
    expect(() => newestMerged("{}")).toThrow("gh pr list printed no list Owlery reads");
    for (const given of [{ url: undefined }, { headRefName: undefined }, { isCrossRepository: undefined }, { baseRefName: undefined }, { mergedAt: null }, { mergedAt: "soon" }]) expect(() => newestMerged(JSON.stringify([entry(given)])), JSON.stringify(given)).toThrow("gh pr list printed a merged pull request Owlery does not read");
  });

  /** The look's question on `merged("squash")`, whose list holds the pull requests given, each with its head branch, and what `gh pr view` prints of any of them. */
  async function asking(pulls: (on: ReturnType<typeof merged>) => { list: object[]; view: object | null }) {
    const on = merged("squash");
    const gh = ghStandIn(cleanups, on.repo);
    const { list, view } = pulls(on);
    gh.answer("merged", { out: JSON.stringify(list.map((given) => printed({ headRefName: "feat", ...given }))) });
    gh.answer("view", view === null ? { err: "HTTP 502\n", exit: 1 } : { out: JSON.stringify(printed(view)) });
    const cli: GitHubCli = { gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: on.repo, limitMs: 20_000 };
    const own = await mergedInRepository(cli);
    const ask = (given: Partial<LookedBranch> = {}): Promise<string | null> => own({ branch: "feat", names: ["feat"], pruned: null, start: on.start, made: 0, baseBranch: "main", directory: null, ...given });
    return { on, gh, ask };
  }
  const whole = (on: ReturnType<typeof merged>): object => ({ commits: [{ oid: on.one }], headRefOid: on.two, mergeCommit: { oid: on.merge } });

  it("reads with its commits only a listed one that is the repository's own, bears a name of the branch, did not merge before the work item was made and merged into its base, and gives the address of the first that is the branch's own merged work (S1, S5, S8)", async () => {
    const { gh, ask } = await asking((on) => ({ list: [{ url: url(1), isCrossRepository: true }, { url: url(2), headRefName: "other" }, { url: url(3), mergedAt: "2026-12-24T02:59:59Z" }, { url: url(4), baseRefName: "develop" }, { url: url(5) }, { url: url(6) }], view: whole(on) }));
    expect(gh.calls()).toEqual([LIST]);
    expect(await ask({ made: MERGED_AT })).toBe(url(5));
    expect(gh.calls().slice(1)).toEqual([read(5)]);
    // The second work item of the look that asks for the name reads nothing again.
    expect(await ask({ made: MERGED_AT })).toBe(url(5));
    expect(await ask({ names: ["gone"] })).toBeNull();
    expect(gh.calls()).toHaveLength(2);
  });

  it("reads each that bears the marks, and gives none, where the branch's head holds none of its commits or holds its merge (S2, S8)", async () => {
    const { on, gh, ask } = await asking((on) => ({ list: [{ url: url(5) }, { url: url(6) }], view: whole(on) }));
    // The next part goes on from the first part's commits and took its merge in.
    on.cut(on.two);
    git(on.repo, "merge", "--quiet", "--no-ff", "-m", "take the base in", "main");
    git(on.repo, "branch", "--quiet", "part-two");
    expect(await ask({ branch: "part-two" })).toBeNull();
    expect(gh.calls().slice(1)).toEqual([read(5), read(6)]);
    git(on.repo, "branch", "--quiet", "earlier", on.cut(on.start));
    expect(await ask({ branch: "earlier" })).toBeNull();
  });

  it("takes the base by GitHub's name for a stored `<remote>/<branch>`, by the stored name where the clone's remotes tell none to push to, and any base for a work item with none (S5)", async () => {
    const { on, ask } = await asking((on) => ({ list: [{ url: url(4), baseRefName: "develop" }, { url: url(5) }], view: whole(on) }));
    // The clone holds no remote yet, so none tells the base.
    expect([await ask(), await ask({ baseBranch: null })]).toEqual([url(5), url(4)]);
    bareRemote(on.repo, on.repo);
    git(on.repo, "push", "--quiet", "origin", "main");
    expect(await ask({ baseBranch: "origin/main" })).toBe(url(5));
  });

  it("asks a pull request of a pruned upstream's name for the work item's record (S6, S7)", async () => {
    const { gh, ask } = await asking((on) => ({ list: [{ url: url(5) }], view: whole(on) }));
    expect(await ask({ names: [], pruned: { name: "feat", directory: "agentory/threads/1-work" } })).toBeNull();
    expect(gh.calls()).toHaveLength(2);
  });

  it("tells, for a branch the clone holds no more, by the head of the remote-tracking branch of its name on the remote pushed to, the pull request whose commits hold the work item's `routing.md`, and none of another person's branch of that name, whose commits do not; and asks no record while the branch stands (round 1 finding 1)", async () => {
    const directory = "agentory/threads/1-work";
    const { on, gh, ask } = await asking((on) => {
      git(on.repo, "switch", "--quiet", "-C", "feat", on.two);
      mkdirSync(join(on.repo, directory), { recursive: true });
      writeFileSync(join(on.repo, directory, "routing.md"), "# Routing\n");
      git(on.repo, "add", directory);
      git(on.repo, "commit", "--quiet", "-m", "docs: route the work");
      return { list: [{ url: url(5) }], view: { ...whole(on), headRefOid: head(on.repo) } };
    });
    bareRemote(on.repo, on.repo);
    git(on.repo, "push", "--quiet", "origin", "main", "feat");
    expect(await ask({ directory: "agentory/threads/2-other" })).toBe(url(5));
    git(on.repo, "switch", "--quiet", "--detach");
    git(on.repo, "branch", "--quiet", "-D", "feat");
    expect([await ask({ directory }), await ask({ directory: "agentory/threads/2-other" })]).toEqual([url(5), null]);
    // The one remote is the one pushed to whatever its name.
    git(on.repo, "remote", "rename", "origin", "theirs");
    expect(await ask({ directory })).toBe(url(5));
    expect(gh.calls()).toEqual([LIST, read(5)]);
  });

  it("tells nothing, with no read, for a branch the clone holds no more, where the directory of its records is not known, whether or not its remote-tracking branch stands (round 1 finding 1)", async () => {
    const { on, gh, ask } = await asking((on) => ({ list: [{ url: url(5) }], view: whole(on) }));
    bareRemote(on.repo, on.repo);
    git(on.repo, "push", "--quiet", "origin", "main", "feat");
    git(on.repo, "switch", "--quiet", "--detach");
    git(on.repo, "branch", "--quiet", "-D", "feat");
    expect(await ask()).toBeNull();
    git(on.repo, "update-ref", "-d", "refs/remotes/origin/feat");
    expect(await ask()).toBeNull();
    expect(gh.calls()).toEqual([LIST]);
  });

  /**
   * The look's question on a repository whose `feat` held a work item's own
   * `routing.md` in its first commit past `start` and a commit after it, whose
   * `main` took it by the merge given as pull request #5, and that holds
   * neither the branch nor its remote-tracking branch any more. `view` gives
   * what `gh pr view` prints, by default of that pull request, and `ask` asks
   * for the branch as the look does while something waits for the work item.
   */
  async function gone(by: Merge) {
    const directory = "agentory/threads/1-work";
    const { repo, remove } = temporaryRepository();
    cleanups.push(remove);
    const start = head(repo);
    git(repo, "switch", "--quiet", "-c", "feat");
    mkdirSync(join(repo, directory), { recursive: true });
    writeFileSync(join(repo, directory, "routing.md"), "# Routing\n");
    git(repo, "add", directory);
    git(repo, "commit", "--quiet", "-m", "docs: route the work");
    const routed = head(repo);
    const at = commitFile(repo, "work.txt");
    git(repo, "switch", "--quiet", "main");
    commitFile(repo, "other.txt");
    if (by === "squash") {
      git(repo, "merge", "--quiet", "--squash", "feat");
      git(repo, "commit", "--quiet", "-m", "feat: the work (#5)");
    } else if (by === "merge commit") git(repo, "merge", "--quiet", "--no-ff", "-m", "Merge pull request #5", "feat");
    else git(repo, "cherry-pick", routed, at);
    const merge = head(repo);
    git(repo, "branch", "--quiet", "-D", "feat");
    const gh = ghStandIn(cleanups, repo);
    gh.answer("merged", { out: JSON.stringify([printed({ url: url(5), headRefName: "feat" })]) });
    const view = (commits: readonly string[], mergeCommit: string): void => gh.answer("view", { out: JSON.stringify(printed({ commits: commits.map((oid) => ({ oid })), headRefOid: commits.at(-1), mergeCommit: { oid: mergeCommit } })) });
    view([routed, at], merge);
    const ask = async (records = directory, cwd = repo): Promise<string | null> => {
      const own = await mergedInRepository({ gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd, limitMs: 20_000 });
      return own({ branch: "feat", names: [], pruned: { name: "feat", directory: records }, start, made: 0, baseBranch: "main", directory: records });
    };
    return { repo, directory, start, routed, at, merge, gh, view, ask };
  }

  it.each(MERGES)("tells, for a branch of which the clone holds neither the local nor the remote-tracking one, the pull request whose merge commit or one of whose commits changes the work item's own directory, after a %s, by either alone where the clone holds no object of the other (#2013, S1)", async (by) => {
    const on = await gone(by);
    expect(await on.ask()).toBe(url(5));
    expect(await on.ask("agentory/threads/2-other"), "another work item's directory").toBeNull();
    on.view([on.routed, on.at], B);
    expect(await on.ask(), "the commits alone").toBe(url(5));
    // The merge commit of a rebase is the last commit alone, which changes no record here.
    // How the person has `-m` show a merge changes no reading.
    git(on.repo, "config", "log.diffMerges", "off");
    on.view([A], on.merge);
    expect(await on.ask(), "the merge commit alone").toBe(by === "rebase" ? null : url(5));
    on.view([A], B);
    expect(await on.ask(), "no object of either").toBeNull();
  });

  it("tells nothing of a later branch of the same name, whose commits hold the work item's directory and change nothing in it, cut from the base after the merge or before it with the base taken in, nor of the oldest commit of a shallow clone (#2013, S3)", async () => {
    const on = await gone("squash");
    for (const cut of [on.merge, on.start]) {
      git(on.repo, "switch", "--quiet", "--detach", cut);
      const first = commitFile(on.repo, "later.txt");
      if (cut === on.start) git(on.repo, "merge", "--quiet", "--no-ff", "-m", "take the base in", "main");
      const taken = head(on.repo);
      const last = commitFile(on.repo, "last.txt");
      git(on.repo, "switch", "--quiet", "--detach", "main");
      git(on.repo, "merge", "--quiet", "--squash", last);
      git(on.repo, "commit", "--quiet", "-m", "feat: the later work (#5)");
      on.view([first, taken, last], head(on.repo));
      expect(await on.ask(), cut).toBeNull();
    }
    // Git gives the oldest commit of a shallow clone as one that adds its whole tree, the work item's directory among it.
    git(on.repo, "branch", "--quiet", "later");
    const shallow = join(on.repo, "shallow");
    git(on.repo, "clone", "--quiet", "--depth", "1", "--branch", "later", `file://${on.repo}`, shallow);
    git(shallow, "switch", "--quiet", "-c", "main");
    expect(await on.ask(on.directory, shallow)).toBeNull();
  });

  it("throws where the read of one fails or prints none (S10)", async () => {
    await expect((await asking(() => ({ list: [{ url: url(5) }], view: null }))).ask()).rejects.toThrow("gh pr view exited with code 1: HTTP 502");
    await expect((await asking(() => ({ list: [{ url: url(5) }], view: { commits: undefined } }))).ask()).rejects.toThrow("gh pr view printed no merged pull request Owlery reads");
  });
});
