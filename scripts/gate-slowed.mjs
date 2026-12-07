// The broad gate's slowed runs of the files of the layers `process`, `pty`
// and `app` a change reaches. `scripts/gate.mjs` calls `slowed` once the
// suite has passed, at once or past its reruns (`scripts/gate-reruns.mjs`),
// with the change its decision to run the suite read: the base it read it
// from, or null where no base stood. A case that acts before the window, or
// before the daemon it started, reached the state it assumes passes on the
// owner's Mac and fails on the hosted runner, which runs a file about twice
// as long, and nothing before a pull request ran a file slower than the Mac
// (issues #970 and #977).
//
// It takes the paths of that change under `apps/desktop/test/` and lists the
// test files of the layers `process`, `pty` and `app`
// (`apps/desktop/scripts/layers.mjs#layerOf`) among those
// `apps/desktop/scripts/tests-reading.mjs` names for them, the listing
// `Tests reading paths` of `agentory/config.json` names. A change of the
// product's code alone lists none: the window's code reaches nearly every
// built-app file and the daemon's nearly every `pty` file, and the layers
// whole slowed cost about twice their own time at each gate. Where it lists
// none, it says so in one line and passes. Otherwise it says in one line
// which files each run takes and how, and runs each once, in the background
// (`OWLERY_BACKGROUND=1`), with `OWLERY_TEST_SLOW=1`: first the `process` and
// `pty` files in a launcher run of their own, the app's `test`,
// `node scripts/test-in-electron.mjs --all <files>` in `apps/desktop`, whose
// launcher runs the files it is given and whose processes
// `apps/desktop/test/slowed-process.ts` slows; then the built-app files
// through the app's `test:app`,
// `node scripts/test-in-electron.mjs --project app --all <files>`, whose app's
// page `apps/desktop/test/slowed-page.ts` slows at each start. Each launcher takes
// the machine's turn where its files hold a `pty` or a built-app file. The
// gate passes where each run passed, and otherwise fails with the code of
// the first run that failed, and no file of a run runs again alone, since a
// pass at full speed is what hid such a case. Its last line gives the seconds
// each run took, so one gate shows the slowed runs' time apart from the rest
// of its own. It fails with a line that says so where no base stood to read
// the change from and where the listing failed, and a run that could not
// start fails it with 1. Each run waits for a calm machine first
// (`scripts/gate-load.mjs`). A signal that ends the gate ends the run it waits on
// with it (`scripts/gate-reruns.mjs#children`), starts no later run, and the
// gate ends by that signal (apps/desktop/test/gate-slowed.test.ts).
import { readFileSync } from "node:fs";
import { layerOf } from "../apps/desktop/scripts/layers.mjs";
import { around } from "./gate-load.mjs";
import { reading } from "./gate-reruns.mjs";

/** The variable each slowed process and each start of the built app reads (`apps/desktop/test/slowed-process.ts`, `apps/desktop/test/slowed-page.ts`). */
const SLOW_VARIABLE = "OWLERY_TEST_SLOW";

/** The app whose files run slowed, by its folder from the repository's top and its package's name. */
const APP = "apps/desktop/";
const APP_PACKAGE = "@owlery/desktop";

/** The folder of the suite's test files and helpers, from the repository's top. */
const TESTS = "apps/desktop/test/";

/** The layers whose files run slowed, as the lines of the gate name them. */
const LAYERS_NAMED = "the layers process, pty and app";

/**
 * The slowed runs, in the order they run: the layers whose files each takes,
 * the app's script that runs them, how many of its files a line names, how it
 * slows them, and its name in the last line.
 */
const RUNS = [
  {
    layers: ["process", "pty"],
    script: "test",
    count: (/** @type {number} */ n) => (n === 1 ? "1 file of the layers process and pty" : `${n} files of the layers process and pty`),
    how: `with the case's own process slowed, ${SLOW_VARIABLE}=1 as ${TESTS}slowed-process.ts reads it`,
    name: "the process and pty files",
  },
  {
    layers: ["app"],
    script: "test:app",
    count: (/** @type {number} */ n) => (n === 1 ? "1 built-app file" : `${n} built-app files`),
    how: `with the window's page slowed, ${SLOW_VARIABLE}=1 as ${TESTS}slowed-page.ts reads it`,
    name: "the built-app files",
  },
];

