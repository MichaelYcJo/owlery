// layer: app
// An unsaved edit of a file kept by the daemon across a reload of the window's
// page, in the built app, on the daemon it starts and a repository of real git
// (`frame/design.md` of #1205). It starts the app in the background, on a
// temporary repository whose base commit holds a `.gitignore` that ignores
// `.env`, `notes.txt` of three lines, `long.txt` and `gone.txt`, and the last
// two cases start it again on the same folder of user data, after the app's
// own quit and after "Quit Owlery Completely…". The pane's
// process is the receiver, so no shell of the person's and no agent runs. A
// second client of the daemon makes one work item with a Claude Code pane,
// gives it its branch, on which the case commits a change of `long.txt`, and
// writes `.env` into its worktree; it reads the lists the daemon sends and the
// edit the daemon keeps, and the cases wait on those and never on a time. The
// case tells the pane's session as working, and as at the end of its turn, by
// handing the daemon the hook's events, as the hook's own command does. Each
// case leaves the daemon keeping no edit of the work item.
import { execFileSync } from "node:child_process";
import { chmodSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Channel } from "../src/shared/ipc";
import type { ServerMessage } from "../src/shared/protocol";
import type { UnsavedEdit } from "../src/shared/protocol-unsaved-edits";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { HAND_OVER_BEFORE_END_MS } from "../src/renderer/view/unsaved-edits";
import { alive, APP_END_MS, atRestAfterFailure, BuiltApp, STOP_MS, untilGone } from "./built-app";
import { RECEIVER } from "./korean-pane";
import { recordReading } from "./recorded-times";
import { git, temporaryRepository } from "./repositories";
import { pause, STATE_MS, until } from "./waits";

/** The sentence the daemon gives while a session of the work item, or an agent it started, works. */
const WORKING = "A session of the work item, or an agent it started, is working.";
/** Keys with ⌘ held, as a person's keyboard sends them. */
const COMMAND = {
  s: { key: "s", code: "KeyS", windowsVirtualKeyCode: 83, modifiers: 4 },
  z: { key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: 4 },
};
/** The key that moves the caret to its line's end. */
const END = { key: "End", code: "End", windowsVirtualKeyCode: 35 };
/** The drawing's text, "Save", the head's notice of a file changed on disk, and the dialog that asks before another file opens over an unsaved edit. */
const CONTENT = "#files .file-text .cm-content";
const SAVE = "#files .file-head button.save";
const CHANGED = "#files .file-head .file-changed";
const DISCARD_DIALOG = "#discard-edit-dialog";
/** The tab "Files" with the unsaved mark. */
const MARKED = "#place-tabs .tab.files .unsaved-mark";
/** The text of `notes.txt` as the base commit holds it. */
const NOTES = "the first line\na second line\na third line\n";

