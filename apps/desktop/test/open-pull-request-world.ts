// A world whose work items store an open pull request, and what the stand-in
// for `gh` answers for one with the checks a case gives, for the cases that
// follow a pull request through the daemon's watch with no window connected.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { PullRequest } from "../src/shared/protocol-github";
import { PULL_REQUEST_URL, pullRequestUrl, type StandingWorld, tellsPullRequestOf } from "./chain-run";
import { head } from "./chain-work-item";
import { writeStore } from "./repositories";

/** Has the store of a world hold an open pull request of its own, whose checks run, for each of its first `count` work items, and its stand-in for `gh` answer each with that work item's head. */
export function withPullRequest(built: StandingWorld, count = 1): StandingWorld {
  writeStore(built.runDir, built.made.repo, built.workItems);
  const file = join(built.runDir, "repositories.json");
  const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { worktree: string; pullRequest: PullRequest | null }[] }[] };
  for (const [index, item] of stored.repositories[0]!.workItems.slice(0, count).entries()) {
    const at = head(item.worktree);
    const number = index + 1;
    tellsPullRequestOf(built.gh, number, item.worktree);
    item.pullRequest = { number, url: pullRequestUrl(number), state: "open", head: at, pushed: at, checks: "pending", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
  }
  writeFileSync(file, JSON.stringify(stored));
  return built;
}

/** A check as GitHub lists it: its name and its conclusion, or null while it runs. */
export type Check = readonly [name: string, conclusion: "SUCCESS" | "FAILURE" | null];

/** What `gh pr view` prints for that pull request, open at the head given, with the checks given. */
export const viewWith = (at: string, checks: readonly Check[]): string =>
  JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: checks.map(([name, conclusion]) => ({ __typename: "CheckRun", name, status: conclusion === null ? "IN_PROGRESS" : "COMPLETED", conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "check" })) });