/** The layer the test file at `path`, from the repository's top, opens with, or null. */
const layerAt = (/** @type {string} */ path) => layerOf(readFileSync(path, "utf8").split("\n", 1)[0] ?? "");

/**
 * The gate's exit code after a suite that passed: 0 where each slowed run of
 * the files of the layers `process`, `pty` and `app` the change reaches passed
 * or no such file stands, and otherwise the code of the first run that
 * failed, 1 for a run that could not start, or 1 where the files could not be
 * listed. `base` is the change's base, `{ ref, sha, named }` with the ref the
 * change is read from, its commit and its name in a line, or null where no
 * base stood. `changed` gives the paths of the change since a ref, `run` runs
 * a command (`scripts/gate-reruns.mjs#children`), `gone` aborts where a signal
 * ended the gate, and `say` prints a line. Each run waits for a calm machine and
 * says the load before and after it (`scripts/gate-load.mjs#around`).
 *
 * @param {{ base: { ref: string, sha: string, named: string } | null, changed: (ref: string) => string[], run: (command: string, args: string[], env: NodeJS.ProcessEnv) => Promise<{ status: number, error: Error | null }>, gone?: AbortSignal, say: (line: string) => void }} given
 */
export async function slowed(given) {
  const { base, say } = given;
  if (base === null) {
    say(`No remote-tracking branch origin/main or origin/release/* stands to read the work's change from, so the files of ${LAYERS_NAMED} it reaches cannot be listed, no file runs slowed and the gate fails.`);
    return 1;
  }
  const change = `change since ${base.named} at ${base.sha.slice(0, 12)}`;
  const tests = given.changed(base.ref).filter((path) => path.startsWith(TESTS));
  /** @type {{ path: string, layer: string | null }[]} */
  let files = [];
  if (tests.length > 0) {
    try {
      files = (await reading(tests)).map((path) => ({ path, layer: layerAt(path) }));
    } catch (error) {
      say(`The listing of the files of ${LAYERS_NAMED} the ${change} reaches under ${TESTS} failed: ${(error instanceof Error ? error.message : String(error)).split("\n").join(" ")}, so no file runs slowed and the gate fails.`);
      return 1;
    }
  }
  const runs = RUNS.map((run) => ({ ...run, files: files.filter(({ layer }) => layer !== null && run.layers.includes(layer)).map(({ path }) => path) })).filter(({ files: taken }) => taken.length > 0);
  if (runs.length === 0) {
    say(`The ${change} reaches no file of ${LAYERS_NAMED} under ${TESTS}, so no file runs slowed.`);
    return 0;
  }
  const planned = runs.map((run) => ({ ...run, args: ["--filter", APP_PACKAGE, "run", run.script, ...run.files.map((path) => path.slice(APP.length))] }));
  const parts = planned.map((run) => `${run.count(run.files.length)}, ${run.files.join(", ")}, run ${run.how}, by pnpm ${run.args.join(" ")}`);
  say(`The ${change} reaches ${parts.join("; and ")}. Each run goes once, in the background, and no file of it runs again.`);
  /** @type {string[]} */
  const results = [];
  let code = 0;
  for (const run of planned) {
    let took = "";
    const ran = await around({
      name: `the slowed run of ${run.name}`,
      say,
      gone: given.gone,
      start: async () => {
        const started = performance.now();
        try {
          return await given.run("pnpm", run.args, { ...process.env, [SLOW_VARIABLE]: "1", OWLERY_BACKGROUND: "1" });
        } finally {
          took = `${((performance.now() - started) / 1000).toFixed(1)} s`;
        }
      },
    });
    const status = ran.error !== null ? 1 : ran.status;
    if (ran.error !== null) results.push(`the slowed run of ${run.name} could not start: ${ran.error.message}`);
    else if (ran.status !== 0) results.push(`the slowed run of ${run.name} failed with ${ran.status} after ${took}`);
    else results.push(`the slowed run of ${run.name} passed in ${took}`);
    if (code === 0) code = status;
  }
  const told = results.join(", and ");
  say(`${told.charAt(0).toUpperCase()}${told.slice(1)}, so the gate ${code === 0 ? "passes" : `fails with ${code}, the first failed run's code`}.`);
  return code;
}
