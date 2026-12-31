// layer: app
// The edit of a file in the Files tab in the built app, on the daemon it
// starts and a repository of real git (#1083). It starts the app once, in the
// background, on a temporary repository whose base commit holds the place for
// work records, a `.gitignore` that ignores `.env`, `notes.txt` of three
// lines, `crlf.txt`, whose lines end with `\r\n`, `latin.txt`, whose
// bytes are not UTF-8, `mixed.txt`, whose line breaks are mixed, `long.txt` of
// 300 lines, and `held.txt` of four, which the cases of the keyboard in a held
// file use (#1910). The page's socket's `send` is wrapped, so the case
// counts the saves it sends and notes each in `window.order`, where a case
// notes the drawing's composition events too. The pane's process is the receiver, so no shell of the
// person's and no agent runs. A second client of the daemon makes one work
// item with a Claude Code pane and gives it its branch, on which the case
// commits the records of a cleared inspection, and writes `.env` into its
// worktree. The case tells the pane's session as working, and as at the end
// of its turn, by handing the daemon the hook's events, as the hook's own
// command does. The last case deletes the work item.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it, type TestContext } from "vitest";
import { UNSAVED_EDITS_FOLDER } from "../src/daemon/unsaved-edits";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { commitInspection } from "./chain-roles";
import { RECEIVER } from "./korean-pane";
import { KeptReads } from "./late-refusals";
import { git, temporaryRepository } from "./repositories";
import { until } from "./waits";

/** The records' directory of the work item, whose routing names its branch. */
const RECORDS = "edit-a-file";
/** The sentence the daemon gives while a session of the work item, or an agent it started, works. */
const WORKING = "A session of the work item, or an agent it started, is working.";
/** Keys with ⌘ held, as a person's keyboard sends them. */
const COMMAND = {
  s: { key: "s", code: "KeyS", windowsVirtualKeyCode: 83, modifiers: 4 },
  z: { key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: 4 },
  shiftZ: { key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: 12 },
  enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 4, down: "keyDown" as const },
};
/** The keys that move the caret to its line's end and to its start. */
const END = { key: "End", code: "End", windowsVirtualKeyCode: 35 };
const HOME = { key: "Home", code: "Home", windowsVirtualKeyCode: 36 };
/** The drawing's text, the field and "Save". */
const CONTENT = "#files .file-text .cm-content";
const FIELD = "#files .file-head .save-message";
const SAVE = "#files .file-head button.save";
/** The head's notice of a file changed on disk under an edit, and the dialog that asks before another file opens over an unsaved edit. */
const CHANGED = "#files .file-head .file-changed";
const DISCARD_DIALOG = "#discard-edit-dialog";

