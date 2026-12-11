// layer: logic
// The lister `apps/desktop/scripts/case-candidates.mjs`, which prints the
// suite's candidates for a dead, a useless and a duplicated case by four
// methods and decides nothing (issue #1156). The cases hand `candidates`
// texts of their own, by their paths from a top that stands nowhere, and run
// `main` over a folder of their own; one case runs `main` over this
// repository's own suite, which it reaches through `ownPath`.
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { candidates, IMPORTERS, main, newCandidates, wordsOf } from "../scripts/case-candidates.mjs";
import { ownPath } from "./own-repository";

/** The lines `candidates` gives for `texts`, each a file's text by its path from the top, of the method `method` alone where one is given. */
function listed(texts: Record<string, string>, method?: string): string[] {
  const { lines, unparsed } = candidates(texts);
  expect(unparsed).toEqual([]);
  return lines.filter((line) => method === undefined || line.startsWith(`${method}\t`));
}

/** The text of a file of `lines`, each its own line. */
const text = (...lines: string[]): string => `${lines.join("\n")}\n`;

describe("the candidates the lister prints", () => {
  it("prints as `gated` each case and each group a chain gates, by an alias or through vitest whole, with the gate's text through the gate, and no case under no gate nor a call vitest does not give", () => {
    const texts = {
      "apps/desktop/test/a.test.ts": text(
        'import { bench, describe, expect, it, test as check } from "vitest";',
        'import * as v from "vitest";',
        'it.skipIf(process.platform !== "darwin")("on macOS alone", () => { expect(1).toBe(1); });',
        'describe.runIf(ON)("a group run where ON", () => {',
        '  it("under the group", () => { expect(1).toBe(1); });',
        "});",
        'check.skip("skipped by its alias", () => { expect(1).toBe(1); });',
        'it.todo("written later");',
        'it.only("alone", () => { expect(1).toBe(1); });',
        'v.it.fails("through vitest whole", () => { expect(1).toBe(2); });',
        'it.skipIf(OFF).each([1, 2])("each %i", (n) => { expect(n).toBe(n); });',
        'it("runs", () => { expect(1).toBe(1); });',
        'other.skip("not vitest\'s", () => undefined);',
        'it.each([1])("each, ungated %i", (n) => { expect(n).toBe(n); });',
        'it.skip.each([3])("skipped each %i", (n) => { expect(n).toBe(n); });',
        'bench.skip("a bench", () => undefined);',
        'v.bench.skip("a bench through vitest whole", () => undefined);',
        "it.skip();",
      ),
    };
    expect(listed(texts, "gated")).toEqual([
      "gated\tapps/desktop/test/a.test.ts:10\tthrough vitest whole\tv.it.fails",
      "gated\tapps/desktop/test/a.test.ts:11\teach %i\tit.skipIf(OFF)",
      "gated\tapps/desktop/test/a.test.ts:15\tskipped each %i\tit.skip",
      'gated\tapps/desktop/test/a.test.ts:3\ton macOS alone\tit.skipIf(process.platform !== "darwin")',
      "gated\tapps/desktop/test/a.test.ts:4\ta group run where ON\tdescribe.runIf(ON)",
      "gated\tapps/desktop/test/a.test.ts:7\tskipped by its alias\tcheck.skip",
      "gated\tapps/desktop/test/a.test.ts:8\twritten later\tit.todo",
      "gated\tapps/desktop/test/a.test.ts:9\talone\tit.only",
    ]);
  });

  it("prints as `unreached` each export of a helper no other file takes, and none that a test file, a script, a tool or the configuration takes by its name, by `*`, by `import()`, by `require()` or by a type's `import()`, nor any export of a test file", () => {
    const texts = {
      "apps/desktop/test/helper.ts": text(
        "export const USED = 1;",
        "export function unused(): void {}",
        "export const { kept, dropped: _dropped } = OBJECT;",
        "export type Shape = { a: number };",
        "export default function setup(): void {}",
        "const local = 2;",
        "export { local as renamed };",
        "export class Unused {}",
        "export interface Typed { a: number }",
        "const hidden = 3;",
        "export const [first, , second] = LIST;",
      ),
      "apps/desktop/test/whole.ts": text("export const WHOLE = 1;"),
      "apps/desktop/test/by-default.ts": text("export default 1;"),
      "apps/desktop/test/assigned.ts": text("export default { a: 1 };"),
      "apps/desktop/test/module.mts": text("export const MODULE = 1;"),
      "apps/desktop/test/typed-import.ts": text("export const TYPED_IMPORT = 1;"),
      "apps/desktop/test/vitest.ts": text("export const SHADOW = 1;"),
      "apps/desktop/test/dynamic.ts": text("export const DYNAMIC = 1;"),
      "apps/desktop/test/required.ts": text("export const REQUIRED = 1;"),
      "apps/desktop/test/by-script.ts": text("export const SCRIPTED = 1;"),
      "apps/desktop/test/by-tool.ts": text("export const TOOLED = 1;"),
      "apps/desktop/test/by-config.ts": text("export const CONFIGURED = 1;"),
      "apps/desktop/test/again.ts": text('export { kept as again } from "./helper";'),
      "apps/desktop/test/every.ts": text('export * from "./typed";'),
      "apps/desktop/test/typed.ts": text("export const EVERY = 1;"),
      "apps/desktop/test/self.ts": text('import { SELF } from "./self";', "export const SELF = 1;"),
      "apps/desktop/test/b.test.ts": text(
        'import { USED as used, type Shape } from "./helper";',
        'import type { Typed } from "./helper.ts";',
        'import * as whole from "./whole";',
        'import byDefault from "./by-default";',
        'import { MODULE } from "./module.mjs";',
        'import { SHADOW } from "vitest";',
        'const required = require("./required.js");',
        'type Imported = typeof import("./typed-import");',
        'it("x", async () => { await import("./dynamic"); });',
        "export const FROM_A_TEST = 1;",
      ),
      "apps/desktop/scripts/s.mjs": text('import { SCRIPTED } from "../test/by-script.ts";'),
      "scripts/t.mjs": text('import { TOOLED } from "../apps/desktop/test/by-tool.ts";'),
      "apps/desktop/vitest.config.mts": text('import { CONFIGURED } from "./test/by-config";', 'import "./test/every";'),
    };
    expect(listed(texts, "unreached")).toEqual([
      "unreached\texport\tapps/desktop/test/again.ts:1\tagain",
      "unreached\texport\tapps/desktop/test/assigned.ts:1\tdefault",
      "unreached\texport\tapps/desktop/test/helper.ts:11\tfirst",
      "unreached\texport\tapps/desktop/test/helper.ts:11\tsecond",
      "unreached\texport\tapps/desktop/test/helper.ts:2\tunused",
      "unreached\texport\tapps/desktop/test/helper.ts:3\t_dropped",
      "unreached\texport\tapps/desktop/test/helper.ts:5\tdefault",
      "unreached\texport\tapps/desktop/test/helper.ts:7\trenamed",
      "unreached\texport\tapps/desktop/test/helper.ts:8\tUnused",
      "unreached\texport\tapps/desktop/test/self.ts:2\tSELF",
      "unreached\texport\tapps/desktop/test/vitest.ts:1\tSHADOW",
      "unreached\tfile\tapps/desktop/test/b.test.ts",
    ]);
  });

  it("prints as `unreached` each test file whose imports, through the helpers and around a cycle, reach no file outside the suite's folder and no call of `ownPath` or `ownFile`", () => {
    const texts = {
      "apps/desktop/test/alone.test.ts": text('import { readFileSync } from "node:fs";', 'import { it } from "vitest";', 'import { A } from "./cycle-a";', 'import "./fixtures/stand-in.mjs";'),
      "apps/desktop/test/cycle-a.ts": text('import { B } from "./cycle-b";', "export const A = B;"),
      "apps/desktop/test/cycle-b.ts": text('import { A } from "./cycle-a";', "export const B = 1;", "export const C = A;"),
      "apps/desktop/test/code.test.ts": text('import { run } from "../src/run";'),
      "apps/desktop/test/through.test.ts": text('import { OUTER } from "./outer";'),
      "apps/desktop/test/outer.ts": text('export { run as OUTER } from "../src/run";'),
      "apps/desktop/test/owned.test.ts": text('import { PLACE } from "./reacher";'),
      "apps/desktop/test/reacher.ts": text('import { ownPath } from "./own-repository";', 'export const PLACE = ownPath("scripts", __filename);'),
      "apps/desktop/test/direct.test.ts": text('import { ownFile } from "./own-repository";', 'const read = ownFile("docs/testing.md", __filename);'),
      "apps/desktop/test/own-repository.ts": text("export function ownPath(): void {}", "export function ownFile(): void {}"),
      "apps/desktop/test/named.test.ts": text('import { ownPathOf } from "./elsewhere";', 'import { ownPath } from "./own-repository";', "const at = { ownPath: 1 }.ownPath;", "const label = ownPath.name;", "ownPathOf();"),
      "apps/desktop/test/elsewhere.ts": text("export function ownPathOf(): void {}"),
    };
    expect(listed(texts, "unreached\tfile")).toEqual(["unreached\tfile\tapps/desktop/test/alone.test.ts", "unreached\tfile\tapps/desktop/test/named.test.ts"]);
  });

  it("reads a test file as reaching a file outside the suite's folder through a helper cycle, whichever of its two sides a test file imports first", () => {
    const texts = {
      "apps/desktop/test/cycle-a.ts": text('import "./cycle-b";', 'import { run } from "../src/run";', "run();"),
      "apps/desktop/test/cycle-b.ts": text('import "./cycle-a";'),
      "apps/desktop/test/a-first.test.ts": text('import "./cycle-a";'),
      "apps/desktop/test/b-second.test.ts": text('import "./cycle-b";'),
      "apps/desktop/test/lonely.test.ts": text("const unread = 1;"),
    };
    expect(listed(texts, "unreached")).toEqual(["unreached\tfile\tapps/desktop/test/lonely.test.ts"]);
  });

  it("prints as `unasserted` each case, a `.each` site once, whose body calls nothing that starts at `expect` or `assert`, and no group, and no case written with no body at its call", () => {
    const texts = {
      "apps/desktop/test/a.test.ts": text(
        'import { assert, describe, expect, it } from "vitest";',
        'it("asserts nothing", () => { run(); });',
        'it("expects", () => { expect(run()).toBe(1); });',
        'it("expects softly", () => { expect.soft(run()).toBe(1); });',
        'it("asserts", () => { assert.equal(run(), 1); });',
        'it("expects in a callback", async () => { await Promise.all([1].map(async (n) => { expect(n).toBe(1); })); });',
        'it("names expect and calls it not", () => { const e = expect; run(e); });',
        'it("has its body elsewhere", run);',
        'it.each([1, 2])("each %i", (n) => { run(n); });',
        'it("is an expression", () => run());',
        'describe("a group of nothing", () => { it.todo("later"); });',
        'it("is a function", function () { run(); });',
        "it.each`n\n${1}`(\"tagged each $n\", () => { run(); });",
      ),
    };
    expect(listed(texts, "unasserted")).toEqual([
      "unasserted\tapps/desktop/test/a.test.ts:10\tis an expression",
      "unasserted\tapps/desktop/test/a.test.ts:12\tis a function",
      "unasserted\tapps/desktop/test/a.test.ts:13\ttagged each $n",
      "unasserted\tapps/desktop/test/a.test.ts:2\tasserts nothing",
      "unasserted\tapps/desktop/test/a.test.ts:7\tnames expect and calls it not",
      "unasserted\tapps/desktop/test/a.test.ts:9\teach %i",
    ]);
  });

  it("prints as `paired` by `bodies` each group of cases, in one file or two, whose bodies hold the same tokens once each name and each literal is set aside, with the count of tokens, and no group of one", () => {
    const texts = {
      "apps/desktop/test/a.test.ts": text(
        'import { expect, it } from "vitest";',
        'it("adds one to two", () => { expect(add(1, 2)).toBe(3); });',
        'it("joins the words", () => { expect(join("a", "b")).toBe("ab"); });',
        'it("is false of true", () => { expect(flag(true, null)).toBe(false); });',
        'it("adds through a template", () => { expect(add(`${one}`, 2)).toBe(3); });',
        'it("adds and negates", () => { expect(add(1, 2)).not.toBe(3); });',
        'it("reads a private field", () => { expect(this.#a).toBe(read()); });',
        'it("reads another private field", () => { expect(this.#b).toBe(read()); });',
        "/** A comment the tokens leave out. */",
        'it("adds two to three", () => { /** set aside */ expect(add(2, 3)).toBe(5); });',
        'it("says one", () => { expect(say(`a ${one} b`)).toBe("x"); });',
        'it("says two", () => { expect(say(`c ${two} d`)).toBe("y"); });',
      ),
      "apps/desktop/test/b.test.ts": text('import { expect, it } from "vitest";', 'it("sums in another file", () => { expect(sum(4, 5)).toBe(9); });'),
    };
    expect(listed(texts, "paired")).toEqual([
      "paired\tbodies\t16 tokens\tapps/desktop/test/a.test.ts:7\treads a private field\tapps/desktop/test/a.test.ts:8\treads another private field",
      "paired\tbodies\t17 tokens\tapps/desktop/test/a.test.ts:11\tsays one\tapps/desktop/test/a.test.ts:12\tsays two",
      "paired\tbodies\t17 tokens\tapps/desktop/test/a.test.ts:2\tadds one to two\tapps/desktop/test/a.test.ts:3\tjoins the words\tapps/desktop/test/a.test.ts:4\tis false of true\tapps/desktop/test/a.test.ts:10\tadds two to three\tapps/desktop/test/b.test.ts:2\tsums in another file",
    ]);
  });

  it("prints as `paired` by `titles` each pair of cases whose titles are equal, or hold four words or more and share seven tenths of their words or more, as the words both hold over the words either holds", () => {
    const texts = {
      "apps/desktop/test/a.test.ts": text(
        'import { expect, it } from "vitest";',
        'it("reads the record of the run and names its file", () => { expect(1).toBe(1); });',
        'it("works", () => { expect(2).toBe(2); });',
        'it("alpha bravo charlie delta echo foxtrot golf hotel", () => { expect(3).toBe(3); });',
        'it("alpha bravo charlie delta echo foxtrot kilo lima mike", () => { expect(4).toBe(4); });',
        'it("reads the run", () => { expect(5).toBe(5); });',
        'it("Reads THE run", () => { expect(6).toBe(6); });',
        'it("names the case of each title twice", () => { expect(11).toBe(11); });',
      ),
      "apps/desktop/test/b.test.ts": text(
        'import { expect, it } from "vitest";',
        'it("reads the record of the run, and names its folder", () => { expect(7).toBe(7); });',
        'it("works", () => { expect(8).toBe(8); });',
        'it("india juliet golf foxtrot echo delta charlie bravo alpha", () => { expect(9).toBe(9); });',
        'it("reads the record of the run and names nothing at all", () => { expect(10).toBe(10); });',
        'it("names the case of each title twice", () => { expect(12).toBe(12); });',
      ),
    };
    expect(listed(texts, "paired\ttitles")).toEqual([
      "paired\ttitles\t7/10\tapps/desktop/test/a.test.ts:4\talpha bravo charlie delta echo foxtrot golf hotel\tapps/desktop/test/b.test.ts:4\tindia juliet golf foxtrot echo delta charlie bravo alpha",
      "paired\ttitles\t7/9\tapps/desktop/test/a.test.ts:2\treads the record of the run and names its file\tapps/desktop/test/b.test.ts:2\treads the record of the run, and names its folder",
      "paired\ttitles\tequal\tapps/desktop/test/a.test.ts:3\tworks\tapps/desktop/test/b.test.ts:3\tworks",
      "paired\ttitles\tequal\tapps/desktop/test/a.test.ts:8\tnames the case of each title twice\tapps/desktop/test/b.test.ts:6\tnames the case of each title twice",
    ]);
  });

  it("cuts a title into its runs of letters and digits, in lower case and of three characters or more, each once", () => {
    expect([...wordsOf("Reads the `record`, and a run's record: 2 of 300 runs")]).toEqual(["reads", "the", "record", "and", "run", "300", "runs"]);
    expect([...wordsOf("기록을 읽고 run을 쓴다")]).toEqual(["기록을", "run을"]);
  });

  it("prints the same lines, sorted, for one tree read twice, and a candidate of each method from one tree", () => {
    const texts = {
      "apps/desktop/test/helper.ts": text("export const UNUSED = 1;"),
      "apps/desktop/test/a.test.ts": text(
        'import { expect, it } from "vitest";',
        'import { run } from "../src/run";',
        'it.skip("is skipped", () => { expect(run()).toBe(1); });',
        'it("asserts nothing at all in the first case here", () => { run(); });',
        'it("asserts nothing at all in the first case there", () => { run(); });',
      ),
    };
    const once = listed(texts);
    expect(once).toEqual(listed(texts));
    expect(once).toEqual([...once].sort());
    expect(once.map((line) => line.split("\t").slice(0, 2).join("\t"))).toEqual(["gated\tapps/desktop/test/a.test.ts:3", "paired\tbodies", "paired\ttitles", "unasserted\tapps/desktop/test/a.test.ts:4", "unasserted\tapps/desktop/test/a.test.ts:5", "unreached\texport"]);
  });

  it("names a case whose title is no literal by the title's source text, and a title of several lines on one", () => {
    const texts = {
      "apps/desktop/test/a.test.ts": text('import { it } from "vitest";', "it(TITLE, () => { run(); });", "it(`with ${what}`, () => { run(); });", 'it("two\\nlines\\tand a tab", () => { run(); });', "it(`plain`, () => { run(); });"),
    };
    expect(listed(texts, "unasserted")).toEqual([
      "unasserted\tapps/desktop/test/a.test.ts:2\tTITLE",
      "unasserted\tapps/desktop/test/a.test.ts:3\t`with ${what}`",
      "unasserted\tapps/desktop/test/a.test.ts:4\ttwo lines and a tab",
      "unasserted\tapps/desktop/test/a.test.ts:5\tplain",
    ]);
  });
});

