// What the test files that hold the cases of the group "what a person sets
// on a work item" share: the temporary repository each case takes, a pane
// that prints nothing, a daemon with a work item on a branch of its own,
// and the requests a case waits on, whose ids come from one count so that
// no two of them in one daemon take the same id. The group's cases stand in
// `daemon-work-items.test.ts`, `daemon-work-items-archive.test.ts` and
// `daemon-work-items-archive-panes.test.ts`, and those of the archive that
// removes the folder in `daemon-archive.test.ts` and
// `daemon-archive-panes.test.ts`.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { type Daemon, type DaemonOptions } from "../src/daemon/daemon";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import type { WorkItem, WorkItemLoss } from "../src/shared/protocol-work-item";
import { temporaryRepository } from "./repositories";
import { cleanups, daemon, client, branchedByRename } from "./daemon-run";

export function repository() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  return made;
}

// A pane that prints nothing, so a client's messages are the daemon's answers and its lists alone.
export const silent = () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} });

/**
 * A daemon on a run folder of the repository's temporary folder, a client of
 * it, and a work item the client created, given its branch
 * `owlery/first-name` by a rename (`branchedByRename`). The creation opens a
 * shell pane, which `session` gives, unless `kind` is null: then it names no
 * kind of pane and opens none (`daemon-creation-no-pane.test.ts`), and
 * `session` is null.
 */
export async function withWorkItem(made: { repo: string; root: string; base: string }, options?: Partial<DaemonOptions>): Promise<WithWorkItem<SessionInfo>>;
export async function withWorkItem(made: { repo: string; root: string; base: string }, options: Partial<DaemonOptions>, kind: null): Promise<WithWorkItem<null>>;
export async function withWorkItem(made: { repo: string; root: string; base: string }, options: Partial<DaemonOptions> = {}, kind: "shell" | null = "shell"): Promise<WithWorkItem<SessionInfo | null>> {
  const title = "First name";
  const runDir = join(made.base, "run");
  mkdirSync(runDir, { recursive: true });
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, ...options });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "createWorkItem", requestId: 100, repo: made.repo, title, ...(kind === null ? {} : { kind }), cols: 80, rows: 24 });
  const answer = await c.message("workItemCreated", (m) => m.requestId === 100);
  const created = answer.workItem;
  const session = kind === null ? null : answer.session;
  const workItem = await branchedByRename(c, created, 101);
  c.messages.length = 0;
  return { daemon: d, c, url, runDir, workItem, session };
}

/** What `withWorkItem` gives: its daemon, the client, the run folder, the work item, and the pane its creation opened or null. */
interface WithWorkItem<S> {
  daemon: Daemon;
  c: Awaited<ReturnType<typeof client>>;
  url: string;
  runDir: string;
  workItem: WorkItem;
  session: S;
}

/** Sends a start the daemon refuses, and waits for the refusal: the daemon has then taken what the same client sent before, and each message it had sent by then has arrived. What a message asked for can still be under way. */
let refused = 900;
export async function settled(c: Awaited<ReturnType<typeof client>>): Promise<void> {
  const requestId = refused++;
  c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId, workItemId: 999 });
  await c.message("error", (m) => m.requestId === requestId);
}

/** Asks the daemon what a delete of the work item would lose. */
export async function lossOf(c: Awaited<ReturnType<typeof client>>, id: number): Promise<WorkItemLoss> {
  const requestId = refused++;
  c.send({ type: "readLoss", requestId, id });
  return (await c.message("workItemLoss", (m) => m.requestId === requestId)).loss;
}
