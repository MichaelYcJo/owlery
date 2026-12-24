// layer: logic
// The look for a work item's open pull request among its repository's open
// pull requests (`src/daemon/pull-request-find.ts`): which work items are
// looked for, whether a branch was pushed and under which name, what a list
// of `gh` reads as, which listed pull request belongs to a work item, and how
// often a repository is looked in. Each case gives the look what git and `gh`
// would answer, notes each read it asks for, and starts no command. The look
// run through a daemon, with git, a bare remote and a stand-in for `gh`,
// stands in `daemon-pull-request.test.ts`.
import { describe, expect, it, vi } from "vitest";
import type { RecordPlace } from "../src/daemon/record-source";
import type { Held } from "../src/daemon/repositories";
import { type BranchRefs, type FindUses, LIST_ARGS, type LookedItem, LISTED_AT_MOST, PullRequestFind, archivedLookedFor, belonging, listedOpen, lookedFor, pushedAs, pushedTo } from "../src/daemon/pull-request-find";

const BRANCH = "owlery/login";
const LOOKED = { id: 7, archivedAt: null, branch: BRANCH, pullRequest: null };

describe("which work items are looked for", () => {
  it("looks for a work item that has a branch and stores no pull request or a closed one, and asks last whether its chain runs", () => {
    const asked: number[] = [];
    const chainRuns = (id: number): boolean => (asked.push(id), false);
    expect([lookedFor(LOOKED, chainRuns), lookedFor({ ...LOOKED, pullRequest: { state: "closed" } }, chainRuns)]).toEqual([true, true]);
    expect(asked).toEqual([7, 7]);
  });

  it("looks for no work item that is archived, has no branch, stores an open or a merged pull request, or whose chain runs, and asks no chain of the first four", () => {
    const asked: number[] = [];
    const chainRuns = (id: number): boolean => (asked.push(id), id === 8);
    for (const item of [{ ...LOOKED, archivedAt: 1 }, { ...LOOKED, branch: null }, { ...LOOKED, pullRequest: { state: "open" as const } }, { ...LOOKED, pullRequest: { state: "merged" as const } }]) expect(lookedFor(item, chainRuns)).toBe(false);
    expect(asked).toEqual([]);
    expect(lookedFor({ ...LOOKED, id: 8 }, chainRuns)).toBe(false);
  });

  it("looks for an archived work item only while a resting chain waits for it, by the same branch and stored pull request, and not where another work item of the repository holds a branch of the same name (#1884, M4)", () => {
    const archived = { ...LOOKED, archivedAt: 1 };
    const looked = (item: Partial<LookedItem>, waited = [7], beside: { id: number; branch: string | null }[] = [{ id: 7, branch: BRANCH }, { id: 8, branch: null }, { id: 9, branch: "owlery/other" }]): boolean => archivedLookedFor({ ...archived, ...item }, new Set(waited), () => beside);
    expect([looked({}), looked({ pullRequest: { state: "closed" } })]).toEqual([true, true]);
    expect([looked({}, []), looked({}, [8]), looked({ archivedAt: null }), looked({ branch: null }), looked({ pullRequest: { state: "open" } }), looked({ pullRequest: { state: "merged" } }), looked({}, [7], [{ id: 8, branch: BRANCH }])]).toEqual([false, false, false, false, false, false, false]);
  });
});

/** `BRANCH` as `branchRefs` reads it where its upstream names another branch on the remote pushed to, whose remote-tracking branch holds the work item's own `routing.md`. */
const RECORDED: ReadonlySet<string> = new Set([BRANCH]);

