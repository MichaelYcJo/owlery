// layer: logic
// The maps of `scripts/suite-reads.mjs` against the calls of `ownPath` and
// `ownFile` in the suite. A change of the maps runs the files the listing
// names for them, and a test file is not named for a row of its own that the
// change took out, so its own call would refuse the reach only at the next run
// of every file. This file imports the maps, and `WALK_READERS` joins the
// suite's folder to it, so the listing names it for each change of the maps
// and of a module of the suite.
//
// It reads the text of every module under `apps/desktop/test` and runs none.
// A call that writes its place as a literal and gives `__filename` or
// `import.meta.filename` as its reader is held against the maps here, and so
// is a call that gives either to a function which hands its parameter on as
// the reader of a place it writes, as `pr-check-cases.ts#runsTheCheck` does.
// A module that computes the place or the reader, or uses either helper in
// any other way, stands among the readers of the maps themselves in
// `PATH_READERS`, so a change of the maps runs it and its own call refuses. A
// function that is its module's default export is one of these, since a caller
// gives it a name of its own.
// A test file that imports the maps at run time runs at each change of them
// too, and its calls are not read; an import of their types alone is dropped
// before a run and does not count.
import { readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { PATH_READERS, SUITE_READERS, WALK_READERS } from "../../../scripts/suite-reads.mjs";

/** The maps' own path from the repository's top. */
const MAPS = "scripts/suite-reads.mjs";

/** The module that declares the two helpers, whose own calls are none of a case's. */
const HELPERS = "apps/desktop/test/own-repository.ts";

type Helper = "ownFile" | "ownPath";
type Rows = Readonly<Record<string, readonly string[] | undefined>>;

/** A place `helper` is given for the reader at the argument `at` of a call. */
type Handed = { helper: Helper; place: string; at: number };

/** A place a module reaches through `helper`, or null where the module computes the place or the reader. */
type Reach = { helper: Helper; place: string } | null;

/** The two helpers' own calls: the place is the first argument, and the reader the second. */
const isHelper = (name: string): name is Helper => name === "ownFile" || name === "ownPath";

/** Whether `node` is the running module's own path. */
const isOwnFilename = (node: ts.Node | undefined, source: ts.SourceFile): boolean => node !== undefined && ["__filename", "import.meta.filename"].includes(node.getText(source));

/** The call `name` is the function of, or undefined. */
const callOf = (name: ts.Identifier): ts.CallExpression | undefined => (ts.isCallExpression(name.parent) && name.parent.expression === name ? name.parent : undefined);

/** The place a call of a helper writes as a literal, or undefined. */
function writtenPlace(call: ts.CallExpression): string | undefined {
  const [place] = call.arguments;
  return place !== undefined && ts.isStringLiteralLike(place) ? place.text : undefined;
}

/** Each identifier of `source` that `wanted` holds, but for one an import brings in under its own name. */
function identifiers(source: ts.SourceFile, wanted: (name: string) => boolean): ts.Identifier[] {
  const found: ts.Identifier[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node) && wanted(node.text) && !(ts.isImportSpecifier(node.parent) && node.parent.propertyName === undefined)) found.push(node);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** The function declaration right around `call`, with the place of the parameter that `call` hands on as its reader, or undefined where its reader is no parameter of one or the function is its module's default export, which a caller names as it likes. */
function handsOn(call: ts.CallExpression): { name: ts.Identifier; at: number } | undefined {
  const reader = call.arguments[1];
  let around: ts.Node = call.parent;
  while (!ts.isSourceFile(around) && !ts.isFunctionLike(around)) around = around.parent;
  if (reader === undefined || !ts.isIdentifier(reader) || !ts.isFunctionDeclaration(around) || around.name === undefined || around.modifiers?.some(({ kind }) => kind === ts.SyntaxKind.DefaultKeyword)) return undefined;
  const at = around.parameters.findIndex(({ name }) => ts.isIdentifier(name) && name.text === reader.text);
  return at === -1 ? undefined : { name: around.name, at };
}

/** Whether the module of `text` imports the maps once its types are dropped, so a change of them runs each test file that imports it. */
function importsMaps(text: string): boolean {
  if (!text.includes(MAPS)) return false;
  const { outputText } = ts.transpileModule(text, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.Latest } });
  return ts.createSourceFile("module.js", outputText, ts.ScriptTarget.Latest).statements.some((one) => ts.isImportDeclaration(one) && ts.isStringLiteral(one.moduleSpecifier) && one.moduleSpecifier.text.endsWith(`/${MAPS}`));
}

