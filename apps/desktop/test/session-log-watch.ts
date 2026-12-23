// What a case waits on of the daemon's watch of a session log
// (`src/daemon/session-log.ts`): that the watch is armed, and that it has
// read the log to its end. The watch tells nobody of either. An append made
// before it is armed is reported to nobody, so a case that writes too early
// waits for an entry that never comes.
import { statSync } from "node:fs";
import type { SessionLogWatch } from "../src/daemon/session-log";
import { until } from "./waits";

/** Waits until a watch begun before the call reports an append: the system watches the file from the event loop's next poll on, and one turn can end before that poll (`frame/grounding.md` of issue #1479). */
export async function watchArmed(): Promise<void> {
  for (let turn = 0; turn < 2; turn++) await new Promise<void>((resolve) => setImmediate(resolve));
}

/** Waits until the watch `reading` gives has read as many bytes as `log` holds, and ends at once where there is no watch or it is no longer open. `reading` is asked at each read, since the daemon lets a pane's watch go. */
export async function logRead(log: string, reading: () => SessionLogWatch | undefined): Promise<void> {
  const readTo = () => {
    const watch = reading();
    return watch?.open === true ? watch["offset"] : undefined;
  };
  await until(
    () => {
      const at = readTo();
      return at === undefined || at >= statSync(log).size ? true : undefined;
    },
    `the watch of ${log} to read it to its end`,
    { read: () => ({ readTo: readTo(), holds: statSync(log).size }) },
  );
}
