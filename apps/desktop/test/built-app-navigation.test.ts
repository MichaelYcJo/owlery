// layer: app
// What the harness of the built app does where the window's page navigates: a reload the case asks for returns once the new page has loaded, even where the page is slow, a navigation the case did not ask for fails the call that meets it and names that call, and a failed wait says whether the page loaded anew (issue #636), and how the new page came (issue #1315), and the harness's read of whether the page loaded anew, which a failed Korean line's message takes (issue #1517), says what the failed wait says.
import { afterEach, describe, expect, it } from "vitest";
import { runRate } from "./slowed-page";
import { app, SCREEN_IN_FRONT, startApp } from "./terminal-pane";
import { PAGE_POLL_MS, STATE_MS, until } from "./waits";

const SHOWN = `${SCREEN_IN_FRONT} !== undefined`;
const SHOWN_WHAT = "the page loaded again, with a screen in front";
/** How much slower than the Mac's own the page's main thread runs where a case slows it, as the hosted runner's page runs under its load. A reload sent as `location.reload()` in an evaluate and polled at once failed 14 times in 40 at this rate (issue #636). */
const THROTTLE = 20;
/** The reloads the case of the slow page makes. The old sequence, `location.reload()` in an evaluate and a poll at once, failed at 6, 8 and 8 of 30 reloads on this page throttled 20, 50 and 100 times, and passed all 10 reloads of an earlier version of this case in 5 of 8 runs. With 60 reloads it failed this case in 10 of 10 runs, and the case passed in 5 of 5 runs against `reload` (2026-12-02, issue #636). */
const RELOADS = 60;
/** How long the case of the slow page goes on reloading, in milliseconds: it starts no reload past this. Its 60 reloads took 23 to 26 s outside the hosted runner, and 47 to 108 s in six hosted `app` jobs of 2026-12-02 that passed, and in a seventh they ran past the 120 s the case then took (issue #671). A reload waits `STATE_MS`, 30 s, at most, so the case takes about 90 s at most, within its limit of 120 s; alone and slowed it took 34 s and 50 s in two runs of 2026-12-07 (issue #977). */
const RELOADING_MS = 60_000;

