// What the files of keeping the Mac awake through the daemon share: a holder
// that starts no process, and what a client was told of the choice and the
// hold. The cases stand in `daemon-machine-awake.test.ts`, and those of a
// pane's agent that works in `daemon-machine-awake-panes.test.ts`.
import type { HoldAwake } from "../src/daemon/keep-awake";
import type { ServerMessage } from "../src/shared/protocol";
import type { KeepAwake } from "../src/shared/protocol-machine";

/** Each choice and hold a client was told, in order. */
export const told = (c: { messages: ServerMessage[] }): KeepAwake[] => c.messages.flatMap((m) => (m.type === "keepAwake" ? [m.keepAwake] : []));

/** A holder that starts no process: it counts the holds asked of it and those released, keeps whether each held the display too, counts the wakes of the display, and `lose` ends the last hold as a child that ended by itself does. */
export function holder() {
  const seen = { held: 0, released: 0, displays: [] as boolean[], wakes: 0, lose: (): void => undefined };
  const holdAwake: HoldAwake = (lost, display) => {
    seen.held++;
    seen.displays.push(display);
    seen.lose = lost;
    return { release: () => void seen.released++ };
  };
  return { holdAwake, wakeDisplay: () => void seen.wakes++, seen };
}
