// The chain command's end at a signal a process can catch: an interrupt,
// `SIGTERM` or `SIGHUP`. While a run of `gate` stands, from the making of its
// folder until what it left is recorded or refused
// (`chain-command-stages.ts#gate`), such a signal ends what the run holds,
// the command's process group as a stop ends it, then the processes the run
// left and then the run's folder (`chain-command-run-end.ts#paneRunEnd`),
// and then ends the chain command by the same signal. While no run stands,
// the command sets no handler, so a signal ends it by the system's
// default action. The entry (`chain-main.ts`) sets the handlers on the
// process, and `gate` holds what a signal ends through the command's context
// (`chain-command-here.ts#CommandContext.signals`), so a case drives a
// signal with no real one
// (docs/architecture.md, "Code runs the order, the orchestrator judges").

/** The signals the chain command catches while a run holds what one ends. */
export const END_SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const;

/** One of `END_SIGNALS`. */
export type EndSignal = (typeof END_SIGNALS)[number];

/** Where the signals come from and how the command ends by one: the process, in the entry. */
export interface SignalTarget {
  on(signal: EndSignal, listener: () => void): void;
  off(signal: EndSignal, listener: () => void): void;
  /** Ends the command by the signal, as the system's default action does, once every handler is off. */
  raise(signal: EndSignal): void;
}

/** What a run holds until it releases it. */
export interface SignalHold {
  /** The signal that ended what the run holds, or null while none came. */
  signal(): EndSignal | null;
  /** Ends the hold. The last hold released takes the handlers off, where no signal came. */
  release(): void;
}

/** What a signal ends while a run holds it. */
export interface SignalEnds {
  /** Holds `end` until the hold is released: a signal that comes meanwhile runs it, and ends the command by that signal once every held `end` has settled. */
  hold(end: () => Promise<void>): SignalHold;
}

/** The line the chain command says at once where a signal comes while a run holds what it ends: what the command does first, which can take some seconds where a process the run left goes on at `SIGTERM`, and that an interrupt or `SIGTERM` that follows cuts it. */
export function signalEndSays(signal: EndSignal): string {
  return `The chain command got ${signal}: it ends the check's command where that still runs, ends the processes the run left and removes the run's folder, and then ends by ${signal}. An interrupt or SIGTERM from now on ends it at once and leaves what still stands.`;
}

/**
 * The signal ends of the chain command over `target`. The handlers stand
 * from the first hold to the release of the last one. At the first signal
 * those of an interrupt and `SIGTERM` come off, so either of them while the
 * first one's ends run ends the command at once by the system's default
 * action. The folder that leaves goes at a later removal
 * (`gate-folders-left.ts#removeLeftFolders`), and a later run meets the
 * processes it leaves. A `SIGHUP` that follows, whichever signal came first,
 * cuts nothing, since no person chose it to stop the wait: a terminal that
 * closes can send its hang-up twice, by its shell and by the system, and a
 * person can close it over an interrupt they typed. So the handler of
 * `SIGHUP` stands until every end has settled. The first
 * signal marks each hold with it, says `signalEndSays` through `say`, runs
 * every held end, and once they have settled raises the signal.
 */
export function signalEnds(target: SignalTarget, say: (line: string) => void): SignalEnds {
  const holds = new Set<{ end: () => Promise<void>; signal: EndSignal | null }>();
  const listeners = new Map<EndSignal, () => void>();
  let caught: EndSignal | null = null;
  const off = (signals: readonly EndSignal[] = END_SIGNALS): void => {
    for (const signal of signals) {
      const listener = listeners.get(signal);
      if (listener !== undefined) target.off(signal, listener);
      listeners.delete(signal);
    }
  };
  const ending = (signal: EndSignal): void => {
    if (caught !== null) return;
    caught = signal;
    off(["SIGINT", "SIGTERM"]);
    const held = [...holds];
    for (const hold of held) hold.signal = signal;
    say(signalEndSays(signal));
    void Promise.allSettled(held.map((hold) => hold.end())).then(() => {
      off();
      target.raise(signal);
    });
  };
  return {
    hold(end) {
      const hold = { end, signal: null as EndSignal | null };
      holds.add(hold);
      if (caught === null && listeners.size === 0) {
        for (const signal of END_SIGNALS) {
          const listener = (): void => ending(signal);
          listeners.set(signal, listener);
          target.on(signal, listener);
        }
      }
      return {
        signal: () => hold.signal,
        release: () => {
          holds.delete(hold);
          if (holds.size === 0 && caught === null) off();
        },
      };
    },
  };
}
