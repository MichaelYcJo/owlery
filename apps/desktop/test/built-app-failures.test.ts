// layer: app
// What the harness of the built app says where a call of a case fails for the
// call itself or for the daemon: a wait on a promise, which could never fail,
// fails at once (issue #2067), and a failure under which the app's daemon had
// ended says so, with how it ended (issue #305). How a failure says that the
// page loaded anew stands in `built-app-navigation.test.ts`, and the reads
// behind both clauses with stand-ins in `page-truth.test.ts` and
// `daemon-ends.test.ts`.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { atRestAfterFailure, BuiltApp, START_STOP_MS, STOP_MS, untilGone } from "./built-app";
import { KEYS } from "./built-app-presses";
import { readKeyboard } from "./keyboard-trail";
import { STATE_MS, until } from "./waits";

describe("a failed call of the built app's harness", () => {
  let app: BuiltApp;
  beforeAll(async () => {
    app = await BuiltApp.start({ SHELL: "/usr/bin/true" });
  }, START_STOP_MS);
  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  const RUNNING = `document.getElementById("status")?.textContent.startsWith("Daemon running")`;
  const failure = (call: Promise<unknown>): Promise<string> =>
    call.then(
      () => "no failure",
      (error: Error) => error.message,
    );

  it("fails a wait, a reload and a read of the keyboard whose expression is a promise, with what the case asked for and the expression", async () => {
    const said = (what: string, expression: string): string => `the page was never asked for ${what}: the expression given is a promise, which is always true: ${expression}`;
    expect(await failure(app.until("Promise.resolve(false)", "a state"))).toBe(said("a state", "Promise.resolve(false)"));
    expect(await failure(app.until(`document.readyState === "complete" && window.owlery.clipboardText()`, "a text"))).toBe(said("a text", `document.readyState === "complete" && window.owlery.clipboardText()`));
    expect(await failure(app.reload("Promise.resolve(false)", "the page again"))).toBe(said("the page again", "Promise.resolve(false)"));
    expect(await failure(readKeyboard(app, "Promise.resolve(false)", "in the pane"))).toBe(said("the keyboard in the pane", "Promise.resolve(false)"));
    // The reload that failed left a page with no mark of the harness.
    await app.reload(RUNNING, "the daemon's state in the page loaded again");
  });

  it("says nothing of the daemon while the daemon the app started runs, and then in a failed wait, before and after the next daemon stands, and in a failed evaluate, press and reload how it ended", async () => {
    await app.until(RUNNING, "the daemon's state");
    const missing = "#no-such-element";
    expect(await failure(app.until("false", "nothing", 300))).toBe("the window never showed nothing");
    const first = app.daemonPid() as number;
    process.kill(first, "SIGKILL");
    // The next daemon starts as the page loads anew, so a failure in between reads either form of the clause.
    const clause = new RegExp(`; a daemon of the app has ended since the app's start: (process ${String(first)}, which daemon\\.json still names, runs no more, and no line of the log says how it ended yet|owlery daemon \\d+ started at \\S+ after daemon ${String(first)} ended without stopping)$`, "u");
    expect(await untilGone([first], STATE_MS), "the killed daemon, still there").toEqual([]);
    expect(await failure(app.until("false", "nothing", 0))).toMatch(clause);
    const next = await until(() => (app.daemonPid() === first ? undefined : app.daemonPid()), "the daemon the page's next load started");
    await app.until(RUNNING, "the state of the next daemon");
    const line = `; a daemon of the app has ended since the app's start: owlery daemon ${String(next)} started at \\S+ after daemon ${String(first)} ended without stopping$`;
    expect(await failure(app.until("false", "nothing", 0))).toMatch(new RegExp(`^the window never showed nothing; the page loaded anew under the case, .*${line}`, "u"));
    expect(await failure(app.evaluate("null.nothing"))).toMatch(new RegExp(`the page loaded anew under the case, .*${line}`, "u"));
    expect(await failure(app.click(missing, {}, 0))).toMatch(new RegExp(`^the click of ${missing} was not sent in 0 s: .*${line}`, "u"));
    expect(await failure(app.press(missing, 0))).toMatch(new RegExp(`^the held press of ${missing} was not sent in 0 s: .*${line}`, "u"));
    expect(await failure(app.key(missing, KEYS.Escape, 0))).toMatch(new RegExp(`^the key Escape of ${missing} was not sent in 0 s: .*${line}`, "u"));
    expect(await failure(app.type(missing, "words", 0))).toMatch(new RegExp(`^the text "words" of ${missing} was not sent in 0 s: .*${line}`, "u"));
    // The last call, since it leaves a page the harness did not wait for.
    expect(await failure(app.reload("false", "a page that shows nothing", 0))).toMatch(new RegExp(`^the window never showed a page that shows nothing${line}`, "u"));
  });
});
