// layer: app
// The Changes tab in the built app, on the daemon it starts and worlds of
// real git. It starts the app once, in the background, on a temporary
// repository that holds the place for work records, a file of three lines,
// `feature.txt`, whose second line holds a carriage return, and a file of one
// line, `ending.txt`. The login shell is a script that names a script CLI,
// so no real `claude` runs and no chain starts: a pane it starts ends at
// once, and its tab stays. A second client of the daemon makes three work
// items and gives each its branch. In the first one's worktree the case
// commits a file of Korean lines, a file whose first line holds a carriage
// return, and `ending.txt` with no newline at its end, and then, with git,
// the records of a chain that cleared it after one fix of `feature.txt:1`,
// whose round 1 read the commit that holds the file as it was. In the
// second one's worktree it commits 2,000 small files and one whose diff
// passes the daemon's bound.
// The third's worktree is removed, and the first one's is moved away and back
// while a finding's file is read. The page's socket's `send` is wrapped, so
// the case counts the reads the page sends the daemon and those answered, and
// holds those of a type it names back. The start names a
// program that notes each file it is handed in the place of the editor, and
// the app's user data folder keeps an editor this Mac holds as the one
// chosen in Settings.
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { installedApps } from "../src/main/openers";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { PAGE_POLL_MS, until } from "./waits";
import { NOTHING_READ } from "./answered-acts";
import { KEYS } from "./built-app-presses";
import { commitClearedAfterAFix } from "./chain-roles";
import { branchOf, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const SHOWN = { title: "Show the changes", records: "1795400741-show-the-changes" };
const LARGE = { title: "Change many files" };
const GONE = { title: "Lose the worktree" };
/** The Korean file's lines, as the first work item's branch commits them. */
const KOREAN = ["첫 줄: 안녕하세요, 세계.", "둘째 줄은 한글과 English가 섞여 있습니다.", "셋째 줄 — 끝."];
/** How many small files the second work item's branch adds, and the one whose diff passes the daemon's bound of 2 MiB. */
const MANY = 2000;
const BIG = "zz-big.txt";
/** The lines of the file whose first line holds a carriage return, as the first work item's branch commits them. */
const RETURNED = ["progress 10%\rprogress 20%", "the line after"];
/** The editors of the main process's list this Mac holds; the first is kept as the one chosen in Settings. */
const EDITORS = installedApps(existsSync, homedir()).flatMap(({ name, kind }) => (kind === "editor" ? [name] : []));

describe("the Changes tab in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let shown: WorkItem;
  let large: WorkItem;
  let gone: WorkItem;
  let fixedIn = "";
  let target = "";
  let socket: WebSocket | undefined;
  let openedFile = "";

  /** The expression that is true while the view of the work item named `title` is in front. */
  const viewOf = (title: string): string => `!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`;

  /** Opens a work item's view by one click on its line of the sidebar. */
  const openView = async ({ id, title }: WorkItem): Promise<void> => {
    await app.click(`#repositories button[data-work-item="${id}"]`);
    await app.until(viewOf(title), `the view of ${title}`);
  };

  /** The reads of the Changes tab the page sent the daemon since its socket's `send` was wrapped, by their type. */
  const sent = (): Promise<{ readDiffFiles: number; readDiffFile: number; readFileAt: number }> =>
    app.evaluate(`({ readDiffFiles: window.sentOfDiff.filter((m) => m.type === "readDiffFiles").length, readDiffFile: window.sentOfDiff.filter((m) => m.type === "readDiffFile").length, readFileAt: window.sentOfDiff.filter((m) => m.type === "readFileAt").length })`);

  /** The Changes tab's place: whether it shows and how many parts it holds. */
  const place = (): Promise<{ shown: boolean; parts: number; editors: number }> => app.evaluate(`(() => { const changes = document.getElementById("changes"); return { shown: !changes.hidden, parts: changes.childElementCount, editors: changes.querySelectorAll(".cm-editor").length }; })()`);

  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    // A carriage return inside a line is the line's own character, as git splits lines at the newline alone.
    writeFileSync(join(made.repo, "feature.txt"), "A greeting\nA second\rline\nA third line\n");
    writeFileSync(join(made.repo, "ending.txt"), "the last line\n");
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records and the feature");
    const cli = standIn(join(made.base, "cli"), `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    // The program that stands for the editor: it adds each argument it was started with to a file, on a line of its own. It writes the lines to a file of its own and renames it into place whole, so the case, which reads the file once it stands, never reads it empty.
    openedFile = join(made.base, "opened");
    const opener = standIn(join(made.base, "opener"), `{ /bin/cat '${openedFile}' 2>/dev/null; printf '%s\\n' "$@"; } > '${openedFile}.new' && /bin/mv -f '${openedFile}.new' '${openedFile}'`);
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root, OWLERY_OPENER: opener });
    if (EDITORS[0] !== undefined) writeFileSync(join(app.userData, "editor.json"), JSON.stringify({ editor: EDITORS[0] }));
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");

    // A second client of the daemon makes the three work items, one after the other, and gives each its branch.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${port}`);
    socket = opened;
    const titles = [SHOWN.title, LARGE.title, GONE.title];
    const create = (requestId: number): void => opened.send(JSON.stringify({ type: "createWorkItem", requestId, repo: made.repo, title: titles[requestId - 1], kind: "shell", cols: 80, rows: 24 }));
    [shown, large, gone] = (await new Promise<WorkItem[]>((resolve) => {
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
    large = await branched(large, 12);
    gone = await branched(gone, 13);

    const base = git(made.repo, "rev-parse", "HEAD").trim();
    writeFileSync(join(shown.worktree, "한국어.txt"), `${KOREAN.join("\n")}\n`);
    writeFileSync(join(shown.worktree, "progress.txt"), `${RETURNED.join("\n")}\n`);
    // The file loses the newline at its end and nothing else.
    writeFileSync(join(shown.worktree, "ending.txt"), "the last line");
    git(shown.worktree, "add", "한국어.txt", "progress.txt", "ending.txt");
    git(shown.worktree, "commit", "--quiet", "-m", "docs: add the Korean lines and a line with a carriage return, and end a file with no newline");
    fixedIn = commitClearedAfterAFix(shown.worktree, { workItem: SHOWN.records, branch: branchOf(shown), base });
    // Round 1's target is the routing's commit, which holds `feature.txt` as the base gave it.
    target = git(shown.worktree, "log", "--format=%H", "--grep=declare the work item's routing", "-1").trim();

    mkdirSync(join(large.worktree, "many"));
    for (let at = 0; at < MANY; at += 1) writeFileSync(join(large.worktree, "many", `file-${String(at).padStart(4, "0")}.txt`), `line one of ${String(at)}\nline two\nline three\n`);
    writeFileSync(join(large.worktree, BIG), `${"x".repeat(99)}\n`.repeat(22_000));
    git(large.worktree, "add", "--all");
    git(large.worktree, "commit", "--quiet", "-m", "feat: add many files and one large file");

    rmSync(gone.worktree, { recursive: true, force: true });

    // Each read the page sends from here on is noted with its type and its source.
    await app.evaluate(`(() => { window.sentOfDiff = []; const send = WebSocket.prototype.send; window.holdOfDiff = []; window.heldOfDiff = []; window.answeredOfDiff = new Set(); const heard = new WeakSet(); WebSocket.prototype.send = function (data) { if (!heard.has(this)) { heard.add(this); this.addEventListener("message", (event) => window.answeredOfDiff.add(JSON.parse(String(event.data)).requestId)); } try { const message = JSON.parse(data); if (["readDiffFiles", "readDiffFile", "readFileAt"].includes(message.type)) window.sentOfDiff.push(message); if (window.holdOfDiff.includes(message.type)) return void window.heldOfDiff.push(() => send.call(this, data)); } catch {} send.call(this, data); }; })()`);
  }, 180_000);

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("holds nothing and asks nothing until its tab is in front, then asks for the branch's list and draws the Korean file's lines and a line holding a carriage return as the file holds them and says where a file lost its last newline, and lets everything go when a pane comes in front (scenarios 1 and 14)", async () => {
    // The view is opened once its line shows the inspection the daemon read at the branch's head, so it opens to its sheet.
    await app.until(`document.querySelector('#repositories button[data-work-item="${String(shown.id)}"] .mark[data-inspection="cleared"]')`, "the cleared inspection on the work item's line");
    await openView(shown);
    await app.until(`document.querySelector("#place-tabs .tab.changes")`, "the Changes tab");
    // The view opens to its inspection sheet; the Changes tab stands after the sheet's tab, and the Files tab after it before the pane's.
    expect(await app.evaluate(`[...document.querySelectorAll("#place-tabs .tab, #tabs .tab")].map((tab) => tab.querySelector(".label").textContent)`)).toEqual(["Inspection sheet", "Changes", "Files", "Shell"]);
    expect(await sent()).toEqual({ readDiffFiles: 0, readDiffFile: 0, readFileAt: 0 });
    expect(await place()).toEqual({ shown: false, parts: 0, editors: 0 });

    await app.click("#place-tabs .tab.changes .label");
    // The list stands in the order of the paths' bytes, the records' files before the Korean one, so the case scrolls to it as a person would.
    await app.until(`document.querySelector('#changes [data-path="한국어.txt"]')`, "the Korean file in the list");
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .diff-file")].map((file) => file.dataset.path).at(-1)`)).toBe("한국어.txt");
    await app.evaluate(`document.querySelector('#changes [data-path="한국어.txt"]').scrollIntoView({ block: "start" })`);
    await app.until(`document.querySelector('#changes [data-path="한국어.txt"] .cm-line.diff-added')`, "the Korean file's lines drawn");
    expect(await app.evaluate(`window.sentOfDiff.filter((m) => m.type === "readDiffFiles").map((m) => m.source)`)).toEqual([{ kind: "branch" }]);
    expect(await app.evaluate(`document.querySelector("#changes .changes-says").textContent`)).toBe(`The branch's changes since ${git(made.repo, "rev-parse", "--short=7", "HEAD").trim()}, the commit it started from.`);
    expect(await app.evaluate(`[...document.querySelectorAll('#changes [data-path="한국어.txt"] .cm-line.diff-added')].map((line) => line.textContent)`)).toEqual(KOREAN);
    expect(await app.evaluate(`[...document.querySelectorAll('#changes [data-path="한국어.txt"] .cm-line.diff-added')].map((line) => line.dataset.new)`)).toEqual(["1", "2", "3"]);
    expect(await app.evaluate(`document.querySelector('#changes [data-path="한국어.txt"] .cm-line.diff-hunk').dataset.hunk`)).toBe("0,0,1,3");
    expect(await app.evaluate(`document.querySelector('#changes [data-path="feature.txt"] .file-head').textContent`)).toBe("feature.txtModified+1 −3Open file");
    // A line that holds a carriage return is one drawn line with that character in its text, and the line after it carries its own number.
    await app.evaluate(`document.querySelector('#changes [data-path="progress.txt"]').scrollIntoView({ block: "start" })`);
    await app.until(`document.querySelector('#changes [data-path="progress.txt"] .cm-line.diff-added')`, "the lines of the file with a carriage return drawn");
    expect(await app.evaluate(`[...document.querySelectorAll('#changes [data-path="progress.txt"] .cm-line')].map((line) => [line.className.includes("diff-added"), line.textContent, line.dataset.new ?? null])`)).toEqual([[false, "@@ -0,0 +1,2 @@", null], [true, RETURNED[0], "1"], [true, RETURNED[1], "2"]]);
    // A change of the newline at a file's end alone says so after the line git's note follows.
    await app.evaluate(`document.querySelector('#changes [data-path="ending.txt"]').scrollIntoView({ block: "start" })`);
    await app.until(`document.querySelector('#changes [data-path="ending.txt"] .cm-line.diff-added')`, "the lines of the file that lost its last newline drawn");
    expect(await app.evaluate(`[...document.querySelectorAll('#changes [data-path="ending.txt"] .cm-line:not(.diff-hunk)')].map((line) => [line.textContent, getComputedStyle(line, "::after").content])`)).toEqual([
      ["the last line", "none"],
      ["the last line", '"No newline at end of file"'],
    ]);
    // The words stand in the muted ink, as the hunk's head does.
    expect(await app.evaluate(`getComputedStyle(document.querySelector('#changes [data-path="ending.txt"] .cm-line[data-no-newline]'), "::after").color === getComputedStyle(document.querySelector('#changes [data-path="ending.txt"] .cm-line.diff-hunk')).color`)).toBe(true);

    // A pane's tab comes in front: the tab's place is emptied, its drawings go, and nothing more is asked.
    const before = await sent();
    await app.click("#tabs .tab .label");
    await app.until(`!document.getElementById("stage").hidden`, "the stage with the pane in front");
    expect(await place()).toEqual({ shown: false, parts: 0, editors: 0 });
    expect(await sent()).toEqual(before);
  });

  it("opens a commit pressed in the view's commits against its first parent, with the sheet in front, by pointer and by keyboard, and a root commit against an empty tree (scenario 4)", async () => {
    await openView(shown);
    // The sheet stands in front when the commit is pressed, and the press puts the Changes tab in front of it.
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#place-tabs .tab.back.active") && document.querySelector("#view-detail section.commits .commit > .open")`, "the sheet in front and the view's commits as buttons");
    // The path comes in late and stands above the commits, which then begin under the column's fold, so a commit is scrolled into sight first, as a person scrolls to it.
    await app.until(`document.querySelector("#view-detail .path-strip .path-node")`, "the path above the commits");
    const pressCommit = async (commit: string): Promise<void> => {
      const row = `#view-detail section.commits .commit > .open[title*="${commit}"]`;
      await app.evaluate(`document.querySelector('${row}').scrollIntoView({ block: "center" })`);
      await app.click(row);
    };
    const fix = fixedIn.slice(0, 7);
    await pressCommit(fix);
    await app.until(`document.querySelector("#changes .changes-says")?.textContent.startsWith("Commit")`, "the fix's commit in the Changes tab");
    expect(await app.evaluate(`document.querySelector("#changes .changes-says").textContent`)).toBe(`Commit ${fix} against its first parent ${git(shown.worktree, "rev-parse", "--short=7", `${fixedIn}^`).trim()}.`);
    expect(await app.evaluate(`document.querySelector("#changes .changes-bar select").value`)).toBe(`commit ${fix}`);
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .diff-file")].map((file) => file.dataset.path)`)).toEqual(["feature.txt"]);
    expect(await app.evaluate(`[...document.querySelectorAll("#place-tabs .tab, #tabs .tab")].map((tab) => tab.classList.contains("active"))`)).toEqual([false, true, false, false]);

    // By keyboard: a changed file's row, focused and pressed with Enter, opens the branch at that file.
    await app.evaluate(`document.querySelector('#view-detail section.files .file > .open[title*="한국어.txt"]').focus()`);
    await app.key('#view-detail section.files .file > .open[title*="한국어.txt"]', KEYS.Enter);
    await app.until(`document.querySelector("#changes .changes-bar select")?.value === "branch" && document.querySelector('#changes [data-path="한국어.txt"]')`, "the branch's changes at the Korean file");

    // A root commit: the branch takes an unrelated history of one commit, so the view's commits hold a commit with no parent, whose press opens it against an empty tree.
    const other = join(made.base, "unrelated");
    mkdirSync(other);
    git(other, "init", "--quiet", "--initial-branch=main");
    writeFileSync(join(other, "unrelated.txt"), "an unrelated line\n");
    git(other, "add", "unrelated.txt");
    git(other, "commit", "--quiet", "-m", "chore: start an unrelated history");
    const root = git(other, "rev-parse", "HEAD").trim().slice(0, 7);
    git(shown.worktree, "fetch", "--quiet", other, "main");
    git(shown.worktree, "merge", "--quiet", "--allow-unrelated-histories", "--no-edit", "FETCH_HEAD");
    await app.until(`document.querySelector('#view-detail section.commits .commit > .open[title*="${root}"]')`, "the root commit among the view's commits");
    await pressCommit(root);
    await app.until(`document.querySelector("#changes .changes-says")?.textContent.startsWith("Commit ${root}")`, "the root commit in the Changes tab");
    expect(await app.evaluate(`document.querySelector("#changes .changes-says").textContent`)).toBe(`Commit ${root}, the first of its history, against an empty tree.`);
    await app.until(`[...document.querySelectorAll("#changes .diff-file")].map((file) => file.dataset.path).join() === "unrelated.txt"`, "the root commit's one file");
  });

  it("opens a finding's place, by pointer and by keyboard, at the file as its round read it, at its line, with the fix's diff beside it (scenarios 10 and 11)", async () => {
    await openView(shown);
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#back .finding .places .open")`, "the finding's place as a button");
    await app.click("#back .finding .places .open");
    await app.until(`document.querySelector("#changes .finding-text .cm-line.diff-marked") && document.querySelector("#changes .finding-diff .cm-line")`, "the finding's file and the fix's diff");
    expect(await app.evaluate(`[...document.querySelectorAll("#place-tabs .tab, #tabs .tab")].map((tab) => tab.classList.contains("active"))`)).toEqual([false, true, false, false]);
    expect(await app.evaluate(`document.querySelector("#changes .finding-says").textContent`)).toBe(`Finding 1 of round 1: feature.txt, line 1, as round 1 read it at ${target.slice(0, 7)}.`);
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .finding-text .cm-line.diff-marked")].map((line) => line.textContent)`)).toEqual(["A greeting"]);
    // The file's three lines, the carriage return of the second its own character, and no empty line after the newline that ends the last.
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .finding-text .cm-line")].map((line) => line.textContent)`)).toEqual(["A greeting", "A second\rline", "A third line"]);
    // The carriage return inside the line has a sign in its place, which the line's text holds none of (`unseen-signs.test.ts`).
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .finding-text .unseen")].map((sign) => sign.dataset.sign)`)).toEqual(["⟨U+000D⟩"]);
    expect(await app.evaluate(`document.querySelector("#changes .finding-fix .fix-says").textContent`)).toBe(`The fix, ${fixedIn.slice(0, 7)}, as it changed this file.`);
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .finding-diff .cm-line.diff-added")].map((line) => line.textContent)`)).toEqual(["A greeting."]);
    expect(await sent()).toMatchObject({ readFileAt: 1 });
    expect(await app.evaluate(`window.sentOfDiff.filter((m) => m.type === "readFileAt").map((m) => [m.commit, m.path])`)).toEqual([[target, "feature.txt"]]);

    // By keyboard: the sheet comes back through its tab, and the place, focused and pressed with Enter, opens the file again.
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#place-tabs .tab.back.active") && document.querySelector("#back .finding .places .open")`, "the sheet in front again");
    await app.evaluate(`document.querySelector("#back .finding .places .open").focus()`);
    await app.key("#back .finding .places .open", KEYS.Enter);
    await app.until(`document.querySelector("#place-tabs .tab.changes.active") && document.querySelector("#changes .finding-text .cm-line.diff-marked")`, "the finding's file opened by keyboard");
    expect(await sent()).toMatchObject({ readFileAt: 2 });
  });

  it.each([
    ["the finding's file and its fix, each refused while it was gone", ["readFileAt", "readDiffFiles", "readDiffFile"]],
    ["the fix alone, refused while it was gone, where the file had been read", ["readDiffFiles", "readDiffFile"]],
  ])("reads again, once the work item's folder is back and with no press, %s (#2087)", async (_which, refused) => {
    const away = `${shown.worktree}-away`;
    const [file, fix] = [`document.querySelector("#changes .finding-text .cm-line.diff-marked")`, `document.querySelector("#changes .finding-diff .cm-line")`];
    const fileRefused = refused.includes("readFileAt");
    await openView(shown);
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#place-tabs .tab.back.active") && document.querySelector("#back .finding .places .open")`, "the finding's place as a button");
    const before = await sent();
    await app.evaluate(`window.holdOfDiff = ${JSON.stringify(refused)}`);
    await app.click("#back .finding .places .open");
    await app.until(`window.heldOfDiff.length === ${String(refused.length)} && ${fileRefused ? "document.querySelector('#changes .finding-reading')" : file}`, "the reads the folder goes under held back, and each other one answered");
    const says = `[...document.querySelectorAll("#changes .finding-refused, #changes .fix-refused")].map((said) => said.textContent)`;
    renameSync(shown.worktree, away);
    try {
      await app.evaluate(`(() => { window.holdOfDiff = []; for (const each of window.heldOfDiff.splice(0)) each(); })()`);
      // Each is asked for once more, since a list told that the folder is gone while the first ask was on its way, and then waits for the next change.
      await app.until(`${says}.length === ${fileRefused ? "2" : "1"} && window.sentOfDiff.every(({ requestId }) => window.answeredOfDiff.has(requestId))`, "the refusals in their halves, with no read on its way");
      expect(await app.evaluate(`[...new Set(${says})]`)).toEqual([`The worktree ${shown.worktree} is gone, so Owlery cannot read its changes.`]);
    } finally {
      renameSync(away, shown.worktree);
    }
    await app.until(`${file} && ${fix} && ${says}.length === 0`, "the finding's file and the fix's diff once the folder is back");
    const after = await sent();
    // A refusal of a read that a later ask took the place of is said nowhere.
    expect(await app.evaluate(`document.getElementById("status").textContent`)).not.toContain("is gone");
    // A file that was read is not asked for again.
    if (!fileRefused) expect(after.readFileAt - before.readFileAt).toBe(1);
  });

  it("asks for the lines of the files near the screen alone among 2,000, lets a file's drawing go when it scrolls away, and says a file past the bound is too large with its counts and Open in editor (scenarios 2 and 12)", async () => {
    await openView(large);
    const before = await sent();
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelectorAll("#changes .diff-file").length === ${String(MANY + 1)} && document.querySelector("#changes .diff-file .cm-editor")`, "the list of 2,001 files and the first drawn");
    const asked = (await sent()).readDiffFile - before.readDiffFile;
    expect(asked).toBeGreaterThan(0);
    expect(asked).toBeLessThan(MANY / 10);
    // The page holds fewer drawn lines than the diff holds.
    expect(await app.evaluate<number>(`document.querySelectorAll("#changes .cm-line").length`)).toBeLessThan(MANY * 3);
    await app.evaluate(`document.querySelector('#changes [data-path="${BIG}"]').scrollIntoView({ block: "start" })`);
    await app.until(`document.querySelector('#changes [data-path="${BIG}"] .file-not-drawn')`, "the large file's sentence");
    expect(await app.evaluate(`document.querySelector('#changes [data-path="${BIG}"] .file-not-drawn').textContent`)).toBe("This file's diff is too large to draw here (+22000 −0).");
    expect(await app.evaluate(`document.querySelector('#changes [data-path="${BIG}"] .file-body button').textContent`)).toBe("Open in editor");
    expect(await app.evaluate(`document.querySelector('#changes [data-path="${BIG}"] .cm-editor')`)).toBeNull();
    // The first file left the screen, and its drawing went with it.
    await app.until(`document.querySelector('#changes .diff-file:first-of-type .cm-editor') === null`, "the first file's drawing let go");
    // A press of a changed file's row far down the list, with the tab scrolled elsewhere, opens the branch scrolled to that file and draws its lines.
    const far = "many/file-0049.txt";
    // The row stands below the right column's fold, so it is scrolled into sight first, as a person scrolls to it.
    await app.evaluate(`document.querySelector('#view-detail section.files .file > .open[title*="${far}"]').scrollIntoView({ block: "center" })`);
    await app.click(`#view-detail section.files .file > .open[title*="${far}"]`);
    await app.until(`document.querySelector('#changes [data-path="${far}"] .cm-line')`, `the lines of ${far}`);
    expect(await app.evaluate(`(() => { const file = document.querySelector('#changes [data-path="${far}"]').getBoundingClientRect(); const tab = document.getElementById("changes").getBoundingClientRect(); return file.top >= tab.top - 1 && file.top < tab.bottom; })()`)).toBe(true);
  });

  it("reads its source again when the branch's head moves and at a press of Refresh, and keeps the file in sight where it stood (scope item 8)", async () => {
    // The tab stands in front on the branch of the work item of 2,000 files, scrolled to a file down its list, as the case before left it.
    await app.until(`document.querySelectorAll("#changes .diff-file").length === ${String(MANY + 1)}`, "the list of 2,001 files");
    const before = (await sent()).readDiffFiles;
    /** The first file under the tab's bar and its distance to the bar's edge, once nothing is read and the scroll held still across two frames of the page: a file near the screen drawn anew can change its height at the editor's next measure. */
    const inSight = (what: string): Promise<[string, number]> =>
      until(
        async () =>
          (await app.evaluate<[string, number] | null>(
            `(async () => { const changes = document.getElementById("changes"); const frame = () => new Promise((done) => requestAnimationFrame(done)); const first = changes.scrollTop; await frame(); await frame(); if (!(${NOTHING_READ}) || changes.scrollTop !== first) return null; const edge = changes.querySelector(".changes-bar").getBoundingClientRect().bottom; const file = [...changes.querySelectorAll(".diff-file")].find((each) => each.getBoundingClientRect().bottom > edge); return [file.dataset.path, file.getBoundingClientRect().top - edge]; })()`,
          )) ?? undefined,
        what,
        { poll: PAGE_POLL_MS },
      );
    const [path, distance] = await inSight("the file in sight, with the files near the screen drawn");
    expect(await app.evaluate<number>(`document.getElementById("changes").scrollTop`)).toBeGreaterThan(0);
    // The later file stands above the one in sight, and the list read again leaves that one where it stood.
    writeFileSync(join(large.worktree, "later.txt"), "a later line\n");
    git(large.worktree, "add", "later.txt");
    git(large.worktree, "commit", "--quiet", "-m", "feat: add a later file");
    await app.until(`document.querySelectorAll("#changes .diff-file").length === ${String(MANY + 2)} && document.querySelector('#changes [data-path="later.txt"]')`, "the list read again with the later file");
    expect((await sent()).readDiffFiles).toBe(before + 1);
    const moved = await inSight("the file in sight after the head moved");
    expect([moved[0], Math.abs(moved[1] - distance) < 1]).toEqual([path, true]);
    await app.click("#changes .changes-bar button");
    await app.until(`window.sentOfDiff.filter((m) => m.type === "readDiffFiles").length === ${String(before + 2)}`, "the list asked again at Refresh");
    const refreshed = await inSight("the file in sight after Refresh");
    expect([refreshed[0], Math.abs(refreshed[1] - distance) < 1]).toEqual([path, true]);
  });

  it.runIf(EDITORS.length > 0)("opens the worktree's file of a file too large to draw in the editor chosen in Settings at a press of Open in editor (scenario 12)", async () => {
    // The tab stands in front on the branch of the work item of 2,000 files, as the case before left it.
    await app.evaluate(`document.querySelector('#changes [data-path="${BIG}"]').scrollIntoView({ block: "start" })`);
    await app.until(`document.querySelector('#changes [data-path="${BIG}"] .file-body button')`, "the large file's Open in editor");
    expect(existsSync(openedFile)).toBe(false);
    await app.click(`#changes [data-path="${BIG}"] .file-body button`);
    // The stand-in notes the file once the main process has run it.
    await until(() => existsSync(openedFile) || undefined, "the stand-in editor's note of the file it opened");
    expect(readFileSync(openedFile, "utf8").split("\n").filter(Boolean)).toEqual([join(large.worktree, BIG)]);
    expect(await app.evaluate(`document.querySelector('#changes [data-path="${BIG}"] .editor-failed')`)).toBeNull();
  });

  it("says the daemon's refusal of a work item whose worktree is gone and draws nothing else (scenario 13)", async () => {
    await openView(gone);
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("#changes .changes-refused")`, "the refusal in the Changes tab");
    expect(await app.evaluate(`document.querySelector("#changes .changes-refused").textContent`)).toBe(`The worktree ${gone.worktree} is gone, so Owlery cannot read its changes.`);
    expect(await app.evaluate(`document.querySelectorAll("#changes .diff-file").length`)).toBe(0);
  });
});
