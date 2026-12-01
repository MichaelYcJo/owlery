// What the test files that hold the cases of the group "the inbox" share:
// the type of an inbox, a pane's start, a pause, the temporary repository
// each case takes, the commit a case makes in a worktree, and the inboxes
// and the state of a session a client was sent. The group's cases stand in
// `daemon-inbox.test.ts`, `daemon-panes-agent-state.test.ts` and
// `daemon-reads-branches.test.ts`.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ServerMessage } from "../src/shared/protocol";
import { git, temporaryRepository } from "./repositories";
import { cleanups } from "./daemon-run";

export type Inbox = Extract<ServerMessage, { type: "inbox" }>;
export const START = { type: "start", cols: 80, rows: 24 };
export const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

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
