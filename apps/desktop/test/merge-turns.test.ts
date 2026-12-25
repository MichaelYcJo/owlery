// layer: logic
// The turns of the daemon's merges into one base (`src/daemon/merge-turns.ts`,
// #918's H5): one merge into a base at a time, in the order the turns were
// taken, the work item made first first where several are owed at once. Each
// case takes turns and reads which have settled, after the promises settled
// before it; none starts a command or reads a clock. A merge whose end no
// read has said, which holds the others into its base (#1641's M5), is given
// its read as a function. The watch's and the
// press's turns through a daemon stand in `watch-merge.test.ts`.
import { describe, expect, it } from "vitest";
import { MergeTurns, mergeOrder, unreadSays } from "../src/daemon/merge-turns";

/** Which of the turns have settled `ready`, read once every promise settled so far has run its callbacks. */
async function readied(turns: readonly { ready: Promise<void> }[]): Promise<boolean[]> {
  const settled = turns.map(() => false);
  turns.forEach((turn, index) => void turn.ready.then(() => (settled[index] = true)));
  await new Promise<void>((resolve) => setImmediate(resolve));
  return settled;
}

describe("the turns of the merges into one base (H5)", () => {
  it("readies the first turn of a base at once, and each later turn of that base once every turn before it has ended, in the order they were taken", async () => {
    const turns = new MergeTurns();
    const [first, second, third] = [turns.take("/repo", "release/x"), turns.take("/repo", "release/x"), turns.take("/repo", "release/x")];
    expect(await readied([first, second, third])).toEqual([true, false, false]);
    first.end();
    expect(await readied([second, third])).toEqual([true, false]);
    second.end();
    expect(await readied([third])).toEqual([true]);
    expect([first.base, second.base, third.base]).toEqual(["release/x", "release/x", "release/x"]);
  });

  it("holds no turn of another base, nor of the same base in another repository", async () => {
    const turns = new MergeTurns();
    const held = turns.take("/repo", "release/x");
    expect(await readied([turns.take("/repo", "release/y"), turns.take("/other", "release/x"), turns.take("/repo", "release/x")])).toEqual([true, true, false]);
    held.end();
  });

  it("readies the next turn once the turn before it ended, whichever ended first, and takes an end called twice as one", async () => {
    const turns = new MergeTurns();
    const [first, second, third] = [turns.take("/repo", "main"), turns.take("/repo", "main"), turns.take("/repo", "main")];
    // The second ends before its turn came, as a read that owed no merge does.
    second.end();
    second.end();
    expect(await readied([second, third])).toEqual([false, false]);
    first.end();
    expect(await readied([second, third])).toEqual([true, true]);
  });

  it("keeps a turn taken while an earlier one held the base behind every turn not yet ended, after that earlier one ended", async () => {
    const turns = new MergeTurns();
    const first = turns.take("/repo", "main");
    const second = turns.take("/repo", "main");
    first.end();
    expect(await readied([second])).toEqual([true]);
    // The second still holds the base, so a turn taken now waits for it.
    const third = turns.take("/repo", "main");
    expect(await readied([third])).toEqual([false]);
    second.end();
    expect(await readied([third])).toEqual([true]);
  });

  it("readies a turn taken after every turn of its base ended at once", async () => {
    const turns = new MergeTurns();
    const first = turns.take("/repo", "main");
    first.end();
    await readied([first]);
    expect(await readied([turns.take("/repo", "main")])).toEqual([true]);
  });
});

describe("a merge into a base whose end no read has said (#1641, M5)", () => {
  const X = "https://github.com/owner/project/pull/1";
  const reads = (answers: () => boolean) => {
    const asked: string[] = [];
    return { asked, read: (url: string) => (asked.push(url), answers() ? Promise.resolve() : Promise.reject(new Error("HTTP 502"))) };
  };

  it("holds the merges into its base of its repository alone while GitHub does not answer for its pull request, which each asks first, and holds them no more once one answers", async () => {
    const turns = new MergeTurns();
    const merge = { url: X, of: "release 0.8.0" };
    let answers = false;
    const { asked, read } = reads(() => answers);
    turns.leaveUnread("/repo", "main", merge);
    expect([await turns.unreadInto("/repo", "release/x", read), await turns.unreadInto("/other", "main", read)]).toEqual([null, null]);
    expect(asked).toEqual([]);
    expect([await turns.unreadInto("/repo", "main", read), await turns.unreadInto("/repo", "main", read), asked]).toEqual([merge, merge, [X, X]]);
    answers = true;
    expect([await turns.unreadInto("/repo", "main", read), await turns.unreadInto("/repo", "main", read), asked.length]).toEqual([null, null, 3]);
  });

  it("holds them no more once another read of that pull request answered, which is told the base it held, and an answer for another pull request ends nothing", async () => {
    const turns = new MergeTurns();
    turns.leaveUnread("/repo", "main", { url: X, of: "release 0.8.0" });
    expect([turns.answered("https://github.com/owner/project/pull/2"), turns.answered(X), turns.answered(X)]).toEqual([null, "main", null]);
    expect(await turns.unreadInto("/repo", "main", () => Promise.reject(new Error("not asked")))).toBeNull();
  });

  it("is not held forever where GitHub never answers: the hold ends once the store shows the pull request no more as one that may be open", async () => {
    const turns = new MergeTurns();
    let stands = true;
    turns.leaveUnread("/repo", "main", { url: X, of: 'the work item "First work"', stands: () => stands });
    const { asked, read } = reads(() => false);
    expect(await turns.unreadInto("/repo", "main", read)).not.toBeNull();
    stands = false;
    expect([await turns.unreadInto("/repo", "main", read), await turns.unreadInto("/repo", "main", read), asked.length]).toEqual([null, null, 2]);
  });

  it("is named in the sentence of each merge it holds, with what ends the wait", () => {
    expect(unreadSays("main", { url: X, of: "release 0.8.0" })).toBe("Owlery has not read what became of its merge of release 0.8.0 into main, so it asks no other merge into main until GitHub answers for that pull request.");
    expect(unreadSays("release/x", { url: X, of: 'the work item "First work"', stands: () => true })).toBe('Owlery has not read what became of its merge of the work item "First work" into release/x, so it asks no other merge into release/x until GitHub answers for that pull request or that work item is archived.');
  });
});

describe("the order of the merges owed at once (H5)", () => {
  it("puts the work item with the lowest id first, whatever order they were read in, and changes nothing it was given", () => {
    const owed = [{ id: 12 }, { id: 3 }, { id: 7 }];
    expect(mergeOrder(owed, ({ id }) => id).map(({ id }) => id)).toEqual([3, 7, 12]);
    expect(owed.map(({ id }) => id)).toEqual([12, 3, 7]);
  });
});
