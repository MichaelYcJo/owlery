// What the test files that hold the cases of the group "what a person sets
// on a work item" share: the temporary repository each case takes, a pane
// that prints nothing, a daemon with a work item on a branch of its own,
// and the requests a case waits on, whose ids come from one count so that
// no two of them in one daemon take the same id. The group's cases stand in
// `daemon-work-items.test.ts` and `daemon-work-items-archive.test.ts`, and
// those of the archive that removes the folder in `daemon-archive.test.ts`.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { type DaemonOptions } from "../src/daemon/daemon";
import type { WorkItemLoss } from "../src/shared/protocol-work-item";
import { temporaryRepository } from "./repositories";
import { cleanups, daemon, client, branchedByRename } from "./daemon-run";

export function repository() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  return made;
}

// A pane that prints nothing, so a client's messages are the daemon's answers and its lists alone.
export const silent = () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} });

/** A daemon on a run folder of the repository's temporary folder, a client of it, and a work item the client created, given its branch `owlery/first-name` by a rename (`branchedByRename`). */
export async function withWorkItem(made: { repo: string; root: string; base: string }, options: Partial<DaemonOptions> = {}) {
  const title = "First name";
  const runDir = join(made.base, "run");
  mkdirSync(runDir, { recursive: true });
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, ...options });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "createWorkItem", requestId: 100, repo: made.repo, title, kind: "shell", cols: 80, rows: 24 });
  const { workItem: created, session } = await c.message("workItemCreated", (m) => m.requestId === 100);
  const workItem = await branchedByRename(c, created, 101);
  c.messages.length = 0;
  return { daemon: d, c, url, runDir, workItem, session };
}

/** Sends a start the daemon refuses, and waits for the refusal: every message the daemon sent for what was asked before has then arrived. */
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
