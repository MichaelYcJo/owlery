// layer: app
// The budgets of the Settings dialog in the built app, on the daemon the
// app starts (`src/daemon/main.ts`) over a run folder: the dialog draws the
// budgets that daemon read from `budgets.json` and sent in `ready`, the status
// line names the file the daemon kept aside for the values it did not read, a Save
// keeps what the person typed in that file and the window draws it again at
// the next opening from what the daemon then sent, and a value that does not
// read is refused in the dialog with nothing kept. One start of the app
// serves every case, so the cases run in the order they stand in.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { readDiscovery } from "../src/daemon/discovery";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { BUDGETS_FILE } from "../src/daemon/budgets";

const SETTINGS_OPEN = `document.getElementById("app-settings-dialog")?.open === true`;

/** What a field of the budgets shows: the row's name, and what its field of tokens and its field of dollars hold with their placeholders. */
type Shown = { row: string; tokens: string; usd: string; placeholders: string[] }[];

/** The `budgets.json` the daemon finds at its start: the review rounds at 400,000 tokens, a work item at $20.00, the build's dollars at 0 so that it reads as no budget, and the frame's tokens a string. */
const FILE = { stages: { round: { tokens: 400_000, usd: null }, build: { tokens: 50_000, usd: 0 }, frame: { tokens: "many", usd: 2.5 } }, workItem: { tokens: null, usd: 20 } };

/** What the daemon writes in its place at its start: the values of `FILE` it read, and null for each that did not read. */
const READ = { stages: { round: { tokens: 400_000, usd: null }, build: { tokens: 50_000, usd: null }, frame: { tokens: null, usd: 2.5 } }, workItem: { tokens: null, usd: 20 } };