/** What each module of `texts`, by its path from the repository's top, reaches through the two helpers, but for the modules that import the maps. */
function reachesOf(texts: Readonly<Record<string, string>>): { file: string; reach: Reach }[] {
  const parsed = (names: readonly string[]): [string, ts.SourceFile][] =>
    Object.entries(texts)
      .filter(([file, text]) => file !== HELPERS && names.some((name) => text.includes(name)) && !importsMaps(text))
      .map(([file, text]) => [file, ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)]);
  /** The functions that hand a parameter on as the reader of a place they write, by their names, with their own names and the calls inside them, which are no reach by themselves. */
  const passes = new Map<string, Handed[]>();
  const inside = new Set<string>();
  const spot = (file: string, node: ts.Node): string => `${file}:${node.pos}`;
  for (const [file, source] of parsed(["ownFile", "ownPath"])) {
    for (const name of identifiers(source, isHelper)) {
      const call = callOf(name);
      const place = call && writtenPlace(call);
      const through = call && handsOn(call);
      if (place === undefined || through === undefined) continue;
      passes.set(through.name.text, [...(passes.get(through.name.text) ?? []), { helper: name.text as Helper, place, at: through.at }]);
      inside.add(spot(file, name)).add(spot(file, through.name));
    }
  }
  return parsed(["ownFile", "ownPath", ...passes.keys()]).flatMap(([file, source]) =>
    identifiers(source, (name) => isHelper(name) || passes.has(name))
      .filter((name) => !inside.has(spot(file, name)))
      .flatMap((name) => {
        const call = callOf(name);
        if (call === undefined) return [{ file, reach: null }];
        const own = isHelper(name.text) ? [{ helper: name.text, place: writtenPlace(call), at: 1 }] : (passes.get(name.text) ?? []);
        return own.map(({ helper, place, at }) => ({ file, reach: place !== undefined && isOwnFilename(call.arguments[at], source) ? { helper, place } : null }));
      }),
  );
}

/** One line for each module of `texts` that a map of `rows` should name and does not, once each. */
function unnamed(texts: Readonly<Record<string, string>>, rows: Readonly<Record<Helper, readonly Rows[]>>): string[] {
  const names = (helper: Helper, place: string, file: string): boolean => rows[helper].some((map) => map[place]?.includes(file));
  const lines = reachesOf(texts).flatMap(({ file, reach }) => {
    if (reach === null) return names("ownPath", MAPS, file) ? [] : [`${file} computes the place or the reader of a call of ownPath or ownFile: name it among the readers of ${MAPS} in PATH_READERS, so a change of the maps runs it.`];
    return names(reach.helper, reach.place, file) ? [] : [`${file} takes ${reach.place} from ${reach.helper}: name it among the readers of ${reach.place} in ${reach.helper === "ownFile" ? "SUITE_READERS" : "PATH_READERS"}, so a change of ${reach.place} runs it.`];
  });
  return [...new Set(lines)];
}

describe("the maps of `scripts/suite-reads.mjs`", () => {
  it("name each module of the suite that reaches a document or a place through `ownFile` or `ownPath` among its readers, and among their own readers each that computes the place or the reader (S5 of #2061)", () => {
    const modules = readdirSync(__dirname, { recursive: true, encoding: "utf8" }).filter((name) => /\.[cm]?[jt]s$/u.test(name));
    const texts = Object.fromEntries(modules.map((name) => [`apps/desktop/test/${name.split(sep).join("/")}`, readFileSync(join(__dirname, name), "utf8")]));
    expect(unnamed(texts, { ownFile: [SUITE_READERS], ownPath: [PATH_READERS, WALK_READERS] })).toEqual([]);
  });
});

