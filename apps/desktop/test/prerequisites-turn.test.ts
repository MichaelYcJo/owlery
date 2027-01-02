// layer: process
// When the hold of a build on the work it is built after asks for its turn
// (`src/daemon/daemon-prerequisites.ts`, #1884), where the store was written
// while no turn could read a chain: during the run that read the hold, and
// while the work item that waits was archived. Each case builds the hold over
// a store of its own and one repository with git real, or two where the case
// reads the turns of both (#1981), and holds the window
// open: the first by the promise of the run, the second by a git command that
// waits. One case counts what its turns ask git of an archived work item's
// branch, and one reads the issue of a work item whose records give none
// (#2017). GitHub reads each issue as open, with nothing that closes it. The same hold in a daemon stands in `daemon-prerequisites.test.ts`.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChangeQueue } from "../src/daemon/change-queue";
import { refusalStored } from "../src/daemon/chain-restart";
import { StartWaits } from "../src/daemon/chain-start-refusal";
import type { RecordRead } from "../src/daemon/daemon-record";
import { PrerequisitesSubject, type PrerequisitesUses } from "../src/daemon/daemon-prerequisites";
import { RingsSubject, type RingsUses } from "../src/daemon/daemon-rings";
import type { Held } from "../src/daemon/repositories";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import { OPEN_ISSUE, PULL_REQUEST_URL, heldGit } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { write } from "./chain-work-item";
import { issueText } from "./daemon-archive-cases";
import { commitRoot, routing } from "./pr-check-cases";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The issues of the cases' work items, by id: the first is waited for, and the plans of the others name it. */
const ISSUES = new Map([[1, 7], [2, 8], [3, 9], [4, 10], [11, 7], [12, 8]]);

const WAITS = "The build waits for the work it is built after: #7 (Issue 7) ";
const OPEN = `${WAITS}has not merged into \`main\`.`;
const ARCHIVED = `${WAITS}was archived, and its pull request #1 is still open.`;

/** A chain that rests on issue #7 alone, which the work item `first` is of, with the sentence given and the list the hold gives with it. */
const rested = (says: string, first = 1): Chain => ({ state: "rested", says, stages: [], since: 1, waits: "prerequisites", waitsFor: [{ issue: 7, says: says.slice(WAITS.indexOf("#7"), -1), ...(says === OPEN ? { workItems: [first] } : { person: true as const }) }] });

