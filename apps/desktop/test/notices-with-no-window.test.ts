// layer: app
// What happens while the app is quit and its daemon lives on, in the built
// app (#1266, N2, N3, N9 and N12). The app is started, quit as a person quits
// it, and started again on the same folder, each time in the background. The
// daemon hands what it gathers to a stand-in for the program that shows
// notices, which the app's own environment names, and the page keeps each
// notification in `window.__notifications`, so nothing reaches the system's.
// The daemon keeps the times it ships with here: 5 s of gathering, and 60 s
// between two hands.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { APP_END_MS, BuiltApp, formPlanOf, STOP_MS, untilGone } from "./built-app";
import { RECEIVER } from "./korean-pane";
import { noticeStandIn } from "./notice-stand-in";
import { temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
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
    expect(existsSync(join(made.base, "pane-saw")) ? readFileSync(join(made.base, "pane-saw"), "utf8") : "the pane noted nothing").toBe("unset");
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
