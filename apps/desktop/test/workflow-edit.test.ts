// layer: app
// The loaders' reading of a workflow file open in the Files tab, in the built
// app, on the daemon it starts and a repository of real git (#350). It starts
// the app once, in the background, on a temporary repository whose base
// commit holds the place for work records, the workflow `team`, which is the
// Owl Chain's under its own name, the workflow `needs`, which names the
// inspector module `fresh` that no commit holds and whose line breaks are of
// two kinds, so its text is drawn read-only, a file of `team`'s own folder, and
// the key that chooses `team` for each work item. The pane's process is the receiver, so no shell of the person's and
// no agent runs. A second client of the daemon makes one work item with a
// Claude Code pane and gives it its branch, and asks the daemon for the
// reading the head's sentence is compared with. The case of what a save changes
// has it make a second work item, with no pane. The case tells the pane's
// session as working, and as at the end of its turn, by handing the daemon the
// hook's events, as the hook's own command does. Each case leaves the work
// item with no unsaved edit. A choice in a menu of the head is made by the
// letter a person types on it, or by the `change` a chosen option raises. No
// case opens the system's own menu, which would stand on the person's screen
// over the hidden window: the case of an open menu gives the page's menus the
// form Chromium draws in the page itself. What the head says of an answer is
// `view-workflow-edit.test.ts`'s, and the answers `workflow-draft.test.ts`'s.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { MENU_ASK_MS } from "../src/renderer/press";
import { codeParts } from "../src/renderer/view/inspection";
import { DRAFT_PAUSE_MS } from "../src/renderer/view/workflow-edit";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { BUNDLE } from "./chain-command-run";
import { RECEIVER } from "./korean-pane";
import { KeptReads } from "./late-refusals";
import { git, temporaryRepository } from "./repositories";
import { pause, until } from "./waits";

const TEAM = "agentory/workflows/team.json";
const NEEDS = "agentory/workflows/needs.json";
const OTHER = "agentory/workflows/team/checks.json";
const FRESH = "agentory/inspectors/fresh.json";
const CONTENT = "#files .file-text .cm-content";
const READING = "#files .file-head .draft-reading";
const SAVES = "#files .file-head .draft-saves";
const MARKED = `${CONTENT} .cm-line.diff-marked`;
const UNSAVED = "#place-tabs .tab.files .unsaved-mark";
/** The line of the round's model, which stands once in the file. */
const MODEL = '      "model": "sonnet"';
/** Keys as a person's keyboard sends them. */
const HAIKU = { key: "h", code: "KeyH", windowsVirtualKeyCode: 72, text: "h" };
const SHIFT_TAB = { ...KEYS.Tab, modifiers: 8 };
const SAVE_KEY = { key: "s", code: "KeyS", windowsVirtualKeyCode: 83, modifiers: 4 };
const HOME = { key: "Home", code: "Home", windowsVirtualKeyCode: 36 };
const END = { key: "End", code: "End", windowsVirtualKeyCode: 35 };
const LEFT = { key: "ArrowLeft", code: "ArrowLeft", windowsVirtualKeyCode: 37 };
const BACKSPACE = { ...KEYS.Backspace, down: "keyDown" as const };
const UNDO = { key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: 4 };

/** The menus of the head. */
const ROUND_MODEL = '#files .draft-choices select[aria-label="The model of the stage round"]';
const BUILD_MODEL = '#files .draft-choices select[aria-label="The model of the stage build"]';
const INSPECTOR = '#files .draft-choices select[aria-label="The inspector module"]';

/** The sentence the head shows of what the loaders read of `team`. */
const READS = "Owlery reads this workflow: its skeleton is rounds-then-inspection and its inspector module is owl-chain.";

const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown> & { stages: Record<string, Record<string, unknown>> };
/** The text of a workflow file: the Owl Chain's, under `name` and with the top changed by `top`, whose round alone runs on sonnet, the model its last line. */
const workflow = (name: string, top: object = {}): string => {
  const stages = Object.fromEntries(Object.entries(owlChain.stages).map(([stage, { model: _model, ...rest }]) => [stage, { ...rest, documents: [], model: stage === "round" ? "sonnet" : "opus" }]));
  return `${JSON.stringify({ ...owlChain, workflow: name, stages, ...top }, null, 2)}\n`;
};