/** The hold over the first work item, whose pull request is open, and those of the ids given, which rest on it, those from 11 on in a second repository whose first work item, 11, has its pull request open too, with each start it made, which throws what the case put in `refuses`, what the lists carry of each record, the runs of the chains the case names, the daemon's order of the changes, and `set`, which writes a work item as the store does. */
function holding(...ids: number[]) {
  const base = mkdtempSync(join(tmpdir(), "owlery-prerequisites-turn-"));
  cleanups.push(() => rmSync(base, { recursive: true, force: true }));
  const repositoryOf = (id: number) => (id < 11 ? { id: 1, folder: join(base, "repo") } : { id: 2, folder: join(base, "other") });
  const repo = repositoryOf(1).folder;
  for (const { folder } of [1, ...(ids.includes(11) ? [11] : [])].map(repositoryOf)) {
    git(base, "init", "--quiet", "--initial-branch=main", folder);
    commitRoot(folder);
  }
  const items = [1, ...ids].map((id) => {
    const branch = `owlery/${String(id)}`;
    const worktree = join(base, String(id));
    const directory = `agentory/threads/${String(id)}-work`;
    git(repositoryOf(id).folder, "worktree", "add", "--quiet", "-b", branch, worktree, "main");
    write(worktree, `${directory}/routing.md`, routing(`${String(id)}-work`, branch));
    write(worktree, `${directory}/issue.md`, issueText(ISSUES.get(id) ?? 0));
    if (id % 10 !== 1) write(worktree, `${directory}/frame/plan.md`, "# Plan\n\n```iadd\nbuild-after: #7\n```\n");
    git(worktree, "add", "--", "agentory");
    git(worktree, "commit", "--quiet", "-m", "docs: the records");
    const pullRequest = id % 10 === 1 ? ({ number: 1, url: PULL_REQUEST_URL, state: "open" } as PullRequest) : null;
    return { id, branch, worktree, baseBranch: "main", baseCommit: null, archivedAt: null as number | null, chain: id % 10 === 1 ? null : rested(OPEN, id < 11 ? 1 : 11), pullRequest };
  });
  const all = items.map((item) => ({ item, repository: repositoryOf(item.id) })) as unknown as Held[];
  const item = (id: number) => items.find((each) => each.id === id) as (typeof items)[number];
  let written = (): void => {};
  const set = (id: number, fields: Partial<(typeof items)[number]>): void => {
    Object.assign(item(id), fields);
    written();
  };
  const chains = new Map<number, Promise<void>>();
  const started: number[] = [];
  const refuses = new Map<number, Error>();
  /** What the lists carry of the record of a work item, by its id. */
  const recordsRead = new Map<number, RecordRead>();
  const store = { repositories: () => [], repository: (id: number) => [1, 11].map(repositoryOf).find((repository) => repository.id === id), workItems: () => all, workItem: (id: number) => all.find((held) => held.item.id === id), onWrite: (listener: () => void) => (written = listener) } as unknown as PrerequisitesUses["store"];
  const changes = new ChangeQueue({ store: () => store, repositoryOf: () => Promise.reject(new Error("the hold names no folder")), isClosed: () => false });
  const gh = standIn(join(base, "gh"), `[ -e '${join(base, "offline")}' ] && exit 1; echo '${OPEN_ISSUE}'`);
  /** What the lists carry of the branch of a work item, by its id, which the rings are read from. */
  const branches = new Map<number, { buildAfter: number[]; roles: null }>();
  const rings = new RingsSubject({ store, branches, recordsRead, branchFollow: { isGone: () => false }, moved: (id) => subject.readAgain(id) } satisfies RingsUses);
  const subject: PrerequisitesSubject = new PrerequisitesSubject(
    {},
    {
      store,
      recordsRead,
      ringItems: (reads) => rings.items(reads),
      chains,
      isClosed: () => false,
      queueChange: changes.queue,
      chainSet: (id, chain) => set(id, { chain }),
      startResting: (id) => {
        started.push(id);
        const refused = refuses.get(id);
        return refused === undefined ? Promise.resolve() : Promise.reject(refused);
      },
      storeRefusal: (id, start, refused) => {
        const refusal = refusalStored(item(id).chain, start, refused, { runs: chains.has(id), closed: false }, Date.now);
        if (refusal !== null) set(id, { chain: refusal });
      },
      scheduleWatch: () => {},
      fetches: { fetch: () => Promise.reject(new Error("no case fetches")) },
      cli: (folder) => Promise.resolve({ gh: [gh], env: process.env as Record<string, string>, cwd: folder, limitMs: 60_000 }),
    },
  );
  cleanups.push(() => subject.close());
  /** Waits until each turn asked for has ended. */
  const settled = async (): Promise<void> => {
    await changes.ended();
    await subject.turning;
    await changes.ended();
  };
  return { base, repo, item, set, chains, started, refuses, recordsRead, branches, rings, subject, all, changes, settled };
}

