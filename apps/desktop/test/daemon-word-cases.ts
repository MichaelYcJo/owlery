// What the files of the commit of a person's word share: the decision and the
// author the cases write, the short pass and retry, the record's path, what a
// word waits for while a session works, and the reads and the requests a case
// waits on. The cases stand in `daemon-word.test.ts`, and those whose word
// waits for a pane in `daemon-word-panes.test.ts`.
import { expect } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { git } from "./repositories";
import { client } from "./daemon-run";

type Client = Awaited<ReturnType<typeof client>>;

export const DEFAULT = { kind: "default", says: "Start from main.", grounds: "The default base." } as const;
export const WHO = "Owlery Test <test@owlery.invalid>, Owlery Test <test@owlery.invalid>";
/** How many commits the worktree's branch holds. */
export const commitsIn = (worktree: string): number => Number(git(worktree, "rev-list", "--count", "HEAD"));
/** The newest commit of the worktree's branch: its subject, the rest of its message, who wrote and who committed it, and the paths it changed. */
export const newest = (worktree: string) => ({
  subject: git(worktree, "log", "-1", "--format=%s").trim(),
  body: git(worktree, "log", "-1", "--format=%b").trim(),
  by: git(worktree, "log", "-1", "--format=%an <%ae>, %cn <%ce>").trim(),
  paths: git(worktree, "show", "--name-only", "--format=", "HEAD").trim().split("\n"),
});
/** The pass over the owed words and the first wait of a retry, short, so a case waits on what happens. */
export const QUICK = { wordPassMs: 50, wordRetryMs: 200 } as const;
/** The record's path in the worktree of a work item whose directory `daemon-run.ts#withDirectory` made under its default name. */
export const RECORD = "agentory/threads/1-item/decisions.md";
/** What a work item's word waits for while a pane or a headless session of it, or an agent it started, works. */
export const WORKING = { waits: "session", why: "a session of the work item, or an agent it started, is working" } as const;
/** The work item as an inbox carries it. */
export const inboxItem = (m: ServerMessage, workItemId: number): WorkItem | undefined => (m.type === "inbox" ? m.workItems.find((each) => each.id === workItemId) : undefined);
/** Waits for an inbox, from the client's message `from` on, that carries this `wordOwed` for the work item. */
export const carried = (c: Client, workItemId: number, wordOwed: WorkItem["wordOwed"], from: number): Promise<true> =>
  c.until(() => (c.messages.slice(from).some((m) => JSON.stringify(inboxItem(m, workItemId)?.wordOwed) === JSON.stringify(wordOwed)) ? true : undefined));
/** Waits until the last inbox the client was sent carries this `wordOwed` for the work item. */
export const rests = (c: Client, workItemId: number, wordOwed: WorkItem["wordOwed"]): Promise<true> =>
  c.until(() => (JSON.stringify(inboxItem(c.messages.filter((m) => m.type === "inbox").at(-1) ?? c.messages[0]!, workItemId)?.wordOwed) === JSON.stringify(wordOwed) ? true : undefined));
/** A reversal of the decision, answered `done`. */
export const reversal = async (c: Client, requestId: number, workItemId: number, decisionId: number): Promise<void> => {
  c.send({ type: "reverseDecision", requestId, workItemId, decisionId, message: `Not ${String(decisionId)}.` });
  expect(await c.message("done", (m) => m.requestId === requestId)).toEqual({ type: "done", requestId });
};
