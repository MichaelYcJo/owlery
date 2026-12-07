// The broad gate's reading of the machine's load, and its wait for a calm
// machine. `scripts/gate.mjs` runs the suite's whole run through `around`,
// and `scripts/gate-slowed.mjs` each of its slowed runs. Before a run,
// `around` reads the 1-minute load and the count of cores. Where the load is
// over the cores it says so and waits, reading again every 5 seconds, until
// the load is at or under the cores or 10 minutes have passed, whatever the
// load then. It says the load the run started at, and the load when the run
// ended, one line each. Where the load or the cores are not read, it says so,
// starts the run at once and says no line after it. These are the figures the
// daemon's keeper of turns holds a second run to
// (`apps/desktop/src/daemon/machine-turns.ts#untilCalm`), so a person meets
// one rule in a pane and outside one.
//
// `scripts/gate-reruns.mjs` reads the load for the note of a file that passed
// alone (`load`). A signal that ends the gate while it waits ends the wait,
// and no run starts (`scripts/gate-reruns.mjs#children`).
//
// The reading takes four variables of the environment, which no person and no
// other program sets; they give a case of `apps/desktop/test/repository-gate.test.ts`
// a load and a short wait. `OWLERY_GATE_LOAD` is a list of loads separated by
// commas, which successive readings take in turn, the last one for each
// reading after it, or `none` for no load. `OWLERY_GATE_CORES` is the count
// of cores, or `none`. `OWLERY_GATE_WAIT_MS` and `OWLERY_GATE_POLL_MS` give
// the wait and the interval in milliseconds.
import { availableParallelism, loadavg } from "node:os";

/** How long the gate waits for a calm machine, and how often it reads the load while it waits. */
const WAIT_MS = 10 * 60 * 1000;
const POLL_MS = 5000;

/** The sentence of the wait's limit, which the waiting line ends with. */
const WAIT_NAMED = "10 minutes";

/** The index of the next reading of `OWLERY_GATE_LOAD`. */
let taken = 0;

/** The number the variable `name` holds, null where it is `none`, and `otherwise` where it is not set. */
function given(/** @type {string} */ name, /** @type {number | null} */ otherwise) {
  const text = process.env[name];
  if (text === undefined) return otherwise;
  if (text === "none") return null;
  return Number(text);
}

/**
 * The 1-minute load and the count of cores, each null where it is not read.
 * @returns {{ load: number | null, cores: number | null }}
 */
function read() {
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
  const cores = given("OWLERY_GATE_CORES", availableParallelism());
  return { load: current !== null && Number.isFinite(current) ? current : null, cores: cores !== null && Number.isFinite(cores) && cores > 0 ? cores : null };
}

/** The machine's 1-minute load average, as a note writes it. */
export const load = () => (read().load ?? 0).toFixed(2);

/**
 * Settles with the last reading, `first` where nothing was read since, once the
 * load is at or under the cores, read every `poll` ms, at the latest `wait` ms after the call, and once `gone`
 * aborts.
 * @returns {Promise<{ load: number | null, cores: number | null }>}
 */
function untilCalm(/** @type {{ load: number | null, cores: number | null }} */ first, /** @type {number} */ wait, /** @type {number} */ poll, /** @type {AbortSignal | undefined} */ gone) {
  let last = first;
  const calm = () => {
    last = read();
    return last.load === null || last.cores === null || last.load <= last.cores;
  };
  return new Promise((resolve) => {
    const done = () => {
      clearInterval(timer);
      clearTimeout(limit);
      gone?.removeEventListener("abort", done);
      resolve(last);
    };
    const timer = setInterval(() => calm() && done(), poll);
    const limit = setTimeout(done, wait);
    gone?.addEventListener("abort", done, { once: true });
    if (gone?.aborted) done();
  });
}

/**
 * Waits for a calm machine, says the load before `start` runs and after it
 * ended, and gives what `start` gives. `name` is the run's name in the lines,
 * `the whole run` among them; `gone` aborts where a signal ended the gate, and no
 * line is said then, so `start` is called and throws as it throws after a
 * signal.
 * @template T
 * @param {{ name: string, say: (line: string) => void, gone?: AbortSignal, start: () => Promise<T> }} run
 * @returns {Promise<T>}
 */
export async function around(run) {
  const { name, say, gone, start } = run;
  const figures = (/** @type {number} */ n) => n.toFixed(2);
  let now = read();
  if (now.load === null || now.cores === null) {
    say(`The machine's load was not read, so ${name} starts at once.`);
    return start();
  }
  if (now.load > now.cores) {
    say(`The 1-minute load is ${figures(now.load)} on ${now.cores} cores, so ${name} waits until it is at or under ${now.cores}, for ${WAIT_NAMED} at most.`);
    now = await untilCalm(now, given("OWLERY_GATE_WAIT_MS", WAIT_MS) ?? WAIT_MS, given("OWLERY_GATE_POLL_MS", POLL_MS) ?? POLL_MS, gone);
  }
  if (gone?.aborted) return start();
  if (now.load === null || now.cores === null) say(`The machine's load was not read, so ${name} starts at once.`);
  else say(`The 1-minute load was ${figures(now.load)} on ${now.cores} cores when ${name} started.`);
  const result = await start();
  const after = read();
  if (now.load !== null && after.load !== null && after.cores !== null) say(`The 1-minute load was ${figures(after.load)} on ${after.cores} cores when ${name} ended.`);
  return result;
}
