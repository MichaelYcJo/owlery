// layer: app
// The line comments of the Changes tab in the built app, on the daemon it
// starts and a world of real git. It starts the app in the background on a
// temporary repository that holds the place for work records and a file of
// three lines, `story.txt`. The login shell is a script that names a script
// CLI, so no real `claude` runs and no chain starts: the pane it starts ends
// at once. A second client of the daemon makes one work item and gives it its
// branch, on which the case commits, with git, the records of a chain that
// cleared it, the second line of `story.txt` changed, and a file of two Korean
// lines. The case presses the page as a person does: the control in a line's
// gutter, with the Shift key for a span, and the comment key over selected
// lines. It reads the page's accessibility tree through the window's debugging
// port, and notes the kind of each message the page sends the daemon. It then
// copies the daemon's state files out of the run folder, stops the app and its
// daemon, and starts the app again on a run folder that holds them, as a quit
// and a start of the app leave it. It then commits a line above lines it
// commented on, and last a file of four hundred lines.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { looseSays } from "../src/daemon/daemon-line-comments";
import { sentSays, spanSays } from "../src/renderer/view/line-comments";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { commitClearedAfterAFix } from "./chain-roles";
import { branchOf, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const SHOWN = { title: "Comment on the story", records: "1796500000-comment-on-the-story" };
/** The Korean file's lines, as the work item's branch adds them. */
const KOREAN = ["첫 줄은 인사입니다.", "둘째 줄은 이름입니다."];
/** The words of the comments, in the order the case leaves them. */
const WORDS = { line: "Say the second line as it was.", span: "Keep the old words of these lines.", korean: "이 두 줄을 한 줄로 합쳐 주세요.", gone: "Remove this one.", elsewhere: "Keep the old words of these three lines." };

describe("the line comments of the Changes tab in the built app", { timeout: 240_000 }, () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let shown: WorkItem;
  let env: Record<string, string> = {};

  const file = (path: string): string => `#changes [data-path="${path}"]`;
  /** The page's value of a card's or a row's words, by the comment's id, in the place `under` selects. */
  const textsIn = (under: string): Promise<string[]> => app.evaluate(`[...document.querySelectorAll(${JSON.stringify(`${under} .line-comment-text`)})].map((text) => text.textContent)`);

  /** Opens the work item's view and its Changes tab, and waits for a file's lines. The daemon reads the branch some time after a commit, and the tab reads its list again where the head it holds moves, which draws every file again, so the tab opens once the view's facts name the branch's head and its changed files. */
  const openChanges = async (path: string): Promise<void> => {
    await app.until(`document.querySelector('#repositories button[data-work-item="${String(shown.id)}"]')`, "the work item's line", 30_000);
    await app.click(`#repositories button[data-work-item="${String(shown.id)}"]`);
    await app.until(`${atHead()} && document.querySelector("#view-detail section.files .path") !== null`, "the view's facts at the branch's head", 30_000);
    await app.until(`document.querySelector("#place-tabs .tab.changes")`, "the Changes tab");
    await app.click("#place-tabs .tab.changes .label");
    await scrollTo(path);
  };

  /** The page's expression of whether the view's facts name the branch's head as git reads it now. The window draws the view's facts and the Changes tab in one drawing, so where they name it, the tab has read its list again at that head, or is reading it. */
  const atHead = (): string => {
    const head = git(shown.worktree, "rev-parse", "HEAD").trim();
    return `(() => { const hash = document.querySelector("#view-detail section.commits .hash")?.textContent ?? ""; return hash !== "" && ${JSON.stringify(head)}.startsWith(hash); })()`;
  };

  /** Scrolls a file of the list into view and waits for its lines. */
  const scrollTo = async (path: string): Promise<void> => {
    await app.until(`document.querySelector(${JSON.stringify(file(path))})`, `${path} in the list`, 30_000);
    await app.evaluate(`document.querySelector(${JSON.stringify(file(path))}).scrollIntoView({ block: "start" })`);
    await app.until(`document.querySelector(${JSON.stringify(`${file(path)} .line-comment-add[data-new]`)})`, `the lines of ${path} with their controls`, 30_000);
  };

  /** Waits until the element `selector` finds stands in the page: the tab draws a file's lines only once they arrive, and draws them again after it reads its list again. */
  const drawn = (selector: string): Promise<void> => app.until(`document.querySelector(${JSON.stringify(selector)}) !== null`, `${selector} drawn`, 30_000);

  /** Gives the keyboard to the element `selector` finds, once it is drawn. */
  const focusOn = async (selector: string): Promise<void> => {
    await drawn(selector);
    await app.evaluate(`document.querySelector(${JSON.stringify(selector)}).focus()`);
  };

  /** Presses an element of the tab once it is drawn and scrolled into the tab's middle, as a person scrolls to what they press, and for a line's control once its file's gutter stands beside its lines. */
  const press = async (selector: string): Promise<void> => {
    await drawn(selector);
    await app.evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: "center" })`);
    await besideItsLine(selector);
    await app.click(selector);
  };

  /** Waits, where `selector` finds a line's control, until each control of its file stands beside its drawn line. The editor moves a file's gutter only at its next measure after a card or the composer was drawn or taken away, after the tab drew the file again at a commit's head, or after a scroll, so a press whose place is read before that measure lands on another line's control or beside a card. */
  const besideItsLine = (selector: string): Promise<void> => {
    const element = `document.querySelector(${JSON.stringify(selector)})`;
    return app.until(`${element} !== null && (!${element}.matches(".line-comment-add") || ${offLineIn(`${element}.closest("#changes [data-path]")`)}.length === 0)`, `each control of the file beside its line before the press of ${selector}`, 30_000);
  };

  /** A press with the Shift key held of a line's control below the open composer. The editor moves a line's gutter under the composer at its next measure, after the composer is drawn, so the press waits until the control stands below it, and then presses it as `press` does. */
  const shiftClick = async (selector: string): Promise<void> => {
    await app.until(`document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect().top >= document.querySelector("#changes .line-comment-composer")?.getBoundingClientRect().bottom - 1`, "the line's control under the composer");
    await shiftPress(selector);
  };

  /** A press with the Shift key held of a line's control, once it is drawn and scrolled into the tab's middle and its file's gutter stands beside its lines. */
  const shiftPress = async (selector: string): Promise<void> => {
    await drawn(selector);
    await app.evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: "center" })`);
    await besideItsLine(selector);
    await app.click(selector, { modifiers: 8 });
  };

  /** Presses a key with the modifiers CDP numbers: 1 for Alt, 2 for Control, 4 for Command and 8 for Shift, once the Changes tab holds the keyboard, or the element `holder` finds where it is named. */
  const pressKey = async (key: { code: string; key: string; windowsVirtualKeyCode: number }, modifiers: number, holder = "#changes"): Promise<void> => {
    await app.key(holder, { ...key, modifiers });
  };

  /** The controls of a file's lines that stand off the top of their drawn line, each by the numbers it comments on. The gutter draws one element beside each of the file's lines, in their order, after a hidden one that holds its width, and none beside a hunk's head. A press of a control comments on the line beside it only where the two stand together. A file the tab is drawing again is not drawn. */
  const offLine = (path: string): Promise<string[]> => app.evaluate<string[]>(offLineIn(`document.querySelector(${JSON.stringify(file(path))})`));
  /** The page's expression of `offLine` for the file's element that `fileOf`, an expression of the page, finds. */
  const offLineIn = (fileOf: string): string =>
    `(() => { const file = ${fileOf}; if (file === null) return ["the file is not drawn"]; const lines = [...file.querySelectorAll(".cm-line:not(.diff-hunk)")]; return [...file.querySelectorAll(".diff-comment .cm-gutterElement")].filter((element) => element.style.visibility !== "hidden").flatMap((element, at) => { const control = element.querySelector(".line-comment-add"); const line = lines[at]; return line !== undefined && Math.abs(line.getBoundingClientRect().top - element.getBoundingClientRect().top) <= 1 ? [] : [String(control?.dataset.old) + "/" + String(control?.dataset.new)]; }); })()`;

  /** Types words where the keyboard is in the Changes tab, as an input method commits them. */
  const type = (text: string): Promise<unknown> => app.type("#changes", text);

  /** Edits a comment's words from a second client of the daemon, as another window does, and waits for its answer. */
  const editElsewhere = async (commentId: number, text: string): Promise<void> => {
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const other = new WebSocket(`ws://127.0.0.1:${String(port)}`);
    try {
      await new Promise<void>((resolve, reject) => {
        other.addEventListener("open", () => other.send(JSON.stringify({ type: "hello", token })));
        other.addEventListener("message", (event) => {
          const message = JSON.parse(String(event.data)) as ServerMessage;
          if (message.type === "ready") other.send(JSON.stringify({ type: "editLineComment", requestId: 7, workItemId: shown.id, commentId, text }));
          if ("requestId" in message && message.requestId === 7) (message.type === "lineComments" ? resolve : () => reject(new Error(JSON.stringify(message))))();
        });
      });
    } finally {
      other.close();
    }
  };

  /** The kinds of the messages the window has sent the daemon since `tapSent`, in their order. */
  const sentKinds = (): Promise<string[]> => app.evaluate(`window.__sentKinds`);
  /** Notes the kind of each message the window sends the daemon from now on. */
  const tapSent = (): Promise<unknown> =>
    app.evaluate(`(() => { window.__sentKinds = []; const real = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { window.__sentKinds.push(JSON.parse(data).type); return real.call(this, data); }; })()`);
  /** Presses a button twice in one turn of the page, as a double click or a held key does before the daemon answers the first press. */
  const pressTwice = async (selector: string): Promise<boolean> => {
    await drawn(selector);
    return app.evaluate(`(() => { const button = document.querySelector(${JSON.stringify(selector)}); button.click(); button.click(); return true; })()`);
  };

  /** Waits for the bar's count to say `words`. */
  const counted = (words: string): Promise<void> => app.until(`document.querySelector("#changes .line-comments-count")?.textContent === ${JSON.stringify(words)}`, `the count "${words}"`);

  /** Starts the app, with `files` written into its run folder before its daemon starts where they are given. */
  const start = async (files: Map<string, string> | null): Promise<void> => {
    app = await BuiltApp.start(env, files === null ? {} : { writeRun: (runDir) => { for (const [name, text] of files) writeFileSync(join(runDir, name), text); } });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  };

  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "feature.txt"), "A greeting\n");
    writeFileSync(join(made.repo, "story.txt"), "one\ntwo\nthree\n");
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records, the feature and the story");
    const cli = standIn(join(made.base, "cli"), `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    env = { SHELL: shell, OWLERY_WORKTREES: made.root };
    await start(null);

    // A second client of the daemon makes the work item and gives it its branch.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${String(port)}`);
    shown = await new Promise<WorkItem>((resolve) => {
      let created: WorkItem | undefined;
      opened.addEventListener("open", () => opened.send(JSON.stringify({ type: "hello", token })));
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "ready") opened.send(JSON.stringify({ type: "createWorkItem", requestId: 1, repo: made.repo, title: SHOWN.title, kind: "shell", cols: 80, rows: 24 }));
        if (message.type === "workItemCreated") {
          created = message.workItem;
          opened.send(JSON.stringify({ type: "renameWorkItem", requestId: 2, id: created.id, title: created.title, branch: true }));
        }
        const found = message.type === "inbox" && created !== undefined ? message.workItems.find((each) => each.id === created?.id && each.branch !== null) : undefined;
        if (found !== undefined) resolve(found);
      });
    });
    opened.close();

    const base = git(made.repo, "rev-parse", "HEAD").trim();
    writeFileSync(join(shown.worktree, "story.txt"), "one\nTWO\nthree\n");
    writeFileSync(join(shown.worktree, "notes.txt"), `${KOREAN.join("\n")}\n`);
    git(shown.worktree, "add", "story.txt", "notes.txt");
    git(shown.worktree, "commit", "--quiet", "-m", "docs: change the story's second line and add the Korean notes");
    commitClearedAfterAFix(shown.worktree, { workItem: SHOWN.records, branch: branchOf(shown), base });
  }, 180_000);

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("comments on a line and on a span by pointer, a removed line at the span's start among it, and on a line and a span by keyboard, draws each under its last line and counts it, edits one from its card, shows another window's edit in its card, and removes one from the list, asks once at two presses of Save or Remove, gives the button back where a removal is refused, gives a screen reader each line's control, takes each file's controls as one stop of Tab that the arrows move within, and shows the daemon's sentence where a send meets uncommitted work (acceptance rows 1, 2, 4 and 9)", async () => {
    await openChanges("story.txt");
    await counted("0 comments");
    expect(await app.evaluate(`document.querySelector("#changes .line-comments-send").disabled`)).toBe(true);
    await tapSent();

    // A screen reader reaches each line's control by its words: no control stands under an element hidden from it, the numbers' gutters are, and the page's accessibility tree holds the control as a button.
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .line-comment-add[data-new]")].filter((control) => control.closest('[aria-hidden="true"]') !== null).length`)).toBe(0);
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .cm-gutter.diff-old, #changes .cm-gutter.diff-new")].map((numbers) => numbers.getAttribute("aria-hidden")).filter((hidden, at, all) => all.indexOf(hidden) === at)`)).toEqual(["true"]);
    const tree = await app.cdp<{ nodes: { ignored: boolean; role?: { value: string }; name?: { value: string } }[] }>("Accessibility.getFullAXTree");
    expect(tree.nodes.filter((node) => !node.ignored && node.role?.value === "button" && node.name?.value === "Comment on new line 2").length).toBeGreaterThan(0);

    // The gutter of a file's line controls is one stop of Tab: only the first drawn line's control is a stop at first, ArrowDown and ArrowUp move the keyboard between the controls, the stop follows it, Enter presses a control, and Shift with an arrow presses the next control as a press with Shift does, stretching the composer's span.
    const story = `${file("story.txt")} .line-comment-add[data-at]`;
    const focused = (): Promise<string> => app.evaluate(`(() => { const control = document.activeElement; return control?.matches(".line-comment-add") ? String(control.dataset.old) + "/" + String(control.dataset.new) : "elsewhere"; })()`);
    const stops = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll(${JSON.stringify(story)})].filter((control) => control.tabIndex === 0).map((control) => String(control.dataset.old) + "/" + String(control.dataset.new))`);
    const arrow = (key: "ArrowDown" | "ArrowUp", modifiers = 0): Promise<void> => pressKey({ code: key, key, windowsVirtualKeyCode: key === "ArrowDown" ? 40 : 38 }, modifiers);
    expect(await stops()).toEqual(["1/1"]);
    await focusOn(`${file("story.txt")} .line-comment-add[data-old="1"]`);
    await arrow("ArrowUp");
    expect(await focused()).toBe("1/1");
    await arrow("ArrowDown");
    expect(await focused()).toBe("2/undefined");
    await arrow("ArrowDown");
    expect(await focused()).toBe("undefined/2");
    await arrow("ArrowUp");
    expect([await focused(), await stops()]).toEqual(["2/undefined", ["2/undefined"]]);
    expect(await app.evaluate(`document.querySelector("#changes .line-comment-composer")`)).toBeNull();
    await app.key("#changes", KEYS.Enter);
    await app.until(`document.querySelector("#changes .line-comment-composer .line-comment-span")?.textContent === "A comment on 1 line"`, "the composer under the removed line, opened by Enter");
    // Enter put the keyboard in the composer's field; Shift and Tab bring it back to the gutter's stop, as a person does, and each Shift with ArrowDown stretches the span by a line and leaves the keyboard on the gutter.
    expect(await app.evaluate(`document.activeElement === document.querySelector("#changes .line-comment-composer textarea")`)).toBe(true);
    await pressKey({ code: "Tab", key: "Tab", windowsVirtualKeyCode: 9 }, 8);
    expect(await focused()).toBe("2/undefined");
    await arrow("ArrowDown", 8);
    await app.until(`document.querySelector("#changes .line-comment-composer .line-comment-span")?.textContent === "A comment on 2 lines" && document.querySelectorAll("#changes .cm-line.comment-span").length === 2`, "the span stretched to the added line by Shift and ArrowDown");
    expect(await focused()).toBe("undefined/2");
    await arrow("ArrowDown", 8);
    await app.until(`document.querySelector("#changes .line-comment-composer .line-comment-span")?.textContent === "A comment on 3 lines" && document.querySelectorAll("#changes .cm-line.comment-span").length === 3`, "the span stretched to the third line by a second Shift and ArrowDown");
    expect(await focused()).toBe("3/3");
    await press("#changes .line-comment-composer .line-comment-cancel");
    await app.until(`!document.querySelector("#changes .line-comment-composer")`, "the composer closed");
    // The press of "Cancel" took the keyboard from the gutter, and the composer's close leaves it on the page: the editor's drawing without the composer does not give it back to the gutter.
    await app.evaluate(FRAMES_PAST);
    expect(await app.evaluate(`document.activeElement === document.body`)).toBe(true);
    // With no composer open, Shift with ArrowDown opens one under the next line and keeps the keyboard on the gutter, so a second stretches it.
    await focusOn(`${file("story.txt")} .line-comment-add[data-old="1"]`);
    await arrow("ArrowDown", 8);
    await app.until(`document.querySelector("#changes .line-comment-composer .line-comment-span")?.textContent === "A comment on 1 line"`, "the composer under the removed line, opened by Shift and ArrowDown");
    expect(await focused()).toBe("2/undefined");
    await arrow("ArrowDown", 8);
    await app.until(`document.querySelector("#changes .line-comment-composer .line-comment-span")?.textContent === "A comment on 2 lines"`, "the span stretched by a second Shift and ArrowDown");
    expect(await focused()).toBe("undefined/2");
    await press("#changes .line-comment-composer .line-comment-cancel");
    await app.until(`!document.querySelector("#changes .line-comment-composer")`, "the composer closed");

    // A press of a line's control opens the composer under it, and an empty comment cannot be saved.
    await press(`${file("story.txt")} .line-comment-add[data-new="2"]`);
    await app.until(`document.activeElement === document.querySelector(${JSON.stringify(`${file("story.txt")} .line-comment-composer textarea`)})`, "the composer under the line, with the keyboard in it");
    expect(await app.evaluate(`document.querySelector("#changes .line-comment-composer .line-comment-save").disabled`)).toBe(true);
    expect(await app.evaluate(`document.querySelector("#changes .line-comment-composer .line-comment-span").textContent`)).toBe("A comment on 1 line");
    await type(WORDS.line);
    // Two presses of Save before the daemon answers make one add.
    await pressTwice("#changes .line-comment-composer .line-comment-save");
    await app.until(`!document.querySelector("#changes .line-comment-composer") && document.querySelector(${JSON.stringify(`${file("story.txt")} .line-comment[data-comment="1"] .line-comment-text`)})?.textContent === ${JSON.stringify(WORDS.line)}`, "the card of the comment on the line");
    await counted("1 comment");
    expect((await sentKinds()).filter((kind) => kind === "addLineComment")).toHaveLength(1);
    expect(await app.evaluate(`document.querySelector('#changes .line-comment[data-comment="1"] .line-comment-where').textContent`)).toBe("line 2");

    // A press of the removed line's control, then the Shift key and a press of the third line's, makes one span of the three drawn lines.
    await press(`${file("story.txt")} .line-comment-add[data-old="2"]`);
    await app.until(`document.querySelector("#changes .line-comment-composer")`, "the composer under the removed line");
    await shiftClick(`${file("story.txt")} .line-comment-add[data-new="3"]`);
    await app.until(`document.querySelector("#changes .line-comment-composer .line-comment-span")?.textContent === "A comment on 3 lines" && document.querySelectorAll("#changes .cm-line.comment-span").length === 3`, "the composer over the span of three lines, each set apart");
    // Each control stands beside its line under the card of the first comment and the composer.
    await app.until(`document.querySelector('#changes .line-comment[data-comment="1"]') && document.querySelector("#changes .line-comment-composer")`, "the card and the composer under their lines");
    // The editor moves the gutter at its next measure, so the case reads it two frames on, then at each of five frames, and fails on the first control off its line.
    await app.evaluate(FRAMES_PAST);
    for (let frame = 0; frame < 5; frame += 1) {
      expect(await offLine("story.txt"), `frame ${String(frame)}`).toEqual([]);
      await app.evaluate(`new Promise((done) => requestAnimationFrame(() => done(true)))`);
    }
    await app.until(`document.activeElement === document.querySelector("#changes .line-comment-composer textarea")`, "the composer of the span with the keyboard in it");
    await type(WORDS.span);
    // The tab reads its files again where the branch's head moves, as it does while a pane works, and the composer keeps the words and the keyboard.
    await app.evaluate(`document.querySelector("#changes .changes-bar").dataset.before = ""`);
    git(shown.worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: move the head under the open composer");
    await app.until(`!document.querySelector("#changes .changes-bar[data-before]") && !document.querySelector("#changes .changes-reading") && document.querySelector(${JSON.stringify(`${file("story.txt")} .line-comment-composer`)})`, "the tab drawn again, with the composer under the span");
    expect(await app.evaluate(`document.activeElement === document.querySelector("#changes .line-comment-composer textarea") && document.activeElement.value`)).toBe(WORDS.span);
    await press("#changes .line-comment-composer .line-comment-save");
    await app.until(`document.querySelector('#changes .line-comment[data-comment="2"] .line-comment-where')?.textContent === "lines 2–3"`, "the card of the span, on the new side's lines 2 to 3");
    await counted("2 comments");

    // The Korean lines selected and the comment key: the composer over both, saved by Return with the Command key.
    await scrollTo("notes.txt");
    await app.evaluate(`(() => { const lines = document.querySelectorAll(${JSON.stringify(`${file("notes.txt")} .cm-line.diff-added`)}); const range = document.createRange(); range.setStart(lines[0].firstChild, 0); range.setEnd(lines[1].firstChild, 2); getSelection().removeAllRanges(); getSelection().addRange(range); })()`);
    // The comment key is the window's, wherever the page holds the keyboard.
    await pressKey({ code: "KeyC", key: "c", windowsVirtualKeyCode: 67 }, 4 | 1, "body");
    await app.until(`document.querySelector("#changes .line-comment-composer .line-comment-span")?.textContent === "A comment on 2 lines" && document.activeElement === document.querySelector("#changes .line-comment-composer textarea")`, "the composer over the selected Korean lines");
    await type(WORDS.korean);
    await pressKey({ code: "Enter", key: "Enter", windowsVirtualKeyCode: 13 }, 4);
    await app.until(`document.querySelector(${JSON.stringify(`${file("notes.txt")} .line-comment[data-comment="3"] .line-comment-text`)})?.textContent === ${JSON.stringify(WORDS.korean)}`, "the card of the Korean span");
    // One line selected and the comment key.
    await app.evaluate(`(() => { const line = document.querySelector(${JSON.stringify(`${file("notes.txt")} .cm-line.diff-added`)}); const range = document.createRange(); range.setStart(line.firstChild, 0); range.setEnd(line.firstChild, 3); getSelection().removeAllRanges(); getSelection().addRange(range); })()`);
    // The comment key is the window's, wherever the page holds the keyboard.
    await pressKey({ code: "KeyC", key: "c", windowsVirtualKeyCode: 67 }, 4 | 1, "body");
    await app.until(`document.querySelector("#changes .line-comment-composer .line-comment-span")?.textContent === "A comment on 1 line"`, "the composer over the selected line");
    await type(WORDS.gone);
    await pressKey({ code: "Enter", key: "Enter", windowsVirtualKeyCode: 13 }, 4);
    await counted("4 comments");

    // An edit from the card.
    await scrollTo("story.txt");
    await press('#changes .line-comment[data-comment="1"] .line-comment-edit');
    await app.until(`document.activeElement === document.querySelector('#changes .line-comment[data-comment="1"] textarea')`, "the edit in the card");
    await app.evaluate(`document.querySelector('#changes .line-comment[data-comment="1"] textarea').select()`);
    await type("Say the second line in capitals.");
    // Two presses of Save before the daemon answers make one edit.
    await pressTwice('#changes .line-comment[data-comment="1"] .line-comment-save');
    await app.until(`document.querySelector('#changes .line-comment[data-comment="1"] .line-comment-text')?.textContent === "Say the second line in capitals."`, "the card with the edited words");
    expect((await sentKinds()).filter((kind) => kind === "editLineComment")).toHaveLength(1);

    // An edit another window of the daemon makes shows in this one's card.
    await editElsewhere(2, WORDS.elsewhere);
    await app.until(`document.querySelector('#changes .line-comment[data-comment="2"] .line-comment-text')?.textContent === ${JSON.stringify(WORDS.elsewhere)}`, "the card with the words another window gave it");

    // A removal from the list.
    await press("#changes .line-comments-count");
    await app.until(`document.querySelectorAll("#changes .line-comments-list .line-comment-row").length === 4`, "the list of the four comments");
    // An edit open in the list keeps the keyboard and its words while the tab draws its bar again, as after a commit from a shell moves the head, and while another window's edit draws the list again, and Escape closes it.
    const listEdit = '#changes .line-comments-list .line-comment-row[data-comment="3"] textarea';
    await press('#changes .line-comments-list .line-comment-row[data-comment="3"] .line-comment-edit');
    await app.until(`document.activeElement === document.querySelector(${JSON.stringify(listEdit)})`, "the edit in the list's row");
    /** Commits nothing from a shell, which moves the head, and gives where the keyboard stands once the tab has drawn its bar and read its list again, with each ask of a file's lines held back until then, so no file drawn again gives the keyboard back first. */
    const moveHead = async (): Promise<string> => {
      await app.evaluate(`(() => { const send = WebSocket.prototype.send; window.sendBeforeTheHold = send; window.heldReads = []; WebSocket.prototype.send = function (data) { if (String(data).includes('"type":"readDiffFile"')) window.heldReads.push(() => send.call(this, data)); else send.call(this, data); }; })()`);
      await app.evaluate(`document.querySelector("#changes .changes-bar").dataset.before = ""`);
      git(shown.worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: move the head from a shell");
      await app.until(`!document.querySelector("#changes .changes-bar[data-before]") && !document.querySelector("#changes .changes-reading")`, "the bar drawn again after the head moved", 30_000);
      await app.evaluate(FRAMES_PAST);
      const holding = await app.evaluate<string>(`document.activeElement === document.querySelector(${JSON.stringify(listEdit)}) ? "the edit" : document.activeElement === document.body ? "the page" : document.activeElement.outerHTML.slice(0, 80)`);
      await app.evaluate(`(() => { WebSocket.prototype.send = window.sendBeforeTheHold; for (const read of window.heldReads.splice(0)) read(); })()`);
      return holding;
    };
    // The edit left for "Refresh", which the bar's draw takes away, takes the keyboard back no more.
    await focusOn("#changes .changes-bar button.quiet");
    expect(await moveHead()).toBe("the page");
    await focusOn(listEdit);
    expect(await moveHead()).toBe("the edit");
    await app.evaluate(`document.querySelector("#changes .line-comments-list").dataset.before = ""`);
    await editElsewhere(2, WORDS.elsewhere);
    await app.until(`document.querySelector("#changes .line-comments-list") && !document.querySelector("#changes .line-comments-list[data-before]")`, "the list drawn again");
    expect(await app.evaluate(`document.activeElement === document.querySelector(${JSON.stringify(listEdit)}) && document.activeElement.value`)).toBe(WORDS.korean);
    await pressKey({ code: "Escape", key: "Escape", windowsVirtualKeyCode: 27 }, 0);
    await app.until(`!document.querySelector(${JSON.stringify(listEdit)})`, "the list's row with its edit closed");
    // Two presses of Remove before the daemon answers make one removal, and its button is held while it waits.
    expect(await app.evaluate(`(() => { const remove = document.querySelector('#changes .line-comments-list .line-comment-row[data-comment="4"] .line-comment-remove'); remove.click(); remove.click(); return document.querySelector('#changes .line-comments-list .line-comment-row[data-comment="4"] .line-comment-remove').disabled; })()`)).toBe(true);
    await counted("3 comments");
    expect((await sentKinds()).filter((kind) => kind === "removeLineComment")).toHaveLength(1);
    expect(await app.evaluate(`document.querySelector("#changes .line-comments-said.failed")`)).toBeNull();
    // A removal the daemon refuses gives the button back: a folder where the store writes its file makes the write fail, and the comment stays.
    const daemonFile = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { pid: number };
    const blocker = join(app.userData, "run", `line-comments.json.${String(daemonFile.pid)}`);
    mkdirSync(blocker);
    await press('#changes .line-comments-list .line-comment-row[data-comment="3"] .line-comment-remove');
    await app.until(`document.querySelector("#changes .line-comments-said.failed")`, "the removal's refusal in the bar");
    rmSync(blocker, { recursive: true });
    expect(await app.evaluate(`document.querySelector('#changes .line-comments-list .line-comment-row[data-comment="3"] .line-comment-remove').disabled`)).toBe(false);
    await counted("3 comments");
    expect(await textsIn("#changes .line-comments-list")).toEqual(["Say the second line in capitals.", WORDS.elsewhere, WORDS.korean]);

    // A send while the worktree holds a file no commit holds is refused with the daemon's sentence, and the comments stay.
    writeFileSync(join(shown.worktree, "loose.txt"), "not committed\n");
    await press("#changes .line-comments-send");
    await app.until(`document.querySelector("#changes .line-comments-said.failed")?.textContent === ${JSON.stringify(looseSays(["loose.txt"]))}`, "the send's refusal in the bar");
    // With the list of comments closed, the sentence stands in the bar's flow, so the commit bar's field, "Commit" and "Push" stay under the pointer at their centre and their right edge.
    await press("#changes .line-comments-count");
    await app.until(`!document.querySelector("#changes .line-comments-list") && document.querySelector("#changes .line-comments-said.failed")`, "the list closed with the refusal still shown");
    const controls = ["#changes .commit-bar textarea", '#changes .commit-bar button[data-hand-act="commit"]', '#changes .commit-bar button[data-hand-act="push"]'];
    const reached = `${JSON.stringify(controls)}.flatMap((selector) => { const target = document.querySelector(selector); const box = target.getBoundingClientRect(); return [box.x + box.width / 2, box.right - 2].map((x) => { const hit = document.elementFromPoint(x, box.y + box.height / 2); return hit === target ? selector : String(hit?.className || hit?.tagName); }); })`;
    expect(await app.evaluate(reached)).toEqual(controls.flatMap((selector) => [selector, selector]));
    await counted("3 comments");
  });

  it("shows the same pending comments in the same order after a quit and a start of the app, and sends them as one batch that waits for the pane's chain (acceptance rows 5 and 7)", async () => {
    const runDir = join(app.userData, "run");
    const kept = new Map(readdirSync(runDir).filter((name) => /\.jsonl?$/.test(name) && name !== "daemon.json").map((name) => [name, readFileSync(join(runDir, name), "utf8")]));
    expect(kept.has("line-comments.json")).toBe(true);
    await app.stop();
    await start(kept);

    await openChanges("story.txt");
    await counted("3 comments");
    await app.until(`document.querySelectorAll("#changes .line-comment").length >= 2`, "the cards of the story's comments");
    await press("#changes .line-comments-count");
    await app.until(`document.querySelectorAll("#changes .line-comments-list .line-comment-row").length === 3`, "the list of the three comments");
    expect(await textsIn("#changes .line-comments-list")).toEqual(["Say the second line in capitals.", WORDS.elsewhere, WORDS.korean]);

    rmSync(join(shown.worktree, "loose.txt"));
    await press("#changes .line-comments-send");
    await app.until(`document.querySelector("#changes .line-comments-said:not(.failed)")?.textContent === ${JSON.stringify(sentSays({ batch: 1, to: "pane", started: null }).replaceAll("`", ""))}`, "the sentence of the sent batch");
    await counted("0 comments");
    expect(git(shown.worktree, "log", "-1", "--format=%s").trim()).toBe("chore: record the person's line comments, batch 1");
    // The tab reads its list again at the head the send moved, which draws the batch's record above the story, so the next case scrolls to the story where it then stands.
    await app.until(`document.querySelector('#changes [data-path$="/trail/comments/batch-1.md"]') && !document.querySelector("#changes .changes-reading")`, "the batch's record in the list read at the new head", 30_000);
  });

  it("draws no card, and sets no span of the open composer apart, over lines a commit changed since, finds the composer's lines again where they moved and still read the same, keeps the composer's words, and places them again at a press of a line (acceptance row 1)", async () => {
    await scrollTo("story.txt");
    const cards = `${file("story.txt")} .line-comment`;
    const composer = "#changes .line-comment-composer";
    /** Commits `story.txt` as `text`, and waits until the tab has read its list at the commit's head and drawn the file again. */
    const commitStory = async (text: string): Promise<void> => {
      await app.evaluate(`document.querySelector("#changes .changes-bar").dataset.before = ""`);
      writeFileSync(join(shown.worktree, "story.txt"), text);
      git(shown.worktree, "commit", "--quiet", "--all", "-m", "docs: change the story above the commented lines");
      await app.until(`${atHead()} && !document.querySelector("#changes .changes-bar[data-before]") && !document.querySelector("#changes .changes-reading")`, "the tab drawn again at the commit's head", 30_000);
      // The tab draws a file whose lines changed once it comes into view again.
      await scrollTo("story.txt");
      await app.until(`document.querySelector(${JSON.stringify(`${file("story.txt")} .line-comment-composer`)})`, "the composer in the file drawn again");
    };
    /** What the composer says of its span, whether its save is disabled, its words, the texts of the lines set apart, and how many cards the story draws. */
    const composed = (): Promise<unknown[]> =>
      app.evaluate(`[document.querySelector("${composer} .line-comment-span").textContent, document.querySelector("${composer} .line-comment-save").disabled, document.querySelector("${composer} textarea").value, [...document.querySelectorAll("#changes .cm-line.comment-span")].map((line) => line.textContent), document.querySelectorAll(${JSON.stringify(cards)}).length]`);
    // A comment on the second line, which the branch changed, and the composer open on the third with words in it.
    await press(`${file("story.txt")} .line-comment-add[data-new="2"]`);
    await app.until(`document.activeElement === document.querySelector("${composer} textarea")`, "the composer under the second line");
    await type(WORDS.line);
    await press(`${composer} .line-comment-save`);
    await app.until(`document.querySelectorAll(${JSON.stringify(cards)}).length === 1`, "the card of the comment on the second line");
    await press(`${file("story.txt")} .line-comment-add[data-new="3"]`);
    await app.until(`document.activeElement === document.querySelector("${composer} textarea")`, "the composer under the third line");
    await type(WORDS.span);

    // A commit changes the first line: the second and the third keep their numbers and their text, and move down a row of the drawing.
    await commitStory("ONE\nTWO\nthree\n");
    expect(await composed()).toEqual(["A comment on 1 line", false, WORDS.span, ["three"], 1]);
    await shiftPress(`${file("story.txt")} .line-comment-add[data-new="2"]`);
    await app.until(`document.querySelector("${composer} .line-comment-span")?.textContent === "A comment on 2 lines"`, "the span stretched up to the second line");
    expect(await composed()).toEqual(["A comment on 2 lines", false, WORDS.span, ["TWO", "three"], 1]);

    // A commit puts other words on the new line 2: the comment on it draws no card, and the composer whose span starts there saves nothing.
    await commitStory("ONE\nNEW\nthree\n");
    expect(await composed()).toEqual([spanSays(null), true, WORDS.span, [], 0]);
    await counted("1 comment");
    await press(`${file("story.txt")} .line-comment-add[data-new="3"]`);
    await app.until(`document.querySelector("${composer} .line-comment-span")?.textContent === "A comment on 1 line"`, "the composer placed again under the third line");
    expect(await composed()).toEqual(["A comment on 1 line", false, WORDS.span, ["three"], 0]);

    // A commit moves the third line to the new number 4, where no drawn line holds the composer's numbers: the composer stands under the file's last line with its words.
    await commitStory("ONE\nNEW\nNEWER\nthree\n");
    expect(await composed()).toEqual([spanSays(null), true, WORDS.span, [], 0]);
    await press(`${file("story.txt")} .line-comment-add[data-new="4"]`);
    await app.until(`document.querySelector("${composer} .line-comment-span")?.textContent === "A comment on 1 line"`, "the composer placed again under the line it moved to");
    await press(`${composer} .line-comment-save`);
    await app.until(`document.querySelectorAll(${JSON.stringify(cards)}).length === 1 && !document.querySelector("${composer}")`, "the card of the comment on the third line");
    await counted("2 comments");
  });

  it("keeps the gutter's one stop of Tab on the control that last held the keyboard after the editor drew its line again, as it does for a line scrolled away and back, and keeps the keyboard on the gutter through a walk of a hundred lines (acceptance row 1)", async () => {
    // A file of four hundred lines, whose first lines the editor stops drawing once the tab is scrolled to its end.
    await app.evaluate(`document.querySelector("#changes .changes-bar").dataset.before = ""`);
    writeFileSync(join(shown.worktree, "long.txt"), Array.from({ length: 400 }, (_, at) => `line ${String(at + 1)}`).join("\n") + "\n");
    git(shown.worktree, "add", "long.txt");
    git(shown.worktree, "commit", "--quiet", "-m", "docs: add a long file");
    await app.until(`!document.querySelector("#changes .changes-bar[data-before]") && !document.querySelector("#changes .changes-reading")`, "the tab drawn again");
    await scrollTo("long.txt");
    const long = (line: number): string => `${file("long.txt")} .line-comment-add[data-new="${String(line)}"]`;
    const stops = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll(${JSON.stringify(`${file("long.txt")} .line-comment-add[data-at]`)})].filter((control) => control.tabIndex === 0).map((control) => control.dataset.new)`);
    /** The new line of the control that holds the keyboard, or the class or the tag of the element that holds it where no control of the file does. */
    const focusedLine = (): Promise<string> => app.evaluate(`document.activeElement?.matches(${JSON.stringify(`${file("long.txt")} .line-comment-add`)}) ? document.activeElement.dataset.new : String(document.activeElement?.className || document.activeElement?.tagName)`);
    /** ArrowDown, then two frames, in which the editor draws the gutter again under the lines the move scrolled. */
    const down = async (): Promise<void> => {
      await pressKey({ code: "ArrowDown", key: "ArrowDown", windowsVirtualKeyCode: 40 }, 0);
      await app.evaluate(FRAMES_PAST);
    };
    await app.evaluate(FRAMES_PAST);
    await focusOn(long(1));
    for (let move = 0; move < 3; move += 1) await down();
    expect([await focusedLine(), await stops()]).toEqual(["4", ["4"]]);
    // The tab scrolled to the file's end and back: the editor drops the first lines' controls and draws them again.
    await app.evaluate(`document.querySelector("#changes").scrollTop = document.querySelector("#changes").scrollHeight`);
    await app.until(`!document.querySelector(${JSON.stringify(long(4))})`, "the fourth line's control no longer drawn");
    await app.evaluate(`document.querySelector(${JSON.stringify(file("long.txt"))}).scrollIntoView({ block: "start" })`);
    await app.until(`document.querySelector(${JSON.stringify(long(4))})`, "the fourth line's control drawn again");
    expect(await stops()).toEqual(["4"]);
    // From the stop's control, a hundred presses of ArrowDown walk the gutter while the editor draws its elements again for the lines it moves, and the keyboard stays on each line's control.
    await focusOn(long(4));
    const walked: string[] = [];
    for (let move = 0; move < 100; move += 1) {
      await down();
      walked.push(await focusedLine());
    }
    expect(walked).toEqual(Array.from({ length: 100 }, (_, at) => String(at + 5)));
    // A press of the person's pointer on the page leaves the keyboard there, and the editor's next drawing of its gutters does not take it back.
    // The press lands on no control: at the middle of the tab's sentence stands a row of the open list of comments, which holds none there, so the press is sent as the page stands.
    await drawn("#changes .changes-says");
    await app.evaluate(`document.querySelector("#changes .changes-says").scrollIntoView({ block: "center" })`);
    const says = await app.evaluate<{ x: number; y: number }>(`(() => { const box = document.querySelector("#changes .changes-says").getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    await app.rawInput("Input.dispatchMouseEvent", { type: "mousePressed", ...says, button: "left", clickCount: 1 });
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseReleased", ...says, button: "left", clickCount: 1 });
    expect(await focusedLine()).toBe("BODY");
    const at = await app.evaluate<number>(`document.querySelector("#changes").scrollTop`);
    await app.evaluate(`document.querySelector("#changes").scrollTop = document.querySelector("#changes").scrollHeight`);
    await app.evaluate(FRAMES_PAST);
    await app.evaluate(`document.querySelector("#changes").scrollTop = ${String(at)}`);
    await app.until(`document.querySelector(${JSON.stringify(long(104))})`, "the stop's control drawn again");
    await app.evaluate(FRAMES_PAST);
    expect(await focusedLine()).toBe("BODY");
  });
});
