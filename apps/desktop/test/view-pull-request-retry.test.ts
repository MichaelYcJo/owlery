// layer: logic
// The words of the control that retries a work item's stopped pull request
// stage (`src/renderer/view/pull-request-retry.ts`, #1374): whether it stands,
// its sentence with the stage's failure and the cleared commit, the label
// while a press is under way, and the daemon's refusal of a press, an earlier
// build's among them.
import { describe, expect, it } from "vitest";
import { pullRequestRetryShown } from "../src/renderer/view/pull-request-retry";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const CLEARED = "c".repeat(40);
const IDLE = { pressing: false, answer: null };
/** The failed pull request stage, with the failure given. */
const failed = (failure: string | null): ChainStage => ({ kind: "pull-request", round: 1, state: "failed", failure, startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null });
/** A chain stopped at the failed pull request stage given. */
const stopped = (stage: ChainStage): Chain => ({ state: "stopped", says: "", stages: [stage], since: 2 });
/** LOGIN cleared at its head, with its chain stopped where its pull request stage failed with `gh pr edit`'s refusal, and the values given. */
const item = (fields: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, inspection: { state: "cleared", commit: CLEARED, why: null }, pullRequest: null, archivedAt: null, chain: stopped(failed("gh pr edit exited with code 1: GraphQL: Resource not accessible by integration (updatePullRequest)")), ...fields });

describe("the control that retries a stopped pull request stage", () => {
  it("offers Retry pull request where the chain stopped at its failed pull request stage, saying the stage's failure and the cleared commit a press runs it again at (S1, S2)", () => {
    expect(pullRequestRetryShown(item(), IDLE)).toEqual({ label: "Retry pull request", enabled: true, says: "The pull request stage stopped where it failed (gh pr edit exited with code 1: GraphQL: Resource not accessible by integration (updatePullRequest)), and a press runs it again at the cleared commit `ccccccc`.", answer: "" });
    expect(pullRequestRetryShown(item({ chain: stopped(failed("git push to origin failed: refused.")) }), IDLE)?.says).toBe("The pull request stage stopped where it failed (git push to origin failed: refused), and a press runs it again at the cleared commit `ccccccc`.");
    expect(pullRequestRetryShown(item({ chain: stopped(failed(null)) }), IDLE)?.says).toBe("The pull request stage stopped where it failed, and a press runs it again at the cleared commit `ccccccc`.");
  });

  it("stands nowhere the work item offers no retry: a running chain, a stage that finished, a lapsed inspection, a merged pull request (S3)", () => {
    const merged = { number: 7, url: "https://github.com/owner/project/pull/7", state: "merged" as const, head: CLEARED, pushed: CLEARED, checks: "none" as const, list: [], listCount: 0, readAt: 1, failure: null };
    for (const fields of [{ chain: { ...stopped(failed("no")), state: "running" as const } }, { chain: stopped({ ...failed(null), state: "finished" }) }, { inspection: { state: "lapsed" as const, commit: CLEARED, why: null } }, { pullRequest: merged }]) {
      expect(pullRequestRetryShown(item(fields), IDLE), JSON.stringify(fields)).toBeNull();
    }
  });

  it("turns the button off while its press is under way, and shows the daemon's refusal under it and the window's own sentence for a daemon of an earlier build (S4, S9)", () => {
    expect(pullRequestRetryShown(item(), { pressing: true, answer: null })).toMatchObject({ label: "Retrying…", enabled: false, answer: "" });
    const refusal = "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first.";
    expect(pullRequestRetryShown(item(), { pressing: false, answer: refusal })).toMatchObject({ label: "Retry pull request", enabled: true, answer: refusal });
    expect(pullRequestRetryShown(item(), { pressing: false, answer: UNKNOWN_REQUEST_SAYS })?.answer).toBe(UNKNOWN_REQUEST_SAYS);
  });
});
