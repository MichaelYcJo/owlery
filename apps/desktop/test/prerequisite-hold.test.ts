// layer: logic
// Whether a work item's build starts or waits for the work it is built after,
// and what the wait says (`src/daemon/prerequisite-hold.ts`), from the issues
// its plan's block names and what the daemon holds of each issue's work items.
// Each case calls the judgment with values (scenarios P3 and P5 to P9, P16 and
// P19 of #917), and of what GitHub gave of an issue (S4 to S7 of #2017).
// Where a ring stands is `prerequisite-rings.test.ts`'s, and the hold is given
// the work items it is judged by as `daemon-rings.ts` gives them.
import { describe, expect, it } from "vitest";
import type { IssueDone } from "../src/daemon/issue-done";
import { type HoldBase, type Prerequisite, besideOn, notStartedSays, prerequisiteHold, restsOnWork } from "../src/daemon/prerequisite-hold";

const REMOTE: HoldBase = { name: "origin/main", local: false };
const LOCAL: HoldBase = { name: "main", local: true };
const MERGE = "0123456789abcdef0123456789abcdef01234567";

/** A work item of an issue, with the issues its build waits for. */
type Planned = Prerequisite & { after: readonly number[] };
/** The id of the work item whose hold is judged, and the last one given to another. */
const OWN = 900;
let lastId = OWN;

/** A work item of an issue whose chain runs and whose pull request is not open yet, with the facts given in place, and an id of its own. */
function item(title: string, facts: Partial<Planned> = {}): Planned {
  return { id: (lastId += 1), title, archived: false, chain: { state: "running", says: "Round 1 runs." }, opensPullRequest: true, pullRequest: null, baseHolds: false, after: [], ...facts };
}

const merged = (facts: Partial<Planned> = {}): Partial<Planned> => ({ pullRequest: { number: 40, state: "merged", mergeCommit: MERGE }, baseHolds: true, chain: { state: "rested", says: "Cleared.", atEnd: true }, ...facts });

/** The judgment of a work item of issue #917 over the work items each issue holds. */
function hold(named: readonly number[], items: Record<number, readonly Planned[]>, base: HoldBase = REMOTE, own: number | null = 917, done: Record<number, IssueDone> = {}): ReturnType<typeof prerequisiteHold> {
  const rings = [
    { id: OWN, repoId: 1, issue: own, baseBranch: "main", archived: false, merged: false, waitsFor: own === null ? [] : named },
    ...Object.entries(items).flatMap(([issue, its]) => its.map(({ id, archived, pullRequest, after }) => ({ id, repoId: 1, issue: Number(issue), baseBranch: "main", archived, merged: pullRequest?.state === "merged", waitsFor: after }))),
  ];
  return prerequisiteHold(named, OWN, base, (issue) => items[issue] ?? [], rings, new Map(Object.entries(done).map(([issue, gave]) => [Number(issue), gave])));
}

/** The sentence of a wait, or the commits of a start. */
function says(judged: ReturnType<typeof prerequisiteHold>): string | string[] {
  return judged.waits ? judged.says : judged.commits;
}

