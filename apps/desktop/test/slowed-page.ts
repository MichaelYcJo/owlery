// The built app's page slowed for a run. Where `OWLERY_TEST_SLOW` holds `1`
// in the environment of the suite's run, each start of the app,
// `apps/desktop/test/built-app.ts#BuiltApp.start`, slows its window's page
// before it returns: its main thread runs `SLOWED.rate` times slower, through
// the debugging port's `Emulation.setCPUThrottlingRate`, and each
// `requestAnimationFrame` callback runs `SLOWED.lateFramesMs` after the page
// asked for it, with `cancelAnimationFrame` still cancelling it, on the
// document that stands at the start and on every document the page loads
// after it. Where the variable is absent or holds anything else, nothing is
// slowed. A phase that adds or changes a built-app case runs its file slowed
// with it once, by hand, and the broad gate sets it for no run. A case that sets the
// page's throttle itself puts back `runRate()` at its end, so the rest of a
// slowed run stays slowed. The cases stand in
// `apps/desktop/test/slowed-page.test.ts`, and those of the slowing a run's
// environment asks for in `apps/desktop/test/slowed-page-setting.test.ts`
// (issue #970).

/** The variable that asks for the slowing. */
export const SLOW_VARIABLE = "OWLERY_TEST_SLOW";

/**
 * The slowing a run asks for. On the owner's Mac in 2026-12, a sixfold
 * throttle brought back the first hosted failures of #65's
 * `hand-git-view.test.ts`, and frames 150 ms late failed the
 * `line-comments-view.test.ts` that stood before #964's fix where a fifteenfold
 * throttle alone did not. Together they ran that file 2.29 times as long, and
 * the hosted runner took a file about 1.9 times as long as the Mac.
 */
export const SLOWED = { rate: 6, lateFramesMs: 150 } as const;

/** The slowing `env` asks for: `SLOWED` where `SLOW_VARIABLE` holds `1`, and null otherwise. */
export function slowingOf(env: NodeJS.ProcessEnv = process.env): typeof SLOWED | null {
  return env[SLOW_VARIABLE] === "1" ? SLOWED : null;
}

/** The throttle of the run's page, which a case that sets its own puts back: `SLOWED.rate` where `env` asks for the slowing, and 1 otherwise. */
export function runRate(env: NodeJS.ProcessEnv = process.env): number {
  return slowingOf(env)?.rate ?? 1;
}

/**
 * The page's script that makes each `requestAnimationFrame` callback run `ms`
 * after the page asked for it, at the first frame after that time, and keeps
 * `cancelAnimationFrame` cancelling it before and after its frame was asked
 * of the page. It runs once in each document: `slowPage` evaluates it in the
 * one that stands and adds it to each new one.
 */
function lateFrames(ms: number): string {
  return `(() => {
    const request = window.requestAnimationFrame.bind(window);
    const cancel = window.cancelAnimationFrame.bind(window);
    const held = new Map();
    let next = 1;
    window.requestAnimationFrame = (callback) => {
      const id = next++;
      const entry = { frame: undefined };
      held.set(id, entry);
      entry.timer = setTimeout(() => {
        entry.frame = request((time) => {
          held.delete(id);
          callback(time);
        });
      }, ${ms});
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      const entry = held.get(id);
      if (entry === undefined) return;
      clearTimeout(entry.timer);
      if (entry.frame !== undefined) cancel(entry.frame);
      held.delete(id);
    };
  })()`;
}

/** Slows the page that `call` speaks to, a call of its debugging port, as `slowing` gives: the throttle, and the late frames on the document that stands and on each one the page loads after it. */
export async function slowPage(call: (method: string, params: Record<string, unknown>) => Promise<unknown>, slowing: typeof SLOWED): Promise<void> {
  await call("Emulation.setCPUThrottlingRate", { rate: slowing.rate });
  const script = lateFrames(slowing.lateFramesMs);
  // A script added for each new document runs in none until the session has enabled the page's domain.
  await call("Page.enable", {});
  await call("Page.addScriptToEvaluateOnNewDocument", { source: script });
  await call("Runtime.evaluate", { expression: script });
}
