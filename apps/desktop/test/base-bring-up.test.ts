// layer: logic
// What a delegated merge held on its base's tip owes (`src/daemon/base-bring-up.ts`,
// #683's H2, A4 to A6), decided from values: the sentence the pull request
// carries where git cannot merge the base and the chain hands no such merge
// over, where the test gave no answer,
// where the base is a local branch or its fetch failed, and where the clone's
// ref holds no commit the head lacks, and the merge where git can make it or
// where the chain hands a merge git cannot make to the crafter (#920's A1, A6),
// but for a chain that rests on its account's usage limit (#1738's H1).
// The turn of each base (H4, A12 to A14) stands here too: the sentence of a
// work item that waits behind the one that holds it, each way its holder
// frees it, and the turns of two bases and of two repositories, and whether
// a work item takes the turn at the end of its pull request stage (#1081's
// H2), what each read of a holder adds to those before it and when they pass
// it over (#1903's H1, H2), and the sentence its pull request then carries
// (#1903's H3). The reads behind the values, on real git through a daemon, stand in
// `daemon-bring-up.test.ts` and `daemon-stage-turn.test.ts`.
import { describe, expect, it } from "vitest";
import { BaseTurns, CHECKS_LIMIT_MS, type HolderFound, NO_READS, type PassedWhy, type StageReads, type TipReads, type TurnHolder, behindSays, bringUpOf, conflictSays, fetchFailedSays, heldWith, holderRead, limitHoldsSays, localBaseSays, passedOverSays, takesAtStage, turnFreed, untestedSays } from "../src/daemon/base-bring-up";

const TIP = "The pull request's head lacks 2 commits of release/x, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them.";

/** The reads of a merge held on the tip of `release/x`, a remote's branch fetched, whose ref holds a commit the head lacks and git can merge, of a work item whose chain hands no merge over: each case changes one of them. */
const reads = (more: Partial<TipReads> = {}): TipReads => ({ base: "release/x", tipSays: TIP, local: false, fetchFailed: null, lacks: true, test: { merges: true }, hands: false, rests: false, ...more });

