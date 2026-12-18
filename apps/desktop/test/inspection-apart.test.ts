// layer: logic
// Whether the daemon's reading of a work item's inspection and GitHub's check
// `inspection` stand apart at its pull request's head, and the sentence a
// view's foot says of it (`src/renderer/view/inspection-apart.ts`, #1387
// S1 to S5, S7 and S9), from the values the daemon sends alone. The foot that
// draws the sentence in the built app stands in
// `pull-request-comments-view.test.ts`.
import { describe, expect, it } from "vitest";
import { checkFailedSays, inspectionApartSays } from "../src/renderer/view/inspection-apart";
import type { FailedCheck, PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const HEAD = "3f2a9c1e5b7d9f01a2c4e6f8091b3d5f7a9c1e3b";
const POSTED = "https://github.com/owner/project/runs/153371347421";
const TITLE = "Inspection of the Owl Chain lapsed: a commit landed after b61c80d";
/** The failed-check event of `inspection` at the head, its output read with the title given, at the address given. */
const event = (title: FailedCheck["title"], link = POSTED, more: Partial<FailedCheck> = {}): FailedCheck => ({ name: "inspection", link, head: HEAD, since: 5, output: "kept", ...(title === undefined ? {} : { title }), ...more });
/** A work item whose branch's head the daemon read cleared at HEAD, whose open pull request's head on GitHub is HEAD, and whose last read found the newest run of `inspection` failed at POSTED, with the events given. */
const apart = (events: FailedCheck[] = [event(TITLE)], pullRequest: Partial<PullRequest> = {}, item: Partial<WorkItem> = {}): WorkItem => ({
  ...LOGIN,
  inspection: { state: "cleared", commit: HEAD, why: null },
  branchHead: HEAD,
  pullRequest: { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: HEAD, pushed: HEAD, checks: "failed", list: [{ name: "inspection", state: "failed", link: POSTED }], listCount: 1, readAt: 1, failure: null, failedChecks: events, inspectionCheck: { state: "failed", link: POSTED }, ...pullRequest },
  ...item,
});
const NO_TITLE = `The check "inspection" failed on GitHub at the pull request's head, and Owlery holds no title of that run.`;

describe("the sentence of GitHub's check inspection at a cleared head", () => {
  it("names the check, says it failed on GitHub at the pull request's head, and gives the title GitHub gave that run (S1)", () => {
    expect(inspectionApartSays(apart())).toBe(`The check "inspection" failed on GitHub at the pull request's head: ${TITLE}`);
    expect(checkFailedSays(null)).toBe(NO_TITLE);
  });

  it("says Owlery holds no title where the event's output is unread, its title is null, empty or absent, its event stands at another address than the newest run's or at another head, or no event stands (S2)", () => {
    for (const events of [[event(undefined, POSTED, { output: "unread" })], [event(null)], [event("  ")], [event(undefined)], [event(TITLE, "https://github.com/owner/project/runs/1")], [event(TITLE, POSTED, { head: "b".repeat(40) })], [event(TITLE, POSTED, { name: "records" })], []]) expect(inspectionApartSays(apart(events)), JSON.stringify(events)).toBe(NO_TITLE);
    expect(inspectionApartSays(apart(undefined, { failedChecks: undefined }))).toBe(NO_TITLE);
  });

  it("says nothing where only one answer stands or both say the same: a lapsed inspection, none, no reading of the branch, a run that passed, is pending, neutral or skipped, no run read, a merged or closed pull request, or none (S3)", () => {
    const silent: WorkItem[] = [
      apart(undefined, undefined, { inspection: { state: "lapsed", commit: HEAD, why: "A commit landed after it." } }),
      apart(undefined, undefined, { inspection: null }),
      apart(undefined, undefined, { inspection: undefined }),
      ...(["passed", "pending", "neutral", "skipped"] as const).map((state) => apart(undefined, { inspectionCheck: { state, link: POSTED } })),
      apart(undefined, { inspectionCheck: undefined }),
      apart(undefined, { state: "merged" }),
      apart(undefined, { state: "closed" }),
      apart(undefined, undefined, { pullRequest: null }),
    ];
    for (const workItem of silent) expect(inspectionApartSays(workItem), JSON.stringify([workItem.inspection, workItem.pullRequest?.state, workItem.pullRequest?.inspectionCheck])).toBeNull();
  });

  it("says nothing where the branch's head the daemon read is not the pull request's head on GitHub, or the daemon sends no head of the branch (S4)", () => {
    expect(inspectionApartSays(apart(undefined, undefined, { branchHead: "c".repeat(40) }))).toBeNull();
    expect(inspectionApartSays(apart(undefined, { head: "c".repeat(40) }))).toBeNull();
    expect(inspectionApartSays(apart(undefined, undefined, { branchHead: undefined }))).toBeNull();
  });

  it("follows the newest run the read stored: a later run that passed takes the sentence away, and a later run that failed at another address names no title until its own output is read (S5, S7)", () => {
    expect(inspectionApartSays(apart([event(TITLE)], { inspectionCheck: { state: "passed", link: "https://github.com/owner/project/runs/2" } }))).toBeNull();
    const later = "https://github.com/owner/project/runs/2";
    expect(inspectionApartSays(apart([event(undefined, later, { output: "unread" })], { inspectionCheck: { state: "failed", link: later } }))).toBe(NO_TITLE);
    expect(inspectionApartSays(apart([event("Inspection of the Owl Chain lapsed: a later refusal", later)], { inspectionCheck: { state: "failed", link: later } }))).toBe(`The check "inspection" failed on GitHub at the pull request's head: Inspection of the Owl Chain lapsed: a later refusal`);
  });

  it("stands on the stored fields of a read that failed after them, which keeps the facts of the read before (S9)", () => {
    expect(inspectionApartSays(apart(undefined, { failure: "gh pr view failed: HTTP 502" }))).toBe(`The check "inspection" failed on GitHub at the pull request's head: ${TITLE}`);
  });
});