describe("the hold of a build on the work it is built after", () => {
  it("starts a build whose plan names no issue, and reads no work item for it (P9)", () => {
    expect(prerequisiteHold([], OWN, REMOTE, () => expect.unreachable(), [])).toEqual({ waits: false, commits: [], unnamed: false });
  });

  it("holds a build whose prerequisite has not merged, naming its issue, its title and the base, whatever its chain and its open pull request read, and starts it with the merge commit once the base holds it (P3, P4)", () => {
    for (const facts of [{}, { chain: null }, { chain: { state: "parked" as const, says: "Asks." } }, { chain: { state: "rested" as const, says: "Framed." } }, { pullRequest: { number: 40, state: "open" as const } }, { chain: { state: "rested" as const, says: "Opened.", atEnd: true as const } }]) {
      expect(says(hold([12], { 12: [item("Read the plan", facts)] })), JSON.stringify(facts)).toBe("The build waits for the work it is built after: #12 (Read the plan) has not merged into `origin/main`.");
    }
    expect(hold([12], { 12: [item("Read the plan", merged())] })).toEqual({ waits: false, commits: [MERGE], unnamed: false });
  });

  it("holds a build whose prerequisite stopped, saying which holds: archived with no merged pull request Owlery knows of, its pull request closed, its chain stopped with its own sentence, or its chain at the end of a route that opens no pull request, in that order where several hold (P5)", () => {
    const stopped = { state: "stopped" as const, says: "The build failed: the session ended." };
    const cases: [Partial<Prerequisite>, string][] = [
      [{ archived: true, chain: stopped, pullRequest: { number: 40, state: "closed" } }, "#12 (Read the plan) was archived, and Owlery knows of no merged pull request of it"],
      [{ chain: stopped, pullRequest: { number: 40, state: "closed" } }, "#12 (Read the plan)'s pull request #40 was closed without a merge"],
      [{ chain: stopped, pullRequest: { number: 40, state: "open" } }, "#12 (Read the plan) stopped: The build failed: the session ended"],
      [{ chain: { state: "rested", says: "Reviewed.", atEnd: true }, opensPullRequest: false }, "#12 (Read the plan) rests at the end of a route that opens no pull request"],
    ];
    for (const [facts, said] of cases) expect(says(hold([12], { 12: [item("Read the plan", facts)] })), said).toBe(`The build waits for the work it is built after: ${said}.`);
    // A work item archived once its pull request merged passes, and so does a merged one whose chain stopped after it.
    expect(says(hold([12], { 12: [item("Read the plan", merged({ archived: true, chain: stopped }))] }))).toEqual([MERGE]);
  });

  it("names the open pull request of an archived work item it speaks of, says that Owlery knows of no merged one where that one stores none open, and speaks of the first archived one of several (#1884, M6)", () => {
    const open = item("Read the plan", { archived: true, pullRequest: { number: 40, state: "open" } });
    const said = (items: Planned[]) => says(hold([12], { 12: items }));
    expect(said([open])).toBe("The build waits for the work it is built after: #12 (Read the plan) was archived, and its pull request #40 is still open.");
    expect(said([item("Old try", { archived: true }), open])).toBe("The build waits for the work it is built after: #12 (Old try) was archived, and Owlery knows of no merged pull request of it.");
    expect(said([open, item("New try")])).toBe("The build waits for the work it is built after: #12 (New try) has not merged into `origin/main`.");
  });

  it("gives the work items a wait is for: of each named issue that has not merged, one on a ring among them, each one, archived or not, that stores no merged pull request, and none of an issue whose other work item merged (#1884, M3; #2013, S27)", () => {
    const archived = (id: number, facts: Partial<Planned> = {}) => item("Old try", { id, archived: true, ...facts });
    const items = {
      3: [archived(31, { after: [917] })],
      12: [archived(121), item("New try", merged())],
      34: [archived(341, { pullRequest: { number: 41, state: "closed" } }), item("New try", { id: 342 }), archived(343, { pullRequest: { number: 42, state: "open" } }), archived(344, merged({ baseHolds: false }))],
    };
    const judged = hold([3, 12, 34], items);
    expect(judged.waits ? judged.unmerged : null).toEqual([31, 341, 342, 343]);
  });

  it("holds a build on an issue the daemon holds no work item for on the base, and of an issue's work items reads a merged one first, then one still waiting, then one that stopped (P6)", () => {
    expect(says(hold([34], {}))).toBe("The build waits for the work it is built after: Owlery holds no work item for #34 on `origin/main`.");
    const archived = item("Old try", { archived: true });
    expect(says(hold([12], { 12: [archived, item("New try", merged())] }))).toEqual([MERGE]);
    expect(says(hold([12], { 12: [archived, item("New try")] }))).toBe("The build waits for the work it is built after: #12 (New try) has not merged into `origin/main`.");
    expect(says(hold([12], { 12: [archived, item("Closed try", { pullRequest: { number: 41, state: "closed" } })] }))).toBe("The build waits for the work it is built after: #12 (Old try) was archived, and Owlery knows of no merged pull request of it.");
  });

  it("holds a build until every named issue has merged, naming each that has not in the block's order, and starts it with each merge commit in that order (P7)", () => {
    const other = "fedcba9876543210fedcba9876543210fedcba98";
    const items = { 12: [item("First", merged())], 3: [item("Second")], 56: [item("Third", merged({ pullRequest: { number: 42, state: "merged", mergeCommit: other } }))] };
    expect(says(hold([3, 12, 34, 56], items))).toBe("The build waits for the work it is built after: #3 (Second) has not merged into `origin/main`; Owlery holds no work item for #34 on `origin/main`.");
    expect(says(hold([56, 12], items))).toEqual([other, MERGE]);
  });

  it("holds each work item of a ring of plans with a sentence that names the ring from its own issue and says none of them can start, and names the rest of its block beside it; a merged work item breaks the ring, and a ring it stands outside reads as a wait (P8)", () => {
    expect(says(hold([12], { 12: [item("First", { after: [917] })] }))).toBe("This work item is built after #12, which is built after this work item's #917, so none of #917 and #12 can start.");
    const longer = { 12: [item("First", { after: [5, 34] })], 34: [item("Second", { after: [917] })] };
    expect(says(hold([3, 12], { ...longer, 3: [item("Third")] }))).toBe(
      "This work item is built after #12, which is built after #34, which is built after this work item's #917, so none of #917, #12 and #34 can start. The build waits for the work it is built after: #3 (Third) has not merged into `origin/main`.",
    );
    expect(says(hold([12], { ...longer, 34: [item("Second", merged({ after: [917] }))] }))).toBe("The build waits for the work it is built after: #12 (First) has not merged into `origin/main`.");
    // #12 and #34 wait for each other, and this work item waits for #12 without standing on their ring.
    expect(says(hold([12], { 12: [item("First", { after: [34] })], 34: [item("Second", { after: [12] })] }))).toBe("The build waits for the work it is built after: #12 (First) has not merged into `origin/main`.");
    // A ring closes nowhere where another work item of an issue on it can start, or where the one that waits for this one was archived (round 31 of #724).
    const waitsForIt = item("First", { after: [917] });
    for (const its of [[waitsForIt, item("Free")], [item("First", { after: [917], archived: true })]]) expect(says(hold([12], { 12: its }))).not.toContain("can start");
    expect(hold([12], { 12: [waitsForIt, item("Free", { id: 2 })] })).toMatchObject({ waitsFor: [{ issue: 12, workItems: [waitsForIt.id, 2] }] });
    expect(hold([12], { 12: [waitsForIt], 917: [item("Beside", { id: 3 })] })).toMatchObject({ waitsFor: [{ issue: 12, workItems: [waitsForIt.id] }] });
    // A work item made from its name alone stands on no ring, since no plan can name it.
    expect(says(hold([12], { 12: [item("First", { after: [917] })] }, REMOTE, null))).toBe("The build waits for the work it is built after: #12 (First) has not merged into `origin/main`.");
  });

  it("holds a build whose prerequisite merged where the base does not hold its merge commit yet, saying of a local base that Owlery fetches it not and that a start of the chain reads it again (P16)", () => {
    const unheld = item("First", merged({ baseHolds: false }));
    expect(says(hold([12], { 12: [unheld] }))).toBe("The build waits for the work it is built after: #12 (First) merged as 0123456, which `origin/main` does not hold yet.");
    expect(says(hold([12], { 12: [unheld] }, LOCAL))).toBe("The build waits for the work it is built after: #12 (First) merged as 0123456, which the local branch `main` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again.");
  });

  it("passes a prerequisite whose stored pull request reads merged and holds no merge commit on its state alone, and says that one it passed on named none, beside the merge commits of those that name one (P19)", () => {
    const unnamed = item("First", merged({ pullRequest: { number: 40, state: "merged" }, baseHolds: false }));
    expect(hold([12], { 12: [unnamed] }, LOCAL)).toEqual({ waits: false, commits: [], unnamed: true });
    expect(hold([3, 12], { 3: [item("Second", merged())], 12: [unnamed] })).toEqual({ waits: false, commits: [MERGE], unnamed: true });
  });

  it("holds a build whose prerequisite merged where the fetch that was to bring the remote's base up to its merge commit failed, with git's reason less its full stop, and passes one the base holds whatever the fetch gave (P14)", () => {
    const failed: HoldBase = { ...REMOTE, fetchFailed: "fatal: 'origin' does not appear to be a git repository." };
    expect(says(hold([12], { 12: [item("First", merged({ baseHolds: false }))] }, failed))).toBe("The build waits for the work it is built after: #12 (First) merged as 0123456, which `origin/main` does not hold yet, since Owlery's fetch of it failed (fatal: 'origin' does not appear to be a git repository), and a start of the chain fetches it again.");
    expect(says(hold([12], { 12: [item("First", merged())] }, failed))).toEqual([MERGE]);
  });
});

