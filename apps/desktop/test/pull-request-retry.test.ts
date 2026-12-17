// layer: logic
// Whether a work item offers its pull request stage again, a press of
// "Retry pull request" (`shared/pull-request-retry.ts`, #1374 H2), and the
// sentence a press is refused with where it does not, read from the values of
// the work item as the daemon sends it, which the daemon reads at a press and
// the window to draw the control.
import { describe, expect, it } from "vitest";
import { NO_STAGE_TO_RETRY, pullRequestRetry } from "../src/shared/pull-request-retry";
import type { Chain, ChainStage, Inspection } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const COMMIT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
const CLEARED: Inspection = { state: "cleared", commit: COMMIT, why: null };
const LAPSED: Inspection = { state: "lapsed", commit: COMMIT, why: null };
const pullRequest = (state: PullRequest["state"]): PullRequest => ({ number: 7, url: "https://github.com/owner/project/pull/7", state, head: COMMIT, pushed: COMMIT, checks: "none", list: [], listCount: 0, readAt: 1, failure: null });
/** A stage of the kind and state given. */
const stage = (kind: ChainStage["kind"], state: ChainStage["state"]): ChainStage => ({ kind, round: 1, state, failure: state === "failed" ? "gh pr edit exited with code 1: no" : null, startedAt: 1, endedAt: state === "working" ? null : 2, headlessId: null, refusals: 0, gate: null });
/** A chain in the state given whose stages end with those given. */
const chain = (state: Chain["state"], ...stages: ChainStage[]): Chain => ({ state, says: "", stages: [stage("inspection", "finished"), ...stages], since: 1 });
/** The chain the offer stands for: stopped where its pull request stage failed. */
const STOPPED = chain("stopped", stage("pull-request", "failed"));
/** The work item `LOGIN` on a branch the daemon read, cleared at its head, with its chain stopped at its failed pull request stage, and the values given. */
const item = (more: Partial<WorkItem>): WorkItem => ({ ...LOGIN, inspection: CLEARED, pullRequest: null, chain: STOPPED, archivedAt: null, ...more });

describe("whether a work item offers its pull request stage again", () => {
  it("offers the stage again at the cleared commit where the chain stopped at its failed pull request stage, with no pull request, an open one or a closed one (S1, S2)", () => {
    for (const stored of [null, pullRequest("open"), pullRequest("closed")]) expect(pullRequestRetry(item({ pullRequest: stored })), String(stored?.state)).toEqual({ commit: COMMIT });
  });

  it("offers nothing, with a sentence that says why, where the work item is archived, has no branch, the daemon read no branch, its pull request merged, its chain runs, its chain did not stop at a failed pull request stage, or its head holds no cleared inspection (S3)", () => {
    const refused = (more: Partial<WorkItem>): string => {
      const offer = pullRequestRetry(item(more));
      return "refused" in offer ? offer.refused : `offered ${offer.commit}`;
    };
    expect(refused({ archivedAt: 5 })).toBe("The work item is archived, so its pull request stage does not run again.");
    expect(refused({ branch: null })).toBe("The work item has no branch, so it has no pull request stage to run again.");
    const { inspection: _read, ...unread } = item({});
    expect(pullRequestRetry(unread)).toEqual({ refused: "Owlery has not read the work item's branch yet, so it offers no retry of the pull request stage." });
    expect(refused({ pullRequest: pullRequest("merged") })).toBe("The work item's pull request #7 merged, so no step of its route is left to run.");
    expect(refused({ chain: chain("running", stage("pull-request", "failed"), stage("pull-request", "working")) })).toBe("The work item's chain is running already.");
    for (const other of [null, chain("rested", stage("pull-request", "failed")), chain("parked", stage("pull-request", "failed")), chain("stopped", stage("pull-request", "finished")), chain("stopped", stage("gate", "failed")), chain("stopped", stage("pull-request", "failed"), stage("round", "failed")), chain("stopped")]) {
      expect(refused({ chain: other }), JSON.stringify(other)).toBe(NO_STAGE_TO_RETRY);
    }
    const notCleared = "The work item's inspection is not cleared at its branch's head, so its pull request stage does not run again.";
    expect([refused({ inspection: null }), refused({ inspection: LAPSED })]).toEqual([notCleared, notCleared]);
  });
});
