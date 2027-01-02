// What a run of the launcher (`test-in-electron.mjs`) tells the gate it runs
// in: how long it waited for its slots, so the gate's time limit leaves that
// time out (`src/daemon/gate-limit.ts`, issue #2224). Owlery gives a gate's
// command the path of a file in the variable `GATE_WAITS`
// (`src/daemon/gate-folder.ts#GATE_WAITS_VARIABLE`). A run that waits adds a
// line `<from> <to>` to it every `EVERY_MS` and once as its wait ends: two
// times in milliseconds since 1970-01-01 UTC, each line from where the one
// before ended. Outside a gate no variable names a file, and it writes none.
// The cases stand in `test/suite-gate-wait.test.ts`, and the one that starts
// the launcher in `test/suite-turn.test.ts`.
import { appendFileSync } from "node:fs";

/** The variable that names the file to a gate's command. */
export const GATE_WAITS = "OWLERY_GATE_WAITS";

/** How often a run that waits adds its line. The gate asks for one every 10 s at least, and counts what no line tells of yet as work, so a shorter time leaves less of it. */
export const EVERY_MS = 2_000;

/** Takes the variable out of `env`, so no program this process starts is handed it and adds lines of its own, and gives the file it named, or null outside a gate. */
export function takeGateWaits(/** @type {NodeJS.ProcessEnv} */ env) {
  const file = env[GATE_WAITS];
  delete env[GATE_WAITS];
  return file ? file : null;
}

/**
 * Gives what `wait` gives, and adds a line to `file`, where one is named, for
 * the time `wait` takes. A line that cannot be written is left out, and the
 * run goes on and says nothing.
 *
 * @template T
 * @param {string | null} file
 * @param {() => Promise<T>} wait
 * @returns {Promise<T>}
 */
export async function tellsGate(file, wait) {
  if (file === null) return wait();
  let from = Date.now();
  const tell = () => {
    const to = Date.now();
    try {
      appendFileSync(file, `${from} ${to}\n`);
    } catch {
      // The run's folder may be gone, and the run goes on as it does outside a gate.
    }
    from = to;
  };
  const timer = setInterval(tell, EVERY_MS);
  // The wait keeps this process at work, and the lines do not.
  timer.unref();
  try {
    return await wait();
  } finally {
    clearInterval(timer);
    tell();
  }
}
