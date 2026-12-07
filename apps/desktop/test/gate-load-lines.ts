// What a case that runs the broad gate (`scripts/gate.mjs`) gives it for the
// machine's load, and what it leaves out of the gate's output. The gate says
// the load before and after its whole run and each slowed run
// (`scripts/gate-load.mjs`), and a real load changes from run to run, so a case
// that does not pin those lines gives the gate a calm machine of its own and
// reads the output without them. A case that pins them reads the output whole.

/** A calm machine: a load of 0.5 on 4 cores, read by `scripts/gate-load.mjs`. */
export const CALM = { OWLERY_GATE_LOAD: "0.50", OWLERY_GATE_CORES: "4" };

/** The lines the gate says about the load, which `scripts/gate-load.mjs` writes. */
const LOAD_LINE = /^(The 1-minute load (is|was) .*|The machine's load was not read, so .*)\n/gmu;

/** `output` without the gate's lines on the load. */
export const withoutLoad = (output: string): string => output.replace(LOAD_LINE, "");