describe("the hold with what GitHub gives of an issue (#2017)", () => {
  const OTHER = "fedcba9876543210fedcba9876543210fedcba98";
  const waits = "The build waits for the work it is built after:";
  const none = "Owlery holds no work item for #34 on `origin/main`";

  it("starts a build once the base holds a commit that closes each issue on GitHub, whatever the daemon holds of that issue, with that commit in the block's order beside the merge commits (S1, S4)", () => {
    const done: IssueDone = { is: "done", commit: OTHER };
    expect(hold([34], {}, REMOTE, 917, { 34: done })).toEqual({ waits: false, commits: [OTHER], unnamed: false });
    for (const facts of [{}, { archived: true }, { pullRequest: { number: 40, state: "closed" as const } }, merged({ baseHolds: false })]) expect(says(hold([34, 12], { 34: [item("Read the plan", facts)], 12: [item("First", merged())] }, REMOTE, 917, { 34: done })), JSON.stringify(facts)).toEqual([OTHER, MERGE]);
    expect(says(hold([34, 56], {}, REMOTE, 917, { 34: done, 56: { is: "open" } }))).toBe(`${waits} Owlery holds no work item for #56 on \`origin/main\`.`);
  });

  it("says of an issue the daemon holds no work item for what closes it where the base does not hold that commit, that nothing GitHub names closed it, or why it was not read, and nothing more of an open issue that nothing closes (S5, S6, S7)", () => {
    const said = (gave: IssueDone, base: HoldBase = REMOTE) => says(hold([34], {}, base, 917, { 34: gave }));
    const pull: IssueDone = { is: "unheld", by: { pullRequest: 40, commit: MERGE } };
    expect(said(pull)).toBe(`${waits} #34's pull request #40 merged as 0123456, which \`origin/main\` does not hold yet.`);
    expect(said(pull, { ...REMOTE, fetchFailed: "fatal: no route to host." })).toBe(`${waits} #34's pull request #40 merged as 0123456, which \`origin/main\` does not hold yet, since Owlery's fetch of it failed (fatal: no route to host), and a start of the chain fetches it again.`);
    expect(said(pull, LOCAL)).toBe(`${waits} #34's pull request #40 merged as 0123456, which the local branch \`main\` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again.`);
    expect(said({ is: "unheld", by: { pullRequest: null, commit: MERGE } })).toBe(`${waits} #34 was closed on GitHub by the commit 0123456, which \`origin/main\` does not hold yet.`);
    expect(said({ is: "unheld", by: { pullRequest: 40, commit: null } })).toBe(`${waits} #34's pull request #40 merged, and GitHub names no commit of that merge.`);
    // GitHub closes an issue from another repository too, whose number is no pull request of this one (round 1 of #2017).
    const elsewhere = (named: string) => `${waits} #34 was closed on GitHub by the ${named} of another repository, \`owner/other\`, and \`origin/main\` does not hold it.`;
    expect(said({ is: "unheld", by: { pullRequest: 40, commit: MERGE, of: "owner/other" } })).toBe(elsewhere("pull request #40"));
    expect(said({ is: "unheld", by: { pullRequest: null, commit: MERGE, of: "owner/other" } })).toBe(elsewhere("commit 0123456"));
    expect(said({ is: "closed" })).toBe(`${waits} ${none}, and #34 is closed on GitHub without a merged pull request or a commit that closed it.`);
    expect(said({ is: "unread", why: "gh api graphql exited with code 1: HTTP 502" })).toBe(`${waits} ${none}, and #34 was not read on GitHub: gh api graphql exited with code 1: HTTP 502.`);
    expect(said({ is: "open" })).toBe(`${waits} ${none}.`);
  });

  it("keeps what it says of a work item the daemon holds, whatever GitHub gives of its issue short of a commit the base holds (S4)", () => {
    for (const gave of [{ is: "open" }, { is: "closed" }, { is: "unread", why: "no" }, { is: "unheld", by: { pullRequest: 40, commit: OTHER } }] as IssueDone[]) expect(says(hold([12], { 12: [item("First")] }, REMOTE, 917, { 12: gave })), JSON.stringify(gave)).toBe(`${waits} #12 (First) has not merged into \`origin/main\`.`);
  });

  it("breaks a ring at an issue whose closing commit the base holds, which then holds the build no more where the block names it, and as any other wait where it does not (S4)", () => {
    const items = { 12: [item("First", { after: [34] })], 34: [item("Second", { after: [917] })] };
    const done: IssueDone = { is: "done", commit: OTHER };
    expect(says(hold([12], items))).toContain("so none of #917, #12 and #34 can start.");
    expect(says(hold([12], items, REMOTE, 917, { 34: done }))).toBe(`${waits} #12 (First) has not merged into \`origin/main\`.`);
    expect(says(hold([12], items, REMOTE, 917, { 12: done }))).toEqual([OTHER]);
  });

  it("names the issues GitHub can move it by, each once: those that hold the build and the others of the ring it names but its own, and none that merged", () => {
    const items = { 3: [item("Third")], 5: [item("Ring", { after: [6] })], 6: [item("Behind", { after: [917] })], 12: [item("Merged", merged())] };
    const judged = hold([3, 12, 5, 34], items);
    expect(judged.waits ? judged.asks : null).toEqual([3, 5, 34, 6]);
    // One whose work item stopped is the person's wherever it stands, and the ring it stands on is asked of all the same.
    const stopped = hold([5], { ...items, 5: [item("Ring", { after: [6], chain: { state: "stopped", says: "It failed." } })] });
    expect(stopped.waits ? stopped.asks : null).toEqual([5, 6]);
  });
});