describe.skipIf(process.platform !== "darwin")("the budgets of the Settings dialog in the built app", () => {
  let app: BuiltApp;
  const file = (): unknown => {
    const path = join(app.userData, "run", BUDGETS_FILE);
    return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
  };
  const shown = (): Promise<Shown> =>
    app.evaluate(`[...document.querySelectorAll("#app-settings-budget-rows .budget")].map((part) => ({ row: part.querySelector(".budget-name").textContent, tokens: part.querySelector('[id$="-tokens"]').value, usd: part.querySelector('[id$="-usd"]').value, placeholders: [...part.querySelectorAll("input")].map((field) => field.placeholder) }))`);
  // The buttons stay at the foot of the window whatever the dialog's scroll, so no press of them scrolls first.
  const save = async (): Promise<void> => {
    await app.click("#app-settings-submit");
  };
  const cancel = async (): Promise<void> => {
    await app.click("#app-settings-cancel");
  };
  const open = async (): Promise<void> => {
    await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("settings").click()`);
    await app.until(`${SETTINGS_OPEN} && document.querySelectorAll("#app-settings-budget-rows .budget").length === 8`, "the Settings dialog with a row of budgets for each stage and for each work item");
  };
  /** A person's typing in a budget's field, over what it held, after the dialog's scroll brought the field into the window. */
  const type = async (key: string, unit: "tokens" | "usd", text: string): Promise<void> => {
    const selector = `#app-settings-budget-${key}-${unit}`;
    await app.evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: "center" })`);
    await app.click(selector);
    await app.evaluate(`document.querySelector(${JSON.stringify(selector)}).select()`);
    await app.type(selector, text);
  };

  beforeAll(async () => {
    // `SHELL` is a program that prints nothing, so the daemon's lookup at its start finds no `claude`.
    app = await BuiltApp.start({ SHELL: "/usr/bin/true" }, { inspectMain: true, writeRun: (runDir) => writeFileSync(join(runDir, BUDGETS_FILE), JSON.stringify(FILE), { mode: 0o600 }) });
    // Two values of the file do not read, so the status line says, in place of the daemon's state, that the daemon kept the file aside (#281).
    await app.until(`document.getElementById("status")?.textContent.startsWith("Owlery could not read all of the budgets you set, so it kept the file as ")`, "the kept file of budgets in the status line");
  }, 120_000);

  afterAll(async () => {
    expect(await app.stop()).toEqual([]);
  }, STOP_MS);

  // The cases share one app, so a dialog a failed case leaves open would keep every later case from opening one.
  afterEach(...atRestAfterFailure(() => app));

  it("draws the budgets the built daemon read from its run folder, each value that did not read as no budget, with a comma at each thousand and two decimals (scenarios 1 and 13)", async () => {
    await open();
    const none = ["No budget", "No budget"];
    expect(await shown()).toEqual([
      { row: "Frames", tokens: "", usd: "2.50", placeholders: none },
      { row: "Builds", tokens: "50,000", usd: "", placeholders: none },
      { row: "Review rounds", tokens: "400,000", usd: "", placeholders: none },
      { row: "Fix passes", tokens: "", usd: "", placeholders: none },
      { row: "Inspection", tokens: "", usd: "", placeholders: none },
      { row: "Judgments between rounds", tokens: "", usd: "", placeholders: none },
      { row: "Release settles", tokens: "", usd: "", placeholders: none },
      { row: "Each work item", tokens: "", usd: "20.00", placeholders: none },
    ]);
    // Each field is named for a screen reader by its row and its unit, and asks the keyboard for digits, with a point for dollars.
    expect(await app.evaluate<string[][]>(`[...document.querySelectorAll("#app-settings-budget-rows input")].map((field) => [field.getAttribute("aria-label"), field.inputMode])`)).toEqual(
      ["Frames", "Builds", "Review rounds", "Fix passes", "Inspection", "Judgments between rounds", "Release settles", "Each work item"].flatMap((row) => [
        [`${row}, Tokens`, "numeric"],
        [`${row}, Dollars`, "decimal"],
      ]),
    );
    expect(await app.evaluate<string>(`document.querySelector("#app-settings-budgets > h3").textContent`)).toBe("Budgets");
    expect(await app.evaluate<string>(`document.getElementById("app-settings-budgets-says").textContent`)).toContain("A pane's stages are held by no budget.");
    // A Save that changed no field sends nothing, so the daemon does not write the file again: each write puts a new file in its place. The daemon wrote the values it read at its start, and the file as the person left it stands where the status line says.
    const inode = (): number => statSync(join(app.userData, "run", BUDGETS_FILE)).ino;
    const before = inode();
    await save();
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Save");
    expect(inode()).toBe(before);
    expect(file()).toEqual(READ);
    const kept = readdirSync(join(app.userData, "run")).filter((name) => name.startsWith("budgets-unread-"));
    expect(kept.map((name) => JSON.parse(readFileSync(join(app.userData, "run", name), "utf8")))).toEqual([FILE]);
    expect(await app.evaluate<string>(`document.getElementById("status").textContent`)).toContain(`/run/${kept[0] ?? ""} and started with those it could read.`);
  });

  it("keeps what a person types at Save in the daemon's file, shows it at the next opening from what the daemon sent, and takes a budget away where its field is emptied (scenario 1)", async () => {
    await open();
    await type("round", "tokens", "1,500,000");
    await type("fix-pass", "usd", "7.5");
    await type("workItem", "usd", "");
    await type("workItem", "tokens", "30000");
    await save();
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Save");
    expect(file()).toEqual({
      stages: {
        frame: { tokens: null, usd: 2.5 },
        build: { tokens: 50_000, usd: null },
        round: { tokens: 1_500_000, usd: null },
        "fix-pass": { tokens: null, usd: 7.5 },
      },
      workItem: { tokens: 30_000, usd: null },
    });

    await open();
    expect(await shown()).toEqual([
      { row: "Frames", tokens: "", usd: "2.50", placeholders: ["No budget", "No budget"] },
      { row: "Builds", tokens: "50,000", usd: "", placeholders: ["No budget", "No budget"] },
      { row: "Review rounds", tokens: "1,500,000", usd: "", placeholders: ["No budget", "No budget"] },
      { row: "Fix passes", tokens: "", usd: "7.50", placeholders: ["No budget", "No budget"] },
      { row: "Inspection", tokens: "", usd: "", placeholders: ["No budget", "No budget"] },
      { row: "Judgments between rounds", tokens: "", usd: "", placeholders: ["No budget", "No budget"] },
      { row: "Release settles", tokens: "", usd: "", placeholders: ["No budget", "No budget"] },
      { row: "Each work item", tokens: "30,000", usd: "", placeholders: ["No budget", "No budget"] },
    ]);
    await cancel();
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed");
  });

  it("scrolls the dialog, which stands taller than the window, and keeps its buttons in the window at the top of the scroll and at its end", async () => {
    await open();
    const buttons = `(() => { const dialog = document.getElementById("app-settings-dialog"); const view = dialog.getBoundingClientRect(); return ["app-settings-cancel", "app-settings-submit"].map((id) => { const box = document.getElementById(id).getBoundingClientRect(); return box.top >= view.top && box.bottom <= view.bottom; }); })()`;
    expect(await app.evaluate<boolean>(`document.getElementById("app-settings-dialog").scrollHeight > document.getElementById("app-settings-dialog").clientHeight`)).toBe(true);
    expect(await app.evaluate<boolean[]>(buttons)).toEqual([true, true]);
    await app.evaluate(`document.getElementById("app-settings-dialog").scrollTop = document.getElementById("app-settings-dialog").scrollHeight`);
    expect(await app.evaluate<boolean[]>(buttons)).toEqual([true, true]);
    // At the end of the scroll the last row stands above the buttons and is not covered by them.
    expect(await app.evaluate<boolean>(`document.getElementById("app-settings-budget-workItem-usd").getBoundingClientRect().bottom <= document.getElementById("app-settings-cancel").getBoundingClientRect().top`)).toBe(true);
    await cancel();
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed");
  });

  it("keeps what a person typed where another window changes the budgets while the dialog is open, and draws that change in the fields the person did not touch (scenario 1)", async () => {
    await open();
    await type("round", "tokens", "2,000,000");
    // Another window of the same daemon replaces the budgets: the work item's dollars are $25.00, and every other budget is gone.
    const discovery = readDiscovery(join(app.userData, "run"));
    if (!discovery) throw new Error("the daemon wrote no discovery file");
    const other = new WebSocket(`ws://127.0.0.1:${String(discovery.port)}`);
    try {
      await new Promise<void>((resolve, reject) => {
        other.once("open", () => resolve());
        other.once("error", reject);
      });
      other.send(JSON.stringify({ type: "hello", token: discovery.token }));
      other.send(JSON.stringify({ type: "setBudgets", requestId: 1, budgets: { stages: {}, workItem: { tokens: null, usd: 25 } } }));
      await app.until(`document.getElementById("app-settings-budget-workItem-usd").value === "25.00"`, "the other window's budget in the dialog");
      expect((await shown()).map(({ tokens, usd }) => [tokens, usd])).toEqual([
        ["", ""],
        ["", ""],
        ["2,000,000", ""],
        ["", ""],
        ["", ""],
        ["", ""],
        ["", ""],
        ["", "25.00"],
      ]);
    } finally {
      other.close();
    }
    await cancel();
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed");
  });

  it("refuses a value that does not read in a sentence that names its row and its field, keeps the dialog open on what was typed, and keeps and sends nothing (scenario 2)", async () => {
    const before = file();
    await open();
    await type("inspection", "usd", "1.234");
    await save();
    await app.until(`document.getElementById("app-settings-error").textContent !== ""`, "the refusal in the Settings dialog");
    expect(await app.evaluate<string>(`document.getElementById("app-settings-error").textContent`)).toBe('The "Dollars" budget of "Inspection" takes an amount of dollars above 0 with at most two decimals, and "1.234" is not one.');
    expect(await app.evaluate<boolean>(SETTINGS_OPEN)).toBe(true);
    expect((await shown())[4]?.usd).toBe("1.234");
    await type("inspection", "usd", "");
    await type("build", "tokens", "0");
    await save();
    await app.until(`document.getElementById("app-settings-error").textContent.includes("Builds")`, "the refusal of the next value");
    expect(await app.evaluate<string>(`document.getElementById("app-settings-error").textContent`)).toBe('The "Tokens" budget of "Builds" takes a whole number of tokens from 1, and "0" is not one.');
    expect(file()).toEqual(before);
    await cancel();
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed");
    // The cancel leaves the daemon's budgets as they were, and the next opening draws them and not what was typed: the work item's $25.00, which another window set, and no budget on the stage where "0" was typed.
    await open();
    expect((await shown()).map(({ tokens, usd }) => [tokens, usd])).toEqual([["", ""], ["", ""], ["", ""], ["", ""], ["", ""], ["", ""], ["", ""], ["", "25.00"]]);
    await cancel();
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed");
  });
});
