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
import { CASE_MS } from "./waits";
import { world } from "./worlds";

export const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its chain was cleared, built once for the file that imports this module. */
const clearedWork = world(() => stageWorld("cleared"));

/**
 * The cleared work item, stored by a daemon with an open pull request at
 * its branch's head into `main`, the repository's default branch, with the
 * fields `stored` gives and the work item's fields `item` gives, after
 * `before` changed its worktree, and a client connected to that daemon once
 * the daemon has answered the client's `readLists` with `done`: the watch's
 * reads that the daemon's start and the client's hello made due have ended, so
 * none is under way or due while a case counts the calls of `gh`. The watch
 * reads again only after the case limit, `CASE_MS`, has passed alone: its
 * intervals are that limit, so the read that ended before the helper returned
 * puts the next timed read past the end of any case that began before it, and
 * a case that counts calls cannot count the watch's read. The helper sends its
 * `readLists` under the request id 900, which no case of the press's files
 * uses, and its daemon waits for the reads up to the case limit, longer than
 * the helper waits for the answer.
 */
export async function pressing(stored: (at: string) => Partial<PullRequest> = () => ({}), more: Partial<DaemonOptions> = {}, item: Record<string, unknown> = {}, before: (worktree: string) => void = () => undefined, from: typeof clearedWork = clearedWork) {
  const stood = await standing(cleanups, ["Cleared work"], { world: from });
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
  stood.gh.pullRequestOf(pullRequest.number, a.worktree);
  before(a.worktree);
  const started = await stood.start({ prPollMs: CASE_MS, prRestPollMs: CASE_MS, listsWaitMs: CASE_MS, ...more });
  const c = await client(started, cleanups);
  await c.message("ready");
  const { gh } = stood;
  // `done` is the daemon's sign that the turn of the watch this request made due has ended, whether the hello's read came during the first read or after it.
  const lists = await c.asked({ type: "readLists", requestId: 900 });
  if (lists.type !== "done") throw new Error(`the daemon did not read the work items again: ${"message" in lists ? lists.message : lists.type}`);
  /** Sends a press of "Merge", and gives the daemon's answer. */
  const press = (requestId: number, workItemId = a.id) => c.asked({ type: "mergePullRequest", requestId, workItemId });
  return { ...stood, ...started, a, at, c, gh, press, file };
}