describe("the issues a wait is for (#1248, H1, S1)", () => {
  /** The issues a judgment that waits lists. */
  const listed = (judged: ReturnType<typeof prerequisiteHold>) => (judged.waits ? judged.waitsFor : null);

  it("lists each issue that holds the build in the block's order with what the wait says of it, one on a ring among them, and none that merged", () => {
    const items = { 3: [item("Third", { id: 1 })], 12: [item("Merged", merged())], 5: [item("Ring", { after: [917] })] };
    const judged = hold([5, 12, 34, 3], items);
    expect(listed(judged)).toEqual([
      { issue: 5, says: "#5 (Ring) has not merged into `origin/main`", person: true },
      { issue: 34, says: "Owlery holds no work item for #34 on `origin/main`", person: true },
      { issue: 3, says: "#3 (Third) has not merged into `origin/main`", workItems: [1] },
    ]);
    // The sentence names the ring apart from the rest, which it says with the list's own words.
    expect(says(judged)).toBe("This work item is built after #5, which is built after this work item's #917, so none of #917 and #5 can start. The build waits for the work it is built after: Owlery holds no work item for #34 on `origin/main`; #3 (Third) has not merged into `origin/main`.");
  });

  it("lists a merged issue whose merge commit the base does not hold yet, since it holds the build", () => {
    expect(listed(hold([12], { 12: [item("First", merged({ baseHolds: false }))] }))).toEqual([{ issue: 12, says: "#12 (First) merged as 0123456, which `origin/main` does not hold yet", person: true }]);
  });

  /** The issues of a judgment that waits whose wait is the person's. */
  const persons = (judged: ReturnType<typeof prerequisiteHold>) => listed(judged)?.flatMap(({ issue, person }) => (person === true ? [issue] : []));

  it("marks an issue as the person's where nothing on this machine ends its wait: one with no work item here, whatever GitHub gives of it short of a commit the base holds, and one whose work item stopped, was archived, had its pull request closed, rests at the end of a route with no pull request or merged as a commit the base does not hold; and gives of any other the work items whose lines say whether one goes on, and no archived one beside them (#2017, H1)", () => {
    for (const gave of [{ is: "open" }, { is: "closed" }, { is: "unread", why: "no" }, { is: "unheld", by: { pullRequest: 40, commit: MERGE } }] as IssueDone[]) expect(persons(hold([34], {}, REMOTE, 917, { 34: gave })), gave.is).toEqual([34]);
    const ended = { state: "rested" as const, says: "Reviewed.", atEnd: true as const };
    const theirs: Partial<Prerequisite>[] = [{ archived: true }, { archived: true, pullRequest: { number: 40, state: "open" } }, { pullRequest: { number: 40, state: "closed" } }, { chain: { state: "stopped", says: "It failed." } }, { chain: ended, opensPullRequest: false }, merged({ baseHolds: false })];
    for (const facts of theirs) expect(persons(hold([12], { 12: [item("First", facts)] })), JSON.stringify(facts)).toEqual([12]);
    const theirLines: Partial<Planned>[] = [{}, { chain: null }, { chain: { state: "parked", says: "Asks." } }, { chain: ended }, { chain: { state: "rested", says: "The build waits." }, after: [34] }];
    for (const facts of theirLines) expect(listed(hold([12, 34], { 12: [item("First", { id: 1, ...facts })] })), JSON.stringify(facts)).toMatchObject([{ issue: 12, workItems: [1] }, { issue: 34, person: true }]);
    const [first] = listed(hold([12], { 12: [item("Old try", { archived: true }), item("New try", { id: 2 }), item("Another", { id: 3 })] })) ?? [];
    expect(first).toEqual({ issue: 12, says: "#12 (New try) has not merged into `origin/main`", workItems: [2, 3] });
    // A mark leaves no work item to ask, on a ring among them.
    for (const items of [{ 12: [item("First", { after: [917] })] }, { 12: [item("First", { archived: true })] }]) expect(listed(hold([12], items))?.[0]).not.toHaveProperty("workItems");
  });

  it("marks each issue that stands on a ring of plans as the person's, on the work item's own ring, on a second one beside it and on one it stands outside, not one that only leads to a ring, and asks GitHub of each ring's issues, one of which done breaks it (#2017, H1, S4)", () => {
    const done: IssueDone = { is: "done", commit: MERGE };
    const goes = (...after: number[]) => [item("Goes on", { after })];
    const asked = (judged: ReturnType<typeof prerequisiteHold>) => (judged.waits ? judged.asks : null);
    const two = { 5: goes(917), 12: goes(56), 56: goes(917), 3: goes() };
    expect([persons(hold([5, 3, 12], two)), asked(hold([5, 3, 12], two))]).toEqual([[5, 12], [5, 3, 12, 56]]);
    expect(persons(hold([5, 3, 12], two, REMOTE, 917, { 56: done }))).toEqual([5]);
    // #12 and #34 wait for each other, #7 waits for #12, and this work item stands on no ring, or has no issue of its own.
    const outside = { 7: goes(12), 12: goes(34), 34: goes(12) };
    for (const own of [917, null]) {
      expect([persons(hold([12, 7], outside, REMOTE, own)), asked(hold([12, 7], outside, REMOTE, own))], String(own)).toEqual([[12], [12, 7, 34]]);
      expect(persons(hold([12, 7], outside, REMOTE, own, { 34: done })), String(own)).toEqual([]);
      expect(persons(hold([12, 7], { ...outside, 34: [item("Merged", merged({ after: [12] }))] }, REMOTE, own)), String(own)).toEqual([]);
    }
  });

  it("reads a chain as resting on that work where it rests with that mark and its work item is not archived, and no other", () => {
    const chain = { state: "rested", waits: "prerequisites" } as const;
    expect(restsOnWork({ archivedAt: null, chain })).toBe(true);
    for (const other of [{ archivedAt: 1, chain }, { archivedAt: null, chain: null }, { archivedAt: null, chain: { state: "rested" as const, waits: "request" as const } }, { archivedAt: null, chain: { state: "running" as const, waits: "prerequisites" as const } }]) expect(restsOnWork(other), JSON.stringify(other)).toBe(false);
  });
});

describe("which work items the hold looks a named issue up in (#917, H1)", () => {
  /** A work item of a repository on a base. */
  const on = (id: number, repository: number, baseBranch: string | null) => ({ item: { id, baseBranch }, repository: { id: repository } });

  it("looks among the other work items of the same repository whose base reads the same without a remote's name, in their order, and none of another repository, another base or none", () => {
    const held = on(1, 1, "origin/release/v1.0.0");
    const all = [on(2, 1, "release/v1.0.0"), held, on(3, 1, "origin/release/v1.0.0"), on(4, 2, "origin/release/v1.0.0"), on(5, 1, "origin/main"), on(6, 1, null)];
    expect(besideOn(held, all).map(({ item }) => item.id)).toEqual([2, 3]);
    expect(besideOn(on(7, 1, null), all).map(({ item }) => item.id)).toEqual([]);
  });

  it("says why a chain the hold freed did not start, as a sentence of its own", () => {
    expect(notStartedSays("agentory/config.json of the worktree names no command under \"Broad gate\".")).toBe("The chain did not start again after its wait for the work its build is built after. Agentory/config.json of the worktree names no command under \"Broad gate\".");
  });
});
