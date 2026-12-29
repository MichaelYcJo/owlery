// layer: logic
// What the merge the person gave Owlery waits for where the daemon knows it
// itself (`src/daemon/merge-waits.ts`, *Scope* item 2 of #2016, #996): what
// holds it first, what the lists say in place of the stored sentence, and the
// sentences of a branch, of records and of a routing that are not where Owlery
// reads them, and of a commit Owlery owes that was refused. The lists
// a daemon sends, and a branch and a directory git itself moved, stand in
// `watch-merge-waits.test.ts`.
import { describe, expect, it } from "vitest";
import { CHAIN_WAIT_SAYS, NEXT_READ_SAYS, ROUTE_WAIT_SAYS, askedNoneSays, branchGoneSays, commitRefusedSays, headUnplacedSays, mergeWait, routeCommit, routedElsewhereSays, waitShown, wordsRefused } from "../src/daemon/merge-waits";
import type { PullRequest } from "../src/shared/protocol-github";

const HEAD = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
const DRAFT: PullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: HEAD, pushed: HEAD, checks: "passed", list: [], listCount: 0, readAt: 10, failure: null, held: "The pull request is a draft.", personHold: "draft", heldForPerson: true };
type Item = Parameters<typeof waitShown>[1];
const ITEM: Item = { id: 1, archivedAt: null, route: { destination: "merge" }, pullRequest: { state: "open" }, chain: { state: "stopped" }, routeChange: null };
const RUNS: Item = { ...ITEM, chain: { state: "running" } };
/** A try of the change's commit that failed, as the lists carry it. */
const REFUSED = routeCommit("whole", "pre-commit exited with code 1", false);
const CHANGED: Item = { ...ITEM, routeChange: { grounds: "It is small.", at: 1 } };

describe("what a merge given to Owlery waits for", () => {
  it("names the chain before the route's change, whose commit waits for the chain too, and what keeps anything from starting before that change", () => {
    const now = { chainRuns: false, routeChange: false, whyNoRun: null };
    expect(mergeWait(now)).toBe(null);
    expect(mergeWait({ ...now, routeChange: true })).toBe("route");
    expect(mergeWait({ ...now, routeChange: true, whyNoRun: "It is archived." })).toEqual({ nothingStarts: "It is archived." });
    expect(mergeWait({ chainRuns: true, routeChange: true, whyNoRun: "It is archived." })).toBe("chain");
  });

  it("says why the watch asked no merge at its last read, and that the next one judges it", () => {
    for (const why of ["chain", "route", "busy", "moved"] as const) expect(askedNoneSays(why)).toMatch(/^Owlery asked for no merge at its last read of the pull request, since .+\. It judges the merge again at its next read\.$/u);
    expect(askedNoneSays({ nothingStarts: "The folder is gone." })).toBe("Owlery asked for no merge at its last read of the pull request, since nothing starts in the work item: The folder is gone. It judges the merge again at each read.");
  });
});