describe("what a merge held on the base's tip owes", () => {
  it("names the base and each path in conflict where git cannot merge the base alone and the chain hands no such merge over, and says Owlery merged nothing and the merge is the person's (A4, #920's A6)", () => {
    expect(conflictSays("release/x", ["a.txt", "b c.txt"])).toBe("Git cannot merge release/x into the branch alone, as it stops in conflict at `a.txt`, `b c.txt`, so Owlery merged nothing and the merge of the base is yours.");
    expect(conflictSays("release/x", [])).toBe("Git cannot merge release/x into the branch alone, as it stops in conflict, so Owlery merged nothing and the merge of the base is yours.");
    expect(bringUpOf(reads({ test: { merges: false, paths: ["a.txt"] } }))).toEqual({ merges: false, held: conflictSays("release/x", ["a.txt"]), personHold: "base" });
    // Where no read said whether the chain hands the merge over, nothing says that it is the person's.
    expect(bringUpOf(reads({ test: { merges: false, paths: ["a.txt"] }, hands: { unread: "fatal: bad object." }, rests: true }))).toEqual({
      merges: false,
      held: "Git cannot merge release/x into the branch alone, as it stops in conflict at `a.txt`. Owlery could not read whether that merge goes to the work item's crafter, so it merged nothing and asks again at a later read: fatal: bad object.",
      readFailed: true,
    });
  });

  it("owes the merge of a base git cannot merge alone where the work item's chain hands it to the crafter, with the tip's sentence until it is made, as a merge git can make (#920's A1, A9)", () => {
    expect(bringUpOf(reads({ test: { merges: false, paths: ["a.txt"] }, hands: true }))).toEqual({ merges: true, held: TIP });
    // The hand-over reads nothing past the conflict: a base the clone holds, or one whose fetch failed, gives no test at all.
    expect(bringUpOf(reads({ test: null, local: true, hands: true }))).toEqual({ merges: false, held: `${TIP} ${localBaseSays("release/x")}`, personHold: "local", heldForPerson: true });
  });

  it("owes no merge git cannot make alone while the chain that hands it to the crafter rests on its usage limit, and says that the merge goes to the crafter once the limit lets the chain go on, with each path in conflict where git names one; a merge git can make, and one the chain hands to nobody, are owed as they are with no such rest (#1738's A1, A4, H1)", () => {
    expect(limitHoldsSays("release/x", ["a.txt", "b c.txt"])).toBe("Git cannot merge release/x into the branch alone, as it stops in conflict at `a.txt`, `b c.txt`. The merge goes to the work item's crafter once the usage limit its chain waits for lets the chain go on.");
    expect(limitHoldsSays("release/x", [])).toBe("Git cannot merge release/x into the branch alone, as it stops in conflict. The merge goes to the work item's crafter once the usage limit its chain waits for lets the chain go on.");
    const conflict = { merges: false as const, paths: ["a.txt"] };
    expect(bringUpOf(reads({ test: conflict, hands: true, rests: true }))).toEqual({ merges: false, held: limitHoldsSays("release/x", ["a.txt"]) });
    expect(bringUpOf(reads({ test: conflict, rests: true }))).toEqual({ merges: false, held: conflictSays("release/x", ["a.txt"]), personHold: "base" });
    expect(bringUpOf(reads({ rests: true }))).toEqual({ merges: true, held: TIP });
  });

  it("says Owlery could not test the merge, with git's line and one full stop, where git gave the test no answer (A5)", () => {
    expect(untestedSays("release/x", "fatal: refusing to merge unrelated histories.")).toBe("Owlery could not test whether git can merge release/x into the branch, so it merged nothing: fatal: refusing to merge unrelated histories.");
    expect(bringUpOf(reads({ test: { merges: null, why: "error: unknown option `write-tree'" } }))).toEqual({ merges: false, held: "Owlery could not test whether git can merge release/x into the branch, so it merged nothing: error: unknown option `write-tree'.", readFailed: true });
  });

  it("gives the tip's sentence, then why Owlery merges nothing, where the base is a branch of the clone or its fetch failed, with git's reason (A6)", () => {
    expect(localBaseSays("release/x")).toBe("The work item's base release/x is a branch of this clone, which Owlery does not move, so Owlery merges nothing into the branch.");
    expect(fetchFailedSays("release/x", "fatal: could not read from remote repository.")).toBe("Owlery merges nothing into the branch, since its fetch of release/x failed: fatal: could not read from remote repository.");
    expect(bringUpOf(reads({ local: true, test: null }))).toEqual({ merges: false, held: `${TIP} ${localBaseSays("release/x")}`, personHold: "local", heldForPerson: true });
    expect(bringUpOf(reads({ fetchFailed: "origin did not answer in 10 seconds", test: null }))).toEqual({ merges: false, held: `${TIP} ${fetchFailedSays("release/x", "origin did not answer in 10 seconds")}`, readFailed: true });
  });

  it("gives the tip's sentence alone where the clone's ref of the base holds no commit the head lacks, and merges nothing (A6)", () => {
    expect(bringUpOf(reads({ lacks: false, test: null }))).toEqual({ merges: false, held: TIP });
    // H2's fifth case comes before its eighth, the merge, whatever a test gave.
    expect(bringUpOf(reads({ lacks: false }))).toEqual({ merges: false, held: TIP });
  });

  it("owes the merge where git can make it, with the tip's sentence until it is made, and none where the test was not asked", () => {
    expect(bringUpOf(reads())).toEqual({ merges: true, held: TIP });
    expect(bringUpOf(reads({ test: null }))).toEqual({ merges: false, held: TIP });
  });

  it("takes the first case that holds in H2's order: the conflict, then no answer, then a local base, then a failed fetch", () => {
    const conflict = { merges: false as const, paths: ["a.txt"] };
    expect(bringUpOf(reads({ test: conflict, local: true, fetchFailed: "gone", lacks: false })).held).toBe(conflictSays("release/x", ["a.txt"]));
    expect(bringUpOf(reads({ test: { merges: null, why: "no" }, local: true, fetchFailed: "gone" })).held).toBe(untestedSays("release/x", "no"));
    expect(bringUpOf(reads({ local: true, fetchFailed: "gone", lacks: false })).held).toBe(`${TIP} ${localBaseSays("release/x")}`);
    expect(bringUpOf(reads({ fetchFailed: "gone", lacks: false }))).toEqual({ merges: false, held: `${TIP} ${fetchFailedSays("release/x", "gone")}`, readFailed: true });
  });
});

