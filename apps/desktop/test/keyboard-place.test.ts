// layer: app
// Where the keyboard stands once the window has drawn a place again (#1538,
// #1855), on the real path but for GitHub itself. A case puts the keyboard on
// a control, has the window draw a place again, as by the sidebar's refresh, a
// commit or a second client of the daemon, and reads where the keyboard is
// then.
// The app starts with two repositories in the run folder's
// `repositories.json`, the second hidden from the sidebar. The first holds
// three work items whose chain stopped and an archived one, and its clone's
// shared git folder keeps the records of two failed gate runs, so the inbox
// holds a failing case. The daemon's `gh` is a stand-in that answers the
// reads of the drafts and of the runs at the tags with files of the case's,
// and the program `OWLERY_OPENER` names notes each address the window opens.
// The look of the run folder holds no work item, so the summary lists each
// one that is not archived.
// The case of the view commits on the branch of the first work item, whose
// view it opens: the records of a chain that cleared it, an issue and a file.
// The case after it opens that file in the Files tab and commits changes of
// it. The Accounts dialog lists an account of the run folder's `accounts.json`
// beside the system's.
// The cases share one app and run in the order they stand in. The later ones
// change the default account, and the last two archive work items, through a
// second client of the daemon, which leaves the keyboard of the window where
// it is.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { keep } from "../scripts/kept-failures.mjs";
import { WORKFLOW, workflowText } from "../src/daemon/records-place";
import { Channel, type UpdateState } from "../src/shared/ipc";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { commitClearedAfterAFix } from "./chain-roles";
import { issueText } from "./daemon-archive-cases";
import { draftsText, releaseNode, suiteNode, tagNode, tagsText } from "./github-stand-in";
import { expectInPlace, readingNow } from "./reading-place";
import { pressRefresh } from "./refresh-press";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const HOUR = 3_600_000;
const ago = (ms: number): string => new Date(Date.now() - ms).toISOString();
/** The address of the page of the draft whose tag is `tag`. */
const page = (tag: string): string => `https://github.com/case-owner/project/releases/tag/untagged-${tag}`;
const RUN = "https://github.com/case-owner/project/actions/runs/91";

const SIDEBAR_LINE = (id: number): string => `#repositories button[data-work-item="${String(id)}"]`;
const LINE = (id: number): string => `#inbox-lines button.line[data-work-item="${String(id)}"]`;
const DRAFT = (tag: string): string => `#inbox-lines button.draft[data-draft="${page(tag)}"]`;
const PUBLISH = (tag: string): string => `#inbox-lines .draft-item:has([data-draft="${page(tag)}"]) button.publish`;
const FAILED_TAG = `#inbox-lines button.failed-tag[data-run="${RUN}"]`;
const COPY = "#inbox-lines button.copy-issue";
const SEARCH = "#search-field";
/** The file of the first work item's branch the view's cases open. */
const NOTES = "notes.txt";

