// layer: logic
// The files a JavaScript or TypeScript module reaches through its imports,
// `apps/desktop/scripts/import-closure.mjs`, which the listing of the test
// files that read given paths follows for each module a case reaches by its
// path. The cases write modules under a temporary folder and read the
// closure of one of them.
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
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

/** The closure of `start` under `root`, each file by its path from `root`, sorted. */
const closureOf = (root: string, start: string): string[] => importClosure(join(root, start)).map((file: string) => relative(root, file).split(sep).join("/")).sort();

describe("the files a module reaches through its imports", () => {
  it("follows a static import at any depth, a re-export, a dynamic import and a `require` with a literal specifier, each resolved as TypeScript resolves it, and holds the module itself (S1)", () => {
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
    expect(closureOf(root, "scripts/gate.mjs")).toEqual(["lib/b.ts", "scripts/a.mjs", "scripts/again.mjs", "scripts/deeper/deep.mjs", "scripts/deeper/deepest.mjs", "scripts/gate.mjs", "scripts/later.mjs", "scripts/old.cjs"]);
  });

  it("follows no bare specifier, no computed specifier, no file under a `node_modules` folder and no specifier that names no file, and ends on a cycle (S1)", () => {
    const root = folder({
      "scripts/run.mjs": [
        'import ts from "typescript";',
        'import { join } from "node:path";',
        // A bare specifier that also names a file beside the module names a package, and not that file.
        'import { lib } from "lib/bare.mjs";',
        'import { pkg } from "./node_modules/pkg/index.mjs";',
        // A file TypeScript does not resolve, under a `node_modules` folder.
        'import "./node_modules/pkg/style.css";',
        'import { gone } from "./gone.mjs";',
        'import { cycle } from "./cycle.mjs";',
        'const computed = () => import(join(import.meta.dirname, "computed.mjs"));',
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
    expect(closureOf(root, "scripts/run.mjs")).toEqual(["scripts/cycle.mjs", "scripts/run.mjs"]);
  });

  it("follows the file a relative specifier names as written, as Node loads it, where TypeScript would take a source or a declaration file beside it (S1)", () => {
    const root = folder({
      "scripts/gate.mjs": 'import { a } from "./a.mjs";\nimport { c } from "./c.mjs";\nexport const g = a + c;\n',
      "scripts/a.mjs": 'import { b } from "./b.mjs";\nexport const a = b;\n',
      "scripts/a.d.mts": "export declare const a: number;\n",
      "scripts/b.mjs": "export const b = 1;\n",
      "scripts/c.mjs": "export const c = 1;\n",
      "scripts/c.mts": "export const c: number = 1;\n",
    });
    expect(closureOf(root, "scripts/gate.mjs")).toEqual(["scripts/a.mjs", "scripts/b.mjs", "scripts/c.mjs", "scripts/gate.mjs"]);
  });

  it("follows no declaration file where TypeScript resolves a specifier that names no file as written: an extensionless specifier and a folder are the modules beside their declarations, and a declaration with no module beside it is not followed (S1)", () => {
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
    expect(closureOf(root, "scripts/run.mjs")).toEqual(["scripts/d.js", "scripts/e.js", "scripts/lib/index.js", "scripts/run.mjs"]);
  });

  it("resolves as TypeScript does a specifier that names no file as written, `./x.js` for `x.ts` and a folder for its index, follows an absolute specifier, and follows no folder that holds no index (S1)", () => {
    const root = folder({
      "src/main.ts": 'import { x } from "./x.js";\nimport { pkg } from "./pkg";\nimport "./empty";\nexport const main = x + pkg;\n',
      "src/x.ts": "export const x = 1;\n",
      "src/pkg/index.ts": "export const pkg = 1;\n",
      "src/empty/notes.txt": "nothing\n",
      "src/abs.mjs": "export const abs = 1;\n",
    });
    writeFileSync(join(root, "src/absolute.mjs"), `import ${JSON.stringify(join(root, "src/abs.mjs"))};\n`);
    expect(closureOf(root, "src/main.ts")).toEqual(["src/main.ts", "src/pkg/index.ts", "src/x.ts"]);
    expect(closureOf(root, "src/absolute.mjs")).toEqual(["src/abs.mjs", "src/absolute.mjs"]);
  });

  it("names a file a relative specifier names that TypeScript does not resolve, such as a stylesheet, and reads no import of it", () => {
    const root = folder({
      "src/view.ts": 'import "./view.css";\nexport const view = 1;\n',
      "src/view.css": '@import "./other.css";\n',
      "src/other.css": "a {}\n",
    });
    expect(closureOf(root, "src/view.ts")).toEqual(["src/view.css", "src/view.ts"]);
  });

  it("is the start alone for a folder, a file that is no module, and a module's path that names no file, such as a script a change removed", () => {
    const root = folder({
      "scripts/lib/a.mjs": "export const a = 1;\n",
      "notes.txt": 'import "./scripts/lib/a.mjs";\n',
    });
    for (const start of ["scripts", "notes.txt", "scripts/gone.mjs"]) expect(closureOf(root, start), start).toEqual([start]);
  });
});
