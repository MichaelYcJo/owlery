// The files a JavaScript or TypeScript module of the repository reaches
// through its imports, at any depth. The listing of the test files that read
// given paths, `apps/desktop/scripts/tests-reading.mjs`, reads by it the
// modules each test file reaches, those each setup file of a project and each
// entry of the app's bundle reach, and those each place of `PATH_READERS` in
// `scripts/suite-reads.mjs` that is such a module reaches, so a case that runs
// a script by its path is named for each module the script's imports reach.
//
// The imports followed are static imports and re-exports, a dynamic
// `import()` with a literal specifier, and `require` with a literal argument.
// They are read from the module's text as esbuild gives it with its types
// dropped, so an import of types alone, and an import whose names only a type
// uses, are not followed: no run loads them. The text is read with the
// `typescript` package's parser. Its scanner of a file's imports,
// `preProcessFile`, reads a quote or a backtick inside a regular expression as
// the start of a string, and misses the imports that string then holds. A module
// esbuild cannot parse throws esbuild's error, which names the file. A
// specifier that opens with `.` or `/` is resolved relative to its file: to
// the file it names as written where one stands there, as Node loads it, such
// as a module or a stylesheet, and otherwise as TypeScript's resolver resolves
// it under the app's `moduleResolution`, with no declaration file in its
// sight, since no runtime loads one. A specifier that resolves to no file still
// names places, each path the resolution asked for, so a removed module is
// reached from each module that still imports it. A bare specifier names a
// package and is not followed, and neither is a file under a `node_modules`
// folder nor a computed `require`. A computed `import()` and an
// `import.meta.glob` throw an error that names the file, since the modules
// they load would be missed without a word. A computed `import()` that carries
// `/* @vite-ignore */` is passed over: where it loads a file of the
// repository, its writer names that file's readers in the maps of
// `scripts/suite-reads.mjs`.
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import { transform } from "esbuild";
import ts from "typescript";

/** The extensions of a file whose imports the closure reads, each with the loader esbuild reads such a file by. @type {Readonly<Record<string, import("esbuild").Loader>>} */
const LOADERS = { ".js": "js", ".mjs": "js", ".cjs": "js", ".jsx": "jsx", ".ts": "ts", ".mts": "ts", ".cts": "ts", ".tsx": "tsx" };

/** The options TypeScript's resolver resolves a specifier under, as the app's `tsconfig.json` sets them, with JavaScript and JSON files resolved. */
const OPTIONS = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowJs: true, resolveJsonModule: true, allowImportingTsExtensions: true, noEmit: true };

/** Whether `file`, an absolute path, is a module whose imports the closure reads. */
const isModule = (/** @type {string} */ file) => Object.hasOwn(LOADERS, extname(file));

/** Whether `specifier` names a file relative to its importer or by an absolute path, and not a package. */
const isRelative = (/** @type {string} */ specifier) => specifier.startsWith(".") || specifier.startsWith("/");

/**
 * The places `specifier`, imported by `from`, names, each an absolute path and
 * none under a `node_modules` folder; none where it is bare. It is the file
 * the specifier names as written where one stands there, as Node loads it, and
 * otherwise the file TypeScript's resolver gives with no declaration file in
 * its sight, since no runtime loads one. Where neither stands, it is each path
 * asked for, one of which a removed module stood at.
 */
