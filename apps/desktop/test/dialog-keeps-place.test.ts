// layer: app
// The two dialogs of a repository that open before the daemon answers their
// plan, its settings and the dialog of its records place, in the built app
// (issue #1645): each keeps the box of its first frame, and so do the buttons
// of its foot, whatever the plan then draws; "Cancel", "Not now" and Escape
// close it while the plan is unanswered; and an answer that comes while the
// mouse's button is down is drawn after the click. It starts the app once, in
// the background, on one temporary repository, whose commits the cases move
// from no records place to the check of an older Owlery and to every part.
// The page holds back what the dialogs ask until the case lets it go, so the
// answer never comes before the case has read the first frame. What the
// records place's dialog says and commits stands in ./records-dialog.test.ts,
// and what the settings save in ./menu-dialogs.test.ts.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { workflowText } from "../src/daemon/records-place";
import { READING_SAYS } from "../src/renderer/view/records";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { pressRefresh } from "./refresh-press";
import { git, temporaryRepository } from "./repositories";

/** The page's script that holds back each plan the two dialogs ask for while `window.__held` is a list, which `window.__letGo` sends, and counts in `window.__came` the plans the page has taken, once the window's own listener ran. */
const HOLD_ASKS = `void (() => {
  window.__came = 0;
  window.__held = null;
  const send = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    if (window.__socket !== this) {
      window.__socket = this;
      this.addEventListener("message", (event) => { if (/^\\{"type":"(workItemPlan|recordsPlan)"/.test(String(event.data))) window.__came += 1; });
    }
    if (window.__held !== null && /^\\{"type":"(planWorkItem|planRecords)"/.test(String(data))) window.__held.push(data);
    else send.call(this, data);
  };
  window.__letGo = () => { const held = window.__held; window.__held = null; for (const data of held) send.call(window.__socket, data); };
})()`;

/** A dialog of the two: the menu's item that opens it, its own id and those of its foot's buttons, the one that leaves it first. */
interface Opened {
  item: string;
  dialog: string;
  buttons: [string, string];
  /** Whether the dialog has drawn its plan. */
  drawn: string;
}
const SETTINGS: Opened = { item: "Settings", dialog: "settings-dialog", buttons: ["settings-cancel", "settings-submit"], drawn: `document.querySelectorAll("#settings-base optgroup option").length > 0` };
const RECORDS: Opened = { item: "Records and check…", dialog: "records-dialog", buttons: ["records-cancel", "records-submit"], drawn: `document.getElementById("records-reading").hidden` };
const WORKFLOW = ".github/workflows/owlery-inspection.yml";

/** The boxes of a dialog and of its two buttons, each as its left, its top, its width and its height. */
type Boxes = number[][];

