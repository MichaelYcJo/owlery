// The broad gate's reading of the machine's load: the 1-minute load average
// and the count of cores. `scripts/gate-record.mjs` reads it when a run of
// the gate starts and when it ends, for the line it writes of the run. The
// reading admits nothing and holds no run back: what a run of the suite takes
// of the machine is the launcher's to count, and the load in the line says
// where work outside that count ran beside the run.
//
// The reading takes two variables of the environment, which no person and no
// other program sets; they give a case of the gate's
// (`apps/desktop/test/gate-load-lines.ts`) a load of its own.
// `OWLERY_GATE_LOAD` is a list of loads separated by commas, which successive
// readings take in turn, the last one for each reading after it, or `none`
// for no load. `OWLERY_GATE_CORES` is the count of cores, or `none`.
import { availableParallelism, loadavg } from "node:os";

/** The index of the next reading of `OWLERY_GATE_LOAD`. */
let taken = 0;

/**
 * The 1-minute load and the count of cores, each null where it is not read.
 * @returns {{ load: number | null, cores: number | null }}
 */
export function reading() {
  const listed = process.env.OWLERY_GATE_LOAD;
  /** @type {number | null} */
  let current;
  if (listed === undefined) current = loadavg()[0] ?? null;
  else if (listed === "none") current = null;
  else {
    const loads = listed.split(",").map(Number);
    current = loads[Math.min(taken, loads.length - 1)] ?? null;
    taken += 1;
  }
  const named = process.env.OWLERY_GATE_CORES;
  const cores = named === undefined ? availableParallelism() : named === "none" ? null : Number(named);
  return { load: current !== null && Number.isFinite(current) ? current : null, cores: cores !== null && Number.isInteger(cores) && cores > 0 ? cores : null };
}