describe("the built app's harness where the window's page navigates", () => {
  // The app the cases of the terminal files start, with a pane open: a page as heavy as theirs is the one the slow reload failed on.
  startApp();

  /** Whether the slow page's case has run, so the hook after it sets the page's rate back. */
  let slowed = false;
  // Vitest goes on to the hooks and the cases after a case that runs out of time, and the case's body runs on: the slow page's reload and its throttle met the hook of `startApp` that puts the window back after a failed case, and the cases after it (issue #671). The body of a case Vitest has ended sends nothing more to the window, since each call of `BuiltApp` it makes then fails at once (issue #698), so its own setting back of the throttle fails too, and this hook, which no case's mark holds, sets the run's own rate back after the slow case. After a slow case that failed, the page may still be loading the reload the ended body had asked for, so the hook loads it again under the run's own rate and waits for it, and the cases after it read a page no call of the ended body reaches. Vitest runs the hooks after a case in the reverse order of their registration, so this runs before that hook of `startApp`.
  afterEach(async ({ task }) => {
    if (!slowed) return;
    slowed = false;
    // The run's own rate, which a slowed run sets above 1 (`slowed-page.ts`).
    await app.cdp("Emulation.setCPUThrottlingRate", { rate: runRate() });
    if (task.result?.state === "fail") await app.reload(SHOWN, SHOWN_WHAT);
  }, STATE_MS + 10_000);

  /** Waits until the page holds a document that carries none of the harness's marks, which a reload the harness did not make leaves. The calls it makes in between are the port's own, answered or refused as the page's navigation leaves them. */
  async function untilLoadedElsewhere(): Promise<void> {
    await until(
      async () => {
        try {
          const answer = await app.cdp<{ result: { value: boolean } }>("Runtime.evaluate", { expression: `window.__builtAppDocument === undefined && document.readyState === "complete"`, returnByValue: true });
          return answer.result.value ? true : undefined;
        } catch {
          // The page is navigating.
          return undefined;
        }
      },
      "the page loaded again",
      { poll: PAGE_POLL_MS, fails: () => "the page never loaded again" },
    );
  }

  // The first case, so it reads the page the start left, before any case reloads it.
  it("starts in the window's own page, loaded and marked, so a failed call after the start says nothing of a new page", async () => {
    expect(await app.evaluate<string>("location.protocol")).toBe("file:");
    expect(await app.evaluate<string>("document.readyState")).toBe("complete");
    expect(await app.evaluate<string>("typeof window.__builtAppDocument")).toBe("string");
    await expect(app.evaluate("null.nothing")).rejects.toThrow(/^(?![\s\S]*loaded anew)/);
  });

  // The page is throttled `THROTTLE` times and reloaded `RELOADS` times or for `RELOADING_MS`, whichever ends first; the hook above sets the rate back.
  it("reloads a page that is slow, again and again, and no call fails because of the reload it asked for", { timeout: 120_000 }, async () => {
    const deadline = Date.now() + RELOADING_MS;
    slowed = true;
    await app.cdp("Emulation.setCPUThrottlingRate", { rate: THROTTLE });
    for (let reload = 1; reload <= RELOADS && Date.now() < deadline; reload += 1) {
      await app.evaluate(`window.__beforeThisReload = ${reload}`);
      await app.reload(SHOWN, SHOWN_WHAT);
      // Each reload ends on a document the old page's marks are not in, which shows a screen.
      expect(await app.evaluate<string>(`typeof window.__beforeThisReload`), `after reload ${reload}`).toBe("undefined");
      expect(await app.evaluate<boolean>(SHOWN), `after reload ${reload}`).toBe(true);
    }
  });

  it("fails the call that meets a navigation no case asked for, and names the call", async () => {
    // The page reloads itself under an evaluate that awaits, which the port answers with its error.
    const expression = `new Promise((resolve) => { setTimeout(() => location.reload(), 200); setTimeout(resolve, 5000); })`;
    const failure = await app.evaluate(expression).then(
      () => undefined,
      (error: Error) => error,
    );
    expect(failure?.message).toContain("Runtime.evaluate of");
    expect(failure?.message).toContain("new Promise((resolve) => { setTimeout(() => location.reload(), 200);");
    expect(failure?.message).toContain("Inspected target navigated or closed");
    // A navigation the case did not ask for is a document the case did not wait on, so the next case waits for it.
    await untilLoadedElsewhere();
  });

  it("says in a failed wait and in a failed evaluate that the page loaded anew, where it did, and that a reload the page asked for brought it, and the harness's read `loadedAnew` says it loaded anew", async () => {
    await app.evaluate("void location.reload()");
    await untilLoadedElsewhere();
    // The read a failed Korean line's message takes (`korean-pane.ts#Typing.conditions`) says what the clause says: the page loaded anew.
    expect(await app.loadedAnew()).toBe(true);
    await expect(app.until("false", "nothing", 300)).rejects.toThrow(/the window never showed nothing; the page loaded anew under the case, .*, by a reload the page asked for$/);
    await expect(app.evaluate("null.nothing")).rejects.toThrow(/; the page loaded anew under the case, .*, by a reload the page asked for$/);
  });

  it("says in a failed evaluate that the case asked for the reload that brought the page through the debugging port, where it sent `Page.reload`", async () => {
    // The case before this one left a page with no mark, so the harness's reload marks one first, and the wait below then reads the page `Page.reload` brought.
    await app.reload(SHOWN, SHOWN_WHAT);
    await app.cdp("Page.reload");
    await untilLoadedElsewhere();
    await expect(app.evaluate("null.nothing")).rejects.toThrow(/; the page loaded anew under the case, .*, by a reload the case asked for through the debugging port's `Page\.reload`$/);
  });

  it("says nothing of a new page in a failed wait or a failed evaluate where the page did not load anew, and where the case reloaded it through `reload`, and the harness's read `loadedAnew` says it did not", async () => {
    await app.reload(SHOWN, SHOWN_WHAT);
    expect(await app.loadedAnew()).toBe(false);
    await expect(app.until("false", "nothing", 300)).rejects.toThrow(/^the window never showed nothing$/);
    await expect(app.evaluate("null.nothing")).rejects.toThrow(/^(?![\s\S]*loaded anew)/);
  });
});
