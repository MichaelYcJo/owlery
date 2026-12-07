// Whether the installed Electron can start, judged as Electron's own
// `index.js` judges it and without running that file, which downloads the
// binary where it finds none. The install downloads it (`postinstall` of
// `apps/desktop/package.json`), so the launcher `test-in-electron.mjs` names
// what is missing and downloads nothing.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

/** `value` as one word of a POSIX shell's command line, whatever it holds, as `src/daemon/hooks.ts#shellQuote` writes it. */
function shellWord(/** @type {string} */ value) {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

/**
 * The sentence that names what keeps the installed Electron from starting, or
 * null where it can start. `resolveElectron` gives the path of the package's
 * `index.js` and throws where no package is installed. `top` is the
 * repository's top, where `pnpm install` is run. Where
 * `ELECTRON_OVERRIDE_DIST_PATH` is set, Electron's package downloads nothing
 * and reads no binary of its own, so nothing is checked.
 */
export function electronProblem(/** @type {NodeJS.ProcessEnv} */ env, /** @type {() => string} */ resolveElectron, /** @type {string} */ top) {
  if (env.ELECTRON_OVERRIDE_DIST_PATH) return null;
  let folder;
  try {
    folder = dirname(resolveElectron());
  } catch (error) {
    if (/** @type {NodeJS.ErrnoException} */ (error).code !== "MODULE_NOT_FOUND") throw error;
    return `Electron cannot start, because its package is not installed and this workspace's dependencies are not; run \`pnpm install\` in ${top}.`;
  }
  const restore = `node ${shellWord(join(folder, "install.js"))}`;
  const pathFile = join(folder, "path.txt");
  // Electron's `index.js` reads an empty `path.txt` as a missing one.
  const named = existsSync(pathFile) ? readFileSync(pathFile, "utf8") : "";
  if (!named) return `Electron cannot start, because path.txt and dist/ are missing in ${folder}, where Electron's download did not run or did not finish; restore them with \`${restore}\`.`;
  const binary = join(folder, "dist", named);
  if (!existsSync(binary)) return `Electron cannot start, because the binary ${binary}, which ${pathFile} names, is missing under dist/ in ${folder}, where Electron's download did not run or did not finish; restore it with \`${restore}\`.`;
  return null;
}