describe("an unsaved edit kept by the daemon across a reload of the page, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let item: WorkItem;
  let pane = 0;
  let socket: WebSocket | undefined;
  // The work item as the daemon's last lists to the case's client held it, and its id once the daemon made it.
  let listed: WorkItem | undefined;
  let createdId = 0;
  let requests = 100;
  // The folder of user data the first start made, which a start after the app's quit takes again (U2).
  let firstUserData = "";
  /** The environment the app starts with. */
  const ENV = (): Record<string, string> => ({ SHELL: RECEIVER, OWLERY_WORKTREES: made.root, OWLERY_RECEIVER_FILE: join(made.base, "received"), OWLERY_RECEIVER_PATH: "/usr/bin:/bin" });

  /** The selector of the work item's line in the sidebar. */
  const line = (): string => `#repositories button[data-work-item="${String(item.id)}"]`;

  /** Hands the daemon a hook's event for the work item's pane, as the hook's own command does. */
  const feed = (hook: string): void => {
    execFileSync("/usr/bin/nc", ["-U", "-w", "2", "hooks.sock"], { cwd: join(app.userData, "run"), input: `${String(pane)}\n${JSON.stringify({ hook_event_name: hook })}` });
  };

  /** Sends a request from the case's client of the daemon, and answers the message that answers its `requestId`. */
  const asked = (message: Record<string, unknown>): Promise<ServerMessage> => {
    requests += 1;
    const requestId = requests;
    return new Promise((resolve) => {
      const answer = (event: MessageEvent): void => {
        const sent = JSON.parse(String(event.data)) as ServerMessage;
        if (!("requestId" in sent) || sent.requestId !== requestId) return;
        socket?.removeEventListener("message", answer);
        resolve(sent);
      };
      socket?.addEventListener("message", answer);
      socket?.send(JSON.stringify({ ...message, requestId }));
    });
  };

  /** The edit the daemon keeps for the work item, as the case's client reads it. */
  const keptEdit = async (): Promise<UnsavedEdit | null> => {
    const answer = await asked({ type: "readUnsavedEdit", workItemId: item.id });
    if (answer.type !== "unsavedEdit") throw new Error(`the daemon did not give the edit back: ${JSON.stringify(answer)}`);
    return answer.edit;
  };

  /** Waits until the daemon keeps `text` for the file at `path`, and its lists to the case's client name that file. */
  const kept = async (path: string, text: string): Promise<UnsavedEdit> => {
    const edit = await until(async () => {
      const now = await keptEdit();
      return now?.path === path && now.text === text ? now : undefined;
    }, `the daemon keeping the edit of ${path}`);
    await until(() => (listed?.unsavedEdit === path ? true : undefined), `the lists naming ${path}`);
    return edit;
  };

  /** Waits until the daemon keeps no edit of the work item, and its lists name none. */
  const noneKept = async (): Promise<void> => {
    await until(() => (listed?.unsavedEdit === null ? true : undefined), "the lists naming no unsaved edit");
    expect(await keptEdit()).toBeNull();
  };

  /** Opens the work item's view and puts its Files tab in front, from any screen. */
  const viewFiles = async (): Promise<void> => {
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.files")`, "the view with its Files tab");
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('#files .tree-row[data-path="notes.txt"]')`, "the worktree's top listed");
  };

  /** Opens a file of the worktree's top from the tree, and waits for its text drawn. */
  const open = async (path: string): Promise<void> => {
    await app.click(`#files .tree-row[data-path="${path}"]`);
    await drawn(path);
  };

  /** Waits for the file at `path` drawn in the Files tab. */
  const drawn = (path: string): Promise<void> => app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(path)} && document.querySelector("${CONTENT} .cm-line")`, `${path} drawn`);

  /** Types `text` at the end of the drawing's first line. */
  const typeAtFirstLine = async (text: string): Promise<void> => {
    await app.click(`${CONTENT} > .cm-line:first-child`);
    await app.key(CONTENT, END);
    await app.type(CONTENT, text);
  };

  /** Reloads the page and waits for a screen in front. */
  const reload = (): Promise<void> => app.reload(`["summary-screen", "inbox-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front after the reload");

  /** Holds each message the page sends from here on, or each of the types given, until `releaseSends`. */
  const holdSends = (types: readonly string[] | null = null): Promise<unknown> =>
    app.evaluate(
      `(() => { window.heldSends = []; window.holdingSends = ${JSON.stringify(types ?? true)}; if (window.sendOf) return; window.sendOf = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { const holding = window.holdingSends; if (holding === true || (Array.isArray(holding) && holding.includes(JSON.parse(data).type))) window.heldSends.push([this, data]); else window.sendOf.call(this, data); }; })()`,
    );
  /** Counts each message of the type given that the page takes from here on, in `window.taken`. */
  const countTaken = (type: string): Promise<unknown> =>
    app.evaluate(`(() => { window.taken = 0; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { if (!this.counted) { this.counted = true; this.addEventListener("message", (event) => { if (JSON.parse(event.data).type === ${JSON.stringify(type)}) window.taken += 1; }); } send.call(this, data); }; })()`);
  /** Sends the messages the page held, in their order, and sends each later one at once. A page loaded anew since the hold holds no list, so the call fails, and where that page loaded under the case its message says so (`built-app.ts#BuiltApp.evaluate`). */
  const releaseSends = (): Promise<unknown> => app.evaluate(`(() => { window.holdingSends = false; for (const [socket, data] of window.heldSends.splice(0)) window.sendOf.call(socket, data); })()`);

  /** Undoes in the drawing until the tab "Files" carries no unsaved mark. */
  const undoAll = (): Promise<true> =>
    until(async () => {
      if (await app.evaluate<boolean>(`document.querySelector("${MARKED}") === null`)) return true;
      await app.key(CONTENT, COMMAND.z);
      return undefined;
    }, "the edit undone");

  /** The drawing's lines, as the page shows them. */
  const lines = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("${CONTENT} .cm-line")].map((each) => each.textContent)`);

  /** What the head shows: whether the drawing takes typing, the unsaved mark on the head and on the tab "Files", whether "Save" stands and waits, whether the notice of a file changed on disk stands, and the head's sentence of why the file takes no typing. */
  const head = (): Promise<{ editable: string | null; unsaved: boolean; tab: boolean; save: boolean; waits: boolean; changed: boolean; held: string | null }> =>
    app.evaluate(`(() => {
      const shown = (selector) => { const each = document.querySelector(selector); return each !== null && !each.hidden; };
      const held = document.querySelector("#files .file-held");
      return { editable: document.querySelector("${CONTENT}")?.getAttribute("contenteditable") ?? null, unsaved: shown("#files .file-head .unsaved-mark"), tab: document.querySelector("${MARKED}") !== null, save: shown("${SAVE}"), waits: document.querySelector("${SAVE}")?.getAttribute("aria-disabled") === "true", changed: shown("${CHANGED}"), held: held === null || held.hidden ? null : held.textContent };
    })()`);

  /** Attaches the case's client to the daemon the run folder names, which from then on reads each list the daemon sends, and answers once the daemon's `ready` came: in place of the client of a daemon that ended, the lists of the daemon started in its place. */
  const attach = async (): Promise<WebSocket> => {
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${String(port)}`);
    socket = opened;
    opened.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data)) as ServerMessage;
      if ((message.type === "inbox" || message.type === "ready") && createdId !== 0) listed = message.workItems.find((each) => each.id === createdId);
    });
    await new Promise<void>((resolve) => {
      opened.addEventListener("open", () => opened.send(JSON.stringify({ type: "hello", token })));
      opened.addEventListener("message", (event) => {
        if ((JSON.parse(String(event.data)) as ServerMessage).type === "ready") resolve();
      });
    });
    return opened;
  };

  /** The screen in front once the page has loaded. */
  const SCREEN = `["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`;

  /** Waits until a daemon other than `earlier` runs for the app, as the run folder names it, which the page's load started, and the page draws the work item's line from its lists, and attaches the case's client to it. */
  const daemonInPlaceOf = async (earlier: number): Promise<void> => {
    await until(() => {
      const pid = app.daemonPid();
      return pid === earlier || pid === undefined || !alive(pid) ? undefined : pid;
    }, "the daemon.json of the daemon started in its place");
    await app.until(`${SCREEN} && document.querySelector(${JSON.stringify(line())})`, "the page drawing the lists of the daemon started in its place");
    await attach();
  };

  /** Calls the click of the application menu's entry with this id, in the main process, as a person's choice of the entry does. */
  const choose = (id: string): Promise<boolean> =>
    app.evaluateMain<boolean>(`(() => { const entry = electron.Menu.getApplicationMenu()?.getMenuItemById(${JSON.stringify(id)}); if (!entry) return false; entry.click(); return true; })()`);

  beforeAll(async () => {
    made = temporaryRepository();
    writeFileSync(join(made.repo, ".gitignore"), ".env\n");
    writeFileSync(join(made.repo, "notes.txt"), NOTES);
    writeFileSync(join(made.repo, "long.txt"), "a long file\n");
    writeFileSync(join(made.repo, "gone.txt"), "a file that goes\n");
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the ignored names and the files");
    // The main process's inspector is open, where the menu's entries and the app's own quit are.
    app = await BuiltApp.start(ENV(), { inspectMain: true });
    firstUserData = app.userData;
    await app.until(SCREEN, "a screen in front");

    // A second client of the daemon makes the work item with a Claude Code pane, gives it its branch, and reads each list the daemon sends.
    const opened = await attach();
    let paneSeen: (id: number) => void = () => {};
    const paneListed = new Promise<number>((resolve) => (paneSeen = resolve));
    opened.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data)) as ServerMessage;
      if (message.type !== "inbox" || createdId === 0) return;
      const session = message.sessions.find((each) => each.workItemId === createdId && each.kind === "claude");
      if (session !== undefined) paneSeen(session.id);
    });
    const created = await new Promise<WorkItem>((resolve) => {
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "workItemCreated") resolve(message.workItem);
      });
      opened.send(JSON.stringify({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Keep an edit", kind: "claude", cols: 80, rows: 24 }));
    });
    createdId = created.id;
    opened.send(JSON.stringify({ type: "renameWorkItem", requestId: 2, id: created.id, title: created.title, branch: true }));
    // The pane's first event ends its silent start, and the end of a turn leaves it working on nothing, so nothing holds the work item.
    pane = await paneListed;
    feed("Stop");
    item = await until(() => (listed !== undefined && listed.branch !== null && listed.handHeld === null ? listed : undefined), "the work item with its branch, free");
    // The branch changes `long.txt`, which the Changes tab then lists.
    writeFileSync(join(item.worktree, "long.txt"), "a long file, changed on the branch\n");
    git(item.worktree, "commit", "--quiet", "-am", "fix: change the long file");
    writeFileSync(join(item.worktree, ".env"), "SECRET=one\n");
  }, 180_000);

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    // A start after the app's quit leaves the folder it took again, which the first start made (U2).
    if (firstUserData !== "") rmSync(firstUserData, { recursive: true, force: true });
    made?.remove();
  }, STOP_MS);
  // The cases start from the tree of the Files tab, over a free work item whose tracked files stand as committed, and ask the daemon that runs. A failed case can leave the screen of a reload in front, a turn that holds the work item, a file changed, or the client of a daemon that ended.
  afterEach(...atRestAfterFailure(() => app, async () => {
    git(item.worktree, "checkout", "--", ".");
    await viewFiles();
    if (socket?.readyState !== WebSocket.OPEN) await attach();
    feed("Stop");
  }));

  // A case that fails while the page holds its sends, as at a read between a hold and its release, would leave them held under the cases after it, which would then fail at a wait and name themselves in its place (#1581). After a failed case the page sends what it held. A case whose app has quit leaves no page to ask. A page that holds no list, as one loaded anew or one no hold reached, fails the release, and the `catch` takes that failure, since the case has failed already.
  afterEach(async ({ task }) => {
    if (task.result?.state !== "fail" || !alive(app.pid)) return;
    await releaseSends().catch(() => undefined);
  });

  it("hands the whole text to the daemon while the person types, one hand-over at a time, which a second client reads with the file's path in its lists (U8)", async () => {
    await viewFiles();
    await open("notes.txt");
    // Each hand-over the page sends and each answer it takes are noted in order. An answer is noted at the first read of its text, which is the page's own: the page sends the edit that waited while it takes the answer, so a listener of the case, which runs after the page's, would note that send before the answer (#1752).
    await app.evaluate(`(() => { window.handOvers = []; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { try { if (JSON.parse(data).type === "keepUnsavedEdit") window.handOvers.push("sent"); } catch {} send.call(this, data); }; const text = Object.getOwnPropertyDescriptor(MessageEvent.prototype, "data"); const read = new WeakSet(); Object.defineProperty(MessageEvent.prototype, "data", { ...text, get() { const data = text.get.call(this); if (!read.has(this)) { read.add(this); try { if (JSON.parse(data).type === "unsavedEditKept") window.handOvers.push("kept"); } catch {} } return data; } }); })()`);
    await typeAtFirstLine(" typed");
    // The words are typed in one task of the page, so the later ones wait while a hand-over is on its way.
    await app.evaluate(`(() => { for (const word of [" on", " and", " on"]) document.execCommand("insertText", false, word); })()`);
    await kept("notes.txt", NOTES.replace("the first line", "the first line typed on and on"));
    expect(await head()).toMatchObject({ unsaved: true, tab: true, save: true });
    const handOvers = await app.evaluate<string[]>("window.handOvers");
    expect(handOvers[0]).toBe("sent");
    // No hand-over goes while another is on its way.
    expect(handOvers.join(" ")).not.toContain("sent sent");
  });

  it('marks the tab "Files" after a reload of the page from the daemon\'s lists, opens the file with the kept text unsaved, handing nothing over for it, and lets the edit go at an undo back to the text read, the mark leaving at once and the next reload bringing no edit back (U1, U7)', async () => {
    // The case before hands its edit on. Where it failed, the hook let that edit go, and this case makes its own.
    if ((await keptEdit()) === null) {
      await viewFiles();
      await open("notes.txt");
      await typeAtFirstLine(" typed on and on");
      await kept("notes.txt", NOTES.replace("the first line", "the first line typed on and on"));
    }
    await reload();
    await app.evaluate(`(() => { window.keeps = 0; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { if (JSON.parse(data).type === "keepUnsavedEdit") window.keeps += 1; send.call(this, data); }; })()`);
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("${MARKED}")`, "the view with the tab \"Files\" marked");
    await app.click("#place-tabs .tab.files .label");
    await drawn("notes.txt");
    expect(await lines()).toEqual(["the first line typed on and on", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ editable: "true", unsaved: true, tab: true, save: true, waits: false, changed: false });
    // The text drawn is the one the daemon keeps, so drawing it hands nothing over.
    expect(await app.evaluate("window.keeps")).toBe(0);
    // The kept text was typed over the text read as one change, which an undo takes back.
    await app.click(`${CONTENT} > .cm-line:first-child`);
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("${MARKED}")`, "the mark gone at the undo");
    expect(await lines()).toEqual(["the first line", "a second line", "a third line"]);
    await noneKept();
    await reload();
    await viewFiles();
    expect(await app.evaluate(`document.querySelector("${MARKED}") === null && document.querySelector("#files .file-head") === null`)).toBe(true);
  });

  it("lets the edit go once a save leaves nothing unsaved, so a reload brings none back (U7)", async () => {
    await open(".env");
    await typeAtFirstLine("2");
    await kept(".env", "SECRET=one2\n");
    await app.key(CONTENT, COMMAND.s);
    await app.until(`document.querySelector("#files .file-said")?.textContent?.startsWith("Saved") && !document.querySelector("${MARKED}")`, "the save answered with the mark gone");
    expect(readFileSync(join(item.worktree, ".env"), "utf8")).toBe("SECRET=one2\n");
    await noneKept();
    await reload();
    await viewFiles();
    expect(await app.evaluate(`document.querySelector("${MARKED}") === null && document.querySelector("#files .file-head") === null`)).toBe(true);
  });

  it('brings the edit back after a reload where the file changed on disk, or went, with the kept text, the notice and "Save" waiting, and lets it go at "Discard edit and read again" (U4)', async () => {
    await open("notes.txt");
    await typeAtFirstLine(" kept over a change");
    await kept("notes.txt", NOTES.replace("the first line", "the first line kept over a change"));
    writeFileSync(join(item.worktree, "notes.txt"), "a line another wrote\n");
    await reload();
    await viewFiles();
    await drawn("notes.txt");
    expect(await lines()).toEqual(["the first line kept over a change", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ unsaved: true, tab: true, save: true, waits: true, changed: true });
    // The kept text is no text the disk held, so a change undone back to it leaves it unsaved, and each text typed over it is handed over.
    await typeAtFirstLine("!");
    await kept("notes.txt", NOTES.replace("the first line", "the first line kept over a change!"));
    await app.key(CONTENT, COMMAND.z);
    await app.until(`document.querySelector("${CONTENT} .cm-line")?.textContent === "the first line kept over a change"`, "the change undone");
    expect(await head()).toMatchObject({ unsaved: true, tab: true, waits: true, changed: true });
    await kept("notes.txt", NOTES.replace("the first line", "the first line kept over a change"));
    await app.click(`${CHANGED} button`);
    await app.until(`!document.querySelector("${MARKED}") && document.querySelector("${CONTENT} .cm-line")?.textContent === "a line another wrote"`, "the disk's text drawn");
    await noneKept();

    await open("gone.txt");
    await typeAtFirstLine(" kept");
    await kept("gone.txt", "a file that goes kept\n");
    rmSync(join(item.worktree, "gone.txt"));
    await reload();
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("${MARKED}")`, "the view with the tab \"Files\" marked");
    await app.click("#place-tabs .tab.files .label");
    await drawn("gone.txt");
    expect(await lines()).toEqual(["a file that goes kept"]);
    expect(await head()).toMatchObject({ unsaved: true, save: true, waits: true, changed: true });
    // A read of the file again finds it gone still, and the notice stands.
    await countTaken("worktreeFile");
    await app.click("#files .files-bar button");
    await until(async () => ((await app.evaluate<number>("window.taken")) === 1 ? true : undefined), "the file read again");
    expect(await head()).toMatchObject({ unsaved: true, save: true, waits: true, changed: true });
    await app.click(`${CHANGED} button`);
    await app.until(`!document.querySelector("${MARKED}") && document.querySelector("#files .file-not-drawn")`, "the place saying the worktree holds no such file");
    await noneKept();
    git(item.worktree, "checkout", "--", "notes.txt", "gone.txt");
  });

  it("draws the edit read-only with the daemon's sentence where the work item is held at the reload, and takes typing once nothing holds it (U5)", async () => {
    await open("notes.txt");
    await typeAtFirstLine(" held");
    await kept("notes.txt", NOTES.replace("the first line", "the first line held"));
    feed("UserPromptSubmit");
    await until(() => (listed?.handHeld === WORKING ? true : undefined), "the work item held");
    await reload();
    await viewFiles();
    await drawn("notes.txt");
    expect(await lines()).toEqual(["the first line held", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ editable: "false", unsaved: true, tab: true, held: `${WORKING} The edit is kept here and not saved.` });
    feed("Stop");
    await app.until(`document.querySelector("${CONTENT}")?.getAttribute("contenteditable") === "true"`, "the drawing taking typing again");
    expect(await head()).toMatchObject({ unsaved: true, held: null, waits: false });
    await app.click(`${CONTENT} > .cm-line:first-child`);
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("${MARKED}")`, "the edit undone");
    await noneKept();
  });

  it('asks before another file opens over the kept edit, before the Files tab took it back and after, and lets it go at the daemon at "Discard", the tab "Files" losing its mark at that press (U6, U7)', async () => {
    await open("notes.txt");
    await typeAtFirstLine(" before");
    await kept("notes.txt", NOTES.replace("the first line", "the first line before"));
    await reload();
    // Before: the Changes tab opens the branch's change of `long.txt` in the Files tab, which has not begun.
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("${MARKED}")`, "the view with the tab \"Files\" marked");
    await app.click("#place-tabs .tab.changes .label");
    const openLong = `#changes [data-path="long.txt"] .file-head button[title="Open long.txt in the Files tab"]`;
    await app.click(openLong);
    await app.until(`document.querySelector("${DISCARD_DIALOG}").open`, "the dialog that asks before long.txt opens");
    expect(await app.evaluate(`document.getElementById("discard-edit-sentence").textContent`)).toBe("notes.txt holds an edit that is not saved. Discard the edit and open long.txt?");
    await app.click("#discard-edit-cancel");
    await app.until(`!document.querySelector("${DISCARD_DIALOG}").open`, "the dialog closed");
    expect(await keptEdit()).toMatchObject({ path: "notes.txt" });
    await app.click(openLong);
    await app.until(`document.querySelector("${DISCARD_DIALOG}").open`, "the dialog asking again");
    await app.click("#discard-edit-confirm");
    await drawn("long.txt");
    expect(await head()).toMatchObject({ unsaved: false, tab: false });
    await noneKept();

    // After: the Files tab took the edit back, and a press of another file in the tree asks.
    await open("notes.txt");
    await typeAtFirstLine(" after");
    await kept("notes.txt", NOTES.replace("the first line", "the first line after"));
    await reload();
    await viewFiles();
    await drawn("notes.txt");
    await app.click(`#files .tree-row[data-path="long.txt"]`);
    await app.until(`document.querySelector("${DISCARD_DIALOG}").open`, "the dialog that asks before long.txt opens over the edit taken back");
    // The page's sends are held, the read of long.txt and the letting go among them, so no answer draws the view again before the mark is read.
    await holdSends();
    await app.click("#discard-edit-confirm");
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === "long.txt"`, "long.txt asked");
    expect(await app.evaluate(`document.querySelector("#files .file-reading") !== null`)).toBe(true);
    expect(await head()).toMatchObject({ unsaved: false, tab: false });
    await releaseSends();
    await drawn("long.txt");
    await noneKept();
    expect(readFileSync(join(item.worktree, "notes.txt"), "utf8")).toBe(NOTES);
  });

  it("hands the same text over again where it is typed after an undo whose letting go followed the earlier hand-over of that text to the daemon (U7, U8)", async () => {
    await open("notes.txt");
    // The page's sends are held, so the hand-over, the letting go and the hand-over after them reach the daemon in that order once the case lets them go.
    await holdSends();
    await typeAtFirstLine(" again");
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("${MARKED}")`, "the edit undone");
    await app.type(CONTENT, " again");
    await app.until(`document.querySelector("${MARKED}")`, "the same text typed again");
    await releaseSends();
    await kept("notes.txt", NOTES.replace("the first line", "the first line again"));
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("${MARKED}")`, "the edit undone again");
    await noneKept();
  });

  it("hands over the read taken after a save with the text typed while the save was on its way, so a reload brings the edit back with no notice of a change on disk (U1, U8)", async () => {
    // The case of the save above leaves "one2" in the file, or "one" where it failed.
    const secret = readFileSync(join(item.worktree, ".env"), "utf8").trim();
    await open(".env");
    await typeAtFirstLine("3");
    await kept(".env", `${secret}3\n`);
    // The save and the typing after it reach the daemon together, so the hand-over of that typing names the read the save started from.
    await holdSends();
    await app.key(CONTENT, COMMAND.s);
    await app.type(CONTENT, "4");
    await releaseSends();
    await app.until(`document.querySelector("#files .file-said")?.textContent?.startsWith("Saved")`, "the save answered");
    const read = await asked({ type: "readWorktreeFile", workItemId: item.id, path: ".env", since: null });
    if (read.type !== "worktreeFile" || read.edit == null) throw new Error(`the file was not read: ${JSON.stringify(read)}`);
    const saved = read.edit.read;
    expect(read.text).toBe(`${secret}3\n`);
    await until(async () => ((await keptEdit())?.read === saved ? true : undefined), "the daemon keeping the edit with the read after the save");
    expect(await keptEdit()).toEqual({ path: ".env", text: `${secret}34\n`, read: saved });
    await reload();
    await viewFiles();
    await drawn(".env");
    expect(await head()).toMatchObject({ unsaved: true, changed: false, waits: false });
    await app.click(`${CONTENT} > .cm-line:first-child`);
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("${MARKED}")`, "the edit undone");
    await noneKept();
  });

  it('marks the tab "Files" where another client hands over an edit after this window let its own go, and lets go a kept text that is the text the disk holds once the tab takes it back, the mark leaving at the drawing that takes it back (U7, U13)', async () => {
    await open("notes.txt");
    await typeAtFirstLine(" mine");
    await kept("notes.txt", NOTES.replace("the first line", "the first line mine"));
    await undoAll();
    await noneKept();
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.getElementById("files").hidden`, "the Changes tab in front");
    const read = await asked({ type: "readWorktreeFile", workItemId: item.id, path: "notes.txt", since: null });
    if (read.type !== "worktreeFile" || read.edit == null) throw new Error(`the file was not read: ${JSON.stringify(read)}`);
    expect(await asked({ type: "keepUnsavedEdit", workItemId: item.id, path: "notes.txt", text: NOTES, read: read.edit.read })).toMatchObject({ type: "unsavedEditKept" });
    await app.until(`document.querySelector("${MARKED}")`, 'the tab "Files" marked from the lists');
    // The tree's read and the letting go are held, so neither answer, nor the lists after the letting go, draws the view again before the mark is read.
    await holdSends(["readFolder", "dropUnsavedEdit"]);
    await app.click("#place-tabs .tab.files .label");
    await drawn("notes.txt");
    expect(await lines()).toEqual(["the first line", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ unsaved: false, tab: false });
    await releaseSends();
    await noneKept();
  });

  it("keeps the file's place reading until the kept edit's answer comes where the file the lists name is opened first, and takes nothing back where the edit was discarded before that answer (U1, U6)", async () => {
    await open("notes.txt");
    await typeAtFirstLine(" asked");
    await kept("notes.txt", NOTES.replace("the first line", "the first line asked"));
    await reload();
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("${MARKED}")`, 'the view with the tab "Files" marked');
    // The read of the kept edit waits in the page, while the reads of the tree and of the file go.
    await holdSends(["readUnsavedEdit"]);
    await countTaken("worktreeFile");
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('#files .tree-row[data-path="notes.txt"]')`, "the worktree's top listed");
    await app.click(`#files .tree-row[data-path="notes.txt"]`);
    await until(async () => ((await app.evaluate<number>("window.taken")) === 1 ? true : undefined), "the file's read answered");
    expect(await app.evaluate(`document.querySelector("#files .file-reading") !== null && document.querySelector("${CONTENT}") === null`)).toBe(true);
    await releaseSends();
    await drawn("notes.txt");
    expect(await lines()).toEqual(["the first line asked", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ unsaved: true, tab: true });

    // Again, with the read of the kept edit and the letting go at "Discard" waiting until another file is drawn.
    await reload();
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("${MARKED}")`, 'the view with the tab "Files" marked again');
    await holdSends(["readUnsavedEdit", "dropUnsavedEdit"]);
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('#files .tree-row[data-path="long.txt"]')`, "the worktree's top listed again");
    await app.click(`#files .tree-row[data-path="long.txt"]`);
    await app.until(`document.querySelector("${DISCARD_DIALOG}").open`, "the dialog that asks before long.txt opens");
    await app.click("#discard-edit-confirm");
    await drawn("long.txt");
    await releaseSends();
    await noneKept();
    expect(await app.evaluate(`document.querySelector("#files .file-head .path").textContent`)).toBe("long.txt");
    expect(await head()).toMatchObject({ unsaved: false, tab: false });
  });

  it("says the daemon's refusal of a hand-over in the file's head, keeps the edit in the page, hands over the text that waited for that answer, and takes the sentence away once a later hand-over is kept (U12)", async () => {
    const store = join(app.userData, "run", "unsaved-edits");
    mkdirSync(store, { recursive: true, mode: 0o700 });
    chmodSync(store, 0o500);
    try {
      await open("notes.txt");
      await app.evaluate(`(() => { window.keeps = 0; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { if (JSON.parse(data).type === "keepUnsavedEdit") window.keeps += 1; send.call(this, data); }; })()`);
      // The first hand-over waits in the page while more is typed, so the text typed after it waits for its answer.
      await holdSends(["keepUnsavedEdit"]);
      await typeAtFirstLine(" refused");
      await app.type(CONTENT, " twice");
      await releaseSends();
      await app.until(`document.querySelector("#files .file-said.refused")?.textContent?.startsWith("Owlery kept no copy of the unsaved edit: Owlery could not write it:")`, "the refusal in the head");
      await until(async () => ((await app.evaluate<number>("window.keeps")) === 2 ? true : undefined), "the text that waited handed over after the refusal");
      expect(await head()).toMatchObject({ unsaved: true, tab: true, save: true });
      expect(await keptEdit()).toBeNull();
    } finally {
      chmodSync(store, 0o700);
    }
    await app.type(CONTENT, " then kept");
    await kept("notes.txt", NOTES.replace("the first line", "the first line refused twice then kept"));
    await app.until(`!document.querySelector("#files .file-said.refused") && document.querySelector("#files .file-said")?.textContent === ""`, "the refusal taken away");
    await undoAll();
    await noneKept();
  });

  it("keeps the edit in the page alone, says nothing of it and hands nothing over again, where the daemon answers a hand-over as a request it does not know (U11)", async () => {
    await open("notes.txt");
    // The page names its hand-overs with a type no build knows, so the daemon answers each as a daemon of an earlier build answers a hand-over.
    await app.evaluate(`(() => { window.unknownSent = 0; window.unknownAnswered = 0; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { if (!this.notedUnknown) { this.notedUnknown = true; this.addEventListener("message", (event) => { const message = JSON.parse(event.data); if (message.type === "error" && message.unknown === true) window.unknownAnswered += 1; }); } const message = JSON.parse(data); if (message.type === "keepUnsavedEdit") { window.unknownSent += 1; data = JSON.stringify({ ...message, type: "keepUnsavedEditOfALaterBuild" }); } if (message.type === "dropUnsavedEdit") window.dropsSent = (window.dropsSent ?? 0) + 1; send.call(this, data); }; })()`);
    await typeAtFirstLine(" unknown");
    await until(async () => ((await app.evaluate<number>("window.unknownAnswered")) === 1 ? true : undefined), "the hand-over answered as a request the daemon does not know");
    // A change of the text hands it over within the page's handler of the typing, so a hand-over the page would send stands counted once the typing returns.
    await app.type(CONTENT, " still");
    expect(await keptEdit()).toBeNull();
    expect(await app.evaluate("window.unknownSent")).toBe(1);
    expect(await head()).toMatchObject({ unsaved: true, tab: true, save: true });
    expect(await app.evaluate(`document.querySelector("#files .file-said")?.textContent ?? ""`)).toBe("");
    expect(await app.evaluate(`document.getElementById("status").textContent`)).not.toContain("does not know this request");
    // The daemon knows no hand-over, so the undo back to the text read sends no letting go.
    await undoAll();
    expect(await app.evaluate("window.dropsSent ?? 0")).toBe(0);
    // A load of the page knows the daemon anew.
    await reload();
  });

  it("says the daemon's refusal of the read of a kept edit in the file's place, as the tab starts after a reload, and says a refused letting go nowhere (U1, U7)", async () => {
    await viewFiles();
    await open("notes.txt");
    await typeAtFirstLine(" unread");
    await kept("notes.txt", NOTES.replace("the first line", "the first line unread"));
    await reload();
    // The page names its read of a kept edit with a type no build knows, so the daemon refuses it.
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { const message = JSON.parse(data); if (message.type === "readUnsavedEdit") data = JSON.stringify({ ...message, type: "readUnsavedEditOfALaterBuild" }); send.call(this, data); }; })()`);
    await viewFiles();
    await app.until(`document.querySelector("#files .file-refused")`, "the refusal in the file's place");
    expect(await app.evaluate(`document.querySelector("#files .file-head .path").textContent`)).toBe("notes.txt");
    expect(await app.evaluate(`document.querySelector("${CONTENT}") === null`)).toBe(true);
    // The edit stays at the daemon, and a load that reads it takes it back.
    expect(await keptEdit()).toMatchObject({ path: "notes.txt" });
    await reload();
    await viewFiles();
    await drawn("notes.txt");
    // The page names its letting go with a type no build knows, so the daemon refuses it, and notes each refusal it takes.
    await app.evaluate(`(() => { window.refusals = 0; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { if (!this.notedRefusals) { this.notedRefusals = true; this.addEventListener("message", (event) => { if (JSON.parse(event.data).type === "error") window.refusals += 1; }); } const message = JSON.parse(data); if (message.type === "dropUnsavedEdit") data = JSON.stringify({ ...message, type: "dropUnsavedEditOfALaterBuild" }); send.call(this, data); }; })()`);
    await app.click(`${CONTENT} > .cm-line:first-child`);
    await app.key(CONTENT, COMMAND.z);
    await app.until(`!document.querySelector("${MARKED}")`, "the edit undone");
    await until(async () => ((await app.evaluate<number>("window.refusals")) === 1 ? true : undefined), "the letting go refused");
    expect(await app.evaluate(`document.getElementById("status").textContent`)).not.toContain("does not know this request");
    // The case's client lets the edit go in the page's place.
    expect(await asked({ type: "dropUnsavedEdit", workItemId: item.id })).toMatchObject({ type: "unsavedEditDropped" });
    await noneKept();
  });

  /** The words of an update the main process took, which the handler `updateWords` puts in its place notes. */
  const wordsTaken = (): Promise<number> => app.evaluateMain<number>("globalThis.updateRestarts ?? 0");

  /** Waits until the main process took `words` words of an update in all, and answers how many milliseconds after `pressed` the wait read it. */
  const wordTaken = async (words: number, pressed: number): Promise<number> => {
    await until(async () => ((await wordsTaken()) === words ? true : undefined), "the word reaching the main process");
    return Date.now() - pressed;
  };

  /** Puts in place of the main process's handler of the update's restart one that notes each word it takes and answers that nothing was offered, so the app keeps running, tells the window that a release is downloaded, and opens the update's dialog from the status line's notice. */
  const updateWords = async (): Promise<void> => {
    await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.restartUpdate)}), electron.ipcMain.handle(${JSON.stringify(Channel.restartUpdate)}, () => { globalThis.updateRestarts = (globalThis.updateRestarts ?? 0) + 1; return null; }), true)`);
    await tellUpdate({ kind: "downloaded", version: "9.9.5" });
    await app.click("#update-notice");
    await app.until(`document.getElementById("update-dialog").open && !document.getElementById("update-restart").hidden`, "the update's dialog offering the restart");
  };

  /** Tells the window a state of the update on the main process's channel, as the main process tells it. */
  const tellUpdate = (state: object): Promise<unknown> => app.evaluateMain(`(electron.BrowserWindow.getAllWindows()[0].webContents.send(${JSON.stringify(Channel.updateChanged)}, ${JSON.stringify(state)}), true)`);

  /** Closes the update's dialog, takes the notice back, and gives the keyboard back to the drawing, which the dialog's close leaves on the page. */
  const updateDone = async (): Promise<void> => {
    await app.click("#update-close");
    await tellUpdate({ kind: "none" });
    await app.click(`${CONTENT} > .cm-line:first-child`);
  };

  it("hands the text typed last over at the person's second word of an update, before the main process is asked for the restart into it, and asks it at once where no edit is unsaved (U10)", async () => {
    // A new page sends its messages as the app does, whatever a case before this one changed of the page's sends.
    await reload();
    await viewFiles();
    await open("notes.txt");
    // Each word goes at the daemon's answer, or at once where no hand-over is on its way, and not at the end of the wait for the answers, which an end that missed them would wait out from the press.
    const before = await wordsTaken();
    await updateWords();
    let pressed = Date.now();
    await app.click("#update-restart");
    let took = await wordTaken(before + 1, pressed);
    recordReading("the milliseconds from the press of the update's restart to the word reaching the main process, with no edit unsaved", took);
    expect(took).toBeLessThan(HAND_OVER_BEFORE_END_MS);
    await updateDone();
    await typeAtFirstLine(" updated");
    await kept("notes.txt", NOTES.replace("the first line", "the first line updated"));
    // What is typed next waits in the page, so the daemon takes it only where the word waits for the hand-over.
    await holdSends(["keepUnsavedEdit"]);
    await app.type(CONTENT, " last");
    await updateWords();
    pressed = Date.now();
    await app.click("#update-restart");
    // A wait that measures time on purpose: a word that did not wait for the hand-over reached the main process within one call of the page's bridge.
    await pause(500, "a word that did not wait for the hand-over");
    expect(await wordsTaken()).toBe(before + 1);
    await releaseSends();
    took = await wordTaken(before + 2, pressed);
    recordReading("the milliseconds from the press of the update's restart to the word reaching the main process, the hand-over answered after 500 ms", took);
    expect(took).toBeLessThan(HAND_OVER_BEFORE_END_MS);
    await kept("notes.txt", NOTES.replace("the first line", "the first line updated last"));
    await updateDone();
    await undoAll();
    await noneKept();
  });

  it("hands over again at the person's second word of an update an edit whose last hand-over the daemon refused, so the daemon keeps it where it now can (U10, U12)", async () => {
    const store = join(app.userData, "run", "unsaved-edits");
    mkdirSync(store, { recursive: true, mode: 0o700 });
    // A new page counts each refusal once, whatever a case before this one changed of the page's sends.
    await reload();
    await viewFiles();
    await open("notes.txt");
    // Each hand-over the page sends and each refusal it takes are counted, so the store is made writable again only once the daemon refused every hand-over of the typing.
    await app.evaluate(`(() => { window.keeps = 0; window.refusals = 0; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { if (!this.countedRefusals) { this.countedRefusals = true; this.addEventListener("message", (event) => { if (JSON.parse(event.data).type === "error") window.refusals += 1; }); } if (JSON.parse(data).type === "keepUnsavedEdit") window.keeps += 1; send.call(this, data); }; })()`);
    chmodSync(store, 0o500);
    try {
      await typeAtFirstLine(" refused once");
      await app.until(`document.querySelector("#files .file-said.refused") && window.keeps > 0 && window.refusals === window.keeps`, "the refusal of every hand-over in the head");
    } finally {
      chmodSync(store, 0o700);
    }
    expect(await keptEdit()).toBeNull();
    // The page's reads of the file wait, since a read of a file whose text is unsaved hands the text over too (`src/renderer/file-edit.ts#editTakes`), so only the word hands it over.
    await holdSends(["readWorktreeFile"]);
    const before = await wordsTaken();
    await updateWords();
    await app.click("#update-restart");
    await kept("notes.txt", NOTES.replace("the first line", "the first line refused once"));
    await wordTaken(before + 1, Date.now());
    await releaseSends();
    await updateDone();
    await undoAll();
    await noneKept();
  });

  it('hands the text typed last over at the press of "Restart Daemon…" before the daemon ends, and brings the edit back once the page attached to the daemon started in its place (U3, U10)', async () => {
    await viewFiles();
    await open("notes.txt");
    await typeAtFirstLine(" restarted");
    await kept("notes.txt", NOTES.replace("the first line", "the first line restarted"));
    // What is typed next waits in the page, and the dialog's button is pressed with no wait after it.
    await holdSends(["keepUnsavedEdit"]);
    await app.type(CONTENT, " at once");
    const first = app.daemonPid() as number;
    expect(await choose("restart-daemon"), "the menu holds the entry restart-daemon").toBe(true);
    await app.until(`document.getElementById("daemon-dialog")?.open === true`, "the dialog before a restart");
    await app.click("#daemon-submit");
    // A wait that measures time on purpose: an end that did not wait for the hand-over has ended the daemon by now, as a stop took 7 ms where `daemon-restart.test.ts` measured it.
    await pause(500, "an end that did not wait for the hand-over");
    expect(alive(first)).toBe(true);
    await releaseSends();
    expect(await untilGone([first], STATE_MS), "the daemon the restart ends, still there").toEqual([]);
    await daemonInPlaceOf(first);
    await kept("notes.txt", NOTES.replace("the first line", "the first line restarted at once"));
    await viewFiles();
    await drawn("notes.txt");
    expect(await lines()).toEqual(["the first line restarted at once", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ unsaved: true, tab: true, save: true, changed: false });
    await app.click(`${CONTENT} > .cm-line:first-child`);
    await undoAll();
    await noneKept();
  });

  it("brings the edit back with the text of the last hand-over the daemon answered, where the daemon is killed under the page and the page's load starts another (U3, U9)", async () => {
    await viewFiles();
    await open("notes.txt");
    await typeAtFirstLine(" answered");
    await kept("notes.txt", NOTES.replace("the first line", "the first line answered"));
    // What is typed next waits in the page, so the daemon has not answered it when it ends.
    await holdSends(["keepUnsavedEdit"]);
    await app.type(CONTENT, " unanswered");
    const first = app.daemonPid() as number;
    process.kill(first, "SIGKILL");
    await daemonInPlaceOf(first);
    await viewFiles();
    await drawn("notes.txt");
    expect(await lines()).toEqual(["the first line answered", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ unsaved: true, tab: true, save: true, changed: false });
    await app.click(`${CONTENT} > .cm-line:first-child`);
    await undoAll();
    await noneKept();
  });

  // The app's own quit and a second start: the limit is the sum of the bounds of the steps that can each pass near their bound, the quit's `APP_END_MS`, the start's and the waits' `STATE_MS` each, and a margin.
  it("brings the edit back after the app quits, leaving its daemon running, and starts again on the same folder of user data (U2)", { timeout: APP_END_MS + 6 * STATE_MS }, async () => {
    await viewFiles();
    await open("notes.txt");
    await typeAtFirstLine(" quit");
    await kept("notes.txt", NOTES.replace("the first line", "the first line quit"));
    const daemon = app.daemonPid() as number;
    const quitting = app;
    // What the quit entry's role runs, called once the inspector's session is closed: a main process whose inspector holds a session waits for it at its end.
    await quitting.evaluateMain("(setTimeout(() => electron.app.quit(), 200), true)");
    quitting.leaveMain();
    expect(await untilGone([quitting.pid], APP_END_MS), "the app's process, still there").toEqual([]);
    expect(alive(daemon)).toBe(true);
    // The main process's inspector is open again, for the complete quit of the case after this one.
    app = await BuiltApp.start(ENV(), { inspectMain: true, userDataAt: firstUserData });
    await app.until(SCREEN, "a screen in front after the second start");
    expect(app.daemonPid()).toBe(daemon);
    await viewFiles();
    await drawn("notes.txt");
    expect(await lines()).toEqual(["the first line quit", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ unsaved: true, tab: true, save: true, changed: false });
    await app.click(`${CONTENT} > .cm-line:first-child`);
    await undoAll();
    await noneKept();
  });

  // The complete quit and a third start: the limit is U2's, whose steps this case takes, with the daemon's stop inside the quit.
  it('hands the text typed last over at the press of "Quit Owlery Completely…" before the daemon ends, and brings the edit back once a new start of the app on the same folder of user data started another daemon (U2, U10)', { timeout: APP_END_MS + 6 * STATE_MS }, async () => {
    await viewFiles();
    await open("notes.txt");
    await typeAtFirstLine(" quit");
    await kept("notes.txt", NOTES.replace("the first line", "the first line quit"));
    // What is typed next waits in the page, and the dialog's button is pressed with no wait after it.
    await holdSends(["keepUnsavedEdit"]);
    await app.type(CONTENT, " completely");
    const first = app.daemonPid() as number;
    const quitting = app;
    expect(await choose("quit-completely"), "the menu holds the entry quit-completely").toBe(true);
    await app.until(`document.getElementById("daemon-dialog")?.open === true`, "the dialog before a complete quit");
    // A main process whose inspector holds a session waits for it at its end.
    quitting.leaveMain();
    await app.click("#daemon-submit");
    // A wait that measures time on purpose: an end that did not wait for the hand-over has ended the daemon by now, as a stop took 7 ms where `daemon-restart.test.ts` measured it.
    await pause(500, "an end that did not wait for the hand-over");
    expect(alive(first)).toBe(true);
    await releaseSends();
    expect(await untilGone([quitting.pid, first], APP_END_MS), "the app and its daemon, still there").toEqual([]);
    app = await BuiltApp.start(ENV(), { userDataAt: firstUserData });
    await app.until(SCREEN, "a screen in front after the third start");
    await attach();
    await kept("notes.txt", NOTES.replace("the first line", "the first line quit completely"));
    await viewFiles();
    await drawn("notes.txt");
    expect(await lines()).toEqual(["the first line quit completely", "a second line", "a third line"]);
    expect(await head()).toMatchObject({ unsaved: true, tab: true, save: true, changed: false });
    await app.click(`${CONTENT} > .cm-line:first-child`);
    await undoAll();
    await noneKept();
  });
});