describe("the two dialogs that open before their plan, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;

  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const boxesOf = ({ dialog, buttons }: Opened): string => `${JSON.stringify([dialog, ...buttons])}.map((id) => { const box = document.getElementById(id).getBoundingClientRect(); return [box.left, box.top, box.width, box.height]; })`;
  const isOpen = ({ dialog }: Opened): string => `document.getElementById(${JSON.stringify(dialog)}).open`;
  /** Opens a dialog from the repository's menu with its plan held back, and reads its boxes in the same turn of the page as the press. */
  const open = async (of: Opened): Promise<Boxes> => {
    await value("void (window.__held = [])");
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    return value(`(() => { [...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === ${JSON.stringify(of.item)}).click(); return ${isOpen(of)} ? ${boxesOf(of)} : []; })()`);
  };
  /** Lets go what the page held back, and waits until the page has taken the answer to each. */
  const answer = async (): Promise<void> => {
    const due = await value<number>("(() => { const due = window.__came + window.__held.length; window.__letGo(); return due; })()");
    await app.until(`window.__came >= ${String(due)}`, "the daemon's answers to the plans held back");
  };
  /** What the page answers once the draws a press held have run: the hold draws in a task the release schedules, so a task scheduled after the release runs after it. */
  const afterRelease = <T = boolean>(expression: string): Promise<T> => value<T>(`new Promise((done) => setTimeout(() => done(${expression})))`);
  const closed = (of: Opened): Promise<void> => app.until(`!${isOpen(of)}`, `the dialog ${of.dialog} closed`);
  /** The names of the buttons a screen reader reads, the page's behind the open dialog left out. */
  const named = async (): Promise<string[]> => {
    const { nodes } = (await app.cdp("Accessibility.getFullAXTree")) as { nodes: { ignored: boolean; role?: { value: string }; name?: { value: string } }[] };
    return nodes.filter((node) => !node.ignored && node.role?.value === "button").map((node) => node.name?.value ?? "");
  };
  const commit = (message: string): void => {
    git(made.repo, "add", "agentory", ".github");
    git(made.repo, "commit", "--quiet", "-m", message);
  };
  const state = (): string[] => [git(made.repo, "rev-parse", "HEAD"), git(made.repo, "status", "--porcelain=v1", "--untracked-files=all")];

  beforeAll(async () => {
    made = temporaryRepository();
    app = await BuiltApp.start({ OWLERY_WORKTREES: made.root });
    // The app starts in the background, and the page of a window without the system's focus reports none.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, "the form");
    await app.click("#work-item-register-only");
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(made.repo)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#work-item-create");
    await app.until(isOpen(RECORDS), "the dialog of the records place, which the registration opens");
    await app.click("#records-cancel");
    await closed(RECORDS);
    await value(HOLD_ASKS);
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  /** Opens a dialog, lets its plan come, and answers the boxes before the plan and after it, with the height a dialog of `height` takes in this window. */
  const beforeAndAfter = async (of: Opened, height: number): Promise<{ first: Boxes; then: Boxes; tall: number }> => {
    const first = await open(of);
    await answer();
    await app.until(of.drawn, `the plan drawn in ${of.dialog}`);
    // The engine keeps 6 points and twice the letters' size around a modal dialog.
    const tall = await value<number>(`Math.min(${String(height)}, innerHeight - 6 - 2 * parseFloat(getComputedStyle(document.getElementById(${JSON.stringify(of.dialog)})).fontSize))`);
    return { first, then: await value<Boxes>(boxesOf(of)), tall };
  };

  it("keeps the settings' box and the boxes of Cancel and Save where the first frame drew them once the plan is drawn, for a repository with no setup file and one with a setup, in a window that holds the dialog's whole height and one that does not (S1, S6)", async () => {
    try {
      for (const [setup, height] of [[null, 1000], ["pnpm install\npnpm build\n", 1000], [null, 800]] as const) {
        await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height, deviceScaleFactor: 0, mobile: false });
        await app.until(`innerHeight === ${String(height)}`, `the page ${String(height)} points high`);
        rmSync(join(made.repo, ".worktreesetup"), { force: true });
        if (setup !== null) writeFileSync(join(made.repo, ".worktreesetup"), setup);
        const { first, then, tall } = await beforeAndAfter(SETTINGS, 920);
        expect(await value<string>(`document.getElementById("settings-ready-command").textContent`)).toBe(setup === null ? "" : `The repository's setup command: ${setup.trim()}`);
        expect(then).toEqual(first);
        expect(first[0]?.[3]).toBe(tall);
        await app.click("#settings-cancel");
        await closed(SETTINGS);
      }
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride");
      rmSync(join(made.repo, ".worktreesetup"), { force: true });
    }
  });

  it("closes either dialog at a press of the button that leaves it and at Escape while the plan is unanswered, writes nothing, and draws nothing of the answer that comes later (S3)", async () => {
    const before = state();
    for (const of of [SETTINGS, RECORDS]) {
      await open(of);
      await app.click(`#${of.buttons[0]}`);
      await closed(of);
      await answer();
      expect(await value<boolean[]>(`[${isOpen(of)}, ${of.drawn}]`)).toEqual([false, false]);
      await open(of);
      await app.key(of === SETTINGS ? "#settings-name" : "#records-cancel", KEYS.Escape);
      await closed(of);
      await answer();
      expect(await value<boolean[]>(`[${isOpen(of)}, ${of.drawn}]`)).toEqual([false, false]);
    }
    expect(state()).toEqual(before);
  });

  it("draws the answer that comes while the mouse's button is down after the click, which reaches what was pressed: a box of the settings under the row the plan changes, and in the records dialog a line of its text and Not now (S7)", async () => {
    await open(SETTINGS);
    const box = await app.press("#settings-settles");
    await answer();
    expect(await value<unknown[]>(`[${SETTINGS.drawn}, document.getElementById("settings-ready-says").textContent, document.getElementById("settings-settles").checked]`)).toEqual([false, "", false]);
    await box.release();
    await app.until(SETTINGS.drawn, "the settings' plan drawn after the click");
    expect(await value<boolean>(`document.getElementById("settings-settles").checked`)).toBe(true);
    await app.click("#settings-cancel");
    await closed(SETTINGS);

    await open(RECORDS);
    const line = await app.press("#records-scope");
    await answer();
    expect(await value<boolean>(RECORDS.drawn)).toBe(false);
    await line.release();
    await app.until(RECORDS.drawn, "the plan of the records place drawn after the click");
    await app.click("#records-cancel");
    await closed(RECORDS);

    // The click closes the dialog, so the answer it held back draws nothing.
    await open(RECORDS);
    const leave = await app.press("#records-cancel");
    await answer();
    await leave.release();
    await closed(RECORDS);
    expect(await afterRelease(RECORDS.drawn)).toBe(false);
  });

  it("draws no plan whose answer came during a press where the dialog asked another before the release: the settings opened anew show no base until their own plan is drawn, and in the records dialog the button that commits stays off until the plan of the command in the field is drawn (S7)", async () => {
    await open(SETTINGS);
    const before = await app.press("#settings-merges-hint");
    await answer();
    // The keyboard closes the dialog and opens it again while the button is down, here through the page's own clicks.
    await value(`(() => { window.__held = []; document.getElementById("settings-cancel").click(); document.querySelector('#repositories section[data-repository="1"] .repository-menu').click(); [...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Settings").click(); })()`);
    expect(await value<unknown[]>(`[${isOpen(SETTINGS)}, window.__held.length]`)).toEqual([true, 1]);
    await before.release();
    expect(await afterRelease(SETTINGS.drawn)).toBe(false);
    await answer();
    await app.until(SETTINGS.drawn, "the plan of the second opening drawn");
    await app.click("#settings-cancel");
    await closed(SETTINGS);

    /** Types a command over the field's as one input, and waits until the page holds back the plan the dialog asks of it. */
    const command = async (typed: string): Promise<void> => {
      await value(`(() => { window.__held = []; const field = document.getElementById("records-gate"); field.value = ${JSON.stringify(typed)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
      await app.until("window.__held.length === 1", `the plan of ${typed} asked`);
    };
    /** Whether the button is on, and which of the two commands a file of the plan shown holds. */
    const shown = `[!document.getElementById("records-submit").disabled, ...["make first", "make second"].filter((typed) => document.getElementById("records-files").textContent.includes(typed))]`;
    await open(RECORDS);
    await answer();
    await app.until(RECORDS.drawn, "the plan of the records place drawn");
    await command("make first");
    const held = await app.press("#records-scope");
    await answer();
    await command("make second");
    await held.release();
    expect(await afterRelease<unknown[]>(shown)).toEqual([false]);
    await answer();
    await app.until(`!document.getElementById("records-submit").disabled`, "the plan of the second command drawn");
    expect(await value<unknown[]>(shown)).toEqual([true, "make second"]);
    await app.click("#records-cancel");
    await closed(RECORDS);
  });

  it("keeps the records dialog's box and the box of Not now where the first frame drew them once the plan is drawn, and says that it reads until then: for a setup, for the move of an older check, and for a repository that holds every part, whose Close stands in Not now's box and whose main button is neither drawn, reached nor named (S2, S5, S8)", async () => {
    const reading = `[document.getElementById("records-reading").hidden, document.getElementById("records-reading").textContent]`;
    /** The dialog opened and its plan drawn, with the words of its buttons as a screen reader reads them. */
    const shown = async (): Promise<string[]> => {
      const first = await open(RECORDS);
      expect(await value<unknown[]>(reading)).toEqual([false, READING_SAYS]);
      expect(await named()).toEqual(["Not now", "Set up and commit"]);
      await answer();
      await app.until(RECORDS.drawn, "the plan of the records place drawn");
      expect(await value<Boxes>(boxesOf(RECORDS))).toEqual(first);
      expect(first[0]?.[3]).toBe(680);
      return named();
    };
    const leave = async (): Promise<void> => {
      await app.click("#records-cancel");
      await closed(RECORDS);
    };
    // The setup's plan is longer than the dialog, so it scrolls. The page draws scroll bars that take room here, as a Mac whose settings always show them does.
    await value(`void (() => { const bars = new CSSStyleSheet(); bars.replaceSync("dialog::-webkit-scrollbar { width: 15px; }"); document.adoptedStyleSheets = [bars]; })()`);
    try {
      expect(await shown()).toEqual(["Not now", "Set up and commit"]);
      expect(await value<boolean>(`(() => { const dialog = document.getElementById("records-dialog"); return dialog.scrollHeight > dialog.clientHeight && dialog.clientWidth < dialog.offsetWidth; })()`)).toBe(true);
      // Nothing of what scrolls shows under the foot: the last point of the dialog, where the card's edge is drawn, is the foot's too.
      expect(await value<boolean>(`(() => { const dialog = document.getElementById("records-dialog"); const box = dialog.getBoundingClientRect(); return document.elementFromPoint(box.left + box.width / 2, box.bottom - 0.5)?.matches("#records-form > .row.end") ?? false; })()`)).toBe(true);
    } finally {
      await value("void (document.adoptedStyleSheets = [])");
    }
    await leave();

    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify({ "Broad gate": "make check" })}\n`);
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), workflowText("0.0.1"));
    commit("chore: the records place of Owlery 0.0.1");
    await pressRefresh(app);
    expect(await shown()).toEqual(["Not now", "Move and commit"]);
    // The workflow the move would write, which the dialog shows whole, is the one of this app.
    const current = await value<string>(`document.querySelector("#records-files pre").textContent`);
    await leave();

    writeFileSync(join(made.repo, WORKFLOW), current);
    commit("chore: the check of this app");
    await pressRefresh(app);
    expect(await shown()).toEqual(["Close"]);
    expect(await value<unknown[]>(`(() => { const main = document.getElementById("records-submit"); main.focus(); return [getComputedStyle(main).visibility, document.activeElement === main, main.getBoundingClientRect().width > 0]; })()`)).toEqual(["hidden", false, true]);
    // The room a short plan leaves stands above the foot, whose buttons keep the padding's distance from the dialog's lower edge.
    expect(await value<number>(`(() => { const dialog = document.getElementById("records-dialog"); return dialog.getBoundingClientRect().bottom - document.getElementById("records-cancel").getBoundingClientRect().bottom - parseFloat(getComputedStyle(dialog).paddingBottom); })()`)).toBe(0);
    await leave();
  });
});
