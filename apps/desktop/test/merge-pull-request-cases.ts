// What the files of the press of "Merge" share: the cleanups of their cases
// and the `afterEach` that runs them, the world of the cleared work item, and
// a daemon that stores that work item with an open pull request and a client
// of it. A file that imports this module has its `afterEach` stand in that
// file.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { PullRequest } from "../src/shared/protocol-github";
import { PULL_REQUEST_URL, client, standing, stageWorld } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { writeStore } from "./repositories";
import { sharedWorld } from "./worlds";

export const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its chain was cleared, built once for a run and shared by its files (`worlds.ts#sharedWorld`). */
const clearedWork = sharedWorld("chain-run.ts", stageWorld, "cleared");

/**
 * The cleared work item, stored by a daemon with an open pull request at
 * its branch's head into `main`, the repository's default branch, with the
 * fields `stored` gives and the work item's fields `item` gives, after
 * `before` changed its worktree, and a client connected to that daemon once the
 * watch's read at the client's hello has called `gh`. The watch reads again
 * after a minute alone.
 */
export async function pressing(stored: (at: string) => Partial<PullRequest> = () => ({}), more: Partial<DaemonOptions> = {}, item: Record<string, unknown> = {}, before: (worktree: string) => void = () => undefined) {
  // The watch reads no pull request of an archived work item, nor reaches a gh where none stands.
  const watched = item.archivedAt === undefined && !("gh" in more);
  const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork });
  await stood.d.close();
  const a = stood.workItems[0]!;
  const at = head(a.worktree);
  const file = join(stood.runDir, "repositories.json");
  // A daemon that changed nothing wrote no store of its own, and reads the work items `standing` listed.
  if (!existsSync(file)) writeStore(stood.runDir, stood.made.repo, stood.workItems);
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, ...stored(at) };
  const [repository] = store.repositories;
  repository!.workItems[0] = { ...repository!.workItems[0], pullRequest, ...item };
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  before(a.worktree);
  const started = await stood.start({ prPollMs: 60_000, prRestPollMs: 60_000, ...more });
  const c = await client(started, cleanups);
  await c.message("ready");
  const { gh } = stood;
  if (watched) await c.until(() => (gh.calls().length > 0 ? true : undefined));
  /** Sends a press of "Merge", and gives the daemon's answer. */
  const press = (requestId: number, workItemId = a.id) => c.asked({ type: "mergePullRequest", requestId, workItemId });
  return { ...stood, ...started, a, at, c, gh, press, file };
}
