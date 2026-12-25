// layer: app
// The four dialogs that the window draws again at a `headless` message the
// daemon sends when an agent begins or ends its work: the removal's dialog,
// the archive dialog, the delete dialog and the dialog that asks before the
// daemon ends. The app starts once, on the clone of ./menus-app.ts, whose
// first work item, "First item", is number 1. Each case hands the window a
// `headless` message on its own socket to the daemon, as
// ./usage-panel.test.ts does, so no other message follows it. Each dialog
// opens with one agent working under "First item", then a press held on its
// Cancel lasts while one agent ends and another begins; the list the dialog
// drew before the press must still stand during it, and the release must
// reach Cancel and close the dialog.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import { atRestAfterFailure } from "./built-app";
import { app, dialogClosed, dialogOpen, line, menuGone, menuShown, pressItem, rightPress, repository, SIDEBAR, startApp } from "./menus-app";

/** The work item "First item", which every session of a case runs under. */
const FIRST = 1;

/** An agent that works under "First item", as the daemon lists it while it runs. */
const working = (id: number): HeadlessInfo => ({ id, workItemId: FIRST, prompt: "", state: "working", answer: "", error: null, usage: null, startedAt: Date.now(), errorOutput: "", stopped: null, role: null, accountId: 0 });

/** Hands the window `message` on its socket to the daemon, as though the daemon had sent it. */
async function told(message: ServerMessage): Promise<void> {
  const { port } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number };
  const prototype = await app.cdp<{ result: { objectId: string } }>("Runtime.evaluate", { expression: "WebSocket.prototype" });
  const found = await app.cdp<{ objects: { objectId: string } }>("Runtime.queryObjects", { prototypeObjectId: prototype.result.objectId });
  const ran = await app.cdp<{ result: { value: number } }>("Runtime.callFunctionOn", {
    objectId: found.objects.objectId,
    functionDeclaration: `function () { const daemon = this.filter((socket) => socket.readyState === WebSocket.OPEN && socket.url === ${JSON.stringify(`ws://127.0.0.1:${String(port)}/`)}); for (const socket of daemon) socket.dispatchEvent(new MessageEvent("message", { data: ${JSON.stringify(JSON.stringify(message))} })); return daemon.length; }`,
    returnByValue: true,
  });
  if (ran.result.value !== 1) throw new Error(`the window had ${String(ran.result.value)} sockets to the daemon, not 1`);
}

/** Calls the click of the application menu's entry with this id, in the main process, as a person's choice of the entry does. */
function choose(id: string): Promise<boolean> {
  return app.evaluateMain<boolean>(`(() => { const entry = electron.Menu.getApplicationMenu()?.getMenuItemById(${JSON.stringify(id)}); if (!entry) return false; entry.click(); return true; })()`);
}

/** Opens the removal's dialog of the clone's repository from its menu. */
async function openRemove(): Promise<void> {
  await app.click(`${repository(1)} .repository-menu`);
  await menuShown();
  await pressItem("Remove");
  await menuGone();
  await dialogOpen("remove-dialog");
}

/** Opens the archive dialog of "First item" from its menu, which asks once a session of it runs. */
async function openArchive(): Promise<void> {
  await rightPress(line(SIDEBAR, FIRST));
  await menuShown();
  await pressItem("Archive");
  await menuGone();
  await dialogOpen("sessions-dialog");
}

/** Opens the delete dialog of "First item" from its menu. */
async function openDelete(): Promise<void> {
  await rightPress(line(SIDEBAR, FIRST));
  await menuShown();
  await pressItem("Delete");
  await menuGone();
  await dialogOpen("delete-dialog");
}

/** Opens the dialog that asks before the daemon restarts, from the application menu. */
async function openDaemonEnding(): Promise<void> {
  expect(await choose("restart-daemon"), "the menu holds the entry restart-daemon").toBe(true);
  await dialogOpen("daemon-dialog");
}

/**
 * Holds a press on `cancel`, and during it hands the window the end of `ended`
 * and the start of `begun`, the messages an agent sends as it ends and begins
 * its work. The section the dialog drew before the press is marked, so the
 * answer tells whether that section still stands during the press, that is,
 * whether the dialog's draw waited for the press's end. The release must
 * reach `cancel`, which the caller checks by the dialog's closing.
 */
async function pressedOver(cancel: string, list: string, ended: HeadlessInfo, begun: HeadlessInfo): Promise<boolean> {
  const held = await app.press(cancel);
  await app.evaluate(`void document.querySelector(${JSON.stringify(`${list} section`)}).toggleAttribute("data-held-here", true)`);
  await told({ type: "headless", headless: { ...ended, state: "finished" } });
  await told({ type: "headless", headless: begun });
  const kept = await app.evaluate<boolean>(`document.querySelector("[data-held-here]") !== null`);
  await held.release();
  return kept;
}

describe("the dialogs that the window draws at an agent's begin or end, in the built app", () => {
  startApp();

  // The cases share one app, so a dialog a failed case leaves open would keep the next from opening.
  afterEach(atRestAfterFailure(() => app));

  it("holds a press in the removal, archive, delete and daemon-ending dialogs while an agent begins or ends its work", async () => {
    let current = working(1_000);
    await told({ type: "headless", headless: current });
    const rounds: { dialog: string; cancel: string; list: string; open: () => Promise<void> }[] = [
      { dialog: "remove-dialog", cancel: "#remove-cancel", list: "#remove-sessions", open: openRemove },
      { dialog: "sessions-dialog", cancel: "#sessions-cancel", list: "#sessions-list", open: openArchive },
      { dialog: "delete-dialog", cancel: "#delete-cancel", list: "#delete-sessions", open: openDelete },
      { dialog: "daemon-dialog", cancel: "#daemon-cancel", list: "#daemon-sessions", open: openDaemonEnding },
    ];
    const kept: [string, boolean][] = [];
    for (const { dialog, cancel, list, open } of rounds) {
      await open();
      // The dialog names the agent that works under "First item" before the press.
      await app.until(`document.querySelector(${JSON.stringify(`${list} li`)}) !== null`, `the session line in ${dialog}`);
      const ended = current;
      current = working(current.id + 1);
      kept.push([dialog, await pressedOver(cancel, list, ended, current)]);
      await dialogClosed(dialog);
    }
    expect(kept).toEqual(rounds.map(({ dialog }) => [dialog, true]));
  });
});