/** A holder of a base's turn whose chain rests, whose pull request is open and whose merge the person chose, judged at another work item's read: each case changes one of these. */
const holder = (more: Partial<TurnHolder> = {}): TurnHolder => ({ stands: true, chain: "rested", pullRequest: "open", chosen: true, read: null, ...more });

/** A read of the holder's merge that found it given, cleared and its checks still running: each case changes one of these. */
const waits = { given: true as const, cleared: true, checks: "pending" as const };

describe("the turn of a base, which one work item holds at a time (H4)", () => {
  it("names the work item ahead after the tip's sentence where another holds the base's turn (A11, H2's sixth case)", () => {
    expect(behindSays("release/x", "Brought work")).toBe("Owlery brings one work item of release/x up to its tip at a time, so it merges release/x into this branch after the work item ahead of it, Brought work.");
  });

  it("is kept while the holder's chain runs or rests, and at a read that found its checks still running or none listed yet", () => {
    expect([holder({ chain: "running" }), holder({ chain: null }), holder({ read: waits }), holder({ read: { ...waits, checks: "none" } })].map(turnFreed)).toEqual([false, false, false, false]);
  });

  it("is freed where the holder's pull request reads merged or closed, its chain stopped, it is archived or deleted, or the person's choice no longer gives Owlery its merge (A12)", () => {
    expect([holder({ pullRequest: "merged" }), holder({ pullRequest: "closed" }), holder({ pullRequest: null }), holder({ chain: "stopped" }), holder({ stands: false }), holder({ chosen: false })].map(turnFreed)).toEqual([true, true, true, true, true, true]);
  });

  it("is freed at a read that found the routing or the choice no longer giving Owlery the merge or could not judge it, the inspection not cleared at the head, a check failed, or the checks passed, so the read merges it or holds it (A12)", () => {
    expect([{ given: false as const }, { ...waits, cleared: false }, { ...waits, checks: "failed" as const }, { ...waits, checks: "passed" as const }].map((read) => turnFreed(holder({ read })))).toEqual([true, true, true, true]);
  });

  it("gives each base of each repository a turn of its own, frees every turn of the work item that frees one, and holds none in a new keeper, which reads no stored value (A13, A14)", () => {
    const turns = new BaseTurns();
    turns.take("/a", "release/x", 1);
    turns.take("/a", "release/y", 2);
    turns.take("/b", "release/x", 3);
    expect([turns.holder("/a", "release/x"), turns.holder("/a", "release/y"), turns.holder("/b", "release/x"), turns.holder("/b", "release/y")]).toEqual([1, 2, 3, null]);
    turns.take("/b", "release/y", 1);
    turns.free(1);
    expect([turns.holder("/a", "release/x"), turns.holder("/b", "release/y"), turns.holds(1), turns.holds(2)]).toEqual([null, null, false, true]);
    expect([new BaseTurns().holder("/a", "release/y"), new BaseTurns().holds(2)]).toEqual([null, false]);
  });
});

/** Why each read of a holder in its order passes it over, or null: each at the clock's hour given, with whether another work item asked for the turn after it. */
function reads1903(...given: [found: HolderFound, hour: number, asked?: boolean][]): (PassedWhy | null)[] {
  let kept = NO_READS;
  return given.map(([found, hour, asked = true]) => {
    const { reads, passes } = holderRead(kept, found, hour * 3_600_000, CHECKS_LIMIT_MS);
    kept = { ...reads, asked };
    return passes;
  });
}

describe("the reads of a turn's holder that pass it over (#1903 H1, H2)", () => {
  const none: HolderFound = { is: "none" };
  const unanswered: HolderFound = { is: "unanswered" };
  const running = (head = "a"): HolderFound => ({ is: "running", head });

  it("pass it over at the second in a row that gives nothing to wait for, with no check or no answer in either order, where another work item asked for the turn between the two (H1)", () => {
    expect(reads1903([none, 0], [none, 0])).toEqual([null, "none"]);
    expect(reads1903([unanswered, 0], [unanswered, 0])).toEqual([null, "unanswered"]);
    expect(reads1903([none, 0], [unanswered, 0])).toEqual([null, "unanswered"]);
    expect(reads1903([unanswered, 0], [none, 0])).toEqual([null, "none"]);
    expect(reads1903([none, 0, false], [none, 0, false], [none, 0, true], [none, 0])).toEqual([null, null, null, "none"]);
  });

  it("start that count again at a read that finds the checks running (H1)", () => {
    expect(reads1903([none, 0], [running(), 0], [none, 0], [none, 0])).toEqual([null, null, null, "none"]);
  });

  it("pass it over at a read that finds the checks running six hours or more after the first that did at the same head, whether or not another work item asked, and not before (S8, S9, H2)", () => {
    expect(reads1903([running(), 1, false], [running(), 6.9, false], [running(), 7, false])).toEqual([null, null, "running"]);
  });

  it("start the six hours again at a new head and after a read that finds nothing running, and leave them at a read GitHub did not answer (S9, H2)", () => {
    expect(reads1903([running(), 0], [running("b"), 5], [running("b"), 10.9], [running("b"), 11])).toEqual([null, null, null, "running"]);
    expect(reads1903([running(), 0], [none, 1], [running(), 7], [running(), 13])).toEqual([null, null, null, "running"]);
    expect(reads1903([running(), 0], [unanswered, 3], [running(), 6])).toEqual([null, null, "running"]);
  });
});

