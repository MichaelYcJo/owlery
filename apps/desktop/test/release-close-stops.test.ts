// layer: logic
// What a judgment of a release's close says of a wait and which kept stop a
// read that failed ends (`src/daemon/release-close-stops.ts`), and the words
// and the stored form of each stop (`src/shared/release-stops.ts`, H3 of
// #2016). The judgments that name each stop stand in `release-close.test.ts`,
// `release-settle.test.ts`, `release-merge.test.ts` and
// `release-close-github.test.ts`, and a daemon's close that keeps them in
// `daemon-release-close-stops.test.ts`.
import { describe, expect, it } from "vitest";
import { closeWait, type Learnt, stopOver, waitOf } from "../src/daemon/release-close-stops";
import type { ReleaseStopKind } from "../src/shared/protocol-release";
import { RELEASE_STOPS, releaseStopOf } from "../src/shared/release-stops";

const HEAD = "1".repeat(40);
const TIP = "2".repeat(40);

describe("the wait of a release's close", () => {
  it("is the person's with a stop where it names a kind, the person's alone, a failed read's, or its own", () => {
    expect(closeWait("x", "check", HEAD)).toEqual({ says: "x", heldForPerson: true, stops: { is: "check", at: HEAD } });
    expect(closeWait("x", "person", HEAD)).toEqual({ says: "x", heldForPerson: true });
    expect(closeWait("x", "read", HEAD)).toEqual({ says: "x", readFailed: true });
    expect(closeWait("x", "itself", HEAD)).toEqual({ says: "x" });
  });

  it("is taken alone from an answer that holds more", () => {
    const wait = { says: "x", heldForPerson: true, stops: { is: "merge", at: HEAD }, undecided: true } as const;
    expect(waitOf({ ...wait, owed: false } as typeof wait)).toEqual(wait);
    expect(waitOf({ says: "x", readFailed: true, unlisted: "inspection" } as { says: string; readFailed: true })).toEqual({ says: "x", readFailed: true });
  });
});

describe("whether a read that failed ended a kept stop", () => {
  const KINDS = Object.keys(RELEASE_STOPS) as ReleaseStopKind[];
  /** The kinds whose stop at `HEAD` is over by what a read learnt. */
  const over = (learnt: Learnt, at = HEAD): ReleaseStopKind[] => KINDS.filter((is) => stopOver({ is, at }, learnt));

  it("leaves every stop where the read came to nothing, or found the pull request's head alone", () => {
    expect(over({})).toEqual([]);
    expect(over({ head: TIP })).toEqual([]);
  });

  it("ends the settle's where the close was owed, and with it a stop at another head than the pull request's", () => {
    expect(over({ owed: true, head: HEAD })).toEqual(["settle"]);
    expect(over({ owed: true, head: HEAD }, TIP)).toEqual(["merge", "changes", "check", "held", "settle"]);
  });

  it("ends each stop but the merge's own where Owlery asked for the merge", () => {
    expect(over({ asked: true, owed: true, head: HEAD })).toEqual(["changes", "check", "held", "settle"]);
  });

  it("ends each stop but the tag's and the hour's where the pull request merged", () => {
    expect(over({ merged: true })).toEqual(["merge", "changes", "check", "held", "settle"]);
  });
});

describe("the words and the stored form of a stop", () => {
  it("has the words of H3 for each kind", () => {
    expect(RELEASE_STOPS).toEqual({
      merge: "GitHub did not merge the pull request",
      changes: "A review requests changes",
      check: "A check stops the merge",
      held: "The pull request waits for you",
      settle: "The settle waits for you",
      tag: "The release's tag stands on another commit",
      unread: "For an hour Owlery could not read the release's close",
    });
  });

  it("reads a stop of a known kind with its mark, without what else the store holds beside them, and no other value", () => {
    expect(releaseStopOf({ is: "tag", at: HEAD, more: 1 })).toEqual({ is: "tag", at: HEAD });
    for (const value of [undefined, null, "tag", { is: "constructor", at: HEAD }, { is: "tag" }, { is: "tag", at: 1 }]) expect(releaseStopOf(value), JSON.stringify(value)).toBeUndefined();
  });
});
