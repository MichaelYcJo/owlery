// layer: app
// The staging controls of the Changes tab in the built app, on the daemon it
// starts and a world of real git. It starts the app once, in the background,
// on a temporary repository that holds the place for work records and
// `two.txt`, a file of twelve lines. The login shell is a script that names a
// script CLI, so no real `claude` runs and no chain starts. A second client
// of the daemon makes one work item and gives it its branch. In its worktree
// the case changes the second and the eleventh line of `two.txt`, two hunks,
// and writes the untracked `fresh.txt`, and it reads the index with git after
// each press, by pointer and by keyboard.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { BuiltApp, STOP_MS } from "./built-app";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** Twelve lines, so a change of the second and of the eleventh are two hunks of three lines of context. */
const LINES = Array.from({ length: 12 }, (_, at) => `line ${String(at + 1)}`);

/** The lines with the second and the eleventh changed, and with `more` after the eleventh. */
const changedLines = (more = ""): string => `${LINES.map((line, at) => (at === 1 ? `${line}, changed` : at === 10 ? `${line}, changed${more}` : line)).join("\n")}\n`;

/** A key pressed and let go, as a person's keyboard sends it. */
const KEYS = {
  Tab: { key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 },
  Enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
  Space: { key: " ", code: "Space", windowsVirtualKeyCode: 32, text: " " },
} as const;