describe("the edit of a file in the Files tab in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let item: WorkItem;
  let pane = 0;
  let socket: WebSocket | undefined;

  /** The selector of the work item's line in the sidebar. */
  const line = (): string => `#repositories button[data-work-item="${String(item.id)}"]`;

  /** Hands the daemon a hook's event for the work item's pane, as the hook's own command does. */
  const feed = (hook: string): void => {
    execFileSync("/usr/bin/nc", ["-U", "-w", "2", "hooks.sock"], { cwd: join(app.userData, "run"), input: `${String(pane)}\n${JSON.stringify({ hook_event_name: hook })}` });
  };

  /** Puts the Files tab of the work item's view in front, from any screen. */
  const viewFiles = async (): Promise<void> => {
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.files")`, "the view with its Files tab");
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('#files .tree-row[data-path="notes.txt"]')`, "the worktree's top listed");
  };

  /** Notes each save the page sends from here on, in `window.saves` and `window.order`, until the page loads anew. */
  const noteSaves = (): Promise<unknown> =>
    app.evaluate(`(() => { window.saves = 0; window.order = []; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { try { if (JSON.parse(data).type === "saveWorktreeFile") { window.saves += 1; window.order.push("save"); } } catch {} send.call(this, data); }; })()`);

  /** Opens a file of the worktree from the Files tab's tree, at its top folder, and waits for its text drawn. */
  const open = async (path: string): Promise<void> => {
    await app.click(`#files .tree-row[data-path="${path}"]`);
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(path)} && document.querySelector("${CONTENT} .cm-line")`, `${path} drawn`);
  };

  /** Commits `text` as the file at `path`, as the case before the one that calls it does where it passes. */
  const commits = (path: string, text: string, message = "chore: the text a later case starts from"): void => {
    writeFileSync(join(item.worktree, path), text);
    git(item.worktree, "commit", "--quiet", "--allow-empty", "-m", message, "--", path);
  };
  /** Opens a file at the text a case before this one leaves in it, which this commits itself where that case failed before it did. */
  const openAs = async (path: string, text: string): Promise<void> => {
    if (readFileSync(join(item.worktree, path), "utf8") !== text) commits(path, text);
    await open(path);
    await app.until(`[...document.querySelectorAll("${CONTENT} .cm-line")].map((each) => each.textContent).join("\\n") === ${JSON.stringify(text.trimEnd().replaceAll("\r", ""))}`, `${path} drawn with the text the case starts from`);
  };

  /** Presses a file of the worktree's top in the tree while another file holds an unsaved edit, presses "Discard" in the dialog that asks, and waits for the file's text drawn. */
  const openOver = async (path: string): Promise<void> => {
    await app.click(`#files .tree-row[data-path="${path}"]`);
    await app.until(`document.querySelector("${DISCARD_DIALOG}").open`, "the dialog that asks before the file opens");
    await app.click("#discard-edit-confirm");
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(path)} && document.querySelector("${CONTENT} .cm-line")`, `${path} drawn`);
  };

  /** The number of the drawing's line at the top of what its scroller shows, the first whose number stands at least half in sight. */
  const lineAtTop = (): Promise<number | null> =>
    app.evaluate(`(() => { const scroller = document.querySelector("#files .cm-scroller"); if (!scroller) return null; const top = scroller.getBoundingClientRect().top; const numbers = [...document.querySelectorAll("#files .cm-lineNumbers .cm-gutterElement")].filter((each) => { const box = each.getBoundingClientRect(); return each.style.visibility !== "hidden" && each.textContent !== "" && box.bottom - top >= box.height / 2; }); return numbers.length === 0 ? null : Number(numbers[0].textContent); })()`);

  /** The drawing's lines, as the page shows them. */
  const lines = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("${CONTENT} .cm-line")].map((each) => each.textContent)`);

  /** Puts the caret at the end of the drawn line holding `text`, as a person clicks the line and presses End. The line is found by its place among the drawing's children, which the editor may draw again between two calls, and which hold a gap in place of the lines out of sight of a scrolled file. */
  const caretAtEnd = async (text: string): Promise<void> => {
    const at = await app.evaluate<number>(`[...document.querySelector("${CONTENT}").children].findIndex((each) => each.classList.contains("cm-line") && each.textContent === ${JSON.stringify(text)})`);
    if (at < 0) throw new Error(`no drawn line holds ${JSON.stringify(text)}: ${JSON.stringify(await lines())}`);
    await app.click(`${CONTENT} > :nth-child(${String(at + 1)})`);
    await app.key(CONTENT, END);
  };

  /** What the head shows: whether the drawing takes typing, the unsaved mark on the head and on the tab "Files", whether the field and "Save" stand, and the head's sentence of why the file takes no typing. */
  const head = (): Promise<{ editable: string | null; unsaved: boolean; tab: boolean; field: boolean; save: boolean; held: string | null }> =>
    app.evaluate(`(() => {
      const shown = (selector) => { const each = document.querySelector(selector); return each !== null && !each.hidden; };
      const held = document.querySelector("#files .file-held");
      return { editable: document.querySelector("${CONTENT}")?.getAttribute("contenteditable") ?? null, unsaved: shown("#files .file-head .unsaved-mark"), tab: document.querySelector("#place-tabs .tab.files .unsaved-mark") !== null, field: shown("${FIELD}"), save: shown("${SAVE}"), held: held === null || held.hidden ? null : held.textContent };
    })()`);

  /** The caret's colour of the drawing and the colour of its text, as the page computes them. */
  const caret = (): Promise<{ caret: string; ink: string }> =>
    app.evaluate(`(() => { const content = document.querySelector("${CONTENT}"); return { caret: getComputedStyle(content).caretColor, ink: getComputedStyle(content.closest(".cm-editor")).color }; })()`);

  /** Marks the file's head and its drawing as they stand, so a case reads whether a read drew either again. */
  const markDrawn = (): Promise<unknown> => app.evaluate(`(() => { document.querySelector("#files .file-head").dataset.before = ""; document.querySelector("#files .file-text .cm-editor").dataset.before = ""; })()`);
  /** Waits until a read of the file drew its head again, which only a read's answer does, and answers whether the drawing stands as it was marked. */
  const drawingKept = async (): Promise<boolean> => {
    await app.until(`document.querySelector("#files .file-head") && !document.querySelector("#files .file-head[data-before]")`, "the file's head drawn again by a read");
    return app.evaluate(`document.querySelector("#files .file-text .cm-editor").hasAttribute("data-before")`);
  };

  /** Writes a hook of the work item's repository, as a `/bin/sh` script, or takes it away where `body` is null. */
  const hook = (name: string, body: string | null): void => {
    const path = resolve(item.worktree, git(item.worktree, "rev-parse", "--git-path", `hooks/${name}`).trim());
    if (body === null) rmSync(path, { force: true });
    else {
      mkdirSync(join(path, ".."), { recursive: true });
      writeFileSync(path, `#!/bin/sh\n${body}\n`, { mode: 0o755 });
    }
  };

  /** Sends a request from the case's client of the daemon, and answers the message that answers its `requestId`. */
  const asked = (message: Record<string, unknown> & { requestId: number }): Promise<ServerMessage> =>
    new Promise((resolve) => {
      const answer = (event: MessageEvent): void => {
        const sent = JSON.parse(String(event.data)) as ServerMessage;
        if (!("requestId" in sent) || sent.requestId !== message.requestId) return;
        socket?.removeEventListener("message", answer);
        resolve(sent);
      };
      socket?.addEventListener("message", answer);
      socket?.send(JSON.stringify(message));
    });

  /** The sentence the head says of the last save, as the page shows it. */
  const said = (): Promise<string | null> => app.evaluate(`document.querySelector("#files .file-said")?.textContent ?? null`);

  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, ".gitignore"), ".env\n");
    writeFileSync(join(made.repo, "notes.txt"), "the first line\na second line\na third line\n");
    writeFileSync(join(made.repo, "crlf.txt"), "one\r\ntwo\r\n");
    writeFileSync(join(made.repo, "latin.txt"), Buffer.from([0x61, 0xe9, 0x62, 0x0a]));
    writeFileSync(join(made.repo, "mixed.txt"), "one\r\ntwo\nthree\rfour\n");
    writeFileSync(join(made.repo, "long.txt"), Array.from({ length: 300 }, (_, at) => `line ${String(at + 1)}\n`).join(""));
    writeFileSync(join(made.repo, "held.txt"), "one\ntwo\nthree\nfour\n");
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records, the ignored names and the files");
    // The main process's inspector is open, so a case hides the window and shows it again as a close and the Dock icon do.
    app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: made.root, OWLERY_RECEIVER_FILE: join(made.base, "received"), OWLERY_RECEIVER_PATH: "/usr/bin:/bin" }, { inspectMain: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");

    // A second client of the daemon makes the work item with a Claude Code pane, and gives it its branch.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${String(port)}`);
    socket = opened;
    // Each list the daemon sends names the work item's pane, and the work item once it has its branch and nothing holds it.
    let paneSeen: (id: number) => void = () => {};
    const paneListed = new Promise<number>((resolve) => (paneSeen = resolve));
    let createdId = 0;
    const free = new Promise<WorkItem>((resolve) => {
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type !== "inbox" || createdId === 0) return;
        const session = message.sessions.find((each) => each.workItemId === createdId && each.kind === "claude");
        if (session !== undefined) paneSeen(session.id);
        const found = message.workItems.find((each) => each.id === createdId && each.branch !== null && each.handHeld === null);
        if (found !== undefined && session !== undefined) resolve(found);
      });
    });
    const created = await new Promise<WorkItem>((resolve) => {
      opened.addEventListener("open", () => opened.send(JSON.stringify({ type: "hello", token })));
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "ready") opened.send(JSON.stringify({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Edit a file", kind: "claude", cols: 80, rows: 24 }));
        if (message.type === "workItemCreated") resolve(message.workItem);
      });
    });
    createdId = created.id;
    opened.send(JSON.stringify({ type: "renameWorkItem", requestId: 2, id: created.id, title: created.title, branch: true }));
    // The pane's first event ends its silent start, and the end of a turn leaves it working on nothing, so nothing holds the work item.
    pane = await paneListed;
    feed("Stop");
    item = await free;
    commitInspection(item.worktree, { workItem: RECORDS, branch: item.branch ?? "", base: item.baseCommit ?? "" });
    writeFileSync(join(item.worktree, ".env"), "SECRET=one\n");
    await app.until(`document.querySelector('${line()} .mark[data-inspection="cleared"]')`, "the work item's inspection cleared");
    await viewFiles();
    await noteSaves();
  }, 180_000);

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  // The cases start from the tree of the Files tab in a page that notes its saves, over a free work item whose commits no hook refuses.
  const start = async (): Promise<void> => {
    hook("pre-commit", null);
    feed("Stop");
    await viewFiles();
    await noteSaves();
  };
  afterEach(...atRestAfterFailure(() => app, start));

  it("takes typing, undo and redo in a file of a free work item, takes copy, cut and paste, marks the head and the tab unsaved until the text is the text read again, and lets Tab leave the drawing (E1)", async () => {
    await open("notes.txt");
    expect(await head()).toEqual({ editable: "true", unsaved: false, tab: false, field: false, save: false, held: null });
    // The drawing that takes typing draws its caret in the ink, where a person sees where typing lands (#1224).
    const drawn = await caret();
    expect(drawn.caret).toBe(drawn.ink);
    await caretAtEnd("a second line");
    await app.type(CONTENT, ", edited");
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the tab Files marked unsaved");
    expect(await lines()).toEqual(["the first line", "a second line, edited", "a third line"]);
    expect(await head()).toEqual({ editable: "true", unsaved: true, tab: true, field: true, save: true, held: null });
    expect(await app.evaluate(`document.querySelector("#place-tabs .tab.files .unsaved-mark").getAttribute("aria-label")`)).toBe("unsaved");
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the mark gone once the text is the text read");
    expect(await lines()).toEqual(["the first line", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ unsaved: false, field: false, save: false });
    await app.key(CONTENT, COMMAND.shiftZ);
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit redone");
    expect(await lines()).toEqual(["the first line", "a second line, edited", "a third line"]);
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit undone again");
    // Tab leaves the drawing as it leaves a field, and types nothing.
    await app.key(CONTENT, KEYS.Tab);
    await app.until(`!document.querySelector("${CONTENT}").contains(document.activeElement)`, "the keyboard out of the drawing");
    expect(await lines()).toEqual(["the first line", "a second line", "a third line"]);

    // Copy, cut and paste reach the drawing as the page's clipboard events, which the case raises with a clipboard of their own, so the machine's is never read or written. A text pasted with another line break is split at it.
    const raised = (type: string, text = ""): string => `(() => { const data = new DataTransfer(); data.setData("text/plain", ${JSON.stringify(text)}); document.querySelector("${CONTENT}").dispatchEvent(new ClipboardEvent(${JSON.stringify(type)}, { clipboardData: data, bubbles: true, cancelable: true })); return data.getData("text/plain"); })()`;
    const clipboard = (type: string, text = ""): Promise<string> => app.evaluate(raised(type, text));
    await caretAtEnd("a second line");
    // Shift and the left arrow select back from the caret, as far as the word.
    for (let presses = 0; presses < 8 && (await app.evaluate<string>("getSelection().toString()")) !== "line"; presses += 1) await app.key(CONTENT, { ...KEYS.ArrowLeft, modifiers: 8 });
    // The editor reads the page's selection after the key, so the copy is asked until it holds the word.
    await app.until(`${raised("copy")} === "line"`, "the word selected in the drawing");
    expect(await clipboard("cut")).toBe("line");
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the cut word unsaved");
    expect(await lines()).toEqual(["the first line", "a second ", "a third line"]);
    await clipboard("paste", "pasted one\r\npasted two");
    expect(await lines()).toEqual(["the first line", "a second pasted one", "pasted two", "a third line"]);
    for (let presses = 0; presses < 5 && (await head()).unsaved; presses += 1) await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the paste and the cut undone");
    expect(await lines()).toEqual(["the first line", "a second line", "a third line"]);
  });

  it("saves a file git ignores at ⌘S with no message, writing the disk and committing nothing, and leaves the cleared inspection as it was (E5, Done when 2)", async () => {
    const before = git(item.worktree, "rev-parse", "HEAD").trim();
    await open(".env");
    expect(await head()).toMatchObject({ editable: "true", held: null });
    // ⌘S on a file with nothing unsaved sends nothing; the page sends a save within the key's handler, so the count read after the next ⌘S's save holds it.
    await caretAtEnd("SECRET=one");
    const saves = await app.evaluate<number>("window.saves");
    await app.key(CONTENT, COMMAND.s);
    await app.type(CONTENT, "1");
    await app.until(`document.querySelector("#files .file-head .unsaved-mark:not([hidden])")`, "the file unsaved");
    // A save that commits nothing asks no message.
    expect(await head()).toMatchObject({ field: false, save: true });
    await markDrawn();
    await app.key(CONTENT, COMMAND.s);
    await app.until(`document.querySelector("#files .file-said")?.textContent === "Saved. Git ignores .env, so nothing was committed."`, "the save said");
    expect(await app.evaluate("window.saves")).toBe(saves + 1);
    expect(readFileSync(join(item.worktree, ".env"), "utf8")).toBe("SECRET=one1\n");
    expect(git(item.worktree, "rev-parse", "HEAD").trim()).toBe(before);
    await app.until(`!document.querySelector("#files .file-head .unsaved-mark:not([hidden])") && !document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the file and its tab saved");
    expect(await app.evaluate(`document.querySelector('${line()} .mark').dataset.inspection`)).toBe("cleared");
    // The file is read again after the save, and the drawing, which holds the disk's text, stands with the keyboard in it, so typing goes on and a save can go again.
    expect(await drawingKept()).toBe(true);
    expect(await app.evaluate(`document.querySelector("${CONTENT}").contains(document.activeElement)`)).toBe(true);
    await app.type(CONTENT, "2");
    await app.until(`document.querySelector("${SAVE}:not([hidden]):not([aria-disabled])")`, '"Save" on again');
    // The 2 is taken out again, so the next case opens another file over no unsaved edit.
    await app.key(CONTENT, KEYS.Backspace);
    await app.until(`!document.querySelector("#place-tabs .tab.files .unsaved-mark")`, ".env as saved again");
  });

  it("is read-only with the daemon's reason where the file's bytes are not UTF-8, where its line breaks are mixed, drawn with its lines split as git splits them, and where it is a closing record of the work item (E3)", async () => {
    await open("latin.txt");
    expect(await head()).toMatchObject({ editable: "false", held: "latin.txt holds bytes that are not UTF-8, which a save from the window would rewrite." });
    expect((await caret()).caret).toBe("rgba(0, 0, 0, 0)");
    await open("mixed.txt");
    expect(await head()).toMatchObject({ editable: "false", held: "mixed.txt mixes its line breaks, which a save from the window would make alike." });
    expect(await app.evaluate(`document.querySelectorAll("${CONTENT} .cm-line").length`)).toBe(3);
    await app.click(`#files .tree-row[data-path="agentory"]`);
    for (const folder of ["agentory/threads", `agentory/threads/${RECORDS}`]) {
      await app.click(`#files .tree-row[data-path="${folder}"]`);
    }
    await open(`agentory/threads/${RECORDS}/inspection.md`);
    expect(await head()).toMatchObject({ editable: "false", held: `agentory/threads/${RECORDS}/inspection.md is a closing record of the work item, which no reading of the inspection counts as a change, so Owlery saves none from the window.` });
  });

  it("refuses a save of a tracked file with no message, keeping the text unsaved with the daemon's sentence in the head (E8)", async () => {
    await open("notes.txt");
    await caretAtEnd("the first line");
    await app.type(CONTENT, " once");
    await app.until(`document.querySelector("${SAVE}:not([hidden])")`, '"Save" standing');
    await app.click(SAVE);
    await app.until(`document.querySelector("#files .file-said.refused")`, "the refusal said");
    expect(await said()).toBe("Nothing was saved: the message is empty.");
    expect(await lines()).toEqual(["the first line once", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ unsaved: true, tab: true });
    expect(readFileSync(join(item.worktree, "notes.txt"), "utf8")).toBe("the first line\na second line\na third line\n");
  });

  it("saves a tracked file at ⌘↩ with the message ⌘S moved the keyboard to, as one commit of that path alone with the person's identity and no trailer, which lapses the inspection and offers a new one in the file's head and at the view's foot (E4, Done when 1 and 2)", async () => {
    // The edit the case before left stands unsaved, or, where that case failed and the hook let it go, one this case types; ⌘S with no message moves the keyboard to the field.
    if (!(await head()).unsaved) {
      await open("notes.txt");
      await caretAtEnd("the first line");
      await app.type(CONTENT, " once");
    }
    await app.click(`${CONTENT} .cm-line`);
    await app.key(CONTENT, COMMAND.s);
    await app.until(`document.activeElement === document.querySelector("${FIELD}")`, "the keyboard in the message field");
    await app.type(FIELD, "fix: the first line");
    const before = git(item.worktree, "rev-parse", "HEAD").trim();
    await markDrawn();
    await app.key(FIELD, COMMAND.enter);
    await app.until(`document.querySelector("#files .file-said")?.textContent?.startsWith("Saved and committed ")`, "the commit said");
    const commit = git(item.worktree, "rev-parse", "HEAD").trim();
    expect(await said()).toBe(`Saved and committed ${commit.slice(0, 7)}.`);
    expect(readFileSync(join(item.worktree, "notes.txt"), "utf8")).toBe("the first line once\na second line\na third line\n");
    expect(git(item.worktree, "rev-parse", `${commit}^`).trim()).toBe(before);
    expect(git(item.worktree, "show", "--name-only", "--format=%B%n--%n%an <%ae>", commit).trim().split("\n")).toEqual(["fix: the first line", "", "--", `${git(item.worktree, "config", "user.name").trim()} <${git(item.worktree, "config", "user.email").trim()}>`, "", "notes.txt"]);
    await app.until(`document.querySelector('${line()} .mark[data-inspection="lapsed"]')`, "the inspection lapsed on the lists");
    await app.until(`document.querySelector("#files .file-head .way-back:not([hidden]) .new-inspection:not([hidden]) button")?.textContent === "New inspection"`, "New inspection in the file's head");
    expect(await app.evaluate(`document.querySelector("#view-inspection .new-inspection:not([hidden]) button")?.textContent`)).toBe("New inspection");
    expect(await app.evaluate(`document.querySelector("${FIELD}").value`)).toBe("");
    await app.until(`!document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the file saved");
    // The field goes with the unsaved text, and the keyboard goes back to the drawing, which the read after the save draws the head again around.
    expect(await drawingKept()).toBe(true);
    await app.until(`document.querySelector("${CONTENT}").contains(document.activeElement)`, "the keyboard in the drawing after the save");
  });

  it("keeps a marked line marked where typing moves it, in a file opened at a line from the Changes tab (E1)", async () => {
    // The commit the case before made, or, where that case failed before it, one of this case.
    if (git(item.worktree, "log", "--format=%s", "--grep=^fix: the first line$").trim() === "") commits("notes.txt", "the first line once\na second line\na third line\n", "fix: the first line");
    const commit = `[...document.querySelectorAll("#view-detail section.commits .commit > .open")].find((open) => open.querySelector(".subject").textContent === "fix: the first line")`;
    await app.until(`${commit} !== undefined`, "the commit of the first line in the view");
    await app.evaluate(`${commit}.click()`);
    const file = '#changes [data-path="notes.txt"]';
    await app.until(`document.querySelector("#place-tabs .tab.changes.active") && document.querySelector('${file} .cm-line.diff-added')`, "the commit's change of notes.txt drawn");
    await app.click(`${file} .file-head > button.quiet`);
    await app.until(`document.querySelector("#place-tabs .tab.files.active") && document.querySelector("${CONTENT} .cm-line.diff-marked")`, "notes.txt opened at its marked line");
    expect(await app.evaluate(`[...document.querySelectorAll("${CONTENT} .cm-line.diff-marked")].map((each) => each.textContent)`)).toEqual(["the first line once"]);
    await app.click(`${CONTENT} .cm-line.diff-marked`);
    await app.key(CONTENT, HOME);
    await app.key(CONTENT, KEYS.Enter);
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the line moved down");
    expect(await lines()).toEqual(["", "the first line once", "a second line", "a third line"]);
    expect(await app.evaluate(`[...document.querySelectorAll("${CONTENT} .cm-line.diff-marked")].map((each) => each.textContent)`)).toEqual(["the first line once"]);
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the line back where it was");
  });

  it("keeps each line break of a file of \\r\\n, a new line's among them, at a press of Save (E18)", async () => {
    await open("crlf.txt");
    await caretAtEnd("two");
    await app.key(CONTENT, KEYS.Enter);
    await app.type(CONTENT, "three");
    await app.until(`document.querySelector("${FIELD}:not([hidden])")`, "the message field");
    await app.click(FIELD);
    await app.type(FIELD, "feat: a third line");
    await app.click(SAVE);
    await app.until(`document.querySelector("#files .file-said")?.textContent?.startsWith("Saved and committed ")`, "the commit said");
    expect(readFileSync(join(item.worktree, "crlf.txt"), "utf8")).toBe("one\r\ntwo\r\nthree\r\n");
  });

  it('waits with "Save" while its save is on its way and until the file is read after it, keeps what is typed meanwhile unsaved, and saves it next (E4)', async () => {
    await openAs("crlf.txt", "one\r\ntwo\r\nthree\r\n");
    const release = join(made.base, "release");
    // A hook that holds the commit until the case lets it go, or its folder is gone.
    hook("pre-commit", `while [ ! -e '${release}' ]; do [ -e "$0" ] || exit 1; sleep 0.1; done`);
    await caretAtEnd("one");
    await app.type(CONTENT, " 1");
    await app.click(FIELD);
    await app.type(FIELD, "feat: one more");
    await app.click(SAVE);
    await app.until(`document.querySelector("${SAVE}").getAttribute("aria-disabled") === "true"`, '"Save" waiting');
    await caretAtEnd("one 1");
    await app.type(CONTENT, "1");
    expect(await app.evaluate(`document.querySelector("${SAVE}").getAttribute("aria-disabled")`)).toBe("true");
    writeFileSync(release, "");
    await app.until(`document.querySelector("#files .file-said")?.textContent?.startsWith("Saved and committed ")`, "the held commit said");
    hook("pre-commit", null);
    expect(readFileSync(join(item.worktree, "crlf.txt"), "utf8")).toBe("one 1\r\ntwo\r\nthree\r\n");
    // What was typed while the save was on its way stands unsaved, and saves once the file is read after the answer.
    expect(await head()).toMatchObject({ unsaved: true, tab: true });
    await app.until(`document.querySelector("${SAVE}:not([aria-disabled])")`, '"Save" on once the file is read after the save');
    await app.click(FIELD);
    await app.type(FIELD, "feat: one more again");
    const first = await said();
    await app.click(SAVE);
    await app.until(`document.querySelector("#files .file-said")?.textContent !== ${JSON.stringify(first)}`, "the second save answered");
    expect(await said()).toBe(`Saved and committed ${git(item.worktree, "rev-parse", "--short=7", "HEAD").trim()}.`);
    expect(readFileSync(join(item.worktree, "crlf.txt"), "utf8")).toBe("one 11\r\ntwo\r\nthree\r\n");
    expect(existsSync(release)).toBe(true);
  });

  it("leaves the file written and not staged where a hook refuses the save's commit, with git's output as git printed it under the head's sentence (E7)", async () => {
    await openAs("notes.txt", "the first line once\na second line\na third line\n");
    hook("pre-commit", "echo 'the hook refused this' >&2; exit 1");
    await caretAtEnd("a second line");
    await app.type(CONTENT, " refused");
    await app.click(FIELD);
    await app.type(FIELD, "fix: the second line");
    const before = git(item.worktree, "rev-parse", "HEAD").trim();
    await app.click(SAVE);
    await app.until(`document.querySelector("#files .file-said.refused .output")`, "the refused commit said");
    hook("pre-commit", null);
    expect(await app.evaluate(`[document.querySelector("#files .file-said").firstChild.textContent, document.querySelector("#files .file-said .output").textContent]`)).toEqual(["Saved, and the commit was refused, so the change stands in the Changes tab's changes not staged.", "the hook refused this"]);
    expect(readFileSync(join(item.worktree, "notes.txt"), "utf8")).toBe("the first line once\na second line refused\na third line\n");
    expect(git(item.worktree, "rev-parse", "HEAD").trim()).toBe(before);
    expect(git(item.worktree, "status", "--porcelain", "--", "notes.txt")).toBe(" M notes.txt\n");
    expect(await app.evaluate(`document.querySelector("${FIELD}").value`)).toBe("fix: the second line");
  });

  it("turns read-only in place with the daemon's sentence while a session of the work item works, keeps an unsaved text there, and takes typing again once it ends its turn; a file opened meanwhile is read-only (E2, E9, E10, Done when 1)", async () => {
    await openAs("notes.txt", "the first line once\na second line refused\na third line\n");
    await app.evaluate(`document.querySelector("#files .file-text .cm-editor").dataset.before = ""`);
    feed("UserPromptSubmit");
    await app.until(`document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "false"`, "the drawing read-only");
    expect(await head()).toMatchObject({ held: WORKING, unsaved: false });
    // The same drawing, turned read-only where it stood.
    expect(await app.evaluate(`document.querySelector("#files .file-text .cm-editor").hasAttribute("data-before")`)).toBe(true);
    feed("Stop");
    await app.until(`document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "true"`, "the drawing taking typing again");
    expect(await head()).toMatchObject({ held: null });

    await caretAtEnd("a third line");
    await app.type(CONTENT, " kept");
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit unsaved");
    feed("UserPromptSubmit");
    await app.until(`document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "false"`, "the drawing read-only with the edit");
    expect(await head()).toMatchObject({ held: `${WORKING} The edit is kept here and not saved.`, unsaved: true, tab: true });
    expect(await app.evaluate(`document.querySelector("${SAVE}").getAttribute("aria-disabled")`)).toBe("true");
    expect(await lines()).toEqual(["the first line once", "a second line refused", "a third line kept"]);
    feed("Stop");
    await app.until(`document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "true"`, "the drawing taking typing again with the edit");
    expect(await lines()).toEqual(["the first line once", "a second line refused", "a third line kept"]);
    expect(await head()).toMatchObject({ held: null, unsaved: true });
    expect(await app.evaluate(`document.querySelector("${SAVE}").getAttribute("aria-disabled")`)).toBeNull();

    // A file opened while the session works, once the edit kept is discarded, is drawn read-only, with the sentence.
    feed("UserPromptSubmit");
    await app.until(`document.querySelector("#files .file-held:not([hidden])")`, "the work item held");
    await openOver("crlf.txt");
    expect(await head()).toMatchObject({ editable: "false", held: WORKING });
    feed("Stop");
    await app.until(`document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "true"`, "crlf.txt taking typing once the turn ended");
  });

  /** Tells the pane's session as working, or as at the end of its turn, and waits until the drawing takes no typing, or takes it again. */
  const hold = async (on: boolean): Promise<void> => {
    feed(on ? "UserPromptSubmit" : "Stop");
    await app.until(`document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "${String(!on)}"`, on ? "the drawing read-only" : "the drawing taking typing again");
  };
  /** What holds the keyboard, two frames on, since the page takes it from an element that can no longer hold it at its next frame: the file's text, the message field, the sentence of a refused read, or the page itself. */
  const keyboardOn = (): Promise<string> =>
    app.evaluate(`new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => { const on = document.activeElement; done(on === document.body ? "page" : on.matches("${CONTENT}") ? "text" : on.matches("${FIELD}") ? "field" : on.matches("#files .file-refused") ? "refusal" : on.outerHTML); })))`);

  /** Undoes in the drawing until the tab "Files" carries no unsaved mark. */
  const undoAll = (): Promise<true> =>
    until(async () => {
      if (await app.evaluate<boolean>(`document.querySelector("#place-tabs .tab.files .unsaved-mark") === null`)) return true;
      await app.key(CONTENT, COMMAND.z);
      return undefined;
    }, "the edit undone");

  it("keeps the keyboard in the text while a session's turn holds the file, where a letter, ⌘Z and ⌘S change and send nothing, takes the next letter at the cursor with no press once the turn ended, and leaves the keyboard where the person moved it meanwhile (#1910, K1, K2, K3)", async () => {
    await open("held.txt");
    await caretAtEnd("two");
    await app.type(CONTENT, " typed");
    const saves = await app.evaluate<number>("window.saves");
    await hold(true);
    expect(await keyboardOn()).toBe("text");
    for (const key of [{ key: "q", code: "KeyQ", windowsVirtualKeyCode: 81, text: "q" }, COMMAND.z, COMMAND.s]) await app.key(CONTENT, key);
    expect(await lines()).toEqual(["one", "two typed", "three", "four"]);
    expect(await app.evaluate("window.saves")).toBe(saves);
    await hold(false);
    await app.type(CONTENT, " on");
    expect(await lines()).toEqual(["one", "two typed on", "three", "four"]);

    // The person moves the keyboard to a control, and then to the page itself by a press beside every control.
    for (const [press, on] of [[FIELD, "field"], ["#files .file-head .file-held", "page"]] as const) {
      await caretAtEnd("two typed on");
      await hold(true);
      await app.click(press);
      expect(await keyboardOn()).toBe(on);
      await hold(false);
      expect(await keyboardOn()).toBe(on);
    }
    await caretAtEnd("two typed on");
    await undoAll();
  });

  it("shows the ring round a held text while the keyboard is in it, whether it was there as the text was held, a press or Tab brought it, or a commit drew the text again, over its column of numbers too and in the colour of either appearance, and none once the text takes typing (#1910, K1)", async () => {
    // The ring round the text, as the page computes it, beside the colour the appearance gives a ring.
    const ring = (): Promise<{ drawn: boolean; focus: boolean }> =>
      app.evaluate(`(() => { const css = getComputedStyle(document.querySelector("#files .cm-editor"), "::after"); const own = document.createElement("i"); own.style.color = "var(--focus)"; document.body.append(own); const focus = getComputedStyle(own).color; own.remove(); const gutters = getComputedStyle(document.querySelector("#files .cm-gutters")); return { drawn: css.content !== "none" && css.outlineStyle === "solid" && css.outlineWidth === "2px" && Number(css.zIndex) > Number(gutters.zIndex), focus: css.outlineColor === focus }; })()`);
    await open("held.txt");
    await caretAtEnd("two");
    expect((await ring()).drawn).toBe(false);
    await hold(true);
    expect(await ring()).toEqual({ drawn: true, focus: true });
    // The person presses in the text while it takes typing and types no key, and commits draw the held text again, the last as it was.
    await hold(false);
    await app.click(`${CONTENT} .cm-line`);
    await hold(true);
    for (const text of ["one\ntwo\nthree\nfour\nfive\n", "one\ntwo\nthree\nfour\n"]) {
      writeFileSync(join(item.worktree, "held.txt"), text);
      git(item.worktree, "commit", "--quiet", "-m", "fix: the lines of the held file", "--", "held.txt");
      await app.until(`document.querySelector("${CONTENT}").textContent.includes("five") === ${String(text.includes("five"))}`, "the commit's text drawn");
      expect(await keyboardOn()).toBe("text");
      expect(await ring()).toEqual({ drawn: true, focus: true });
    }
    await app.click("#files .file-head .file-held");
    expect((await ring()).drawn).toBe(false);
    await app.click(`${CONTENT} .cm-line`);
    expect(await keyboardOn()).toBe("text");
    expect(await ring()).toEqual({ drawn: true, focus: true });
    // Tab goes on from the last control of the head, which is "New inspection" where the branch has lapsed one and "Open in editor" otherwise.
    await app.evaluate(`[...document.querySelectorAll("#files .file-head button")].filter((each) => each.offsetParent !== null).at(-1).focus()`);
    await app.key("#files .file-head :focus", KEYS.Tab);
    expect(await keyboardOn()).toBe("text");
    const appearance = await app.evaluate<string>("document.documentElement.dataset.appearance");
    for (const each of ["dark", "light"]) {
      await app.evaluate(`document.documentElement.dataset.appearance = "${each}"`);
      expect(await ring()).toEqual({ drawn: true, focus: true });
    }
    await app.evaluate(`document.documentElement.dataset.appearance = "${appearance}"`);
    await hold(false);
    expect((await ring()).drawn).toBe(false);
  });

  it("ends a Korean syllable composing in the text as a session's turn holds the file, the syllable in the text once, and takes the next letter after it once the turn ended (#1910, K4)", async () => {
    await open("held.txt");
    await caretAtEnd("two");
    await app.evaluate(`(() => { window.order = []; const content = document.querySelector("${CONTENT}"); for (const type of ["compositionstart", "compositionend"]) content.addEventListener(type, () => window.order.push(type)); })()`);
    // A composition is a press of the page as it stands (docs/testing.md *Waits*).
    await app.rawInput("Input.imeSetComposition", { text: "한", selectionStart: 1, selectionEnd: 1 });
    await app.until(`document.querySelector("${CONTENT}").textContent.includes("한")`, "the syllable composing");
    expect(await app.evaluate("window.order")).toEqual(["compositionstart"]);
    await hold(true);
    expect(await keyboardOn()).toBe("text");
    expect(await app.evaluate("window.order")).toEqual(["compositionstart", "compositionend"]);
    expect(await lines()).toEqual(["one", "two한", "three", "four"]);
    await hold(false);
    await app.type(CONTENT, "w");
    expect(await lines()).toEqual(["one", "two한w", "three", "four"]);
    await undoAll();
  });

  it("gives the keyboard to the text of a commit drawn while a session's turn holds the file, with the cursor on the last line of a shorter text, which takes typing once the turn ended (#1910, K5)", async () => {
    await open("held.txt");
    await caretAtEnd("four");
    await hold(true);
    writeFileSync(join(item.worktree, "held.txt"), "one\ntwo\nthree, shorter\n");
    git(item.worktree, "commit", "--quiet", "-m", "fix: a shorter file", "--", "held.txt");
    await app.until(`document.querySelector("${CONTENT}").textContent.includes("shorter")`, "the commit's text drawn");
    expect(await head()).toMatchObject({ editable: "false" });
    expect(await keyboardOn()).toBe("text");
    await hold(false);
    await app.type(CONTENT, "k");
    expect(await lines()).toEqual(["one", "two", "kthree, shorter"]);
    await undoAll();
  });

  it("lists the tree and draws the file again with no press once the worktree's folder is back, where the branch's head moved while it was gone, and gives the file the keyboard the sentence of the refusal held for it, on the cursor's line, but not where the person moved it (#1910, K6, T1)", async () => {
    await open("held.txt");
    for (const moved of [false, true]) {
      await caretAtEnd("two");
      renameSync(item.worktree, `${item.worktree}.away`);
      try {
        // The branch's head moves from the repository, by a commit of the same files.
        const before = git(made.repo, "rev-parse", item.branch ?? "").trim();
        git(made.repo, "update-ref", `refs/heads/${item.branch ?? ""}`, git(made.repo, "commit-tree", `${before}^{tree}`, "-p", before, "-m", "chore: move the head").trim());
        await app.until(`document.querySelector("#files .tree-refused") && document.querySelector("#files .file-refused")`, "the tree and the file refused, their folder gone");
        expect(await keyboardOn()).toBe("refusal");
        expect(await app.evaluate(`getComputedStyle(document.querySelector("#files .file-refused")).outlineStyle`)).toBe("none");
        if (moved) await app.click("#files .file-head .path");
      } finally {
        renameSync(`${item.worktree}.away`, item.worktree);
      }
      await app.until(`document.querySelector('#files .tree-row[data-path="held.txt"]') && document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "true"`, "the tree listed and the file taking typing with no press");
      expect(await keyboardOn()).toBe(moved ? "page" : "text");
      if (moved) continue;
      await app.type(CONTENT, "k");
      expect((await lines()).slice(0, 2)).toEqual(["one", "ktwo"]);
      await undoAll();
    }
  });

  it("asks again for each folder and the file whose refusal comes once the worktree's folder is back, where the read went out before the lists told that it was gone, and asks once after each refusal, and only where what holds the work item changed since the ask, while the refusals keep coming (#1910, T2)", async () => {
    await open("held.txt");
    await caretAtEnd("two");
    const gone = `The worktree ${item.worktree} is gone, so Owlery cannot read its changes.`;
    const reads = new KeptReads(app);
    await reads.keep();
    await app.click("#files .files-bar button");
    const asks = await reads.asks();
    expect(asks).toEqual(expect.arrayContaining(["readFolder ", "readWorktreeFile held.txt"]));
    // The reads are on their way since before the folder went, and the lists tell of its going and of its return.
    renameSync(item.worktree, `${item.worktree}.away`);
    try {
      await app.until(`document.querySelector("#files .file-held")?.textContent.includes("is gone")`, "the head saying that the folder is gone");
    } finally {
      renameSync(`${item.worktree}.away`, item.worktree);
    }
    await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "true"`, "the file taking typing again");
    expect(await reads.asks()).toEqual(asks);
    expect(await reads.refuse(gone)).toEqual(asks);
    // The reason goes on changing while each read is on its way: one ask follows each refusal, however often it changed, and none a refusal it did not change under.
    for (const [first, second] of [["one reason", "another"], ["one reason", null]] as const) {
      expect(await reads.told(first)).toEqual(asks);
      expect(await reads.told(second)).toEqual(asks);
      expect(await reads.refuse(gone)).toEqual(asks);
    }
    expect(await reads.refuse(gone)).toEqual([]);
    expect(await reads.told(null)).toEqual([]);
    expect(await reads.told("one reason")).toEqual(asks);
    await reads.letGo();
    await app.until(`document.querySelector('#files .tree-row[data-path="held.txt"]') && document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "true"`, "the tree listed and the file taking typing again");
    expect((await lines()).slice(0, 2)).toEqual(["one", "two"]);
  });

  it("keeps the text of a file with nothing unsaved where it stands through a folder that goes and comes back with nothing else moving, with its scroll, its selection, its undo and the keyboard, and the tree with it (#1910)", async () => {
    await open("long.txt");
    await app.evaluate(`(() => { const scroller = document.querySelector("#files .cm-scroller"); scroller.scrollTop = scroller.scrollHeight * 0.4; })()`);
    await until(async () => ((await lineAtTop()) ?? 0) > 100 || undefined, "long.txt scrolled past line 100");
    const target = `line ${String(((await lineAtTop()) ?? 0) + 2)}`;
    await caretAtEnd(target);
    await app.type(CONTENT, "x");
    await undoAll();
    for (let presses = 0; presses < 2; presses += 1) await app.key(CONTENT, { ...KEYS.ArrowLeft, modifiers: 8 });
    const stands = (): Promise<unknown> => app.evaluate(`({ drawing: document.querySelector("#files .cm-editor").hasAttribute("data-before"), head: document.querySelector("#files .file-head").hasAttribute("data-before"), rows: document.querySelectorAll("#files .tree-row").length, refused: document.querySelectorAll("#files .tree-refused, #files .file-refused").length, scroll: document.querySelector("#files .cm-scroller").scrollTop, selected: getSelection().toString() })`);
    await markDrawn();
    const before = await stands();
    expect(before).toMatchObject({ drawing: true, refused: 0, selected: target.slice(-2) });
    const editable = (on: boolean): Promise<void> => app.until(`document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "${String(on)}"`, on ? "the file taking typing again" : "the file read-only, its folder gone");
    renameSync(item.worktree, `${item.worktree}.away`);
    try {
      await editable(false);
      expect(await stands()).toEqual(before);
    } finally {
      renameSync(`${item.worktree}.away`, item.worktree);
    }
    await editable(true);
    expect(await keyboardOn()).toBe("text");
    expect(await stands()).toEqual(before);
    await app.key(CONTENT, COMMAND.shiftZ);
    expect(await lines()).toContain(`${target}x`);
    await undoAll();
  });

  it('says that the file changed on disk under an unsaved edit once a save of it is refused and at each read again, waits with "Save" until the disk holds the text the edit started from again or "Discard edit and read again" draws the disk\'s text, and keeps the person\'s text meanwhile (E13)', async () => {
    const notes = join(item.worktree, "notes.txt");
    await open("notes.txt");
    const started = readFileSync(notes, "utf8");
    await caretAtEnd("a third line");
    await app.type(CONTENT, " typed");
    await app.until(`document.querySelector("${SAVE}:not([hidden]):not([aria-disabled])")`, '"Save" standing');
    const typed = await lines();
    // The file changes on disk, as a shell or another editor writes it; the save meets it in the worktree's turn, and the read after the refusal says so.
    writeFileSync(notes, "written on disk\n");
    await app.click(SAVE);
    await app.until(`document.querySelector("${CHANGED}:not([hidden])")`, "the change on disk said after the refused save");
    expect(await said()).toBe("Nothing was saved: notes.txt changed on disk since the edit began.");
    expect(await app.evaluate(`[document.querySelector("${CHANGED} p").textContent, document.querySelector("${CHANGED} button").textContent]`)).toEqual(["notes.txt changed on disk since the edit began, so a save of it is refused.", "Discard edit and read again"]);
    expect(await lines()).toEqual(typed);
    expect(await head()).toMatchObject({ unsaved: true, tab: true, save: true });
    expect(await app.evaluate(`document.querySelector("${SAVE}").getAttribute("aria-disabled")`)).toBe("true");
    expect(readFileSync(notes, "utf8")).toBe("written on disk\n");

    // A read again, as Refresh asks, finds the disk holding the text the edit started from, and "Save" is on; then the disk changes again, and the next read says so.
    writeFileSync(notes, started);
    await app.click("#files .files-bar button");
    await app.until(`document.querySelector("${CHANGED}").hidden && document.querySelector("${SAVE}:not([aria-disabled])")`, "the notice gone once the disk holds the text again");
    writeFileSync(notes, "written on disk\n");
    await app.click("#files .files-bar button");
    await app.until(`document.querySelector("${CHANGED}:not([hidden])")`, "the change on disk said after Refresh");
    expect(await lines()).toEqual(typed);

    await app.click(`${CHANGED} button`);
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === "notes.txt" && document.querySelector("${CONTENT} .cm-line")?.textContent === "written on disk"`, "the disk's text drawn");
    expect(await lines()).toEqual(["written on disk"]);
    expect(await head()).toMatchObject({ editable: "true", unsaved: false, tab: false, save: false });
    expect(await app.evaluate(`document.querySelector("${CHANGED}").hidden`)).toBe(true);
    expect(readFileSync(notes, "utf8")).toBe("written on disk\n");

    // An edit undone while the notice stands holds the text read again, and the next read that finds the disk holding that text takes the notice away.
    await caretAtEnd("written on disk");
    await app.type(CONTENT, " again");
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit unsaved");
    writeFileSync(notes, "changed again\n");
    await app.click("#files .files-bar button");
    await app.until(`document.querySelector("${CHANGED}:not([hidden])")`, "the second change on disk said");
    // Refresh took the keyboard, which a press of the line gives back to the drawing.
    await caretAtEnd("written on disk again");
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit undone");
    writeFileSync(notes, "written on disk\n");
    await app.click("#files .files-bar button");
    await app.until(`document.querySelector("${CHANGED}").hidden`, "the notice gone once the disk holds the drawn text again");
  });

  it('keeps an unsaved text, with the mark on the tab "Files", while the Changes tab, a pane or another screen is in front, draws it again at the line left in sight, and opens another file over it only at the dialog\'s "Discard" (E15)', async () => {
    await open("long.txt");
    await app.evaluate(`(() => { const scroller = document.querySelector("#files .cm-scroller"); scroller.scrollTop = scroller.scrollHeight * 0.4; })()`);
    await until(async () => ((await lineAtTop()) ?? 0) > 100 || undefined, "long.txt scrolled past line 100");
    // A line two below the top of what is in sight, which the editor has drawn.
    const top = (await lineAtTop()) ?? 0;
    const target = (await lines()).find((each) => Number(each.slice("line ".length)) === top + 2);
    if (target === undefined) throw new Error(`no drawn line two below the top: ${JSON.stringify(await lines())}`);
    await caretAtEnd(target);
    await app.type(CONTENT, " kept");
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit unsaved");
    const inSight = await lineAtTop();
    /** Puts the Files tab in front again and reads that the kept text stands unsaved at the line that was in sight. */
    const back = async (from: string): Promise<void> => {
      expect(await app.evaluate(`document.querySelector("#place-tabs .tab.files .unsaved-mark") !== null`)).toBe(true);
      await app.click("#place-tabs .tab.files .label");
      await app.until(`document.querySelector("#files .file-head .path")?.textContent === "long.txt" && document.querySelector("${CONTENT} .cm-line")`, `long.txt drawn again after ${from}`);
      await until(async () => ((await lineAtTop()) === inSight ? true : undefined), `line ${String(inSight)} in sight again after ${from}`);
      expect(await lines()).toContain(`${target} kept`);
      expect(await head()).toMatchObject({ editable: "true", unsaved: true, tab: true, save: true });
    };

    // A press of the edited file itself opens it with no question and keeps the edit where it stands.
    await app.click(`#files .tree-row[data-path="long.txt"]`);
    expect(await app.evaluate(`document.querySelector("${DISCARD_DIALOG}").open`)).toBe(false);
    expect(await lines()).toContain(`${target} kept`);

    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.getElementById("files").hidden && !document.getElementById("changes").hidden`, "the Changes tab in front");
    await back("the Changes tab");
    await app.click("#tabs .tab .label");
    await app.until(`!document.getElementById("stage").hidden`, "the stage with the pane in front");
    await back("a pane");
    // The file changes on disk while the view is left, and the read the tab asks as it comes back says so (E13).
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("work-item-view").hidden`, "the view left for the inbox");
    writeFileSync(join(item.worktree, "long.txt"), `${readFileSync(join(item.worktree, "long.txt"), "utf8")}line 301\n`);
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.files")`, "the view again");
    await back("another screen");
    await app.until(`document.querySelector("${CHANGED}:not([hidden])")`, "the change on disk said once the tab came back");

    // Another file asks first; "Cancel" keeps the edit and its file.
    await app.click(`#files .tree-row[data-path="notes.txt"]`);
    await app.until(`document.querySelector("${DISCARD_DIALOG}").open`, "the dialog that asks before notes.txt opens");
    expect(await app.evaluate(`[document.getElementById("discard-edit-sentence").textContent, document.getElementById("discard-edit-confirm").textContent, document.activeElement?.id]`)).toEqual([
      "long.txt holds an edit that is not saved. Discard the edit and open notes.txt?",
      "Discard",
      "discard-edit-cancel",
    ]);
    await app.click("#discard-edit-cancel");
    await app.until(`!document.querySelector("${DISCARD_DIALOG}").open`, "the dialog closed");
    expect(await app.evaluate(`document.querySelector("#files .file-head .path").textContent`)).toBe("long.txt");
    expect(await lines()).toContain(`${target} kept`);
    await openOver("notes.txt");
    expect(await head()).toMatchObject({ unsaved: false, tab: false });
    expect(readFileSync(join(item.worktree, "long.txt"), "utf8")).not.toContain("kept");
    // A file with no unsaved edit is let go as another part comes in front, and leaves no mark on the tab "Files".
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.getElementById("files").hidden && !document.getElementById("changes").hidden`, "the Changes tab in front again");
    expect(await app.evaluate(`document.querySelector("#place-tabs .tab.files .unsaved-mark") === null`)).toBe(true);
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('#files .tree-row[data-path="notes.txt"]')`, "the top listed again");
    expect(await app.evaluate(`document.querySelector("#files .file-head") === null`)).toBe(true);
  });

  it('takes the answer of a save sent before the Changes tab came in front, and, where it leaves nothing unsaved, lets the edit go, so the tab "Files" loses its mark and comes back with no file open (E15)', async () => {
    const crlf = join(item.worktree, "crlf.txt");
    await openAs("crlf.txt", "one 11\r\ntwo\r\nthree\r\n");
    const release = join(made.base, "release-away");
    // A hook that holds the commit until the case lets it go, or its folder is gone.
    hook("pre-commit", `while [ ! -e '${release}' ]; do [ -e "$0" ] || exit 1; sleep 0.1; done`);
    await caretAtEnd("three");
    await app.type(CONTENT, " 3");
    await app.click(FIELD);
    await app.type(FIELD, "feat: a third line saved away");
    const before = git(item.worktree, "rev-parse", "HEAD").trim();
    await app.click(SAVE);
    await app.until(`document.querySelector("${SAVE}").getAttribute("aria-disabled") === "true"`, '"Save" waiting');
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.getElementById("files").hidden && !document.getElementById("changes").hidden`, "the Changes tab in front");
    expect(await app.evaluate(`document.querySelector("#place-tabs .tab.files .unsaved-mark") !== null`)).toBe(true);
    writeFileSync(release, "");
    await app.until(`!document.querySelector("#place-tabs .tab.files .unsaved-mark")`, 'the tab "Files" unmarked once the save was answered');
    hook("pre-commit", null);
    expect(git(item.worktree, "rev-parse", "HEAD^").trim()).toBe(before);
    expect(readFileSync(crlf, "utf8")).toBe("one 11\r\ntwo\r\nthree 3\r\n");
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('#files .tree-row[data-path="crlf.txt"]')`, "the top listed again");
    expect(await app.evaluate(`document.querySelector("#files .file-head") === null`)).toBe(true);
  });

  it('keeps an unsaved text, with its mark on the tab "Files", across a close of the window and a show of it again (E15)', async () => {
    await open("notes.txt");
    const [first = ""] = await lines();
    await caretAtEnd(first);
    await app.type(CONTENT, " across the close");
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit unsaved");
    const typed = await lines();
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.getElementById("files").hidden && !document.getElementById("changes").hidden`, "the Changes tab in front");
    // On macOS a close hides the window and keeps its page (src/main/main.ts, `closeHides`), and a click on the Dock icon shows it. An app started in the background closes its window at a close, and its page is never throttled, so the case hides the window through the main process with the page's throttling on, as the app as it ships runs it, and shows it again.
    await app.evaluateMain(`(() => { const [win] = electron.BrowserWindow.getAllWindows(); win.webContents.setBackgroundThrottling(true); win.hide(); return true; })()`);
    try {
      await app.until(`document.visibilityState === "hidden"`, "the page hidden with its window");
    } finally {
      await app.evaluateMain(`(() => { const [win] = electron.BrowserWindow.getAllWindows(); win.showInactive(); win.webContents.setBackgroundThrottling(false); return true; })()`);
    }
    await app.until(`document.visibilityState === "visible"`, "the page shown again with its window");
    expect(await app.evaluate(`document.querySelector("#place-tabs .tab.files .unsaved-mark") !== null`)).toBe(true);
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === "notes.txt" && document.querySelector("${CONTENT} .cm-line")`, "notes.txt drawn again");
    expect(await lines()).toEqual(typed);
    expect(await head()).toMatchObject({ editable: "true", unsaved: true, tab: true, save: true });
    await caretAtEnd(`${first} across the close`);
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit undone");
  });

  it('lets go the unsaved text kept for a work item once it is archived, so its view, restored, shows no mark on the tab "Files" and no file open (E15)', async () => {
    await open("notes.txt");
    const [first = ""] = await lines();
    await caretAtEnd(first);
    await app.type(CONTENT, " kept at the archive");
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit unsaved");
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.getElementById("files").hidden && !document.getElementById("changes").hidden`, "the Changes tab in front");
    expect(await app.evaluate(`document.querySelector("#place-tabs .tab.files .unsaved-mark") !== null`)).toBe(true);
    // The archive keeps the folder and ends the pane; the lists then hold the work item among the archived.
    expect(await asked({ type: "archiveWorkItem", requestId: 30, id: item.id, running: { panes: [pane], headless: [] } })).toMatchObject({ type: "done" });
    try {
      await app.until(`!document.querySelector('${line()}')`, "the work item's line gone from the sidebar");
    } finally {
      expect(await asked({ type: "restoreWorkItem", requestId: 31, id: item.id })).toMatchObject({ type: "done" });
    }
    await app.until(`document.querySelector('${line()}')`, "the work item's line back in the sidebar");
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.files")`, "the restored work item's view");
    expect(await app.evaluate(`document.querySelector("#place-tabs .tab.files .unsaved-mark") === null`)).toBe(true);
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('#files .tree-row[data-path="notes.txt"]')`, "the top listed");
    expect(await app.evaluate(`document.querySelector("#files .file-head") === null`)).toBe(true);
    expect(readFileSync(join(item.worktree, "notes.txt"), "utf8")).not.toContain("kept at the archive");
  });

  it("saves, at a press of Save made while a Korean syllable is still composing in the drawing, the text with that syllable once, read once the composition has ended, and draws it saved (E14)", async () => {
    const env = join(item.worktree, ".env");
    await open(".env");
    const last = readFileSync(env, "utf8").slice(0, -1);
    await caretAtEnd(last);
    await app.evaluate(`(() => { window.order = []; const content = document.querySelector("${CONTENT}"); for (const type of ["compositionstart", "compositionend"]) content.addEventListener(type, () => window.order.push(type)); })()`);
    // A composition is a press of the page as it stands (docs/testing.md *Waits*).
    await app.rawInput("Input.imeSetComposition", { text: "한", selectionStart: 1, selectionEnd: 1 });
    await app.until(`document.querySelector("${SAVE}:not([hidden]):not([aria-disabled])")`, '"Save" standing while the syllable composes');
    expect(await app.evaluate("window.order")).toEqual(["compositionstart"]);
    // The page's code presses "Save", so the keyboard stays in the drawing and the syllable stays composing until the save ends it.
    await app.evaluate(`document.querySelector("${SAVE}").click()`);
    await app.until(`document.querySelector("#files .file-said")?.textContent === "Saved. Git ignores .env, so nothing was committed."`, "the save said");
    expect(readFileSync(env, "utf8")).toBe(`${last}한\n`);
    expect(await app.evaluate("window.order")).toEqual(["compositionstart", "compositionend", "save"]);
    await app.until(`!document.querySelector("#files .file-head .unsaved-mark:not([hidden])") && !document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the file and its tab saved");
    expect(await lines()).toEqual([`${last}한`]);
    expect(await app.evaluate(`document.querySelector("${CONTENT}").contains(document.activeElement)`)).toBe(true);
  });

  it("keeps an unsaved text where a read of the file again is refused, as when the worktree is gone (E10), and reads the tree and the file again with no press once it is back, so the head says that the file changed on disk meanwhile (#1910)", async () => {
    await open("crlf.txt");
    await caretAtEnd("two");
    await app.type(CONTENT, " unsaved");
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit unsaved");
    const typed = await lines();
    expect(typed).toContain("two unsaved");
    renameSync(item.worktree, `${item.worktree}.away`);
    try {
      await app.click("#files .files-bar button");
      await app.until(`document.querySelector("#files .tree-refused")`, "the read of the tree refused");
      expect(await lines()).toEqual(typed);
      expect(await app.evaluate(`document.querySelectorAll("#files .file-refused").length`)).toBe(0);
      expect(await head()).toMatchObject({ unsaved: true, tab: true });
      // The daemon's lists tell of the folder that is gone, and then of its return, and nothing else of the work item moves.
      await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "false"`, "the file read-only, its folder gone");
      writeFileSync(join(`${item.worktree}.away`, "crlf.txt"), "written while away\r\n");
    } finally {
      renameSync(`${item.worktree}.away`, item.worktree);
    }
    await app.until(`document.querySelector('#files .tree-row[data-path="crlf.txt"]') && document.querySelector("${CHANGED}:not([hidden])")`, "the tree listed again and the change on disk said, with no press");
    expect(await lines()).toEqual(typed);
  });

  it("leaves the next case no unsaved edit and nothing that asks about it after a case that failed with one, by the hook of a file that goes on in the same page, and by the one this file runs, which takes away what the case changed of the page's reads too, with another screen in front (#1636, #512)", async () => {
    /** What the daemon keeps of unsaved edits, as its run folder holds it. */
    const kept = (): string[] => {
      const folder = join(app.userData, "run", UNSAVED_EDITS_FOLDER);
      return existsSync(folder) ? readdirSync(folder).filter((name) => name === `${String(item.id)}.json`) : [];
    };
    const typed = async (): Promise<void> => {
      await ((await head()).unsaved ? openOver("mixed.txt") : open("mixed.txt"));
      await open("notes.txt");
      const [first = ""] = await lines();
      await caretAtEnd(first);
      await app.type(CONTENT, " left by a failed case");
      await until(() => kept().length === 1 || undefined, "the daemon keeping the unsaved edit");
    };
    // The hook, called as it is after a case that failed.
    const failed = (from?: () => Promise<void>): Promise<void> => atRestAfterFailure(() => app, from)[0]({ task: { result: { state: "fail" } } } as unknown as TestContext);

    await typed();
    await app.click('#files .tree-row[data-path="long.txt"]');
    await app.until(`document.querySelector("${DISCARD_DIALOG}").open`, "the dialog that asks before the file opens");
    await failed();
    expect([await app.evaluate(`document.querySelector("${DISCARD_DIALOG}").open`), (await head()).tab, kept()]).toEqual([false, false, []]);
    // The next case opens a file with no dialog.
    await open("notes.txt");
    expect((await lines())[0]).not.toContain("left by a failed case");

    await typed();
    await new KeptReads(app).keep();
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("work-item-view").hidden`, "the view left for the inbox");
    await failed(start);
    expect([await app.evaluate("window.keptReads === undefined"), await app.evaluate("window.saves"), (await head()).tab, kept()]).toEqual([true, 0, false, []]);
    await open("notes.txt");
  });

  it('lets go the unsaved text kept for a work item once it is deleted, so the page holds none of it (E15)', async () => {
    // The case before left an unsaved edit, which is discarded before the edit this case keeps. Run alone, the case finds none.
    await ((await head()).unsaved ? openOver("notes.txt") : open("notes.txt"));
    const [first = ""] = await lines();
    await caretAtEnd(first);
    await app.type(CONTENT, " kept at the delete");
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.getElementById("files").hidden && document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the Changes tab in front with the edit kept");
    // The page draws nothing of a deleted work item, so the case reads its memory: each map whose entry under the work item's id holds an edit of that work item, as the kept edits of `file-edit.ts` do.
    const keptFor = async (): Promise<number> => {
      const prototype = await app.cdp<{ result: { objectId: string } }>("Runtime.evaluate", { expression: "Map.prototype" });
      const found = await app.cdp<{ objects: { objectId: string } }>("Runtime.queryObjects", { prototypeObjectId: prototype.result.objectId });
      const counted = await app.cdp<{ result: { value: number } }>("Runtime.callFunctionOn", {
        objectId: found.objects.objectId,
        functionDeclaration: `function () { return this.filter((map) => map.get(${String(item.id)})?.edit?.workItem?.id === ${String(item.id)}).length; }`,
        returnByValue: true,
      });
      return counted.result.value;
    };
    expect(await keptFor()).toBe(1);
    const read = await asked({ type: "readLoss", requestId: 40, id: item.id });
    if (read.type !== "workItemLoss") throw new Error(`the loss was not read: ${JSON.stringify(read)}`);
    expect(await asked({ type: "deleteWorkItem", requestId: 41, id: item.id, stamp: read.loss.stamp, force: true, running: { panes: [pane], headless: [] } })).toMatchObject({ type: "done" });
    await app.until(`!document.querySelector('${line()}')`, "the work item's line gone from the sidebar");
    expect(await keptFor()).toBe(0);
  });
});
