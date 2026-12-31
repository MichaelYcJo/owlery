// layer: app
// A repository's setup in its settings and the "New work item" form (#1094)
// in the built app: the person's approval of its command, and a setup of
// their own, on a temporary repository whose main checkout holds a
// `.worktreesetup`: the "New work item" form asks with its box clear, and a
// creation by Return runs no command; the approval of a command the file no
// longer holds is refused, with the new command shown and its box clear; a
// creation with the box ticked runs the command in its worktree; and the
// repository's settings say what an approval does not cover (#2012), take the
// approval back, give it, and refuse a command that moved on, after which
// "Run setup again" runs the command for the work item made without it. Then the settings show both files of the
// repository and take a command and patterns of the person's own, which a new
// worktree gets with nothing written in the main checkout, and stay open at a
// save of a pattern that does nothing, which the view of a work item made
// with it names, and at one the person typed over (#2036). The app's login shell is `/bin/sh`, and the
// commands write one file in the worktree, whose lines the cases read. What
// the daemon runs on each path stands in `daemon-setup-approval.test.ts` and
// `daemon-person-setup.test.ts`, and what the window says and sends in
// `view-setup-approval.test.ts` and `view-repository-setup.test.ts`.
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { idleSays } from "../src/daemon/idle-patterns";
import { savedSays } from "../src/daemon/repository-settings";
import { APPROVAL_MOVED } from "../src/daemon/setup-command";
import { UNAPPROVED_SAYS } from "../src/renderer/view/facts";
import { APPROVAL_SAYS } from "../src/renderer/view/setup-approval";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { temporaryRepository } from "./repositories";
import { until } from "./waits";

/** The page's script that holds each message of a type in `window.__held` until `window.__letGo` sends it, and holds none once that is called with true. */
const holdEach = (type: string): string => `void (() => {
  window.__held = [];
  const send = WebSocket.prototype.send;
  let socket;
  WebSocket.prototype.send = function (data) {
    if (String(data).includes(${JSON.stringify(JSON.stringify({ type }).slice(1, -1))})) { socket = this; window.__held.push(data); }
    else send.call(this, data);
  };
  window.__letGo = (last) => { if (last) WebSocket.prototype.send = send; for (const data of window.__held.splice(0)) send.call(socket, data); };
})()`;

const FIRST = "echo first >> setup-ran.txt";
const SECOND = "echo second >> setup-ran.txt";
const OWN = "echo own >> setup-ran.txt\necho lines >> setup-ran.txt";

