// What the files of a work item's records without its folder share
// (`daemon-archived-record.test.ts`, `daemon-branch-record.test.ts`): a daemon
// with one work item whose branch holds a directory of records, the daemon
// started again over its run folder, what the lists carry of the records, and a
// person's words on them.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { type Client, type Lists, branchedByRename, cleanups, client, daemon, withDirectory } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";

export const DIRECTORY = "agentory/threads/1-item";
export const decided = (what: string) => ({ kind: "scope" as const, decided: what, grounds: "docs/roadmap.md." });

/** What the lists carry of a work item's records. */
export const recordOf = (item: WorkItem | undefined) => {
  if (item === undefined) throw new Error("the lists carry no such work item");
  const { decisions, questions, steps, unread, recorded, issue, lateReversals } = item;
  return { decisions, questions, steps, unread, recorded, issue, lateReversals };
};
/** A person's word on each of a record's decision 1, question 2 and step 3. */
export const wordsOn = (workItemId: number) => [
  { type: "reverseDecision", workItemId, decisionId: 1, message: "Keep it." },
  { type: "answerQuestions", workItemId, answers: [{ questionId: 2, answer: "Yes." }] },
  { type: "markStepTaken", workItemId, stepId: 3 },
];
/** The test `heldGit` is given to hold the read of where a worktree stands before a person's word is written (`worktree-stands.ts#standsAt`). */
export const STANDS_READ = '[ "$1" = rev-parse ] && [ "$2" = --git-path ] && case "$*" in *--symbolic-full-name*) true ;; *) false ;; esac';
export const newest = (c: Client): Lists => c.messages.filter((m) => m.type === "ready" || m.type === "inbox").at(-1)!;

/** A daemon over a repository's run folder that reads the records at a request alone, whose clock stands at `clock.now`, and a work item with a branch and a directory of records, which `records` fills and a commit of the branch holds. `options` are given to each daemon beside those. */
export async function working(records: (directory: string) => void = () => undefined, options: Partial<DaemonOptions> = {}) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const clock = { now: 10 };
  /** A daemon on the run folder, and a client with the lists it was sent first. */
  const start = async () => {
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 60_000, now: () => clock.now, ...options });
    const c = await client(url);
    return { d, c, ready: await c.message("ready") };
  };
  const { d, c } = await start();
  c.send({ type: "addRepository", requestId: 1, folder: made.repo });
  await c.message("done", (m) => m.requestId === 1);
  c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Work", base: "main", cols: 80, rows: 24 });
  const workItem = await branchedByRename(c, (await c.message("workItemCreated", (m) => m.requestId === 2)).workItem, 3);
  const { id, worktree } = workItem;
  records(withDirectory(workItem));
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "--allow-empty", "-m", "records");
  return { ...made, runDir, clock, start, d, c, id, worktree, branch: String(workItem.branch), store: join(runDir, "archives", String(id)), times: () => readFileSync(join(runDir, "record-times.json"), "utf8") };
}
