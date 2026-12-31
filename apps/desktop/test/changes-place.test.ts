// layer: app
// What the Changes tab keeps while it reads its source again, in the built
// app, on the daemon it starts and a world of real git. It starts the app
// once, in the background, on a temporary repository whose login shell names
// a script CLI, so no real `claude` runs and no chain starts. A second client
// of the daemon makes one work item and gives it its branch, on which the
// case commits files of numbered lines, and at each case another commit, as a
// pane's agent does while the person reads, and has the daemon read it at once
// through that client. The page's socket is wrapped: it
// notes each read of the tab that waits for its answer and what the daemon
// last said holds the work item, and it can hold the reads of the list, those
// of a file's lines or the acts of the staging controls back and let them go one by one, give the page the daemon's last lists once more, and send
// one request under a type the daemon does not know, which the daemon refuses.
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { atRestAfterFailure, BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** `count` numbered lines of a file named `name`, with `first` in place of the first. */
const lines = (name: string, count: number, first = `${name} 1`): string => `${[first, ...Array.from({ length: count - 1 }, (_, at) => `${name} ${String(at + 2)}`)].join("\n")}\n`;

/** The page's script that wraps its socket's `send`, as the head comment says. */
const TAP = `(() => {
  const tap = (window.__tap = { hold: null, held: [], waiting: new Set(), lists: 0, lines: 0, unknown: null, handHeld: null, listsAgain: null });
  // The editor watches its size from its start until it is let go, so an editor taken out of the page and not let go is counted here.
  tap.sized = new Set();
  window.ResizeObserver = class extends ResizeObserver {
    observe(...of) { tap.sized.add(this); super.observe(...of); }
    disconnect() { tap.sized.delete(this); super.disconnect(); }
  };
  const heard = new WeakSet();
  const send = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    const socket = this;
    if (!heard.has(socket)) {
      heard.add(socket);
      socket.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data));
        if (message.requestId !== undefined) tap.waiting.delete(message.requestId);
        if (message.workItems?.[0] !== undefined) tap.handHeld = message.workItems[0].handHeld;
        // Gives the page the last lists once more, which have it draw again.
        if (message.type === "inbox") tap.listsAgain = () => socket.dispatchEvent(new MessageEvent("message", { data: event.data }));
      });
    }
    const message = JSON.parse(data);
    if (message.type === "readDiffFiles" || message.type === "readDiffFile") tap.waiting.add(message.requestId);
    if (message.type === "readDiffFiles") tap.lists += 1;
    if (message.type === "readDiffFile") tap.lines += 1;
    if (tap.unknown !== null && message.type === tap.unknown.type && message.path === tap.unknown.path) {
      tap.unknown = null;
      return send.call(socket, JSON.stringify({ ...message, type: message.type + "OfALaterBuild" }));
    }
    if (message.type === tap.hold) return void tap.held.push(() => send.call(socket, data));
    return send.call(socket, data);
  };
})()`;

describe("what the Changes tab keeps while it reads its changes again, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let item: WorkItem;
  let socket: WebSocket | undefined;

  const file = (path: string): string => `#changes [data-path="${path}"]`;
  const find = (selector: string): string => `document.querySelector(${JSON.stringify(selector)})`;
  const control = (path: string, line: number): string => `${file(path)} .line-comment-add[data-new="${String(line)}"]`;
  const staging = (path: string): string => `${file(path)} .file-head button[data-index-act]`;
  const MESSAGE = "#changes .commit-bar textarea";
  const COMPOSER = "#changes .line-comment-composer textarea";

  /** Has the daemon read git and the work item's folder now, as a press of the sidebar's refresh button does, where its timer would read them some seconds later. */
  const readNow = (): void => socket?.send(JSON.stringify({ type: "readLists", requestId: 3 }));

  /** Writes and removes files in the worktree, or in `where` it was moved to, commits them, and has the daemon read the branch. */
  const commit = (files: Record<string, string | null>, where = item.worktree): void => {
    for (const [path, text] of Object.entries(files)) {
      if (text === null) rmSync(join(where, path));
      else writeFileSync(join(where, path), text);
    }
    git(where, "add", "--all");
    git(where, "commit", "--quiet", "-m", "docs: change the files the person reads");
    readNow();
  };

  /** The page's expression of whether the view's facts name the branch's head as git reads it now, which the page draws in one drawing with the tab. */
  const atHead = (): string => {
    const head = git(made.repo, "rev-parse", item.branch ?? "").trim();
    return `(() => { const hash = document.querySelector("#view-detail section.commits .hash")?.textContent ?? ""; return hash !== "" && ${JSON.stringify(head)}.startsWith(hash); })()`;
  };

  /** Waits until the tab stands drawn from a read at the branch's head, with each read answered and the editors measured. */
  const read = async (): Promise<void> => {
    await app.until(`${atHead()} && window.__tap.waiting.size === 0 && !document.querySelector("#changes .changes-reading")`, "the tab read again at the branch's head");
    await app.evaluate(FRAMES_PAST);
    await app.until(`window.__tap.waiting.size === 0`, "the lines of the files the read brought near the screen");
    await app.evaluate(FRAMES_PAST);
  };

  /** Shows a source in the tab from nothing, as a person picks it in the bar's chooser. */
  const show = async (source: "branch" | "unstaged"): Promise<void> => {
    await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = ${JSON.stringify(source)}; chooser.dispatchEvent(new Event("change")); })()`);
    await read();
  };

  /** Holds each read of the list back from now on, or each read of a file's lines, or each act of a staging control. */
  const hold = (type: "readDiffFiles" | "readDiffFile" | "changeIndex" = "readDiffFiles"): Promise<unknown> => app.evaluate(`window.__tap.hold = ${JSON.stringify(type)}`);
  /** Waits until `count` requests are held back. */
  const heldBack = (count: number): Promise<void> => app.until(`window.__tap.held.length === ${String(count)}`, `${String(count)} requests held back`);
  /** Lets the first read held back go, and waits for its answer. */
  const letOneGo = async (left: number): Promise<void> => {
    await app.evaluate(`window.__tap.held.shift()()`);
    await app.until(`window.__tap.waiting.size === ${String(left)}`, "the answer to the read that was held back");
  };
  /** Holds nothing back any more, and lets what was held back go in its order. */
  const letGo = (): Promise<unknown> => app.evaluate(`(() => { window.__tap.hold = null; for (const each of window.__tap.held.splice(0)) each(); })()`);

  /** Scrolls the tab so a file's top stands `above` pixels above the bar's edge, and waits until the files near the screen are drawn. */
  const scrollInto = async (path: string, above: number): Promise<void> => {
    for (let time = 0; time < 2; time += 1) {
      await app.evaluate(`document.getElementById("changes").scrollTop += ${find(file(path))}.getBoundingClientRect().top - document.querySelector("#changes .changes-bar").getBoundingClientRect().bottom + ${String(above)}`);
      await app.evaluate(FRAMES_PAST);
      await read();
    }
  };

  /** That the first file under the bar's edge is `path`, with its top `distance` pixels from the edge. A scroll stands at whole pixels where the files' heights do not, so each draw may leave it up to a pixel off. */
  const standsAt = async (path: string, distance: number): Promise<void> => {
    const [first, from] = await inSight();
    expect(first).toBe(path);
    expect(Math.abs(from - distance), `${path} stands ${String(from)} px from the edge, and not ${String(distance)}`).toBeLessThanOrEqual(1);
  };
  /** The first file under the bar's edge, and how far its top is from it. */
  const inSight = (): Promise<[string, number]> =>
    app.evaluate(`(() => { const edge = document.querySelector("#changes .changes-bar").getBoundingClientRect().bottom; const first = [...document.querySelectorAll("#changes .diff-file")].find((each) => each.getBoundingClientRect().bottom > edge + 1); return [first.dataset.path, first.getBoundingClientRect().top - edge]; })()`);

  /** How many parts of the page watch their size beyond the editors that stand in it: one more for each editor that left the page and was not let go. */
  const leftOver = (): Promise<number> => app.evaluate(`window.__tap.sized.size - document.querySelectorAll(".cm-editor").length`);

  /** Notes, in the page, the element `selector` finds and each time it loses the keyboard. */
  const watch = (selector: string): Promise<unknown> => app.evaluate(`(() => { window.__stood = ${find(selector)}; window.__lost = 0; window.__stood.addEventListener("focusout", () => { window.__lost += 1; }); })()`);
  /** Whether the element `watch` noted stands in the page with the keyboard, and how often it lost it. */
  const watched = (): Promise<{ keyboard: boolean; lost: number }> => app.evaluate(`({ keyboard: window.__stood.isConnected && document.activeElement === window.__stood, lost: window.__lost })`);

  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "b.txt"), lines("b", 2));
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records and a file of two lines");
    const cli = standIn(join(made.base, "cli"), `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${String(port)}`);
    socket = opened;
    item = await new Promise<WorkItem>((resolve) => {
      let created: WorkItem | undefined;
      opened.addEventListener("open", () => opened.send(JSON.stringify({ type: "hello", token })));
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "ready") opened.send(JSON.stringify({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Read while it works", kind: "shell", cols: 80, rows: 24 }));
        if (message.type === "workItemCreated") {
          created = message.workItem;
          opened.send(JSON.stringify({ type: "renameWorkItem", requestId: 2, id: created.id, title: created.title, branch: true }));
        }
        const found = message.type === "inbox" && created !== undefined ? message.workItems.find((each) => each.id === created?.id && each.branch !== null) : undefined;
        if (found !== undefined) resolve(found);
      });
    });
    commit({ "b.txt": lines("b", 2, "b, changed"), "c.txt": lines("c", 6), "e.txt": lines("e", 40), "g.txt": lines("g", 60), "i.txt": lines("i", 60), "k.txt": lines("k", 60) });
    await app.evaluate(TAP);
    await app.click(`#repositories button[data-work-item="${String(item.id)}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.changes") && ${atHead()}`, "the view at the branch's head");
    await app.click("#place-tabs .tab.changes .label");
    await read();
  }, 180_000);

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  // A case that failed while it held reads back leaves none held for the next.
  afterEach(async () => {
    await app.evaluate(`window.__tap.unknown = null`);
    await letGo();
  });

  it("keeps the keyboard, the selection and the elements of a file a commit did not change, and draws the new lines of the one it did, with the comment being written in it (#962, A1 and A3)", async () => {
    await app.until(`${find(control("e.txt", 3))}`, "the controls of e.txt's lines");
    await app.evaluate(`(() => { const [from, to] = [...document.querySelectorAll('${file("e.txt")} .cm-line[data-new]')].slice(4, 6); getSelection().setBaseAndExtent(from.firstChild, 2, to.firstChild, 3); ${find(control("e.txt", 3))}.focus(); window.__parts = [${find(file("e.txt"))}, ${find(`${file("e.txt")} .file-body`)}, ${find(`${file("e.txt")} .cm-editor`)}, ${find(`${file("c.txt")}`)}]; })()`);
    await watch(control("e.txt", 3));
    const selected = await app.evaluate<string>(`getSelection().toString()`);
    expect(selected).toBe("5\ne 6".slice(0, selected.length));
    const head = (path: string): Promise<string[]> => app.evaluate(`[...document.querySelectorAll('${file("X")} .file-head > *')].map((each) => each.textContent)`.replace("X", path));
    expect([await head("b.txt"), await head("c.txt")]).toEqual([["b.txt", "Modified", "+1 −1", "Open file"], ["c.txt", "Added", "+6 −0", "Open file"]]);
    const before = await leftOver();
    commit({ "b.txt": null, "c.txt": lines("c", 7, "c, changed") });
    await read();
    expect([await head("b.txt"), await head("c.txt")]).toEqual([["b.txt", "Deleted", "+0 −2"], ["c.txt", "Added", "+7 −0", "Open file"]]);
    expect(await watched()).toEqual({ keyboard: true, lost: 0 });
    expect(await app.evaluate(`getSelection().toString()`)).toBe(selected);
    expect(await app.evaluate(`window.__parts.map((each) => each.isConnected && document.getElementById("changes").contains(each))`)).toEqual([true, true, true, true]);
    const drawn = (): Promise<[number, string]> => app.evaluate(`(() => { const c = ${find(file("c.txt"))}; return [c.querySelectorAll(".cm-editor").length, c.querySelector('.cm-line[data-new="1"]').textContent]; })()`);
    expect(await drawn()).toEqual([1, "c, changed"]);
    expect(await leftOver()).toBe(before);

    // A comment being written in the file the next commit changes stands in the new drawing with its words, its caret and the keyboard.
    await app.click(control("c.txt", 6));
    await app.until(`document.activeElement === ${find(COMPOSER)}`, "the composer under c.txt's sixth line");
    await app.type(COMPOSER, "Half a comment");
    await app.evaluate(`${find(COMPOSER)}.setSelectionRange(4, 4)`);
    commit({ "c.txt": lines("c", 6, "c, changed again") });
    await read();
    expect(await drawn()).toEqual([1, "c, changed again"]);
    expect(await app.evaluate(`(() => { const field = ${find(COMPOSER)}; return [document.activeElement === field, field.closest(".diff-file").dataset.path, field.value, field.selectionStart, field.selectionEnd]; })()`)).toEqual([true, "c.txt", "Half a comment", 4, 4]);
    await app.click("#changes .line-comment-composer .line-comment-cancel");
  });

  it("leaves the commit message and an open line comment in the page with the keyboard and the caret while the head moves (A4)", async () => {
    for (const [selector, open] of [[MESSAGE, async () => app.click(MESSAGE)], [COMPOSER, async () => app.click(control("e.txt", 3))]] as const) {
      await open();
      await app.until(`document.activeElement === ${find(selector)}`, `the keyboard in ${selector}`);
      await app.type(selector, "Half a sentence");
      await app.evaluate(`${find(selector)}.setSelectionRange(5, 7)`);
      await watch(selector);
      commit({ "c.txt": lines("c", 6, `c, changed under ${selector === MESSAGE ? "the message" : "the comment"}`) });
      await read();
      expect(await watched(), selector).toEqual({ keyboard: true, lost: 0 });
      expect(await app.evaluate(`[window.__stood.value, window.__stood.selectionStart, window.__stood.selectionEnd]`), selector).toEqual(["Half a sentence", 5, 7]);
    }
    await app.click("#changes .line-comment-composer .line-comment-cancel");
    await app.evaluate(`${find(MESSAGE)}.value = ""`);
  });

  it("stands and takes presses while a read again is on its way, draws nothing from a read that a later one replaced, and says a file's refusal in that file's place (A2 and A5)", async () => {
    const paths = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("#changes .diff-file")].map((each) => each.dataset.path)`);
    const [before, others] = [await paths(), await leftOver()];
    await hold();
    commit({ "d.txt": lines("d", 4) });
    await heldBack(1);
    expect(await paths()).toEqual(before);
    expect(await app.evaluate(`document.getElementById("changes").textContent.includes("Reading the changes.")`)).toBe(false);
    await app.click(control("e.txt", 2));
    await app.until(`document.activeElement === ${find(COMPOSER)}`, "the composer a press opened while the read waits");
    await app.click("#changes .line-comment-composer .line-comment-cancel");
    // The second read is asked while the first waits, and the answer to the first, which holds d.txt, is drawn nowhere.
    commit({ "f.txt": lines("f", 4) });
    await heldBack(2);
    await letOneGo(1);
    expect(await paths()).toEqual(before);
    await letGo();
    await read();
    expect(await paths()).toEqual(["b.txt", "c.txt", "d.txt", "e.txt", "f.txt", "g.txt", "i.txt", "k.txt"]);

    // The daemon refuses the next read of e.txt's lines alone.
    await app.evaluate(`window.__tap.unknown = { type: "readDiffFile", path: "e.txt" }`);
    await app.click("#changes .changes-bar button");
    await app.until(`${find(`${file("e.txt")} .file-refused`)}`, "e.txt's refusal in its place");
    expect(await app.evaluate(`["c.txt", "e.txt"].map((path) => document.querySelectorAll('#changes [data-path="' + path + '"] .cm-editor').length)`)).toEqual([1, 0]);
    await app.click("#changes .changes-bar button");
    await app.until(`${find(`${file("e.txt")} .cm-editor`)} && !${find(`${file("e.txt")} .file-refused`)}`, "e.txt's lines after the next read");
    commit({ "d.txt": null, "f.txt": null });
    await read();
    expect(await leftOver()).toBe(others);
  });

  it("leaves the file in sight where it stood as files are added and removed above it, puts the next one at the top where it goes itself, and stays at the list's start where it was not scrolled (#961, A6 to A8)", async () => {
    await read();
    await scrollInto("g.txt", 70);
    const [, distance] = await inSight();
    await standsAt("g.txt", -70);
    commit({ "a.txt": lines("a", 30) });
    await read();
    await standsAt("g.txt", distance);
    const [, added] = await inSight();
    commit({ "a.txt": null });
    await read();
    await standsAt("g.txt", added);
    // The file in sight goes, and the one after it stands at the top; then the last one goes, and the list's last file stands there.
    commit({ "g.txt": null });
    await read();
    await standsAt("i.txt", 0);
    await scrollInto("k.txt", 200);
    commit({ "k.txt": null });
    await read();
    await standsAt("i.txt", 0);

    await app.evaluate(`document.getElementById("changes").scrollTop = 0`);
    commit({ "a.txt": lines("a", 3), "g.txt": lines("g", 60), "k.txt": lines("k", 60) });
    await read();
    expect(await app.evaluate(`[document.getElementById("changes").scrollTop, document.querySelector("#changes .diff-file").dataset.path]`)).toEqual([0, "a.txt"]);
  });

  it("draws the list at the file a person pressed though the head moved before the list was drawn (A14)", async () => {
    await hold();
    const row = '#view-detail section.files .file > .open[title*="i.txt"]';
    await app.evaluate(`${find(row)}.scrollIntoView({ block: "center" })`);
    await app.click(row);
    await heldBack(1);
    commit({ "a.txt": lines("a", 4) });
    await heldBack(2);
    await letGo();
    await read();
    await standsAt("i.txt", 0);
    // The press is answered by one scroll: a person who scrolled on stays there at the next commit.
    await app.evaluate(`document.getElementById("changes").scrollTop -= 700`);
    await app.evaluate(FRAMES_PAST);
    await read();
    const [path, distance] = await inSight();
    expect(path).not.toBe("i.txt");
    commit({ "b.txt": lines("b", 2, "b, once more") });
    await read();
    await standsAt(path, distance);
  });

  it("holds the height an added file's first drawing takes, and for a file let go off the screen the height it was drawn at until its counts change (#1000)", async () => {
    /** The height of a file's body, and how many editors draw it. */
    const body = (path: string): Promise<[number, number]> => app.evaluate(`(() => { const body = ${find(`${file(path)} .file-body`)}; return [body.getBoundingClientRect().height, body.querySelectorAll(".cm-editor").length]; })()`);
    const toTop = async (): Promise<void> => {
      await app.evaluate(`document.getElementById("changes").scrollTop = 0`);
      await app.evaluate(FRAMES_PAST);
      await read();
    };
    /** That a file not drawn is held at the height its drawing then takes. */
    const holdsItsDrawing = async (path: string): Promise<void> => {
      const [held, editors] = await body(path);
      expect(editors, `${path} is not drawn yet`).toBe(0);
      await scrollInto(path, 0);
      expect(await body(path), path).toEqual([held, 1]);
    };
    await toTop();
    commit({ "x.txt": lines("x", 60), "y.txt": lines("y", 60), "z.txt": lines("z", 1) });
    await read();
    for (const path of ["x.txt", "z.txt"]) {
      await holdsItsDrawing(path);
      await toTop();
    }
    // A comment being written makes y.txt's drawing higher than its counts say.
    await scrollInto("y.txt", 0);
    const [plain] = await body("y.txt");
    await app.click(control("y.txt", 3));
    await app.until(`document.activeElement === ${find(COMPOSER)}`, "the composer under y.txt's third line");
    await app.evaluate(FRAMES_PAST);
    const [high] = await body("y.txt");
    expect(high).toBeGreaterThan(plain);
    await toTop();
    commit({ "x.txt": lines("x", 2) });
    await read();
    expect(await body("y.txt")).toEqual([high, 0]);
    await holdsItsDrawing("x.txt");
    // A file that is drawn keeps its height until its new lines are drawn.
    const drawn = await body("x.txt");
    await hold("readDiffFile");
    commit({ "x.txt": lines("x", 40) });
    await app.until(`document.querySelector('${file("x.txt")} .counts').textContent.startsWith("+40")`, "x.txt's new counts");
    expect(await body("x.txt")).toEqual(drawn);
    await letGo();
    await read();
    await scrollInto("y.txt", 0);
    await app.click("#changes .line-comment-composer .line-comment-cancel");
    commit({ "x.txt": null, "y.txt": null, "z.txt": null });
    await toTop();
  });

  it("gives the keyboard to the next file's staging control though another read started before the one after the act was answered (#952, A11)", async () => {
    for (const path of ["m.txt", "o.txt", "q.txt"]) writeFileSync(join(item.worktree, path), lines(path, 3));
    await show("unstaged");
    await app.evaluate(`${find(staging("m.txt"))}.focus()`);
    await hold();
    await app.key(staging("m.txt"), { ...KEYS.Enter, down: "keyDown" });
    await heldBack(1);
    await app.evaluate(`document.querySelector("#changes .changes-bar button").click()`);
    await heldBack(2);
    await letGo();
    await read();
    expect(git(item.worktree, "diff", "--cached", "--name-only")).toBe("m.txt\n");
    expect(await app.evaluate(`document.activeElement === ${find(staging("o.txt"))}`)).toBe(true);
  });

  it("leaves a control whose act was refused with the keyboard and pressable, and keeps the mark of a pressed one until its act was answered and its file read again, so no second press acts meanwhile (A12)", async () => {
    for (const path of ["o.txt", "q.txt"]) writeFileSync(join(item.worktree, path), lines(path, 3));
    await show("unstaged");
    const enter = (path: string): Promise<void> => app.key(staging(path), { ...KEYS.Enter, down: "keyDown" });
    await app.evaluate(`(() => { window.__tap.unknown = { type: "changeIndex", path: "o.txt" }; ${find(staging("o.txt"))}.focus(); })()`);
    await watch(staging("o.txt"));
    await enter("o.txt");
    await app.until(`document.querySelector("#changes .changes-bar .index-refused")`, "the refusal in the bar");
    await read();
    expect(await watched()).toEqual({ keyboard: true, lost: 0 });
    await enter("o.txt");
    await app.until(`!${find(file("o.txt"))}`, "o.txt staged by the second press");
    // While the act on q.txt is on its way, a read of the file takes no mark away.
    const marked = (): Promise<[boolean, boolean]> => app.evaluate(`(() => { const control = ${find(staging("q.txt"))}; return [control.hasAttribute("aria-disabled"), document.activeElement === control]; })()`);
    await hold("changeIndex");
    await app.evaluate(`${find(staging("q.txt"))}.focus()`);
    await enter("q.txt");
    await heldBack(1);
    await app.evaluate(`document.querySelector("#changes .changes-bar button").click()`);
    await read();
    expect(await marked()).toEqual([true, true]);
    // The act on q.txt was done and the read after it waits, so its control still stands and holds its mark. Another hand changes the file, which so stays in the list, and once it is read its control can be pressed again.
    await hold();
    await app.evaluate(`window.__tap.held.shift()()`);
    await heldBack(1);
    expect(await marked()).toEqual([true, true]);
    writeFileSync(join(item.worktree, "q.txt"), lines("q.txt", 3, "q, changed meanwhile"));
    await letGo();
    await read();
    expect(await marked()).toEqual([false, true]);
    // A control that was answered once keeps the mark of its next press over a read while that act is on its way. A read of the file that was asked before the act's answer takes no mark away after it either: the list's read that follows the act still waits.
    await hold("changeIndex");
    await enter("q.txt");
    await heldBack(1);
    await app.evaluate(`document.querySelector("#changes .changes-bar button").click()`);
    await read();
    expect(await marked()).toEqual([true, true]);
    await hold("readDiffFile");
    await app.evaluate(`document.querySelector("#changes .changes-bar button").click()`);
    await heldBack(2);
    await hold();
    await app.evaluate(`window.__tap.held.shift()()`);
    await heldBack(2);
    await letOneGo(1);
    expect(await marked()).toEqual([true, true]);
    await app.evaluate(`${find(staging("q.txt"))}.click()`);
    await letGo();
    await app.until(`!${find(file("q.txt"))}`, "q.txt staged by the one press");
    await read();
    expect(await app.evaluate(`document.querySelector("#changes .changes-bar .index-refused")`)).toBeNull();
    git(item.worktree, "reset", "--quiet");
    for (const path of ["m.txt", "o.txt", "q.txt"]) rmSync(join(item.worktree, path));
    await show("branch");
  });

  it("draws the list once the work item's folder came back, with no press, and reads nothing for a hold that starts or ends over files that stand (A13)", async () => {
    const away = `${item.worktree}-away`;
    const lists = (): Promise<number> => app.evaluate(`window.__tap.lists`);
    const holds = (held: boolean): Promise<void> => app.until(`${held ? "" : "!"}(typeof window.__tap.handHeld === "string")`, held ? "the daemon's reason that holds the work item" : "the work item held by nothing");
    await holds(false);
    const asks = (): Promise<[number, number]> => app.evaluate(`[window.__tap.lists, window.__tap.lines]`);
    const before = await asks();
    renameSync(item.worktree, away);
    try {
      readNow();
      await holds(true);
    } finally {
      renameSync(away, item.worktree);
    }
    readNow();
    await holds(false);
    expect(await asks()).toEqual(before);
    expect(await app.evaluate(`document.querySelectorAll("#changes .diff-file").length`)).toBeGreaterThan(0);

    let refused = 0;
    renameSync(item.worktree, away);
    try {
      readNow();
      await holds(true);
      commit({ "a.txt": lines("a", 5) }, away);
      await app.until(`document.querySelector("#changes .changes-refused")`, "the refusal in place of the files");
      expect(await app.evaluate(`[document.querySelector("#changes .changes-refused").textContent, document.querySelectorAll("#changes .diff-file").length]`)).toEqual([`The worktree ${item.worktree} is gone, so Owlery cannot read its changes.`, 0]);
      refused = await lists();
    } finally {
      renameSync(away, item.worktree);
    }
    readNow();
    await app.until(`${find(`${file("a.txt")} .cm-line[data-new="5"]`)}`, "the list drawn after the folder came back");
    await read();
    expect(await app.evaluate(`document.querySelector("#changes .changes-refused")`)).toBeNull();
    expect(await lists()).toBe(refused + 1);
  });

  it("reads again the lines of each file that were refused while the work item's folder was gone, once a list says that it is back, with no press and no read of the list (#2087)", async () => {
    const away = `${item.worktree}-away`;
    const refused = `[...document.querySelectorAll("#changes .diff-file .file-refused")]`;
    await hold("readDiffFile");
    // The source shown from nothing asks for its list, and then for the lines of each file near the screen, which wait here.
    await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = "branch"; chooser.dispatchEvent(new Event("change")); })()`);
    await app.until(`window.__tap.held.length > 0`, "the lines of the files near the screen asked for");
    const lists = await app.evaluate<number>(`window.__tap.lists`);
    renameSync(item.worktree, away);
    try {
      await letGo();
      const allRefused = `typeof window.__tap.handHeld === "string" && window.__tap.waiting.size === 0 && ${refused}.length > 0`;
      // Their asks went out before the list that says that the folder is gone, so each refusal has its lines asked for once more, and no list does after that while the folder stays gone.
      await app.until(allRefused, "the lines refused again once a list said that the folder is gone");
      // A refusal takes less room than the lines it stands for, so a file further down can come near the screen and have its own lines asked for in the next frame. So this counts what the list sends as the page takes it, and not what waits then.
      expect(await app.evaluate(`(() => { const { lists, lines } = window.__tap; window.__tap.listsAgain(); return [window.__tap.lists - lists, window.__tap.lines - lines]; })()`)).toEqual([0, 0]);
      expect(await app.evaluate(`[...new Set(${refused}.map((said) => said.textContent))]`)).toEqual([`The worktree ${item.worktree} is gone, so Owlery cannot read its changes.`]);
    } finally {
      renameSync(away, item.worktree);
    }
    readNow();
    await app.until(`${refused}.length === 0 && document.querySelector("#changes .diff-file .cm-line[data-new]")`, "the lines drawn once the folder is back");
    await read();
    expect(await app.evaluate(`window.__tap.lists`)).toBe(lists);
  });

  /** The number on the new side and the text of the first line under the bar's edge, and how far its top is from the edge. */
  const lineInSight = (): Promise<[string, string, number]> =>
    app.evaluate(`(() => { const edge = document.querySelector("#changes .changes-bar").getBoundingClientRect().bottom; const line = [...document.querySelectorAll("#changes .cm-line")].find((each) => each.getBoundingClientRect().bottom > edge + 1); return [line.dataset.new ?? "", line.textContent, line.getBoundingClientRect().top - edge]; })()`);
  /** Scrolls the tab until line `line` of a file stands `above` pixels over the bar's edge, by the lines the editor draws on the way. */
  const scrollToLine = async (path: string, line: number, above = 0): Promise<void> => {
    for (let time = 0; time < 6; time += 1) {
      await app.evaluate(`(() => {
        const lines = [...document.querySelectorAll('${file(path)} .cm-line[data-new]')];
        if (lines.length === 0) return ${find(file(path))}.scrollIntoView();
        const nearest = lines.reduce((best, each) => (Math.abs(Number(each.dataset.new) - ${String(line)}) < Math.abs(Number(best.dataset.new) - ${String(line)}) ? each : best));
        const box = nearest.getBoundingClientRect();
        document.getElementById("changes").scrollTop += box.top - document.querySelector("#changes .changes-bar").getBoundingClientRect().bottom + (${String(line)} - Number(nearest.dataset.new)) * box.height + ${String(above)};
      })()`);
      await app.evaluate(FRAMES_PAST);
      await read();
    }
  };
  /** The number on the new side of the line whose comment control holds the keyboard, the hunk whose staging control does, or the tag of the element that does. */
  const keyboardOn = (): Promise<string> => app.evaluate(`(() => { const on = document.activeElement; return on.dataset.new ?? on.closest("[data-hunk]")?.dataset.hunk ?? on.tagName; })()`);
  /** Four hundred lines, of which three near the 300th read the same, with `more` lines after the tenth. */
  const long = (more = 0, change: (text: string, line: number) => string = (text) => text): string => {
    const texts = Array.from({ length: 400 }, (_, at) => change([298, 300, 302].includes(at + 1) ? "}" : `w ${String(at + 1)}`, at + 1));
    return `${[...texts.slice(0, 10), ...Array.from({ length: more }, (_, at) => `more ${String(at + 1)}`), ...texts.slice(10)].join("\n")}\n`;
  };

  it("keeps the line being read at its height, and the keyboard on its line's comment control, where the file they stand in changed (A9 and A15)", async () => {
    commit({ "w.txt": long() });
    await read();
    await scrollToLine("w.txt", 300, 5);
    const [, , from] = await lineInSight();
    const stands = async (number: string, text: string): Promise<void> => {
      const [line, says, at] = await lineInSight();
      expect([line, says]).toEqual([number, text]);
      expect(Math.abs(at - from), `the line stands ${String(at)} px from the edge, and not ${String(from)}`).toBeLessThanOrEqual(1);
    };
    await stands("300", "}");
    await app.evaluate(`${find(control("w.txt", 304))}.focus()`);
    // Two lines put in above give the number 300 to an equal line, and then a hundred and fifty more move the line far past what the editor drew.
    commit({ "w.txt": long(2) });
    await read();
    await stands("302", "}");
    expect(await keyboardOn()).toBe("306");
    commit({ "w.txt": long(152) });
    await read();
    await stands("452", "}");
    expect(await keyboardOn()).toBe("456");
    // The line goes with the ones around it, and the line whose control has the keyboard is rewritten: the place holds the line that follows, and the page has the keyboard.
    commit({ "w.txt": long(152, (text, line) => (line === 304 ? "written again" : text)).replace("}\nw 299\n}\nw 301\n", "") });
    await read();
    await stands("450", "}");
    expect(await keyboardOn()).toBe("BODY");
    // Each line is written again, so none is found, and the place stays.
    commit({ "w.txt": long(152, (_, line) => `other ${String(line)}`).replaceAll("more", "other more") });
    await read();
    await stands("450", "other 298");
  });

  it("measures again what a scroll to the line being read brought near the screen, as an open comment over it, and keeps a file's head where the head stands at the top (A9)", async () => {
    commit({ "w.txt": long() });
    await read();
    // The comment stays under the line of its number, which stands right over the one being read once a hundred and ninety lines were put in, and further from what the editor drew before than it draws ahead.
    await scrollToLine("w.txt", 388);
    await app.evaluate(`${find(control("w.txt", 388))}.click()`);
    await app.until(find(COMPOSER), "the comment under line 388");
    await scrollToLine("w.txt", 200, 5);
    const [line, , from] = await lineInSight();
    expect(line).toBe("200");
    commit({ "w.txt": long(190) });
    await read();
    const [found, , at] = await lineInSight();
    expect(found).toBe("390");
    expect(Math.abs(at - from), `the line stands ${String(at)} px from the edge, and not ${String(from)}`).toBeLessThanOrEqual(1);
    expect(await app.evaluate(`${find(COMPOSER)}.getBoundingClientRect().height`)).toBeGreaterThan(0);
    await app.evaluate(`document.querySelector("#changes .line-comment-composer .line-comment-cancel").click()`);

    await scrollInto("w.txt", 0);
    await standsAt("w.txt", 0);
    commit({ "w.txt": `put in first\n${long(190)}` });
    await read();
    await standsAt("w.txt", 0);
    expect((await lineInSight())[0]).toBe("");
  });

  it("gives the keyboard back to a line's comment control that a scroll took out of the page once it is drawn again, though the file's whole drawing was let go, and gives none back after a press of the pointer or once another element had the keyboard (#958, A16 and A17)", async () => {
    commit({ "w.txt": long(), "x.txt": lines("x", 300) });
    await read();
    const drawn = (): Promise<boolean> => app.evaluate(`${find(control("w.txt", 20))} !== null`);
    /** Puts the keyboard on line 20's control and scrolls to a place that no longer draws it. */
    const away = async (path: string, line: number): Promise<void> => {
      await scrollToLine("w.txt", 15);
      await app.evaluate(`${find(control("w.txt", 20))}.focus()`);
      await scrollToLine(path, line);
      expect(await drawn()).toBe(false);
      expect(await keyboardOn()).toBe("BODY");
    };
    const back = async (): Promise<string> => {
      await scrollToLine("w.txt", 15);
      expect(await drawn()).toBe(true);
      return keyboardOn();
    };
    await away("w.txt", 390);
    expect(await back()).toBe("20");
    await away("x.txt", 200);
    expect(await app.evaluate(`${find(`${file("w.txt")} .cm-editor`)}`)).toBeNull();
    expect(await back()).toBe("20");
    // The scroll takes the control out of the page first, and then the file's whole drawing.
    await away("w.txt", 390);
    await scrollToLine("x.txt", 200);
    expect(await app.evaluate(`${find(`${file("w.txt")} .cm-editor`)}`)).toBeNull();
    // The file changes while nothing of it is drawn, and the control of the same line takes the keyboard.
    commit({ "w.txt": long(3) });
    await read();
    await scrollToLine("w.txt", 18);
    expect(await keyboardOn()).toBe("23");
    for (const [path, line] of [["w.txt", 390], ["x.txt", 200]] as const) {
      await away(path, line);
      await app.click("#changes .changes-says");
      expect(await back()).toBe("BODY");
      await away(path, line);
      await app.evaluate(`(() => { const refresh = document.querySelector("#changes .changes-bar button"); refresh.focus(); refresh.blur(); })()`);
      expect(await back()).toBe("BODY");
    }
  });

  it("gives the keyboard back to a hunk's staging control that a scroll took out of the page, and after its act to the control of the hunk now at its place in a file of many hunks", async () => {
    commit({ "w.txt": long(), "x.txt": null });
    await read();
    writeFileSync(join(item.worktree, "w.txt"), long(0, (text, line) => (line % 20 === 5 ? `${text}, changed` : text)));
    await show("unstaged");
    const hunk = (line: number): string => `${file("w.txt")} .cm-line[data-hunk="${String(line - 3)},7,${String(line - 3)},7"] button[data-index-act]`;
    await scrollToLine("w.txt", 200);
    await app.evaluate(`${find(hunk(205))}.focus()`);
    await scrollToLine("w.txt", 25);
    expect(await app.evaluate(`${find(hunk(205))}`)).toBeNull();
    expect(await keyboardOn()).toBe("BODY");
    await scrollToLine("w.txt", 200);
    expect(await keyboardOn()).toBe("202,7,202,7");
    await app.key(hunk(205), { ...KEYS.Enter, down: "keyDown" });
    await app.until(`document.activeElement.closest("[data-hunk]")?.dataset.hunk === "222,7,222,7"`, "the keyboard on the control of the hunk after the staged one");
    await read();
    expect(git(item.worktree, "diff", "--cached", "-U0", "--", "w.txt")).toContain("+w 205, changed");
    expect(await keyboardOn()).toBe("222,7,222,7");
    git(item.worktree, "reset", "--quiet", "--hard");
    await show("branch");
  });
});
