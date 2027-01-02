// layer: app
// What a work item's view says of a branch that git did not finish making at
// the first commit (`WorkItem.branchOwed`, `WorkItem.branchUnfinished`), in
// the built app. The daemon is a
// stand-in the case starts, since a real one ends such a git only at its
// limit of ten minutes, which no message of the window shortens: it answers
// the hello with a work item that owes its branch, one that carries no such
// field, as a daemon of an earlier build sends it, and a live pane of no work
// item, so the load keeps it. Once the file `branched` stands beside it, it
// sends the lists with the branch made and what git had not finished, and
// once `finished` does, the lists with neither, and once `gone` does, those of
// a branch that is gone (`WorkItem.branchGone`). It answers the window's read
// of what a delete would lose, and the delete with a branch git did not say it
// finished removing. When a daemon sends each is
// `daemon-branch-making.test.ts`'s, and `daemon-branch-rename.test.ts`'s of
// the delete. The cases stop only what they started: the
// stand-in by the process it spawned, and the app through `BuiltApp.stop`.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { WorkItem, WorkItemLoss } from "../src/shared/protocol-work-item";
import { alive, BuiltApp, untilGone } from "./built-app";
import { notEnded } from "./hanging-hook";
import { LOGIN, PROJECT, SEARCH } from "./view-fixtures";
import { until } from "./waits";
import { branchGoneSays } from "../src/daemon/renamed-branch";

const OWED: WorkItem = { ...LOGIN, branch: null, ownsBranch: false, branchOwed: notEnded("switch") };
const EARLIER: WorkItem = { ...SEARCH, branch: null, ownsBranch: false };
const LOSS: WorkItemLoss = { branch: null, worktree: SEARCH.worktree, commits: [], commitCount: 0, uncommitted: [], uncommittedCount: 0, untracked: [], untrackedCount: 0, ignored: [], ignoredCount: 0, blocked: null, unreachable: false, stamp: "s" };
/** What the stand-in says of the delete it carried out. */
const REMOVED = `The branch owlery/search is gone, but git did not say that it finished: ${notEnded("branch")}.`;

