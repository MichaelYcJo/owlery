// layer: daemon
// The list of a repository's conversations and the bring-in
// (`src/daemon/daemon-conversations.ts`) where no pane starts: an adapter
// that lists no conversation, and a bring-in refused once its account was
// removed while the live listing ran (#61, `frame/design.md` S11 and S12).
// Each work item is created with no kind of pane, so it opens none
// (`daemon-creation-no-pane.test.ts`). The cases that start a pane stand in
// `daemon-conversations.test.ts`.
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { INTO, MAIN, brought, kept, listing, minutesAgo, secondAccount } from "./daemon-conversations-cases";
import { answer, type Client, type Made, place, resuming, stayingShell } from "./daemon-resume-cases";

/** Creates a work item whose creation names no kind of pane, so it opens none, and gives its id. */
async function workItemOf(c: Client, made: Made, requestId: number): Promise<number> {
  c.send({ type: "createWorkItem", requestId, repo: made.repo, title: `Resumed ${String(requestId)}`, cols: 80, rows: 24 });
  return (await c.message("workItemCreated", (m) => m.requestId === requestId)).workItem.id;
}

describe("the conversations of a repository", () => {
  it("answers no conversation where the adapter lists none", async () => {
    const at = place([]);
    kept(at.config, MAIN, [{ cwd: at.made.repo, title: "In the main checkout" }], minutesAgo(1));
    const { c } = await resuming(at, stayingShell().shell, { roleAdapter: { ...fakeAdapter({ defaultLoginFolder: at.config }), listConversations: undefined } });
    await workItemOf(c, at.made, 1);
    c.send({ type: "conversations", requestId: 3, repoId: 1 });
    expect(await listing(c, 3)).toEqual({ type: "conversations", requestId: 3, conversations: [], unread: 0 });
  });
});

describe("bringing a conversation into a work item", () => {
  it("refuses a bring-in whose account was removed while the live listing ran, and starts nothing under another account's folder", async () => {
    const at = place([]);
    const handed = join(at.made.base, "Handed");
    const staying = stayingShell();
    const gate = { asked: 0, release: () => {} };
    const { c } = await resuming(at, staying.shell, {
      roleAdapter: fakeAdapter({
        defaultLoginFolder: at.config,
        running: () => {
          gate.asked += 1;
          return new Promise((resolve) => (gate.release = () => resolve([])));
        },
      }),
    });
    const other = await secondAccount(c, handed, 1);
    const workItemId = await workItemOf(c, at.made, 2);
    // Only the second account's folder keeps the conversation, so the bring-in takes that account.
    kept(handed, INTO, [{ cwd: at.made.repo }], minutesAgo(1));
    c.send({ type: "bringIn", requestId: 4, workItemId, conversation: INTO, cols: 80, rows: 24 });
    await c.until(() => (gate.asked > 0 ? true : undefined));
    c.send({ type: "removeAccount", requestId: 5, id: other });
    expect(await answer(c, 5)).toEqual({ type: "done", requestId: 5 });
    gate.release();
    expect(await brought(c, 4)).toEqual({ type: "error", requestId: 4, message: `No account ${String(other)} is kept, so the conversation is not brought in.` });
  });
});
