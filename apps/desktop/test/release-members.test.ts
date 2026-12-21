// layer: logic
// Which release a work item belongs to (`src/shared/release-members.ts`,
// #1672's `frame/design.md` H3, scenarios M1 to M3 and M5): the release of
// its repository on its base branch that opened last at or before the work
// item was made, where releases follow each other on one branch. The readers
// of the rule, the hand-over, the frame stage's prompt and the close, stand
// in `daemon-releases.test.ts` and `daemon-release-close.test.ts`.
import { describe, expect, it } from "vitest";
import { type MemberWorkItem, membersOf, releaseOfWorkItem } from "../src/shared/release-members";
import type { Release } from "../src/shared/protocol-release";

/** The 2026-12-21 09:00 of the machine's clock, and a day of it. */
const NOW = new Date(2026, 11, 21, 9).getTime();
const DAY = 86_400_000;

/** A release of the store's form, of repository 1 on `release/next`, opened at `openedAt`. */
const release = (id: number, openedAt: number, more: Partial<Release> = {}): Release => ({
  id,
  repositoryId: 1,
  version: `0.${String(id)}.0`,
  branch: "release/next",
  remote: "origin",
  defaultBranch: "main",
  cutFrom: null,
  milestone: null,
  issues: [7],
  versionMove: 7,
  order: "",
  answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "w", at: 0 }, releaseMerge: { by: "person", words: "r", at: 0 } },
  request: null,
  state: "open",
  stopped: null,
  openedAt,
  close: null,
  proposal: null,
  numberTaken: null,
  ...more,
});

/** A work item made at `createdAt` from the base branch `baseBranch`. */
const made = (createdAt: number, baseBranch: string | null = "origin/release/next"): MemberWorkItem => ({ baseBranch, createdAt });

describe("the release a work item belongs to", () => {
  it("is, of two releases that follow each other on one branch, the one opened last at or before the work item was made, and none before the first opened (M1, M5)", () => {
    const first = release(1, NOW - 2 * DAY, { state: "closed" });
    const second = release(2, NOW - DAY);
    const releases = [first, second];
    expect([made(NOW), made(NOW - DAY), made(NOW - DAY - 1), made(NOW - 2 * DAY), made(NOW - 2 * DAY - 1)].map((item) => releaseOfWorkItem(releases, 1, item)?.id ?? null)).toEqual([2, 2, 1, 1, null]);
    // The order the store holds the releases in does not decide.
    expect(releaseOfWorkItem([second, first], 1, made(NOW))?.id).toBe(2);
  });

  it("is none for another base branch, another repository or no base branch, and reads a base with a remote's name and one without alike (M2)", () => {
    const releases = [release(1, NOW - DAY), release(2, NOW - DAY, { repositoryId: 2, branch: "release/v0.8.0" })];
    expect(["origin/release/next", "upstream/release/next", "release/next"].map((base) => releaseOfWorkItem(releases, 1, made(NOW, base))?.id ?? null)).toEqual([1, 1, 1]);
    expect([made(NOW, "main"), made(NOW, null), made(NOW, "origin/release/v0.8.0")].map((item) => releaseOfWorkItem(releases, 1, item))).toEqual([null, null, null]);
    expect(releaseOfWorkItem(releases, 3, made(NOW))).toBeNull();
    expect(releaseOfWorkItem(releases, 2, made(NOW, "origin/release/v0.8.0"))?.id).toBe(2);
  });

  it("is, of two releases opened at one clock reading, the one with the higher id (M3)", () => {
    expect(releaseOfWorkItem([release(4, NOW - DAY), release(3, NOW - DAY)], 1, made(NOW))?.id).toBe(4);
    expect(releaseOfWorkItem([release(3, NOW - DAY), release(4, NOW - DAY)], 1, made(NOW))?.id).toBe(4);
  });

  it("gives each release its own work items of a list, in the list's order, and none to a release no item belongs to (M1)", () => {
    const first = release(1, NOW - 2 * DAY, { state: "closed" });
    const second = release(2, NOW - DAY);
    const entries = [
      { repository: { id: 1 }, item: made(NOW - 2 * DAY + 1) },
      { repository: { id: 1 }, item: made(NOW) },
      { repository: { id: 2 }, item: made(NOW) },
      { repository: { id: 1 }, item: made(NOW - DAY + 1) },
    ];
    expect(membersOf(first, [first, second], entries)).toEqual([entries[0]]);
    expect(membersOf(second, [first, second], entries)).toEqual([entries[1], entries[3]]);
    expect(membersOf(release(5, NOW + DAY), [first, second], entries)).toEqual([]);
  });
});