describe("the staging controls of the Changes tab in the built app", { timeout: 180_000 }, () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let item: WorkItem;
  let socket: WebSocket | undefined;

  /** What the index holds against `HEAD`, a line for each path with git's mark. */
  const staged = (): string[] => git(item.worktree, "diff", "--cached", "--name-status").split("\n").filter(Boolean).sort();
  /** The changed lines the index holds against `HEAD`, as `git diff --cached` prints them with no context. */
  const stagedLines = (): string[] => git(item.worktree, "diff", "--cached", "--unified=0", "--no-color").split("\n").filter((line) => /^[+-][^+-]/u.test(line));

  /** Waits for what git reads of the worktree to come, five seconds at most. */
  const gitShows = async <T>(read: () => T, expected: T): Promise<void> => {
    const deadline = Date.now() + 5_000;
    while (JSON.stringify(read()) !== JSON.stringify(expected) && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 50));
    expect(read()).toEqual(expected);
  };

  /** Presses a key and lets it go. */
  const press = async (name: keyof typeof KEYS): Promise<void> => {
    const { text, ...key } = { text: undefined, ...KEYS[name] };
    await app.cdp("Input.dispatchKeyEvent", { type: "keyDown", ...key, ...(text === undefined ? {} : { text }) });
    await app.cdp("Input.dispatchKeyEvent", { type: "keyUp", ...key });
  };

  /** Moves the focus with Tab from the bar's chooser, as a person does, until the element `selector` finds holds it, twenty presses at most, and gives how many it took. */
  const tabTo = async (selector: string): Promise<number> => {
    await app.evaluate(`document.querySelector("#changes .changes-bar select").focus()`);
    for (let presses = 1; presses <= 20; presses += 1) {
      await press("Tab");
      if (await app.evaluate<boolean>(`document.activeElement === document.querySelector(${JSON.stringify(selector)})`)) return presses;
    }
    throw new Error(`Tab never reached ${selector}; the focus is on ${await app.evaluate<string>("document.activeElement?.outerHTML.slice(0, 200) ?? 'nothing'")}`);
  };

  /** Shows a source in the tab, as a person picks it in the bar's chooser, and waits for its list. */
  const show = async (value: "unstaged" | "staged"): Promise<void> => {
    await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = ${JSON.stringify(value)}; chooser.dispatchEvent(new Event("change")); })()`);
    await app.until(`document.querySelector("#changes .changes-bar select")?.value === ${JSON.stringify(value)} && document.querySelector("#changes .changes-sum")`, `the ${value} list`, 30_000);
  };

  /** The four numbers of each hunk head the tab draws for a path. */
  const hunksDrawn = (path: string): Promise<string[]> => app.evaluate(`[...document.querySelectorAll('#changes [data-path="${path}"] .cm-line.diff-hunk')].map((row) => row.dataset.hunk)`);

  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "two.txt"), `${LINES.join("\n")}\n`);
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records and two.txt");
    const cli = standIn(join(made.base, "cli"), `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");

    // A second client of the daemon makes the work item and gives it its branch.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${port}`);
    socket = opened;
    const created = await new Promise<WorkItem>((resolve) => {
      opened.addEventListener("open", () => opened.send(JSON.stringify({ type: "hello", token })));
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "ready") opened.send(JSON.stringify({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Stage by hand", kind: "shell", cols: 80, rows: 24 }));
        if (message.type === "workItemCreated") resolve(message.workItem);
      });
    });
    item = await new Promise<WorkItem>((resolve) => {
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        const found = message.type === "inbox" ? message.workItems.find((each) => each.id === created.id && each.branch !== null) : undefined;
        if (found !== undefined) resolve(found);
      });
      opened.send(JSON.stringify({ type: "renameWorkItem", requestId: 2, id: created.id, title: created.title, branch: true }));
    });
    writeFileSync(join(item.worktree, "two.txt"), changedLines());
    writeFileSync(join(item.worktree, "fresh.txt"), "a fresh file\n");
  }, 180_000);

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("stages one hunk of two by pointer, so the changes not staged read again hold the other alone, and stages a file and a hunk by keyboard, with Tab to reach each control and Space or Enter to press it (scenarios 1 and 2)", async () => {
    await app.click(`#repositories button[data-work-item="${String(item.id)}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.changes")`, "the view with its Changes tab");
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("#changes .changes-bar select")`, "the Changes tab's bar", 30_000);
    await show("unstaged");
    await app.until(`document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk button[data-index-act="stage"]').length === 2`, "the two hunks' staging controls", 30_000);
    // Each file's control stands in its head, and each hunk's on its head row; the source offers staging alone.
    expect(await app.evaluate(`[...document.querySelectorAll("#changes .diff-file")].map((file) => [file.dataset.path, file.querySelector(".file-head button")?.dataset.indexAct ?? null, file.querySelector(".file-head button")?.textContent ?? null])`)).toEqual([
      ["fresh.txt", "stage", "Stage file"],
      ["two.txt", "stage", "Stage file"],
    ]);
    expect(await app.evaluate(`[...document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk')].map((row) => [row.dataset.hunk, row.querySelector("button").textContent, row.querySelector("button").getAttribute("aria-label")])`)).toEqual([
      ["1,5,1,5", "Stage hunk", "Stage the hunk at line 1 of two.txt"],
      ["8,5,8,5", "Stage hunk", "Stage the hunk at line 8 of two.txt"],
    ]);

    await app.click(`#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="1,5,1,5"] button`);
    await gitShows(stagedLines, ["-line 2", "+line 2, changed"]);
    await app.until(`JSON.stringify([...document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk')].map((row) => row.dataset.hunk)) === '["8,5,8,5"]'`, "the changes not staged read again with the second hunk alone", 30_000);

    // By keyboard: Tab from the chooser reaches the untracked file's control, after "Refresh", and Space presses it.
    expect(await tabTo('#changes [data-path="fresh.txt"] .file-head button')).toBe(2);
    await press("Space");
    await gitShows(staged, ["A\tfresh.txt", "M\ttwo.txt"]);
    await app.until(`!document.querySelector('#changes [data-path="fresh.txt"]') && document.querySelector('#changes [data-path="two.txt"] .cm-line.diff-hunk button')`, "the list read again without fresh.txt", 30_000);
    // Tab reaches the hunk's control inside the file's drawing, and Enter presses it.
    await tabTo('#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button');
    await press("Enter");
    await gitShows(stagedLines, ["+a fresh file", "-line 2", "+line 2, changed", "-line 11", "+line 11, changed"]);
  });

  it("unstages a hunk by pointer and a file by keyboard from the staged changes, an added file back to untracked (scenarios 2 and 3)", async () => {
    await show("staged");
    await app.until(`document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk button[data-index-act="unstage"]').length === 2`, "the staged hunks' controls", 30_000);
    await app.click(`#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button`);
    await gitShows(stagedLines, ["+a fresh file", "-line 2", "+line 2, changed"]);
    await app.until(`JSON.stringify([...document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk')].map((row) => row.dataset.hunk)) === '["1,5,1,5"]'`, "the staged changes read again with the first hunk alone", 30_000);
    expect(await app.evaluate(`document.querySelector('#changes [data-path="fresh.txt"] .file-head button').textContent`)).toBe("Unstage file");
    await tabTo('#changes [data-path="fresh.txt"] .file-head button');
    await press("Enter");
    await gitShows(staged, ["M\ttwo.txt"]);
    expect(git(item.worktree, "status", "--porcelain", "--", "fresh.txt")).toBe("?? fresh.txt\n");
  });

  it("says in the bar why a hunk the file no longer holds was not staged, and reads the changes not staged again, which draw the hunk as it now stands (scenario 5)", async () => {
    await show("unstaged");
    await app.until(`document.querySelector('#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button')`, "the second hunk's control", 30_000);
    expect(await hunksDrawn("two.txt")).toEqual(["8,5,8,5"]);
    // Another hand changes the file after the view read it: the hunk now holds one line more.
    writeFileSync(join(item.worktree, "two.txt"), changedLines("\nline 11 and a half"));
    const before = stagedLines();
    await app.click(`#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button`);
    await app.until(`document.querySelector("#changes .changes-bar .index-refused")`, "the refusal in the bar", 30_000);
    expect(await app.evaluate(`document.querySelector("#changes .changes-bar .index-refused").textContent`)).toBe("Nothing was staged: two.txt changed since the view read it, and no longer holds that hunk.");
    await app.until(`JSON.stringify([...document.querySelectorAll('#changes [data-path="two.txt"] .cm-line.diff-hunk')].map((row) => row.dataset.hunk)) === '["8,5,8,6"]'`, "the hunk as it now stands", 30_000);
    expect(stagedLines()).toEqual(before);
    // The next act that is answered takes the sentence away.
    await app.click(`#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,6"] button`);
    await app.until(`!document.querySelector("#changes .changes-bar .index-refused") && !document.querySelector('#changes [data-path="two.txt"]')`, "the sentence gone and two.txt staged whole", 30_000);
  });

  it("says the window's sentence where the daemon does not know the act, as a daemon of an earlier build answers it, and changes nothing (scenario 17)", async () => {
    writeFileSync(join(item.worktree, "later.txt"), "a later file\n");
    await app.evaluate(`document.querySelector("#changes .changes-bar button").click()`);
    await app.until(`document.querySelector('#changes [data-path="later.txt"] .file-head button')`, "later.txt's control", 30_000);
    // The page's socket sends the act under a type the daemon does not know, as a window of a later build would to a daemon of an earlier one.
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { send.call(this, String(data).replace('"type":"changeIndex"', '"type":"changeIndexOfALaterBuild"')); }; })()`);
    await app.click('#changes [data-path="later.txt"] .file-head button');
    await app.until(`document.querySelector("#changes .changes-bar .index-refused")`, "the refusal in the bar", 30_000);
    expect(await app.evaluate(`document.querySelector("#changes .changes-bar .index-refused").textContent`)).toBe(UNKNOWN_REQUEST_SAYS);
    expect(git(item.worktree, "status", "--porcelain", "--", "later.txt")).toBe("?? later.txt\n");
  });
});