describe("the candidates a change adds", () => {
  const before = {
    "apps/desktop/test/old.test.ts": text(
      'import { it } from "vitest";',
      'import { run } from "../src/run";',
      'it.skip("was gated", () => { expect(1).toBe(1); });',
      'it("pairs with a case a change adds", () => { run(1); expect(1).toBe(1); });',
      'it("asserts nothing as it stood", () => { run(); });',
      'it("asserts nothing and changes", () => { run(); });',
      'it("an equal title", () => { run(1); expect(1).toBe(1); });',
    ),
    "apps/desktop/test/helper.ts": text("export const KEPT = 1;", "export const CHANGED = 1;"),
    "apps/desktop/test/moved.test.ts": text("const lonely = 1;"),
    "apps/desktop/test/edited.test.ts": text("const unread = 1;"),
  };

  it("prints only the lines that name a case, a gated site, an export or a test file that does not stand in the same file with the same title and text, and none for what stood", () => {
    expect(newCandidates(before, before)).toEqual({ lines: [], unparsed: [] });
    const now = {
      ...before,
      "apps/desktop/test/old.test.ts": text(
        'import { it } from "vitest";',
        'import { run } from "../src/run";',
        "// a line added above moves each case down",
        'it.skip("was gated", () => { expect(1).toBe(1); });',
        'it("pairs with a case a change adds", () => { run(1); expect(1).toBe(1); });',
        'it("asserts nothing as it stood", () => { run(); });',
        'it("asserts nothing and changes", () => { run(2); });',
        'it("an equal title", () => { run(1); expect(1).toBe(1); });',
        'it("an equal title", () => { expect(run(2)).toBe(2); });',
        'it("a case a change adds, pairing with one that stood", () => { run(1); expect(1).toBe(1); });',
        'it.todo("written later");',
      ),
      "apps/desktop/test/helper.ts": text("export const KEPT = 1;", "export const CHANGED = 2;", "export const ADDED = 1;"),
      "apps/desktop/test/renamed.test.ts": before["apps/desktop/test/moved.test.ts"],
      "apps/desktop/test/edited.test.ts": text("const unread = 2;"),
      "apps/desktop/test/a-first.test.ts": text('import { it } from "vitest";', 'import { run } from "../src/run";', 'it("pairs with a case a change adds too", () => { run(3, 4); expect(3).toBe(3); });'),
    };
    expect(newCandidates(now, before)).toEqual({
      lines: [
        "gated\tapps/desktop/test/old.test.ts:11\twritten later\tit.todo",
        "paired\tbodies\t17 tokens\tapps/desktop/test/old.test.ts:5\tpairs with a case a change adds\tapps/desktop/test/old.test.ts:8\tan equal title\tapps/desktop/test/old.test.ts:10\ta case a change adds, pairing with one that stood",
        "paired\ttitles\t5/6\tapps/desktop/test/a-first.test.ts:3\tpairs with a case a change adds too\tapps/desktop/test/old.test.ts:5\tpairs with a case a change adds",
        "paired\ttitles\tequal\tapps/desktop/test/old.test.ts:8\tan equal title\tapps/desktop/test/old.test.ts:9\tan equal title",
        "unasserted\tapps/desktop/test/old.test.ts:7\tasserts nothing and changes",
        "unreached\texport\tapps/desktop/test/helper.ts:2\tCHANGED",
        "unreached\texport\tapps/desktop/test/helper.ts:3\tADDED",
        "unreached\tfile\tapps/desktop/test/edited.test.ts",
        "unreached\tfile\tapps/desktop/test/renamed.test.ts",
      ],
      unparsed: [],
    });
  });

  it("prints a case copied within its file, a second copy of what the merge base holds once, and not the copy the merge base holds as well, nor a case of the same title and another text that stood below where the change adds", () => {
    const one = text('import { it } from "vitest";', 'import "../src/run";', 'it("the same", () => { expect(1).toBe(1); });');
    const two = text('import { it } from "vitest";', 'import "../src/run";', 'it("the same", () => { expect(1).toBe(1); });', 'it("the same", () => { expect(1).toBe(1); });');
    const file = "apps/desktop/test/copy.test.ts";
    expect(newCandidates({ [file]: two }, { [file]: one }).lines).toEqual([`paired\tbodies\t12 tokens\t${file}:3\tthe same\t${file}:4\tthe same`, `paired\ttitles\tequal\t${file}:3\tthe same\t${file}:4\tthe same`]);
    expect(newCandidates({ [file]: two }, { [file]: two }).lines).toEqual([]);
    const skipped = text('import { it } from "vitest";', 'import "../src/run";', 'it.skip("the same", () => { expect(1).toBe(1); });');
    const other = text('import { it } from "vitest";', 'import "../src/run";', 'it("the same", () => { expect(2).toBe(2); });', 'it.skip("the same", () => { expect(1).toBe(1); });');
    expect(newCandidates({ [file]: other }, { [file]: skipped }).lines).toEqual([`paired\tbodies\t12 tokens\t${file}:3\tthe same\t${file}:4\tthe same`, `paired\ttitles\tequal\t${file}:3\tthe same\t${file}:4\tthe same`]);
  });

  it("prints no line for an export that stood at the merge base, whose last importer the change removes", () => {
    const helper = { "apps/desktop/test/helper.ts": text("export const USED = 1;") };
    const importer = { "apps/desktop/test/user.test.ts": text('import { USED } from "./helper";', "const used = USED;") };
    expect(candidates({ ...helper }).lines).toEqual(["unreached\texport\tapps/desktop/test/helper.ts:1\tUSED"]);
    expect(newCandidates({ ...helper }, { ...helper, ...importer }).lines).toEqual([]);
  });

  it("names the paths whose parse gives a syntax error at the merge base or now, and prints no line", () => {
    const broken = { ...before, "apps/desktop/test/broken.ts": "const = ;\n" };
    expect(newCandidates(before, broken)).toEqual({ lines: [], unparsed: ["apps/desktop/test/broken.ts"] });
    expect(newCandidates(broken, before)).toEqual({ lines: [], unparsed: ["apps/desktop/test/broken.ts"] });
    expect(newCandidates(broken, broken)).toEqual({ lines: [], unparsed: ["apps/desktop/test/broken.ts"] });
  });
});

