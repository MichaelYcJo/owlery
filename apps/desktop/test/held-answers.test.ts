// layer: app
// A press in the window while the daemon's answers arrive, in the built app
// on the daemon it starts and a repository of real git (#1971). The page
// keeps back each answer of the kinds a case names, and the case hands it
// over, as the daemon sent it, between a press of the mouse's button and its
// release. So the pressed control must still stand at the release and do
// what it says, and what the answer draws, or puts in front of the person,
// must come after that. The app starts once, in the background. A second
// client of the daemon makes two work items: the first one's branch holds a
// chain's records with a finding of round 1 at `feature.txt` line 1 and the
// commit that fixed it, and its worktree holds two hunks of `two.txt` not
// staged; the second is another work item to open. The login shell names a
// script CLI, so no real `claude` runs.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { MENU_ASK_MS } from "../src/renderer/press";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { atRestAfterFailure, BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { commitClearedAfterAFix } from "./chain-roles";
import { LATE, lateAnswers } from "./late-answers";
import { menuInPage } from "./menu-in-page";
import { branchOf, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

const FOUND = { title: "Find the greeting", records: "1795400733-find-the-greeting" };
const OTHER = { title: "Another work item" };
/** The lines of `two.txt`, with the two the worktree changes, far enough apart to stand in a hunk each. */
const TWO = (second: string, late: string): string => Array.from({ length: 40 }, (_, at) => (at === 1 ? second : at === 37 ? late : `line ${String(at + 1)}`)).join("\n") + "\n";

describe("a press in the window while the daemon's answers arrive, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let bare: ReturnType<typeof temporaryRepository>;
  let filled: ReturnType<typeof temporaryRepository>;
  let nested: ReturnType<typeof temporaryRepository>;
  let found: WorkItem;
  let other: WorkItem;
  let socket: WebSocket | undefined;

  const FINDING = "#changes .finding-head button";
  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const { keep, keptBack, hand, refuse, answerKept, sent, countAnew } = lateAnswers(() => app);
  const viewOf = (title: string): string => `!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`;
  const inFront = (place: "changes" | "files"): string => `document.querySelector("#place-tabs .tab.${place}.active") !== null`;
  /** The Files tab with the finding's file drawn at the finding's line. */
  const OPENED = `${inFront("files")} && [...document.querySelectorAll("#files .cm-line.diff-marked")].some((line) => line.textContent === "A greeting.")`;

  /** Opens a work item's view from its line of the sidebar, at the view's start: the sidebar does nothing at the line of the view that stands open, which would keep the tab, the source and the drawing another case left there, so that view is left for the inbox first. */
  const openView = async ({ id, title }: WorkItem): Promise<void> => {
    if (await value<boolean>(viewOf(title))) {
      await app.click("#nav-inbox");
      await app.until(`!document.getElementById("inbox-screen").hidden && document.getElementById("work-item-view").hidden`, "the inbox, with the view left");
    }
    await app.click(`#repositories button[data-work-item="${String(id)}"]`);
    await app.until(viewOf(title), `the view of ${title}`);
  };

  /**
   * Presses the element `selector` finds, runs `meanwhile`, and lets go,
   * with no answer but the lists kept back any more. It gives whether the pressed element
   * stood in the page at the release, and how often the Changes tab was drawn
   * in between.
   */
  const pressWhile = async (selector: string, meanwhile: () => Promise<unknown>): Promise<{ stood: boolean; drawn: number }> => {
    const held = await app.press(selector);
    await value(`(() => {
      window.__pressed = document.querySelector(${JSON.stringify(selector)});
      window.__drawn = 0;
      window.__watch = new MutationObserver((records) => { window.__drawn += records.length; });
      window.__watch.observe(document.getElementById("changes"), { childList: true, characterData: true, subtree: true });
    })()`);
    await meanwhile();
    await value(FRAMES_PAST);
    // What the click asks for is answered at the daemon's own pace. Lists kept back stay so, since the daemon's next ones would take the place of those a case handed over.
    await value(`window.__late.keep = window.__late.keep.filter((kind) => kind === "inbox")`);
    const during = await value<{ stood: boolean; drawn: number }>(`(() => { window.__watch.disconnect(); return { stood: window.__pressed.isConnected && window.__pressed.checkVisibility(), drawn: window.__drawn }; })()`);
    await held.release();
    return during;
  };
  const UNTOUCHED = { stood: true, drawn: 0 };

  /** Opens the finding's file from the inspection sheet, with the kinds named kept back. */
  const toFinding = async (...kinds: string[]): Promise<void> => {
    await keep();
    await toFindingAsKept(...kinds);
  };
  /** Opens the finding's file with what is kept back already kept on, and from the press on with the kinds named as well. */
  const toFindingAsKept = async (...kinds: string[]): Promise<void> => {
    await openView(found);
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#place-tabs .tab.back.active") && document.querySelector("#back .finding .places .open")`, "the sheet with its finding's place");
    await value(`window.__late.keep.push(...${JSON.stringify(kinds)})`);
    await countAnew();
    await app.click("#back .finding .places .open");
    await app.until(`${inFront("changes")} && document.querySelector(${JSON.stringify(FINDING)})`, "the finding in the Changes tab");
  };
  const READS = ["diffFiles", "diffFile", "fileAt"];
  /** The finding with both its halves drawn, so no answer of its own is on its way. */
  const DRAWN = `document.querySelector("#changes .finding-text .cm-line.diff-marked") && document.querySelector("#changes .finding-diff .cm-line.diff-added")`;

  /** Shows a source of the first work item's Changes tab, as a person picks it in the bar's chooser, and waits for its two hunks. */
  const toHunks = async (): Promise<void> => {
    git(found.worktree, "reset", "--quiet");
    await openView(found);
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("#changes .changes-bar select")`, "the tab's bar");
    await value(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = "unstaged"; chooser.dispatchEvent(new Event("change")); })()`);
    await app.until(`document.querySelectorAll('${HUNK}').length === 2`, "the two hunks not staged");
  };
  /** Hands the page its last lists without the work item `id`, as an `inbox` after its delete gives them, and leaves the daemon as it is, whose own lists are kept back from now on. */
  const withoutItem = (id: number): Promise<unknown> =>
    value(`(() => { window.__late.keep.push("inbox"); const lists = JSON.parse(window.__late.lists); lists.workItems = lists.workItems.filter((each) => each.id !== ${String(id)}); window.__late.hand(JSON.stringify(lists)); })()`);
  /** The Files tab with the answer to a read of its tree asked anew kept back. */
  const toTree = async (): Promise<void> => {
    await keep();
    await openView(found);
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector("#files .tree-row")`, "the worktree's top");
    await keep("folder");
    await app.click("#files .files-bar button");
    await keptBack(1);
  };
  const HUNK = '#changes [data-path="two.txt"] .file-body button[data-index-act]';
  const staged = (): string => git(found.worktree, "diff", "--cached", "--name-only");

  beforeAll(async () => {
    made = temporaryRepository();
    bare = temporaryRepository("bare");
    filled = temporaryRepository("filled");
    nested = temporaryRepository("nested");
    mkdirSync(join(nested.repo, "inner"));
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "two.txt"), TWO("line 2", "line 38"));
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records and a file of two hunks");
    const base = git(made.repo, "rev-parse", "HEAD").trim();
    const cli = standIn(join(made.base, "cli"), `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${String(port)}`);
    socket = opened;
    [found, other] = await new Promise<[WorkItem, WorkItem]>((resolve) => {
      const ids: number[] = [];
      const titles = [FOUND.title, OTHER.title];
      const create = (): void => opened.send(JSON.stringify({ type: "createWorkItem", requestId: 1, repo: made.repo, title: titles[ids.length], kind: "shell", cols: 80, rows: 24 }));
      opened.addEventListener("open", () => opened.send(JSON.stringify({ type: "hello", token })));
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "ready") create();
        if (message.type === "workItemCreated") {
          opened.send(JSON.stringify({ type: "renameWorkItem", requestId: 2, id: message.workItem.id, title: message.workItem.title, branch: true }));
          ids.push(message.workItem.id);
          if (ids.length < titles.length) create();
        }
        const [first, second] = message.type === "inbox" ? ids.map((id) => message.workItems.find((each) => each.id === id && each.branch !== null)) : [];
        if (first !== undefined && second !== undefined) resolve([first, second]);
      });
    });
    writeFileSync(join(found.worktree, "feature.txt"), "A greeting\n");
    git(found.worktree, "add", "feature.txt");
    git(found.worktree, "commit", "--quiet", "-m", "feat: greet");
    commitClearedAfterAFix(found.worktree, { workItem: FOUND.records, branch: branchOf(found), base });
    writeFileSync(join(found.worktree, "two.txt"), TWO("line 2, changed", "line 38, changed"));
    await app.evaluate(LATE);
    await openView(found);
    await app.until(`document.querySelector("#place-tabs .tab.back .label") && window.__late.lists !== null`, "the inspection sheet's tab, once the daemon read the records");
  }, 180_000);

  afterEach(async () => {
    const errors = await value(`window.__late.errors.splice(0)`);
    await value(`Object.assign(window.__late, { keep: [], kept: [], swallow: [] })`);
    expect(errors, "the errors the page's code threw").toEqual([]);
  });
  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    made?.remove();
    bare?.remove();
    filled?.remove();
    nested?.remove();
  }, STOP_MS);

  it("opens the finding's file at the finding's lines at the release, whichever of the finding's answers, all of them or a refusal of one arrive during the press, and draws and says nothing of them after (#1971, S1 and S2)", async () => {
    const arrivals: [string, () => Promise<unknown>][] = [
      ...READS.map((kind): [string, () => Promise<unknown>] => [kind, () => hand(kind)]),
      ["all three", () => hand(...READS)],
      ...READS.map((kind): [string, () => Promise<unknown>] => [`a refusal of ${kind}`, () => refuse(kind, "The daemon refused the read.")]),
    ];
    for (const [arrives, meanwhile] of arrivals) {
      await toFinding(...READS);
      await keptBack(3);
      expect(await pressWhile(FINDING, meanwhile), arrives).toEqual(UNTOUCHED);
      await app.until(OPENED, `the finding's file in the Files tab, after ${arrives} arrived during the press`);
      expect(await value(`[document.getElementById("changes").childElementCount, document.getElementById("status").textContent.includes("refused")]`), arrives).toEqual([0, false]);
    }
  });

  it("draws the finding's answers after the release where the press left the finding as it stands, a refusal among them (#1971, S3)", async () => {
    await toFinding(...READS);
    await keptBack(3);
    expect(await pressWhile("#changes .finding-says", () => hand(...READS))).toEqual(UNTOUCHED);
    await app.until(DRAWN, "both halves of the finding");

    await toFinding(...READS);
    await keptBack(3);
    expect(await pressWhile("#changes .finding-says", () => refuse("fileAt", "The daemon refused the read."))).toEqual(UNTOUCHED);
    await app.until(`document.querySelector("#changes .finding-refused")?.textContent === "The daemon refused the read."`, "the refusal in the file's half");
  });

  it("stages the pressed hunk where the lines of its file, the answer to another control's act, the refusal of a read of the list or that of a commit arrives during the press, and draws each after the release (#1971, S4)", async () => {
    const second = `${HUNK}[data-second]`;
    /** Marks the control of the second hunk, for the press. */
    const markSecond = (): Promise<unknown> => value(`[...document.querySelectorAll('${HUNK}')].at(-1).toggleAttribute("data-second", true)`);
    /** Presses the second hunk's control while `meanwhile` runs, and waits until git holds that hunk and no other staged. */
    const stagesSecond = async (arrives: string, meanwhile: () => Promise<unknown>): Promise<void> => {
      await markSecond();
      await countAnew();
      expect(await pressWhile(second, meanwhile), arrives).toEqual(UNTOUCHED);
      await app.until(`window.__late.sent.some((message) => message.type === "changeIndex")`, `the act of the pressed control, after ${arrives}`);
      expect((await sent<{ path: string; hunk: { newStart: number } }>("changeIndex")).map(({ path, hunk }) => [path, hunk.newStart > 20]), arrives).toEqual([["two.txt", true]]);
    };
    const back = async (): Promise<void> => {
      await keep();
      await until(() => staged() !== "" || undefined, "the pressed hunk staged");
      await app.until(`document.querySelectorAll('${HUNK}').length === 1 && !document.querySelector("#changes[data-reading]")`, "the hunk that is not staged alone, once the tab read its source again");
    };

    await toHunks();
    await keep("diffFile");
    writeFileSync(join(found.worktree, "two.txt"), TWO("line 2, changed again", "line 38, changed"));
    await app.click("#changes .changes-bar > button.quiet");
    await keptBack(1);
    await stagesSecond("the file's lines", () => hand("diffFile"));
    await app.until(`[...document.querySelectorAll("#changes .cm-line")].some((line) => line.textContent === "line 2, changed again")`, "the lines that arrived during the press");
    await back();

    // The refusal of a read again, which would take the place of every file.
    await toHunks();
    await keep("diffFiles");
    await app.click("#changes .changes-bar > button.quiet");
    await keptBack(1);
    await stagesSecond("a refusal of the list", () => refuse("diffFiles", "The daemon refused the list."));
    await back();

    // The act of the first hunk's control is answered while the second's is pressed: the tab reads its source again after the release.
    await toHunks();
    await keep("indexChanged");
    await app.click(HUNK);
    await keptBack(1);
    await stagesSecond("the answer to another act", async () => {
      await hand("indexChanged");
      expect(await sent("readDiffFiles")).toEqual([]);
    });
    await keep();
    await app.until(`window.__late.sent.some((message) => message.type === "readDiffFiles")`, "the source read again");
    await app.until(`document.querySelectorAll('${HUNK}').length === 0`, "both hunks staged");
    expect(staged()).toBe("two.txt\n");

    // A refused commit, whose words make the bar taller, above the files.
    await toHunks();
    await value(`Object.assign(window.__late, { swallow: ["commitStaged"] })`);
    await countAnew();
    await app.click('#changes button[data-hand-act="commit"]');
    const [commit] = await sent<{ requestId: number }>("commitStaged");
    await stagesSecond("a refused commit", () => value(`window.__late.hand(JSON.stringify({ type: "error", requestId: ${String(commit?.requestId)}, message: "Nothing was committed: the daemon refused." }))`));
    await app.until(`document.querySelector("#changes .hand-refused")?.textContent === "Nothing was committed: the daemon refused."`, "the refusal in the commit bar");
    await back();
  });

  it("opens the list of the line comments at a press of their count where two answers of theirs arrive during it, and then shows what the later one says (#1971, S4)", async () => {
    await toHunks();
    await keep("lineComments");
    const add = (line: number, text: string): void => socket?.send(JSON.stringify({ type: "addLineComment", requestId: 50 + line, workItemId: found.id, source: { kind: "branch" }, path: "feature.txt", start: { side: "new", line }, end: { side: "new", line }, text }));
    add(1, "The first comment");
    await keptBack(1);
    add(1, "The second comment");
    await keptBack(2);
    const before = await value<string>(`document.querySelector("#changes .line-comments-count").textContent`);
    expect(await pressWhile("#changes .line-comments-count", () => hand("lineComments", "lineComments"))).toEqual(UNTOUCHED);
    await app.until(`document.querySelectorAll("#changes .line-comments-list .line-comment-row").length === 2`, "the open list with both comments");
    expect(await value<string>(`document.querySelector("#changes .line-comments-count").textContent`)).not.toBe(before);
    // The open list stands over the files of the next case.
    await app.click("#changes .line-comments-count");
  });

  it("draws and says nothing of the answers for a source the click left, where the lines of a file, the list and the line comments arrive during the press of the file's Open file (#1971, S3)", async () => {
    await toHunks();
    await keep("diffFiles", "diffFile", "lineComments");
    // One Refresh asks for the list, and each hand of a file's lines is made of the request the list then sends for them.
    socket?.send(JSON.stringify({ type: "addLineComment", requestId: 71, workItemId: found.id, source: { kind: "branch" }, path: "feature.txt", start: { side: "new", line: 1 }, end: { side: "new", line: 1 }, text: "A comment more" }));
    await app.click("#changes .changes-bar > button.quiet");
    await keptBack(2);
    await hand("diffFiles");
    await app.until(`window.__late.kept.some((text) => JSON.parse(text).type === "diffFile")`, "the file's lines kept back");
    await app.click("#changes .changes-bar > button.quiet");
    await app.until(`window.__late.kept.some((text) => JSON.parse(text).type === "diffFiles")`, "the list kept back again");
    expect(await pressWhile('#changes [data-path="two.txt"] .file-head > button.quiet:not([data-index-act])', () => hand("diffFile", "diffFiles", "lineComments"))).toEqual(UNTOUCHED);
    await app.until(`${inFront("files")} && document.querySelector("#files .file-head .path")?.textContent === "two.txt"`, "the file in the Files tab");
    await value(FRAMES_PAST);
    expect(await value(`document.getElementById("changes").childElementCount`)).toBe(0);
  });

  it("draws the lines of the files a drag reaches before its release, of the tab's scroll bar and of a selection, brings a pane that starts during the drag in front only after it, and keeps every other press held where something scrolls under it, a press on a control among them (#1971, S4; #2072, S13)", async () => {
    const many = Array.from({ length: 30 }, (_, at) => `many/file-${String(at + 10)}.txt`);
    mkdirSync(join(found.worktree, "many"));
    for (const path of many) writeFileSync(join(found.worktree, path), Array.from({ length: 60 }, (_, at) => `line ${String(at + 1)} of ${path}`).join("\n") + "\n");
    git(found.worktree, "add", "--intent-to-add", "many");
    /** The paths of the files on the screen below the tab's bar, each with whether its lines are drawn. */
    const onScreen = `(() => {
      const tab = document.getElementById("changes").getBoundingClientRect();
      return [...document.querySelectorAll("#changes .diff-file")].filter((file) => { const box = file.getBoundingClientRect(); return box.bottom > tab.top + 100 && box.top < tab.bottom; })
        .map((file) => ({ path: file.dataset.path, lines: file.querySelector(".cm-line") !== null }));
    })()`;
    const reached = `(() => { const files = ${onScreen}; return document.getElementById("changes").scrollTop > 2000 && files.length > 0 && files.every(({ lines }) => lines); })()`;
    const mouse = (type: string, at: { x: number; y: number }, more: Record<string, unknown> = {}): Promise<unknown> => app.rawInput("Input.dispatchMouseEvent", { type, ...at, ...more });
    const LEFT = { button: "left", buttons: 1, clickCount: 1 };
    /** The tab at its start again on the source, with the lists of files drawn. */
    const atStart = async (): Promise<{ x: number; y: number }> => {
      await openView(found);
      await app.click("#place-tabs .tab.changes .label");
      await value(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = "unstaged"; chooser.dispatchEvent(new Event("change")); })()`);
      await app.until(`document.querySelectorAll('#changes .diff-file[data-path^="many/"]').length === 30 && document.querySelector('#changes [data-path="${many[0] ?? ""}"] .cm-line')`, "the files, with the first one's lines");
      await value(`document.getElementById("changes").scrollTop = 0`);
      await value(FRAMES_PAST);
      return value(`(() => { const box = document.getElementById("changes").getBoundingClientRect(); return { x: box.right - 7, y: box.top + 12 }; })()`);
    };
    try {
      // The scroll bar, given a width as macOS shows it where scroll bars always stand.
      await value(`document.head.append(Object.assign(document.createElement("style"), { id: "wide-bar", textContent: "#changes::-webkit-scrollbar { width: 14px; } #changes::-webkit-scrollbar-thumb { background: grey; }" }))`);
      await openView(found);
      await keep("started");
      await app.click('#pane-buttons button[data-kind="shell"]');
      await keptBack(1);
      const pane = await value<number>(`JSON.parse(window.__late.kept[0]).session.id`);
      const bar = await atStart();
      await mouse("mousePressed", bar, LEFT);
      await mouse("mouseMoved", { x: bar.x, y: bar.y + 200 }, LEFT);
      await app.until(reached, "the lines of the files the scroll bar was dragged to, with the button held");
      await hand("started");
      await value(FRAMES_PAST);
      expect(await value(`[document.getElementById("stage").hidden, document.getElementById("changes").hidden]`)).toEqual([true, false]);
      await mouse("mouseReleased", { x: bar.x, y: bar.y + 200 }, { button: "left", clickCount: 1 });
      await app.until(`!document.getElementById("stage").hidden && document.querySelector("#tabs .tab.active .label")?.dataset.keyboard === "pane ${String(pane)}"`, "the started pane in front, once the drag ended");
      await keep();
      socket?.send(JSON.stringify({ type: "close", id: pane }));

      // A selection, from a line of the first file, with the wheel turned while the button is held.
      await atStart();
      const line = await value<{ x: number; y: number }>(`(() => { const box = document.querySelector('#changes [data-path="${many[0] ?? ""}"] .cm-line').getBoundingClientRect(); return { x: box.x + 40, y: box.y + box.height / 2 }; })()`);
      await mouse("mousePressed", line, LEFT);
      await mouse("mouseMoved", { x: line.x + 30, y: line.y + 40 }, LEFT);
      await mouse("mouseWheel", { x: line.x + 30, y: line.y + 40 }, { deltaX: 0, deltaY: 5000, buttons: 1 });
      await app.until(reached, "the lines of the files the selection reached, with the button held");
      await mouse("mouseReleased", { x: line.x + 30, y: line.y + 40 }, { button: "left", clickCount: 1 });

      // No drag of the tab: a scroll of a file's own text sideways, and a scroll of the tab under a press beside it.
      const FIRST = `#changes [data-path="${many[0] ?? ""}"]`;
      const byPage = `document.getElementById("changes").scrollTop += 4`;
      for (const [pressed, scroll] of [
        [`${FIRST} .cm-line`, `document.querySelector('${FIRST} .cm-scroller').dispatchEvent(new Event("scroll"))`],
        ["#view-title", byPage],
      ] as const) {
        await atStart();
        await keep("diffFiles");
        await app.click("#changes .changes-bar > button.quiet");
        await keptBack(1);
        expect(await pressWhile(pressed, async () => {
          await value(scroll);
          await value(FRAMES_PAST);
          await refuse("diffFiles", "The daemon refused the list.");
        }), pressed).toEqual(UNTOUCHED);
        await app.until(`document.querySelectorAll("#changes .diff-file").length === 0`, "the refusal in place of the files, after the release");
        await keep();
        await app.click("#changes .changes-bar > button.quiet");
      }

      // A control, under which the page itself scrolls the tab, as a draw that puts the reader's place back does.
      await atStart();
      await keep("diffFiles");
      await app.click("#changes .changes-bar > button.quiet");
      await keptBack(1);
      expect(await pressWhile(`${FIRST} .file-head > button.quiet:not([data-index-act])`, async () => {
        await value(byPage);
        await value(FRAMES_PAST);
        expect(await value(`document.getElementById("changes").scrollTop`)).toBe(4);
        await refuse("diffFiles", "The daemon refused the list.");
      })).toEqual(UNTOUCHED);
      await app.until(`${inFront("files")} && document.querySelector("#files .file-head .path")?.textContent === "${many[0] ?? ""}"`, "the file in the Files tab");
    } finally {
      await value(`document.getElementById("wide-bar")?.remove()`);
      git(found.worktree, "reset", "--quiet");
      rmSync(join(found.worktree, "many"), { recursive: true });
    }
  });

  it("keeps the open menu of the tab's source open where an answer arrives, and draws the answer once the menu closed (#1971, S5)", async () => {
    await toFinding(...READS);
    await keptBack(3);
    const CHOOSER = "#changes .changes-bar select";
    const systems = await menuInPage(app, CHOOSER);
    await value(`document.querySelector("${CHOOSER}").toggleAttribute("data-open-here", true)`);
    await app.cdp("Runtime.evaluate", { expression: `document.querySelector("${CHOOSER}").showPicker()`, userGesture: true });
    await app.until(`document.querySelector("${CHOOSER}:open")`, "the chooser's menu open");
    await hand(...READS);
    // A wait that measures time on purpose: an answer that did not wait for the menu is drawn within it.
    await pause(3 * MENU_ASK_MS, "the span in which the hold asks more than once whether the menu stands open");
    expect(await value(`[document.querySelector("${CHOOSER}[data-open-here]:open") !== null, document.querySelector("#changes .finding-reading") !== null]`)).toEqual([true, true]);
    // The open menu holds the keyboard.
    await app.key(":focus", KEYS.Escape);
    await app.until(DRAWN, "both halves of the finding once the menu closed");
    await systems();
  });

  it("puts the inspection sheet in front at a press of its tab where the Files tab's tree arrives during the press (#2072, S4)", async () => {
    await toTree();
    expect((await pressWhile("#place-tabs .tab.back .label", () => hand("folder"))).stood).toBe(true);
    await app.until(`document.querySelector("#place-tabs .tab.back.active") && !document.getElementById("back").hidden`, "the inspection sheet, after the click");
    await value(FRAMES_PAST);
    expect(await value(`document.querySelector("#place-tabs .tab.back.active") !== null`)).toBe(true);
  });

  describe("on the inspection sheet while it reads its records anew (#2187)", () => {
    const PLACE = "#back .finding .places .open";
    const ROUND = '#back .stage[data-line="round 1"]';
    const says = `document.querySelector("#changes .finding-says")?.textContent`;
    /** The words of the Changes tab over the finding the sheet drew, at the place it named. */
    const SEEN = `${inFront("changes")} && ${says}?.startsWith("Finding 1 of round 1: feature.txt, line 1,")`;
    let told = 0;

    /**
     * Hands the page the daemon's last lists with other records of the first
     * work item, as after a commit on its branch, and with the second one's
     * told as holding records too. The sheet asks for its records and its
     * ledger anew, and both answers are kept back once the daemon gave them,
     * the daemon's own lists from then on among what is kept.
     */
    const readsAnew = async (): Promise<void> => {
      await keep("inbox", "backRecords", "ledger");
      told += 1;
      await value(`(() => { const lists = JSON.parse(window.__late.lists); for (const each of lists.workItems) { const told = lists.workItems.find(({ id }) => id === ${String(found.id)}); if (each.id === ${String(found.id)} || each.id === ${String(other.id)}) each.recorded = { ...told.recorded, commits: ${String(told)} }; if (each.id === ${String(other.id)}) each.inspection = told.inspection; } window.__late.hand(JSON.stringify(lists)); })()`);
      await answerKept("readBackRecords");
      await answerKept("readLedger");
    };
    /** Opens the sheet of the first work item with its finding's place drawn, and has it read its records anew. */
    const sheetReadsAnew = async (): Promise<void> => {
      await keep();
      await openView(found);
      await app.click("#place-tabs .tab.back .label");
      await app.until(`document.querySelector("#place-tabs .tab.back.active") && document.querySelector("${PLACE}")`, "the sheet with its finding's place");
      await readsAnew();
    };
    const answers = (): Promise<unknown> => hand("backRecords", "ledger");
    /** Has the kept answer's round 1 hold the finding given in place of its own. */
    const nowHolds = (finding: { number: number; path: string; lines: string }): Promise<unknown> =>
      value(`(() => { const at = window.__late.kept.findIndex((text) => JSON.parse(text).type === "backRecords"); const answer = JSON.parse(window.__late.kept[at]); const [round] = answer.records.rounds; round.findings = [{ ...round.findings[0], number: ${String(finding.number)}, places: [${JSON.stringify({ path: finding.path, lines: finding.lines })}] }]; window.__late.kept[at] = JSON.stringify(answer); })()`);
    const placed = (): Promise<string[]> => value(`[...document.querySelectorAll("${PLACE}")].map((place) => place.textContent)`);

    // The lists a case handed over give way to the daemon's own, so the next case starts from what the daemon says.
    afterEach(() => value(`window.__late.hand(window.__late.lists)`));

    it("opens the finding the person sees at a press of its place before the answers come, and as answers arrive during the press whose records name another place for it", async () => {
      await sheetReadsAnew();
      await app.click(PLACE);
      await app.until(SEEN, "the finding the sheet drew, in the Changes tab, with the sheet's answers still kept back");

      // The records came and the ledger did not, so the sheet stands as it was drawn.
      await sheetReadsAnew();
      await nowHolds({ number: 1, path: "two.txt", lines: "2" });
      await hand("backRecords");
      await app.click(PLACE);
      await app.until(SEEN, "the finding the sheet drew, with the ledger alone kept back");

      await sheetReadsAnew();
      await nowHolds({ number: 1, path: "two.txt", lines: "2" });
      await pressWhile(PLACE, answers);
      await app.until(SEEN, "the finding the person saw, though the records name another place for it now");
    });

    it("opens nothing of another finding: it draws the records that no longer hold the finding, and shows no place of its own on another work item's sheet that waits", async () => {
      await sheetReadsAnew();
      const [before] = await placed();
      await nowHolds({ number: 2, path: "two.txt", lines: "2" });
      expect(await placed()).toEqual([before]);
      await answers();
      await app.until(`document.querySelector("${PLACE}")?.textContent.includes("two.txt")`, "the sheet drawn from the records that came");
      expect(await placed()).not.toContain(before);
      await app.click(PLACE);
      await app.until(`${inFront("changes")} && ${says}?.startsWith("Finding 2 of round 1: two.txt, line 2,")`, "the finding the records hold now");

      await sheetReadsAnew();
      await openView(other);
      await app.until(`document.querySelector("#back .back-waits")?.textContent === "Reading the records."`, "the other work item's sheet, which waits for its answers");
      expect(await placed()).toEqual([]);
    });

    it("shows a stage's record and hides it at the press, and keeps what the press asked for once the answers come", async () => {
      const button = `document.querySelector('${ROUND} .show')`;
      const text = `document.querySelector('${ROUND} .record-text')`;
      await sheetReadsAnew();
      await app.click(`${ROUND} .show`);
      await app.until(`${text}?.textContent.includes("Review round 1")`, "round 1's record, with the sheet's answers still kept back");
      await answers();
      await value(FRAMES_PAST);
      expect(await value(`[${button}.textContent, ${text} !== null]`)).toEqual(["Hide the record", true]);

      await readsAnew();
      await app.click(`${ROUND} .show`);
      await app.until(`${button}.textContent === "Show the record" && ${text} === null`, "round 1's record hidden, with the sheet's answers still kept back");
      await answers();
      await value(FRAMES_PAST);
      expect(await value(`[${button}.textContent, ${text} === null]`)).toEqual(["Show the record", true]);

      // The sheet asks once more before the first answers came, and the record pressed meanwhile stays.
      await readsAnew();
      await app.click(`${ROUND} .show`);
      await app.until(`${text} !== null`, "round 1's record, pressed while the first answers are kept back");
      await readsAnew();
      await answers();
      await value(FRAMES_PAST);
      expect(await value(`[${button}.textContent, ${text}?.textContent.includes("Review round 1")]`)).toEqual(["Hide the record", true]);
    });

    it("keeps a record that was open before the sheet read anew, with its text read again once the answers came, and lets it go where the sheet holds its line no more", async () => {
      const button = `document.querySelector('${ROUND} .show')`;
      const text = `document.querySelector('${ROUND} .record-text')`;
      const later = "# Review round 1, as a later commit holds it";
      await keep();
      await openView(found);
      await app.click("#place-tabs .tab.back .label");
      await app.until(button, "the sheet with round 1's line");
      await app.click(`${ROUND} .show`);
      await app.until(`${text}?.textContent.includes("Review round 1")`, "round 1's record");
      await value(`window.__stood = ${text}`);
      await readsAnew();
      await value(`window.__late.keep.push("recordFile")`);
      await answers();
      // The record is asked for again, and the older text stands until the answer comes.
      await answerKept("readRecordFile");
      await value(FRAMES_PAST);
      expect(await value(`[${button}.textContent, window.__stood.isConnected]`)).toEqual(["Hide the record", true]);
      await value(`(() => { const at = window.__late.kept.findIndex((text) => JSON.parse(text).type === "recordFile"); window.__late.kept[at] = JSON.stringify({ ...JSON.parse(window.__late.kept[at]), text: ${JSON.stringify(later)} }); })()`);
      await hand("recordFile");
      await app.until(`${text}?.textContent === ${JSON.stringify(later)}`, "round 1's record as the answer holds it now");

      // The record goes with its line, and a later sheet that holds the line again shows none.
      await readsAnew();
      await value(`(() => { for (const [at, text] of window.__late.kept.entries()) { const answer = JSON.parse(text); if (answer.type === "backRecords") Object.assign(answer.records, { rounds: [], left: [] }); if (answer.type === "ledger") answer.entries = []; window.__late.kept[at] = JSON.stringify(answer); } })()`);
      await answers();
      await app.until(`document.querySelector('${ROUND}') === null && document.querySelector("#back .back-head") !== null`, "the sheet with no line of round 1");
      await readsAnew();
      await answers();
      await app.until(button, "round 1's line again");
      expect(await value(`[${button}.textContent, ${text} === null]`)).toEqual(["Show the record", true]);
    });

    it("shows a record that an open line names only now beside the one that stood open", async () => {
      await keep();
      await openView(found);
      await app.click("#place-tabs .tab.back .label");
      await app.until(`document.querySelector('${ROUND} .show')`, "the sheet with round 1's line");
      await app.click(`${ROUND} .show`);
      await app.until(`document.querySelector('${ROUND} .record-text')?.textContent.includes("Review round 1")`, "round 1's record");
      await readsAnew();
      // The worktree holds no file of the second path, so the daemon refuses it, and the refusal stands under it.
      await value(`(() => { const at = window.__late.kept.findIndex((text) => JSON.parse(text).type === "backRecords"); const answer = JSON.parse(window.__late.kept[at]); const stage = answer.records.left.find(({ kind, round }) => kind === "round" && round === 1); stage.paths = [...stage.paths, "trail/rounds/round-1-more.md"]; window.__late.kept[at] = JSON.stringify(answer); })()`);
      await answers();
      await app.until(`document.querySelectorAll('${ROUND} .record-path').length === 2 && document.querySelector('${ROUND} .record-text')?.textContent.includes("Review round 1") && document.querySelector('${ROUND} .record-refused')`, "both paths under the line, the new one with the daemon's refusal");
    });

    it("marks the stages of a place of the approval line at its press, before the answers come", async () => {
      // Each scroll of a part of the sheet, by the part's class.
      await value(`(() => { window.__scrolls = []; const scroll = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (...given) { if (this.closest("#back")) window.__scrolls.push(this.className); return scroll.apply(this, given); }; })()`);
      await sheetReadsAnew();
      await app.click('#view-detail section.approval .place[data-role="proofer"] button.press');
      await app.until(`document.querySelector("#back .round.marked")`, "the proofer's round marked, with the sheet's answers still kept back");
      expect(await value("window.__scrolls")).toEqual(["round marked"]);
      // The answers scroll it no second time, so the person's own scroll stays.
      await answers();
      await value(FRAMES_PAST);
      expect(await value("window.__scrolls")).toEqual(["round marked"]);
    });
  });

  it("raises the notification of a chain that stopped at once where the lists that say so arrive during a press, and draws them after the release (#2072, S10)", async () => {
    await toFinding();
    await app.until(DRAWN, "both halves of the finding");
    await keep("inbox");
    await value(`window.__notifications.length = 0`);
    const told = (): Promise<string[]> => value(`window.__notifications.map(({ title }) => title)`);
    const line = `document.querySelector('#repositories button[data-work-item="${String(other.id)}"]').outerHTML`;
    const before = await value<string>(line);
    expect(await pressWhile("#changes .finding-says", async () => {
      await value(`(() => {
        const lists = JSON.parse(window.__late.lists);
        Object.assign(lists.workItems.find((each) => each.id === ${String(other.id)}), { title: "Stopped meanwhile", chain: { state: "stopped", says: "Stopped.", stages: [], since: Date.now() } });
        window.__late.hand(JSON.stringify(lists));
      })()`);
      expect(await told()).toEqual(["Stopped meanwhile"]);
      expect(await value(line)).toBe(before);
    })).toEqual(UNTOUCHED);
    await app.until(`${line}.includes("Stopped meanwhile")`, "the work item's line as the lists have it, after the release");
    expect(await told()).toEqual(["Stopped meanwhile"]);
    await value(`window.__late.hand(window.__late.kept.at(-1) ?? window.__late.lists)`);
  });

  it("brings a pane that starts during the press in front after the click, the later of two in front of the earlier, and leaves the clicked file in front where the lists dropped the pane meanwhile (#1971, S6)", async () => {
    const start = async (): Promise<number> => {
      await openView(found);
      await keep("started");
      await app.click('#pane-buttons button[data-kind="shell"]');
      await keptBack(1);
      const pane = await value<number>(`JSON.parse(window.__late.kept[0]).session.id`);
      await toFindingAsKept();
      await app.until(DRAWN, "both halves of the finding");
      return pane;
    };
    /** The finding's file asked for by the click, which the view shows only until the pane comes in front. */
    const clicked = `window.__late.sent.some((message) => message.type === "readWorktreeFile" && message.path === "feature.txt")`;

    const pane = await start();
    expect(await pressWhile(FINDING, () => hand("started"))).toEqual(UNTOUCHED);
    await app.until(`${clicked} && !document.getElementById("stage").hidden && document.querySelector("#tabs .tab.active")`, "the started pane in front, after the click");
    // The pane is not let go before it came in front, so it is taken once.
    expect((await sent<{ id: number }>("detach")).map(({ id }) => id)).not.toContain(pane);

    // Of two panes the second's answer comes right after the click, before the page ran what the press kept.
    await openView(found);
    await keep("started");
    await app.click('#pane-buttons button[data-kind="shell"]');
    await keptBack(1);
    await app.click('#pane-buttons button[data-kind="shell"]');
    await keptBack(2);
    const later = await value<number>(`JSON.parse(window.__late.kept[1]).session.id`);
    await toFindingAsKept();
    await app.until(DRAWN, "both halves of the finding");
    expect(await pressWhile(FINDING, async () => {
      await hand("started");
      await value(`window.addEventListener("click", () => window.__late.hand(window.__late.take("started")), { once: true })`);
    })).toEqual(UNTOUCHED);
    await app.until(`document.querySelector("#tabs .tab.active")`, "a started pane in front");
    await value(FRAMES_PAST);
    expect(await value(`document.querySelector("#tabs .tab.active .label").dataset.keyboard`)).toBe(`pane ${String(later)}`);

    const dropped = await start();
    expect(await pressWhile(FINDING, async () => {
      await hand("started");
      socket?.send(JSON.stringify({ type: "close", id: dropped }));
      await app.until(`!window.__late.sessions.includes(${String(dropped)})`, "the lists without the pane");
    })).toEqual(UNTOUCHED);
    await app.until(OPENED, "the finding's file in the Files tab");
    socket?.send(JSON.stringify({ type: "close", id: pane }));
  });

  it("puts the view of a work item that was made in front after the click, and leaves the clicked file in front where the lists dropped the work item meanwhile (#1971, S7)", async () => {
    const make = async (title: string): Promise<number> => {
      await toFinding();
      await app.until(DRAWN, "both halves of the finding");
      await keep("workItemCreated");
      await value(`window.__late.socket.send(${JSON.stringify(JSON.stringify({ type: "createWorkItem", requestId: 999_000, repo: made.repo, title, kind: "shell", cols: 80, rows: 24 }))})`);
      await keptBack(1);
      const id = await value<number>(`JSON.parse(window.__late.kept[0]).workItem.id`);
      await app.until(`window.__late.items.includes(${String(id)})`, "the lists with the new work item");
      return id;
    };
    await make("Made while a press is held");
    expect(await pressWhile(FINDING, () => hand("workItemCreated"))).toEqual(UNTOUCHED);
    await app.until(`${viewOf("Made while a press is held")} && window.__late.sent.some((message) => message.type === "readWorktreeFile" && message.path === "feature.txt")`, "the new work item's view, after the click");

    const goes = await make("Made and deleted while a press is held");
    expect(await pressWhile(FINDING, async () => {
      await hand("workItemCreated");
      await withoutItem(goes);
    })).toEqual(UNTOUCHED);
    await app.until(OPENED, "the finding's file in the Files tab");
    await value(`window.__late.hand(window.__late.lists)`);
  });

  it("opens the archive dialog after the click where its plan arrives during the press, and none where the lists dropped the work item meanwhile (#1971, S7)", async () => {
    const ask = async (): Promise<void> => {
      await keep("archivePlan");
      await app.click(`#repositories button[data-work-item="${String(other.id)}"]`, { button: "right" });
      await app.until(`document.querySelector('[role="menu"]')`, "the work item's menu");
      await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Archive").click()`);
      await keptBack(1);
      await toFindingAsKept();
      await app.until(DRAWN, "both halves of the finding");
    };
    const DIALOG = `document.getElementById("sessions-dialog").open`;
    // An archive asked for another work item meanwhile takes the place of the first, whose plan opens nothing.
    await ask();
    expect(await pressWhile(FINDING, async () => {
      await hand("archivePlan");
      // The plan asked for now is not kept back: it can arrive while the press is still down, and nothing would hand it over.
      await value(`(() => {
        window.__late.keep = [];
        document.querySelector('#repositories button[data-work-item="${String(found.id)}"]').dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
        [...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Archive").click();
      })()`);
    })).toEqual(UNTOUCHED);
    await app.until(DIALOG, "the archive dialog of the work item asked for last");
    expect(await value(`document.getElementById("sessions-head").textContent`)).toBe(`Archive ${found.title}`);
    await app.click("#sessions-cancel");

    await ask();
    expect(await pressWhile(FINDING, async () => {
      await hand("archivePlan");
      expect(await value(DIALOG)).toBe(false);
    })).toEqual(UNTOUCHED);
    await app.until(`${DIALOG} && ${OPENED}`, "the archive dialog over the clicked file");
    await app.click("#sessions-cancel");

    await ask();
    expect(await pressWhile(FINDING, async () => {
      await hand("archivePlan");
      await withoutItem(other.id);
    })).toEqual(UNTOUCHED);
    await app.until(OPENED, "the finding's file in the Files tab");
    expect(await value(DIALOG)).toBe(false);
    await value(`window.__late.hand(window.__late.lists)`);
  });

  it("opens the dialog of the records place after the click where the lists that hold a registered repository arrive during the press, and none where later lists say it holds the place (#1971, S7)", async () => {
    const register = async (folder: string): Promise<void> => {
      await app.click("#new-work-item");
      await app.until(`document.getElementById("work-item-dialog").open`, "the form");
      await app.click("#work-item-register-only");
      await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(folder)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
      await app.click("#work-item-create");
      await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed at the registration's answer");
    };
    const DIALOG = `document.getElementById("records-dialog").open`;
    /** Registers a repository with the lists kept back, and presses the finding's button while the lists that hold it arrive, then `then` runs. */
    const pressAsListed = async (folder: string, then: () => Promise<unknown>): Promise<void> => {
      await toFinding();
      await app.until(DRAWN, "both halves of the finding");
      await keep("inbox");
      // The lists that follow a registration's answer are read as its own for one second, which the page's clock stands still for here.
      await value(`(() => { const now = Date.now(); window.__clock = Date.now; Date.now = () => now; })()`);
      try {
        await register(folder);
        await app.until(`window.__late.kept.some((text) => JSON.parse(text).repositories.some((each) => each.folder === ${JSON.stringify(folder)}))`, "the lists that hold the repository");
        expect(await pressWhile(FINDING, async () => {
          await value(`window.__late.hand(window.__late.kept.at(-1))`);
          await then();
        })).toEqual(UNTOUCHED);
        await app.until(OPENED, "the finding's file in the Files tab");
      } finally {
        await value(`Date.now = window.__clock`);
      }
    };
    // Later lists say that the repository holds the place by then.
    await pressAsListed(filled.repo, () => value(`(() => {
      const lists = JSON.parse(window.__late.kept.at(-1));
      const records = lists.repositories.find((each) => each.folder === ${JSON.stringify(filled.repo)}).records;
      Object.assign(records, { root: "agentory", check: ".github/workflows/owlery-inspection.yml" });
      window.__late.hand(JSON.stringify(lists));
    })()`));
    await value(FRAMES_PAST);
    expect(await value(DIALOG)).toBe(false);

    await pressAsListed(bare.repo, async () => expect(await value(DIALOG)).toBe(false));
    await app.until(DIALOG, "the dialog of the records place over the clicked file");
    await app.click("#records-cancel");
  });

  it("opens the dialog of the records place for a repository registered by a folder inside it, where the lists that hold it came before the press that kept the registration's answer ended (#2072, S7)", async () => {
    await keep("done");
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, "the form");
    await app.click("#work-item-register-only");
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(join(nested.repo, "inner"))}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#work-item-create");
    await keptBack(1);
    await app.until(`JSON.parse(window.__late.lists).repositories.some((each) => each.folder === ${JSON.stringify(nested.repo)})`, "the lists that hold the repository, taken by the window");
    const held = await app.press("#work-item-repo");
    await hand("done");
    await value(FRAMES_PAST);
    expect(await value(`[document.getElementById("work-item-dialog").open, document.getElementById("records-dialog").open]`)).toEqual([true, false]);
    await held.release();
    await app.until(`!document.getElementById("work-item-dialog").open && document.getElementById("records-dialog").open`, "the dialog of the records place in the form's place, after the release");
    await app.click("#records-cancel");
  });

  it("keeps the view of a work item the lists dropped until the release, where another answer has the view drawn, and stays on the view the click opened, or on that view where the lists hold its work item again (#1971, S8)", async () => {
    const drops = async (): Promise<void> => {
      await withoutItem(found.id);
      await hand("folder");
      expect(await value(viewOf(found.title))).toBe(true);
    };
    await toTree();
    expect((await pressWhile("#files .files-says", drops)).stood).toBe(true);
    await app.until(`!document.getElementById("inbox-screen").hidden && document.getElementById("work-item-view").hidden`, "the inbox after the release");
    await value(`window.__late.hand(window.__late.lists)`);

    // The lists hold the work item again by the release.
    await toTree();
    expect((await pressWhile("#files .files-says", async () => {
      await drops();
      await value(`window.__late.hand(window.__late.lists)`);
    })).stood).toBe(true);
    await value(FRAMES_PAST);
    expect(await value(viewOf(found.title))).toBe(true);

    await toTree();
    expect((await pressWhile(`#repositories button[data-work-item="${String(other.id)}"]`, drops)).stood).toBe(true);
    await app.until(viewOf(other.title), "the view the click opened");
    // The draws the press kept ran in a task after the release, which these frames are past.
    await value(FRAMES_PAST);
    expect(await value(viewOf(other.title))).toBe(true);
    await value(`window.__late.hand(window.__late.lists)`);
  });

  it("keeps the files where they stand under a press where a new inspection asked for from the commit bar is refused during it, and says the refusal after the release (#1971, S4)", async () => {
    // A commit after the cleared inspection has the commit bar offer a new one.
    git(found.worktree, "reset", "--quiet");
    writeFileSync(join(found.worktree, "later.txt"), "a line after the inspection\n");
    git(found.worktree, "add", "later.txt");
    git(found.worktree, "commit", "--quiet", "-m", "feat: a line after the inspection");
    await toHunks();
    const OFFER = "#changes .way-back .new-inspection button";
    await app.until(`document.querySelector("${OFFER}")?.checkVisibility()`, "the control of a new inspection in the commit bar");
    await value(`Object.assign(window.__late, { swallow: ["startInspection"], sent: [] })`);
    await app.click(OFFER);
    const [asked] = await sent<{ requestId: number }>("startInspection");
    const top = (): Promise<number> => value(`document.querySelector("#changes .changes-files").getBoundingClientRect().top`);
    const before = await top();
    expect(await pressWhile("#changes .changes-says", async () => {
      await value(`window.__late.hand(JSON.stringify({ type: "error", requestId: ${String(asked?.requestId)}, message: "No inspection was started: the daemon refused it." }))`);
      expect(await top()).toBe(before);
    })).toEqual(UNTOUCHED);
    await app.until(`document.querySelector("#changes .way-back .refusal").textContent.includes("the daemon refused it")`, "the refusal under the control");
  });
});
