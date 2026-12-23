// The end of one run of a check in a pane: what the run left is read, and
// ended where it may be, once, whether the run's own end
// (`chain-command-stages.ts#gate`) or a signal that ends the chain command
// (`chain-command-signals.ts#signalEnds`) asks for it first, and at a signal
// the pane is told what became of each process before the command ends. The
// reading and the ending are `leftover-ends.ts`'s, and the words
// `gate-leftovers.ts`'s (docs/architecture.md, "Code runs the order, the
// orchestrator judges").
import type { GateProcess } from "./gate";
import type { GateFolder } from "./gate-folder";
import { type EarlierLeftovers, type Leftovers, earlierLeftWords, leftParagraph, sendingSays } from "./gate-leftovers";
import { type EndedReading, type Ending, endRunLeftovers } from "./leftover-ends";

/** The end of one run of a check in a pane. */
export interface PaneRunEnd {
  /** Waits for the run's command to end, and gives what the run left, with what became of each process. The first call begins the ending, and every call gives that one. */
  own(): Promise<Leftovers>;
  /** Ends what earlier runs left, after what this run left, and gives it with what became of each, as `own` does once. */
  earlier(): Promise<EarlierLeftovers>;
  /** What a signal that ends the chain command runs: it ends the command, as a stop does, ends what the run left, says it, and removes the run's folder. */
  atSignal(): Promise<void>;
}

/**
 * The end of the run `started` in `folder`, which says its lines through
 * `say` and reads and signals with `ending`, the machine's own where a value
 * is absent.
 *
 * Nothing is said while no signal came, since the run's record or its
 * refusal names what it left then. At a signal, an ending that has begun
 * goes on to its end, and none begins twice. The processes that got a
 * `SIGTERM` in it by then are said at once
 * (`gate-leftovers.ts#sendingSays`), and those that get one after are said
 * directly before it goes out, so a later interrupt or `SIGTERM`, which ends
 * the chain command at once, leaves none that Owlery ended unsaid. Once the ending is
 * over, the paragraph of what the run left is said
 * (`gate-leftovers.ts#leftParagraph`), nothing where it left nothing, and
 * then the words of what earlier runs left
 * (`gate-leftovers.ts#earlierLeftWords`) where that ending had begun and one
 * of them got a signal or the system refused one.
 */
export function paneRunEnd(started: Pick<GateProcess, "pid" | "ended" | "stop">, folder: Pick<GateFolder, "folder" | "remove">, say: (line: string) => void, ending: Ending = {}): PaneRunEnd {
  let signalled = false;
  let reading: Promise<EndedReading> | null = null;
  let earlierEnding: Promise<EarlierLeftovers> | null = null;
  // The line of the processes an ending under way has signalled while no signal has ended the command.
  let unsaid: string | null = null;
  const read = (): Promise<EndedReading> =>
    (reading ??= (async () => {
      const end = await started.ended;
      // A command that did not start left nothing.
      const got = await endRunLeftovers(
        { group: end.error === null ? started.pid : undefined, folder: folder.folder },
        {
          ...ending,
          sending: (processes) => {
            const line = sendingSays(processes, earlierEnding === null ? "the run" : "earlier runs");
            if (signalled) say(line);
            else unsaid = line;
          },
        },
      );
      unsaid = null;
      return got;
    })());
  return {
    own: async () => (await read()).left,
    earlier: () =>
      (earlierEnding ??= (async () => {
        const got = await (await read()).endEarlier();
        unsaid = null;
        return got;
      })()),
    atSignal: async () => {
      signalled = true;
      if (unsaid !== null) say(unsaid);
      await started.stop();
      const said = leftParagraph((await read()).left, "ended");
      if (said !== null) say(said);
      const earlier = await earlierEnding;
      if (earlier !== null && "left" in earlier && earlier.left.some(({ became }) => became !== undefined)) say(`${earlierLeftWords(earlier)}.`);
      await folder.remove();
    },
  };
}
