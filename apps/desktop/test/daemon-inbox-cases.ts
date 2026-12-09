// What the test files that hold the cases of the group "the inbox" share:
// the type of an inbox, a pane's start, the temporary repository
// each case takes, the commit a case makes in a worktree, the inboxes
// and the state of a session a client was sent, and the look a client sends
// and is given. The group's cases stand in `daemon-inbox.test.ts`,
// `daemon-inbox-reads.test.ts`, `daemon-panes-agent-state.test.ts`,
// `daemon-reads-branches.test.ts` and `daemon-reads-branches-pane.test.ts`.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ServerMessage } from "../src/shared/protocol";
import { git, temporaryRepository } from "./repositories";
import { cleanups, client } from "./daemon-run";

export type Inbox = Extract<ServerMessage, { type: "inbox" }>;
export const START = { type: "start", cols: 80, rows: 24 };

export function repository() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  return made;
}

/** Commits a new file in a worktree, on the branch it has checked out. */
export function commit(folder: string, file: string): void {
  writeFileSync(join(folder, file), `${file}\n`);
  git(folder, "add", file);
  git(folder, "commit", "--quiet", "-m", `add ${file}`);
}

/**
 * The inboxes a client was sent, in order. A case that compares the whole list, and whose daemon lists a work item
 * at a hello, gives the daemon a hello that waits for the first read of the commits (`readyWaitMs`): where that read
 * outlasts the default wait, `ready` goes out first and the read's counts follow in an inbox the list does not expect.
 */
export const inboxes = (c: { messages: ServerMessage[] }): Inbox[] => c.messages.filter((m): m is Inbox => m.type === "inbox");
export const stateOf = (m: Inbox, id: number) => m.sessions.find((s) => s.id === id)?.state;

/**
 * Sends `looked`, which has no answer, and after it a start the daemon
 * refuses: the refusal arrives once the daemon has handled both, and starts nothing.
 */
let refused = 900;
export async function looked(c: Awaited<ReturnType<typeof client>>): Promise<void> {
  const requestId = refused++;
  c.send({ type: "looked" });
  c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId, workItemId: 999 });
  await c.message("error", (m) => m.requestId === requestId);
}

/** The look a client that says hello now is given. */
export const lookNow = async (url: string) => (await (await client(url)).message("ready")).lastLook;
