// The app a run of the suite builds and starts: a folder of the run's own,
// which the launcher `scripts/test-in-electron.mjs` names in `RUN_APP` inside
// the folder it makes for the run, under `/tmp` or in the temporary folder it
// was handed (`scripts/suite-folder.mjs`), and removes when the run ends. The project `app`'s global setup
// (`app-build.ts`) makes it whole once a run, before the first built-app
// file: a copy of `apps/desktop/package.json`, a link `node_modules` to
// `apps/desktop/node_modules`, and the build in `dist/`, so the app starts from
// it as it starts from a checkout. Every app, daemon and chain command the
// run starts runs from it, and no run of the suite writes `apps/desktop/dist`,
// which `pnpm start` and the packager build, so two runs of one worktree, a
// broad gate and a screenshot run among them, build and load two folders
// (issue #1607).
import { execFile, execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { ownPath } from "./own-repository";

/** The app's folder in the tree, whose `build.mjs`, `package.json` and `node_modules` the run's app is made from. */
const APP_DIR = join(__dirname, "..");

/** The variable in which the launcher names the run's app folder to vitest and to every process it starts. */
export const RUN_APP = "OWLERY_TEST_APP";

/** What a run whose environment names no app folder is told, before it builds or starts anything. */
export const NO_RUN_APP = `This run's environment names no app folder in ${RUN_APP}, which apps/desktop/scripts/test-in-electron.mjs names for each run it starts, so the run builds and starts nothing: run the suite through that launcher, as \`pnpm run test\`, \`pnpm run test:app\` and \`node scripts/test-in-electron.mjs <files>\` in apps/desktop do, so the run builds its app into a folder of its own and nothing into apps/desktop/dist.`;

/** The run's app folder, as `env` names it in `RUN_APP`. It throws `NO_RUN_APP` where `env` names none. */
export function runApp(env: NodeJS.ProcessEnv = process.env): string {
  const folder = env[RUN_APP];
  if (folder === undefined || folder === "") throw new Error(NO_RUN_APP);
  return folder;
}

/** The run's build, `dist/` of the run's app folder, from which the run's apps load their main process, page and daemon, and its chain commands and role sessions their script and role bundle. */
export function runAppDist(env: NodeJS.ProcessEnv = process.env): string {
  return join(runApp(env), "dist");
}

/** The command and the arguments of a build of the tree as it stands into `folder`, as `node build.mjs <folder>` builds it, in `apps/desktop` with the suite's binary run as Node. */
function buildCommand(folder: string): [string, string[], { cwd: string; env: NodeJS.ProcessEnv }] {
  return [process.execPath, [ownPath("apps/desktop/build.mjs", __filename), folder], { cwd: APP_DIR, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" } }];
}

/** Builds the app from the tree as it stands into `folder`, as `node build.mjs <folder>` does. A case whose fact is the build builds into a folder of its own with it, and the launch measurement times it over the run's build. */
export function buildInto(folder: string): void {
  const [command, args, options] = buildCommand(folder);
  execFileSync(command, args, { ...options, stdio: "pipe" });
}

/**
 * Makes the run's app folder that `env` names whole, and answers with it: the
 * folder, a copy of `apps/desktop/package.json` in it, a link `node_modules`
 * to `apps/desktop/node_modules`, and the build of the tree in its `dist/`. It
 * throws `NO_RUN_APP` where `env` names no folder, before it writes anything.
 */
export async function makeRunApp(env: NodeJS.ProcessEnv = process.env): Promise<string> {
  const folder = runApp(env);
  mkdirSync(folder, { recursive: true });
  copyFileSync(ownPath("apps/desktop/package.json", __filename), join(folder, "package.json"));
  // A link a make of the same folder left is made again, and `rmSync` of a link removes the link alone.
  rmSync(join(folder, "node_modules"), { force: true });
  symlinkSync(join(APP_DIR, "node_modules"), join(folder, "node_modules"));
  const [command, args, options] = buildCommand(join(folder, "dist"));
  await promisify(execFile)(command, args, options);
  return folder;
}
