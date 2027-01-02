// What the cases of a daemon with no client that waits for the merges a person
// gave Owlery share (`daemon-stay-merge.test.ts` and
// `daemon-stay-limit.test.ts`, #2049): the options of a daemon that asks to
// exit after a short wait, the wait for its merges before its client leaves,
// and what its store holds of the pull requests.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { IdleCause, Wait } from "../src/daemon/stay";
import type { PullRequest } from "../src/shared/protocol-github";
import type { client, standing } from "./chain-run";
import { untilStored } from "./chain-stages";
import { NOW } from "./chain-work-item";
import { until } from "./waits";

/** The idle wait of the daemons here. */
const IDLE = 50;
/** What a case lets pass for an exit that must not come: many idle waits. */
export const NO_EXIT = 600;
/** A time between two reads of a pull request that no case reaches, so the only reads are the ones something asks for. */
export const NO_READ = 600_000;
/** The answer that says a workflow run of the head has not ended, though every check of the pull request passed, so the merge waits for the run, which counts as a check that runs (#2128). */
export const RUNS = JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status: "in_progress", conclusion: null, run_started_at: "2026-12-16T10:00:00Z" }] });

/** The options of a daemon whose clock the case moves, and `exits`, why it asked to exit, each time. */
export function staying(more: Partial<DaemonOptions> = {}) {
  const exits: IdleCause[] = [];
  const clock = { now: NOW };
  return { exits, clock, options: { prPollMs: 50, prRestPollMs: 50, idleExitMs: IDLE, onIdle: (cause: IdleCause) => void exits.push(cause), now: () => clock.now, ...more } satisfies Partial<DaemonOptions> };
}
/** A daemon with its one client and its run folder. */
export type Run = { d: Awaited<ReturnType<typeof standing>>["d"]; c: Awaited<ReturnType<typeof client>>; runDir: string };
/** What the daemon's watch waits for now. */
export const waits = ({ d }: Run): Wait[] => d["parts"].pullRequest.waits.waits();
/** What it waits for now of the merges a person gave Owlery, the checks of their pull requests left out. */
export const mergeWaits = (run: Run): Wait[] => waits(run).filter(({ is }) => is === "merge");
/** Waits until the watch waits for the merge of each work item given and of no other, whatever checks it waits for beside them, and has the only client leave. */
export async function leaves(run: Run, ...ids: number[]): Promise<void> {
  const wanted = JSON.stringify(ids.map((workItemId) => ({ is: "merge", workItemId })));
  await until(() => (JSON.stringify(mergeWaits(run)) === wanted ? true : undefined), "the wait for each merge", { read: () => waits(run) });
  run.c.socket.close();
  await until(() => (run.d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
}
/** The pull requests the store holds, by their work items' order. */
export const pullRequests = ({ runDir }: Run): (PullRequest | null)[] => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] }).repositories[0]!.workItems.map(({ pullRequest }) => pullRequest);
/** The states of those pull requests. */
export const stored = (run: Run): (string | undefined)[] => pullRequests(run).map((pullRequest) => pullRequest?.state);
/** Waits for the first time the daemon asks to exit, after whatever steps the chains of its store take until then. */
export const exit = ({ d }: Pick<Run, "d">, exits: IdleCause[]): Promise<true> => untilStored(d, () => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