describe("a branch git did not finish making, in the built app", () => {
  let app: BuiltApp | undefined;
  let standIn: ChildProcess | undefined;
  let folder = "";

  afterAll(async () => {
    await app?.stop();
    if (standIn?.pid !== undefined && alive(standIn.pid)) {
      standIn.kill("SIGTERM");
      // A bound shorter than `STATE_MS` whose running out is a result: what is left after 10 s is killed.
      for (const pid of await untilGone([standIn.pid], 10_000)) process.kill(pid, "SIGKILL");
    }
    if (folder !== "") rmSync(folder, { recursive: true, force: true });
  }, 60_000);

  beforeAll(async () => {
    folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-branch-owed-")));
    const lists = { sessions: [{ id: 1, kind: "shell", alive: true, workItemId: null, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null }], repositories: [PROJECT], workItems: [OWED, EARLIER], archived: [] };
    const ready = { type: "ready", ...lists, paneKinds: [{ kind: "shell", label: "Shell", reportsState: false, continues: false }], headless: [], lastLook: null, agentNotice: null };
    const branched = { type: "inbox", ...lists, workItems: [{ ...OWED, branch: LOGIN.branch, ownsBranch: true, branchOwed: null, branchUnfinished: `${notEnded("switch")}.` }, EARLIER] };
    const finished = { type: "inbox", ...lists, workItems: [{ ...OWED, branch: LOGIN.branch, ownsBranch: true, branchOwed: null, branchUnfinished: null }, EARLIER] };
    const gone = { type: "inbox", ...lists, workItems: [{ ...OWED, branch: LOGIN.branch, ownsBranch: true, branchOwed: null, branchUnfinished: null, branchGone: branchGoneSays(LOGIN.branch ?? "", null) }, EARLIER] };
    const removed = { ...gone, workItems: gone.workItems.slice(0, 1) };
    const script = join(folder, "daemon.cjs");
    writeFileSync(
      script,
      `const { WebSocketServer } = require(${JSON.stringify(createRequire(import.meta.url).resolve("ws"))});
       const { existsSync, renameSync, writeFileSync } = require("node:fs");
       const { join } = require("node:path");
       const dir = ${JSON.stringify(folder)};
       const server = new WebSocketServer({ host: "127.0.0.1", port: 0 }, () => {
         writeFileSync(join(dir, "port.tmp"), String(server.address().port));
         renameSync(join(dir, "port.tmp"), join(dir, "port"));
       });
       server.on("connection", (socket) => socket.on("message", (raw) => {
         const { type, requestId, id } = JSON.parse(String(raw));
         if (type === "hello") socket.send(${JSON.stringify(JSON.stringify(ready))});
         if (type === "readLoss") socket.send(JSON.stringify({ type: "workItemLoss", requestId, id, loss: ${JSON.stringify(LOSS)} }));
         if (type !== "deleteWorkItem") return;
         socket.send(JSON.stringify({ type: "done", requestId, said: ${JSON.stringify(REMOVED)} }));
         socket.send(${JSON.stringify(JSON.stringify(removed))});
       }));
       const lists = [["branched", ${JSON.stringify(JSON.stringify(branched))}], ["finished", ${JSON.stringify(JSON.stringify(finished))}], ["gone", ${JSON.stringify(JSON.stringify(gone))}]];
       setInterval(() => {
         if (lists.length === 0 || !existsSync(join(dir, lists[0][0]))) return;
         const [, sent] = lists.shift();
         for (const socket of server.clients) socket.send(sent);
       }, 20);`,
    );
    standIn = spawn(process.execPath, [script], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "ignore" });
    const pid = standIn.pid as number;
    const port = await until(() => (existsSync(join(folder, "port")) ? Number(readFileSync(join(folder, "port"), "utf8")) : undefined), "the stand-in's port");
    app = await BuiltApp.start({}, { writeRun: (runDir) => writeFileSync(join(runDir, "daemon.json"), JSON.stringify({ port, token: "t", pid })) });
  }, 120_000);

  it("says in the work item's view that its branch was not made, why, and when Owlery tries again, says nothing of it for a work item without the field, then that the branch was made and what git had not finished, and no more once the lists hold neither, and draws the command of a branch that is gone without its fence (D4, G1, H1; #1937)", async () => {
    const window = app as BuiltApp;
    const shown = `[...document.querySelectorAll("#view-detail .branch-owed")].map((part) => part.textContent)`;
    const open = async ({ id, title }: WorkItem): Promise<void> => {
      await window.click(`#repositories button[data-work-item="${String(id)}"]`);
      await window.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`, `the view of ${title}`);
    };
    await open(EARLIER);
    expect(await window.evaluate<string[]>(shown)).toEqual([]);
    await open(OWED);
    expect(await window.evaluate<string[]>(shown)).toEqual([`The work item's branch was not made: ${notEnded("switch")}. Owlery tries again at the next commit and when you rename the work item with its branch.`]);
    writeFileSync(join(folder, "branched"), "");
    const unfinished = [`The branch ${LOGIN.branch ?? ""} was made, but git did not say that it finished: ${notEnded("switch")}.`];
    await window.until(`JSON.stringify(${shown}) === ${JSON.stringify(JSON.stringify(unfinished))}`, "the view of a work item whose branch is made, with what git had not finished");
    writeFileSync(join(folder, "finished"), "");
    await window.until(`document.querySelector("#view-detail .branch-owed") === null`, "the view of a work item with nothing of its branch to say");
    writeFileSync(join(folder, "gone"), "");
    await window.until(`document.querySelector("#view-detail .branch-owed code") !== null`, "the command of a branch that is gone, drawn as one");
    const command = `git branch -m '${LOGIN.branch ?? ""}'`;
    expect(await window.evaluate<string[]>(`[...document.querySelectorAll("#view-detail .branch-owed code")].map((code) => code.textContent)`)).toEqual([command]);
    expect(await window.evaluate<string[]>(shown)).toEqual([branchGoneSays(LOGIN.branch ?? "", null).replaceAll("`", "")]);
    // A person selects the command by it, in the face of a command, with no fence of backticks.
    expect(await window.evaluate<[string, boolean]>(`(() => { const code = document.querySelector("#view-detail .branch-owed code"); getSelection().selectAllChildren(code); const style = getComputedStyle(code); return [String(getSelection()), style.userSelect !== "none" && style.fontFamily !== getComputedStyle(code.parentElement).fontFamily]; })()`)).toEqual([command, true]);
  });

  it("says in the status line what git left of a delete whose dialog the answer closes, and keeps it there once the dialog has closed (#2080)", async () => {
    const window = app as BuiltApp;
    await window.click(`#repositories button[data-work-item="${String(EARLIER.id)}"]`, { button: "right" });
    await window.until(`document.querySelector('[role="menu"]')`, "the work item's menu");
    await window.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Delete").click()`);
    await window.until(`document.getElementById("delete-dialog").open && !document.getElementById("delete-submit").disabled`, "the delete dialog with its loss read");
    await window.click("#delete-submit");
    await window.until(`document.querySelector('#repositories button[data-work-item="${String(EARLIER.id)}"]') === null`, "the work item's line gone after the answer");
    expect(await window.evaluate<unknown[]>(`[document.getElementById("delete-dialog").open, document.getElementById("status").textContent]`)).toEqual([false, REMOVED]);
  });
});
