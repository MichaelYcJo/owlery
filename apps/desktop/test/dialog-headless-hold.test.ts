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
// reach Cancel and close the dialog. A second case holds the press over the
// daemon's answer that the removal, archive, delete and restore dialogs wait
// for once they are open, which the page holds back until the press. A third
// has the plan the archive dialog reads again come once the person left it.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import { app, dialogClosed, dialogOpen, line, menuGone, menuShown, pressItem, rightPress, repository, SIDEBAR, startApp, value } from "./menus-app";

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

/** The page's script that holds back each ask of the types `types` from here on, which `window.__letGo` sends, and counts in `window.__came` the answers to them the page has taken, once the window's own listener ran. The first call wraps the page's `send`. */
const holdBack = (types: string[]): string => `void (() => {
  window.__types = ${JSON.stringify(types)}; window.__held = []; window.__came = 0;
  if (window.__letGo) return;
  const send = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    if (window.__socket !== this) {
      window.__socket = this;
      this.addEventListener("message", (event) => { if (["workItemLoss", "archivePlan", "restorePlan"].includes(JSON.parse(String(event.data)).type)) window.__came += 1; });
    }
    if (window.__types.includes(JSON.parse(String(data)).type)) window.__held.push(data);
    else send.call(this, data);
  };
  window.__letGo = () => { window.__types = []; for (const data of window.__held.splice(0)) send.call(window.__socket, data); };
})()`;

/** Presses the button that leaves the dialog, lets the daemon's answers come during the press, and gives what the dialog says before them and after them, with the release then sent. */
async function pressedOverAnswer(dialog: string, cancel: string, asks: number): Promise<[string, string]> {
  await app.until(`window.__held.length === ${String(asks)}`, `${String(asks)} asks of ${dialog} held back`);
  const said = `document.getElementById(${JSON.stringify(dialog)}).innerText`;
  const held = await app.press(cancel);
  const before = await value<string>(said);
  await app.evaluate("window.__letGo()");
  await app.until(`window.__came === ${String(asks)}`, `the daemon's answers to ${dialog}`);
  const during = await value<string>(said);
  await held.release();
  await dialogClosed(dialog);
  return [before, during];
}

describe("the dialogs that the window draws at an agent's begin or end, in the built app", () => {
  startApp({ inspectMain: true });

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

  it("holds a press in the removal, archive, delete and restore dialogs while the daemon's answer to what the dialog asked comes, and draws nothing of it before the release", async () => {
    const agent = working(2_000);
    await told({ type: "headless", headless: agent });
    const seen: Record<string, [string, string]> = {};

    // The removal's dialog asks what the delete of each work item loses once the choice to delete them is taken.
    await app.evaluate(holdBack(["readLoss"]));
    await openRemove();
    await app.click("#remove-delete");
    seen.remove = await pressedOverAnswer("remove-dialog", "#remove-cancel", 2);

    await app.evaluate(holdBack(["readLoss"]));
    await openDelete();
    seen.delete = await pressedOverAnswer("delete-dialog", "#delete-cancel", 1);

    // The archive dialog opens on a plan, and asks for another once the daemon refused the archive.
    await openArchive();
    await app.evaluate(holdBack(["archiveWorkItem", "planArchive"]));
    await app.click("#sessions-submit");
    await app.until(`window.__held.length === 1`, "the archive held back");
    const { requestId } = JSON.parse(await value<string>("window.__held.pop()")) as { requestId: number };
    await told({ type: "error", requestId, message: "The archive was refused." });
    seen.archive = await pressedOverAnswer("sessions-dialog", "#sessions-cancel", 1);
    await told({ type: "headless", headless: { ...agent, state: "finished" } });

    // The restore dialog opens for an archived work item whose folder the archive removed.
    await rightPress(line(SIDEBAR, 2));
    await menuShown();
    await pressItem("Archive");
    await menuGone();
    await dialogOpen("sessions-dialog");
    await app.click("#sessions-submit");
    await dialogClosed("sessions-dialog");
    await app.click(`${repository(1)} .repository-menu`);
    await menuShown();
    await pressItem("Show archived work items");
    await app.click(line("#archived-lines", 2));
    await app.evaluate(holdBack(["planRestore"]));
    await app.click("#archived-open-work-item");
    await dialogOpen("restore-dialog");
    seen.restore = await pressedOverAnswer("restore-dialog", "#restore-cancel", 1);

    for (const [dialog, [before, during]] of Object.entries(seen)) expect(during, dialog).toBe(before);
  });

  it("drops the answer to the plan the archive dialog reads again where the person left the dialog, a refusal that came during the press on Cancel and a plan that came after it", async () => {
    await told({ type: "headless", headless: working(3_000) });
    /** Opens the archive dialog, has its archive refused, and gives the request of the plan the dialog then reads, which the page holds back. */
    const readAgain = async (): Promise<number> => {
      await openArchive();
      await app.evaluate(holdBack(["archiveWorkItem", "planArchive"]));
      await app.click("#sessions-submit");
      await app.until(`window.__held.length === 1`, "the archive held back");
      const { requestId } = JSON.parse(await value<string>("window.__held.pop()")) as { requestId: number };
      await told({ type: "error", requestId, message: "The archive was refused." });
      await app.until(`window.__held.length === 1`, "the plan's read held back");
      return (JSON.parse(await value<string>("window.__held[0]")) as { requestId: number }).requestId;
    };
    /** What stands in the window once each draw a press held has run: such a draw is put on a timer at the release, before this one. */
    const after = async (): Promise<unknown> => {
      await app.evaluate("void setTimeout(() => { window.__drawn = true; }, 0)");
      await app.until("window.__drawn === true", "the draws the press held");
      await app.evaluate("window.__drawn = false");
      return value(`({ open: document.getElementById("sessions-dialog").open, status: document.getElementById("status").textContent })`);
    };
    const left = { open: false, status: await value<string>(`document.getElementById("status").textContent`) };

    const refused = await readAgain();
    const held = await app.press("#sessions-cancel");
    await told({ type: "error", requestId: refused, message: "The plan was refused." });
    expect(await value<string>(`document.getElementById("sessions-error").textContent`)).toBe("The archive was refused.");
    await held.release();
    await dialogClosed("sessions-dialog");
    expect(await after()).toEqual(left);

    await app.evaluate("window.__letGo()");
    await readAgain();
    await app.click("#sessions-cancel");
    await dialogClosed("sessions-dialog");
    await app.evaluate("window.__letGo()");
    await app.until("window.__came === 1", "the plan");
    expect(await after()).toEqual(left);
  });
});