describe("the pull request as the lists carry it while its merge waits (S6, S7)", () => {
  it("says the wait in place of the stored sentence and leaves the person's hold out, while the chain runs or the route's change waits, and keeps every other field", () => {
    const { personHold: _, ...rest } = DRAFT;
    expect(waitShown(DRAFT, RUNS, null)).toEqual({ ...rest, held: CHAIN_WAIT_SAYS });
    expect(waitShown(DRAFT, CHANGED, null)).toEqual({ ...rest, held: ROUTE_WAIT_SAYS });
    expect(waitShown({ ...DRAFT, personHold: "unread", unreadSince: 5 }, RUNS, null)).toEqual({ ...rest, held: CHAIN_WAIT_SAYS });
    expect(waitShown(DRAFT, { ...RUNS, routeChange: CHANGED.routeChange }, REFUSED)?.held).toBe(CHAIN_WAIT_SAYS);
  });

  it("is the person's, with the reason, where the last try of the route's commit was refused, in place of the stored hold and of its hour, and once no change waits is the stored one again", () => {
    const { personHold: _, heldForPerson: __, ...rest } = DRAFT;
    const says = "Owlery's merge of the pull request waits for the commit of your change of the work item's route, which was not made: pre-commit exited with code 1. Put that right and Owlery, which tries the commit again by itself, judges the merge once it stands, or merge the pull request on GitHub yourself.";
    expect(commitRefusedSays(REFUSED)).toBe(says);
    expect(commitRefusedSays({ ...REFUSED, why: `${REFUSED.why}.` })).toBe(says);
    for (const shown of [DRAFT, { ...DRAFT, personHold: "unread", unreadSince: 5 } as const, { ...rest, held: "A check runs." }]) expect(waitShown(shown, CHANGED, REFUSED)).toEqual({ ...rest, held: says, personHold: "commit", refusedCommit: "route whole", heldForPerson: true });
    expect(waitShown(DRAFT, ITEM, null)).toBe(DRAFT);
  });

  it("is the person's too where a commit of their words or of the branch's new name was refused, in place of a hold that ends by itself, and never of one the person ends, or while the chain runs", () => {
    const { personHold: _, heldForPerson: __, ...rest } = DRAFT;
    const refused = wordsRefused("a hook says no", "owlery/new", { reversed: [], taken: [] }, undefined);
    const says = "Owlery's merge of the pull request waits for the commit of the branch's new name owlery/new in its routing.md, which was not made: a hook says no. Put that right and Owlery, which tries the commit again by itself, judges the merge once it stands, or merge the pull request on GitHub yourself.";
    expect(waitShown({ ...rest, held: "No inspection is cleared." }, ITEM, refused)).toEqual({ ...rest, held: says, personHold: "commit", refusedCommit: "branch owlery/new", heldForPerson: true });
    expect(waitShown(DRAFT, ITEM, refused)).toBe(DRAFT);
    expect(waitShown({ ...rest, held: "No inspection is cleared." }, RUNS, refused)).toEqual({ ...rest, held: CHAIN_WAIT_SAYS });
  });

  it("names the refused commit by the branch's new name, or by the reversals and marks that the merge was counted to wait for and that still wait, and names none for a word the merge does not wait for", () => {
    const of = (renamed: string | null, words: { reversed: number[]; taken: number[] }, counted?: { reversed?: number; marked?: number }) => {
      const refused = wordsRefused("no", renamed, words, counted);
      return refused === null ? null : [refused.of, refused.what];
    };
    const both = { reversed: [4, 6], taken: [2] };
    expect(of("owlery/new", both, { marked: 1 })).toEqual(["branch owlery/new", "the branch's new name owlery/new in its routing.md"]);
    expect(of(null, both, { reversed: 2, marked: 1 })).toEqual(["decision 4", "your reversal of 2 heavy decisions and your mark of 1 step as taken"]);
    // The word is what the merge would go out without, so its sentence offers no merge on GitHub, and says what the commit of a reversal costs, which that of a mark alone does not.
    expect(commitRefusedSays(wordsRefused("no", null, both, { marked: 1 })!)).toBe('Owlery\'s merge of the pull request waits for the commit of your mark of 1 step as taken, which was not made: no. Put that right and Owlery, which tries the commit again by itself, judges the merge once it stands.');
    expect(commitRefusedSays(wordsRefused("no", null, both, { reversed: 1, marked: 1 })!)).toMatch(/, judges the merge once it stands\. That commit lapses the inspection, so press "New inspection" after it\.$/u);
    expect(of(null, both, { marked: 2 })).toEqual(["step 2", "your mark of 2 steps as taken"]);
    // Neither does the sentence of the branch's new name, or of a change of the route, that waits beside such a word: each alone offers it.
    const offers = (refused: ReturnType<typeof routeCommit>) => commitRefusedSays(refused).split("judges the merge once it stands")[1];
    expect([[4], []].map((reversed) => offers(wordsRefused("no", "owlery/new", { reversed, taken: reversed.length === 0 ? [2] : [] }, undefined)!))).toEqual([".", "."]);
    expect([true, false].map((word) => offers(routeCommit("whole", "no", word)))).toEqual([".", ", or merge the pull request on GitHub yourself."]);
    // An answer, or a decision the merge does not wait for, is a word that holds nothing, and a count of an older read holds nothing once a commit holds the words.
    expect([of(null, both), of(null, { reversed: [], taken: [] }, { reversed: 1, marked: 1 }), of(null, { reversed: [], taken: [2] }, { reversed: 1, marked: 1 })]).toEqual([null, null, ["step 2", "your mark of 1 step as taken"]]);
  });

  it("is the stored hold where the folder or the branch is gone, since no commit of the change is tried there, but for the chain's wait", () => {
    for (const personHold of ["folder", "branch"] as const) {
      const gone: PullRequest = { ...DRAFT, held: "It is gone.", personHold };
      for (const owed of [null, REFUSED]) expect(waitShown(gone, CHANGED, owed)).toBe(gone);
      expect(waitShown(gone, RUNS, null)?.personHold).toBeUndefined();
    }
  });

  it("carries the stored pull request where neither stands, where the person did not give Owlery the merge, and where the pull request is not open or the work item is archived", () => {
    expect(waitShown(DRAFT, ITEM, null)).toBe(DRAFT);
    for (const item of [{ ...RUNS, route: { destination: "pull-request" as const } }, { ...CHANGED, route: null }, { ...RUNS, archivedAt: 5 }]) expect(waitShown(DRAFT, item, REFUSED)).toBe(DRAFT);
    const merged: PullRequest = { ...DRAFT, state: "merged" };
    expect([waitShown(merged, RUNS, null), waitShown(null, RUNS, null)]).toEqual([merged, null]);
  });

  it("says that the next read judges the merge where the store holds no sentence and no failed read, as after the pull request stage", () => {
    const { held: _, personHold: __, heldForPerson: ___, ...bare } = DRAFT;
    expect(waitShown(bare, ITEM, null)).toEqual({ ...bare, held: NEXT_READ_SAYS });
    for (const said of [{ ...bare, failure: "gh failed" }, { ...bare, rewriteFailure: "The body was not written." }]) expect(waitShown(said, ITEM, null)).toBe(said);
  });
});

