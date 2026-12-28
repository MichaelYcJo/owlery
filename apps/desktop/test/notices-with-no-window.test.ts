// layer: app
// What happens while the app is quit and its daemon lives on, in the built
// app (#1266, N2, N3, N9 and N12). The app is started, quit as a person quits
// it, and started again on the same folder, each time in the background. The
// daemon hands what it gathers to a stand-in for the program that shows
// notices, which the app's own environment names, and the page keeps each
// notification in `window.__notifications`, so nothing reaches the system's.
// The daemon keeps the times it ships with here: 5 s of gathering, and 60 s
// between two hands. What the window does with a `ready` that names what was
// told is held with a stand-in for the daemon, which the case starts and
// stops, since a real one names the end of a way back only after a whole
// chain and a pull request. That stand-in also sends the lists of a release
// that stops while its repository's dialog is open (#2016); a release that
// stops under a real daemon stands in `release-stop-app.test.ts`.
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ListedRelease } from "../src/shared/protocol-release";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { alive, APP_END_MS, BuiltApp, formPlanOf, STOP_MS, untilGone } from "./built-app";
import { closeOf, heldRelease } from "./held-release";
import { RECEIVER } from "./korean-pane";
import { noticeStandIn } from "./notice-stand-in";
import { temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { KINDS, LOGIN, PROJECT } from "./view-fixtures";
import { until } from "./waits";

describe("the daemon the app left, and the app that comes back to it", () => {
  let made: ReturnType<typeof temporaryRepository>;
  let program: ReturnType<typeof noticeStandIn>;
  /** The app of the last start, whose stop ends the daemon too. */
  let app: BuiltApp;
  let env: Record<string, string>;
  let folder: string;

  /** Hands the daemon a hook's event for the first pane, as the hook's own command does (`notification-click.test.ts`). */
  const feed = (hook: string): void => void execFileSync("/usr/bin/nc", ["-U", "-w", "2", "hooks.sock"], { cwd: join(folder, "run"), input: `1\n${JSON.stringify({ hook_event_name: hook })}` });
  const start = async (): Promise<void> => {
    app = await BuiltApp.start(env, { inspectMain: true, userDataAt: folder });
  };

  beforeAll(async () => {
    made = temporaryRepository();
    program = noticeStandIn(made.base);
    folder = join(made.base, "app");
    // The pane's process is the receiver, which first notes whether its environment names the program.
    const shell = standIn(join(made.base, "pane"), `if [ -t 0 ]; then printf '%s' "\${OWLERY_NOTIFIER-unset}" > '${join(made.base, "pane-saw")}'; fi\nexec '${RECEIVER}' "$@"`);
    env = { SHELL: shell, OWLERY_WORKTREES: made.root, OWLERY_RECEIVER_FILE: join(made.base, "received"), OWLERY_NOTIFIER: JSON.stringify(program.notifier) };
    await start();
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
    await app.evaluate(`document.getElementById("work-item-repo").select()`);
    await app.type("#work-item-repo", made.repo);
    await app.click("#work-item-title");
    await app.type("#work-item-title", "Alpha");
    await app.evaluate(`document.getElementById("work-item-kind").value = "claude"`);
    await app.until(formPlanOf("Alpha"), "the plan of the folder for Alpha");
    await app.click("#work-item-create");
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Alpha"`, "the view of Alpha");
    feed("UserPromptSubmit");
    await app.until(`document.getElementById("strip-state").classList.contains("working")`, "Alpha as working");
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("tells once what happened while the app was quit: by the program what was handed on before the app came back, and by the window that comes back what was not", async () => {
    const daemon = app.daemonPid();
    const noted = join(made.base, "pane-saw");
    expect(await until(() => (existsSync(noted) ? readFileSync(noted, "utf8") || undefined : undefined), "what the pane's process noted of its environment")).toBe("unset");
    await app.evaluateMain("(setTimeout(() => electron.app.quit(), 200), true)");
    app.leaveMain();
    expect(await untilGone([app.pid], APP_END_MS)).toEqual([]);

    feed("PermissionRequest");
    await until(() => (program.runs().length > 0 ? true : undefined), "the program's run");
    expect(program.said()).toEqual([[{ title: "Alpha", body: "Needs you" }]]);
    // The next hand is due 60 s after the first, and the app is back before it.
    feed("UserPromptSubmit");
    feed("Stop");

    await start();
    expect(app.daemonPid()).toBe(daemon);
    await app.until(`window.__notifications.length > 0`, "the notification of what was not handed on");
    expect(await app.evaluate(`window.__notifications.map(({ title, body }) => ({ title, body }))`)).toEqual([{ title: "Alpha", body: "Finished" }]);
    await app.evaluate(`window.__notifications[0].onclick()`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Alpha"`, "the view of Alpha, which the click opens");
    expect(program.runs()).toHaveLength(1);
  }, 180_000);
});

describe("the window's first lists from a daemon that names what happened and what was told", () => {
  const HEAD = "9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d";
  /** A work item whose way back from the failed check `records` reads as over, once `why` is "cleared", and as waiting for the new head's checks before. */
  const back = (id: number, why: "checks" | "cleared"): WorkItem => ({ ...LOGIN, id, title: `Way back ${String(id)}`, state: { is: why === "checks" ? "working" : "cleared", why, since: 5 }, inspection: { state: "cleared", commit: HEAD, why: null }, cameBack: { events: [{ kind: "check", name: "records", batch: 1, close: "fixed" }], cleared: HEAD }, pullRequest: { number: id, url: `https://github.com/o/r/pull/${String(id)}`, state: "open", head: HEAD, pushed: HEAD, checks: why === "checks" ? "pending" : "passed", list: [], listCount: 0, readAt: 10, failure: null } });
  const REFUSED = "Owlery's merge did not go through: no.";
  const pullOf = (id: number) => `https://github.com/o/r/pull/${String(id)}`;
  /** A work item whose merge, given to Owlery, GitHub did not make once `why` is "cleared", and whose check runs before. */
  const left = (id: number, why: "checks" | "cleared"): WorkItem => ({ ...LOGIN, id, title: `Merge ${String(id)}`, state: why === "checks" ? { is: "working", why, since: 5 } : { is: "waiting", why: "merge", since: null }, pullRequest: { number: id, url: pullOf(id), state: "open", head: HEAD, pushed: HEAD, checks: why === "checks" ? "pending" : "passed", list: [], listCount: 0, readAt: 10, failure: null, ...(why === "checks" ? {} : { personHold: "call" as const, held: REFUSED }) } });
  /** A release of the repository whose close stopped at the commit, or waits for nobody where it is null. */
  const stops = (id: number, at: string | null): ListedRelease => ({ ...heldRelease({ id, version: `0.${String(id)}.0`, close: closeOf({ says: `The close waits at ${String(at)}.`, ...(at === null ? {} : { stops: { is: "settle", at }, heldForPerson: true }) }) }), repo: PROJECT.folder });
  const NEXT = "1".repeat(40);
  let folder = "";
  let daemon: ChildProcess | undefined;
  let app: BuiltApp | undefined;

  afterAll(async () => {
    await app?.stop();
    if (daemon?.pid !== undefined && alive(daemon.pid)) {
      daemon.kill("SIGTERM");
      // A bound shorter than `STATE_MS` whose running out is a result: what is left after 10 s is killed.
      for (const pid of await untilGone([daemon.pid], 10_000)) process.kill(pid, "SIGKILL");
    }
    if (folder !== "") rmSync(folder, { recursive: true, force: true });
  }, 60_000);

  it("raises each notice the daemon hands it, and the end of a way back a merge left to the person and a release that stopped only where the daemon does not name it as told; opens the release's dialog at a click; and raises none for a release of the repository whose dialog is in front", async () => {
    folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-notices-window-")));
    // The live pane of no work item has the load keep a daemon of another build. Release 5 stopped before the window came, which its first lists show.
    const lists = (why: "checks" | "cleared", releases = [stops(5, HEAD), ...[6, 7].map((id) => stops(id, why === "checks" ? null : HEAD))]) => ({ releases, sessions: [{ id: 1, kind: "shell", alive: true, workItemId: null, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null }], repositories: [PROJECT], workItems: [back(1, why), back(2, why), left(3, why), left(4, why)], archived: [] });
    const notices = [{ title: "Way back 1", body: "Needs you", opens: "work-item/1" }, { title: "Owlery", body: "4 things happened", opens: "window" }];
    const ready = { type: "ready", ...lists("checks"), paneKinds: KINDS, headless: [], lastLook: null, agentNotice: null, notices, wayBacksTold: [{ workItemId: 1, commit: HEAD }], mergesLeftTold: [{ workItemId: 3, refusal: JSON.stringify([pullOf(3), HEAD, "call", REFUSED]) }], releaseStopsTold: [{ releaseId: 6, stop: JSON.stringify(["settle", HEAD]) }] };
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
         if (JSON.parse(String(raw)).type === "hello") socket.send(${JSON.stringify(JSON.stringify(ready))});
       }));
       const next = [["cleared", ${JSON.stringify(JSON.stringify({ type: "inbox", ...lists("cleared") }))}], ["again", ${JSON.stringify(JSON.stringify({ type: "inbox", ...lists("cleared", [stops(5, HEAD), stops(6, NEXT), stops(7, HEAD)]) }))}]];
       const sends = setInterval(() => {
         if (!existsSync(join(dir, next[0][0]))) return;
         const [, lists] = next.shift();
         if (next.length === 0) clearInterval(sends);
         for (const socket of server.clients) socket.send(lists);
       }, 20);`,
    );
    daemon = spawn(process.execPath, [script], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "ignore" });
    const pid = daemon.pid as number;
    const port = await until(() => (existsSync(join(folder, "port")) ? Number(readFileSync(join(folder, "port"), "utf8")) : undefined), "the stand-in's port");
    app = await BuiltApp.start({}, { writeRun: (runDir) => writeFileSync(join(runDir, "daemon.json"), JSON.stringify({ port, token: "t", pid })) });
    const raised = () => app!.evaluate(`window.__notifications.map(({ title, body }) => ({ title, body }))`);
    const handed = notices.map(({ title, body }) => ({ title, body }));
    await app.until(`window.__notifications.length > 0`, "the notifications of what the daemon handed over");
    expect(await raised()).toEqual(handed);
    writeFileSync(join(folder, "cleared"), "");
    await app.until(`window.__notifications.length > ${String(handed.length)}`, "the notifications of what was not told");
    expect(await raised()).toEqual([...handed, { title: "Way back 2", body: "Inspection cleared again after check records came back" }, { title: "Merge 4", body: "GitHub did not merge the pull request" }, { title: "Release 0.7.0 of project", body: "The settle waits for you" }]);
    // The page counts as focused while the dialog of the release's repository is in front, and the lists that come then draw the other release's new stop there.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    const count = await app.evaluate<number>(`window.__notifications.length`);
    await app.evaluate(`window.__notifications.at(-1).onclick()`);
    await app.until(`document.getElementById("release-dialog").open`, 'the dialog "Open a release", which the click opens');
    writeFileSync(join(folder, "again"), "");
    await app.until(`document.getElementById("release-releases").textContent.includes(${JSON.stringify(`The close waits at ${NEXT}.`)})`, "the row of the release that stopped at another commit");
    expect(await app.evaluate(`window.__notifications.length`)).toBe(count);
  }, 120_000);
});