describe("the command", () => {
  const cleanups: (() => void)[] = [];
  afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  /** A folder holding `files`, each by its path from the folder, with the places the command reads beside the suite's folder. */
  function tree(files: Record<string, string>): string {
    const top = mkdtempSync(join(tmpdir(), "owlery-case-candidates-"));
    cleanups.push(() => rmSync(top, { recursive: true, force: true }));
    for (const folder of ["apps/desktop/test", "apps/desktop/scripts", "scripts"]) mkdirSync(join(top, folder), { recursive: true });
    for (const [path, written] of Object.entries({ "apps/desktop/vitest.config.mts": "export default {};\n", ...files })) {
      mkdirSync(dirname(join(top, path)), { recursive: true });
      writeFileSync(join(top, path), written);
    }
    return top;
  }

  /** What `main` printed over `top`, and its exit code. */
  function ran(top: string): { code: number; out: string; err: string } {
    let out = "";
    let err = "";
    const code = main(
      top,
      (said: string) => void (out += said),
      (said: string) => void (err += said),
    );
    return { code, out, err };
  }

  const FILES = {
    "apps/desktop/test/a.test.ts": text('import { it } from "vitest";', 'import { run } from "../src/run";', 'it("asserts nothing", () => { run(); });'),
    "apps/desktop/test/fixtures/project/b.test.ts": text('import { it } from "vitest";', 'it("a fixture\'s case", () => undefined);'),
    "apps/desktop/test/fixtures/stand-in.mjs": "export const STAND_IN = 1;\n",
    "apps/desktop/test/notes.json": '{ "not": "code" }\n',
    "apps/desktop/scripts/s.mjs": 'import { USED } from "../test/helper.ts";\n',
    "apps/desktop/test/helper.ts": "export const USED = 1;\n",
  };

  it("reads the suite's folder outside `fixtures/`, its files of code alone, with the importers beside it, prints a line for each candidate, and exits 0", () => {
    expect(ran(tree(FILES))).toEqual({ code: 0, out: "unasserted\tapps/desktop/test/a.test.ts:3\tasserts nothing\n", err: "" });
  });

  it("prints nothing and exits 0 over a folder that holds no test file", () => {
    expect(ran(tree({}))).toEqual({ code: 0, out: "", err: "" });
  });

  it("names on its error stream each file whose parse gives a syntax error, prints no candidate, and exits 1", () => {
    expect(ran(tree({ ...FILES, "apps/desktop/test/broken.ts": "const = ;\n", "scripts/broken.mjs": "export {\n" }))).toEqual({
      code: 1,
      out: "",
      err: "apps/desktop/test/broken.ts does not parse, so no candidate is listed.\nscripts/broken.mjs does not parse, so no candidate is listed.\n",
    });
  });

  it("names a place it cannot read on its error stream, prints nothing, and exits 1", () => {
    const top = tree(FILES);
    rmSync(join(top, "scripts"), { recursive: true });
    expect(ran(top)).toEqual({ code: 1, out: "", err: `The suite's files could not be read, so no candidate is listed: ENOENT: no such file or directory, stat '${join(top, "scripts")}'\n` });
  });

  it("exits 0 over this repository's own suite, and each line it prints holds a method's form and names files that stand", () => {
    for (const place of IMPORTERS) ownPath(place, __filename);
    const top = join(__dirname, "..", "..", "..");
    const { code, out, err } = ran(top);
    expect({ code, err }).toEqual({ code: 0, err: "" });
    const lines = out.split("\n");
    expect(lines.pop()).toBe("");
    expect(lines.length).toBeGreaterThan(0);
    const site = String.raw`(apps/desktop/test/[^\t]+):\d+\t[^\t]*`;
    const forms = [
      new RegExp(String.raw`^gated\t${site}\t[^\t]+$`, "u"),
      new RegExp(String.raw`^unreached\texport\t(apps/desktop/test/[^\t]+):\d+\t[^\t]+$`, "u"),
      /^unreached\tfile\t(apps\/desktop\/test\/[^\t]+\.test\.ts)$/u,
      new RegExp(String.raw`^unasserted\t${site}$`, "u"),
      new RegExp(String.raw`^paired\tbodies\t\d+ tokens(?:\t${site}){2,}$`, "u"),
      new RegExp(String.raw`^paired\ttitles\t(?:equal|\d+/\d+)\t${site}\t${site}$`, "u"),
    ];
    for (const line of lines) {
      expect(forms.some((form) => form.test(line)), line).toBe(true);
      for (const path of line.split("\t").flatMap((field) => /^apps\/desktop\/test\/[^:]+/u.exec(field) ?? [])) expect(existsSync(join(top, path)), line).toBe(true);
    }
  });
});