describe("the turn of the hold of a build on the work it is built after", () => {
  it("is asked for once a run that read the hold has ended, so an archive made after that read and before the run stored its rest is said and waited for, also where another chain rested meanwhile (#1884, M1)", async () => {
    const { item, set, chains, subject, all, settled } = holding(2, 3);
    await settled();
    // The run of the second's chain reads the hold.
    set(2, { chain: { state: "running", says: "", stages: [], since: 2 } });
    let ends = (): void => {};
    chains.set(2, new Promise((resolve) => (ends = resolve)));
    const read = await subject.builtAfterAt(all[1] as Held, "agentory/threads/2-work", "owlery/2");
    expect(read).toEqual({ is: "waits", says: OPEN, waitsFor: [{ issue: 7, says: "#7 (Issue 7) has not merged into `main`", workItems: [1] }] });
    set(1, { archivedAt: 5 });
    set(2, { chain: rested(OPEN) });
    // The turn those writes owed, for the third's chain, passes over the second's, which still runs.
    await settled();
    expect([item(2).chain?.says, item(3).chain?.says]).toEqual([OPEN, ARCHIVED]);
    // The archive of the work item waited for makes the wait the person's (#2017, H1, S13).
    expect([item(2), item(3)].map(({ chain }) => chain?.waitsFor?.map(({ person }) => person))).toEqual([[undefined], [true]]);
    chains.delete(2);
    ends();
    await until(() => (item(2).chain?.says === ARCHIVED ? true : undefined), "the sentence of the second, after its run");
    // With the third archived, the second alone waits for the first.
    set(3, { archivedAt: 6 });
    expect([...subject.waitedFor()]).toEqual([1]);
  });

  it("says each build that waits, which keeps the daemon, and none whose chain runs, which a person stopped or which was archived, and a read of all of them is over once each build whose wait ended has started (#2049, S8, S13)", async () => {
    const { repo, item, set, chains, started, subject, settled } = holding(2, 3, 4);
    await settled();
    expect(subject.waits()).toEqual([{ is: "build", workItemId: 2 }, { is: "build", workItemId: 3 }, { is: "build", workItemId: 4 }]);
    const [merge, waited] = [git(repo, "commit-tree", "main^{tree}", "-p", "main", "-m", "feat: the first work").trim(), item(4).chain];
    set(1, { pullRequest: { ...item(1).pullRequest, state: "merged", mergeCommit: merge } as PullRequest });
    set(3, { chain: { ...rested(OPEN), state: "stopped" } });
    set(4, { archivedAt: 5 });
    await settled();
    expect(subject.waits()).toEqual([{ is: "build", workItemId: 2 }]);
    chains.set(2, Promise.resolve());
    expect(subject.waits()).toEqual([]);
    chains.delete(2);
    set(4, { archivedAt: null, chain: waited });
    await settled();
    // The base takes the merge with no write of the store, so only the read asked for finds it.
    git(repo, "update-ref", "refs/heads/main", merge);
    expect(started).toEqual([]);
    await subject.readAll();
    expect(started).toEqual([2, 4]);
  });

  it("says a build that waits as unsettled where GitHub gave no answer of the issue at the last read, or did not answer the last read of the pull request it waits for, or where the fetch of the base failed, and as settled again once each answered (#2049, S12)", async () => {
    const { base, repo, item, set, subject, settled } = holding(2);
    await settled();
    const [settledWait, unsettled] = [{ is: "build", workItemId: 2 }, { is: "build", workItemId: 2, unsettled: true }];
    writeFileSync(join(base, "offline"), "");
    await subject.readAll();
    expect(subject.waits()).toEqual([unsettled]);
    rmSync(join(base, "offline"));
    await subject.readAll();
    expect(subject.waits()).toEqual([settledWait]);
    set(1, { pullRequest: { ...item(1).pullRequest, failure: "GitHub did not answer" } as PullRequest });
    expect(subject.waits()).toEqual([unsettled]);
    set(1, { pullRequest: { ...item(1).pullRequest, failure: null } as PullRequest });
    expect(subject.waits()).toEqual([settledWait]);
    // A merge the remote's base does not hold yet has the base fetched, which fails here, and GitHub answers of the issue.
    git(repo, "update-ref", "refs/remotes/origin/main", "main");
    const merge = git(repo, "commit-tree", "main^{tree}", "-p", "main", "-m", "feat: the first work").trim();
    set(1, { baseBranch: "origin/main", pullRequest: { ...item(1).pullRequest, state: "merged", mergeCommit: merge } as PullRequest });
    set(2, { baseBranch: "origin/main" });
    await subject.readAll();
    expect([item(2).chain?.says, subject.waits()]).toEqual([expect.stringContaining("no case fetches"), [unsettled]]);
  });

  it("marks the issue it waits for as the person's where that one stands on a ring of plans through a work item the block does not name, also for a work item whose records name no issue, once the lists hold that ring (#2017, H1; #1004)", async () => {
    const { item, settled, recordsRead, branches, rings } = holding(2, 3);
    await settled();
    git(item(2).worktree, "rm", "--quiet", "agentory/threads/2-work/issue.md");
    git(item(2).worktree, "commit", "--quiet", "-m", "docs: the records");
    // The first now waits for the third's issue, whose plan waits for the first's.
    for (const [id, issue, after] of [[1, 7, 9], [3, 9, 7]] as const) {
      recordsRead.set(id, { issue: { number: issue } } as unknown as RecordRead);
      branches.set(id, { buildAfter: [after], roles: null });
    }
    expect([...rings.now().keys()]).toEqual([1, 3]);
    await settled();
    expect(item(2).chain?.waitsFor).toEqual([{ issue: 7, says: "#7 (Issue 7) has not merged into `main`", person: true }]);
  });

  it("asks git of the record folders on an archived work item's branch once while that branch stands at one commit, with no more calls than one folder takes however many stand there, whether one of them names it or two do, which finds neither, keeps the answer while no chain waits, and reads nothing of an earlier search once the branch has another commit, git fails in its search, or it is gone (#2017, rounds 1 and 2)", async () => {
    const { base, repo, item, set, subject, all, settled } = holding(2, 3);
    await settled();
    // Two archived work items whose folders are gone: the first's branch holds its records among others', and on the third's two folders name it, each with the issue the build waits for.
    for (const id of [1, 3]) for (const other of ["a", "b", "c", "d"]) write(item(id).worktree, `agentory/threads/9-${other}/routing.md`, routing(`9-${other}`, `owlery/9-${other}`));
    write(item(3).worktree, "agentory/threads/3-again/routing.md", routing("3-again", "owlery/3"));
    for (const name of ["3-again", "3-work"]) write(item(3).worktree, `agentory/threads/${name}/issue.md`, issueText(7));
    for (const id of [1, 3]) {
      git(item(id).worktree, "add", "--", "agentory");
      git(item(id).worktree, "commit", "--quiet", "-m", "docs: the records of others");
      git(repo, "worktree", "remove", "--force", item(id).worktree);
    }
    const calls = join(base, "git-calls.txt");
    const [bin, path] = [join(base, "noted-bin"), process.env.PATH ?? ""];
    mkdirSync(bin);
    const failing = join(base, "git-fails");
    standIn(join(bin, "git"), `echo "$*" >> '${calls}'\n[ -f '${failing}' ] && [ "$3" = "$(cat '${failing}')" ] && exit 1\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    /** How many calls of git the turn an act asks for makes that list the record folders of a branch or read a file of them, but for the plan of a work item found and the records of the one that waits. */
    const searches = async (act = (): void => subject.readAgain(1)): Promise<number> => {
      writeFileSync(calls, "");
      act();
      await settled();
      return readFileSync(calls, "utf8").split("\n").filter((line) => /ls-tree|cat-file|\/(?:routing|issue)\.md/u.test(line) && !line.includes("/2-work/")).length;
    };
    // A branch with one folder that names it took three calls before the answer was kept: the list, the routing and the issue. Each of the two here holds four folders more or five, and takes the list and one read of every file.
    const archives = await searches(() => {
      set(3, { archivedAt: 5 });
      set(1, { archivedAt: 5 });
    });
    expect([archives, item(2).chain?.says]).toEqual([4, ARCHIVED]);
    expect([await searches(), await searches(), item(2).chain?.says, [...subject.waitedFor()]]).toEqual([0, 0, ARCHIVED, [1]]);
    // The last chain that waits goes on, and a later one finds the answer kept.
    const waits = item(2).chain;
    set(2, { chain: null });
    expect(await searches(() => set(2, { chain: waits }))).toBe(0);
    // Git fails in the search of the branch's next commit, so neither the issue read at the last one stands for it nor the failure is kept.
    const none = "The build waits for the work it is built after: Owlery holds no work item for #7 on `main`.";
    git(repo, "branch", "--force", "owlery/1", git(repo, "commit-tree", "owlery/1^{tree}", "-p", "owlery/1", "-m", "docs: one more").trim());
    for (const command of ["ls-tree", "cat-file"]) {
      writeFileSync(failing, command);
      expect([(await searches()) > 0, item(2).chain?.says], command).toEqual([true, none]);
    }
    rmSync(failing);
    expect([(await searches()) > 0, item(2).chain?.says]).toEqual([true, ARCHIVED]);
    // The branch is deleted, and comes back at the same commit.
    const tip = git(repo, "rev-parse", "owlery/1").trim();
    git(repo, "branch", "--quiet", "-D", "owlery/1");
    await searches();
    expect(item(2).chain?.says).toBe(none);
    git(repo, "branch", "--quiet", "owlery/1", tip);
    await searches();
    expect(item(2).chain?.says).toBe(ARCHIVED);
    // The branch is given to other work, whose records name another issue.
    const index = { ...process.env, GIT_INDEX_FILE: join(base, "index") };
    execFileSync("git", ["read-tree", "owlery/1"], { cwd: repo, env: index });
    const blob = execFileSync("git", ["hash-object", "-w", "--stdin"], { cwd: repo, input: issueText(12), encoding: "utf8" }).trim();
    execFileSync("git", ["update-index", "--cacheinfo", `100644,${blob},agentory/threads/1-work/issue.md`], { cwd: repo, env: index });
    const tree = execFileSync("git", ["write-tree"], { cwd: repo, env: index, encoding: "utf8" }).trim();
    git(repo, "branch", "--force", "owlery/1", git(repo, "commit-tree", tree, "-p", "owlery/1", "-m", "docs: other work").trim());
    expect([(await searches()) > 0, item(2).chain?.says]).toEqual([true, none]);
    expect(await searches()).toBe(0);
    // What it keeps is one answer for each work item, let go of with the work item, though no chain waits.
    const kept = subject["searched"];
    const before = [...kept.keys()].sort();
    set(2, { chain: null });
    all.splice(all.findIndex((held) => held.item.id === 3), 1);
    set(1, {});
    expect([before, [...kept.keys()]]).toEqual([[1, 3], [1]]);
  });

  it("takes the issue the lists carry for a work item whose own records give none: one with no branch, one whose `issue.md` cannot be read in its folder, and one whose branch holds no `issue.md` once its folder is gone; and keeps no search of a branch whose file git lacks (#2017, round 2)", async () => {
    const { base, repo, item, set, recordsRead, subject, settled } = holding(2);
    await settled();
    const none = "The build waits for the work it is built after: Owlery holds no work item for #7 on `main`.";
    /** What the wait says without the lists' issue, and with it. */
    const says = async (): Promise<(string | undefined)[]> => {
      const read: (string | undefined)[] = [];
      for (const lists of [null, { number: 7, title: "Issue 7" }]) {
        recordsRead.set(1, { issue: lists } as unknown as RecordRead);
        subject.readAgain(1);
        await settled();
        read.push(item(2).chain?.says);
      }
      return read;
    };
    const { worktree, branch } = item(1);
    const issue = join(worktree, "agentory/threads/1-work/issue.md");
    set(1, { branch: null as unknown as string });
    expect(await says()).toEqual([none, OPEN]);
    set(1, { branch });
    rmSync(issue);
    symlinkSync("routing.md", issue);
    expect(await says()).toEqual([none, OPEN]);
    rmSync(issue);
    // Only the `routing.md` of a folder itself names a branch, and no other file with its rows.
    for (const path of ["note.md", "9-empty/issue.md", "9-empty/notes/routing.md"]) write(worktree, `agentory/threads/${path}`, routing("9-empty", branch));
    git(worktree, "add", "--all", "--", "agentory");
    git(worktree, "commit", "--quiet", "-m", "docs: no issue");
    git(repo, "worktree", "remove", "--force", worktree);
    expect(await says()).toEqual([none, OPEN]);
    // Git lacks the bytes of the `issue.md` of the branch's next commit until they are brought back.
    const index = { ...process.env, GIT_INDEX_FILE: join(base, "index") };
    execFileSync("git", ["read-tree", branch], { cwd: repo, env: index });
    const hashed = (options: string[]): string => execFileSync("git", ["hash-object", ...options, "--stdin"], { cwd: repo, input: `${issueText(7)}\nA line no commit held before.\n`, encoding: "utf8" }).trim();
    const blob = hashed([]);
    execFileSync("git", ["update-index", "--add", "--cacheinfo", `100644,${blob},agentory/threads/1-work/issue.md`], { cwd: repo, env: index });
    const tree = execFileSync("git", ["write-tree", "--missing-ok"], { cwd: repo, env: index, encoding: "utf8" }).trim();
    git(repo, "branch", "--force", branch, git(repo, "commit-tree", tree, "-p", branch, "-m", "docs: the issue").trim());
    expect(await says()).toEqual([none, OPEN]);
    hashed(["-w"]);
    expect(await says()).toEqual([OPEN, OPEN]);
  });

  it("is asked for at the restore of the one work item that waits, archived while a turn read that its hold passes, though the store then holds what it held before the archive (#1884, M1)", async () => {
    const { base, repo, set, started, settled } = holding(2);
    await settled();
    const held = heldGit(cleanups, base, "[ \"$1 $4\" = 'rev-parse refs/heads/main^{commit}' ]");
    // The first's merge asks for the turn, whose read of git the case holds.
    set(1, { pullRequest: { number: 1, url: PULL_REQUEST_URL, state: "merged", mergeCommit: git(repo, "rev-parse", "main").trim() } as PullRequest });
    await until(() => (held.waiting() ? true : undefined), "the turn's read of the base's commit, after its read of the first");
    set(2, { archivedAt: 5 });
    held.release();
    await settled();
    expect(started).toEqual([]);
    set(2, { archivedAt: null });
    await until(() => (started.length > 0 ? true : undefined), "the start of the second's chain");
    expect(started).toEqual([2]);
  });

  it("is each repository's own: a read of git that lasts in one repository holds no chain of another, and the promise the daemon's close waits for settles once the turns of both have ended (#1981, C2, H2)", async () => {
    const { base, repo, set, started, subject, settled } = holding(2, 11, 12);
    await settled();
    const held = heldGit(cleanups, base, `[ "$1 $4 $PWD" = 'rev-parse refs/heads/main^{commit} ${realpathSync(repo)}' ]`);
    const merge = (id: number, folder: string): void => set(id, { pullRequest: { number: 1, url: PULL_REQUEST_URL, state: "merged", mergeCommit: git(folder, "rev-parse", "main").trim() } as PullRequest });
    merge(1, repo);
    await until(() => (held.waiting() ? true : undefined), "the held read of git in the first repository");
    merge(11, join(base, "other"));
    await until(() => (started.length > 0 ? true : undefined), "the start of the second repository's chain");
    expect(started).toEqual([12]);
    let ended = false;
    const turned = subject.turning.then(() => (ended = true));
    await new Promise((resolve) => setImmediate(resolve));
    expect(ended).toBe(false);
    held.release();
    await turned;
    expect(started).toEqual([12, 2]);
  });

  it("writes and starts in the order of its repository's changes, behind one asked for while the turn read git (#1981, S2)", async () => {
    const { base, repo, set, started, changes, settled } = holding(2);
    await settled();
    const held = heldGit(cleanups, base, "[ \"$1 $4\" = 'rev-parse refs/heads/main^{commit}' ]");
    set(1, { pullRequest: { number: 1, url: PULL_REQUEST_URL, state: "merged", mergeCommit: git(repo, "rev-parse", "main").trim() } as PullRequest });
    await until(() => (held.waiting() ? true : undefined), "the turn's read of git");
    let end = (): void => {};
    await new Promise<void>((begun) => void changes.queue({ repository: 1 }, () => new Promise<void>((resolve) => (begun(), (end = resolve)))));
    // The change under way has its place, so the next place taken is the turn's.
    const placed = vi.spyOn(changes as unknown as { inOrder: (order: string | null) => Promise<void> }, "inOrder");
    held.release();
    await until(() => (placed.mock.calls.length === 1 ? true : undefined), "the place of the step that starts the chain");
    expect([placed.mock.calls[0]?.[0], started]).toEqual([basename(repo).toUpperCase(), []]);
    end();
    await settled();
    expect(started).toEqual([2]);
  });

  it("starts a repository's chain while a change of another does not end, whose own chain starts once that change ended (#1981, C2)", async () => {
    const { base, repo, set, started, changes, settled } = holding(2, 11, 12);
    await settled();
    let end = (): void => {};
    void changes.queue({ repository: 1 }, () => new Promise<void>((resolve) => (end = resolve)));
    const merge = (id: number, folder: string): void => set(id, { pullRequest: { number: 1, url: PULL_REQUEST_URL, state: "merged", mergeCommit: git(folder, "rev-parse", "main").trim() } as PullRequest });
    merge(1, repo);
    merge(11, join(base, "other"));
    await until(() => (started.length > 0 ? true : undefined), "the start of the second repository's chain");
    expect(started).toEqual([12]);
    end();
    await settled();
    expect(started).toEqual([12, 2]);
  });

  it("rests a chain on its request where that is what refuses its start once the work merged, and not `stopped` (#1987, S3)", async () => {
    const { repo, item, set, started, refuses, settled } = holding(2);
    await settled();
    const says = "The work item waits for its request's answers: Second.";
    refuses.set(2, new StartWaits({ waits: "request", says }));
    set(1, { pullRequest: { number: 1, url: PULL_REQUEST_URL, state: "merged", mergeCommit: git(repo, "rev-parse", "main").trim() } as PullRequest });
    await until(() => (item(2).chain?.waits === "request" ? true : undefined), "the second's chain at rest on its request");
    await settled();
    expect([item(2).chain, started]).toEqual([{ state: "rested", says, stages: [], since: expect.any(Number) as number, waits: "request" }, [2]]);
  });
});