describe("the sentences of a branch, records and a routing that are not where Owlery reads them (S8)", () => {
  it("names the branch the clone does not hold, says whose the merge is meanwhile, and leaves the way back to the work item's own sentence", () => {
    expect(branchGoneSays("owlery/login")).toBe("The clone holds no branch owlery/login, where Owlery reads the work it merges, so it does not merge the pull request. Owlery judges the merge again once the work item has its branch again, and until then merging the pull request on GitHub is left to you.");
    expect(branchGoneSays(null)).toContain("The clone holds no branch of the work item, ");
  });

  it("says that the head holds no directory of the work item, or names each it holds", () => {
    expect(headUnplacedSays("owlery/login", [])).toMatch(/^The branch's last commit holds no directory of the work item's records, since no routing\.md under agentory\/threads names the branch owlery\/login there/u);
    expect(headUnplacedSays("owlery/login", ["agentory/threads/a", "agentory/threads/b"])).toMatch(/^The branch's last commit holds 2 directories that name the branch owlery\/login in their routing\.md, agentory\/threads\/a, agentory\/threads\/b, so Owlery cannot tell/u);
  });

  it("says what the routing at the head answers in place of the merge the person gave Owlery", () => {
    expect(routedElsewhereSays({ merge: "the person", destination: "open the pull request" })).toContain('the branch\'s last commit holds answers Merge with "the person", so');
    expect(routedElsewhereSays({ merge: "the person", destination: "stop before the pull request" })).toContain('answers Destination with "stop before the pull request", so');
    expect(routedElsewhereSays(null)).toContain("the branch's last commit holds does not read as a routing, so");
  });
});
