// The files a JavaScript or TypeScript module of the repository reaches
// through its imports, at any depth. The listing of the test files that read
// given paths, `apps/desktop/scripts/tests-reading.mjs`, follows each place
// of `PATH_READERS` in `scripts/suite-reads.mjs` that is such a module, so a
// case that runs a script by its path is named for each module the script's
// imports reach.
//
// The imports followed are static imports and re-exports, a dynamic
// `import()` with a literal specifier, and `require` with a literal argument,
// read with the `typescript` package's scanner of a file's imports. A
// specifier that opens with `.` or `/` is resolved relative to its file, as
// TypeScript's resolver resolves it under the app's `moduleResolution`, and
// otherwise as the file it names where one stands there, such as a
// stylesheet. A bare specifier names a package and is not followed, and
// neither is a file under a `node_modules` folder nor a specifier no parser
// can read, such as a computed one.
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import ts from "typescript";

/** The extensions of a file whose imports the closure reads. */
export const MODULE_EXTENSIONS = [".js", ".mjs", ".cjs", ".jsx", ".ts", ".mts", ".cts", ".tsx"];

/** The options TypeScript's resolver resolves a specifier under, as the app's `tsconfig.json` sets them, with JavaScript and JSON files resolved. */
const OPTIONS = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowJs: true, resolveJsonModule: true, allowImportingTsExtensions: true, noEmit: true };

/** Whether `file`, an absolute path, is a module whose imports the closure reads. */
export const isModule = (/** @type {string} */ file) => MODULE_EXTENSIONS.includes(extname(file)) && !file.endsWith(".d.ts") && !file.endsWith(".d.mts") && !file.endsWith(".d.cts");

/** Whether `specifier` names a file relative to its importer or by an absolute path, and not a package. */
const isRelative = (/** @type {string} */ specifier) => specifier.startsWith(".") || specifier.startsWith("/");

/**
 * The file `specifier`, imported by `from`, resolves to, as an absolute path,
 * or null where it is bare, under a `node_modules` folder, or names no file.
 */
function resolved(/** @type {string} */ specifier, /** @type {string} */ from) {
  if (!isRelative(specifier)) return null;
  const found = ts.resolveModuleName(specifier, from, OPTIONS, ts.sys).resolvedModule;
  const file = found?.resolvedFileName ?? resolve(dirname(from), specifier);
  if (found?.isExternalLibraryImport || file.split(/[\\/]/).includes("node_modules")) return null;
  return existsSync(file) && statSync(file).isFile() ? resolve(file) : null;
}

/**
 * The files `file` imports directly, each an absolute path, in the order its
 * text names them, read with TypeScript's scanner of a file's imports, which
 * reads static imports and re-exports, `import()` and `require` with a
 * literal specifier. A file named twice stands twice; the closure reads it
 * once.
 */
function directImports(/** @type {string} */ file) {
  const scanned = ts.preProcessFile(readFileSync(file, "utf8"), true, true);
  /** @type {string[]} */
  const files = [];
  for (const { fileName } of scanned.importedFiles) {
    const target = resolved(fileName, file);
    if (target !== null) files.push(target);
  }
  return files;
}

/**
 * Every file `file`, an absolute path to a module, reaches through its
 * imports at any depth, `file` among them, each an absolute path, in the
 * order the walk meets them. `cache` holds each file's direct imports across
 * calls, so modules several closures share are read once.
 */
export function importClosure(/** @type {string} */ file, /** @type {Map<string, string[]>} */ cache = new Map()) {
  const start = resolve(file);
  const seen = new Set([start]);
  const pending = [start];
  while (pending.length > 0) {
    const next = /** @type {string} */ (pending.shift());
    if (!isModule(next)) continue;
    let direct = cache.get(next);
    if (direct === undefined) {
      direct = directImports(next);
      cache.set(next, direct);
    }
    for (const target of direct) {
      if (seen.has(target)) continue;
      seen.add(target);
      pending.push(target);
    }
  }
  return [...seen];
}