describe("a repository's setup in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  /** The worktree of the work item made without the command. */
  let without: string;

  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const names = (command: string): void => writeFileSync(join(made.repo, ".worktreesetup"), `${command}\n`);
  /** What the commands wrote in a worktree, or null where none ran. */
  const ran = (worktree: string): string | null => (existsSync(join(worktree, "setup-ran.txt")) ? readFileSync(join(worktree, "setup-ran.txt"), "utf8") : null);
  /** Whether the form's question stands, its command and its box. */
  const ASKED = `[!document.getElementById("work-item-approve-field").hidden, document.getElementById("work-item-approve-command").textContent, document.getElementById("work-item-approve").checked]`;
  /** The same of the settings' part. */
  const SHOWN = `[!document.getElementById("settings-command-field").hidden, document.getElementById("settings-command-text").textContent, document.getElementById("settings-command").checked]`;
  /** Whether the settings' sentence under the box says what an approval does not cover. */
  const COVERS_SAID = `document.getElementById("settings-command-says").textContent.includes(${JSON.stringify(APPROVAL_SAYS)})`;
  const says = (part: string, expected: [boolean, string, boolean], what: string): Promise<void> => app.until(`JSON.stringify(${part}) === ${JSON.stringify(JSON.stringify(expected))}`, what);
  const closed = (dialog: string): Promise<void> => app.until(`!document.getElementById("${dialog}").open`, `${dialog} closed`);
  const SETUP_SAYS = `document.querySelector("#view-detail section.setup .setup-says")?.textContent`;

  /** Opens the form on the repository, and gives the folder its plan names. A form that holds the folder from its last opening asks its one plan by itself, and typing it again would ask another later, which would show a changed command before the press that a case reads. */
  const openForm = async (): Promise<string> => {
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, "the form");
    await value(`(() => { const field = document.getElementById("work-item-repo"); if (field.value !== ${JSON.stringify(made.repo)}) { field.value = ${JSON.stringify(made.repo)}; field.dispatchEvent(new Event("input", { bubbles: true })); } document.getElementById("work-item-kind").value = "shell"; document.getElementById("work-item-kind").dispatchEvent(new Event("change", { bubbles: true })); })()`);
    await app.until(`document.getElementById("work-item-worktree").textContent !== ""`, "the plan of the folder");
    return value<string>(`document.getElementById("work-item-worktree").textContent`);
  };
  const openSettings = async (): Promise<void> => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Settings").click()`);
    await app.until(`document.getElementById("settings-dialog").open`, "the repository's settings");
  };

  const PATTERNS_FIELD = `document.getElementById("settings-own-patterns").value`;
  /** Puts a text into a field of the open settings, as typed. */
  const typeInSettings = (field: string, text: string): Promise<void> => value(`(() => { const field = document.getElementById(${JSON.stringify(field)}); field.value = ${JSON.stringify(text)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  /** Whether the settings draw the text in the refusal's place as what waits on the person, and not as a failure. */
  const CARRIED_OUT = `document.getElementById("settings-error").classList.contains("carried-out")`;
  /** Waits until the open settings tell of one line that does nothing, as of a save that was carried out, and "Save" is on again. */
  const tellsOf = (line: string): Promise<void> => app.until(`document.getElementById("settings-dialog").open && document.getElementById("settings-error").textContent === ${JSON.stringify(savedSays([idleSays({ lines: [{ line, leavesOut: line.startsWith("!") }], failure: null })]))} && ${CARRIED_OUT} && !document.getElementById("settings-submit").disabled`, `the settings open, telling of the line ${line}`);
  /** The person's patterns as the daemon's store keeps them. */
  const storedPatterns = (): string | undefined => (JSON.parse(readFileSync(join(app.userData, "run", "repositories.json"), "utf8")) as { repositories: { setupOwn?: { patterns?: string } }[] }).repositories[0]?.setupOwn?.patterns;

  /** Presses the settings' box, scrolled to as a person does, since the dialog is taller than the window. */
  const tickInSettings = async (): Promise<void> => {
    await value(`document.getElementById("settings-command-says").scrollIntoView({ block: "center" })`);
    await app.click("#settings-command");
  };

  beforeAll(async () => {
    made = temporaryRepository();
    names(FIRST);
    app = await BuiltApp.start({ OWLERY_WORKTREES: made.root, SHELL: "/bin/sh" });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  // Each case opens the form or the settings itself, so it starts from a page loaded anew, which holds back none of the sends a failed case held (`holdEach`).
  afterEach(...atRestAfterFailure(() => app, () => undefined));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("asks with the box clear, makes the work item at Return and runs no command, and its view says what did not run and how it runs later (S1)", async () => {
    without = await openForm();
    await says(ASKED, [true, FIRST, false], "the form's question about the command");
    await app.click("#work-item-title");
    await app.key("#work-item-title", KEYS.Enter);
    await closed("work-item-dialog");
    await app.until(`${SETUP_SAYS} === ${JSON.stringify(UNAPPROVED_SAYS)}`, "the view's section saying the command did not run");
    expect(await value<string>(`document.querySelector("#view-detail section.setup .setup-command").textContent`)).toBe(`Command: ${FIRST}`);
    expect([existsSync(without), ran(without)]).toEqual([true, null]);
    expect(await value<string[]>(`[...document.querySelectorAll("#tabs .tab .label")].map((label) => label.textContent)`)).toEqual(["Shell"]);
  });

  it("refuses the approval of a command the file no longer holds, makes nothing, and shows the new command with its box clear, whose approval runs it in the new worktree, and then asks no more (S2, S3)", async () => {
    await openForm();
    await says(ASKED, [true, FIRST, false], "the question asked again, its box clear");
    await app.click("#work-item-approve");
    await says(ASKED, [true, FIRST, true], "the box ticked");
    // An opening keeps no tick of the one before it.
    await app.click("#work-item-cancel");
    await closed("work-item-dialog");
    const worktree = await openForm();
    await says(ASKED, [true, FIRST, false], "the question in the form opened again, its box clear");
    await app.click("#work-item-approve");
    names(SECOND);
    await app.click("#work-item-create");
    await app.until(`document.getElementById("work-item-error").textContent === ${JSON.stringify(APPROVAL_MOVED)}`, "the refusal in the form");
    await says(ASKED, [true, SECOND, false], "the new command, its box clear");
    expect([existsSync(worktree), await value<boolean>(`document.getElementById("work-item-create").disabled`)]).toEqual([false, false]);
    await app.click("#work-item-approve");
    await app.click("#work-item-create");
    await closed("work-item-dialog");
    await until(() => (ran(worktree) === "second\n" ? true : undefined), "the command's line in the new worktree", { read: () => ran(worktree) });
    await openForm();
    await app.until(`document.getElementById("work-item-setup").textContent === ${JSON.stringify(`Then runs the repository's setup command: ${SECOND}`)}`, "the approved command in the form");
    expect((await value<unknown[]>(ASKED))[0]).toBe(false);
    await app.click("#work-item-cancel");
    await closed("work-item-dialog");
  });

  it("takes the approval back and gives it in the repository's settings, says there with the box ticked and clear what an approval does not cover (#2012), refuses there a command that moved on with the new one shown, and then runs the command for the work item made without it (S5, S6)", async () => {
    await openSettings();
    await says(SHOWN, [true, SECOND, true], "the approved command, its box ticked");
    await app.until(COVERS_SAID, "what the approval does not cover, under the ticked box");
    await tickInSettings();
    await app.click("#settings-submit");
    await closed("settings-dialog");
    await openSettings();
    await says(SHOWN, [true, SECOND, false], "the command, its approval taken back");
    await app.until(COVERS_SAID, "what an approval does not cover, under the clear box");
    await tickInSettings();
    names(FIRST);
    await app.click("#settings-submit");
    await app.until(`document.getElementById("settings-error").textContent === ${JSON.stringify(APPROVAL_MOVED)}`, "the refusal in the settings");
    await says(SHOWN, [true, FIRST, false], "the new command, its box clear");
    await tickInSettings();
    await app.click("#settings-submit");
    await closed("settings-dialog");
    await app.click(`#repositories button[data-work-item="1"]`);
    await app.until(`${SETUP_SAYS} === ${JSON.stringify(UNAPPROVED_SAYS)}`, "the view of the work item made without the command");
    await app.click("#view-detail section.setup button");
    await until(() => (ran(without) === "first\n" ? true : undefined), "the command's line in the first worktree", { read: () => ran(without) });
  });

  it("shows both files in the settings, takes a command and patterns of the person's own there, runs that command and copies what either text names in a new worktree but for the file and the part of a folder the person leaves out, and writes nothing in the main checkout (S1, S2, S3, S4, #2033)", async () => {
    const status = (): string => execFileSync("git", ["-C", made.repo, "status", "--porcelain"], { encoding: "utf8" });
    appendFileSync(join(made.repo, ".git", "info", "exclude"), ".env\nlocal.key\nother.key\nleft.key\nconfig/\n");
    writeFileSync(join(made.repo, ".worktreeinclude"), ".env\nleft.key\nconfig/\n");
    mkdirSync(join(made.repo, "config"));
    for (const name of [".env", "local.key", "other.key", "left.key", "config/dev.env", "config/prod.env"]) writeFileSync(join(made.repo, name), `${name}\n`);
    const before = status();
    const PATTERNS = "local.key\n!left.key\n!config/prod.env";
    const FIELDS = `[document.getElementById("settings-own-command").value, document.getElementById("settings-own-patterns").value]`;
    await openSettings();
    await says(SHOWN, [true, FIRST, true], "the repository's command, approved");
    expect(await value<unknown[]>(`[document.getElementById("settings-patterns-part").hidden, document.getElementById("settings-patterns-text").textContent, ...${FIELDS}]`)).toEqual([false, ".env\nleft.key\nconfig/", "", ""]);
    await typeInSettings("settings-own-command", OWN);
    await typeInSettings("settings-own-patterns", PATTERNS);
    await says(SHOWN, [true, FIRST, false], "the repository's command, its box clear");
    expect(await value<boolean>(`document.getElementById("settings-command").disabled`)).toBe(true);
    await app.click("#settings-submit");
    await closed("settings-dialog");
    expect(status()).toBe(before);
    const worktree = await openForm();
    await app.until(`document.getElementById("work-item-setup").textContent === ${JSON.stringify(`Copies the ignored files the setup names from the main checkout. Then runs your setup command: ${OWN}`)}`, "the person's command in the form");
    expect((await value<unknown[]>(ASKED))[0]).toBe(false);
    await app.click("#work-item-create");
    await closed("work-item-dialog");
    await until(() => (ran(worktree) === "own\nlines\n" ? true : undefined), "both lines of the person's command in the new worktree", { read: () => ran(worktree) });
    expect([".env", "local.key", "other.key", "left.key"].map((name) => existsSync(join(worktree, name)))).toEqual([true, true, false, false]);
    expect(readdirSync(join(worktree, "config"))).toEqual(["dev.env"]);
    expect(status()).toBe(before);
    // Once cleared, the repository's command stands again under the approval it had.
    await openSettings();
    await says(SHOWN, [true, FIRST, false], "the repository's command, not run");
    expect(await value<string[]>(FIELDS)).toEqual([OWN, PATTERNS]);
    // A text typed and not saved is gone at the next opening.
    await typeInSettings("settings-own-command", "echo unsaved");
    await typeInSettings("settings-own-patterns", "other.key");
    await app.click("#settings-cancel");
    await closed("settings-dialog");
    await openSettings();
    await says(SHOWN, [true, FIRST, false], "the settings opened again");
    expect(await value<string[]>(FIELDS)).toEqual([OWN, PATTERNS]);
    await typeInSettings("settings-own-command", "");
    await says(SHOWN, [true, FIRST, true], "the repository's command, its approval standing");
    await app.click("#settings-submit");
    await closed("settings-dialog");
    await openForm();
    await app.until(`document.getElementById("work-item-setup").textContent.endsWith(${JSON.stringify(`Then runs the repository's setup command: ${FIRST}`)})`, "the repository's command in the form");
    await app.click("#work-item-cancel");
    await closed("work-item-dialog");
  });

  it("stays open at a save whose line keeps nothing out, names the line and says that the settings are saved; keeps the line at a second press, after which the view of a new work item names it in its setup and its file stands in the worktree; and stores the line set back to what it was at the opening, closes, and copies no such file into a new worktree (S1, S2, S13 of #2036)", async () => {
    await openSettings();
    const before = await value<string>(PATTERNS_FIELD);
    expect(before).toContain("\n!config/prod.env");
    const mistyped = before.replace("!config/prod.env", "!config/prdo.env");
    await typeInSettings("settings-own-patterns", mistyped);
    await app.click("#settings-submit");
    await tellsOf("!config/prdo.env");
    expect([await value<boolean>(`document.getElementById("settings-dialog").open`), storedPatterns()]).toEqual([true, mistyped]);
    await app.click("#settings-submit");
    await closed("settings-dialog");
    expect(storedPatterns()).toBe(mistyped);
    const copiedInto = await openForm();
    await app.click("#work-item-create");
    await closed("work-item-dialog");
    // The setup reaches the view once the files are copied.
    await app.until(`document.querySelector("#view-detail section.setup .kept-nothing")?.textContent.includes('kept nothing out:\\n"!config/prdo.env"\\n')`, "the line that kept nothing out in the view of the new work item");
    expect(readdirSync(join(copiedInto, "config")).sort()).toEqual(["dev.env", "prod.env"]);
    // Opened on a line that does something, mistyped, and set back.
    await openSettings();
    await typeInSettings("settings-own-patterns", before);
    await app.click("#settings-submit");
    await closed("settings-dialog");
    await openSettings();
    await typeInSettings("settings-own-patterns", mistyped);
    await app.click("#settings-submit");
    await tellsOf("!config/prdo.env");
    await typeInSettings("settings-own-patterns", before);
    await app.click("#settings-submit");
    await closed("settings-dialog");
    expect(storedPatterns()).toBe(before);
    const worktree = await openForm();
    await app.click("#work-item-create");
    await closed("work-item-dialog");
    // The command runs once the files are copied.
    await until(() => (ran(worktree) === "first\n" ? true : undefined), "the command's line in the new worktree", { read: () => ran(worktree) });
    expect(readdirSync(join(worktree, "config"))).toEqual(["dev.env"]);
  });

  it("stays open at an answer with no text where the person changed a field meanwhile, and saves that at the next press (S9 of #2036)", async () => {
    const SAVED = `document.getElementById("settings-error").textContent.startsWith("The settings are saved as they were when you pressed Save.") && ${CARRIED_OUT} && !document.getElementById("settings-submit").disabled`;
    await value(holdEach("setRepository"));
    await openSettings();
    const before = await value<string>(PATTERNS_FIELD);
    await typeInSettings("settings-own-patterns", `${before}\n# one`);
    await app.click("#settings-submit");
    await app.until(`window.__held.length === 1`, "the save held in the page");
    await typeInSettings("settings-own-patterns", `${before}\n# two`);
    await value("window.__letGo()");
    await app.until(SAVED, "the settings open, saying that the save holds what stood at the press");
    expect([await value<string>(PATTERNS_FIELD), storedPatterns()]).toEqual([`${before}\n# two`, `${before}\n# one`]);
    await app.click("#settings-submit");
    await app.until(`window.__held.length === 1`, "the save of what was typed meanwhile");
    // Another field than those of the person's own setup.
    await typeInSettings("settings-name", "Typed");
    await value("window.__letGo(true)");
    await app.until(SAVED, "the settings open for the name typed meanwhile");
    expect([await value<string>(`document.getElementById("settings-name").value`), storedPatterns()]).toEqual(["Typed", `${before}\n# two`]);
    await typeInSettings("settings-name", "");
    await typeInSettings("settings-own-patterns", before);
    await app.click("#settings-submit");
    await closed("settings-dialog");
    expect(storedPatterns()).toBe(before);
  });

  it("sends what is typed while a save is answered at the next press, shows the answer in the status line where the settings closed before it, and draws a refusal after it as a refusal (S2, S11 of #2036)", async () => {
    await value(holdEach("setRepository"));
    await openSettings();
    const before = await value<string>(PATTERNS_FIELD);
    await typeInSettings("settings-own-patterns", "!first.env");
    await app.click("#settings-submit");
    await app.until(`window.__held.length === 1`, "the save held in the page");
    await typeInSettings("settings-own-patterns", "!second.env");
    await value("window.__letGo()");
    await tellsOf("!first.env");
    await app.click("#settings-submit");
    await app.until(`window.__held.length === 1`, "the save of what was typed meanwhile");
    await app.click("#settings-cancel");
    await closed("settings-dialog");
    // The settings closed before this answer, so the status line says it. The first answer stood in the settings alone.
    await value("window.__letGo()");
    await app.until(`document.getElementById("status").textContent.includes('"!second.env"')`, "the answer in the status line");
    expect([storedPatterns(), await value<boolean>(`document.getElementById("settings-dialog").open`)]).toEqual(["!second.env", false]);
    await value("window.__letGo(true)");
    // A refusal of the plan, which the settings show in the same place, is drawn as one.
    renameSync(join(made.repo, ".git"), join(made.repo, ".git-away"));
    try {
      await openSettings();
      await app.until(`document.getElementById("settings-error").textContent !== ""`, "the refusal of the plan in the settings");
      expect(await value<boolean>(CARRIED_OUT)).toBe(false);
    } finally {
      renameSync(join(made.repo, ".git-away"), join(made.repo, ".git"));
    }
    await app.click("#settings-cancel");
    await closed("settings-dialog");
    await openSettings();
    await typeInSettings("settings-own-patterns", before);
    await app.click("#settings-submit");
    await closed("settings-dialog");
  });

  it("keeps the answer to a save above the refusal of the plan that comes after it (#2036)", async () => {
    await value(holdEach("planWorkItem"));
    await openSettings();
    await app.until(`window.__held.length === 1`, "the settings' plan held in the page");
    const before = await value<string>(PATTERNS_FIELD);
    await typeInSettings("settings-own-patterns", "!nothing.env");
    await app.click("#settings-submit");
    await tellsOf("!nothing.env");
    const answer = await value<string>(`document.getElementById("settings-error").textContent`);
    renameSync(join(made.repo, ".git"), join(made.repo, ".git-away"));
    try {
      await value("window.__letGo(true)");
      await app.until(`document.getElementById("settings-error").textContent !== ${JSON.stringify(answer)}`, "the refusal of the plan in the settings");
      expect(await value<unknown[]>(`[document.getElementById("settings-error").textContent.startsWith(${JSON.stringify(`${answer}\n`)}), ${CARRIED_OUT}]`)).toEqual([true, true]);
    } finally {
      renameSync(join(made.repo, ".git-away"), join(made.repo, ".git"));
    }
    await typeInSettings("settings-own-patterns", before);
    await app.click("#settings-submit");
    await closed("settings-dialog");
  });

  it("shows the code of a character a person cannot see in the form and in the settings, says on the box how many lines the command has, and approves the file's own text (S11)", async () => {
    names("echo hid\u200bden\n\techo two");
    const shown = "echo hid\u27e8U+200B\u27e9den\n\techo two";
    await openForm();
    await says(ASKED, [true, shown, false], "the command with its code in the form");
    expect(await value<string>(`document.getElementById("work-item-approve").parentElement.textContent`)).toBe("Run this repository's setup command, of 2 lines");
    await app.click("#work-item-cancel");
    await closed("work-item-dialog");
    await openSettings();
    await says(SHOWN, [true, shown, false], "the command with its code in the settings");
    expect(await value<string>(`document.getElementById("settings-command").parentElement.textContent`)).toBe("Run this command in new worktrees, of 2 lines");
    await tickInSettings();
    await app.click("#settings-submit");
    await closed("settings-dialog");
    await openSettings();
    await says(SHOWN, [true, shown, true], "the file's text approved");
    await app.click("#settings-cancel");
    await closed("settings-dialog");
  });
});
