// The broad gate's slowed run of the built-app files a change reaches.
// `scripts/gate.mjs` calls `slowed` once the suite has passed, at once or
// past its reruns (`scripts/gate-reruns.mjs`), with the change its decision
// to run the suite read: the base it read it from, or null where no base
// stood. A case that acts before the window reached the state it assumes
// passes on the owner's Mac and fails on the hosted runner, which runs a file
// about twice as long, and nothing before a pull request ran a file slower
// than the Mac (issue #970).
//
// It takes the paths of that change under `apps/desktop/test/` and lists the
// test files of the layer `app` (`apps/desktop/scripts/layers.mjs#layerOf`)
// among those `apps/desktop/scripts/tests-reading.mjs` names for them, the
// listing `Tests reading paths` of `agentory/config.json` names. A change of
// the product's code alone lists none: the window's code reaches nearly every
// built-app file, and the whole layer slowed costs about twice its own time
// at each gate. Where it lists none, it says so in one line and passes.
// Otherwise it says which files run and how, and runs them once through the
// app's `test:app`, `node scripts/test-in-electron.mjs --project app <files>`
// in `apps/desktop`, with `OWLERY_TEST_SLOW=1`, which
// `apps/desktop/test/slowed-page.ts` reads at each start of the app, and
// `OWLERY_BACKGROUND=1`. The launcher takes the machine's turn, as for any
// built-app run. The gate passes where that run passed, and otherwise fails
// with its code, and no file of it runs again alone, since a pass at full
// speed is what hid such a case. Its last line gives the seconds the run
// took, so one gate shows the slowed run's time apart from the rest of its
// own. It fails with a line that says so where no
// base stood to read the change from, where the listing failed, and where the
// run could not start. A signal that ends the gate ends the run it waits on
// with it (`scripts/gate-reruns.mjs#children`), and the gate ends by that
// signal (apps/desktop/test/gate-slowed.test.ts).
import { readFileSync } from "node:fs";
import { layerOf } from "../apps/desktop/scripts/layers.mjs";
import { reading } from "./gate-reruns.mjs";

/** The variable each start of the built app reads for the slowing of the run (`apps/desktop/test/slowed-page.ts`). */
const SLOW_VARIABLE = "OWLERY_TEST_SLOW";

/** The app whose built-app files run slowed, by its folder from the repository's top and its package's name. */
const APP = "apps/desktop/";
const APP_PACKAGE = "@owlery/desktop";

/** The folder of the suite's test files and helpers, from the repository's top. */
const TESTS = "apps/desktop/test/";

/** Whether the test file at `path`, from the repository's top, opens with the line of the layer `app`. */
const isBuiltApp = (/** @type {string} */ path) => layerOf(readFileSync(path, "utf8").split("\n", 1)[0] ?? "") === "app";

/**
 * The gate's exit code after a suite that passed: 0 where the slowed run of
 * the built-app files the change reaches passed or no such file stands, and
 * otherwise the slowed run's code, or 1 where the files could not be listed or
 * the run could not start. `base` is the change's base, `{ ref, sha, named }`
 * with the ref the change is read from, its commit and its name in a line, or
 * null where no base stood. `changed` gives the paths of the change since a
 * ref, `run` runs a command (`scripts/gate-reruns.mjs#children`), and `say`
 * prints a line.
 *
 * @param {{ base: { ref: string, sha: string, named: string } | null, changed: (ref: string) => string[], run: (command: string, args: string[], env: NodeJS.ProcessEnv) => Promise<{ status: number, error: Error | null }>, say: (line: string) => void }} given
 */
export async function slowed(given) {
  const { base, say } = given;
  if (base === null) {
    say("No remote-tracking branch origin/main or origin/release/* stands to read the work's change from, so the built-app files it reaches cannot be listed, no file runs slowed and the gate fails.");
    return 1;
  }
  const change = `change since ${base.named} at ${base.sha.slice(0, 12)}`;
  const tests = given.changed(base.ref).filter((path) => path.startsWith(TESTS));
  /** @type {string[]} */
  let files = [];
  if (tests.length > 0) {
    try {
      files = (await reading(tests)).filter(isBuiltApp);
    } catch (error) {
      say(`The listing of the built-app files the ${change} reaches under ${TESTS} failed: ${(error instanceof Error ? error.message : String(error)).split("\n").join(" ")}, so no file runs slowed and the gate fails.`);
      return 1;
    }
  }
  if (files.length === 0) {
    say(`The ${change} reaches no built-app file under ${TESTS}, so no file runs slowed.`);
    return 0;
  }
  const args = ["--filter", APP_PACKAGE, "run", "test:app", ...files.map((path) => path.slice(APP.length))];
  const count = files.length === 1 ? "1 built-app file" : `${files.length} built-app files`;
  say(`The ${change} reaches ${count}, ${files.join(", ")}, so ${files.length === 1 ? "it runs" : "they run"} once with the window's page slowed, ${SLOW_VARIABLE}=1 as ${TESTS}slowed-page.ts reads it, and no file of the run runs again: pnpm ${args.join(" ")}.`);
  const started = performance.now();
  const ran = await given.run("pnpm", args, { ...process.env, [SLOW_VARIABLE]: "1", OWLERY_BACKGROUND: "1" });
  if (ran.error !== null) {
    say(`The slowed run could not start: ${ran.error.message}, so the gate fails.`);
    return 1;
  }
  const took = `${((performance.now() - started) / 1000).toFixed(1)} s`;
  if (ran.status !== 0) {
    say(`The slowed run failed with ${ran.status} after ${took}, so the gate fails with that code and runs no file of it again.`);
    return ran.status;
  }
  say(`The slowed run passed in ${took}.`);
  return 0;
}
