// layer: app
// The Files tab in the built app, on the daemon it starts and a repository
// of real git. It starts the app once, in the background, on a temporary
// repository whose base commit holds a `.gitignore` that ignores `.env` and
// `node_modules/`, a folder `src` of four short files and a file of 300
// lines, and a file `gone.txt` at the top. The login shell is a script that
// names a script CLI, so no real `claude` runs: a pane it starts ends at
// once, and its tab stays. A second client of the daemon makes two work
// items and gives each its branch. In the first one's worktree the case
// commits a change of `src/committed.txt`, stages one of `src/staged.txt`,
// changes `src/unstaged.txt` without staging it, deletes `gone.txt`, and
// writes untracked a file with a Korean name, a binary file and a link,
// with `.env` and a file under `node_modules` that git ignores. The second
// one's worktree is removed. The page's socket's `send` is wrapped, so a case
// reads which folders and files the page asked the daemon for since an act.
// The tab reads again at each move of the work item's head, of its changes or
// of a pane's state, and the daemon tells those together or one after the
// other, so no case counts the readings (issue #1219). The start names a
// program that notes each file it is handed in the place of the editor, and
// the app's user data folder keeps an editor this Mac holds as the one
// chosen in Settings. The setup then opens the first one's view and waits
// until it holds the inspection sheet's tab, which it holds once the daemon's
// own timed read has found that commit, so no case reads the strip or the
// Files tab's reads before that read is drawn.
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { installedApps } from "../src/main/openers";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { commitClearedAfterAFix } from "./chain-roles";
import { KEYS } from "./built-app-presses";
import { branchOf, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const SHOWN = { title: "Show the files" };
const GONE = { title: "Lose the files" };
/** The third work item, whose branch holds the records of a chain that cleared it after one fix: round 1's finding at `feature.txt` line 1, the commit that fixed it, and an inspection. */
const FOUND = { title: "Find the greeting", records: "1795400733-find-the-greeting" };
/** The lines `src/committed.txt` holds once the first work item's branch commits its change. */
const COMMITTED = ["the first line, changed", "a second line", "a third line"];
/** How many lines `src/long.txt` holds. */
const LONG = 300;
/** The editors of the main process's list this Mac holds; the first is kept as the one chosen in Settings. */
const EDITORS = installedApps(existsSync, homedir()).flatMap(({ name, kind }) => (kind === "editor" ? [name] : []));

describe("the Files tab in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let shown: WorkItem;
  let gone: WorkItem;
  let found: WorkItem;
  let base = "";
  /** The commit round 1 of the third work item read, and the commit that fixed its finding. */
  let roundRead = "";
  let socket: WebSocket | undefined;
  let openedFile = "";

  /** The expression that is true while the view of the work item named `title` is in front. */
  const viewOf = (title: string): string => `!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`;

  /** Opens a work item's view by one click on its line of the sidebar. */
  const openView = async ({ id, title }: WorkItem): Promise<void> => {
    await app.click(`#repositories button[data-work-item="${String(id)}"]`);
    await app.until(viewOf(title), `the view of ${title}`);
  };

  /** How many reads of the Files tab the page sent the daemon so far, from which `asked` goes on. */
  const readsSoFar = (): Promise<number> => app.evaluate("window.sentOfFiles.length");

  /** What the Files tab asked the daemon for since `from` (`readsSoFar`), each once however often it was read: a folder by its path, "" the worktree's top, and a file by its path with the side its line was read at. */
  const asked = (from: number): Promise<{ folders: string[]; files: [string, unknown][] }> =>
    app.evaluate(`(() => {
      const since = window.sentOfFiles.slice(${String(from)});
      const once = (all) => [...new Set(all.map((each) => JSON.stringify(each)))].map((each) => JSON.parse(each));
      return { folders: once(since.filter((m) => m.type === "readFolder").map((m) => m.path)), files: once(since.filter((m) => m.type === "readWorktreeFile").map((m) => [m.path, m.since])) };
    })()`);

  /** Presses the element `selector` finds, and gives what the press itself asked the daemon for, in its order: the reads the page sent while it handled the click, and none the tab sent for a move the daemon told before or after it. */
  const askedByPress = async (selector: string): Promise<[string, string][]> => {
    await app.evaluate(`(() => {
      window.__askedByPress = null;
      let from;
      window.addEventListener("click", () => { from = window.sentOfFiles.length; }, { capture: true, once: true });
      window.addEventListener("click", () => { window.__askedByPress = window.sentOfFiles.slice(from).map((m) => [m.type, m.path]); }, { once: true });
    })()`);
    await app.click(selector);
    await app.until("window.__askedByPress !== null", `the click of ${selector} handled`);
    return app.evaluate("window.__askedByPress");
  };

  /** The tree's rows as the page draws them: each entry's path, its kind, the letter of its mark, whether its name is in the ink of a folder that holds a change, whether it is in the ink of an ignored entry, and whether it is open where it opens. */
  const rows = (): Promise<[string, string, string, boolean, boolean, string | null][]> =>
    app.evaluate(`[...document.querySelectorAll("#files .tree-row")].map((row) => [row.dataset.path, row.dataset.kind, row.querySelector(".mark")?.textContent ?? "", row.classList.contains("holds"), row.classList.contains("ignored"), row.getAttribute("aria-expanded")])`);

  /** The selector of an entry's row in the tree. */
  const row = (path: string): string => `#files .tree-row[data-path="${path}"]`;

  /** The Files tab's place: whether it shows, how many parts it holds and how many drawings. */
  const place = (): Promise<{ shown: boolean; parts: number; editors: number }> => app.evaluate(`(() => { const files = document.getElementById("files"); return { shown: !files.hidden, parts: files.childElementCount, editors: files.querySelectorAll(".cm-editor").length }; })()`);

  /** The number of the first line at least half in sight at the top of the file's editor, read from its gutter of numbers. */
  const lineAtTop = (): Promise<number | null> =>
    app.evaluate(`(() => { const scroller = document.querySelector("#files .cm-scroller"); if (!scroller) return null; const top = scroller.getBoundingClientRect().top; const numbers = [...document.querySelectorAll("#files .cm-lineNumbers .cm-gutterElement")].filter((each) => { const box = each.getBoundingClientRect(); return each.style.visibility !== "hidden" && each.textContent !== "" && box.bottom - top >= box.height / 2; }); return numbers.length === 0 ? null : Number(numbers[0].textContent); })()`);

  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, ".gitignore"), ".env\nnode_modules/\n");
    mkdirSync(join(made.repo, "src"));
    for (const name of ["committed", "staged", "unstaged", "kept"]) writeFileSync(join(made.repo, "src", `${name}.txt`), `the first line of ${name}\na second line\na third line\n`);
    writeFileSync(join(made.repo, "src", "long.txt"), Array.from({ length: LONG }, (_, at) => `line ${String(at + 1)} of the long file`).join("\n") + "\n");
    writeFileSync(join(made.repo, "gone.txt"), "a file the branch deletes\n");
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records, the ignored names and the files");
    base = git(made.repo, "rev-parse", "HEAD").trim();
    const cli = standIn(join(made.base, "cli"), `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    // The program that stands for the editor: it adds each argument it was started with to a file, on a line of its own. It writes the lines to a file of its own and renames it into place whole, so the case, which reads the file once it stands, never reads it empty.
    openedFile = join(made.base, "opened");
    const opener = standIn(join(made.base, "opener"), `{ /bin/cat '${openedFile}' 2>/dev/null; printf '%s\\n' "$@"; } > '${openedFile}.new' && /bin/mv -f '${openedFile}.new' '${openedFile}'`);
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root, OWLERY_OPENER: opener });
    if (EDITORS[0] !== undefined) writeFileSync(join(app.userData, "editor.json"), JSON.stringify({ editor: EDITORS[0] }));
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");

    // A second client of the daemon makes the two work items, one after the other, and gives each its branch.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${String(port)}`);
    socket = opened;
    const titles = [SHOWN.title, GONE.title, FOUND.title];
    const create = (requestId: number): void => opened.send(JSON.stringify({ type: "createWorkItem", requestId, repo: made.repo, title: titles[requestId - 1], kind: "shell", cols: 80, rows: 24 }));
    [shown, gone, found] = (await new Promise<WorkItem[]>((resolve) => {
      const created: WorkItem[] = [];
      opened.addEventListener("open", () => opened.send(JSON.stringify({ type: "hello", token })));
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "ready") create(1);
        if (message.type !== "workItemCreated") return;
        created.push(message.workItem);
        if (created.length < titles.length) create(created.length + 1);
        else resolve(created);
      });
    })) as [WorkItem, WorkItem, WorkItem];
    const branched = (item: WorkItem, requestId: number): Promise<WorkItem> =>
      new Promise((resolve) => {
        const listen = (event: MessageEvent): void => {
          const message = JSON.parse(String(event.data)) as ServerMessage;
          const found = message.type === "inbox" ? message.workItems.find((each) => each.id === item.id && each.branch !== null) : undefined;
          if (found === undefined) return;
          opened.removeEventListener("message", listen);
          resolve(found);
        };
        opened.addEventListener("message", listen);
        opened.send(JSON.stringify({ type: "renameWorkItem", requestId, id: item.id, title: item.title, branch: true }));
      });
    shown = await branched(shown, 11);
    gone = await branched(gone, 12);
    found = await branched(found, 13);
    // The file the finding names stands with its first line before the chain's records, and the fix ends that line with a full stop.
    writeFileSync(join(found.worktree, "feature.txt"), "A greeting\n");
    git(found.worktree, "add", "feature.txt");
    git(found.worktree, "commit", "--quiet", "-m", "feat: greet");
    commitClearedAfterAFix(found.worktree, { workItem: FOUND.records, branch: branchOf(found), base });
    // Round 1 read the commit its record names as its target, the one before the finding's file was fixed.
    roundRead = git(found.worktree, "log", "--format=%H", "--grep", "declare the work item's routing", "-1").trim();

    const worktree = shown.worktree;
    writeFileSync(join(worktree, "src", "committed.txt"), `${COMMITTED.join("\n")}\n`);
    git(worktree, "commit", "--quiet", "-am", "feat: change the committed file");
    writeFileSync(join(worktree, "src", "staged.txt"), "the first line of staged, staged\n");
    git(worktree, "add", "src/staged.txt");
    writeFileSync(join(worktree, "src", "unstaged.txt"), "the first line of unstaged, not staged\n");
    rmSync(join(worktree, "gone.txt"));
    writeFileSync(join(worktree, "src", "한국어.txt"), "한 줄\n");
    writeFileSync(join(worktree, "src", "image.bin"), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x01, 0x02]));
    symlinkSync("kept.txt", join(worktree, "src", "link.txt"));
    writeFileSync(join(worktree, ".env"), "SECRET=not a secret\n");
    mkdirSync(join(worktree, "node_modules", "pkg"), { recursive: true });
    writeFileSync(join(worktree, "node_modules", "pkg", "index.js"), "module.exports = 1;\n");

    rmSync(gone.worktree, { recursive: true, force: true });

    // Each read of the Files tab the page sends from here on is noted with its type and its path, the reads the view's first opening would send among them.
    await app.evaluate(`(() => { window.sentOfFiles = []; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { try { const message = JSON.parse(data); if (["readFolder", "readWorktreeFile"].includes(message.type)) window.sentOfFiles.push(message); } catch {} send.call(this, data); }; })()`);

    // The daemon finds the commit above at its next timed read, and the crafter's place that read starts puts the inspection sheet's tab in the strip; the cases read the strip as it stands once that is drawn.
    await openView(shown);
    await app.until(`[...document.querySelectorAll("#place-tabs .tab .label")].some((label) => label.textContent === "Inspection sheet")`, "the inspection sheet's tab in the strip, once the daemon read the commit");
  }, 180_000);

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("asks nothing until its tab is in front, then lists the worktree's top with the changes from the base marked and the ignored entries in their ink, opens a folder at a press and draws a file pressed in it with its numbers (scenarios 1, 2, 3 and 6)", async () => {
    // The setup opened this view with the page's `send` already wrapped, so the reads below hold those of its opening; the press only keeps the view in front, and the sidebar ignores it while that view is open.
    await openView(shown);
    await app.until(`document.querySelector("#place-tabs .tab.files")`, "the Files tab");
    // The Files tab stands after the Changes tab and before the pane's, and the inspection sheet's tab before them all.
    expect(await app.evaluate(`[...document.querySelectorAll("#place-tabs .tab, #tabs .tab")].map((tab) => tab.querySelector(".label").textContent)`)).toEqual(["Inspection sheet", "Changes", "Files", "Shell"]);
    expect(await asked(0)).toEqual({ folders: [], files: [] });
    expect(await place()).toEqual({ shown: false, parts: 0, editors: 0 });

    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('${row("src")}')`, "the worktree's top listed");
    expect(await app.evaluate(`[...document.querySelectorAll("#place-tabs .tab, #tabs .tab")].map((tab) => tab.classList.contains("active"))`)).toEqual([false, false, true, false]);
    expect(await app.evaluate(`!document.getElementById("stage").hidden`)).toBe(false);
    expect(await app.evaluate(`document.querySelector("#files .files-says").textContent`)).toBe(`Marked against ${base.slice(0, 7)}, the commit the branch started from.`);
    // Folders before files, each group in the order of the names' bytes; the deleted file stands with its mark, the folder that holds changes in its ink, and the ignored entries in theirs with no mark.
    expect(await rows()).toEqual([
      ["agentory", "folder", "", false, false, "false"],
      ["node_modules", "folder", "", false, true, null],
      ["src", "folder", "", true, false, "false"],
      [".env", "file", "", false, true, null],
      [".gitignore", "file", "", false, false, null],
      ["README.md", "file", "", false, false, null],
      ["gone.txt", "file", "D", false, false, null],
    ]);
    // An ignored folder does not open, and its press asks nothing.
    expect(await askedByPress(row("node_modules"))).toEqual([]);
    expect(await asked(0)).toEqual({ folders: [""], files: [] });

    await app.click(row("src"));
    await app.until(`document.querySelector('${row("src/committed.txt")}')`, "the folder src listed under it");
    // What is committed, staged, not staged and untracked is marked alike, the Korean name stands as it is, and the link is listed among the files.
    expect((await rows()).filter(([path]) => path.startsWith("src/"))).toEqual([
      ["src/committed.txt", "file", "M", false, false, null],
      ["src/image.bin", "file", "A", false, false, null],
      ["src/kept.txt", "file", "", false, false, null],
      ["src/link.txt", "link", "A", false, false, null],
      ["src/long.txt", "file", "", false, false, null],
      ["src/staged.txt", "file", "M", false, false, null],
      ["src/unstaged.txt", "file", "M", false, false, null],
      ["src/한국어.txt", "file", "A", false, false, null],
    ]);
    expect(await app.evaluate(`document.querySelector('${row("src")}').getAttribute("aria-expanded")`)).toBe("true");
    expect(await app.evaluate(`document.querySelector('${row("src/committed.txt")}').getAttribute("aria-label")`)).toBe("committed.txt, changed");

    await app.click(row("src/committed.txt"));
    await app.until(`document.querySelector("#files .file-text .cm-line")`, "the committed file drawn");
    expect(await app.evaluate(`[...document.querySelectorAll("#files .file-text .cm-line")].map((line) => line.textContent)`)).toEqual(COMMITTED);
    expect(await app.evaluate(`[...document.querySelectorAll("#files .cm-lineNumbers .cm-gutterElement")].filter((each) => each.style.visibility !== "hidden").map((each) => each.textContent)`)).toEqual(["1", "2", "3"]);
    expect(await app.evaluate(`document.querySelector("#files .file-head .path").textContent`)).toBe("src/committed.txt");
    expect(await app.evaluate(`document.querySelector("#files .file-head button").textContent`)).toBe("Open in editor");
    // No line is marked or said to differ where the file was opened from the tree. Whether the text takes typing is #1083's, in ./file-edit.test.ts.
    expect(await app.evaluate(`document.querySelectorAll("#files .cm-line.diff-marked, #files .file-differs").length`)).toBe(0);
    expect(await app.evaluate(`document.querySelector('${row("src/committed.txt")}').classList.contains("selected")`)).toBe(true);
    expect(await asked(0)).toEqual({ folders: ["", "src"], files: [["src/committed.txt", null]] });

    // A file not drawn says why: the deleted file, the binary file and the link with the path it names.
    for (const [path, says] of [
      ["gone.txt", "The worktree holds no file at gone.txt now: the work item deleted it, or it went after the folder was read."],
      ["src/image.bin", "src/image.bin is binary, so the tab draws no lines of it."],
      ["src/link.txt", "src/link.txt is a link to kept.txt, so the tab draws no lines of it."],
    ] as const) {
      await app.click(row(path));
      await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(path)} && document.querySelector("#files .file-not-drawn")`, `why ${path} is not drawn`);
      expect(await app.evaluate(`document.querySelector("#files .file-not-drawn").textContent`)).toBe(says);
      expect(await place()).toMatchObject({ editors: 0 });
    }
  });

  it("walks the tree by keyboard: the left arrow closes a folder, the right opens it and goes into it, the arrows move between rows, and Return opens a file (scenario 1)", async () => {
    // The tab stands in front with `src` open and the keyboard on the link in it, as the presses of the case before left it. The left arrow goes to the folder that holds the link, and the next one closes it. The page's own `focus()` would put the keyboard on a row with no word to the tree, whose next drawing gives it back to the row the person chose (issue #1219).
    await app.key(row("src/link.txt"), KEYS.ArrowLeft);
    await app.until(`document.activeElement?.dataset.path === "src"`, "the keyboard on the folder that holds the link");
    await app.key(row("src"), KEYS.ArrowLeft);
    await app.until(`document.querySelector('${row("src")}').getAttribute("aria-expanded") === "false" && !document.querySelector('${row("src/kept.txt")}')`, "src closed by the left arrow");
    await app.key(row("src"), KEYS.ArrowRight);
    await app.until(`document.querySelector('${row("src/kept.txt")}')`, "src opened by the right arrow");
    await app.key(row("src"), KEYS.ArrowRight);
    await app.until(`document.activeElement?.dataset.path === "src/committed.txt"`, "the keyboard on the folder's first entry");
    await app.key(row("src/committed.txt"), KEYS.ArrowDown);
    await app.key(row("src/image.bin"), KEYS.ArrowDown);
    await app.until(`document.activeElement?.dataset.path === "src/kept.txt"`, "the keyboard two rows down");
    expect(await app.evaluate(`[...document.querySelectorAll("#files .tree-row")].filter((each) => each.tabIndex === 0).map((each) => each.dataset.path)`)).toEqual(["src/kept.txt"]);
    await app.key(row("src/kept.txt"), KEYS.Enter);
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === "src/kept.txt" && document.querySelector("#files .file-text .cm-line")`, "the file opened by Return");
    expect(await app.evaluate(`document.querySelector("#files .file-text .cm-line").textContent`)).toBe("the first line of kept");
    await app.key(row("src/kept.txt"), KEYS.ArrowLeft);
    await app.until(`document.activeElement?.dataset.path === "src"`, "the keyboard on the folder that holds the file");
  });

  it("reads its open folders and its file, which holds no unsaved edit, again when the branch's head moves and at a press of Refresh, drawing the file as read and keeping the folders open, the file's line in sight and the keyboard on the row the person moved it to (scenario 7)", async () => {
    await app.click(row("src/long.txt"));
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === "src/long.txt" && document.querySelector("#files .file-text .cm-line")`, "the long file drawn");
    await app.evaluate(`(() => { const scroller = document.querySelector("#files .cm-scroller"); scroller.scrollTop = scroller.scrollHeight * 0.4; })()`);
    await until(async () => ((await lineAtTop()) ?? 0) > 100 || undefined, "the long file scrolled past line 100");
    const inSight = (await lineAtTop()) ?? 0;
    // The keyboard goes on to the next row, which opens nothing, so it stands on another row than the open file's.
    await app.key(row("src/long.txt"), KEYS.ArrowDown);
    const onRow = `document.activeElement?.dataset.path === "src/staged.txt"`;
    await app.until(onRow, "the keyboard one row under the open file's");
    /** The long file as the worktree holds it from now on, with the line in sight under the top one saying `says`. */
    const write = (says: string): void => writeFileSync(join(shown.worktree, "src", "long.txt"), Array.from({ length: LONG }, (_, at) => (at === inSight ? says : `line ${String(at + 1)} of the long file`)).join("\n") + "\n");
    /** Waits until the tab drew the long file with that line and the line at the top where it was, and reads that `src` is still open. */
    const readAgain = async (says: string, after: string): Promise<void> => {
      await app.until(`[...document.querySelectorAll("#files .file-text .cm-line")].some((line) => line.textContent === ${JSON.stringify(says)})`, `the long file read again ${after}`);
      await until(async () => ((await lineAtTop()) === inSight ? true : undefined), `line ${String(inSight)} at the top ${after}`);
      expect(await app.evaluate(`document.querySelector('${row("src")}').getAttribute("aria-expanded")`), after).toBe("true");
    };
    const before = await readsSoFar();
    // The head moves: the tab reads the top, the open folder and the file again.
    writeFileSync(join(shown.worktree, "src", "kept.txt"), "the first line of kept, committed later\n");
    write("a line of the long file, committed");
    git(shown.worktree, "commit", "--quiet", "-am", "feat: change the kept file and the long one");
    await app.until(`document.querySelector('${row("src/kept.txt")} .mark')?.textContent === "M"`, "the kept file marked once the head moved");
    await readAgain("a line of the long file, committed", "once the head moved");
    expect(await app.evaluate(onRow), "the keyboard on the row the person moved it to").toBe(true);
    expect(await asked(before)).toEqual({ folders: ["", "src"], files: [["src/long.txt", null]] });

    // Refresh reads them again, and a file the disk holds since is listed.
    writeFileSync(join(shown.worktree, "src", "later.txt"), "a later file\n");
    write("a line of the long file, not staged");
    expect(await askedByPress("#files .files-bar button")).toEqual([["readFolder", ""], ["readFolder", "src"], ["readWorktreeFile", "src/long.txt"]]);
    await app.until(`document.querySelector('${row("src/later.txt")} .mark')?.textContent === "A"`, "the later file listed after Refresh");
    await readAgain("a line of the long file, not staged", "after Refresh");
  });

  it.runIf(EDITORS.length > 0)("opens the drawn file in the editor chosen in Settings at the line in sight at a press of Open in editor (scenario 3)", async () => {
    // The long file stands drawn, scrolled as the case before left it.
    const inSight = await lineAtTop();
    expect(existsSync(openedFile)).toBe(false);
    await app.click("#files .file-head button");
    await until(() => existsSync(openedFile) || undefined, "the stand-in editor's note of the file it opened");
    expect(readFileSync(openedFile, "utf8").split("\n").filter(Boolean)).toEqual([`${join(shown.worktree, "src", "long.txt")}:${String(inSight)}`]);
  });

  it("lets its tree, its file, which holds no unsaved edit, and its drawing go when another tab comes in front, asks nothing more, and lists the top again when it comes back (scenario 8)", async () => {
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.getElementById("files").hidden && !document.getElementById("changes").hidden`, "the Changes tab in front");
    expect(await place()).toEqual({ shown: false, parts: 0, editors: 0 });
    const before = await readsSoFar();
    // While it is not in front it asks nothing, also where the head moves, which it reads again at in front.
    writeFileSync(join(shown.worktree, "src", "kept.txt"), "the first line of kept, committed while the tab is away\n");
    git(shown.worktree, "commit", "--quiet", "-m", "feat: change the kept file once more", "--", "src/kept.txt");
    await app.until(`[...document.querySelectorAll("#view-detail section.commits .commit .subject")].some((subject) => subject.textContent === "feat: change the kept file once more")`, "the commit in the work item's view");
    expect(await asked(before)).toEqual({ folders: [], files: [] });
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector('${row("src")}')`, "the top listed again");
    expect(await asked(before)).toEqual({ folders: [""], files: [] });
    expect(await app.evaluate(`document.querySelector('${row("src")}').getAttribute("aria-expanded")`)).toBe("false");
    expect(await place()).toMatchObject({ editors: 0 });
    // A pane's tab comes in front: the stage stands, and the tab's place is emptied.
    await app.click("#tabs .tab .label");
    await app.until(`!document.getElementById("stage").hidden`, "the stage with the pane in front");
    expect(await place()).toEqual({ shown: false, parts: 0, editors: 0 });
  });

  it("says the daemon's refusal of a work item whose worktree is gone in place of the tree (scenario 10)", async () => {
    await openView(gone);
    await app.click("#place-tabs .tab.files .label");
    await app.until(`document.querySelector("#files .tree-refused")`, "the refusal in the Files tab");
    expect(await app.evaluate(`document.querySelector("#files .tree-refused").textContent`)).toBe(`The worktree ${gone.worktree} is gone, so Owlery cannot read its changes.`);
    expect(await app.evaluate(`document.querySelectorAll("#files .tree-row").length`)).toBe(0);
  });

  /** The lines of the file drawn in the Files tab that stand marked, as their text. */
  const marked = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("#files .file-text .cm-line.diff-marked")].map((line) => line.textContent)`);

  /** The path of the file drawn in the Files tab's head, once the Files tab is in front and the file's text is drawn. */
  const drawnAs = (path: string): string => `document.querySelector("#place-tabs .tab.files.active") && document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(path)} && document.querySelector("#files .file-text .cm-line")`;

  it("opens a changed file of the right column in the Files tab at its top, with no line marked and no side named, where the tab was not in front (scenario 4)", async () => {
    await openView(shown);
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("#place-tabs .tab.changes.active")`, "the Changes tab in front");
    const before = await readsSoFar();
    const button = '#view-detail section.files .file > button.quiet[title="Open src/committed.txt in the Files tab"]';
    expect(await app.evaluate(`document.querySelector('${button}').textContent`)).toBe("Open file");
    // The row keeps its press, which opens the file's diff, and "Open file" stands after it.
    expect(await app.evaluate(`document.querySelector('${button}').previousElementSibling.classList.contains("open")`)).toBe(true);
    await app.click(button);
    await app.until(drawnAs("src/committed.txt"), "the committed file drawn in the Files tab");
    expect(await app.evaluate(`[...document.querySelectorAll("#files .file-text .cm-line")].map((line) => line.textContent)`)).toEqual(COMMITTED);
    expect(await marked()).toEqual([]);
    expect(await app.evaluate(`document.querySelectorAll("#files .file-differs").length`)).toBe(0);
    expect((await asked(before)).files).toEqual([["src/committed.txt", null]]);
    expect(await app.evaluate(`document.querySelector("#place-tabs .tab.changes.active")`)).toBeNull();
  });

  it("opens a file of the Changes tab at the line where the person's selection starts, a removed line taking the first line after it of the new side, and at the first line of the new side where nothing is selected in that file's drawing (scenario 4)", async () => {
    await openView(shown);
    // The commit that changed the committed file is opened by a press of its row, as a person opens it.
    await app.evaluate(`[...document.querySelectorAll("#view-detail section.commits .commit > .open")].find((open) => open.querySelector(".subject").textContent === "feat: change the committed file").click()`);
    const file = '#changes [data-path="src/committed.txt"]';
    await app.until(`document.querySelector("#place-tabs .tab.changes.active") && document.querySelectorAll('${file} .cm-line.diff-added, ${file} .cm-line.diff-removed, ${file} .cm-line.diff-context').length === 4`, "the commit's change of the committed file drawn");
    const head = `${file} .file-head > button.quiet`;
    expect(await app.evaluate(`document.querySelector('${head}').textContent`)).toBe("Open file");
    // A selection from the line `text` of a kind to the end of the line `to` of another kind, made from its end back to its start, as a person drags upward, so the selection's anchor stands in the later line; `to` is the line itself where it is not given.
    const select = (text: string, kind: string, to?: [string, string]): string => `(() => { const find = (words, which) => [...document.querySelectorAll('${file} .cm-line.diff-' + which)].find((each) => each.textContent === words).firstChild; const start = find(${JSON.stringify(text)}, ${JSON.stringify(kind)}); const end = ${to === undefined ? "start" : `find(${JSON.stringify(to[0])}, ${JSON.stringify(to[1])})`}; getSelection().setBaseAndExtent(end, ${to === undefined ? "3" : "2"}, start, 0); })()`;
    // A selection of the third line, which the commit did not change.
    await app.evaluate(select("a third line", "context"));
    await app.click(head);
    await app.until(drawnAs("src/committed.txt"), "the committed file drawn at the selected line");
    expect(await marked()).toEqual(["a third line"]);
    // Each press asks the daemon for the file as the commit holds it, which the worktree's file equals, so the head says nothing of a difference.
    const commit = git(shown.worktree, "log", "--format=%H", "--grep", "change the committed file", "-1").trim();
    expect((await app.evaluate<[string, unknown][]>(`window.sentOfFiles.filter((m) => m.type === "readWorktreeFile").slice(-1).map((m) => [m.path, m.since])`))).toEqual([["src/committed.txt", { commit }]]);
    expect(await app.evaluate(`document.querySelectorAll("#files .file-differs").length`)).toBe(0);

    // A selection that starts in a removed line and ends in the third line takes the first line after the removed one that the new side holds, where the start and not the end sets the line.
    await openView(shown);
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector('${file} .cm-line.diff-removed')`, "the Changes tab with the commit's change drawn again");
    await app.evaluate(select("the first line of committed", "removed", ["a third line", "context"]));
    await app.click(head);
    await app.until(drawnAs("src/committed.txt"), "the committed file drawn at the line after the removed one");
    expect(await marked()).toEqual([COMMITTED[0]]);

    // With nothing selected in the file's drawing, the file opens at its first hunk's first line of the new side.
    await openView(shown);
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector('${file} .cm-line.diff-removed')`, "the Changes tab again");
    await app.evaluate(`getSelection().removeAllRanges()`);
    await app.click(head);
    await app.until(drawnAs("src/committed.txt"), "the committed file drawn at its first hunk");
    expect(await marked()).toEqual([COMMITTED[0]]);
  });

  it("opens the finding's file in the Files tab at the finding's line, marked, and says that the worktree's file differs from the commit round 1 read, while a press of the finding's place keeps opening the file at that commit above the fix's diff (scenario 5)", async () => {
    await openView(found);
    await app.until(`document.querySelector("#place-tabs .tab.back.active") && document.querySelector("#back .finding .places .open")`, "the sheet with its finding's place");
    await app.click("#back .finding .places .open");
    await app.until(`document.querySelector("#place-tabs .tab.changes.active") && document.querySelector("#changes .finding-text .cm-line.diff-marked") && document.querySelector("#changes .finding-diff .cm-line.diff-added")`, "the finding's file at the round's commit over the fix's diff");
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .finding-text .cm-line.diff-marked")].map((line) => line.textContent)`)).toEqual(["A greeting"]);
    expect(await app.evaluate(`document.querySelector("#changes .finding-head .finding-says + button").textContent`)).toBe("Open file");
    await app.click("#changes .finding-head button");
    await app.until(drawnAs("feature.txt"), "the worktree's file drawn in the Files tab");
    // The worktree's file is the one the fix ended with a full stop, and the head says that the line was read at the round's commit.
    expect(await marked()).toEqual(["A greeting."]);
    expect(await app.evaluate(`document.querySelector("#files .file-differs").textContent`)).toBe(`The line was read at ${roundRead.slice(0, 7)}, and the worktree's file differs from that one, so the line may stand elsewhere now.`);
    expect(await app.evaluate(`window.sentOfFiles.filter((m) => m.type === "readWorktreeFile").slice(-1).map((m) => [m.path, m.since])`)).toEqual([["feature.txt", { commit: roundRead }]]);
    expect(await app.evaluate(`document.querySelector("#changes").hidden`)).toBe(true);
  });
});
