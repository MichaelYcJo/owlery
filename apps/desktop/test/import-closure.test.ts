// layer: process
// The files a JavaScript or TypeScript module reaches through its imports,
// `apps/desktop/scripts/import-closure.mjs`, which the listing of the test
// files that read given paths reads the imports of every module by. The cases
// write modules under a temporary folder and read the closure of one of them,
// whose types a process of esbuild's drops.
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { importClosure } from "../scripts/import-closure.mjs";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder with `files` written under it, each by its path from the folder. */
function folder(files: Record<string, string>): string {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "owlery-import-closure-")));
  cleanups.push(() => rmSync(root, { recursive: true, force: true }));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

/** Every place of the closure of `start` under `root`, each by its path from `root`, sorted. */
const placesOf = async (root: string, start: string): Promise<string[]> => (await importClosure(join(root, start))).map((file: string) => relative(root, file).split(sep).join("/")).sort();

/** The files of that closure that stand. */
const closureOf = async (root: string, start: string): Promise<string[]> => (await placesOf(root, start)).filter((path) => existsSync(join(root, path)) && statSync(join(root, path)).isFile());

describe("the files a module reaches through its imports", () => {
  it("follows a static import at any depth, a re-export, a dynamic import and a `require` with a literal specifier, each resolved as TypeScript resolves it, and holds the module itself (S1)", async () => {
    const root = folder({
      "scripts/gate.mjs": 'import { a } from "./a.mjs";\nexport * from "./again.mjs";\nexport { b } from "../lib/b";\nconst later = () => import("./later.mjs");\nconst old = require("./old.cjs");\n',
      "scripts/a.mjs": 'import { deep } from "./deeper/deep.mjs";\nexport const a = deep;\n',
      "scripts/deeper/deep.mjs": 'import "./deepest.mjs";\nexport const deep = 1;\n',
      "scripts/deeper/deepest.mjs": "export {};\n",
      "scripts/again.mjs": "export const again = 1;\n",
      "lib/b.ts": "export const b = 1;\n",
      "scripts/later.mjs": "export const later = 1;\n",
      "scripts/old.cjs": "module.exports = 1;\n",
      "scripts/beside.mjs": "export const beside = 1;\n",
    });
    expect(await closureOf(root, "scripts/gate.mjs")).toEqual(["lib/b.ts", "scripts/a.mjs", "scripts/again.mjs", "scripts/deeper/deep.mjs", "scripts/deeper/deepest.mjs", "scripts/gate.mjs", "scripts/later.mjs", "scripts/old.cjs"]);
  });

  it("follows no bare specifier, no computed `require`, no computed `import()` marked `@vite-ignore` and no file under a `node_modules` folder, and ends on a cycle (S1)", async () => {
    const root = folder({
      "scripts/run.mjs": [
        'import ts from "typescript";',
        'import { join } from "node:path";',
        // A bare specifier that also names a file beside the module names a package, and not that file.
        'import { lib } from "lib/bare.mjs";',
        'import { pkg } from "./node_modules/pkg/index.mjs";',
        // A file TypeScript does not resolve, under a `node_modules` folder.
        'import "./node_modules/pkg/style.css";',
        'import { cycle } from "./cycle.mjs";',
        'const computed = () => import(/* @vite-ignore */ join(import.meta.dirname, "computed.mjs"));',
        'const required = require(["./req", "uired.cjs"].join(""));',
        "",
      ].join("\n"),
      "scripts/lib/bare.mjs": "export const lib = 1;\n",
      "scripts/node_modules/pkg/index.mjs": "export const pkg = 1;\n",
      "scripts/node_modules/pkg/style.css": "a {}\n",
      "scripts/computed.mjs": "export const computed = 1;\n",
      "scripts/required.cjs": "module.exports = 1;\n",
      "scripts/cycle.mjs": 'import "./run.mjs";\nexport const cycle = 1;\n',
    });
    expect(await placesOf(root, "scripts/run.mjs")).toEqual(["scripts/cycle.mjs", "scripts/run.mjs"]);
  });

  it("holds the paths a specifier that resolves to no file could name, so a removed module is reached from each module that still imports it, by its name as written, with no extension, as `./x.js` for `x.ts`, and as the index of a folder removed whole", async () => {
    const root = folder({ "src/main.ts": 'import "./next";\n', "src/next.ts": 'import "./gone.mjs";\nimport "./bare";\nimport "./source.js";\nimport "./lib";\nimport "./view.css";\nimport "./node_modules/pkg/gone.mjs";\n' });
    const places = await placesOf(root, "src/main.ts");
    expect(places).toEqual(expect.arrayContaining(["src/gone.mjs", "src/bare.ts", "src/source.ts", "src/lib/index.ts", "src/view.css"]));
    expect(places.filter((path) => path.includes("node_modules"))).toEqual([]);
    expect(await closureOf(root, "src/main.ts")).toEqual(["src/main.ts", "src/next.ts"]);
  });

  it("refuses a computed `import()` with no `@vite-ignore` and an `import.meta.glob`, by the file and the call, and not a text that spells one", async () => {
    const forms = { "computed.mjs": "import(join(base, name))", "template.mjs": "import(`./t-${name}.mjs`)", "glob.mjs": 'import.meta.glob("./*.mjs")' };
    const root = folder({ ...Object.fromEntries(Object.entries(forms).map(([name, call]) => [name, `export const later = () => ${call};\n`])), "text.mjs": 'export const text = "import(join(base, name))";\n', "run.mjs": 'import "./computed.mjs";\n' });
    for (const [name, call] of Object.entries(forms)) await expect(importClosure(join(root, name)), name).rejects.toThrow(`${join(root, name)} imports modules the listing of the test files that read given paths cannot read: ${call}.`);
    await expect(importClosure(join(root, "run.mjs"))).rejects.toThrow(join(root, "computed.mjs"));
    expect(await closureOf(root, "text.mjs")).toEqual(["text.mjs"]);
  });

  it("follows the file a relative specifier names as written, as Node loads it, where TypeScript would take a source or a declaration file beside it (S1)", async () => {
    const root = folder({
      "scripts/gate.mjs": 'import { a } from "./a.mjs";\nimport { c } from "./c.mjs";\nexport const g = a + c;\n',
      "scripts/a.mjs": 'import { b } from "./b.mjs";\nexport const a = b;\n',
      "scripts/a.d.mts": "export declare const a: number;\n",
      "scripts/b.mjs": "export const b = 1;\n",
      "scripts/c.mjs": "export const c = 1;\n",
      "scripts/c.mts": "export const c: number = 1;\n",
    });
    expect(await closureOf(root, "scripts/gate.mjs")).toEqual(["scripts/a.mjs", "scripts/b.mjs", "scripts/c.mjs", "scripts/gate.mjs"]);
  });

  it("follows no declaration file where TypeScript resolves a specifier that names no file as written: an extensionless specifier and a folder are the modules beside their declarations, and a declaration with no module beside it is not followed (S1)", async () => {
    const root = folder({
      "scripts/run.mjs": 'import { d } from "./d";\nimport { lib } from "./lib";\nimport "./typed.mjs";\nconst old = require("./typed.cjs");\nexport const run = d + lib;\n',
      "scripts/d.js": 'import "./e.js";\nexport const d = 1;\n',
      "scripts/d.d.ts": "export declare const d: number;\n",
      "scripts/e.js": "export {};\n",
      "scripts/lib/index.js": "export const lib = 1;\n",
      "scripts/lib/index.d.ts": "export declare const lib: number;\n",
      "scripts/typed.d.mts": "export {};\n",
      "scripts/typed.d.cts": "export {};\n",
    });
    expect(await closureOf(root, "scripts/run.mjs")).toEqual(["scripts/d.js", "scripts/e.js", "scripts/lib/index.js", "scripts/run.mjs"]);
  });

  it("resolves as TypeScript does a specifier that names no file as written, `./x.js` for `x.ts` and a folder for its index, follows an absolute specifier, and follows no folder that holds no index (S1)", async () => {
    const root = folder({
      "src/main.ts": 'import { x } from "./x.js";\nimport { pkg } from "./pkg";\nimport "./empty";\nexport const main = x + pkg;\n',
      "src/x.ts": "export const x = 1;\n",
      "src/pkg/index.ts": "export const pkg = 1;\n",
      "src/empty/notes.txt": "nothing\n",
      "src/abs.mjs": "export const abs = 1;\n",
    });
    writeFileSync(join(root, "src/absolute.mjs"), `import ${JSON.stringify(join(root, "src/abs.mjs"))};\n`);
    expect(await closureOf(root, "src/main.ts")).toEqual(["src/main.ts", "src/pkg/index.ts", "src/x.ts"]);
    expect(await closureOf(root, "src/absolute.mjs")).toEqual(["src/abs.mjs", "src/absolute.mjs"]);
  });

  it("follows no import of types alone and no import whose names only a type uses, in each form TypeScript drops, and follows an import a run loads beside them (S1)", async () => {
    const root = folder({
      "src/main.ts": [
        'import type { A } from "./a";',
        'import { type B } from "./b";',
        'import { c } from "./c";',
        'import type * as D from "./d";',
        'export type { E } from "./e";',
        'import { f, type F } from "./f";',
        'import "./g";',
        'export { h, type H } from "./h";',
        "type C = typeof c;",
        'export const main = (a: A, b: B, c: C, d: D.D, i: import("./i").I): F => f(a, b, c, d, i);',
        "",
      ].join("\n"),
      ...Object.fromEntries(["a", "b", "c", "d", "e", "f", "g", "h", "i"].map((name) => [`src/${name}.ts`, `export type ${name.toUpperCase()} = number;\nexport const ${name} = (...given: unknown[]): number => given.length;\n`])),
    });
    expect(await closureOf(root, "src/main.ts")).toEqual(["src/f.ts", "src/g.ts", "src/h.ts", "src/main.ts"]);
  });

  it("follows each import that stands after a regular expression with a quote or a backtick in it, and none a string's or a comment's text spells (S1)", async () => {
    const root = folder({
      "scripts/run.mjs": 'const tick = /`/u;\nconst quote = /["]/u;\n// import("./no.mjs")\nconst text = "import(\'./no.mjs\')";\nexport const later = () => import("./later.mjs");\nconst old = require("./old.cjs");\nexport * from "./again.mjs";\n',
      "scripts/later.mjs": "export const later = 1;\n",
      "scripts/old.cjs": "module.exports = 1;\n",
      "scripts/again.mjs": "export const again = 1;\n",
      "scripts/no.mjs": "export const no = 1;\n",
    });
    expect(await closureOf(root, "scripts/run.mjs")).toEqual(["scripts/again.mjs", "scripts/later.mjs", "scripts/old.cjs", "scripts/run.mjs"]);
  });

  it("names a file a relative specifier names that TypeScript does not resolve, such as a stylesheet, and reads no import of it", async () => {
    const root = folder({
      "src/view.ts": 'import "./view.css";\nexport const view = 1;\n',
      "src/view.css": '@import "./other.css";\n',
      "src/other.css": "a {}\n",
    });
    expect(await closureOf(root, "src/view.ts")).toEqual(["src/view.css", "src/view.ts"]);
  });

  it("is the start alone for a folder, a file that is no module, and a module's path that names no file, such as a script a change removed", async () => {
    const root = folder({
      "scripts/lib/a.mjs": "export const a = 1;\n",
      "notes.txt": 'import "./scripts/lib/a.mjs";\n',
    });
    for (const start of ["scripts", "notes.txt", "scripts/gone.mjs"]) expect(await placesOf(root, start), start).toEqual([start]);
  });
});
