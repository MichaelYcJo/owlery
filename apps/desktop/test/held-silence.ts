// The time after which a pane that sent no event is called waiting, let pass
// by the case and not by a clock. The daemon starts that time with the pane
// (`src/daemon/daemon-panes.ts`), so a case that says that an event, an exit
// or a close called it off would have to be ahead of it, which a loaded
// machine does not grant.
import { onTestFinished, vi } from "vitest";

/** The time as the daemon is given it, `silentStartMs`, by which its timer is told from every other one of the process. */
const SILENT_START = 2_061_000_000;

/**
 * Holds, from this call until the case has ended, the timer a daemon started
 * with `options` sets for each pane that reports a state. `passes` lets the
 * time pass: it calls each such timer that was not called off, once, and
 * throws where no pane set one. Vitest gives the timers back, also where a
 * clean-up of the case throws and leaves the rest undone.
 */
export function heldSilence(): { options: { silentStartMs: number }; passes: () => void } {
  const [set, clear] = [globalThis.setTimeout, globalThis.clearTimeout];
  const held = new Map<unknown, () => void>();
  let timers = 0;
  const setting = vi.spyOn(globalThis, "setTimeout").mockImplementation(((call: (...args: unknown[]) => void, ms?: number, ...args: unknown[]) => {
    const timer = set(call, ms, ...args);
    if (ms !== SILENT_START) return timer;
    timers++;
    held.set(timer, call);
    return timer.unref();
  }) as typeof setTimeout);
  const clearing = vi.spyOn(globalThis, "clearTimeout").mockImplementation((timer) => {
    held.delete(timer);
    clear(timer);
  });
  onTestFinished(() => void (setting.mockRestore(), clearing.mockRestore()));
  return {
    options: { silentStartMs: SILENT_START },
    passes: () => {
      if (timers === 0) throw new Error("no pane waited for its first event");
      for (const [timer, call] of [...held]) {
        held.delete(timer);
        clear(timer as NodeJS.Timeout);
        call();
      }
    },
  };
}
