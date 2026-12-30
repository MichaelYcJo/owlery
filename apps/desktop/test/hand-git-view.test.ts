// layer: app
// The staging controls and the commit bar of the Changes tab in the built
// app, on the daemon it starts and a world of real git. It starts the app once, in the background,
// on a temporary repository that holds the place for work records and
// `two.txt`, a file of twelve lines. The login shell is a script that names a
// script CLI, so no real `claude` runs and no chain starts. A second client
// of the daemon makes one work item and gives it its branch. In its worktree
// the case changes the second and the eleventh line of `two.txt`, two hunks,
// and writes the untracked `fresh.txt`, and it reads the index with git once
// the daemon has answered each press, by pointer and by keyboard
// (./answered-acts.ts). It then commits from the bar with
// ⌘↩, pushes to a bare remote it gives the repository, and lapses the
// inspection it commits on the branch, as the chain's records clear one, with
// a commit by hand. Last it renames the pushed branch in git, with no gh to
// ask of its old name.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import { answered, listDrawnAt, NOTHING_READ } from "./answered-acts";
import { commitInspection } from "./chain-roles";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { pause, until } from "./waits";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** Twelve lines, so a change of the second and of the eleventh are two hunks of three lines of context. */
const LINES = Array.from({ length: 12 }, (_, at) => `line ${String(at + 1)}`);

/** The lines with the second and the eleventh changed, and with `more` after the eleventh. */
const changedLines = (more = ""): string => `${LINES.map((line, at) => (at === 1 ? `${line}, changed` : at === 10 ? `${line}, changed${more}` : line)).join("\n")}\n`;

/** A key pressed and let go, as a person's keyboard sends it. */
const KEYS = {
  Tab: { key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 },
  Enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
  Space: { key: " ", code: "Space", windowsVirtualKeyCode: 32, text: " " },
  ArrowDown: { key: "ArrowDown", code: "ArrowDown", windowsVirtualKeyCode: 40 },
} as const;