describe("the turn of a holder whose merge's end no read has said (#1641 M6)", () => {
  it("is passed over by no number of reads GitHub did not answer, though another work item asked, and counts from none again at the first read that answers", () => {
    const left = { ...NO_READS, unread: true, asked: true };
    expect(holderRead(left, { is: "unanswered" }, 0, CHECKS_LIMIT_MS)).toEqual({ reads: left, passes: null });
    expect(holderRead(left, { is: "none" }, 0, CHECKS_LIMIT_MS)).toEqual({ reads: { ...NO_READS, empty: true }, passes: null });
    expect(holderRead(left, { is: "running", head: "a" }, 5, CHECKS_LIMIT_MS)).toEqual({ reads: { ...NO_READS, running: { head: "a", since: 5 } }, passes: null });
  });
});

describe("the hold of a pull request whose base's turn passed it over (#1903 S10, H3)", () => {
  it("names the base, that the work item no longer holds its turn, why, and that Owlery goes on reading", () => {
    const says = (why: string): string => `Owlery brings one work item of release/x up to its tip at a time, and this one no longer holds that turn, because ${why}. Owlery goes on reading this pull request.`;
    expect(passedOverSays("release/x", "none")).toBe(says("GitHub listed no check for this pull request"));
    expect(passedOverSays("release/x", "unanswered")).toBe(says("GitHub did not answer Owlery for this pull request"));
    expect(passedOverSays("release/x", "running")).toBe(says("Owlery waited six hours for the checks of this pull request and had not read them as ended"));
  });

  it("carries the sentence once after the hold, in place of one another read left, alone where no hold stands, and none once the work item stands passed over no more", () => {
    const [none, running] = [passedOverSays("release/x", "none"), passedOverSays("release/x", "running")];
    expect(heldWith("Held.", "release/x", "none")).toBe(`Held. ${none}`);
    expect(heldWith(`Held. ${none}`, "release/x", "none")).toBe(`Held. ${none}`);
    expect(heldWith(`Held. ${none}`, "release/x", "running")).toBe(`Held. ${running}`);
    expect(heldWith(null, "release/x", "none")).toBe(none);
    expect([heldWith(`Held. ${none}`, "release/x", null), heldWith(none, "release/x", null), heldWith("Held.", "release/x", null), heldWith(null, "release/x", null)]).toEqual(["Held.", null, "Held.", null]);
  });
});

/** What the end of a pull request stage that ended well read of a work item that takes the free turn: each case changes one of these. */
const staged = (more: Partial<StageReads> = {}): StageReads => ({ merge: "Owlery", destination: "open the pull request", remote: true, ahead: false, ...more });

describe("the turn a work item takes at the end of its pull request stage that ended well (#1081 H2)", () => {
  it("is taken where the routing gives Owlery the merge, the stored base is a remote's branch and no other work item holds the turn, the holder's own among them (A1, A7, A10)", () => {
    expect(takesAtStage(staged())).toBe(true);
  });

  it("is taken by none that finds another work item holding the turn (A5, A7)", () => {
    expect(takesAtStage(staged({ ahead: true }))).toBe(false);
  });

  it("is taken by none whose routing does not give Owlery the merge or does not read, or whose stored base is none or a branch of the clone (A14)", () => {
    expect([staged({ merge: "the person" }), staged({ destination: "stop before the pull request" }), staged({ merge: null, destination: null }), staged({ remote: false })].map(takesAtStage)).toEqual([false, false, false, false]);
  });
});
