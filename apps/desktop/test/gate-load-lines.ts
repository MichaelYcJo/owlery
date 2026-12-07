// What a case that runs the broad gate (`scripts/gate.mjs`) gives it for the
// machine's load. The gate writes the load when a run starts and when it ends
// into the line of that run (`scripts/gate-record.mjs`), read as
// `scripts/gate-load.mjs` reads it, and a real load changes from run to run,
// so a case gives the gate a machine of its own and reads each line whole.

/** A calm machine: a load of 0.5 on 4 cores, read by `scripts/gate-load.mjs`. */
export const CALM = { OWLERY_GATE_LOAD: "0.50", OWLERY_GATE_CORES: "4" };

/** The end of the line of a run on the machine `CALM` gives. */
export const CALM_LOAD = " The 1-minute load was 0.50 when the run started and 0.50 when it ended, on 4 cores.";
