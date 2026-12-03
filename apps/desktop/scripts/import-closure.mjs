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
// specifier that opens with `.` or `/` is resolved relative to its file: to
// the file it names as written where one stands there, as Node loads it, such
// as a module or a stylesheet, and otherwise as TypeScript's resolver resolves
// it under the app's `moduleResolution`, with no declaration file in its
// sight, since no runtime loads one. A bare specifier names a package and is
// not followed, and neither is a file under a `node_modules` folder nor a
// specifier no parser can read, such as a computed one.
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import ts from "typescript";

/** The extensions of a file whose imports the closure reads. */
const MODULE_EXTENSIONS = [".js", ".mjs", ".cjs", ".jsx", ".ts", ".mts", ".cts", ".tsx"];

/** The options TypeScript's resolver resolves a specifier under, as the app's `tsconfig.json` sets them, with JavaScript and JSON files resolved. */
const OPTIONS = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowJs: true, resolveJsonModule: true, allowImportingTsExtensions: true, noEmit: true };

/** Whether `file`, an absolute path, is a module whose imports the closure reads. */
const isModule = (/** @type {string} */ file) => MODULE_EXTENSIONS.includes(extname(file));

/** Whether `specifier` names a file relative to its importer or by an absolute path, and not a package. */
const isRelative = (/** @type {string} */ specifier) => specifier.startsWith(".") || specifier.startsWith("/");

/**
 * The file `specifier`, imported by `from`, resolves to, as an absolute path,
 * or null where it is bare, under a `node_modules` folder, or names no file.
 * It is the file the specifier names as written where one stands there, as
 * Node loads it, and otherwise the file TypeScript's resolver gives with no
 * declaration file in its sight, since no runtime loads one.
 */
function resolved(/** @type {string} */ specifier, /** @type {string} */ from) {
  if (!isRelative(specifier)) return null;
  const named = resolve(dirname(from), specifier);
  // TypeScript's resolver prefers a source or a declaration file beside the file a specifier names (`a.mts` or `a.d.mts` for `./a.mjs`), and a declaration file beside the module an extensionless specifier or a folder gives (`a.d.ts` beside `a.js` for `./a`).
  const declaration = [ts.Extension.Dts, ts.Extension.Dmts, ts.Extension.Dcts];
  const host = { ...ts.sys, fileExists: (/** @type {string} */ path) => !declaration.some((end) => path.endsWith(end)) && ts.sys.fileExists(path) };
  const file = existsSync(named) && statSync(named).isFile() ? named : (ts.resolveModuleName(specifier, from, OPTIONS, host).resolvedModule?.resolvedFileName ?? named);
  if (file.split(/[\\/]/).includes("node_modules")) return null;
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
 * Every file `file`, an absolute path, reaches through its imports at any
 * depth, `file` among them, each an absolute path, in the order the walk
 * meets them. Where `file` is no module or names no file, that is `file`
 * alone. `cache` holds each file's direct imports across calls, so modules
 * several closures share are read once.
 */
export function importClosure(/** @type {string} */ file, /** @type {Map<string, string[]>} */ cache = new Map()) {
  const start = resolve(file);
  const seen = new Set([start]);
  const pending = [start];
  while (pending.length > 0) {
    const next = /** @type {string} */ (pending.shift());
    if (!isModule(next) || !existsSync(next)) continue;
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
