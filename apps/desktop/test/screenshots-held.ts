// The views of the screenshot run that show the hold on the usage limit
// (#74, `frame/design.md` *Scope* item 9) and the hold for disk space (#1258), apart from ./screenshots-views.ts,
// which stands near its limit of lines. The scene stores a work item whose
// chain rests on the usage limit of the account the run hands over, and the
// run's `limits.json` sets the share at which runs are held to `HELD_AT`,
// under that account's 5-hour window, so the daemon keeps the chain at rest
// when it starts. `held` is that work item's view with the dialog of "Start
// now" open over it, which lists the second account the run hands over
// as one with room, and `machine-hold` is the Machine dialog scrolled to its row "Hold
// runs at usage", whole above the foot, opened after the view `machine` turned the ready worktree off.
// `disk-held` is the view of the work item whose stage waits for the machine, while the
// run keeps more of the disk free than the scene's reading has, so its line and its
// foot say that the stage waits for disk space, and its session's line names the stage. Its leave lets the number follow its
// default again, and the stage waits for the machine in every later view.
import { app, HELD_ID, listed, QUEUED_ID } from "./screenshots-app";
import { HANDED, HELD, HELD_AT, HOME, QUEUED } from "./screenshots-scene";

/** The number of gigabytes the view `disk-held` keeps free, above the 25 GB the harness's reading of the disk gives. */
const KEPT_FREE = 30;

/** The words of the foot of the work item's view whose stage waits. */
const FOOT = `document.getElementById("inspection-says").textContent`;

/** The views this file draws. */
export type HeldView = "held" | "disk-held" | "machine-hold";

/** The ways to the front and back of the views. `inbox` is the view that puts the inbox in front, which ./screenshots.test.ts passes in. */
export function heldViews(inbox: () => Promise<void>): { show: Record<HeldView, () => Promise<void>>; leave: Partial<Record<HeldView, () => Promise<void>>> } {
  return {
    show: {
      held: async () => {
        await app.click(`#repositories button[data-work-item="${String(HELD_ID)}"]`);
        await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(HELD)} && !document.getElementById("view-usage-hold").hidden && document.getElementById("usage-hold-says").textContent.startsWith(${JSON.stringify(`The chain waits for the usage limit of ${HANDED}: `)}) && document.getElementById("usage-hold-start").textContent === "Start now"`, `the view of ${HELD}, whose chain waits for the usage limit of ${HANDED}, with its place's sentence and its "Start now"`);
        await app.click("#usage-hold-start");
        await app.until(`document.getElementById("usage-hold-dialog").open && document.getElementById("usage-hold-head").textContent === "Start before the reset?" && document.getElementById("usage-hold-dialog-says").textContent === document.getElementById("usage-hold-says").textContent && !document.getElementById("usage-hold-room-part").hidden && [...document.querySelectorAll("#usage-hold-room li")].map((entry) => entry.textContent).join().startsWith(${JSON.stringify(`${HOME}, `)})`, `the dialog of "Start now" with the chain's sentence, what a start before the reset does and ${HOME} among the accounts with room, which the share ${String(HELD_AT)} leaves it`);
      },
      "disk-held": async () => {
        await listed({ type: "setCaps", requestId: 1, diskKeptFree: KEPT_FREE });
        const line = `#repositories button[data-work-item="${String(QUEUED_ID)}"]`;
        await app.evaluate(`document.querySelector(${JSON.stringify(line)}).scrollIntoView({ block: "nearest" })`);
        await app.click(line);
        await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(QUEUED)} && ${FOOT}.startsWith("Waiting for disk space: ") && ${FOOT}.includes("${String(KEPT_FREE)} GB is kept free") && document.querySelector("#view-chain .session-name")?.textContent === "Proofer, round 1"`, `the view of ${QUEUED}, whose foot says that its stage waits for disk space while ${String(KEPT_FREE)} GB is kept free, and whose session's line names its stage`);
      },
      "machine-hold": async () => {
        await inbox();
        await app.click("#machine-button");
        await app.until(`document.getElementById("machine-dialog").open && document.getElementById("machine-usageHold")?.value === ${JSON.stringify(String(HELD_AT))} && document.querySelectorAll("#machine-caps .heavy-ran li").length === 3 && document.querySelectorAll("#machine-caps .worktrees-left li").length === 1 && document.querySelectorAll("#machine-caps .heavy-queue li").length === 2`, `the field "Hold runs at usage" at ${String(HELD_AT)}, under the heavy commands that ran, the ready worktree the daemon could not remove and the two heavy commands the run holds, the ready worktree's setup no longer among them`);
        // The dialog stands taller than the window, so the row is scrolled into sight as a person scrolls to it, once the lists above it are drawn: a list drawn after the scroll moves the row below the fold. The foot stands over the dialog's lower edge, so the row is centred and stands whole above it.
        await app.evaluate(`document.querySelector('#machine-caps [data-cap="usageHold"]').scrollIntoView({ block: "center" })`);
      },
    },
    leave: {
      held: async () => {
        // A cancel starts nothing: the chain rests as the run stored it.
        await app.click("#usage-hold-cancel");
        await app.until(`!document.getElementById("usage-hold-dialog").open && !document.getElementById("view-usage-hold").hidden`, "the dialog of Start now closed over the place of the hold");
      },
      "disk-held": async () => {
        await listed({ type: "setCaps", requestId: 1, diskKeptFree: null });
        await app.until(`${FOOT} === "Waiting for the machine"`, `the foot of ${QUEUED}, whose stage waits for the machine alone again`);
      },
      "machine-hold": async () => {
        // A cancel keeps every cap as the run set it. It leaves the ready worktree as it stands, which the leave of the view `machine` turned off.
        await app.click("#machine-cancel");
        await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
      },
    },
  };
}
