// layer: app
// The edit of a file in the Files tab in the built app, on the daemon it
// starts and a repository of real git (#1083). It starts the app once, in the
// background, on a temporary repository whose base commit holds the place for
// work records, a `.gitignore` that ignores `.env`, `notes.txt` of three
// lines, `crlf.txt`, whose lines end with `\r\n`, and `latin.txt`, whose
// bytes are not UTF-8. The pane's process is the receiver, so no shell of the
// person's and no agent runs. A second client of the daemon makes one work
// item with a Claude Code pane and gives it its branch, on which the case
// commits the records of a cleared inspection, and writes `.env` into its
// worktree. The case tells the pane's session as working, and as at the end
// of its turn, by handing the daemon the hook's events, as the hook's own
// command does.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { commitInspection } from "./chain-roles";
import { RECEIVER } from "./korean-pane";
import { git, temporaryRepository } from "./repositories";

/** The records' directory of the work item, whose routing names its branch. */
const RECORDS = "edit-a-file";
/** The sentence the daemon gives while a session of the work item works. */
const WORKING = "A session of the work item is working.";
/** Keys with ⌘ held, as a person's keyboard sends them. */
const COMMAND = {
  s: { key: "s", code: "KeyS", windowsVirtualKeyCode: 83, modifiers: 4 },
  z: { key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: 4 },
  shiftZ: { key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: 12 },
  enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 4, down: "keyDown" as const },
};
/** The key that moves the caret to its line's end. */
const END = { key: "End", code: "End", windowsVirtualKeyCode: 35 };
/** The drawing's text, the field and "Save". */
const CONTENT = "#files .file-text .cm-content";
const FIELD = "#files .file-head .save-message";
const SAVE = "#files .file-head button.save";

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

  /** Opens a file of the worktree from the Files tab's tree, at its top folder, and waits for its text drawn. */
  const open = async (path: string): Promise<void> => {
    await app.click(`#files .tree-row[data-path="${path}"]`);
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(path)} && document.querySelector("${CONTENT} .cm-line")`, `${path} drawn`);
  };

  /** The drawing's lines, as the page shows them. */
  const lines = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("${CONTENT} .cm-line")].map((each) => each.textContent)`);

  /** Puts the caret at the end of the drawn line holding `text`, as a person clicks the line and presses End. */
  const caretAtEnd = async (text: string): Promise<void> => {
    await app.evaluate(`[...document.querySelectorAll("${CONTENT} .cm-line")].find((each) => each.textContent === ${JSON.stringify(text)}).dataset.caret = ""`);
    await app.click(`${CONTENT} .cm-line[data-caret]`);
    await app.key(CONTENT, END);
  };

  /** What the head shows: whether the drawing takes typing, the unsaved mark on the head and on the tab "Files", whether the field and "Save" stand, and the head's sentence of why the file takes no typing. */
  const head = (): Promise<{ editable: string | null; unsaved: boolean; tab: boolean; field: boolean; save: boolean; held: string | null }> =>
    app.evaluate(`(() => {
      const shown = (selector) => { const each = document.querySelector(selector); return each !== null && !each.hidden; };
      const held = document.querySelector("#files .file-held");
      return { editable: document.querySelector("${CONTENT}")?.getAttribute("contenteditable") ?? null, unsaved: shown("#files .file-head .unsaved-mark"), tab: document.querySelector("#place-tabs .tab.files .unsaved-mark") !== null, field: shown("${FIELD}"), save: shown("${SAVE}"), held: held === null || held.hidden ? null : held.textContent };
    })()`);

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
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records, the ignored names and the files");
    app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: made.root, OWLERY_RECEIVER_FILE: join(made.base, "received"), OWLERY_RECEIVER_PATH: "/usr/bin:/bin" });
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
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.files")`, "the view with its Files tab");
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('#files .tree-row[data-path="notes.txt"]')`, "the worktree's top listed");
  }, 180_000);

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("takes typing, undo and redo in a file of a free work item, marks the head and the tab unsaved until the text is the text read again, and lets Tab leave the drawing (E1)", async () => {
    await open("notes.txt");
    expect(await head()).toEqual({ editable: "true", unsaved: false, tab: false, field: false, save: false, held: null });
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
  });

  it("saves a file git ignores at ⌘S with no message, writing the disk and committing nothing, and leaves the cleared inspection as it was (E5, Done when 2)", async () => {
    const before = git(item.worktree, "rev-parse", "HEAD").trim();
    await open(".env");
    expect(await head()).toMatchObject({ editable: "true", held: null });
    await caretAtEnd("SECRET=one");
    await app.type(CONTENT, "1");
    await app.until(`document.querySelector("#files .file-head .unsaved-mark:not([hidden])")`, "the file unsaved");
    // A save that commits nothing asks no message.
    expect(await head()).toMatchObject({ field: false, save: true });
    await app.key(CONTENT, COMMAND.s);
    await app.until(`document.querySelector("#files .file-said")?.textContent === "Saved. Git ignores .env, so nothing was committed."`, "the save said");
    expect(readFileSync(join(item.worktree, ".env"), "utf8")).toBe("SECRET=one1\n");
    expect(git(item.worktree, "rev-parse", "HEAD").trim()).toBe(before);
    await app.until(`!document.querySelector("#files .file-head .unsaved-mark:not([hidden])")`, "the file saved");
    expect(await app.evaluate(`document.querySelector('${line()} .mark').dataset.inspection`)).toBe("cleared");
  });

  it("is read-only with the daemon's reason where the file's bytes are not UTF-8 and where it is a closing record of the work item (E3)", async () => {
    await open("latin.txt");
    expect(await head()).toMatchObject({ editable: "false", held: "latin.txt holds bytes that are not UTF-8, which a save from the window would rewrite." });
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
    // The edit the case before left stands unsaved; ⌘S with no message moves the keyboard to the field.
    await app.click(`${CONTENT} .cm-line`);
    await app.key(CONTENT, COMMAND.s);
    await app.until(`document.activeElement === document.querySelector("${FIELD}")`, "the keyboard in the message field");
    await app.type(FIELD, "fix: the first line");
    const before = git(item.worktree, "rev-parse", "HEAD").trim();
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

  it("turns read-only in place with the daemon's sentence while a session of the work item works, keeps an unsaved text there, and takes typing again once it ends its turn; a file opened meanwhile is read-only (E2, E9, E10, Done when 1)", async () => {
    await open("notes.txt");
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
    expect(await lines()).toEqual(["the first line once", "a second line", "a third line kept"]);
    feed("Stop");
    await app.until(`document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "true"`, "the drawing taking typing again with the edit");
    expect(await lines()).toEqual(["the first line once", "a second line", "a third line kept"]);
    expect(await head()).toMatchObject({ held: null, unsaved: true });
    expect(await app.evaluate(`document.querySelector("${SAVE}").getAttribute("aria-disabled")`)).toBeNull();

    // A file opened while the session works is drawn read-only, with the sentence.
    feed("UserPromptSubmit");
    await app.until(`document.querySelector("#files .file-held:not([hidden])")`, "the work item held");
    await open("crlf.txt");
    expect(await head()).toMatchObject({ editable: "false", held: WORKING });
    feed("Stop");
    await app.until(`document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "true"`, "crlf.txt taking typing once the turn ended");
  });
});
