// layer: logic
// Which requests for changes stand on a pull request, from its reviews alone
// (`src/shared/changes-requested.ts`, H3 of #1359), as GitHub reads a
// reviewer's standing opinion, and the phrase that names their authors.
import { describe, expect, it } from "vitest";
import { authorsSaid, changesRequested, type ReviewRead } from "../src/shared/changes-requested";

/** A review of the author, saying what is given, at minute `minute` of 2026-12-17 at 10:00, with the id given or the minute's. */
const review = (author: string | null, says: string | null, minute: number, id = minute): ReviewRead => ({ author, review: says, written: `2026-12-17T10:${String(minute).padStart(2, "0")}:00Z`, id });

describe("which requests for changes stand (H3)", () => {
  it("stands for a login whose latest review that approves or requests changes requests them, and a later approval of that login takes it away (S1, S2)", () => {
    expect(changesRequested([review("dana", "changes-requested", 1)])).toEqual(["dana"]);
    expect(changesRequested([review("dana", "changes-requested", 1), review("dana", "approved", 2)])).toEqual([]);
    expect(changesRequested([review("dana", "approved", 1), review("dana", "changes-requested", 2)])).toEqual(["dana"]);
    expect(changesRequested([])).toEqual([]);
  });

  it("counts a review that only comments, a dismissed one, a pending one and one in any other state as none, so a later comment keeps the request and a dismissed one leaves it out (S3, S4)", () => {
    for (const later of ["commented", "dismissed", "pending", null, "CHANGES_REQUESTED"]) expect(changesRequested([review("dana", "changes-requested", 1), review("dana", later, 2)]), String(later)).toEqual(["dana"]);
    // GitHub reads a dismissed request in its state DISMISSED, so the reviews hold no request of the login, and an approval before it stands as its opinion.
    expect(changesRequested([review("dana", "approved", 1), review("dana", "dismissed", 2)])).toEqual([]);
    expect(changesRequested([review("dana", "commented", 1), review("dana", "dismissed", 2)])).toEqual([]);
  });

  it("reads each login apart and names the authors oldest first by the time of the request that stands, whatever order the reviews come in (S5)", () => {
    expect(changesRequested([review("dana", "changes-requested", 1), review("lee", "approved", 2)])).toEqual(["dana"]);
    expect(changesRequested([review("dana", "changes-requested", 1), review("lee", "changes-requested", 2), review("dana", "approved", 3)])).toEqual(["lee"]);
    expect(changesRequested([review("lee", "changes-requested", 4), review("kim", "changes-requested", 2), review("dana", "changes-requested", 3), review("kim", "commented", 5)])).toEqual(["kim", "dana", "lee"]);
    // A request standing at a later time than another login's earlier one comes after it, though that login's newest review came later.
    expect(changesRequested([review("dana", "changes-requested", 3), review("lee", "changes-requested", 1), review("lee", "commented", 9)])).toEqual(["lee", "dana"]);
  });

  it("orders two reviews of one time by GitHub's id, for a login's latest opinion and for the order of the authors", () => {
    expect(changesRequested([review("dana", "approved", 1, 8), review("dana", "changes-requested", 1, 7)])).toEqual([]);
    expect(changesRequested([review("dana", "changes-requested", 1, 8), review("dana", "approved", 1, 7)])).toEqual(["dana"]);
    expect(changesRequested([review("lee", "changes-requested", 1, 8), review("dana", "changes-requested", 1, 7)])).toEqual(["dana", "lee"]);
  });

  it("reads a review GitHub gives no login for as an author of its own: its request stands, named null, and another review with no login that approves does not take it away (S6)", () => {
    expect(changesRequested([review(null, "changes-requested", 1), review(null, "approved", 2)])).toEqual([null]);
    expect(changesRequested([review(null, "changes-requested", 1), review(null, "changes-requested", 2), review("dana", "changes-requested", 3)])).toEqual([null, null, "dana"]);
    expect(changesRequested([review(null, "approved", 1)])).toEqual([]);
  });

  it("counts every login, a bot's and the person's own among them, which the reviews read does not tell apart (S7, Q1's default)", () => {
    expect(changesRequested([review("copilot-pull-request-reviewer", "changes-requested", 1), review("person", "changes-requested", 2)])).toEqual(["copilot-pull-request-reviewer", "person"]);
  });

  it("reads the window's stored comment events, whose comments on the diff and in the conversation say no review and count as none", () => {
    const events = [{ ...review("dana", null, 1), kind: "line" }, { ...review("dana", "changes-requested", 2), kind: "review" }, { ...review("dana", null, 3), kind: "conversation" }];
    expect(changesRequested(events)).toEqual(["dana"]);
  });
});

describe("the phrase that names the authors", () => {
  it("names one author, joins two with and, more with commas and a last and, and names an author with no login a deleted account", () => {
    expect([authorsSaid(["dana"]), authorsSaid(["dana", "lee"]), authorsSaid(["dana", "lee", "kim"]), authorsSaid([null]), authorsSaid(["dana", null]), authorsSaid([])]).toEqual(["dana", "dana and lee", "dana, lee and kim", "a deleted account", "dana and a deleted account", ""]);
  });
});
