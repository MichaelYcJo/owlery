// layer: app
// A release whose close stops for the person, told once and opened by a click,
// in the built app beside its own daemon (#2016, S15 to S17): with a window
// connected, by the window, and while the app is quit, by the daemon, which
// hands it to a stand-in for the program that shows notices, so nothing
// reaches the system's. The world is `release-settle-world.ts`'s: a clone, a
// bare remote and a stand-in for the person's `gh`, over a release whose merge
// the person gave Owlery and whose one work item's pull request is open, so
// its close waits until the case says that this one merged. The version files
// of the branch's tip name a number past the release's, so the settle waits
// for the person and starts no session, and the store holds the release's
// number as judged, so none is asked for that either.
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { RELEASES_FILE } from "../src/daemon/releases";
import { MARKER } from "../src/shared/protocol-repository";
import { APP_END_MS, BuiltApp, STOP_MS, untilGone } from "./built-app";
import { noticeStandIn } from "./notice-stand-in";
import { pressRefresh } from "./refresh-press";
import { OWLERY, settling, versionTip } from "./release-settle-world";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

describe("a release that stops for the person, beside the daemon that reads its close", () => {
  let app: BuiltApp | undefined;

  afterEach(async () => {
    await app?.stop();
    app = undefined;
  }, STOP_MS);

  /** The world, the start of the app on it, which a second call starts again beside the daemon that lives, and `merges`, by which GitHub shows the work item's pull request merged and the window's refresh has the daemon read it. While the file `hold` stands, the close's read of the pull requests waits, and `held` stands once it does. */
  const world = async () => {
    const w = await settling({ release: { ...OWLERY, numberTaken: { planned: OWLERY.version, proposed: null, grounds: null, says: null, word: null, milestoneSays: null, at: 0 } }, open: true });
    versionTip(w, "1.0.0");
    // The dialog is offered on a repository that holds a records root.
    mkdirSync(join(w.repo, "agentory"));
    writeFileSync(join(w.repo, "agentory", "README.md"), `${MARKER}\n`);
    git(w.repo, "add", "agentory");
    git(w.repo, "commit", "--quiet", "-m", "chore: the records place");
    const program = noticeStandIn(w.base);
    const [hold, held] = [join(w.base, "hold"), join(w.base, "held")];
    mkdirSync(join(w.base, "gh-held"));
    const gh = standIn(join(w.base, "gh-held", "gh"), [`case "$2" in "repos/{owner}/{repo}/pulls?"*) while [ -e '${hold}' ]; do touch '${held}'; sleep 0.05; done ;; esac`, `exec '${join(w.folder, "gh")}' "$@"`].join("\n"));
    const start = async (): Promise<BuiltApp> => {
      const first = !existsSync(join(w.base, "app", "run"));
      app = await BuiltApp.start({ OWLERY_WORKTREES: w.root, OWLERY_NOTIFIER: JSON.stringify(program.notifier) }, { gh, inspectMain: true, userDataAt: join(w.base, "app"), ...(first ? { writeRun: (run: string) => ["repositories.json", RELEASES_FILE].forEach((file) => copyFileSync(join(w.base, "run", file), join(run, file))) } : {}) });
      await app.until(`document.querySelector('#repositories section[data-repository="1"]')`, "the repository's row");
      return app;
    };
    const merges = async (): Promise<void> => {
      w.set("merged-1001", w.tip);
      await pressRefresh(app!);
    };
    return { program, hold, held, start, merges, told: { title: `Release 0.8.0 of ${basename(w.repo)}`, body: "The settle waits for you" } };
  };
  /** What the window raised since its start. */
  const raised = (of: BuiltApp) => of.evaluate(`window.__notifications.map(({ title, body }) => ({ title, body }))`);
  /** The row of the release in the dialog "Open a release", which is empty while the dialog never opened. */
  const row = `document.querySelector("#release-releases li > span.sentence")?.textContent ?? ""`;

  it("is told by the window once, and the click opens the dialog of the release's repository, whose row says what stopped it (S15, S17)", async () => {
    const w = await world();
    const window = await w.start();
    expect(await raised(window)).toEqual([]);
    await w.merges();
    await window.until(`window.__notifications.length > 0`, "the notification of the release");
    await window.evaluate(`window.__notifications[0].onclick()`);
    await window.until(`document.getElementById("release-dialog").open && (${row}).includes("not older than the release's number")`, "the release's row in the dialog, which says what stopped the settle");
    expect(await raised(window)).toEqual([w.told]);
    expect(w.program.runs()).toEqual([]);
  }, 180_000);

  it("is told by the daemon once while the app is quit, and by no window that comes back to it (S16)", async () => {
    const w = await world();
    const first = await w.start();
    const daemon = first.daemonPid();
    writeFileSync(w.hold, "");
    await w.merges();
    await until(() => (existsSync(w.held) ? true : undefined), "the read of the close, which the stand-in for gh holds");
    await first.evaluateMain("(setTimeout(() => electron.app.quit(), 200), true)");
    first.leaveMain();
    expect(await untilGone([first.pid], APP_END_MS)).toEqual([]);
    rmSync(w.hold);
    await until(() => (w.program.runs().length > 0 ? true : undefined), "the program's run");
    expect(w.program.said()).toEqual([[w.told]]);

    const back = await w.start();
    expect(back.daemonPid()).toBe(daemon);
    // The dialog draws the lists of the window's `ready`, by which the window has compared them.
    await back.click(`#repositories section[data-repository="1"] .repository-menu`);
    await back.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await back.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
    await back.until(`(${row}).includes("not older than the release's number")`, "the release's row");
    expect([await raised(back), w.program.runs().length]).toEqual([[], 1]);
  }, 180_000);
});