function placesOf(/** @type {string} */ specifier, /** @type {string} */ from) {
  if (!isRelative(specifier)) return [];
  const named = resolve(dirname(from), specifier);
  const asked = [named];
  // TypeScript's resolver prefers a source or a declaration file beside the file a specifier names (`a.mts` or `a.d.mts` for `./a.mjs`), and a declaration file beside the module an extensionless specifier or a folder gives (`a.d.ts` beside `a.js` for `./a`).
  const declaration = [ts.Extension.Dts, ts.Extension.Dmts, ts.Extension.Dcts];
  const fileExists = (/** @type {string} */ path) => {
    if (declaration.some((end) => path.endsWith(end))) return false;
    asked.push(path);
    return ts.sys.fileExists(path);
  };
  // Each folder is said to stand, since the resolver asks for no file under one that does not, such as a folder removed whole.
  const host = { ...ts.sys, fileExists, directoryExists: () => true };
  const file = existsSync(named) && statSync(named).isFile() ? named : ts.resolveModuleName(specifier, from, OPTIONS, host).resolvedModule?.resolvedFileName;
  return (file === undefined ? asked : [file]).filter((path) => !path.split(/[\\/]/).includes("node_modules")).map((path) => resolve(path));
}

/**
 * The specifiers `file` imports at run time, in the order its text names
 * them: each of a static import, a re-export, an `import()` and a `require`
 * that is a literal, read from its text with its types dropped. It throws
 * for a computed `import()` without `@vite-ignore` and for an
 * `import.meta.glob`, whose modules it cannot read.
 */
async function specifiersOf(/** @type {string} */ file) {
  const { code } = await transform(readFileSync(file, "utf8"), { loader: LOADERS[extname(file)], sourcefile: file });
  /** @type {string[]} */
  const specifiers = [];
  const written = (/** @type {import("typescript").Node} */ node) => code.slice(node.pos, node.end).trim();
  const refuse = (/** @type {import("typescript").Node} */ node) => {
    throw new Error(`${file} imports modules the listing of the test files that read given paths cannot read: ${written(node)}. Write each specifier as a literal, or mark a computed import() with /* @vite-ignore */ and, where it loads a file of the repository, name the test files that reach that file in PATH_READERS of scripts/suite-reads.mjs.`);
  };
  const visit = (/** @type {import("typescript").Node} */ node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier !== undefined && ts.isStringLiteral(node.moduleSpecifier)) specifiers.push(node.moduleSpecifier.text);
    if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === "require"))) {
      const [named] = node.arguments;
      if (named !== undefined && ts.isStringLiteralLike(named)) specifiers.push(named.text);
      else if (named !== undefined && node.expression.kind === ts.SyntaxKind.ImportKeyword && !written(named).includes("@vite-ignore")) refuse(node);
    }
    if (ts.isCallExpression(node) && written(node.expression) === "import.meta.glob") refuse(node);
    ts.forEachChild(node, visit);
  };
  // Named `.js` whatever the file's extension, since esbuild leaves neither a type nor JSX in the text.
  visit(ts.createSourceFile("module.js", code, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS));
  return specifiers;
}

/**
 * The places `file` imports directly, each an absolute path, in the order its
 * text names them, as `specifiersOf` reads them. A place named twice stands
 * twice; the closure reads it once.
 */
async function directImports(/** @type {string} */ file) {
  return (await specifiersOf(file)).flatMap((specifier) => placesOf(specifier, file));
}

/**
 * Every file `file`, an absolute path, reaches through its imports at any
 * depth, `file` among them, each an absolute path, in the order the walk
 * meets them, and each path asked for an import that resolves to no file. Where `file` is no module or names no file, that is `file`
 * alone. `cache` holds each file's direct imports across calls, so modules
 * several closures share are read once. The modules a step of the walk meets
 * are read together.
 *
 * @param {string} file
 * @param {Map<string, string[]>} [cache]
 * @returns {Promise<string[]>}
 */
export async function importClosure(file, cache = new Map()) {
  const start = resolve(file);
  const seen = new Set([start]);
  let step = [start];
  while (step.length > 0) {
    await Promise.all(step.filter((next) => !cache.has(next) && isModule(next) && existsSync(next)).map(async (next) => cache.set(next, await directImports(next))));
    /** @type {string[]} */
    const met = [];
    for (const target of step.flatMap((next) => cache.get(next) ?? [])) {
      if (seen.has(target)) continue;
      seen.add(target);
      met.push(target);
    }
    step = met;
  }
  return [...seen];
}
