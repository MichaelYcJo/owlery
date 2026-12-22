// layer: logic
// The chain command's end at an interrupt, `SIGTERM` or `SIGHUP`
// (`src/daemon/chain-command-signals.ts`): when it sets handlers, what a
// signal ends while a run holds it, what it says at once, and the signal it then ends by. The
// target stands in for the process, so no case sends a real signal; the run
// of `gate` that holds what a signal ends stands in
// `chain-command-gate-folders.test.ts`.
import { describe, expect, it } from "vitest";
import { END_SIGNALS, type EndSignal, type SignalTarget, signalEndSays, signalEnds } from "../src/daemon/chain-command-signals";

/** A process as the signal ends read it: the listeners set on each signal, and each signal raised, with the signals a listener stood on then. */
function target(): SignalTarget & { listening(): EndSignal[]; send(signal: EndSignal): void; raised: EndSignal[]; caughtAtRaise: EndSignal[] } {
  const listeners = new Map<EndSignal, Set<() => void>>();
  const raised: EndSignal[] = [];
  const caughtAtRaise: EndSignal[] = [];
  const listening = (): EndSignal[] => END_SIGNALS.filter((signal) => (listeners.get(signal)?.size ?? 0) > 0);
  return {
    on: (signal, listener) => void listeners.set(signal, (listeners.get(signal) ?? new Set()).add(listener)),
    off: (signal, listener) => void listeners.get(signal)?.delete(listener),
    raise: (signal) => {
      raised.push(signal);
      caughtAtRaise.push(...listening());
    },
    listening,
    send: (signal) => {
      for (const listener of [...(listeners.get(signal) ?? [])]) listener();
    },
    raised,
    caughtAtRaise,
  };
}

/** An end a case settles when it chooses, with whether it ran. */
function heldEnd(): { end: () => Promise<void>; ran: () => boolean; settle: () => void } {
  let ran = false;
  let settle: () => void = () => {};
  const settled = new Promise<void>((resolve) => {
    settle = resolve;
  });
  return {
    end: () => {
      ran = true;
      return settled;
    },
    ran: () => ran,
    settle: () => settle(),
  };
}

/** Waits until the promises already settled have run their callbacks. */
const drained = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

describe("the chain command's end at a signal", () => {
  it("sets a handler of each of an interrupt, `SIGTERM` and `SIGHUP` from the first hold to the release of the last, and none while no run holds what a signal ends, so a signal then ends the command by the system's default action (S9)", () => {
    const command = target();
    const said: string[] = [];
    const ends = signalEnds(command, (line) => said.push(line));
    expect(command.listening()).toEqual([]);
    const first = ends.hold(() => Promise.resolve());
    expect(command.listening()).toEqual(["SIGINT", "SIGTERM", "SIGHUP"]);
    const second = ends.hold(() => Promise.resolve());
    first.release();
    expect(command.listening()).toEqual(["SIGINT", "SIGTERM", "SIGHUP"]);
    second.release();
    expect(command.listening()).toEqual([]);
    expect([first.signal(), second.signal(), said, command.raised]).toEqual([null, null, [], []]);
  });

  it("at each signal while runs hold what it ends: takes the handlers of an interrupt and `SIGTERM` off at once, so either then ends it by the system's default action, keeps that of `SIGHUP` until every end has settled, whether or not the runs release their holds, so a hang-up that follows cuts nothing, marks each hold with the signal, says so, runs each held end, and ends the command by the same signal only once every end has settled (S8, S7c of #1773)", async () => {
    for (const signal of END_SIGNALS) {
      const command = target();
      const said: string[] = [];
      const ends = signalEnds(command, (line) => said.push(line));
      const [one, two] = [heldEnd(), heldEnd()];
      const holds = [ends.hold(one.end), ends.hold(two.end)];
      command.send(signal);
      expect(command.listening()).toEqual(["SIGHUP"]);
      command.send("SIGHUP");
      expect(holds.map((hold) => hold.signal())).toEqual([signal, signal]);
      expect(said).toEqual([signalEndSays(signal)]);
      expect([one.ran(), two.ran()]).toEqual([true, true]);
      for (const hold of holds) hold.release();
      one.settle();
      await drained();
      expect([command.listening(), command.raised]).toEqual([["SIGHUP"], []]);
      two.settle();
      await drained();
      expect([command.raised, command.caughtAtRaise, said]).toEqual([[signal], [], [signalEndSays(signal)]]);
    }
  });

  it("says at the first signal that it ends the processes the run left, and that an interrupt or `SIGTERM` that follows ends it at once (S10 of #1773)", () => {
    expect(signalEndSays("SIGTERM")).toBe("The chain command got SIGTERM: it ends the check's command where that still runs, ends the processes the run left and removes the run's folder, and then ends by SIGTERM. An interrupt or SIGTERM from now on ends it at once and leaves what still stands.");
  });

  it("sets no handler again for a hold that comes after a signal, and runs no end the signal did not find held", async () => {
    const command = target();
    const ends = signalEnds(command, () => undefined);
    const first = heldEnd();
    ends.hold(first.end);
    command.send("SIGHUP");
    const late = heldEnd();
    const hold = ends.hold(late.end);
    expect(command.listening()).toEqual(["SIGHUP"]);
    first.settle();
    await drained();
    expect([late.ran(), hold.signal(), command.raised]).toEqual([false, null, ["SIGHUP"]]);
  });
});