describe("whether a work item's branch was pushed", () => {
  const refs = (lines: string[], remotes = ["origin"], recorded = RECORDED, recordedOwn: ReadonlySet<string> = new Set()): BranchRefs => ({ remotes, lines, recorded, recordedOwn, pruned: new Map() });

  it("names the branch as its upstream's ref on a remote names it, which may differ from the local name", () => {
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/feat/login`]), null)).toEqual(["feat/login"]);
  });

  it("names both where the upstream names another branch and the remote-tracking branch of the branch's own name holds the work item's records too, the upstream's first; the upstream's alone where it holds none, as another person's branch of the name; and one name where they are the same (#1899, round 1 finding 3, round 2 finding 1)", () => {
    const own = `refs/remotes/origin/${BRANCH}\t\t`;
    const both = [`refs/heads/${BRANCH}\torigin\trefs/heads/feat/login`, own];
    expect(pushedAs(BRANCH, refs(both, ["origin"], RECORDED, RECORDED), null)).toEqual(["feat/login", BRANCH]);
    expect(pushedAs(BRANCH, refs(both), null)).toEqual(["feat/login"]);
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/${BRANCH}`, own]), null)).toEqual([BRANCH]);
  });

  it("names the branch by its own name where it has no upstream and a remote of the clone holds a remote-tracking branch of that name, as a push by a commit's id leaves it", () => {
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\t\t`, `refs/remotes/fork/${BRANCH}\t\t`], ["origin", "fork"]), null)).toEqual([BRANCH]);
  });

  it("takes no branch as pushed whose upstream is a local branch or names a remote and no branch of it, which no remote holds, nor one that only a remote the clone no longer has, or a longer branch's ref, holds", () => {
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\t.\trefs/heads/main`]), null)).toEqual([]);
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\torigin\t`]), null)).toEqual([]);
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\t\t`, `refs/remotes/gone/${BRANCH}\t\t`]), null)).toEqual([]);
    expect(pushedAs("owlery", refs([`refs/heads/${BRANCH}\torigin\trefs/heads/${BRANCH}`, `refs/remotes/origin/${BRANCH}\t\t`]), null)).toEqual([]);
    expect(pushedAs(BRANCH, refs([]), null)).toEqual([]);
  });

  it("takes no upstream that is the work item's base as a push, by the base's local name or by its remote's, and reads such a branch by a remote-tracking branch of its own name, as a push that set no upstream leaves it", () => {
    // Git's defaults have a branch cut from the base's remote-tracking branch track the base.
    const tracksBase = `refs/heads/${BRANCH}\torigin\trefs/heads/release/v0.8.0`;
    expect(pushedAs(BRANCH, refs([tracksBase]), "release/v0.8.0")).toEqual([]);
    expect(pushedAs(BRANCH, refs([tracksBase]), "origin/release/v0.8.0")).toEqual([]);
    expect(pushedAs(BRANCH, refs([tracksBase, `refs/remotes/origin/${BRANCH}\t\t`]), "origin/release/v0.8.0")).toEqual([BRANCH]);
    // A base of another name, or of the same name on another remote, is not the upstream.
    expect(pushedAs(BRANCH, refs([tracksBase]), "main")).toEqual(["release/v0.8.0"]);
    expect(pushedAs(BRANCH, refs([tracksBase], ["origin", "fork"]), "fork/release/v0.8.0")).toEqual(["release/v0.8.0"]);
  });
});

