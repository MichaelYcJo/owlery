// layer: logic
// What a click on a notification the daemon had shown opens
// (`src/main/notice-click.ts`, #1266), from what Electron hands the app to the
// view the window's lists give. `notice-process-app.test.ts` holds the way
// from there to the page of the built app.
import { describe, expect, it } from "vitest";
import { noticeId } from "../src/daemon/notifier";
import { clickOpens, noticeClicks } from "../src/main/notice-click";
import { noticeOpens } from "../src/renderer/view/notice-opens";
import { LOGIN, SEARCH, session } from "./view-fixtures";

const RUN = "/data/run";
const pane = session(3, { workItemId: LOGIN.id });
const target = `work-item/${String(LOGIN.id)}/pane/3`;

describe("clickOpens", () => {
  it.each([target, `work-item/${String(LOGIN.id)}`, "request/4", "release/3", "window"])("reads %s from the identifier the daemon gave", (opens) => {
    expect(clickOpens(noticeId(RUN, opens), RUN)).toBe(opens);
  });

  it.each([
    ["names another run folder", noticeId("/other/run", target)],
    ["names no target it knows", noticeId(RUN, "file:///etc/passwd")],
    ["names a target and more", noticeId(RUN, `${target} ; open /Applications`)],
    ["is cut", noticeId(RUN, target).split(":").slice(0, 2).join(":")],
    ["is no identifier of the daemon's", "5A1C-0D"],
    ["is empty", ""],
  ])("opens the window alone where the identifier %s (C4)", (_why, identifier) => {
    expect(clickOpens(identifier, RUN)).toBe("window");
  });
});

/** The app's clicks over notifications that stand, and what they had the app do. */
function app(ids: string[] = [], { background = false } = {}) {
  const calls: string[] = [];
  const listeners = new Map<string, () => void>();
  const clicks = noticeClicks({
    runDir: RUN,
    standing: background ? null : async () => (calls.push("ask"), ids.map((id) => ({ id, on: (_event: "click", heard: () => void) => listeners.set(id, heard) }))),
    tell: () => void calls.push("tell"),
  });
  return { calls, clicks, listeners };
}

describe("noticeClicks", () => {
  it("holds the click that opened the app, tells no window of it before the app has made one, and gives it to the page once (C1)", () => {
    const { calls, clicks } = app();
    clicks.launched({ identifier: noticeId(RUN, target), actionIdentifier: "com.apple.UNNotificationDefaultActionIdentifier", date: 1, userInfo: {} });
    clicks.windowStands();
    expect(calls).toEqual([]);
    const opens = clicks.take()!;
    expect(noticeOpens(opens, { workItems: [SEARCH, LOGIN], sessions: [pane], releases: [], repositories: [] })).toEqual({ workItemId: LOGIN.id, pane: 3 });
    // The pane was closed since, and then the work item went (C3).
    expect(noticeOpens(opens, { workItems: [SEARCH, LOGIN], sessions: [], releases: [], repositories: [] })).toEqual({ workItemId: LOGIN.id, pane: null });
    expect(noticeOpens(opens, { workItems: [SEARCH], sessions: [pane], releases: [], repositories: [] })).toBeNull();
    expect(clicks.take()).toBeNull();
  });

  it("holds nothing of a start that no notification made", () => {
    const { clicks } = app();
    for (const info of [undefined, null, {}, { identifier: 7 }]) clicks.launched(info);
    expect(clicks.take()).toBeNull();
  });

  it("tells the running app's window of a click on a notification that stood before, whose last one the page takes, and leaves the window's own notifications alone (C2, C5)", async () => {
    const [first, second] = [noticeId(RUN, "request/4"), noticeId(RUN, target)];
    const { calls, clicks, listeners } = app([first, "the-pages-own", second]);
    clicks.windowStands();
    await clicks.hear();
    expect([...listeners.keys()]).toEqual([first, second]);
    listeners.get(first)!();
    listeners.get(second)!();
    expect(calls).toEqual(["ask", "tell", "tell"]);
    expect(clicks.take()).toBe(target);
  });

  it("asks macOS nothing in a start that may not (P5, P6), and goes on where macOS gives none", async () => {
    const { calls, clicks } = app([], { background: true });
    await clicks.hear();
    expect(calls).toEqual([]);
    await noticeClicks({ runDir: RUN, standing: () => Promise.reject(new Error("no")), tell: () => undefined }).hear();
  });
});
