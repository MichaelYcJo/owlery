// The acts with which a person takes a work item away, as the cases of
// #2218 press them: the message each window control sends, read from the
// daemon as the dialog reads it, and what the daemon says of each. A case
// holds an act before its turn by holding the daemon's changes of the
// repository (`heldChanges`), as a creation under way holds them.
import type { Daemon } from "../src/daemon/daemon";
import type { ServerMessage } from "../src/shared/protocol";
import type { client } from "./chain-run";
import { NONE_RUNNING } from "./daemon-run";

type Client = Awaited<ReturnType<typeof client>>;
type Answer = Extract<ServerMessage, { type: "done" | "started" | "error" }>;

let asked = 7000;

/** Sends a request and gives the daemon's answer to it. */
export function answerTo(c: Client, message: { type: string; [field: string]: unknown }): Promise<Answer> {
  const requestId = asked++;
  c.send({ ...message, requestId });
  return c.until(() => c.messages.find((m): m is Answer => (m.type === "done" || m.type === "started" || m.type === "error") && m.requestId === requestId));
}

/** An act: its button, what the refusals say was not done, why a write is held while it is asked for, and the message that asks for it. `others` are the repository's further work items, which a removal names. */
interface TakingAct {
  act: "removal" | "removal that deletes" | "delete" | "delete with no force" | "archive" | "archive with its folder";
  button: string;
  done: string;
  holds: (id: number) => string;
  message: (c: Client, id: number, others?: readonly number[]) => Promise<{ type: string; [field: string]: unknown }>;
}

export const REMOVAL: TakingAct = {
  act: "removal",
  button: "Remove",
  done: "removed",
  holds: (id) => `the repository of work item ${String(id)} is being removed`,
  message: (_c, id, others = []) => Promise.resolve({ type: "removeRepository", id: 1, workItems: [id, ...others], running: NONE_RUNNING }),
};
export const DELETE: TakingAct = {
  act: "delete",
  button: "Delete",
  done: "deleted",
  holds: (id) => `work item ${String(id)} is being deleted`,
  message: async (c, id) => {
    const requestId = asked++;
    c.send({ type: "readLoss", requestId, id });
    const { loss } = await c.message("workItemLoss", (m) => m.requestId === requestId);
    return { type: "deleteWorkItem", id, stamp: loss.stamp, force: true, running: NONE_RUNNING };
  },
};
/** A delete whose person did not check "Force delete". */
export const DELETE_UNFORCED: TakingAct = { ...DELETE, act: "delete with no force", message: async (c, id) => ({ ...(await DELETE.message(c, id)), force: false }) };
/** The removal of the repository that deletes its work items from disk too, of which it has the one. */
export const REMOVAL_DELETING: TakingAct = {
  ...REMOVAL,
  act: "removal that deletes",
  message: async (c, id) => {
    const { stamp, force } = await DELETE.message(c, id);
    return { ...(await REMOVAL.message(c, id)), delete: { stamps: { [id]: stamp }, force } };
  },
};
/** The archive that keeps the folder, which waits for no turn. */
export const ARCHIVE: TakingAct = {
  act: "archive",
  button: "Archive",
  done: "archived",
  holds: (id) => `work item ${String(id)} is being archived`,
  message: (_c, id) => Promise.resolve({ type: "archiveWorkItem", id, running: NONE_RUNNING, chain: true }),
};
export const ARCHIVE_REMOVING: TakingAct = {
  ...ARCHIVE,
  act: "archive with its folder",
  message: async (c, id) => {
    const requestId = asked++;
    c.send({ type: "planArchive", requestId, id });
    const { stamp } = await c.message("archivePlan", (m) => m.requestId === requestId);
    return { type: "archiveWorkItem", id, running: NONE_RUNNING, chain: true, removeFolder: { stamp, keep: [] } };
  },
};

/** What an act is refused with while Owlery does `does`, such as `opening the pull request of "Cleared work"`. */
export const refusedWhile = (does: string, { button, done }: TakingAct): string => `Owlery is ${does} right now, which cannot be taken back, so nothing was ${done}. That takes seconds, or a few minutes at most where GitHub does not answer. Press "${button}" again then.`;

/** What an act's answer says of a push of the work item that had begun. */
export const pushedAway = (title: string, branch: string): string => `Owlery had begun to push "${title}" to the branch ${branch} on origin, so that branch can stand there now. Owlery has opened no pull request for that push. Delete the branch there if you do not want it.`;

/** Holds the daemon's changes of repository 1 until the end it gives is called, so an act that takes their turn waits. */
export function heldChanges(d: Daemon): () => void {
  let ends = (): void => undefined;
  void d["changes"].queue({ repository: 1 }, () => new Promise<void>((resolve) => (ends = resolve)));
  return () => ends();
}

/** Presses the act while its turn is held, and gives its answer to come once the daemon has the press: it takes a client's messages in their order, so it has the press once it answers the one after it. */
export async function pressedBehind(c: Client, act: TakingAct, id: number, others: readonly number[] = []): Promise<{ answer: Promise<Answer> }> {
  const answer = answerTo(c, await act.message(c, id, others));
  await answerTo(c, { type: "setRepository", id: 1, name: "Renamed" });
  return { answer };
}