describe("which branch of a remote the upstream of a work item's branch names for a push of it", () => {
  const refs = (lines: string[], remotes = ["origin", "fork"], recorded = RECORDED, recordedOwn: ReadonlySet<string> = new Set()): BranchRefs => ({ remotes, lines, recorded, recordedOwn, pruned: new Map() });

  it("goes to the branch the upstream names where `branchRefs` read the work item's records on it, and to the local name where the upstream is the local name, on the remote pushed to or another", () => {
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/person-named`]), "main")).toBe("person-named");
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/person-named`, "refs/remotes/origin/other\t\t"]), "main")).toBe("person-named");
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/${BRANCH}`]), "main")).toBe(BRANCH);
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\tfork\trefs/heads/${BRANCH}`], ["origin", "fork"], new Set()), "main")).toBe(BRANCH);
  });

  it("goes to the local name where the branch has no upstream, where its upstream is the base or another local branch, and where git lists no line of it", () => {
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\t\t`]), "main")).toBe(BRANCH);
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/release/v1`]), "origin/release/v1")).toBe(BRANCH);
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\t.\trefs/heads/other`]), "main")).toBe(BRANCH);
    expect(pushedTo(BRANCH, refs([]), null)).toBe(BRANCH);
  });
});

describe("an upstream of another name, taken only where its remote-tracking branch on the remote pushed to holds the work item's records (#1473, round 3)", () => {
  const tracksRelease = `refs/heads/${BRANCH}\torigin\trefs/heads/release`;
  const refs = (recorded: readonly string[], lines = [tracksRelease]): BranchRefs => ({ remotes: ["origin", "fork"], lines, recorded: new Set(recorded), recordedOwn: new Set(), pruned: new Map() });

  it("takes the upstream where `branchRefs` read the work item's records on its remote-tracking branch, as a person's push of the branch under another name leaves it", () => {
    expect([pushedAs(BRANCH, refs([BRANCH]), "main"), pushedTo(BRANCH, refs([BRANCH]), "main")]).toEqual([["release"], "release"]);
  });

  it("takes no upstream of another name whose remote-tracking branch holds none of the work item's records, or stands on another remote, as a shared branch the work item's branch was cut from, whatever cut it, so the look reads the branch by a remote-tracking branch of its own name and the push goes to the local name, and still takes an upstream of the branch's own name", () => {
    for (const recorded of [[], ["owlery/other"]]) {
      expect([pushedAs(BRANCH, refs(recorded), "main"), pushedAs(BRANCH, refs(recorded, [tracksRelease, `refs/remotes/origin/${BRANCH}\t\t`]), "main"), pushedTo(BRANCH, refs(recorded), "main")], recorded.join(" ")).toEqual([[], [BRANCH], BRANCH]);
    }
    expect(pushedAs(BRANCH, refs([], [`refs/heads/${BRANCH}\torigin\trefs/heads/${BRANCH}`]), "main")).toEqual([BRANCH]);
  });
});

describe("what a look's list reads as", () => {
  it("lists the repository's open pull requests, up to a thousand, with the fields that tell a work item's", () => {
    expect([LISTED_AT_MOST, LIST_ARGS]).toEqual([1000, ["--state", "open", "--limit", "1000", "--json", "number,url,headRefName,isCrossRepository"]]);
  });

  it("reads each pull request's number, address and head branch, and takes it as a fork's only where `isCrossRepository` is true", () => {
    const printed = JSON.stringify([
      { number: 4, url: "https://github.com/owner/project/pull/4", headRefName: BRANCH, isCrossRepository: false },
      { number: 5, url: "https://github.com/owner/project/pull/5", headRefName: BRANCH, isCrossRepository: true },
      { number: 6, url: "https://github.com/owner/project/pull/6", headRefName: "other" },
    ]);
    expect(listedOpen(printed)).toEqual([
      { number: 4, url: "https://github.com/owner/project/pull/4", headBranch: BRANCH, fromFork: false },
      { number: 5, url: "https://github.com/owner/project/pull/5", headBranch: BRANCH, fromFork: true },
      { number: 6, url: "https://github.com/owner/project/pull/6", headBranch: "other", fromFork: false },
    ]);
  });

  it("refuses a text that is no list, and a pull request with no head branch", () => {
    expect(() => listedOpen("not json")).toThrow("gh pr list printed no list Owlery reads");
    expect(() => listedOpen("{}")).toThrow("gh pr list printed no list Owlery reads");
    expect(() => listedOpen(JSON.stringify([{ number: 4, url: "https://github.com/owner/project/pull/4" }]))).toThrow("gh pr list printed a pull request with no number, no address or no head branch");
  });
});

describe("which listed pull request belongs to a work item", () => {
  const open = (number: number, headBranch: string, fromFork = false) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headBranch, fromFork });

  it("takes the one pull request of the same repository whose head branch bears the name the remote holds the branch under, and no fork's of that name", () => {
    expect(belonging([open(4, "other"), open(5, BRANCH, true), open(6, BRANCH)], BRANCH)).toEqual(open(6, BRANCH));
  });

  it("takes none where none or more than one bears the name", () => {
    expect(belonging([open(4, "other"), open(5, BRANCH, true)], BRANCH)).toBeNull();
    expect(belonging([open(6, BRANCH), open(7, BRANCH)], BRANCH)).toBeNull();
  });
});

describe("the look of a repository", () => {
  const REPO = "/repositories/project";
  const held = (id: number, item: Partial<Held["item"]> = {}, folder = REPO): Held => ({ repository: { folder }, item: { ...LOOKED, id, branch: `owlery/${String(id)}`, ...item } }) as unknown as Held;
  const pushed = (branches: readonly string[]): BranchRefs => ({ remotes: ["origin"], lines: branches.map((branch) => `refs/remotes/origin/${branch}\t\t`), recorded: new Set(), recordedOwn: new Set(), pruned: new Map() });
  const listing = (...heads: string[]): string => JSON.stringify(heads.map((head, index) => ({ number: index + 1, url: `https://github.com/owner/project/pull/${String(index + 1)}`, headRefName: head, isCrossRepository: false })));

  /** A look over the work items given, with each read and act it asks for noted in `asked`. */
  const look = (items: Held[], given: { places?: Readonly<Record<number, RecordPlace>>; pushed?: readonly string[]; refs?: BranchRefs; listed?: string; listFails?: boolean; restMs?: number; waited?: readonly number[] } = {}) => {
    const asked: string[] = [];
    const directories: (string | null)[] = [];
    const uses: FindUses = {
      workItems: () => items,
      chainRuns: () => false,
      waitedFor: () => new Set(given.waited ?? []),
      restMs: () => given.restMs ?? 60_000,
      placeOf: ({ item }) => given.places?.[item.id] ?? null,
      refs: (folder, items) => (directories.push(...items.map(({ directory }) => directory)), asked.push(`refs ${folder} ${items.map(({ branch }) => branch).join(" ")}`), Promise.resolve(given.refs ?? pushed(given.pushed ?? []))),
      list: (folder) => (asked.push(`list ${folder}`), given.listFails === true ? Promise.reject(new Error("gh pr list exited with code 1: HTTP 502")) : Promise.resolve(given.listed ?? "[]")),
      adopt: (each, url) => (asked.push(`adopt ${String(each.item.id)} ${url}`), Promise.resolve(true)),
    };
    return { find: new PullRequestFind(uses), asked, directories };
  };

  it("lists a repository once for its work items whose branch was pushed, adopts the pull request that belongs to each, and answers that it stored one", async () => {
    const { find, asked } = look([held(1), held(2), held(3)], { pushed: ["owlery/1", "owlery/3"], listed: listing("owlery/3", "owlery/2", "owlery/1") });
    expect(find.next()).toBe(0);
    expect(await find.look()).toBe(true);
    expect(asked).toEqual([`refs ${REPO} owlery/1 owlery/2 owlery/3`, `list ${REPO}`, "adopt 1 https://github.com/owner/project/pull/3", "adopt 3 https://github.com/owner/project/pull/1"]);
  });

  it("looks for an archived work item a resting chain waits for beside the others of its repository, and leaves out one nobody waits for and one whose branch name another work item of the same repository holds, archived or not, though not one of another repository (#1884, M3, M4)", async () => {
    const other = "/repositories/other";
    const all = [held(1), held(2, { archivedAt: 1 }), held(3, { archivedAt: 1 }), held(4, { archivedAt: 1, branch: "owlery/1" }), held(5, { archivedAt: 1, branch: "owlery/2" }, other)];
    const { find, asked } = look(all, { waited: [2, 4, 5], pushed: ["owlery/2"], listed: listing("owlery/2") });
    await find.look();
    expect(asked.filter((each) => each.startsWith("refs"))).toEqual([`refs ${REPO} owlery/1 owlery/2`, `refs ${other} owlery/2`]);
    expect(asked).toContain("adopt 2 https://github.com/owner/project/pull/1");
  });

  it("asks for each branch's upstream with the directory of the work item's records in its place, in the worktree or, where that is gone, in the repository's folder by the branch, and with none where no place gives one, and adopts the pull request of a branch whose folder is gone that was pushed under another name (#1922, R7)", async () => {
    const places = { 1: { folder: "/worktrees/1", directory: "/worktrees/1/agentory/threads/1-work" }, 2: { folder: REPO, directory: `${REPO}/agentory/threads/2-work` } };
    const elsewhere: BranchRefs = { remotes: ["origin"], lines: ["refs/heads/owlery/2\torigin\trefs/heads/elsewhere"], recorded: new Set(["owlery/2"]), recordedOwn: new Set(), pruned: new Map() };
    const { find, asked, directories } = look([held(1), held(2), held(3)], { places, refs: elsewhere, listed: listing("elsewhere") });
    expect(await find.look()).toBe(true);
    expect(directories).toEqual(["agentory/threads/1-work", "agentory/threads/2-work", null]);
    expect(asked.at(-1)).toBe("adopt 2 https://github.com/owner/project/pull/1");
  });

  it("calls no gh where no branch of a work item looked for was pushed, and reads nothing where no work item is looked for", async () => {
    const none = look([held(1)]);
    expect(await none.find.look()).toBe(false);
    expect(none.asked).toEqual([`refs ${REPO} owlery/1`]);
    const nothing = look([held(1, { archivedAt: 1 }), held(2, { pullRequest: { state: "open" } as Held["item"]["pullRequest"] })]);
    expect(nothing.find.next()).toBeNull();
    expect(await nothing.find.look()).toBe(false);
    expect(nothing.asked).toEqual([]);
  });

  it("adopts the pull request of the upstream's name, and the one of the branch's own name where none stands on the upstream's, where the remote holds the branch under both (#1899, round 1 finding 3)", async () => {
    const both: BranchRefs = { remotes: ["origin"], lines: ["refs/heads/owlery/1\torigin\trefs/heads/person-named", "refs/remotes/origin/owlery/1\t\t"], recorded: new Set(["owlery/1"]), recordedOwn: new Set(["owlery/1"]), pruned: new Map() };
    for (const [heads, number] of [[["owlery/1", "person-named"], 2], [["other", "owlery/1"], 2], [["owlery/1"], 1]] as const) {
      const { find, asked } = look([held(1)], { refs: both, listed: listing(...heads) });
      expect(await find.look()).toBe(true);
      expect(asked.at(-1), heads.join(" ")).toBe(`adopt 1 https://github.com/owner/project/pull/${String(number)}`);
    }
  });

  it("reads no branch as pushed by an upstream that is its work item's base, so it lists nothing and adopts no pull request whose head is the base (P3)", async () => {
    const tracksBase: BranchRefs = { remotes: ["origin"], lines: ["refs/heads/owlery/1\torigin\trefs/heads/release/v0.8.0"], recorded: new Set(["owlery/1"]), recordedOwn: new Set(), pruned: new Map() };
    const { find, asked } = look([held(1, { baseBranch: "origin/release/v0.8.0" })], { refs: tracksBase, listed: listing("release/v0.8.0") });
    expect(await find.look()).toBe(false);
    expect(asked).toEqual([`refs ${REPO} owlery/1`]);
  });

  it("looks in a repository at most once each rest wait, whether its look found nothing or failed, and in each repository on its own (P8)", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: 1_000 });
    try {
      const other = "/repositories/other";
      const { find, asked } = look([held(1), held(2, {}, other)], { pushed: ["owlery/1", "owlery/2"], listFails: true, restMs: 300_000 });
      vi.spyOn(console, "error").mockImplementation(() => undefined);
      expect(await find.look()).toBe(false);
      expect(asked).toEqual([`refs ${REPO} owlery/1`, `refs ${other} owlery/2`, `list ${REPO}`, `list ${other}`]);
      expect(find.next()).toBe(301_000);
      vi.setSystemTime(300_999);
      expect(await find.look()).toBe(false);
      expect(asked).toHaveLength(4);
      vi.setSystemTime(301_000);
      await find.look();
      expect(asked).toHaveLength(8);
    } finally {
      vi.restoreAllMocks();
      vi.useRealTimers();
    }
  });

  it("logs a list that fails, stores nothing, and adopts nothing for a work item that more than one listed pull request belongs to", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const failing = look([held(1)], { pushed: ["owlery/1"], listFails: true });
      expect(await failing.find.look()).toBe(false);
      expect(error).toHaveBeenCalledWith(`the pull requests of ${REPO} were not looked for: gh pr list exited with code 1: HTTP 502`);
      const twice = look([held(1)], { pushed: ["owlery/1"], listed: listing("owlery/1", "owlery/1") });
      expect(await twice.find.look()).toBe(false);
      expect(twice.asked).toEqual([`refs ${REPO} owlery/1`, `list ${REPO}`]);
    } finally {
      error.mockRestore();
    }
  });
});
