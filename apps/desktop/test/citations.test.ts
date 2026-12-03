// layer: logic
// The judgment of `apps/desktop/scripts/citations.mjs#stale` on given texts:
// a citation of a unit of code, a path that ends in `.ts`, `.mts` or `.mjs`,
// `#` and a name with an optional member, stands where a file at the cited
// path declares the name at its top level, and holds the member where the
// declaration is one that holds members. The judgment reads no file, so each
// case hands it the citing texts and the cited files. The last cases hand it
// this repository's own working tree, the files at the places of
// `CASE_READS`, read with no git by the command's walk `treeTexts`, so a
// change that moves, renames or removes a unit fails the suite at each
// comment that still cites the unit where it stood.
//
// Each citing text below writes `@` where the citation it gives holds `#`,
// and each citation a case expects is written the same way, so this file
// holds no citation of a unit that does not stand, which the case on the
// tree would name.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { citable, declared, type Named, stale, treeTexts } from "../scripts/citations.mjs";
import { CASE_READS } from "../scripts/citing.mjs";
import { ownPath } from "./own-repository";

/** The repository's top. */
const TOP = join(__dirname, "..", "..", "..");

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** What `stale` names in `citing`, each text's `@` handed to it as `#`, with each citation it names written back with `@`. */
function judge(citing: Record<string, string>, cited: Record<string, string>): Named[] {
  const given = Object.fromEntries(Object.entries(citing).map(([path, text]) => [path, text.replaceAll("@", "#")]));
  return stale(given, cited).map((named) => ({ ...named, citation: named.citation.replaceAll("#", "@") }));
}

