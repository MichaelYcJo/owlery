// What the cases of `repositories.test.ts` and `repositories-file.test.ts`
// share: a run directory each case removes, the fields a creation hands the
// store, what a work item and a repository hold before anything is set, and
// the store's file as a case reads it. Each file drains `cleanups` after
// each of its cases.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { WorktreeSetup } from "../src/shared/protocol-work-item";

export const cleanups: (() => void)[] = [];

export function runDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "owlery-run-"));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** What a creation hands the store: the repository's folder, and the work item's own fields. */
export const PLACE = { title: "Fix the login bug", repo: "/r/project", branch: "owlery/fix-the-login-bug", ownsBranch: true, worktree: "/w/project/fix-the-login-bug", baseCommit: "c".repeat(40), baseBranch: "main" };
export const { repo: _repo, ...OWN } = PLACE;
/** What a work item holds of the fields set after its creation, by a person, by its setup, by its chain or by its pull request stage, before any is set, and of the route, the request and the ports of a creation that carried none. */
export const UNSET = { pinned: false, muted: false, groupId: null, archivedAt: null, setup: null, chain: null, pullRequest: null, accountId: null, worktreeSize: null, route: null, request: null, routeChange: null, ports: null };
/** What a repository holds of the fields a person sets, before any is set. */
export const PLAIN = { name: null, icon: null, defaultBase: null, hidden: false, groups: [], accountId: null, personMerges: null };
/** The setup of a work item's worktree, as the daemon records one that ended. */
export const SETUP: WorktreeSetup = { copied: [".env"], copiedCount: 1, failedCopies: [{ path: ".env.secret", why: "EACCES: permission denied" }], command: "pnpm install\n", paneId: 3, state: "failed", exitCode: 0, failure: null, startedAt: 1, endedAt: 2 };

/** The repositories `repositories.json` holds, and the counts beside them: the next id of a work item, of a repository, of a group and of a request. */
export const whole = (dir: string): { repositories: unknown; nextWorkItemId: unknown; nextRepositoryId: unknown; nextGroupId: unknown; nextRequestId: unknown } => JSON.parse(readFileSync(join(dir, "repositories.json"), "utf8"));
export const file = (dir: string): unknown => whole(dir).repositories;
export const counts = (dir: string): unknown[] => [whole(dir).nextWorkItemId, whole(dir).nextRepositoryId, whole(dir).nextGroupId];