describe("the reading of the suite's calls", () => {
  const imported = 'import { ownFile, ownPath } from "./own-repository";\n';
  const rows = (documents: Rows, places: Rows): Record<Helper, readonly Rows[]> => ({ ownFile: [documents], ownPath: [places] });
  /** The files `unnamed` names over `texts`, each written in the suite's folder, with the place it names. */
  const missing = (texts: Record<string, string>, held: Record<Helper, readonly Rows[]>): string[] =>
    unnamed(Object.fromEntries(Object.entries(texts).map(([name, text]) => [`apps/desktop/test/${name}`, text])), held).map((line) => /^apps\/desktop\/test\/(\S+) .*among the readers of (\S+) in/u.exec(line)?.slice(1).join(" ") ?? line);

  it("names a call of either helper whose place no row gives its file, by `__filename` or `import.meta.filename`, and none whose row stands, nor a call written inside a text", () => {
    const texts = {
      "a.test.ts": `${imported}ownPath("scripts/a.mjs", __filename);\nownFile("docs/a.md", __filename);\n`,
      "b.test.ts": `${imported}ownPath("scripts/a.mjs", import.meta.filename);\n`,
      "c.test.ts": 'const fixture = `ownPath("scripts/a.mjs", __filename)`;\n',
    };
    const a = "apps/desktop/test/a.test.ts";
    expect(missing(texts, rows({}, {}))).toEqual(["a.test.ts scripts/a.mjs", "a.test.ts docs/a.md", "b.test.ts scripts/a.mjs"]);
    // A row of the other map is none of the call's.
    expect(missing(texts, rows({ "scripts/a.mjs": [a] }, { "docs/a.md": [a], "scripts/a.mjs": ["apps/desktop/test/b.test.ts"] }))).toEqual(["a.test.ts scripts/a.mjs", "a.test.ts docs/a.md"]);
    expect(missing(texts, rows({ "docs/a.md": [a] }, { "scripts/a.mjs": [a, "apps/desktop/test/b.test.ts"] }))).toEqual([]);
  });

  it("names among the maps' own readers a module that computes the place or the reader, or uses a helper under another name or as a value, and none that a row of theirs names or that imports the maps", () => {
    const texts = {
      "place.test.ts": `${imported}for (const place of PLACES) ownPath(place, __filename);\n`,
      "reader.ts": `${imported}export const reach = (reader: string) => ownPath("scripts/a.mjs", reader);\n`,
      "renamed.test.ts": 'import { ownPath as reach } from "./own-repository";\nreach("scripts/a.mjs", __filename);\n',
      "value.test.ts": `${imported}(document ? ownFile : ownPath)("scripts/a.mjs", __filename);\n`,
      "maps.test.ts": `import { PATH_READERS } from "../../../scripts/suite-reads.mjs";\n${imported}for (const place of Object.keys(PATH_READERS)) ownPath(place, __filename);\n`,
      "types.test.ts": `import type { PATH_READERS } from "../../../scripts/suite-reads.mjs";\n${imported}ownPath(place, __filename);\n`,
      "inline.test.ts": `import { type PATH_READERS } from "../../../scripts/suite-reads.mjs";\n${imported}ownPath(place, __filename);\n`,
      "typeof.test.ts": `import { PATH_READERS } from "../../../scripts/suite-reads.mjs";\ntype Maps = typeof PATH_READERS;\n${imported}ownPath(place, __filename);\n`,
      // A caller of a default export names it as it likes, so the module that hands its reader on is named itself.
      "default.ts": `${imported}export default function runs(reader: string): void {\n  ownPath("scripts/a.mjs", reader);\n}\n`,
      "caller.test.ts": 'import other from "./default";\nother(__filename);\n',
    };
    const computing = ["place.test.ts", "reader.ts", "renamed.test.ts", "value.test.ts", "types.test.ts", "inline.test.ts", "typeof.test.ts", "default.ts"];
    expect(missing(texts, rows({}, {}))).toEqual(computing.map((name) => `${name} ${MAPS}`));
    expect(missing(texts, rows({}, { [MAPS]: computing.map((name) => `apps/desktop/test/${name}`) }))).toEqual([]);
  });

  it("reads a call that gives its own file to a function which hands it on as the reader of a place the function writes, and names a caller that gives it another", () => {
    const texts = {
      "cases.ts": `${imported}export function runs(times: number, reader: string): void {\n  ownPath("pr-check", reader);\n}\n`,
      "held.test.ts": 'import { runs } from "./cases";\nruns(1, __filename);\n',
      "left.test.ts": 'import { runs } from "./cases";\nruns(1, __filename);\n',
      "other.test.ts": 'import { runs } from "./cases";\nruns(1, OTHER);\n',
    };
    expect(missing(texts, rows({}, { "pr-check": ["apps/desktop/test/held.test.ts"] }))).toEqual(["left.test.ts pr-check", `other.test.ts ${MAPS}`]);
  });
});
