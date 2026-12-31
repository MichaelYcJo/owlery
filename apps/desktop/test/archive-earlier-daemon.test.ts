// layer: app
// A window of this build over a daemon of an earlier build that does not
// know the read of an archive's plan, in the built app: "Archive" of a work
// item's menu archives with the folder kept, as that daemon archives
// (`src/renderer/removal.ts#takeArchivePlanRefused`). The daemon is a
// stand-in the case starts, which answers the hello with one work item and a
// live pane of no work item, so the load keeps it, refuses `planArchive` as a
// request it does not know, answers `archiveWorkItem` as done, and notes each
// message it receives. A second case holds the Settings dialog against the
// same stand-in, whose `ready` carries no `budgets` as an earlier daemon's
// carries none: the dialog draws no part of the budgets (S13). The cases stop only what it started: the stand-in by
// the process it spawned, and the app through `BuiltApp.stop`.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { alive, atRestAfterFailure, BuiltApp, untilGone } from "./built-app";
import { until } from "./waits";
import { LOGIN, PROJECT } from "./view-fixtures";

describe("an archive through a daemon of an earlier build, in the built app", () => {
  let app: BuiltApp | undefined;
  let standIn: ChildProcess | undefined;
  let dir: string | undefined;

  afterAll(async () => {
    await app?.stop();
    if (standIn?.pid !== undefined && alive(standIn.pid)) {
      standIn.kill("SIGTERM");
      // A bound shorter than `STATE_MS` whose running out is a result: what is left after 10 s is killed.
      for (const pid of await untilGone([standIn.pid], 10_000)) process.kill(pid, "SIGKILL");
    }
    if (dir) rmSync(dir, { recursive: true, force: true });
  }, 60_000);
  afterEach(...atRestAfterFailure(() => app));

  let folder = "";
  /** Each message the stand-in received, in order. */
  const received = (): { type: string; [field: string]: unknown }[] => (existsSync(join(folder, "received")) ? readFileSync(join(folder, "received"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as { type: string }) : []);

  beforeAll(async () => {
    folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-earlier-archive-")));
    dir = folder;
    const ready = { type: "ready", sessions: [{ id: 1, kind: "shell", alive: true, workItemId: null, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null }], repositories: [PROJECT], workItems: [LOGIN], archived: [], paneKinds: [{ kind: "shell", label: "Shell", reportsState: false, continues: false }], headless: [], lastLook: null, agentNotice: null };
    const script = join(folder, "daemon.cjs");
    writeFileSync(
      script,
      `const { WebSocketServer } = require(${JSON.stringify(createRequire(import.meta.url).resolve("ws"))});
       const { appendFileSync, renameSync, writeFileSync } = require("node:fs");
       const { join } = require("node:path");
       const dir = ${JSON.stringify(folder)};
       const server = new WebSocketServer({ host: "127.0.0.1", port: 0 }, () => {
         writeFileSync(join(dir, "port.tmp"), String(server.address().port));
         renameSync(join(dir, "port.tmp"), join(dir, "port"));
       });
       server.on("connection", (socket) => socket.on("message", (raw) => {
         appendFileSync(join(dir, "received"), String(raw) + "\\n");
         const message = JSON.parse(String(raw));
         if (message.type === "hello") socket.send(${JSON.stringify(JSON.stringify(ready))});
         if (message.type === "planArchive") socket.send(JSON.stringify({ type: "error", requestId: message.requestId, unknown: true, message: 'This daemon does not know the request "planArchive".' }));
         if (message.type === "archiveWorkItem") socket.send(JSON.stringify({ type: "done", requestId: message.requestId }));
       }));`,
    );
    standIn = spawn(process.execPath, [script], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "ignore" });
    const pid = standIn.pid as number;
    const port = await until(() => (existsSync(join(folder, "port")) ? Number(readFileSync(join(folder, "port"), "utf8")) : undefined), "the stand-in's port");
    // Its daemon.json holds no build, as a daemon of an earlier build leaves it.
    app = await BuiltApp.start({}, { inspectMain: true, writeRun: (runDir) => writeFileSync(join(runDir, "daemon.json"), JSON.stringify({ port, token: "t", pid })) });
  }, 120_000);

  it("archives with the folder kept at the menu's Archive where the daemon refuses the archive's plan as a request it does not know, opening no dialog and sending no removal of the folder", async () => {
    const started = app as BuiltApp;
    await started.click(`#repositories button[data-work-item="${String(LOGIN.id)}"]`, { button: "right" });
    const item = `[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Archive")`;
    await started.until(`${item} !== undefined && (${item}.toggleAttribute("data-pressed-here", true), true)`, `the work item's menu with "Archive"`);
    await started.click('[role="menu"] [role="menuitem"][data-pressed-here]');

    const archived = await until(() => received().find(({ type }) => type === "archiveWorkItem"), "the archive the window sends", { read: () => received().map(({ type }) => type) });
    expect(archived).toEqual({ type: "archiveWorkItem", requestId: expect.any(Number), id: LOGIN.id, running: { panes: [], headless: [] } });
    expect(received().filter(({ type }) => type === "planArchive")).toHaveLength(1);
    expect(await started.evaluate<boolean>(`document.getElementById("sessions-dialog").open`)).toBe(false);
  });

  it("draws no part of the budgets in the Settings dialog where the daemon's ready carries no budgets (S13)", async () => {
    const window = app as BuiltApp;
    await window.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("settings").click()`);
    await window.until(`document.getElementById("app-settings-dialog")?.open === true`, "the Settings dialog open");
    expect(await window.evaluate<boolean>(`document.getElementById("app-settings-budgets").hidden`)).toBe(true);
    expect(await window.evaluate<number>(`document.querySelectorAll("#app-settings-budget-rows .budget").length`)).toBe(0);
    await window.click("#app-settings-cancel");
  });
});