describe("the staging controls and the commit bar of the Changes tab in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let item: WorkItem;
  let socket: WebSocket | undefined;

  /** What the index holds against `HEAD`, a line for each path with git's mark. */
  const staged = (): string[] => git(item.worktree, "diff", "--cached", "--name-status").split("\n").filter(Boolean).sort();
  /** The changed lines the index holds against `HEAD`, as `git diff --cached` prints them with no context. */
  const stagedLines = (): string[] => git(item.worktree, "diff", "--cached", "--unified=0", "--no-color").split("\n").filter((line) => /^[+-][^+-]/u.test(line));

  /** Presses a key and lets it go, once the Changes tab holds the keyboard. */
  const press = async (name: keyof typeof KEYS): Promise<void> => {
    await app.key("#changes", { ...KEYS[name], down: "keyDown" });
  };
  /** Presses a key and lets it go as the page stands, with no wait: a press while the act before it waits for its answer, or a press of a disabled control. */
  const pressNow = async (name: keyof typeof KEYS): Promise<void> => {
    const { text, ...key } = { text: undefined, ...KEYS[name] };
    await app.rawInput("Input.dispatchKeyEvent", { type: "keyDown", ...key, ...(text === undefined ? {} : { text }) });
    await app.rawInput("Input.dispatchKeyEvent", { type: "keyUp", ...key });
  };

  /** Moves the focus with Tab from the bar's chooser, as a person does, until the element `selector` finds holds it, twenty presses at most, and gives how many it took. A file's gutter of line comment controls is one stop of Tab before its hunks' controls. */
  const tabTo = async (selector: string): Promise<number> => {
    await app.evaluate(`document.querySelector("#changes .changes-bar select").focus()`);
    for (let presses = 1; presses <= 20; presses += 1) {
      await press("Tab");
      if (await app.evaluate<boolean>(`document.activeElement === document.querySelector(${JSON.stringify(selector)})`)) return presses;
    }
    throw new Error(`Tab never reached ${selector}; the focus is on ${await app.evaluate<string>("document.activeElement?.outerHTML.slice(0, 200) ?? 'nothing'")}`);
  };

  /** Moves the focus with Tab from where it stands, as a person goes on from the control they pressed, until the element `selector` finds holds it, twenty presses at most. */
  const tabOn = async (selector: string): Promise<void> => {
    for (let presses = 1; presses <= 20; presses += 1) {
      await press("Tab");
      if (await app.evaluate<boolean>(`document.activeElement === document.querySelector(${JSON.stringify(selector)})`)) return;
    }
    throw new Error(`Tab never reached ${selector}; the focus is on ${await app.evaluate<string>("document.activeElement?.outerHTML.slice(0, 200) ?? 'nothing'")}`);
  };

  /** Waits until the element `selector` finds stands in the page: the tab draws a file's lines only once they arrive, and draws them again after it reads its list again. */
  const drawn = (selector: string): Promise<void> => app.until(`document.querySelector(${JSON.stringify(selector)}) !== null`, `${selector} drawn`);

  /** Presses the element `selector` finds with the pointer, once it is drawn. */
  const click = async (selector: string): Promise<void> => {
    await drawn(selector);
    await app.click(selector);
  };

  /** Gives the keyboard to the element `selector` finds, once it is drawn. */
  const focusOn = async (selector: string): Promise<void> => {
    await drawn(selector);
    await app.evaluate(`document.querySelector(${JSON.stringify(selector)}).focus()`);
  };

  /** Waits until the element `selector` finds holds the keyboard, as the tab drew it again after an answer, with nothing moving the keyboard in between. */
  const keyboardOn = (selector: string, what: string): Promise<unknown> => app.until(`document.querySelector(${JSON.stringify(selector)}) !== null && document.activeElement === document.querySelector(${JSON.stringify(selector)})`, what);

  /** Writes a hook of the work item's repository, as a `/bin/sh` script, or takes it away where `body` is null. */
  const hook = (name: string, body: string | null): void => {
    const path = resolve(item.worktree, git(item.worktree, "rev-parse", "--git-path", `hooks/${name}`).trim());
    if (body === null) rmSync(path, { force: true });
    else {
      mkdirSync(join(path, ".."), { recursive: true });
      writeFileSync(path, `#!/bin/sh\n${body}\n`, { mode: 0o755 });
    }
  };

  /** Shows a source in the tab, as a person picks it in the bar's chooser, and waits for its list. */
  const show = async (value: "unstaged" | "staged"): Promise<void> => {
    await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = ${JSON.stringify(value)}; chooser.dispatchEvent(new Event("change")); })()`);
    await app.until(`document.querySelector("#changes .changes-bar select")?.value === ${JSON.stringify(value)} && document.querySelector("#changes .changes-sum")`, `the ${value} list`);
  };

  /** The four numbers of each hunk head the tab draws for a path. */
  const hunksDrawn = (path: string): Promise<string[]> => app.evaluate(`[...document.querySelectorAll('#changes [data-path="${path}"] .cm-line.diff-hunk')].map((row) => row.dataset.hunk)`);

  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "two.txt"), `${LINES.join("\n")}\n`);
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records and two.txt");
    const cli = standIn(join(made.base, "cli"), `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");

    // A second client of the daemon makes the work item and gives it its branch.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${port}`);
    socket = opened;
    const created = await new Promise<WorkItem>((resolve) => {
      opened.addEventListener("open", () => opened.send(JSON.stringify({ type: "hello", token })));
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "ready") opened.send(JSON.stringify({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Stage by hand", kind: "shell", cols: 80, rows: 24 }));
        if (message.type === "workItemCreated") resolve(message.workItem);
      });
    });
    item = await new Promise<WorkItem>((resolve) => {
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        const found = message.type === "inbox" ? message.workItems.find((each) => each.id === created.id && each.branch !== null) : undefined;
        if (found !== undefined) resolve(found);
      });
      opened.send(JSON.stringify({ type: "renameWorkItem", requestId: 2, id: created.id, title: created.title, branch: true }));
    });
    writeFileSync(join(item.worktree, "two.txt"), changedLines());
    writeFileSync(join(item.worktree, "fresh.txt"), "a fresh file\n");
  }, 180_000);

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("stages one hunk of two by pointer, so the changes not staged read again hold the other alone, and stages a file and a hunk by keyboard, with Tab to reach each control and Space or Enter to press it (scenarios 1 and 2)", async () => {
    await app.click(`#repositories button[data-work-item="${String(item.id)}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.changes")`, "the view with its Changes tab");
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("#changes .changes-bar select")`, "the Changes tab's bar");
    await show("unstaged");
    await app.until(`document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk button[data-index-act="stage"]').length === 2`, "the two hunks' staging controls");
    // Each file's control stands in its head, and each hunk's on its head row; the source offers staging alone.
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .diff-file")].map((file) => [file.dataset.path, file.querySelector(".file-head button")?.dataset.indexAct ?? null, file.querySelector(".file-head button")?.textContent ?? null])`)).toEqual([
      ["fresh.txt", "stage", "Stage file"],
      ["two.txt", "stage", "Stage file"],
    ]);
    expect(await app.evaluate(`[...document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk')].map((row) => [row.dataset.hunk, row.querySelector("button").textContent, row.querySelector("button").getAttribute("aria-label")])`)).toEqual([
      ["1,5,1,5", "Stage hunk", "Stage the hunk at line 1 of two.txt"],
      ["8,5,8,5", "Stage hunk", "Stage the hunk at line 8 of two.txt"],
    ]);
    // Each file's gutter of line comment controls is one stop of Tab, so Tab from the chooser reaches two.txt's first hunk's control in a count that does not grow with the files' lines: "Refresh", the count of the line comments, the commit bar's field and two buttons, then for each file its head's control, its "Open file", its gutter and its hunks' controls.
    expect(await tabTo('#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="1,5,1,5"] button')).toBe(13);
    // In the gutter, ArrowDown from the first hunk's last line moves the keyboard past the second hunk's head to the control of its first line.
    await focusOn('#changes [data-path="two.txt"] .line-comment-add[data-old="5"][data-new="5"]');
    await press("ArrowDown");
    expect(await app.evaluate(`[document.activeElement.dataset.old, document.activeElement.dataset.new]`)).toEqual(["8", "8"]);

    await answered(app, "stage", () => click(`#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="1,5,1,5"] button`));
    expect(stagedLines()).toEqual(["-line 2", "+line 2, changed"]);
    await app.until(`JSON.stringify([...document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk')].map((row) => row.dataset.hunk)) === '["8,5,8,5"]'`, "the changes not staged read again with the second hunk alone");

    // By keyboard: Tab from the chooser reaches the untracked file's control, after "Refresh", the count of the line comments ("Send comments" is disabled with none pending), and the commit bar's field and two buttons, and Space presses it.
    expect(await tabTo('#changes [data-path="fresh.txt"] .file-head button')).toBe(6);
    await answered(app, "stage", () => press("Space"));
    expect(staged()).toEqual(["A\tfresh.txt", "M\ttwo.txt"]);
    // The list read again holds no fresh.txt, and the keyboard stands on the next file's control.
    await keyboardOn('#changes [data-path="two.txt"] .file-head button', "the keyboard on two.txt's control, fresh.txt gone from the list");
    expect(await app.evaluate(`!document.querySelector('#changes [data-path="fresh.txt"]')`)).toBe(true);
    // The file's lines are read after the list is drawn, so its hunks' controls stand in the page only once they arrive, and the keyboard stays on the file's control meanwhile.
    await app.until(`document.querySelector('#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button') !== null && document.activeElement === document.querySelector('#changes [data-path="two.txt"] .file-head button')`, "two.txt's lines drawn again, the keyboard still on its control");
    // Tab goes on from there, past the one stop of the file's line comment controls, to the hunk's control inside the file's drawing, and Enter presses it.
    await tabOn('#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button');
    await answered(app, "stage", () => press("Enter"));
    expect(stagedLines()).toEqual(["+a fresh file", "-line 2", "+line 2, changed", "-line 11", "+line 11, changed"]);
    // No file is left to stage, so the keyboard stands in the commit bar's field.
    await keyboardOn("#changes .commit-bar textarea", "the keyboard in the commit bar's field, the list empty");
  });

  it("unstages a hunk by pointer and a file by keyboard from the staged changes, an added file back to untracked (scenarios 2 and 3)", async () => {
    await show("staged");
    await app.until(`document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk button[data-index-act="unstage"]').length === 2`, "the staged hunks' controls");
    // The page's socket holds each ask of a file's lines back a second and a half, so the keyboard can move before two.txt's lines are drawn again.
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; window.sendBeforeTheHold = send; WebSocket.prototype.send = function (data) { if (String(data).includes('"type":"readDiffFile"')) setTimeout(() => send.call(this, data), 1500); else send.call(this, data); }; })()`);
    await answered(app, "unstage", () => click(`#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button`));
    expect(stagedLines()).toEqual(["+a fresh file", "-line 2", "+line 2, changed"]);
    // The pressed control stands with the file's old lines and keeps the keyboard while the new ones are read; moved to the field first, the keyboard stays there once the lines are drawn.
    await app.until(`document.querySelector('#changes [data-path="two.txt"][data-reading]')`, "two.txt's lines read again");
    await keyboardOn('#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button', "the keyboard on the pressed control while its file's lines are read");
    await app.evaluate(`document.querySelector("#changes .commit-bar textarea").focus()`);
    await app.until(`JSON.stringify([...document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk')].map((row) => row.dataset.hunk)) === '["1,5,1,5"]'`, "the staged changes read again with the first hunk alone");
    expect(await app.evaluate<boolean>(`document.activeElement === document.querySelector("#changes .commit-bar textarea")`)).toBe(true);
    await app.evaluate(`WebSocket.prototype.send = window.sendBeforeTheHold`);
    expect(await app.evaluate(`document.querySelector('#changes [data-path="fresh.txt"] .file-head button').textContent`)).toBe("Unstage file");
    await tabTo('#changes [data-path="fresh.txt"] .file-head button');
    await answered(app, "unstage", () => press("Enter"));
    expect(staged()).toEqual(["M\ttwo.txt"]);
    expect(git(item.worktree, "status", "--porcelain", "--", "fresh.txt")).toBe("?? fresh.txt\n");
    await keyboardOn('#changes [data-path="two.txt"] .file-head button', "the keyboard on two.txt's control, fresh.txt gone from the staged changes");
  });

  it("says in the bar why a hunk the file no longer holds was not staged, and reads the changes not staged again, which draw the hunk as it now stands (scenario 5)", async () => {
    await show("unstaged");
    await app.until(`document.querySelector('#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button')`, "the second hunk's control");
    expect(await hunksDrawn("two.txt")).toEqual(["8,5,8,5"]);
    // Another hand changes the file after the view read it: the hunk now holds one line more.
    writeFileSync(join(item.worktree, "two.txt"), changedLines("\nline 11 and a half"));
    const before = stagedLines();
    await answered(app, "stage", () => click(`#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button`));
    await app.until(`document.querySelector("#changes .changes-bar .index-refused")`, "the refusal in the bar");
    expect(await app.evaluate(`document.querySelector("#changes .changes-bar .index-refused").textContent`)).toBe("Nothing was staged: two.txt changed since the view read it, and no longer holds that hunk.");
    await app.until(`JSON.stringify([...document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk')].map((row) => row.dataset.hunk)) === '["8,5,8,6"]'`, "the hunk as it now stands");
    expect(stagedLines()).toEqual(before);
    // The next act that is answered takes the sentence away.
    await click(`#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,6"] button`);
    await app.until(`!document.querySelector("#changes .changes-bar .index-refused") && !document.querySelector('#changes [data-path="two.txt"]')`, "the sentence gone and two.txt staged whole");
  });

  it("gives the keyboard, after a hunk pressed by keyboard left the source, to the file's hunk now nearest its place, sends a second press while the act is on its way nowhere, and gives it to the file before once the file has left", async () => {
    // Two hunks not staged against the index, which holds two.txt as the case before staged it.
    writeFileSync(join(item.worktree, "two.txt"), `${LINES.map((line, at) => (at === 1 || at === 10 ? `${line}, by keyboard` : line)).join("\n")}\n`);
    await app.evaluate(`document.querySelector("#changes .changes-bar button").click()`);
    await app.until(`document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk button[data-index-act="stage"]').length === 2`, "two.txt's two hunks");
    const [first, second] = await hunksDrawn("two.txt");
    // The file's last hunk, pressed twice: the second press comes while the first act is on its way.
    await tabTo(`#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="${second ?? ""}"] button`);
    await press("Enter");
    await pressNow("Enter");
    // The pressed control keeps the keyboard while its act is on its way, so the wait is for the drawing read again first.
    await app.until(`JSON.stringify([...document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk')].map((row) => row.dataset.hunk)) === ${JSON.stringify(JSON.stringify([first]))}`, "two.txt read again with its first hunk alone");
    await keyboardOn('#changes [data-path="two.txt"] .cm-line.diff-hunk button', "the keyboard on the hunk left nearest the pressed one's place");
    // A wait that measures time on purpose: a second act would have been refused, as the hunk it names was staged already, and its refusal would stand within a second.
    await pause(1_000, "the second in which a second act's refusal would stand");
    expect(await app.evaluate(`document.querySelector("#changes .changes-bar .index-refused")?.textContent ?? null`)).toBe(null);

    // The keyboard put back on the file's own control stays there while the file's lines are let go off screen and drawn again.
    await focusOn('#changes [data-path="two.txt"] .file-head button');
    await app.evaluate(`(() => { document.querySelector("#changes .changes-files").style.paddingBottom = "6000px"; document.getElementById("changes").scrollTop = 100000; })()`);
    await app.until(`!document.querySelector('#changes [data-path="two.txt"] .cm-line.diff-hunk')`, "two.txt's lines let go off screen");
    await app.evaluate(`document.getElementById("changes").scrollTop = 0`);
    await app.until(`document.querySelector('#changes [data-path="two.txt"] .cm-line.diff-hunk button')`, "two.txt's lines drawn again");
    expect(await app.evaluate<boolean>(`document.activeElement === document.querySelector('#changes [data-path="two.txt"] .file-head button')`)).toBe(true);
    await tabOn('#changes [data-path="two.txt"] .cm-line.diff-hunk button');
    await answered(app, "stage", () => press("Enter"));
    await keyboardOn('#changes [data-path="fresh.txt"] .file-head button', "the keyboard on the control of the file before two.txt, which left the list");
    expect(git(item.worktree, "diff", "--name-only")).toBe("");
  });

  it("draws a refusal of git's own as git printed it, a pair of backticks among it, in the tab's bar", async () => {
    // A clean filter the index must run for linted.txt fails with a line that holds a pair of backticks, as a linter's does.
    const lint = join(made.base, "lint.sh");
    writeFileSync(lint, "#!/bin/sh\necho 'lint: unused variable `x`' >&2\nexit 1\n", { mode: 0o755 });
    const attributes = resolve(item.worktree, git(item.worktree, "rev-parse", "--git-path", "info/attributes").trim());
    mkdirSync(join(attributes, ".."), { recursive: true });
    writeFileSync(attributes, "linted.txt filter=lint\n");
    git(item.worktree, "config", "filter.lint.clean", lint);
    git(item.worktree, "config", "filter.lint.required", "true");
    writeFileSync(join(item.worktree, "linted.txt"), "let x;\n");
    await app.evaluate(`document.querySelector("#changes .changes-bar button").click()`);
    await app.until(`document.querySelector('#changes [data-path="linted.txt"] .file-head button')`, "linted.txt's control");
    await app.click('#changes [data-path="linted.txt"] .file-head button');
    await app.until(`document.querySelector("#changes .changes-bar .index-refused")`, "the refusal in the bar");
    expect(await app.evaluate(`document.querySelector("#changes .changes-bar .index-refused").textContent`)).toContain("lint: unused variable `x`");
    // The refusal reads the changes not staged again, and the next press waits for that read.
    await app.until(`${NOTHING_READ} && document.querySelector('#changes [data-path="linted.txt"] .file-head button')`, "the list read again after the refusal");
    // With the filter gone, the next press stages the file and takes the sentence away; the file then leaves the worktree, as the cases after this one find it.
    rmSync(attributes);
    git(item.worktree, "config", "--remove-section", "filter.lint");
    await app.click('#changes [data-path="linted.txt"] .file-head button');
    await app.until(`!document.querySelector("#changes .changes-bar .index-refused") && !document.querySelector('#changes [data-path="linted.txt"]')`, "the sentence gone and linted.txt staged");
    git(item.worktree, "rm", "--quiet", "--cached", "linted.txt");
    rmSync(join(item.worktree, "linted.txt"));
  });

  it("says the window's sentence where the daemon does not know the act, as a daemon of an earlier build answers it, and changes nothing (scenario 17)", async () => {
    writeFileSync(join(item.worktree, "later.txt"), "a later file\n");
    await app.evaluate(`document.querySelector("#changes .changes-bar button").click()`);
    await app.until(`document.querySelector('#changes [data-path="later.txt"] .file-head button')`, "later.txt's control");
    // The page's socket sends the act under a type the daemon does not know, as a window of a later build would to a daemon of an earlier one.
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { send.call(this, String(data).replace('"type":"changeIndex"', '"type":"changeIndexOfALaterBuild"')); }; })()`);
    await app.click('#changes [data-path="later.txt"] .file-head button');
    await app.until(`document.querySelector("#changes .changes-bar .index-refused")`, "the refusal in the bar");
    expect(await app.evaluate(`document.querySelector("#changes .changes-bar .index-refused").textContent`)).toBe(UNKNOWN_REQUEST_SAYS);
    expect(git(item.worktree, "status", "--porcelain", "--", "later.txt")).toBe("?? later.txt\n");
  });

  /** What the commit bar said of its last act, or null where it said nothing. */
  const barSaid = (): Promise<string | null> => app.evaluate(`document.querySelector("#changes .commit-bar .hand-said:not([hidden])")?.textContent ?? null`);

  /** Types a message into the commit bar's field, as a person does, after emptying it. */
  const typeMessage = async (text: string): Promise<void> => {
    await app.evaluate(`(() => { const field = document.querySelector("#changes .commit-bar textarea[data-commit-message]"); field.value = ""; field.focus(); })()`);
    await app.type("#changes .commit-bar textarea[data-commit-message]", text);
  };

  it("commits what is staged with the message typed when ⌘↩ is pressed in the field, empties the field and says the commit, and pushes the branch to the remote with its button (Done when 2 and 3, rows 9 and 11)", async () => {
    // The index holds two.txt whole, as the cases before left it, and fresh.txt and later.txt stand untracked.
    const head = git(item.worktree, "rev-parse", "HEAD").trim();
    await typeMessage("Change the second and the eleventh line\n\nTyped in the commit bar.");
    await app.key("#changes .commit-bar textarea", { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 4, down: "keyDown" });
    // Git is read once the daemon has answered the commit, which the bar then says.
    await answered(app, "commit");
    expect(await barSaid()).toMatch(/^Committed [0-9a-f]{7}\.$/u);
    expect(git(item.worktree, "rev-parse", "HEAD^").trim()).toBe(head);
    const commit = git(item.worktree, "rev-parse", "HEAD").trim();
    expect(git(item.worktree, "log", "-1", "--format=%B").trim()).toBe("Change the second and the eleventh line\n\nTyped in the commit bar.");
    expect(git(item.worktree, "show", "--name-only", "--format=").trim()).toBe("two.txt");
    expect(git(item.worktree, "status", "--porcelain")).toBe("?? fresh.txt\n?? later.txt\n");
    await app.until(`document.querySelector("#changes .commit-bar .hand-said")?.textContent === ${JSON.stringify(`Committed ${commit.slice(0, 7)}.`)} && document.querySelector("#changes .commit-bar textarea").value === ""`, "the commit said and the field emptied");

    const bare = join(made.base, "origin.git");
    git(made.base, "init", "--quiet", "--bare", bare);
    git(made.repo, "remote", "add", "origin", bare);
    // A press of the bar waits for the tab drawn from the list read after the act before it, since that drawing moves the bar (./answered-acts.ts).
    await app.until(listDrawnAt(commit), "the tab drawn from the list read at the commit");
    await app.click('#changes .commit-bar button[data-hand-act="push"]');
    await app.until(`document.querySelector("#changes .commit-bar .hand-said")?.textContent === ${JSON.stringify(`Pushed ${commit.slice(0, 7)} to ${item.branch ?? ""} on origin.`)}`, "the push said");
    expect(git(bare, "rev-parse", `refs/heads/${item.branch ?? ""}`).trim()).toBe(commit);
  });

  it("lapses a cleared inspection with a commit by hand, which the sidebar's item and the bar's place of the way back say (Done when 5, row 13, H3)", async () => {
    const cleared = commitInspection(item.worktree, { workItem: "stage-by-hand", branch: item.branch ?? "", base: item.baseCommit ?? "" });
    const ITEM = `#repositories button[data-work-item="${String(item.id)}"]`;
    await app.until(`document.querySelector('${ITEM} .mark[data-inspection="cleared"]') && document.querySelector("#changes .commit-bar [data-way-back]")?.hidden === true`, "the work item cleared, and the place of the way back empty");
    // The pointer's presses below are measured at "Commit" as the bar stands once the list read at the inspection's commit is drawn.
    await app.until(listDrawnAt(git(item.worktree, "rev-parse", "HEAD").trim()), "the tab drawn from the list read at the inspection's commit");
    writeFileSync(join(item.worktree, "two.txt"), `${LINES.join("\n")}\n`);
    git(item.worktree, "add", "two.txt");
    // A hook that holds the commit two seconds, so the pointer and the presses after the first arrive while it is on its way.
    hook("pre-commit", "sleep 2");
    await typeMessage("Put the lines back by hand");
    // ⌘↩ in the field commits, and ⌘↩ again and Enter on "Commit", which Tab reaches from the field, come while that commit waits, so they are sent as the page stands.
    const COMMAND_ENTER = { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 4 };
    await app.key("#changes .commit-bar textarea", { ...COMMAND_ENTER, down: "keyDown" });
    // While the commit waits, "Commit" takes no ground of its own under the pointer or pressed: it keeps the ground of "Push" at rest, once the ground's motion would have ended.
    const COMMIT = `document.querySelector('#changes .commit-bar button[data-hand-act="commit"]')`;
    const ground = (button: string): Promise<string> => app.evaluate<string>(`getComputedStyle(${button}).backgroundColor`);
    // A wait that measures time on purpose: the ground's motion ends within it.
    const settled = (): Promise<void> => pause(300, "the span in which the ground's motion ends");
    // The pointer's moves and its press of "Commit", which holds aria-disabled="true" while the commit waits, are sent as the page stands.
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
    const atRest = await ground(`document.querySelector('#changes .commit-bar button[data-hand-act="push"]')`);
    const at = await app.evaluate<{ x: number; y: number }>(`(() => { const box = ${COMMIT}.getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
    await settled();
    const under = await ground(COMMIT);
    await app.rawInput("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "left", clickCount: 1 });
    await settled();
    const pressedDown = await ground(COMMIT);
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "left", clickCount: 1 });
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
    expect(await app.evaluate(`${COMMIT}.getAttribute("aria-disabled")`)).toBe("true");
    expect({ under, pressedDown }).toEqual({ under: atRest, pressedDown: atRest });
    // The pointer's press gave "Commit" the keyboard; the field takes it back for the keyboard's presses.
    await app.evaluate(`document.querySelector("#changes .commit-bar textarea").focus()`);
    await app.rawInput("Input.dispatchKeyEvent", { type: "keyDown", ...COMMAND_ENTER });
    await app.rawInput("Input.dispatchKeyEvent", { type: "keyUp", ...COMMAND_ENTER });
    await pressNow("Tab");
    expect(await app.evaluate<boolean>(`document.activeElement === document.querySelector('#changes .commit-bar button[data-hand-act="commit"]')`)).toBe(true);
    await pressNow("Enter");
    await app.until(`document.querySelector('${ITEM} .mark[data-inspection="lapsed"]') && document.querySelector("#changes .commit-bar [data-way-back]")?.hidden === false`, "the work item lapsed, and the place of the way back holding its sentence");
    hook("pre-commit", null);
    await answered(app, "commit");
    // The presses while the commit waited sent nothing, and the keyboard stays on "Commit" through the tab's drawings.
    await app.until(`document.querySelector("#changes .commit-bar .hand-said")?.textContent === ${JSON.stringify(`Committed ${git(item.worktree, "rev-parse", "HEAD").trim().slice(0, 7)}.`)}`, "the commit said");
    await keyboardOn('#changes .commit-bar button[data-hand-act="commit"]', 'the keyboard on "Commit" after its answer drew the tab again');
    expect(await app.evaluate(`document.querySelector("#changes .commit-bar [data-way-back] .way-back-says").textContent`)).toBe(`The inspection that cleared ${cleared.slice(0, 7)} lapsed.`);
    // The place stands after the push button, where #66 puts its control.
    expect(await app.evaluate(`document.querySelector('#changes .commit-bar button[data-hand-act="push"]').nextElementSibling?.hasAttribute("data-way-back")`)).toBe(true);
  });

  it("keeps what was typed, the keyboard and the caret in the message field while the tab reads its list again, as after a commit from a shell moves the head", async () => {
    await typeMessage("Half a message");
    await app.evaluate(`(() => { document.querySelector("#changes .commit-bar textarea").setSelectionRange(4, 4); document.querySelector("#changes .changes-bar").dataset.stood = ""; })()`);
    git(item.worktree, "commit", "--quiet", "--allow-empty", "-m", "from a shell");
    await app.until(listDrawnAt(git(item.worktree, "rev-parse", "HEAD").trim()), "the tab drawn from the list read after the head moved");
    expect(await app.evaluate(`document.querySelector("#changes .changes-bar[data-stood]") !== null`)).toBe(true);
    await app.until(`(() => { const field = document.querySelector("#changes .commit-bar textarea"); return document.activeElement === field && field.value === "Half a message" && field.selectionStart === 4 && field.selectionEnd === 4; })()`, "the field holding the keyboard, what was typed and the caret where it stood");
  });

  it("draws a hook's refusal as git printed it, a pair of backticks among it, in the commit bar", async () => {
    hook("pre-commit", "echo 'lint: unused variable `x`' >&2; exit 1");
    writeFileSync(join(item.worktree, "hooked.txt"), "let x;\n");
    git(item.worktree, "add", "hooked.txt");
    await typeMessage("Refused by a hook");
    await app.until(listDrawnAt(git(item.worktree, "rev-parse", "HEAD").trim()), "the tab drawn from the list read at the head the shell's commit moved");
    await app.click('#changes .commit-bar button[data-hand-act="commit"]');
    await app.until(`document.querySelector("#changes .commit-bar .hand-refused")`, "the refusal in the bar");
    expect(await barSaid()).toContain("lint: unused variable `x`");
    hook("pre-commit", null);
    git(item.worktree, "rm", "--quiet", "--cached", "hooked.txt");
    rmSync(join(item.worktree, "hooked.txt"));
  });

  it("says the window's sentence in the bar where the daemon does not know the commit, as a daemon of an earlier build answers it, and commits nothing (row 17)", async () => {
    const head = git(item.worktree, "rev-parse", "HEAD").trim();
    writeFileSync(join(item.worktree, "later.txt"), "a later file, staged\n");
    git(item.worktree, "add", "later.txt");
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { send.call(this, String(data).replace('"type":"commitStaged"', '"type":"commitStagedOfALaterBuild"')); }; })()`);
    await typeMessage("Never committed");
    await app.until(listDrawnAt(head), "the tab drawn from the list read after the refused commit");
    await app.click('#changes .commit-bar button[data-hand-act="commit"]');
    // The bar may still say the hook's refusal of the case before, so the wait is for the window's sentence itself.
    await app.until(`document.querySelector("#changes .commit-bar .hand-refused")?.textContent === ${JSON.stringify(UNKNOWN_REQUEST_SAYS)}`, "the window's sentence in the bar");
    expect(git(item.worktree, "rev-parse", "HEAD").trim()).toBe(head);
  });

  it("reads the index once the daemon has answered a stage, where the tab opened its source anew while the act waited for the worktree's turn and the control's mark went with no answer", async () => {
    // The page loads again, which puts back the socket's send that the cases before replaced, and the work item's view comes back with its Changes tab on the changes not staged.
    await app.reload(`document.querySelector('#repositories button[data-work-item="${String(item.id)}"]') !== null`, "the page loaded again, with the work item in the sidebar");
    await app.click(`#repositories button[data-work-item="${String(item.id)}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.changes")`, "the view with its Changes tab");
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("#changes .changes-bar select")`, "the Changes tab's bar");
    writeFileSync(join(item.worktree, "waits.txt"), "staged once the commit before it ended\n");
    await show("unstaged");
    await drawn('#changes [data-path="waits.txt"] .file-head button');
    // A commit whose hook runs until the case says so holds the worktree's turn, and a stage pressed after it waits for the turn.
    const ends = join(made.base, "the-hook-ends");
    hook("pre-commit", `while [ ! -e '${ends}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    try {
      await typeMessage("Hold the worktree's turn");
      await app.click('#changes .commit-bar button[data-hand-act="commit"]');
      // The stage, and in the same turn of the page another source and this one again: the tab draws its list from nothing, whose control of waits.txt holds no mark, while the daemon has not answered the stage.
      let index: string[] = [];
      const staging = answered(app, "stage", () => app.evaluate(`(() => { document.querySelector('#changes [data-path="waits.txt"] .file-head button').click(); for (const value of ["staged", "unstaged"]) { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = value; chooser.dispatchEvent(new Event("change")); } })()`)).then(() => {
        index = staged();
      });
      await app.until(`${NOTHING_READ} && document.querySelector('#changes [data-path="waits.txt"] .file-head button')?.getAttribute("aria-disabled") === null`, "the list drawn anew, its control of waits.txt with no mark");
      // A wait that measures time on purpose: a wait for the answer that ended where the mark went has ended by now, and the hook still holds the turn.
      await pause(1_000, "the span in which a wait that ended where the mark went has ended");
      writeFileSync(ends, "");
      await staging;
      expect(index).toContain("A\twaits.txt");
    } finally {
      writeFileSync(ends, "");
      hook("pre-commit", null);
    }
  });

  it("draws the command of a refused push of a branch renamed in git without its backticks, and the next press pushes on from what that command, selected and run, pushed (#1937)", async () => {
    // The remote is a folder and no gh stands on the login shell's PATH, so no pull request of the old name can be listed.
    const name = "it's/by-hand";
    git(item.worktree, "branch", "-m", name);
    const newest = (): string => git(item.worktree, "log", "-1", "--format=%s").trim();
    await until(() => (newest() === RENAMED_ROUTING_SUBJECT ? true : undefined), "the commit of the new name in the routing", { read: newest });
    const head = git(item.worktree, "rev-parse", "HEAD").trim();
    await app.until(listDrawnAt(head), "the tab drawn from the list read at the commit of the new name");
    await app.click('#changes .commit-bar button[data-hand-act="push"]');
    await app.until(`document.querySelector("#changes .commit-bar .hand-refused code")`, "the refusal with its command");
    const command = `git push --set-upstream 'origin' 'it'\\''s/by-hand'`;
    expect(await app.evaluate(`(() => { const code = [...document.querySelectorAll("#changes .commit-bar .hand-refused code")].at(-1); getSelection().selectAllChildren(code); return [code.textContent, String(getSelection())]; })()`)).toEqual([command, command]);
    expect(await barSaid()).toContain(`instead, run ${command} once in the worktree.`);
    execFileSync("/bin/sh", ["-c", command], { cwd: item.worktree, stdio: "pipe" });
    await app.until(listDrawnAt(head), "the tab drawn from the list read at the head");
    await app.click('#changes .commit-bar button[data-hand-act="push"]');
    await app.until(`document.querySelector("#changes .commit-bar .hand-said:not(.hand-refused)")?.textContent.startsWith(${JSON.stringify(`${name} on origin is up to date at ${head.slice(0, 7)}.`)})`, "the push said");
    expect(git(join(made.base, "origin.git"), "for-each-ref", "--format=%(refname:lstrip=2)", "refs/heads").trim().split("\n").sort()).toEqual([name, item.branch].sort());
  });
});