describe("the keyboard over a draw of the window in the built app", () => {
  let app: BuiltApp;
  let first: ReturnType<typeof temporaryRepository>;
  let second: ReturnType<typeof temporaryRepository>;
  let openedFile: string;

  const opened = (): string[] => {
    try {
      return readFileSync(openedFile, "utf8").split("\n").filter((line) => line !== "");
    } catch {
      return [];
    }
  };
  /** The drafts the stand-in `gh` answers with, each by its tag, the first the newest. */
  const drafts = (...tags: string[]): void => writeFileSync(join(first.base, "drafts.out"), draftsText("ADMIN", tags.map((tag, index) => releaseNode(tag, ago((index + 1) * HOUR), { url: page(tag) }))));

  /** Puts the keyboard on the control `selector` finds, and keeps that element in the page to tell it from the one a draw puts in its place. */
  async function hold(selector: string): Promise<void> {
    await app.evaluate(`(() => { window.__held = document.querySelector(${JSON.stringify(selector)}); window.__held.focus(); })()`);
    expect(await on(selector), `the keyboard on ${selector} before the draw`).toBe(true);
  }
  /** Whether the element that has the keyboard is the one `selector` finds. */
  const on = (selector: string): Promise<boolean> => app.evaluate(`document.activeElement === document.querySelector(${JSON.stringify(selector)})`);
  /** What has the keyboard, in words a failure can show. */
  const keyboardOn = (): Promise<string> => app.evaluate(`document.activeElement === document.body ? "the page" : document.activeElement.dataset.keyboard ?? document.activeElement.id`);
  /** Waits until the element `hold` kept has left the page. */
  const drawn = (): Promise<void> => app.until(`!window.__held.isConnected`, "the control drawn anew");
  /** Has the daemon read again and send its lists, which draws every place of them, with the keyboard left alone. */
  async function redraw(): Promise<void> {
    await pressRefresh(app, "page");
    await drawn();
  }
  /** Runs `script` in the page once the next draw of the lines `of` names, by their element's id, has put its elements in, before that draw ends. */
  const atTheDraw = (script: string, of = "inbox-lines"): Promise<void> =>
    app.evaluate(`(() => { const lines = document.getElementById("${of}"); lines.replaceChildren = (...nodes) => { delete lines.replaceChildren; lines.replaceChildren(...nodes); ${script} }; })()`);
  /** Types a query into the search as the window hears it, with the keyboard left alone. */
  const search = (query: string): Promise<void> => app.evaluate(`(() => { const field = document.querySelector("${SEARCH}"); field.value = ${JSON.stringify(query)}; field.dispatchEvent(new Event("input")); })()`);

  /** The lines `word 1` to `word count` of a file. */
  const numbered = (count: number, word: string): string => Array.from({ length: count }, (_, at) => `${word} ${String(at + 1)}\n`).join("");
  /** Commits `text` as the file `file` of the first work item's worktree. */
  function commitText(file: string, text: string, says: string): void {
    const worktree = join(first.root, "alpha");
    writeFileSync(join(worktree, file), text);
    git(worktree, "add", file);
    git(worktree, "commit", "--quiet", "-m", says);
  }
  /** Commits on the first work item's branch the records of a chain that cleared it after one fix, and a file of five lines, and opens its view once the daemon read them. */
  async function commitWork(): Promise<void> {
    mkdirSync(join(first.root, "alpha", "agentory"));
    commitText("agentory/README.md", `${MARKER}\n`, "chore: add the place for work records");
    commitClearedAfterAFix(join(first.root, "alpha"), { workItem: "1795400731-alpha", branch: "owlery/alpha", base: git(first.repo, "rev-parse", "HEAD").trim() });
    commitText("agentory/threads/1795400731-alpha/issue.md", issueText(7), "chore: add the issue");
    commitText(NOTES, numbered(5, "note"), "docs: add notes");
    await app.evaluate(`document.querySelector('${SIDEBAR_LINE(1)}').click()`);
    await pressRefresh(app, "page");
    await app.until(`document.querySelector('#view-detail button[title="Open ${NOTES} in the Files tab"]') && document.querySelector("#place-tabs .tab.back") && document.querySelector("#view-fact-list .fact-link")`, "the view with the changed file, the inspection sheet's tab and the issue");
  }

  /** Sends a request through a second client of the daemon, which leaves the window's keyboard alone, and waits for the daemon's answer. */
  async function fromElsewhere(request: ClientMessage & { requestId: 1 }): Promise<void> {
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const socket = new WebSocket(`ws://127.0.0.1:${String(port)}`);
    try {
      await new Promise<void>((resolve, reject) => {
        socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })));
        socket.addEventListener("message", (event) => {
          const message = JSON.parse(String(event.data)) as ServerMessage;
          if (message.type === "ready") socket.send(JSON.stringify(request));
          if (message.type === "done" && message.requestId === 1) resolve();
          if (message.type === "error" && message.requestId === 1) reject(new Error(`the daemon refused ${request.type}: ${message.message}`));
        });
      });
    } finally {
      socket.close();
    }
  }

  const archive = (id: number): Promise<void> => fromElsewhere({ type: "archiveWorkItem", requestId: 1, id, running: { panes: [], headless: [] } });

  beforeAll(async () => {
    first = temporaryRepository("project");
    second = temporaryRepository("second");
    git(first.repo, "remote", "add", "origin", "https://github.com/case-owner/project");
    openedFile = join(first.base, "opened");
    // The records stand in the earlier form and the check is of an older Owlery, so the repository's row holds a button for each.
    mkdirSync(join(first.repo, "seal"));
    mkdirSync(join(first.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(first.repo, "seal", "README.md"), "# What AgenticSeal maintains in seal/\n");
    writeFileSync(join(first.repo, WORKFLOW), workflowText("0.1.0"));
    git(first.repo, "add", "--all");
    git(first.repo, "commit", "--quiet", "-m", "chore: the records of an earlier form");
    for (const branch of ["one", "two"]) {
      const folder = join(first.base, branch);
      git(first.repo, "worktree", "add", "--quiet", "-b", `feat/${branch}`, folder);
      expect(keep({ folder, started: Date.now() - HOUR, pid: 1, words: ["--all"] }, { gate: true, reason: "failed", unhandled: [], files: [{ file: "apps/desktop/test/a.test.ts", errors: [], cases: [{ name: "a group > fails", errors: ["expected 1 to be 2"] }] }] })).toHaveProperty("path");
    }
    drafts("v0.7.0", "v0.6.0");
    writeFileSync(join(first.base, "tags.out"), tagsText(["v0.7.0"], [tagNode("v0.9.0", [suiteNode("v0.9.0", ago(3 * HOUR), { workflowRun: { url: RUN, event: "push", workflow: { id: "W_package", name: "package" } } })])]));
    const gh = standIn(join(first.base, "gh"), ['case "$(basename "$(pwd -P)") $*" in', `  "project "*refPrefix*) cat '${join(first.base, "tags.out")}' ;;`, `  "project api graphql"*) cat '${join(first.base, "drafts.out")}' ;;`, "  *) echo '[]' ;;", "esac"].join("\n"));
    const opener = standIn(join(first.base, "opener.sh"), `printf '%s\\n' "$@" >> '${openedFile}'`);
    // The login shell ends at once, so no pane of the person's starts.
    const shell = standIn(join(first.base, "shell"), "exit 0");
    const base = git(first.repo, "rev-parse", "HEAD").trim();
    const stored = (id: number, title: string, archivedAt: number | null = null) => {
      const worktree = join(first.root, title.toLowerCase());
      git(first.repo, "worktree", "add", "--quiet", "-b", `owlery/${title.toLowerCase()}`, worktree);
      return { id, title, branch: `owlery/${title.toLowerCase()}`, worktree, createdAt: Date.now() - HOUR, baseCommit: base, baseBranch: "main", pinned: false, muted: false, groupId: null, archivedAt, chain: { state: "stopped", says: "Stopped.", stages: [], since: Date.now() - 60_000 } };
    };
    const repository = { name: null, icon: null, defaultBase: null, addedAt: Date.now() - HOUR, groups: [] };
    const repositories = [
      { ...repository, id: 1, folder: first.repo, hidden: false, workItems: [stored(1, "Alpha"), stored(2, "Beta"), stored(3, "Gamma"), stored(4, "Old", Date.now() - HOUR)] },
      { ...repository, id: 2, folder: second.repo, hidden: true, workItems: [] },
    ];
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: first.root, OWLERY_OPENER: opener },
      {
        gh,
        inspectMain: true,
        writeRun: (runDir) => {
          writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [{ id: 1, name: "Work", adapter: "claude", folder: second.base, made: false, signedIn: null, loginEndsAt: null, limits: [], history: [] }], adding: [], systemLimits: [] }), { mode: 0o600 });
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 5, nextRepositoryId: 3, nextGroupId: 1, repositories }));
          writeFileSync(join(runDir, "last-look.json"), JSON.stringify({ at: Date.now() - HOUR, sessions: [], workItems: [] }), { mode: 0o600 });
        },
      },
    );
    // The app starts in the background, and the page of a window without the system's focus raises no focus event.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`!document.getElementById("summary-screen").hidden`, "the summary");
    await app.click("#nav-inbox");
    await app.until(`document.querySelectorAll("#inbox-lines button.line").length === 3 && document.querySelectorAll("#inbox-lines .draft").length === 2 && document.querySelector(${JSON.stringify(FAILED_TAG)}) && document.querySelector("${COPY}")`, "the inbox with its lines and its groups");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    first?.remove();
    second?.remove();
  }, STOP_MS);

  it("leaves the keyboard on the same control of the sidebar over a draw, and F10 opens the menu of the work item it was on (K1)", async () => {
    for (const selector of ["#repositories button.fold", "#repositories button.repository-check:nth-of-type(2)", "#repositories button.repository-check:nth-of-type(3)", "#repositories .repository-add", "#repositories .repository-menu", "#hidden-repositories", SIDEBAR_LINE(2)]) {
      await hold(selector);
      await redraw();
      expect(await on(selector), `the keyboard on ${selector} after the draw, and it is on ${await keyboardOn()}`).toBe(true);
    }
    await app.key(SIDEBAR_LINE(2), { code: "F10", key: "F10", windowsVirtualKeyCode: 121, modifiers: 8 });
    await app.until(`document.querySelector('[role="menu"]')?.getAttribute("aria-label") === "Menu of Beta"`, "the menu of the work item the keyboard was on");
    await app.key('[role="menu"]', KEYS.Escape);
    // The button that shows every work item stands while a search leaves none.
    await search("no such work item");
    await hold("#show-every");
    await redraw();
    expect(await on("#show-every")).toBe(true);
    await search("");
    // The notice of a newer release ends the status line, which each draw of the sidebar writes again.
    const tell = (state: UpdateState): Promise<unknown> => app.evaluateMain(`(electron.BrowserWindow.getAllWindows()[0].webContents.send(${JSON.stringify(Channel.updateChanged)}, ${JSON.stringify(state)}), true)`);
    await tell({ kind: "downloaded", version: "9.9.5" });
    await app.until(`document.getElementById("update-notice")`, "the notice of the newer release");
    await hold("#update-notice");
    await redraw();
    expect(await on("#update-notice")).toBe(true);
    await tell({ kind: "cannot" });
    await app.until(`document.getElementById("update-notice") === null`, "the notice taken back");
  });

  it("leaves the keyboard on the same control of the inbox over a draw, and Enter does what that control does for the same subject, also where a row came above it (K2)", async () => {
    for (const selector of [LINE(2), DRAFT("v0.6.0"), PUBLISH("v0.6.0"), FAILED_TAG, COPY]) {
      await hold(selector);
      await redraw();
      expect(await on(selector), `the keyboard on ${selector} after the draw, and it is on ${await keyboardOn()}`).toBe(true);
    }
    await app.key(COPY, KEYS.Enter);
    await app.until(`document.getElementById("status").textContent.includes("a group > fails is on the clipboard")`, "the status line's sentence of the copied issue");
    await hold(FAILED_TAG);
    await redraw();
    await app.key(FAILED_TAG, KEYS.Enter);
    await until(() => (opened().length >= 1 ? true : undefined), "the opener's address of the run", { read: opened });
    // A newer draft takes the place above the one the keyboard is on.
    await hold(DRAFT("v0.6.0"));
    drafts("v0.8.0", "v0.7.0", "v0.6.0");
    await redraw();
    await app.until(`document.querySelector(${JSON.stringify(DRAFT("v0.8.0"))})`, "the newer draft's row");
    await app.key(DRAFT("v0.6.0"), KEYS.Enter);
    await until(() => (opened().length >= 2 ? true : undefined), "the opener's address of the draft", { read: opened });
    expect(opened()).toEqual([RUN, page("v0.6.0")]);
    await hold(PUBLISH("v0.6.0"));
    await redraw();
    await app.key(PUBLISH("v0.6.0"), KEYS.Enter);
    await app.until(`document.getElementById("publish-draft-dialog").open && document.getElementById("publish-draft-dialog").textContent.includes("v0.6.0")`, "the dialog that publishes the draft the keyboard was on");
    await app.key("#publish-draft-dialog", KEYS.Escape);
    await app.until(`!document.getElementById("publish-draft-dialog").open`, "the dialog closed");
  });

  it("scrolls neither the sidebar nor the inbox as it gives the keyboard back, and shows a focus ring only where one stood (K14)", async () => {
    for (const [list, selector] of [["#repositories", "#repositories button.fold"], ["#inbox-lines", LINE(1)]] as const) {
      await hold(selector);
      // The list is made too low for its rows and scrolled to its end, away from the control at its top that has the keyboard.
      const scroll = await app.evaluate<number>(`(() => { const list = document.querySelector("${list}"); list.style.flex = "none"; list.style.height = "60px"; list.scrollTop = 10000; return list.scrollTop; })()`);
      expect(scroll).toBeGreaterThan(30);
      const read = await readingNow(app, list);
      await redraw();
      expect(await on(selector)).toBe(true);
      await expectInPlace(app, read, `once ${list} was drawn again with the keyboard on a control out of sight`);
      await app.evaluate(`document.querySelector("${list}").removeAttribute("style")`);
    }
    const ring = `document.activeElement.matches(":focus-visible")`;
    // A press of the mouse puts the keyboard on the button with no ring.
    await app.click(COPY);
    await app.evaluate(`void (window.__held = document.activeElement)`);
    expect(await app.evaluate(ring)).toBe(false);
    await redraw();
    expect([await on(COPY), await app.evaluate(ring)]).toEqual([true, false]);
    // A key that does nothing there draws no ring on it, and neither does the draw after that key.
    await app.click(COPY);
    await app.key(COPY, { key: "Shift", code: "ShiftLeft", windowsVirtualKeyCode: 16 });
    await app.key(COPY, { key: "x", code: "KeyX", windowsVirtualKeyCode: 88 });
    const before = await app.evaluate(ring);
    await app.evaluate(`void (window.__held = document.activeElement)`);
    await redraw();
    expect([await on(COPY), await app.evaluate(ring)], "the ring after a key and a draw, as before the draw").toEqual([true, before]);
    expect(before).toBe(false);
    // The Tab key puts it on the next control with one.
    await app.key(COPY, KEYS.Tab);
    await app.evaluate(`void (window.__held = document.activeElement)`);
    expect([await on(FAILED_TAG), await app.evaluate(ring)]).toEqual([true, true]);
    await redraw();
    expect([await on(FAILED_TAG), await app.evaluate(ring)]).toEqual([true, true]);
  });

  it("leaves a field outside the place drawn its keyboard, its selection and what is typed next, and a field the keyboard went to as the draw ran keeps it (K5)", async () => {
    await app.click(SEARCH);
    await app.type(SEARCH, "a");
    await app.evaluate(`void (window.__held = document.querySelector('${LINE(1)}'))`);
    await app.evaluate(`document.querySelector("${SEARCH}").setSelectionRange(0, 1)`);
    await redraw();
    expect(await app.evaluate(`(({ selectionStart, selectionEnd }) => [selectionStart, selectionEnd])(document.querySelector("${SEARCH}"))`)).toEqual([0, 1]);
    await app.type(SEARCH, "b");
    expect(await app.evaluate(`document.querySelector("${SEARCH}").value`)).toBe("b");
    await search("");
    await app.until(`document.querySelectorAll("#inbox-lines .draft").length === 3`, "the groups again with the search empty");
    await hold(DRAFT("v0.6.0"));
    await atTheDraw(`document.querySelector("${SEARCH}").focus();`);
    await redraw();
    expect(await on(SEARCH)).toBe(true);
  });

  it("gives a text field of the place its selection back with the keyboard", async () => {
    // No field stands in the inbox's lines, so the case puts one of the same address in the old drawing and in the new.
    const field = `Object.assign(document.createElement("input"), { value: "typed" })`;
    const put = `const field = ${field}; field.dataset.keyboard = "case-field"; document.getElementById("inbox-lines").append(field);`;
    await app.evaluate(`(() => { ${put} })()`);
    await hold(`[data-keyboard="case-field"]`);
    await app.evaluate(`document.activeElement.setSelectionRange(1, 3, "backward")`);
    await atTheDraw(put);
    await redraw();
    expect(await on(`[data-keyboard="case-field"]`)).toBe(true);
    expect(await app.evaluate(`(({ selectionStart, selectionEnd, selectionDirection }) => [selectionStart, selectionEnd, selectionDirection])(document.activeElement)`)).toEqual([1, 3, "backward"]);
    await hold(LINE(1));
    await redraw();
  });

  it("gives the keyboard to no other control where the one it was on is gone, so Space acts on nothing (K4)", async () => {
    await hold(PUBLISH("v0.6.0"));
    drafts("v0.8.0", "v0.7.0");
    await redraw();
    // The daemon answers the refresh without waiting for its read of the drafts, so the draw above can still hold the draft that is gone.
    await app.until(`!document.querySelector(${JSON.stringify(DRAFT("v0.6.0"))})`, "the row of the draft that is gone to leave the inbox");
    expect(await app.evaluate(`document.querySelectorAll("#inbox-lines .draft").length`)).toBe(2);
    expect(await keyboardOn()).toBe("the page");
    const before = opened().length;
    await app.key("body", KEYS.Space);
    expect(await app.evaluate(`document.querySelectorAll('dialog[open], [role="menu"]').length`)).toBe(0);
    expect(opened()).toHaveLength(before);
    expect(await app.evaluate(`document.getElementById("inbox-screen").hidden`)).toBe(false);
  });

  it("selects no line as it gives the keyboard back to one that was not the selected one", async () => {
    const selected = `document.querySelector("#inbox-lines .line.selected").dataset.workItem`;
    await hold(LINE(1));
    expect(await app.evaluate(selected)).toBe("1");
    // The focus event is what selects a line, so one kept from the page leaves the keyboard on a line and the selection on another.
    await app.evaluate(`window.addEventListener("focus", (event) => event.stopImmediatePropagation(), { capture: true, once: true })`);
    await hold(LINE(3));
    expect(await app.evaluate(selected)).toBe("1");
    await redraw();
    expect(await on(LINE(3))).toBe(true);
    expect([await app.evaluate(selected), await app.evaluate(`document.getElementById("inbox-preview-title").textContent`)]).toEqual(["1", "Alpha"]);
  });

  it("leaves the keyboard on the line of the archived screen over a draw (K1, K3)", async () => {
    // The row's two buttons of the records push the menu's past the sidebar's edge, where no pointer reaches it, so the press is the page's own.
    await app.evaluate(`document.querySelector("#repositories .repository-menu").click()`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await app.evaluate(`[...document.querySelectorAll('[role="menuitem"]')].find((item) => item.textContent === "Show archived work items").click()`);
    const line = `#archived-lines button.line[data-work-item="4"]`;
    await app.until(`document.querySelector('${line}')`, "the archived work item's line");
    await hold(line);
    await redraw();
    expect(await on(line)).toBe(true);
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden`, "the inbox");
  });

  it("leaves the keyboard on the same control of a work item's view over a draw: the facts, the changed files and commits, the tabs, and the inspection sheet's (K6)", async () => {
    await commitWork();
    await app.click("#place-tabs .tab.files .label");
    // A press of a pane's button starts a shell that ends at once, whose tab stays.
    await app.click(`#pane-buttons button[data-kind="shell"]`);
    await app.until(`document.querySelector("#tabs .tab .close")`, "the pane's tab");
    const openFile = `#view-detail .files .file:has(.path) > button.quiet`;
    for (const selector of ["#view-fact-list .fact-link", openFile, "#view-detail .files button.open", "#view-detail .commits button.open", `#view-detail .place[data-role="proofer"] button.press`, "#tabs .tab .label", "#tabs .tab .close", "#place-tabs .tab.files .label", "#place-tabs .tab.changes .label"]) {
      await hold(selector);
      await redraw();
      expect(await on(selector), `the keyboard on ${selector} after the draw, and it is on ${await keyboardOn()}`).toBe(true);
    }
    // Enter opens the file whose button the keyboard is on, also where a commit put another file above it.
    const file = `#view-detail button[title="Open ${NOTES} in the Files tab"]`;
    await hold(file);
    commitText("a-first.txt", "first\n", "docs: add a file above");
    await app.until(`document.querySelector('#view-detail button[title="Open a-first.txt in the Files tab"]')`, "the file the commit put above");
    await drawn();
    await app.key(file, KEYS.Enter);
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === "${NOTES}"`, "the file whose button had the keyboard, open in the Files tab");
    // A press of a place's tab draws the tabs, and leaves the keyboard on that tab.
    await app.click("#place-tabs .tab.back .label");
    expect(await on("#place-tabs .tab.back .label"), `the keyboard is on ${await keyboardOn()}`).toBe(true);
    await app.until(`document.querySelector("#back .finding button.open")`, "the finding's place on the inspection sheet");
    // The sheet is drawn again as a line's record is shown and as its text comes.
    const record = `#back .stage[data-line="round 1"] .show`;
    const place = "#back .finding button.open";
    await hold(place);
    await app.evaluate(`document.querySelector(${JSON.stringify(record)}).click()`);
    await app.until(`document.querySelector('#back .stage[data-line="round 1"] .record-text')`, "the text of round 1's record");
    await drawn();
    expect(await on(place), `the keyboard is on ${await keyboardOn()}`).toBe(true);
    await hold(record);
    await app.key(record, KEYS.Enter);
    await app.until(`!document.querySelector('#back .stage[data-line="round 1"] .record-text')`, "round 1's record hidden again");
    await drawn();
    expect(await on(record), `the keyboard is on ${await keyboardOn()}`).toBe(true);
  });

  it("leaves the keyboard on \"Open in editor\" and in the text of an open file as a commit changes that file, the cursor on the line of the same number or on the last one of a shorter text (K7, K8)", async () => {
    const editor = "#files .file-head > button.quiet:not(.save)";
    const says = (text: string) => app.until(`document.querySelector("#files .cm-content")?.textContent.includes(${JSON.stringify(text)})`, `the file's text with ${text}`);
    /** The number of the line the cursor is on where the file's text has the keyboard, and null where it has none. */
    const cursor = (): Promise<number | null> => app.evaluate(`(() => { const text = document.querySelector("#files .cm-content"); if (document.activeElement !== text) return null; const at = getSelection().focusNode; return [...text.querySelectorAll(".cm-line")].findIndex((line) => line.contains(at)) + 1; })()`);
    await app.evaluate(`document.querySelector('#view-detail button[title="Open ${NOTES} in the Files tab"]').click()`);
    await says("note 5");
    await hold(editor);
    commitText(NOTES, numbered(5, "second"), "docs: change the notes");
    await says("second 5");
    await drawn();
    expect(await on(editor), `the keyboard is on ${await keyboardOn()}`).toBe(true);
    await app.click("#files .cm-line:nth-child(4)");
    expect(await cursor()).toBe(4);
    await app.evaluate(`void (window.__held = document.activeElement)`);
    commitText(NOTES, numbered(5, "third"), "docs: change the notes again");
    await says("third 5");
    await drawn();
    expect(await cursor()).toBe(4);
    await app.evaluate(`void (window.__held = document.activeElement)`);
    commitText(NOTES, numbered(2, "fourth"), "docs: shorten the notes");
    await says("fourth 2");
    await drawn();
    expect(await cursor()).toBe(2);
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden`, "the inbox");
  });

  it("leaves the keyboard on \"Show\" of a hidden repository and on an account's button over a draw, and gives it to no other button where that one is gone (K4, K9)", async () => {
    await app.click("#hidden-repositories");
    await app.until(`document.getElementById("hidden-dialog").open`, "the dialog of the hidden repositories");
    await hold("#hidden-list button");
    await redraw();
    expect(await on("#hidden-list button"), `the keyboard is on ${await keyboardOn()}`).toBe(true);
    await app.click("#hidden-close");
    await app.click("#accounts-button");
    await app.until(`document.querySelectorAll("#accounts-list li").length === 2`, "the Accounts dialog with its two accounts");
    const remove = `#accounts-list li[data-account="1"] button:last-of-type`;
    await hold(remove);
    await fromElsewhere({ type: "setDefaultAccount", requestId: 1, id: 1 });
    await drawn();
    expect(await on(remove), `the keyboard is on ${await keyboardOn()}`).toBe(true);
    const makeDefault = `#accounts-list li[data-account="0"] button`;
    expect(await app.evaluate(`document.querySelector('${makeDefault}').textContent`)).toBe("Make the default");
    await hold(makeDefault);
    await fromElsewhere({ type: "setDefaultAccount", requestId: 1, id: 0 });
    await drawn();
    expect(await keyboardOn()).toBe("the page");
  });

  it("keeps an account's new name as it is being typed over a draw, with the keyboard and the selection, so the next letter lands where the person types (K10)", async () => {
    const field = `#accounts-list li[data-account="1"] input`;
    const says = (): Promise<unknown[]> => app.evaluate(`(({ value, selectionStart, selectionEnd }) => [value, selectionStart, selectionEnd])(document.querySelector('${field}'))`);
    const rename = `#accounts-list li[data-account="1"] button:nth-last-of-type(2)`;
    await hold(rename);
    await app.key(rename, KEYS.Enter);
    // The press puts the keyboard in the field, with the name it holds selected.
    expect([await on(field), await says()]).toEqual([true, ["Work", 0, 4]]);
    await app.type(field, "Workshop");
    await app.evaluate(`(() => { window.__held = document.activeElement; window.__held.setSelectionRange(4, 6); })()`);
    await fromElsewhere({ type: "setDefaultAccount", requestId: 1, id: 1 });
    await drawn();
    expect([await on(field), await says()]).toEqual([true, ["Workshop", 4, 6]]);
    await app.type(field, "-");
    expect(await says()).toEqual(["Work-op", 5, 5]);
    await app.key(field, KEYS.Enter);
    await app.until(`document.querySelector('#accounts-list li[data-account="1"] .account-name span')?.textContent === "Work-op"`, "the account under the name typed");
    await app.click("#accounts-close");
  });

  it("gives the keyboard to the line the inbox selects in place of one that is gone, whose work item Enter opens, and to nothing where no line is left (K2, K3)", async () => {
    await hold(LINE(2));
    await archive(2);
    await drawn();
    expect(await app.evaluate(`document.querySelector('${LINE(2)}')`)).toBeNull();
    const selected = Number(await app.evaluate<string>(`document.querySelector("#inbox-lines .line.selected").dataset.workItem`));
    expect(await on(LINE(selected)), `the keyboard on the selected line, and it is on ${await keyboardOn()}`).toBe(true);
    await search("no such work item");
    expect(await keyboardOn()).toBe("the page");
    await search("");
    await hold(LINE(3));
    await redraw();
    await app.key(LINE(3), KEYS.Enter);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Gamma"`, "the view of the work item the keyboard was on");
  });

  it("leaves the keyboard on the summary's line over a draw, and gives it to the main control where the line or the second control is gone", async () => {
    const line = (id: number): string => `#summary-lines button[data-work-item="${String(id)}"]`;
    await app.click("#nav-summary");
    await app.until(`document.querySelectorAll("#summary-lines button").length === 2 && !document.getElementById("summary-second").hidden`, "the summary with its two lines and its second control");
    await hold(line(3));
    await redraw();
    expect(await on(line(3))).toBe(true);
    await app.evaluate(`void (window.__held = document.activeElement)`);
    await archive(3);
    await drawn();
    expect(await on("#summary-main"), `the keyboard is on ${await keyboardOn()}`).toBe(true);
    // The second control stands over a draw, which then gives no keyboard back that the page took from it.
    await app.evaluate(`document.getElementById("summary-second").focus()`);
    await atTheDraw(`window.__drawn = true; document.activeElement.blur();`, "summary-lines");
    await pressRefresh(app, "page");
    await app.until(`window.__drawn === true`, "the summary drawn with its second control standing");
    expect(await keyboardOn()).toBe("the page");
    // A draw that turns the control off leaves it no keyboard either.
    await app.evaluate(`document.getElementById("summary-second").focus()`);
    await atTheDraw(`window.__drawn = "off"; document.getElementById("summary-second").disabled = true;`, "summary-lines");
    await pressRefresh(app, "page");
    await app.until(`window.__drawn === "off"`, "the summary drawn with its second control off");
    expect(await on("#summary-main"), `the keyboard is on ${await keyboardOn()}`).toBe(true);
    await app.evaluate(`(() => { const second = document.getElementById("summary-second"); second.disabled = false; second.focus(); })()`);
    await archive(1);
    await app.until(`document.getElementById("summary-second").hidden`, "the summary with no line and one control");
    expect(await on("#summary-main"), `the keyboard is on ${await keyboardOn()}`).toBe(true);
  });
});