describe("a citation of a unit the cited file does not declare", () => {
  it("names a unit the file does not declare, and a name the file only imports or exports from another module, by the citing file, the line and the citation (S3 of #564)", () => {
    const cited = {
      "src/a.ts": 'import { taken } from "./b";\nexport { passed } from "./b";\nexport type { Shape } from "./b";\nexport function here(): void {}\n',
      "src/b.ts": "export const taken = 1;\nexport const passed = 2;\nexport type Shape = { x: number };\n",
    };
    const citing = { "notes/one.md": "First line.\nSee `src/a.ts@here`, `src/a.ts@gone` and src/a.ts@taken.\nThen src/a.ts@passed and src/a.ts@Shape.\n" };
    expect(judge(citing, cited)).toEqual([
      { path: "notes/one.md", line: 2, citation: "src/a.ts@gone", why: "no file at src/a.ts declares gone" },
      { path: "notes/one.md", line: 2, citation: "src/a.ts@taken", why: "no file at src/a.ts declares taken" },
      { path: "notes/one.md", line: 3, citation: "src/a.ts@passed", why: "no file at src/a.ts declares passed" },
      { path: "notes/one.md", line: 3, citation: "src/a.ts@Shape", why: "no file at src/a.ts declares Shape" },
    ]);
  });

  it("reads each kind of declaration at the top level, exported or not, a name a destructuring binds among them, and none inside a function (S3 of #564)", () => {
    const cited = {
      "a.ts": [
        "function plain(): void {}",
        "export class Thing {}",
        "interface Face {}",
        "export type Alias = string;",
        "enum Colour { Red }",
        "const one = 1, two = 2;",
        "export let { left, inner: { right } } = { left: 1, inner: { right: 2 } };",
        "const [first, , third] = [1, 2, 3];",
        "export function outer(): void { const nested = 1; void nested; }",
      ].join("\n"),
      "b.mjs": "export function fromScript() {}\nconst value = 1;\n",
      "c.mts": "export const fromModule = 1;\n",
    };
    const names = ["plain", "Thing", "Face", "Alias", "Colour", "one", "two", "left", "right", "first", "third", "outer"];
    const citing = { "x.ts": `${names.map((name) => `// a.ts@${name}`).join("\n")}\n// b.mjs@fromScript b.mjs@value c.mts@fromModule\n// a.ts@nested\n` };
    expect(judge(citing, cited)).toEqual([{ path: "x.ts", line: names.length + 2, citation: "a.ts@nested", why: "no file at a.ts declares nested" }]);
  });

  it("orders what it names by the citing path, then the line, then the place on the line", () => {
    const cited = { "a.ts": "export const kept = 1;\n" };
    const citing = { "z.md": "a.ts@z1\n", "b.md": "kept a.ts@b2 a.ts@b1\na.ts@kept a.ts@b3\n" };
    expect(judge(citing, cited).map(({ path, line, citation }) => `${path}:${line}:${citation}`)).toEqual(["b.md:1:a.ts@b2", "b.md:1:a.ts@b1", "b.md:2:a.ts@b3", "z.md:1:a.ts@z1"]);
  });
});

describe("a citation of a member", () => {
  const cited = {
    "m.ts": [
      "export class Subject {",
      "  field = 1;",
      "  constructor(private readonly given: number, plain: number) { void plain; }",
      "  run(): void {}",
      "  get size(): number { return 1; }",
      "  static make(): Subject { return new Subject(1, 2); }",
      "}",
      "export interface Shape { width: number; area(): number }",
      "export type Literal = { kind: string };",
      "export type Union = { a: 1 } | { b: 2 };",
      "export enum Mode { Fast, Slow }",
      "export function helper(): void {}",
      "export const table = { row: 1 };",
      "export interface Merged { one: number }",
      "export interface Merged { two: number }",
      "export const Mixed = { a: 1 };",
      "export type Mixed = { b: number };",
      "export type Both = { b: number };",
      "export const Both = { a: 1 };",
    ].join("\n"),
  };

  it("stands where the class, the interface, the object type or the enum holds the member, a constructor's parameter property among a class's (S4 of #564)", () => {
    const members = ["Subject.field", "Subject.constructor", "Subject.given", "Subject.run", "Subject.size", "Subject.make", "Shape.width", "Shape.area", "Literal.kind", "Mode.Fast", "Mode.Slow", "Merged.one", "Merged.two"];
    expect(judge({ "x.md": members.map((member) => `m.ts@${member}`).join("\n") }, cited)).toEqual([]);
  });

  it("names a member the class, the interface, the object type or the enum does not hold, and a constructor's plain parameter (S4 of #564)", () => {
    const missing = ["Subject.plain", "Subject.gone", "Shape.gone", "Literal.gone", "Mode.Gone", "Merged.three"];
    expect(judge({ "x.md": missing.map((member) => `m.ts@${member}`).join("\n") }, cited)).toEqual(
      missing.map((member, index) => {
        const [name, part] = member.split(".");
        return { path: "x.md", line: index + 1, citation: `m.ts@${member}`, why: `${name} at m.ts holds no member ${part}` };
      }),
    );
  });

  it("does not check a member of a function, a variable, a type that is no object type, or a name one of whose declarations, the first or a later one, holds no members (S4 of #564)", () => {
    expect(judge({ "x.md": "m.ts@helper.call m.ts@table.row m.ts@table.gone m.ts@Union.a m.ts@Mixed.c m.ts@Both.c\n" }, cited)).toEqual([]);
  });

  it("names the unit and not the member where the file does not declare the unit (S4 of #564)", () => {
    expect(judge({ "x.md": "m.ts@Gone.run\n" }, cited)).toEqual([{ path: "x.md", line: 1, citation: "m.ts@Gone.run", why: "no file at m.ts declares Gone" }]);
  });
});

describe("the path a citation names", () => {
  it("names a citation whose path no cited file has, with that reason (S5 of #564)", () => {
    const cited = { "apps/desktop/src/daemon/run.ts": "export const go = 1;\n" };
    expect(judge({ "x.md": "apps/desktop/src/daemon/walk.ts@go\nsrc/daemon/run.ts@go\n" }, cited)).toEqual([
      { path: "x.md", line: 1, citation: "apps/desktop/src/daemon/walk.ts@go", why: "no file read ends with apps/desktop/src/daemon/walk.ts" },
    ]);
  });

  it("reads a path as the whole path or the end of one after a `/`, and not as the end of a file's name (S5 of #564)", () => {
    const cited = { "src/remain.ts": "export const go = 1;\n" };
    expect(judge({ "x.md": "src/remain.ts@go remain.ts@go main.ts@go\n" }, cited)).toEqual([{ path: "x.md", line: 1, citation: "main.ts@go", why: "no file read ends with main.ts" }]);
  });

  it("drops a leading `./` or `../` of the path (S5 of #564)", () => {
    const cited = { "apps/desktop/scripts/layers.mjs": "export function filesByLayer() {}\n" };
    expect(judge({ "apps/desktop/test/x.ts": "// ./scripts/layers.mjs@filesByLayer ../scripts/layers.mjs@filesByLayer ../../desktop/scripts/layers.mjs@gone\n" }, cited)).toEqual([
      { path: "apps/desktop/test/x.ts", line: 1, citation: "../../desktop/scripts/layers.mjs@gone", why: "no file at desktop/scripts/layers.mjs declares gone" },
    ]);
  });

  it("stands where any of several files the path names declares the unit, and is named where none does (S6 of #564)", () => {
    const cited = { "one/main.ts": "export function start(): void {}\n", "two/main.ts": "export function stop(): void {}\n" };
    expect(judge({ "x.md": "main.ts@start main.ts@stop main.ts@pause\n" }, cited)).toEqual([{ path: "x.md", line: 1, citation: "main.ts@pause", why: "no file at main.ts declares pause" }]);
  });
});

describe("what is no citation", () => {
  it("reads neither a link to a heading, nor a unit of a `.py` or another file, nor a `#` with no path before it, nor a `#` with no name after it, nor a URL (S7 of #564)", () => {
    const text = [
      "[the layers](testing.md#the-layers) and docs/testing.md#the-layers",
      "pr-check/skills/code-review/scripts/chain_check.py#records",
      "config.json#Mode and #gone and `#gone` and issue #564",
      "x.ts# and x.ts#1 and https://github.com/o/r/blob/main/src/x.ts@L10",
    ].join("\n");
    expect(judge({ "x.md": text }, { "a.ts": "export const kept = 1;\n" })).toEqual([]);
  });
});

describe("the declarations a file holds", () => {
  it("reads the declarations of a `.mjs` and of a `.ts` file, each with a set of members only for a declaration that holds members, an abstract class's among them", () => {
    expect(declared("a.mjs", "/** @type {number} */\nexport const n = 1;\nexport class K { m() {} }\n")).toEqual(new Map<string, Set<string> | null>([["n", null], ["K", new Set(["m"])]]));
    expect(declared("a.ts", "export abstract class K { abstract m(): void }\ndeclare const d: number;\n")).toEqual(new Map<string, Set<string> | null>([["K", new Set(["m"])], ["d", null]]));
  });
});

describe("the files a run reads", () => {
  it("reads each text file of a place, a folder's at every depth and a place that is a file, and neither a file that holds a NUL byte nor a place that does not stand; of them a citation can name the `.ts`, `.mts` and `.mjs` files", () => {
    const top = mkdtempSync(join(tmpdir(), "owlery-citations-"));
    cleanups.push(() => rmSync(top, { recursive: true, force: true }));
    mkdirSync(join(top, "code", "deep"), { recursive: true });
    const files: Record<string, string> = {
      "code/a.ts": "export const a = 1;\n",
      "code/deep/b.md": "words\n",
      "code/deep/c.mts": "export const c = 1;\n",
      "code/deep/d.js": "export const d = 1;\n",
      "one.mjs": "export function one() {}\n",
      "outside.ts": "export const outside = 1;\n",
    };
    for (const [path, text] of Object.entries(files)) writeFileSync(join(top, path), text);
    writeFileSync(join(top, "code", "deep", "e.ts"), Buffer.from([0x61, 0x00, 0x62]));
    const texts = treeTexts(top, ["code", "one.mjs", "gone"]);
    const { "outside.ts": _outside, ...read } = files;
    expect(texts).toEqual(read);
    expect(Object.keys(citable(texts)).sort()).toEqual(["code/a.ts", "code/deep/c.mts", "one.mjs"]);
  });

  it("names no citation in the files at the places of `CASE_READS`, read from this repository's working tree (S9 of #564)", () => {
    for (const place of CASE_READS) ownPath(place, __filename);
    const texts = treeTexts(TOP, CASE_READS);
    expect(Object.keys(texts)).toEqual(expect.arrayContaining(["apps/desktop/test/citations.test.ts", "apps/desktop/vitest.config.mts"]));
    expect(stale(texts, citable(texts))).toEqual([]);
  });
});
