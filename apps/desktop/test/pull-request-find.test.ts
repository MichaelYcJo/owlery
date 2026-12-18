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
import type { Held } from "../src/daemon/repositories";
import { type BranchRefs, type FindUses, LIST_ARGS, LISTED_AT_MOST, PullRequestFind, belonging, listedOpen, lookedFor, pushedAs, pushedTo } from "../src/daemon/pull-request-find";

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
});

/** The start point the oldest entry of `BRANCH`'s reflog names, as `git checkout -b <branch>` writes it: no branch of a remote. */
const CUT_HERE: ReadonlyMap<string, string> = new Map([[BRANCH, "HEAD"]]);

describe("whether a work item's branch was pushed", () => {
  const refs = (lines: string[], remotes = ["origin"], cutFrom = CUT_HERE): BranchRefs => ({ remotes, lines, cutFrom });

  it("names the branch as its upstream's ref on a remote names it, which may differ from the local name", () => {
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/feat/login`]), null)).toBe("feat/login");
  });

  it("names the branch by its own name where it has no upstream and a remote of the clone holds a remote-tracking branch of that name, as a push by a commit's id leaves it", () => {
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\t\t`, `refs/remotes/fork/${BRANCH}\t\t`], ["origin", "fork"]), null)).toBe(BRANCH);
  });

  it("takes no branch as pushed whose upstream is a local branch or names a remote and no branch of it, which no remote holds, nor one that only a remote the clone no longer has, or a longer branch's ref, holds", () => {
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\t.\trefs/heads/main`]), null)).toBeNull();
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\torigin\t`]), null)).toBeNull();
    expect(pushedAs(BRANCH, refs([`refs/heads/${BRANCH}\t\t`, `refs/remotes/gone/${BRANCH}\t\t`]), null)).toBeNull();
    expect(pushedAs("owlery", refs([`refs/heads/${BRANCH}\torigin\trefs/heads/${BRANCH}`, `refs/remotes/origin/${BRANCH}\t\t`]), null)).toBeNull();
    expect(pushedAs(BRANCH, refs([]), null)).toBeNull();
  });

  it("takes no upstream that is the work item's base as a push, by the base's local name or by its remote's, and reads such a branch by a remote-tracking branch of its own name, as a push that set no upstream leaves it", () => {
    // Git's defaults have a branch cut from the base's remote-tracking branch track the base.
    const tracksBase = `refs/heads/${BRANCH}\torigin\trefs/heads/release/v0.8.0`;
    expect(pushedAs(BRANCH, refs([tracksBase]), "release/v0.8.0")).toBeNull();
    expect(pushedAs(BRANCH, refs([tracksBase]), "origin/release/v0.8.0")).toBeNull();
    expect(pushedAs(BRANCH, refs([tracksBase, `refs/remotes/origin/${BRANCH}\t\t`]), "origin/release/v0.8.0")).toBe(BRANCH);
    // A base of another name, or of the same name on another remote, is not the upstream.
    expect(pushedAs(BRANCH, refs([tracksBase]), "main")).toBe("release/v0.8.0");
    expect(pushedAs(BRANCH, refs([tracksBase], ["origin", "fork"]), "fork/release/v0.8.0")).toBe("release/v0.8.0");
  });
});

describe("which branch of a remote the upstream of a work item's branch names for a push of it", () => {
  const refs = (lines: string[], remotes = ["origin", "fork"], cutFrom = CUT_HERE): BranchRefs => ({ remotes, lines, cutFrom });

  it("goes to the branch the upstream names where it stands on the remote pushed to, the branch the remote no longer holds among them, and to the local name where the upstream is the local name", () => {
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/person-named`]), "main", "origin")).toBe("person-named");
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/person-named`, "refs/remotes/origin/other\t\t"]), "main", "origin")).toBe("person-named");
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/${BRANCH}`]), "main", "origin")).toBe(BRANCH);
  });

  it("goes to the local name where the branch has no upstream, where its upstream is the base, another remote's branch or another local branch, and where git lists no line of it", () => {
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\t\t`]), "main", "origin")).toBe(BRANCH);
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\torigin\trefs/heads/release/v1`]), "origin/release/v1", "origin")).toBe(BRANCH);
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\tfork\trefs/heads/person-named`]), "main", "origin")).toBe(BRANCH);
    expect(pushedTo(BRANCH, refs([`refs/heads/${BRANCH}\t.\trefs/heads/other`]), "main", "origin")).toBe(BRANCH);
    expect(pushedTo(BRANCH, refs([]), null, "origin")).toBe(BRANCH);
  });
});