describe("the loaders' reading of a workflow file in the Files tab in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let item: WorkItem;
  let pane = 0;
  let socket: WebSocket | undefined;
  let requests = 100;

  const line = (): string => `#repositories button[data-work-item="${String(item.id)}"]`;

  /** Hands the daemon a hook's event for the work item's pane, as the hook's own command does. */
  const feed = (hook: string): void => {
    execFileSync("/usr/bin/nc", ["-U", "-w", "2", "hooks.sock"], { cwd: join(app.userData, "run"), input: `${String(pane)}\n${JSON.stringify({ hook_event_name: hook })}` });
  };

  /** What the daemon's loaders refuse `text` with as the file `team`, asked by the case's own client, as the page shows a sentence: its code without the fences. */
  const refusal = async (text: string): Promise<string> => {
    requests += 1;
    const requestId = requests;
    const answer = await new Promise<ServerMessage>((resolve) => {
      const take = (event: MessageEvent): void => {
        const sent = JSON.parse(String(event.data)) as ServerMessage;
        if (!("requestId" in sent) || sent.requestId !== requestId) return;
        socket?.removeEventListener("message", take);
        resolve(sent);
      };
      socket?.addEventListener("message", take);
      socket?.send(JSON.stringify({ type: "readWorkflowDraft", requestId, workItemId: item.id, path: TEAM, text }));
    });
    if (answer.type !== "workflowDraft" || answer.refusal === null) throw new Error(`the daemon refused no draft: ${JSON.stringify(answer)}`);
    return codeParts(answer.refusal.says).map((part) => part.text).join("");
  };

  /** Puts the Files tab of the work item's view in front, from any screen. */
  const viewFiles = async (): Promise<void> => {
    await app.click(line());
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.files")`, "the view with its Files tab");
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('#files .tree-row[data-path="agentory"]')`, "the worktree's top listed");
  };

  /** Commits the module `fresh`, where the branch holds none yet: the case of the module does, and each later case that chooses it does where that one failed. */
  const commitFresh = (): void => {
    if (git(item.worktree, "ls-tree", "--name-only", "HEAD", "--", FRESH).trim() !== "") return;
    mkdirSync(join(item.worktree, "agentory", "inspectors"), { recursive: true });
    const module = JSON.parse(readFileSync(join(BUNDLE, "inspectors", "owl-chain.json"), "utf8")) as { stage: object };
    writeFileSync(join(item.worktree, FRESH), `${JSON.stringify({ ...module, inspector: "fresh", stage: { ...module.stage, documents: [], model: "sonnet" } }, null, 2)}\n`);
    git(item.worktree, "add", "--", FRESH);
    git(item.worktree, "commit", "--quiet", "-m", "feat: add the module fresh");
  };
  /** Commits `team` with its round on `model`, where the case that saves that choice failed before it did. */
  const commitRoundOn = (model: "sonnetx" | "haiku"): void => {
    const text = git(item.worktree, "show", `HEAD:${TEAM}`);
    if (text.includes(`"model": "${model}"`)) return;
    writeFileSync(join(item.worktree, TEAM), text.replace(/"model": "sonnetx?"/u, `"model": "${model}"`));
    git(item.worktree, "commit", "--quiet", "-m", "chore: the round's model a later case starts from", "--", TEAM);
  };

  /** Opens a file of the worktree from the tree, each closed folder above it opened first, and waits for its text drawn. */
  const open = async (path: string): Promise<void> => {
    const parts = path.split("/");
    for (let depth = 1; depth < parts.length; depth += 1) {
      const inside = parts.slice(0, depth + 1).join("/");
      const row = `document.querySelector('#files .tree-row[data-path="${inside}"]')`;
      if (!(await app.evaluate<boolean>(`Boolean(${row})`))) await app.click(`#files .tree-row[data-path="${parts.slice(0, depth).join("/")}"]`);
      await app.until(row, `${inside} listed`);
    }
    await app.click(`#files .tree-row[data-path="${path}"]`);
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(path)} && document.querySelector("${CONTENT} .cm-line")`, `${path} drawn`);
  };

  /** What the head says of the text drawn and what the drawing marks: the sentence, whether it is a refusal of the text that stands, whether a reading is still to come, and each marked line. */
  const shown = (): Promise<{ says: string | null; refused: boolean; waits: boolean; marked: string[] }> =>
    app.evaluate(`(() => { const reading = document.querySelector("${READING}"); return { says: reading?.textContent ?? null, refused: reading?.classList.contains("refused") === true, waits: reading?.getAttribute("aria-busy") === "true", marked: [...document.querySelectorAll("${MARKED}")].map((each) => each.textContent) }; })()`);

  /** Waits until the head says `says` of the very text drawn, as a refusal where `refused`. */
  const says = (sentence: string, refused: boolean): Promise<void> =>
    app.until(`document.querySelector("${READING}")?.textContent === ${JSON.stringify(sentence)} && document.querySelector("${READING}").getAttribute("aria-busy") === "false" && document.querySelector("${READING}").classList.contains("refused") === ${String(refused)}`, `the head saying ${JSON.stringify(sentence)}`);

  /** Brings a line of the drawing in sight that `found`, the page's expression, finds: the editor draws the lines near its own screen alone, so its scroller goes down by half its height, and back to the top at the end, until it is drawn. */
  const scrollTo = (found: string, what: string): Promise<true> =>
    until(async () => {
      if (await app.evaluate<boolean>(`Boolean(${found})`)) return true;
      await app.evaluate(`(() => { const scroller = document.querySelector("#files .cm-scroller"); scroller.scrollTop = scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1 ? scroller.scrollTop + scroller.clientHeight / 2 : 0; })()`);
      return undefined;
    }, what);

  /** Waits until the line `text` is marked, wherever in the text it stands. */
  const marks = (text: string): Promise<true> => scrollTo(`[...document.querySelectorAll("${MARKED}")].some((each) => each.textContent === ${JSON.stringify(text)})`, `the line ${JSON.stringify(text)} marked`);

  /** Puts the caret before the last quote of the round's model, as a person clicks the line and presses End and the left arrow. */
  const caretInModel = async (model = MODEL): Promise<void> => {
    const at = `[...document.querySelector("${CONTENT}").children].findIndex((each) => each.textContent === ${JSON.stringify(model)})`;
    await scrollTo(`${at} >= 0`, "the line of the round's model drawn");
    await app.evaluate(`document.querySelector("${CONTENT}").children[${at}].scrollIntoView({ block: "center" })`);
    await app.until(`${at} >= 0`, "the line of the round's model in sight");
    await app.click(`${CONTENT} > :nth-child(${String((await app.evaluate<number>(at)) + 1)})`);
    await app.key(CONTENT, END);
    await app.key(CONTENT, LEFT);
  };

  /** Undoes in the drawing until the tab "Files" carries no unsaved mark. */
  const undoAll = (): Promise<true> =>
    until(async () => {
      if (await app.evaluate<boolean>(`document.querySelector("${UNSAVED}") === null`)) return true;
      await app.key(CONTENT, UNDO);
      return undefined;
    }, "the edit undone");

  /** Holds each ask for a reading the page sends from here on, until `releaseAsks`, and notes each state the head's sentence takes in `window.states`, and each message of the daemon in `window.arrived`, with "file refused" after the refusal of the last read of a file. */
  const holdAsks = (): Promise<unknown> =>
    app.evaluate(`(() => {
      window.heldAsks = []; window.holdingAsks = true; window.states = [];
      const reading = document.querySelector("${READING}");
      new MutationObserver(() => window.states.push([reading.textContent, reading.classList.contains("refused")])).observe(reading, { attributes: true, childList: true, subtree: true });
      if (window.sendOf) return;
      window.sendOf = WebSocket.prototype.send;
      WebSocket.prototype.send = function (data) { if (!window.arrived) { window.arrived = []; this.addEventListener("message", (event) => { const sent = JSON.parse(event.data); window.arrived.push(sent.type); if (sent.type === "error" && sent.requestId === window.fileAsk) window.arrived.push("file refused"); }); } if (JSON.parse(data).type === "readWorktreeFile") window.fileAsk = JSON.parse(data).requestId; if (window.holdingAsks && JSON.parse(data).type === "readWorkflowDraft") window.heldAsks.push([this, data]); else window.sendOf.call(this, data); };
    })()`);
  const releaseAsks = (): Promise<unknown> => app.evaluate(`(() => { window.holdingAsks = false; for (const [socket, data] of window.heldAsks.splice(0)) window.sendOf.call(socket, data); })()`);

  /** What a menu of the head shows as chosen, once `words` stands there. */
  const menuShows = (menu: string, words: string): Promise<void> => app.until(`document.querySelector(${JSON.stringify(menu)})?.selectedOptions[0]?.textContent === ${JSON.stringify(words)}`, `the menu ${menu} on ${words}`);

  /** Waits until the menu of the inspector module offers `fresh`, as the reading after the module's commit has it. */
  const freshOffered = (): Promise<void> => app.until(`[...document.querySelector(${JSON.stringify(INSPECTOR)})?.options ?? []].some((each) => each.value === "fresh")`, "the module fresh offered");

  /** Chooses a value in a menu as an option pressed in it does, the keyboard left where it is. */
  const choose = (menu: string, value: string): Promise<unknown> => app.evaluate(`(() => { const menu = document.querySelector(${JSON.stringify(menu)}); menu.value = ${JSON.stringify(value)}; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);

  /** The drawing's caret as its line's text and its place in it, where that line stands on the screen, and the scroll of the lines. */
  const caret = (): Promise<{ line: string | null; at: number; top: number; scroll: number }> =>
    app.evaluate(`(() => { const { anchorNode, anchorOffset } = getSelection(); const line = anchorNode?.parentElement?.closest(".cm-line") ?? null; const before = document.createRange(); if (line !== null) { before.selectNodeContents(line); before.setEnd(anchorNode, anchorOffset); } return { line: line?.textContent ?? null, at: before.toString().length, top: Math.round(line?.getBoundingClientRect().top ?? -1), scroll: document.querySelector("#files .cm-scroller").scrollTop }; })()`);

  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory", "workflows", "team"), { recursive: true });
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), '{ "Workflow": "team" }\n');
    writeFileSync(join(made.repo, TEAM), workflow("team"));
    writeFileSync(join(made.repo, NEEDS), workflow("needs", { inspector: "fresh" }).replace("\n", "\r\n"));
    writeFileSync(join(made.repo, OTHER), "{}\n");
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records and the workflows");
    app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: made.root, OWLERY_RECEIVER_FILE: join(made.base, "received"), OWLERY_RECEIVER_PATH: "/usr/bin:/bin" });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");

    // A second client of the daemon makes the work item with a Claude Code pane, and gives it its branch.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${String(port)}`);
    socket = opened;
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
        if (message.type === "ready") opened.send(JSON.stringify({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Edit a workflow", kind: "claude", cols: 80, rows: 24 }));
        if (message.type === "workItemCreated") resolve(message.workItem);
      });
    });
    createdId = created.id;
    opened.send(JSON.stringify({ type: "renameWorkItem", requestId: 2, id: created.id, title: created.title, branch: true }));
    // The pane's first event ends its silent start, and the end of a turn leaves it working on nothing, so nothing holds the work item.
    pane = await paneListed;
    feed("Stop");
    item = await free;
    await app.until(`document.querySelector('${line()}')`, "the work item's line");
    await viewFiles();
  }, 180_000);

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  // The cases start from the tree of the Files tab, over a free work item, in the window's own size and with every ask of the page sent. A failed case can leave each of these otherwise.
  afterEach(...atRestAfterFailure(() => app, async () => {
    feed("Stop");
    await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 0, mobile: false });
    await app.evaluate(`document.getElementById("in-page")?.remove()`);
    await app.evaluate(`Boolean(window.heldAsks)`).then((holds) => (holds === true ? releaseAsks() : undefined));
    await viewFiles();
  }));

  it("says what the loaders read, then, as a person types a refused model and saves nothing, the loader's own sentence with the key's line alone marked, and clears both at the fix, the keyboard in the drawing throughout (S1, S2)", async () => {
    await open(TEAM);
    await says(READS, false);
    expect((await shown()).marked).toEqual([]);
    const head = git(item.worktree, "rev-parse", "HEAD");
    await caretInModel();
    await app.type(CONTENT, "x");
    const sentence = await refusal(workflow("team").replace('"sonnet"', '"sonnetx"'));
    expect(sentence).toContain('is refused at stages.round.model: it names "sonnetx"');
    await says(sentence, true);
    expect(await shown()).toEqual({ says: sentence, refused: true, waits: false, marked: ['      "model": "sonnetx"'] });
    expect(readFileSync(join(item.worktree, TEAM), "utf8")).toBe(workflow("team"));
    expect(git(item.worktree, "rev-parse", "HEAD")).toBe(head);
    // The key goes to the drawing, which holds the keyboard, with the caret where the typing left it.
    await app.key(CONTENT, BACKSPACE);
    await says(READS, false);
    expect(await shown()).toEqual({ says: READS, refused: false, waits: false, marked: [] });
    await undoAll();
  });

  it("keeps the sentence in sight and the mark on its line while the text changes, as no refusal of the new text, and takes nothing from an answer for an older text (S11)", async () => {
    await open(TEAM);
    await caretInModel();
    await app.type(CONTENT, "x");
    const older = await refusal(workflow("team").replace('"sonnet"', '"sonnetx"'));
    await says(older, true);
    await holdAsks();
    await app.type(CONTENT, "y");
    const between = await refusal(workflow("team").replace('"sonnet"', '"sonnetxy"'));
    await app.until("window.heldAsks.length === 1", "the ask for the text between on its way");
    // A line typed above the marked line moves it, and its mark goes with it.
    await app.key(CONTENT, HOME);
    await app.key(CONTENT, KEYS.Enter);
    expect(await shown()).toEqual({ says: older, refused: false, waits: true, marked: ['      "model": "sonnetxy"'] });
    // The text is put right before the answer to the text between comes.
    await app.key(CONTENT, END);
    await app.key(CONTENT, LEFT);
    await app.key(CONTENT, BACKSPACE);
    await app.key(CONTENT, BACKSPACE);
    // A wait that measures time on purpose: the pause after which the text put right would be asked passes, and that ask waits for the one on its way.
    await pause(4 * DRAFT_PAUSE_MS, "the pause in the typing");
    expect(await app.evaluate("window.heldAsks.length")).toBe(1);
    await releaseAsks();
    await says(READS, false);
    expect((await shown()).marked).toEqual([]);
    // The older sentence, on its way out, and what the loaders read are all the head said.
    expect(await app.evaluate(`[...new Set(window.states.map(([words, refused]) => words + (refused ? " refused" : "")))]`)).toEqual([older, READS]);
    expect(between).not.toBe(older);
    await undoAll();
  });

  it("keeps the lines in sight where they stand as a longer sentence takes more of the head, while the keyboard is in the drawing", async () => {
    await open(TEAM);
    await says(READS, false);
    await caretInModel();
    await holdAsks();
    await app.type(CONTENT, "long ".repeat(80));
    const line = `[...document.querySelectorAll("${CONTENT} .cm-line")].find((each) => each.textContent.includes("long long"))`;
    await app.until(`${line} && window.heldAsks.length === 1`, "the long model typed and its reading asked");
    const before = await app.evaluate<{ line: number; head: number }>(`({ line: ${line}.getBoundingClientRect().top, head: document.querySelector("#files .file-head").offsetHeight })`);
    await releaseAsks();
    await app.until(`document.querySelector("${READING}.refused")`, "the long sentence said");
    const after = await app.evaluate<{ line: number; head: number }>(`({ line: ${line}.getBoundingClientRect().top, head: document.querySelector("#files .file-head").offsetHeight })`);
    expect(after.head).toBeGreaterThan(before.head);
    expect(Math.abs(after.line - before.line)).toBeLessThanOrEqual(1);
    await undoAll();
  });

  it("leaves a syllable composing as the reading comes, says the refusal while it composes and marks the line once the composition has ended", async () => {
    await open(TEAM);
    await says(READS, false);
    await caretInModel();
    await app.evaluate(`(() => { window.order = []; const content = document.querySelector("${CONTENT}"); for (const type of ["compositionstart", "compositionend"]) content.addEventListener(type, () => window.order.push(type)); })()`);
    // A composition is a press of the page as it stands (docs/testing.md *Waits*).
    await app.rawInput("Input.imeSetComposition", { text: "한", selectionStart: 1, selectionEnd: 1 });
    await says(await refusal(workflow("team").replace('"sonnet"', '"sonnet한"')), true);
    expect(await app.evaluate("window.order")).toEqual(["compositionstart"]);
    expect((await shown()).marked).toEqual([]);
    await app.rawInput("Input.insertText", { text: "한" });
    await app.until(`document.querySelector("${MARKED}")`, "the line marked");
    expect((await shown()).marked).toEqual(['      "model": "sonnet한"']);
    expect(await app.evaluate("window.order")).toEqual(["compositionstart", "compositionend"]);
    await undoAll();
  });

  it("keeps saying and marking the refusal of an unsaved text while a session holds the work item, after the tab was left and after a reload of the page (S13, S14)", async () => {
    await open(TEAM);
    await caretInModel();
    await app.type(CONTENT, "x");
    const sentence = await refusal(workflow("team").replace('"sonnet"', '"sonnetx"'));
    await says(sentence, true);
    const refusedShown = { says: sentence, refused: true, waits: false, marked: ['      "model": "sonnetx"'] };
    feed("UserPromptSubmit");
    await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "false"`, "the file read-only");
    await says(sentence, true);
    expect(await shown()).toEqual(refusedShown);
    const menusOff = `(() => { const menus = [...document.querySelectorAll("#files .draft-choices select")]; return menus.length > 1 && new Set(menus.map((menu) => menu.disabled)).size === 1 ? menus[0].disabled : null; })()`;
    await app.until(`${menusOff} === true`, "every menu disabled");
    await menuShows(ROUND_MODEL, "sonnetx (not offered)");
    feed("Stop");
    await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "true"`, "the file taking typing again");
    await app.until(`${menusOff} === false`, "every menu taking a choice again");
    // Another part in front lets the tab's file go, and the tab draws it again as it stood, before a new reading comes.
    await says(sentence, true);
    await holdAsks();
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("${CONTENT}") === null`, "the Files tab let go");
    await app.click("#place-tabs .tab.files .label");
    await app.until("window.heldAsks.length > 0", "the reading asked again");
    await marks('      "model": "sonnetx"');
    expect(await shown()).toEqual(refusedShown);
    await releaseAsks();
    await says(sentence, true);
    // A commit of the branch asks again with the text unsaved (S12).
    await holdAsks();
    git(item.worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: move the head");
    await app.until("window.heldAsks.length > 0", "the reading asked again at the commit");
    await releaseAsks();
    await says(sentence, true);
    // The daemon keeps the text before the page goes, as its lists name it.
    await until(async () => {
      requests += 1;
      const requestId = requests;
      const text = await new Promise<string | null>((resolve) => {
        const take = (event: MessageEvent): void => {
          const sent = JSON.parse(String(event.data)) as ServerMessage;
          if (sent.type !== "unsavedEdit" || sent.requestId !== requestId) return;
          socket?.removeEventListener("message", take);
          resolve(sent.edit?.text ?? null);
        };
        socket?.addEventListener("message", take);
        socket?.send(JSON.stringify({ type: "readUnsavedEdit", requestId, workItemId: item.id }));
      });
      return text?.includes("sonnetx") === true ? true : undefined;
    }, "the daemon keeping the text");
    await app.reload(`["summary-screen", "inbox-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front after the reload");
    await viewFiles();
    await says(sentence, true);
    // The kept text is drawn at the file's top, so the marked line may stand out of sight, where the editor draws no line.
    await marks('      "model": "sonnetx"');
    expect(await shown()).toEqual(refusedShown);
    await app.click(CONTENT);
    await undoAll();
  });

  it("marks the line in a file that takes no typing, and asks again where a commit moves the branch's head, so a module the workflow names is read once a commit holds it (S5, S12)", async () => {
    await open(NEEDS);
    await app.until(`document.querySelector("${READING}.refused")?.textContent.includes("the commit holds no agentory/inspectors/fresh.json")`, "the module refused");
    await marks('  "inspector": "fresh"');
    expect(await app.evaluate(`document.querySelector("${CONTENT}").getAttribute("contenteditable")`)).toBe("false");
    // A read again draws such a file anew, and its mark stands with it before the new reading comes.
    await holdAsks();
    await app.click("#files .files-bar button");
    await app.until("window.heldAsks.length > 0", "the reading asked again");
    await marks('  "inspector": "fresh"');
    // The answer of this ask comes before the commit, so the reading after it is the one the commit's list has the tab ask for.
    const answers = `window.arrived.filter((type) => type === "workflowDraft").length`;
    const answered = await app.evaluate<number>(answers);
    await releaseAsks();
    await app.until(`${answers} > ${String(answered)}`, "the reading asked again answered");
    commitFresh();
    // The case ends once the list of its commit came, since the next case moves the folder away and the list would reach it there (#1225).
    await app.until(`[...document.querySelectorAll("#view-detail section.commits .commit > .open .subject")].some((subject) => subject.textContent === "feat: add the module fresh")`, "the list of the commit");
    await says(READS.replace("owl-chain", "fresh"), false);
    expect((await shown()).marked).toEqual([]);
  });

  it("says why no reading was made where the daemon refuses the ask, as no refusal of the text and with no line marked (S16)", async () => {
    await open(TEAM);
    await caretInModel();
    await app.type(CONTENT, "x");
    await says(await refusal(workflow("team").replace('"sonnet"', '"sonnetx"')), true);
    // The folder goes once the text is typed and its ask is held, since the daemon's next list holds the file read-only while the folder is gone, and a drawing held so takes no letter.
    await holdAsks();
    await app.type(CONTENT, "y");
    await app.until("window.heldAsks.length > 0", "the reading asked");
    renameSync(item.worktree, `${item.worktree}.away`);
    try {
      await releaseAsks();
      await says(`The worktree ${item.worktree} is gone, so Owlery cannot read its changes.`, false);
      expect((await shown()).marked).toEqual([]);
      await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "false"`, "the file held read-only, its folder gone");
    } finally {
      renameSync(`${item.worktree}.away`, item.worktree);
    }
    // The refused reading is made again once the lists no longer say that the folder is gone, though the text stands as it was asked (#1910).
    await says(await refusal(workflow("team").replace('"sonnet"', '"sonnetxy"')), true);
    // The daemon tells no one of the folder's return before its next read. The drawing held the keyboard meanwhile, so the keys go on in it with no press (#1910).
    await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "true"`, "the file taking typing again");
    await undoAll();
    // The tab reads its folders again once the lists no longer say that the folder is gone, so a tree refused meanwhile is listed again.
    await app.until(`document.querySelector('#files .tree-row[data-path="${TEAM}"]')`, "the tree listed again");
    await says(READS, false);
  });

  it("asks again for a reading whose refusal comes once the worktree's folder is back, where the ask went out before the lists told that it was gone, and asks once after each refusal, and only where what holds the work item changed since the ask, while the refusals keep coming (#1910, T2)", async () => {
    await open(TEAM);
    await caretInModel();
    const gone = `The worktree ${item.worktree} is gone, so Owlery cannot read its changes.`;
    const reads = new KeptReads(app);
    await reads.keep();
    await app.type(CONTENT, "x");
    await reads.wait(1);
    const asks = [`readWorkflowDraft ${TEAM}`];
    // The ask is on its way since before the folder went, and the lists tell of its going and of its return.
    renameSync(item.worktree, `${item.worktree}.away`);
    try {
      await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "false"`, "the file held read-only, its folder gone");
    } finally {
      renameSync(`${item.worktree}.away`, item.worktree);
    }
    await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "true"`, "the file taking typing again");
    expect(await reads.asks()).toEqual(asks);
    expect(await reads.refuse(gone)).toEqual(asks);
    // The reason goes on changing while the ask is on its way: one ask follows each refusal, however often it changed, and none a refusal it did not change under.
    expect(await reads.told("one reason")).toEqual(asks);
    expect(await reads.told(null)).toEqual(asks);
    expect(await reads.refuse(gone)).toEqual(asks);
    expect(await reads.refuse(gone)).toEqual([]);
    expect(await reads.told(null)).toEqual([]);
    expect(await reads.told("one reason")).toEqual(asks);
    // The reason changes under the last ask too, whose answer is a reading, so none follows it.
    expect(await reads.told(null)).toEqual(asks);
    const drafts = await reads.drafts();
    await reads.letGo();
    await says(await refusal(workflow("team").replace('"sonnet"', '"sonnetx"')), true);
    expect(await reads.drafts()).toBe(drafts);
    await undoAll();
    await says(READS, false);
  });

  it("saves and commits a refused text as any file's, and goes on saying the refusal of the saved text (S17)", async () => {
    await open(TEAM);
    await caretInModel();
    await app.type(CONTENT, "x");
    const text = workflow("team").replace('"sonnet"', '"sonnetx"');
    const sentence = await refusal(text);
    await says(sentence, true);
    await app.click("#files .file-head .save-message");
    await app.type("#files .file-head .save-message", "feat: run the round on another model");
    await app.click("#files .file-head button.save");
    await app.until(`document.querySelector("#files .file-said")?.textContent.startsWith("Saved and committed") && !document.querySelector("${UNSAVED}")`, "the save committed");
    expect(git(item.worktree, "show", `HEAD:${TEAM}`)).toBe(text);
    await says(sentence, true);
    expect(await shown()).toEqual({ says: sentence, refused: true, waits: false, marked: ['      "model": "sonnetx"'] });
  });

  it("puts a refused model right from the keyboard alone, the value chosen in its menu, undone, done again and saved with a message, and the commit holds the file with that value changed and nothing else (S18, S19)", async () => {
    commitRoundOn("sonnetx");
    await open(TEAM);
    const before = readFileSync(join(item.worktree, TEAM), "utf8");
    expect(before).toContain('"model": "sonnetx"');
    await menuShows(ROUND_MODEL, "sonnetx (not offered)");
    await caretInModel('      "model": "sonnetx"');
    const stands = await caret();
    // From the drawing the keyboard goes back through the menus, in the order of the rows.
    const passed: string[] = [];
    await until(async () => {
      await app.key(":focus", SHIFT_TAB);
      const label = await app.evaluate<string>(`document.activeElement.getAttribute("aria-label")`);
      passed.push(label);
      return label === "The model of the stage round" ? true : undefined;
    }, "the keyboard on the menu of the round's model");
    const labels = await app.evaluate<string[]>(`[...document.querySelectorAll("#files .draft-choices select")].map((menu) => menu.getAttribute("aria-label"))`);
    expect(passed).toEqual(labels.slice(labels.indexOf("The model of the stage round")).reverse());
    expect(labels.at(-1)).toBe("The inspector module");
    await app.key(ROUND_MODEL, HAIKU);
    await says(READS, false);
    await menuShows(ROUND_MODEL, "haiku");
    expect((await shown()).marked).toEqual([]);
    expect((await caret()).scroll).toBe(stands.scroll);
    expect(readFileSync(join(item.worktree, TEAM), "utf8")).toBe(before);
    await app.key(ROUND_MODEL, UNDO);
    await app.until(`document.querySelector("${UNSAVED}") === null`, "the choice undone in one step");
    await menuShows(ROUND_MODEL, "sonnetx (not offered)");
    await app.key(ROUND_MODEL, { ...UNDO, modifiers: 12 });
    await menuShows(ROUND_MODEL, "haiku");
    await app.key(ROUND_MODEL, SAVE_KEY);
    await app.type("#files .file-head .save-message", "fix: run the round on a model the loaders read");
    const head = git(item.worktree, "rev-parse", "HEAD").trim();
    await app.key("#files .file-head .save-message", { ...KEYS.Enter, modifiers: 4 });
    await app.until(`document.querySelector("#files .file-said")?.textContent.startsWith("Saved and committed") && !document.querySelector("${UNSAVED}")`, "the save committed");
    expect(git(item.worktree, "show", `HEAD:${TEAM}`)).toBe(before.replace('"sonnetx"', '"haiku"'));
    expect(git(item.worktree, "diff", "--name-only", head, "HEAD").trim()).toBe(TEAM);
    expect(git(item.worktree, "rev-parse", "HEAD~1").trim()).toBe(head);
    await says(READS, false);
  });

  it("writes a choice into an unsaved text as one step of its own, with the caret and the lines in sight where they stand, and offers no menu while the text holds no JSON (S18, S20)", async () => {
    commitRoundOn("haiku");
    await open(TEAM);
    await caretInModel('      "model": "haiku"');
    await app.type(CONTENT, "x");
    const sentence = await refusal(readFileSync(join(item.worktree, TEAM), "utf8").replace('"haiku"', '"haikux"'));
    await says(sentence, true);
    await menuShows(ROUND_MODEL, "haikux (not offered)");
    const stands = await caret();
    // Two choices of one menu, the second at once after the first, are two steps.
    await choose(BUILD_MODEL, "sonnet");
    await choose(BUILD_MODEL, "fable");
    await says(sentence, true);
    await menuShows(BUILD_MODEL, "fable");
    expect(await caret()).toEqual(stands);
    await choose(ROUND_MODEL, "opus");
    await says(READS, false);
    // The caret stood inside the value written over, before its last quote.
    // The lines stay where they stand on the screen as the shorter sentence leaves them more room.
    const after = await caret();
    expect({ line: after.line, at: after.at }).toEqual({ line: '      "model": "opus"', at: '      "model": "opus'.length });
    expect(Math.abs(after.top - stands.top)).toBeLessThanOrEqual(1);
    await app.key(CONTENT, UNDO);
    await menuShows(ROUND_MODEL, "haikux (not offered)");
    await menuShows(BUILD_MODEL, "fable");
    await app.key(CONTENT, UNDO);
    await menuShows(BUILD_MODEL, "sonnet");
    await app.key(CONTENT, UNDO);
    await menuShows(BUILD_MODEL, "opus");
    await menuShows(ROUND_MODEL, "haikux (not offered)");
    // A menu stands on through the pause in the typing, and a choice in it writes nothing into a text that by then holds no JSON. The choice is made as soon as the drawing took what was typed, which it reads from the same change of the page.
    const text = `document.querySelector("${CONTENT}").textContent`;
    // A wait that measures time on purpose: a choice that wrote would show in the text at once, and nothing else says that it wrote nothing.
    const [typed, chosen] = await app.evaluate<[string, string]>(`(async () => { const taken = new Promise((done) => new MutationObserver((_changes, seen) => { seen.disconnect(); done(); }).observe(document.querySelector("${CONTENT}"), { childList: true, characterData: true, subtree: true })); document.execCommand("insertText", false, '"'); await taken; const typed = ${text}; const menu = document.querySelector(${JSON.stringify(BUILD_MODEL)}); menu.value = "fable"; menu.dispatchEvent(new Event("change")); await new Promise((done) => setTimeout(done, 20)); return [typed, ${text}]; })()`);
    expect(typed).toContain('"haikux""');
    expect(chosen).toBe(typed);
    // The text back as it was before the pause runs out, the menu goes back to it too.
    await app.key(CONTENT, UNDO);
    await menuShows(BUILD_MODEL, "opus");
    await app.type(CONTENT, '"');
    await app.until(`document.querySelectorAll("#files .draft-choices select").length === 0 && document.querySelector("#files .draft-choices").textContent.endsWith("once the text holds JSON.")`, "the sentence in the menus' place");
    // The rows of menus that come back take more of the head, and the line being typed keeps its place on the screen.
    const low = (await caret()).top;
    await app.key(CONTENT, UNDO);
    await menuShows(ROUND_MODEL, "haikux (not offered)");
    expect(Math.abs((await caret()).top - low)).toBeLessThanOrEqual(1);
    await undoAll();
    await menuShows(ROUND_MODEL, "haiku");
  });

  it("writes a choice made while a syllable composes, and leaves the syllable in the text with the keyboard in the drawing (S22)", async () => {
    commitRoundOn("haiku");
    commitFresh();
    await open(TEAM);
    await freshOffered();
    await caretInModel('      "model": "haiku"');
    await app.rawInput("Input.imeSetComposition", { text: "한", selectionStart: 1, selectionEnd: 1 });
    await choose(INSPECTOR, "fresh");
    await menuShows(INSPECTOR, "fresh");
    await menuShows(ROUND_MODEL, "haiku한 (not offered)");
    expect(await app.evaluate(`document.querySelector("${CONTENT}").contains(document.activeElement)`)).toBe(true);
    await app.type(CONTENT, "글");
    await menuShows(ROUND_MODEL, "haiku한글 (not offered)");
    await undoAll();
    await menuShows(INSPECTOR, "owl-chain");
  });

  it("keeps an open menu and the press that opened it through a commit of the branch, whose new module the menu offers once it closed, and takes the choice made meanwhile (S12, S18, S21)", async () => {
    commitFresh();
    await open(TEAM);
    await freshOffered();
    await says(READS, false);
    await app.evaluate(`(() => { const form = document.createElement("style"); form.id = "in-page"; form.textContent = "#files .draft-choices select, #files .draft-choices select::picker(select) { appearance: base-select; }"; document.head.append(form); document.querySelector(${JSON.stringify(INSPECTOR)}).kept = true; })()`);
    const standing = `(() => { const menu = document.querySelector(${JSON.stringify(INSPECTOR)}); return { kept: menu.kept === true, open: menu.matches(":open"), offers: [...menu.options].map((each) => each.value), keyboard: menu.contains(document.activeElement) }; })()`;
    const before = { kept: true, open: true, offers: ["owl-chain", "fresh"], keyboard: true };
    // The open menu gives the keyboard to its chosen option, and gives it back as it closes.
    // The page's socket is heard from its next message on, which "Refresh" sends.
    await holdAsks();
    await releaseAsks();
    await app.click("#files .files-bar button");
    await app.until(`window.arrived?.includes("workflowDraft")`, "the file read again");
    const press = await app.press(INSPECTOR);
    await app.until(`document.querySelector(${JSON.stringify(INSPECTOR)}).matches(":open")`, "the menu open");
    await app.evaluate("window.arrived.splice(0)");
    const module = readFileSync(join(item.worktree, "agentory", "inspectors", "fresh.json"), "utf8");
    writeFileSync(join(item.worktree, "agentory", "inspectors", "other.json"), module.replace('"fresh"', '"other"'));
    git(item.worktree, "add", "--all");
    git(item.worktree, "commit", "--quiet", "-m", "feat: add the module other");
    await app.until(`window.arrived.includes("inbox")`, "the lists with the moved head");
    expect(await app.evaluate(standing)).toEqual(before);
    await press.release();
    await app.until(`window.arrived.includes("worktreeFile")`, "the read of the file after the commit");
    // A wait that measures time on purpose: the draw the read asked for comes no later than a few of its asks for the menu's end.
    await pause(5 * MENU_ASK_MS, "the asks for the menu's end");
    expect(await app.evaluate(standing)).toEqual(before);
    await app.key(":focus", KEYS.ArrowDown);
    await app.key(":focus", KEYS.Enter);
    await app.until(`document.querySelector(${JSON.stringify(INSPECTOR)}).options.length === 3`, "the new module offered");
    expect(await app.evaluate(standing)).toEqual({ kept: true, open: false, offers: ["owl-chain", "fresh", "other"], keyboard: true });
    await menuShows(INSPECTOR, "fresh");
    await says(READS.replace("owl-chain", "fresh"), false);
    // A session that takes the work item while a menu stands open leaves it open, and a choice in it writes nothing. The menu waits for no reading to be disabled.
    await holdAsks();
    await app.click(INSPECTOR);
    await app.until(`document.querySelector(${JSON.stringify(INSPECTOR)}).matches(":open")`, "the menu open again");
    feed("UserPromptSubmit");
    await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "false"`, "the file read-only");
    expect(await app.evaluate(`document.querySelector(${JSON.stringify(INSPECTOR)}).matches(":open:enabled")`)).toBe(true);
    await app.key(":focus", KEYS.ArrowDown);
    await app.key(":focus", KEYS.Enter);
    await app.until(`document.querySelector(${JSON.stringify(INSPECTOR)}).disabled`, "the menu disabled");
    await releaseAsks();
    await menuShows(INSPECTOR, "fresh");
    expect(await app.evaluate(`document.querySelector("${CONTENT}").textContent.includes('"other"')`)).toBe(false);
    feed("Stop");
    await app.until(`document.querySelector(${JSON.stringify(INSPECTOR)}).disabled === false`, "the menu taking a choice again");
    await app.evaluate(`document.querySelector(${JSON.stringify(INSPECTOR)}).focus()`);
    await app.evaluate(`document.getElementById("in-page").remove()`);
    await app.key(INSPECTOR, UNDO);
    await app.until(`document.querySelector("${UNSAVED}") === null`, "the choice undone");
    // The head is drawn again at the next commit, since nothing is unsaved, and the keyboard stays on its menu.
    await app.evaluate(`document.querySelector("#files .file-head").old = true`);
    git(item.worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: move the head again");
    await app.until(`document.querySelector("#files .file-head").old !== true`, "the head drawn again");
    expect(await app.evaluate(standing)).toEqual({ kept: true, open: false, offers: ["owl-chain", "fresh", "other"], keyboard: true });
  });

  it("keeps the keyboard on a menu where a commit changes the file, which is then drawn anew", async () => {
    await open(TEAM);
    await app.until(`document.querySelector(${JSON.stringify(ROUND_MODEL)})`, "the menus drawn");
    await app.evaluate(`(() => { document.querySelector(${JSON.stringify(ROUND_MODEL)}).focus(); document.querySelector("${CONTENT}").old = true; })()`);
    writeFileSync(join(item.worktree, TEAM), readFileSync(join(item.worktree, TEAM), "utf8").replace(/\n$/u, "\n\n"));
    git(item.worktree, "commit", "--quiet", "-am", "chore: end the file with an empty line");
    await app.until(`document.querySelector("${CONTENT}") && document.querySelector("${CONTENT}").old !== true && document.querySelector(${JSON.stringify(ROUND_MODEL)})`, "the file drawn anew");
    expect(await app.evaluate(`document.activeElement === document.querySelector(${JSON.stringify(ROUND_MODEL)})`)).toBe(true);
  });

  it("keeps an open menu where the daemon refuses a read of the file, and says the refusal in the file's place once the menu closed (S16, S21)", async () => {
    await open(TEAM);
    await says(READS, false);
    await app.evaluate(`(() => { const form = document.createElement("style"); form.id = "in-page"; form.textContent = "#files .draft-choices select, #files .draft-choices select::picker(select) { appearance: base-select; }"; document.head.append(form); })()`);
    await holdAsks();
    await releaseAsks();
    await app.click(INSPECTOR);
    const stands = `document.querySelector(${JSON.stringify(INSPECTOR)})?.matches(":open") === true && document.querySelector("#files .file-refused") === null`;
    await app.until(stands, "the menu open");
    renameSync(item.worktree, `${item.worktree}.away`);
    try {
      // "Refresh" with no pointer, since a press outside the menu closes it.
      await app.evaluate(`document.querySelector("#files .files-bar button").click()`);
      await app.until(`window.arrived?.includes("file refused")`, "the refusal of the read");
      // A wait that measures time on purpose: the draw the refusal asked for comes no later than a few of its asks for the menu's end.
      await pause(5 * MENU_ASK_MS, "the asks for the menu's end");
      expect(await app.evaluate(stands)).toBe(true);
      await app.key(":focus", KEYS.Escape);
      await app.until(`document.querySelector("#files .file-refused")?.textContent.includes("is gone") && document.querySelector(${JSON.stringify(INSPECTOR)}) === null`, "the refusal in the file's place");
    } finally {
      renameSync(`${item.worktree}.away`, item.worktree);
      await app.evaluate(`document.getElementById("in-page").remove()`);
    }
    await app.click("#files .files-bar button");
    await says(READS, false);
    // The refusal emptied the tree, whose folders are listed again one after another.
    await app.until(`document.querySelector('#files .tree-row[data-path="${TEAM}"]')`, "the tree listed again");
  });

  it("holds no reading in the head of a file that is no workflow file and no module file (S8)", async () => {
    await open(OTHER);
    await app.until(`document.querySelector("${CONTENT} .cm-line")?.textContent === "{}" && document.querySelector("${CONTENT}").getAttribute("contenteditable") === "true"`, "the file drawn, taking typing");
    expect((await shown()).says).toBeNull();
  });

  /** What the head says of the work items a save changes, once it is `sentence`. */
  const savesSay = (sentence: string): Promise<void> => app.until(`document.querySelector("${SAVES}")?.textContent === ${JSON.stringify(sentence)}`, `the head saying ${JSON.stringify(sentence)} of a save`);
  /** Presses "Open file" on the fact of the view that is the worktree's file at `path`, and waits for its text drawn. */
  const openFact = async (path: string): Promise<void> => {
    await app.click(`#view-fact-list button[title="Open ${path} in the Files tab"]`);
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(path)} && document.querySelector("${CONTENT} .cm-line")`, `${path} drawn from its fact`);
  };
  let second: WorkItem | undefined;
  /** The second work item of the repository, cut from the base, which chooses the same workflow, made at the first call. Its title is long, and is shown as it is written. */
  const secondItem = async (): Promise<WorkItem> => {
    second ??= await new Promise<WorkItem>((resolve) => {
      const take = (event: MessageEvent): void => {
        const sent = JSON.parse(String(event.data)) as ServerMessage;
        if (sent.type !== "workItemCreated") return;
        socket?.removeEventListener("message", take);
        resolve(sent.workItem);
      };
      socket?.addEventListener("message", take);
      requests += 1;
      socket?.send(JSON.stringify({ type: "createWorkItem", requestId: requests, repo: made.repo, title: `Run the \`round\` twice${" and once more".repeat(40)}`, cols: 80, rows: 24 }));
    });
    return second;
  };
  const facts = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("#view-fact-list dt")].map((term) => term.textContent + ": " + (term.nextElementSibling.querySelector(".fact-name")?.textContent ?? term.nextElementSibling.textContent) + (term.nextElementSibling.querySelector("button.quiet") ? ", " + term.nextElementSibling.querySelector("button.quiet").textContent : ""))`);

  it("opens the work item's workflow from the view's fact, names the work item a save changes and a second whose own branch chooses the file, and the save commits the one path on the first's branch alone (S23, S25, S28)", async () => {
    commitRoundOn("haiku");
    expect(await facts()).toEqual(expect.arrayContaining(["Workflow: team, Open file", "Inspector module: owl-chain"]));
    await openFact(TEAM);
    const own = "A save changes this work item, at its next step.";
    await savesSay(own);
    await caretInModel('      "model": "haiku"');
    const stands = await caret();
    const second = await secondItem();
    await savesSay(`${own} Until a commit of the file reaches its branch through its base, "${second.title}" reads what its own branch holds.`);
    // The line being typed keeps its place on the screen as the head says more.
    expect(Math.abs((await caret()).top - stands.top)).toBeLessThanOrEqual(1);
    // However much the head says of other work items, it takes under four lines for it, which scroll, and in a low window the head scrolls and leaves the text room.
    const room = `(() => { const says = document.querySelector("${SAVES} .draft-saves-says"); const head = document.querySelector("#files .file-head"); return { lines: says.clientHeight / parseFloat(getComputedStyle(says).lineHeight), cut: says.scrollHeight > says.clientHeight, headCut: head.scrollHeight > head.clientHeight, share: document.querySelector("#files .file-text").offsetHeight / document.querySelector("#files .file-shown").offsetHeight }; })()`;
    const whole = await app.evaluate<{ lines: number; cut: boolean; headCut: boolean }>(room);
    expect(whole).toMatchObject({ cut: true, headCut: false });
    expect(whole.lines).toBeLessThan(4);
    await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 500, deviceScaleFactor: 0, mobile: false });
    await app.until(`${room}.headCut`, "the head scrolling in a low window");
    expect((await app.evaluate<{ share: number }>(room)).share).toBeGreaterThan(0.3);
    await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 0, mobile: false });
    await app.until(`!${room}.headCut`, "the head whole again");
    const before = { head: git(item.worktree, "rev-parse", "HEAD").trim(), second: git(second.worktree, "rev-parse", "HEAD").trim(), text: readFileSync(join(item.worktree, TEAM), "utf8") };
    await choose(BUILD_MODEL, "sonnet");
    await app.until(`document.querySelector("${UNSAVED}") !== null`, "the choice unsaved");
    await app.click("#files .file-head .save-message");
    await app.type("#files .file-head .save-message", "feat: build on another model");
    await app.click("#files .file-head button.save");
    await app.until(`document.querySelector("#files .file-said")?.textContent.startsWith("Saved and committed") && !document.querySelector("${UNSAVED}")`, "the save committed");
    expect(git(item.worktree, "rev-parse", "HEAD~1").trim()).toBe(before.head);
    expect(git(item.worktree, "diff", "--name-only", before.head, "HEAD").trim()).toBe(TEAM);
    expect(git(item.worktree, "show", `HEAD:${TEAM}`)).not.toBe(before.text);
    expect(git(second.worktree, "rev-parse", "HEAD").trim()).toBe(before.second);
    expect(git(second.worktree, "show", `HEAD:${TEAM}`)).toBe(workflow("team"));
    expect(git(second.worktree, "status", "--porcelain")).toBe("");
    // A workflow file the work item does not run, and one whose save commits nothing.
    await open(NEEDS);
    await savesSay("A save changes no work item now: this one runs team, and each work item reads its own branch.");
    const untracked = "agentory/workflows/untracked.json";
    writeFileSync(join(item.worktree, untracked), workflow("untracked"));
    await app.click("#files .files-bar button");
    await app.until(`document.querySelector('#files .tree-row[data-path="${untracked}"]')`, "the untracked workflow file listed");
    await open(untracked);
    await savesSay("A save commits nothing here, so it changes no work item until the file is committed.");
    await open(OTHER);
    expect(await app.evaluate(`document.querySelector("${SAVES}")`)).toBeNull();
  });

  it("keeps, in a low window, the head's scroll and that of the titles through a commit of the branch, and the menu that holds the keyboard where it stood in the head as a commit changes the file and the head says more above it", async () => {
    commitRoundOn("haiku");
    await secondItem();
    // Opened from the Changes tab, the head says where the file differs from the one its line was read of.
    await app.click("#place-tabs .tab.changes .label");
    const opens = `#changes [data-path="${TEAM}"] button[title="Open ${TEAM} in the Files tab"]`;
    await app.until(`document.querySelector(${JSON.stringify(opens)})`, "the file among the branch's changes");
    await app.evaluate(`document.querySelector(${JSON.stringify(opens)}).scrollIntoView({ block: "center" })`);
    await app.click(opens);
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(TEAM)} && document.querySelector(${JSON.stringify(BUILD_MODEL)})`, "the file drawn from the Changes tab with its menus");
    await says(READS, false);
    await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 420, deviceScaleFactor: 0, mobile: false });
    const at = (menu: string): Promise<{ scroll: number; titles: number; top: number; whole: boolean; keyboard: boolean }> =>
      app.evaluate(`(() => { const head = document.querySelector("#files .file-head"); const menu = document.querySelector(${JSON.stringify(menu)}); const box = head.getBoundingClientRect(); const own = menu.getBoundingClientRect(); return { scroll: head.scrollTop, titles: head.querySelector(".draft-saves-says").scrollTop, top: own.top - box.top, whole: own.top >= box.top - 1 && own.bottom <= box.bottom + 1, keyboard: document.activeElement === menu }; })()`);
    /** Puts the keyboard on a menu, brings the menu to the head's `edge` and scrolls the titles. */
    const standOn = async (menu: string, edge: "start" | "end"): Promise<void> => {
      await app.evaluate(`(() => { const menu = document.querySelector(${JSON.stringify(menu)}); menu.focus(); menu.scrollIntoView({ block: "${edge}" }); document.querySelector("${SAVES} .draft-saves-says").scrollTop = 9; document.querySelector("#files .file-head").old = true; })()`);
    };
    const drawnAgain = `document.querySelector("#files .file-head").old !== true && document.querySelector("${SAVES} .draft-saves-says")`;
    try {
      await app.until(`(() => { const head = document.querySelector("#files .file-head"); return head.scrollHeight > head.clientHeight; })()`, "the head scrolling in a low window");
      await standOn(INSPECTOR, "end");
      const before = await at(INSPECTOR);
      expect(before).toMatchObject({ titles: 9, whole: true, keyboard: true });
      expect(before.scroll).toBeGreaterThan(0);
      git(item.worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: move the head in a low window");
      await app.until(drawnAgain, "the head drawn again");
      expect(await at(INSPECTOR)).toEqual(before);
      // With the keyboard on nothing of the head, the head keeps its scroll too.
      await app.evaluate(`(() => { document.activeElement.blur(); document.querySelector("#files .file-head").old = true; })()`);
      git(item.worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: move the head in a low window again");
      await app.until(drawnAgain, "the head drawn again");
      expect(await at(INSPECTOR)).toEqual({ ...before, keyboard: false });
      await standOn(ROUND_MODEL, "end");
      const stood = await at(ROUND_MODEL);
      expect(stood).toMatchObject({ whole: true, keyboard: true });
      expect(await app.evaluate(`document.querySelector("#files .file-differs")`)).toBeNull();
      writeFileSync(join(item.worktree, TEAM), `${readFileSync(join(item.worktree, TEAM), "utf8")}\n`);
      git(item.worktree, "commit", "--quiet", "-am", "chore: end the file with one more empty line");
      await app.until(`${drawnAgain} && document.querySelector("#files .file-differs")`, "the changed file drawn, with where it differs said");
      const stands = await at(ROUND_MODEL);
      expect(stands).toMatchObject({ whole: true, keyboard: true });
      expect(stands.scroll).toBeGreaterThan(stood.scroll);
      expect(Math.abs(stands.top - stood.top)).toBeLessThanOrEqual(1);
      // Another file's head starts at its top.
      await open(NEEDS);
      await app.until(`document.querySelector(${JSON.stringify(ROUND_MODEL)})`, "the other file's menus");
      expect(await app.evaluate(`(() => { const head = document.querySelector("#files .file-head"); return [head.scrollHeight > head.clientHeight, head.scrollTop]; })()`)).toEqual([true, 0]);
    } finally {
      await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 0, mobile: false });
    }
  });

  it("keeps the keyboard on a fact's \"Open file\" through the lists the daemon sends, which draw the facts anew", async () => {
    const button = `#view-fact-list button[title="Open ${TEAM} in the Files tab"]`;
    await app.evaluate(`(() => { const button = document.querySelector(${JSON.stringify(button)}); button.old = true; button.focus(); })()`);
    git(item.worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: move the head under a fact");
    await app.until(`document.querySelector(${JSON.stringify(button)}).old !== true`, "the facts drawn anew");
    expect(await app.evaluate(`document.activeElement === document.querySelector(${JSON.stringify(button)})`)).toBe(true);
  });

  it("opens a refused workflow from the fact with its marked line in sight at the first reading, which no later reading brings back, and says of the module the work item is inspected under what a commit of it stops (S26, S28)", async () => {
    commitFresh();
    commitRoundOn("haiku");
    const text = readFileSync(join(item.worktree, TEAM), "utf8").replace('"model": "haiku"', '"model": "sonnetx"').replace('"inspector": "owl-chain"', '"inspector": "fresh"');
    writeFileSync(join(item.worktree, TEAM), text);
    git(item.worktree, "add", TEAM);
    git(item.worktree, "commit", "--quiet", "-m", "chore: name the module fresh and a model the loaders refuse");
    // The loaders refuse the file, and the facts name it and its module all the same.
    await app.until(`document.querySelector('#view-fact-list button[title="Open agentory/inspectors/fresh.json in the Files tab"]')`, "the module's fact");
    const marked = '      "model": "sonnetx"';
    const inSight = `(() => { const line = document.querySelector("${MARKED}")?.getBoundingClientRect(); const box = document.querySelector("#files .cm-scroller").getBoundingClientRect(); return Boolean(line) && line.top >= box.top && line.bottom <= box.bottom; })()`;
    await openFact(TEAM);
    await app.until(inSight, "the marked line in sight");
    expect((await shown()).marked).toEqual([marked]);
    // The person goes back to the top, and a reading after a commit leaves the text there.
    const scroller = `document.querySelector("#files .cm-scroller")`;
    expect(await app.evaluate<number>(`${scroller}.scrollTop`)).toBeGreaterThan(0);
    await app.evaluate(`${scroller}.scrollTop = 0`);
    await holdAsks();
    git(item.worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: move the head once more");
    await app.until("window.heldAsks.length > 0", "the reading asked again");
    await app.evaluate("window.arrived.splice(0)");
    await releaseAsks();
    await app.until(`window.arrived.includes("workflowDraft")`, "the later reading");
    await app.until(`document.querySelector("${READING}").getAttribute("aria-busy") === "false"`, "the later reading said");
    expect(await app.evaluate<number>(`${scroller}.scrollTop`)).toBe(0);
    await openFact("agentory/inspectors/fresh.json");
    await savesSay("A save changes this work item, at its next step.A commit of this branch that changes the module stops this work item's broad gate and inspection until the change merges through another branch.");
  });
});