describe("an upstream of another name that the branch's reflog shows it was cut from, or shows nothing of (#1473, round 2)", () => {
  const tracksRelease = `refs/heads/${BRANCH}\torigin\trefs/heads/release`;
  const refs = (cut: string | null, lines = [tracksRelease]): BranchRefs => ({ remotes: ["origin", "fork"], lines, cutFrom: new Map(cut === null ? [] : [[BRANCH, cut]]) });

  it("takes no upstream the branch was cut from, named by its remote's branch, its ref or its local branch, as `git switch -c <branch> origin/release` leaves it, so the look reads the branch by a remote-tracking branch of its own name and the push goes to the local name", () => {
    for (const cut of ["origin/release", "remotes/origin/release", "refs/remotes/origin/release", "release", "refs/heads/release"]) {
      expect([pushedAs(BRANCH, refs(cut), "main"), pushedAs(BRANCH, refs(cut, [tracksRelease, `refs/remotes/origin/${BRANCH}\t\t`]), "main"), pushedTo(BRANCH, refs(cut), "main", "origin")], cut).toEqual([null, BRANCH, BRANCH]);
    }
  });

  it("takes the upstream where the branch was cut from another start point, another branch of the remote, the same name on another remote and a longer name among them", () => {
    for (const cut of ["HEAD", "main", "origin/main", "fork/release", "origin/release/v1", "refs/remotes/origin/release-2"]) {
      expect([pushedAs(BRANCH, refs(cut), "main"), pushedTo(BRANCH, refs(cut), "main", "origin")], cut).toEqual(["release", "release"]);
    }
  });

  it("takes no upstream of another name where the reflog names no start point, as one git pruned or never wrote, and still takes an upstream of the branch's own name, whose reflog is not read", () => {
    expect([pushedAs(BRANCH, refs(null), "main"), pushedTo(BRANCH, refs(null), "main", "origin")]).toEqual([null, BRANCH]);
    expect(pushedAs(BRANCH, refs(null, [`refs/heads/${BRANCH}\torigin\trefs/heads/${BRANCH}`]), "main")).toBe(BRANCH);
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
  const pushed = (branches: readonly string[]): BranchRefs => ({ remotes: ["origin"], lines: branches.map((branch) => `refs/remotes/origin/${branch}\t\t`), cutFrom: new Map() });
  const listing = (...heads: string[]): string => JSON.stringify(heads.map((head, index) => ({ number: index + 1, url: `https://github.com/owner/project/pull/${String(index + 1)}`, headRefName: head, isCrossRepository: false })));

  /** A look over the work items given, with each read and act it asks for noted in `asked`. */
  const look = (items: Held[], given: { pushed?: readonly string[]; refs?: BranchRefs; listed?: string; listFails?: boolean; restMs?: number } = {}) => {
    const asked: string[] = [];
    const uses: FindUses = {
      workItems: () => items,
      chainRuns: () => false,
      restMs: () => given.restMs ?? 60_000,
      refs: (folder, branches) => (asked.push(`refs ${folder} ${branches.join(" ")}`), Promise.resolve(given.refs ?? pushed(given.pushed ?? []))),
      list: (folder) => (asked.push(`list ${folder}`), given.listFails === true ? Promise.reject(new Error("gh pr list exited with code 1: HTTP 502")) : Promise.resolve(given.listed ?? "[]")),
      adopt: (each, url) => (asked.push(`adopt ${String(each.item.id)} ${url}`), Promise.resolve(true)),
    };
    return { find: new PullRequestFind(uses), asked };
  };

  it("lists a repository once for its work items whose branch was pushed, adopts the pull request that belongs to each, and answers that it stored one", async () => {
    const { find, asked } = look([held(1), held(2), held(3)], { pushed: ["owlery/1", "owlery/3"], listed: listing("owlery/3", "owlery/2", "owlery/1") });
    expect(find.next()).toBe(0);
    expect(await find.look()).toBe(true);
    expect(asked).toEqual([`refs ${REPO} owlery/1 owlery/2 owlery/3`, `list ${REPO}`, "adopt 1 https://github.com/owner/project/pull/3", "adopt 3 https://github.com/owner/project/pull/1"]);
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

  it("reads no branch as pushed by an upstream that is its work item's base, so it lists nothing and adopts no pull request whose head is the base (P3)", async () => {
    const tracksBase: BranchRefs = { remotes: ["origin"], lines: ["refs/heads/owlery/1\torigin\trefs/heads/release/v0.8.0"], cutFrom: new Map([["owlery/1", "HEAD"]]) };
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
