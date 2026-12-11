// The candidates for a dead, a useless or a duplicated case of the suite,
// run at the repository's top (issue #1156):
//
//   node apps/desktop/scripts/case-candidates.mjs
//
// It reads the text of each file of code under `apps/desktop/test`, outside
// `apps/desktop/test/fixtures/`, whose files are input a case hands a run,
// with the `typescript` package's parser, and for the imports of the
// helpers' exports also each file of code under `apps/desktop/scripts` and
// `scripts`, and `apps/desktop/vitest.config.mts`. A case is a call of `it`
// or `test` that a file imports from vitest, through any chain such as
// `.each` or `.skipIf()`, in a test file or a helper, and a `.each` site is
// one case, at its site. It prints one line for each candidate, its fields
// apart by tabs, each case as its file's path from the top with its line and
// its title, a title that is no literal as its source text, and each field
// with its whitespace collapsed. The lines are sorted by their UTF-16 code
// units. The methods:
//
// - `gated`: each case and each group (`describe`, `suite`) whose chain holds
//   one of `GATES`, as `gated`, the case or the group, and the gate's text
//   from the chain's start through the gate.
// - `unreached`: each export of a helper that no other file it reads imports
//   by its name, by `*`, by a dynamic `import()` or by `require()`, as
//   `unreached`, `export`, the helper with the export's line, and its name;
//   and each test file whose imports, followed through the helpers, reach no
//   file outside `apps/desktop/test`, and from which no call of `ownPath` or
//   `ownFile` is reached, as `unreached`, `file` and its path.
// - `unasserted`: each case whose body calls nothing whose chain starts at
//   `expect` or `assert`, as `unasserted` and the case.
// - `paired`: each group of cases whose bodies hold the same tokens in the
//   same order once each name and each literal is set aside, as `paired`,
//   `bodies`, the count of tokens and each case of the group; and each pair
//   of cases whose titles are equal, or whose titles of `FEWEST_WORDS` words
//   or more share `SHARE` of their words or more, counted as the words both
//   hold over the words either holds, as `paired`, `titles`, `equal` or the
//   two counts as `<both>/<either>`, and the two cases. A title's words are
//   its runs of letters and digits, in lower case, of `SHORTEST_WORD`
//   characters or more. Every case is compared against every other.
//
// It decides nothing and blocks no run: whether a case can fail and whether
// two cases hold one fact are meaning, which a reader judges. It exits 0
// whatever it printed, and 1, printing no candidate, where a file it reads
// cannot be read or a file's parse gives a syntax error, after naming the
// file on its error stream.
//
//   node apps/desktop/scripts/case-candidates.mjs --new <base>
//
// prints only the lines that name a case, a gated site, an export or a test
// file that does not stand at the merge base of `HEAD` and `<base>`, in the
// same file with the same title or name and the same text, where a group's
// text is its gate's, and as many copies of it as the file held: the lines of
// what a change adds or changes. A pair or a group is printed where one of
// its cases is such a case, and a file renamed since the merge base reads as
// new. Where git does not know `<base>`, or the folder is no repository, or
// `<base>` names no commit, or `HEAD` and `<base>` share no merge base, it
// names the ref on its error stream, and where the files of the merge base
// cannot be read it names the merge base and git's message, prints no
// candidate and exits 1, each with a sentence of its own. The cases stand in
// `apps/desktop/test/case-candidates.test.ts` and
// `apps/desktop/test/case-candidates-new.test.ts`.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

/** The folder whose cases and helpers the command lists. */
export const TEST = "apps/desktop/test";

/** The folder under `TEST` the command does not read: stand-ins, scripts and projects a case hands a run. */
export const FIXTURES = "apps/desktop/test/fixtures";

/** The folders and the file, beside `TEST`, whose imports of a helper's export count as its use. */
export const IMPORTERS = ["apps/desktop/scripts", "scripts", "apps/desktop/vitest.config.mts"];

/** The links of a chain that gate a case or a group. */
export const GATES = new Set(["skip", "todo", "only", "fails", "skipIf", "runIf"]);

/** The share of words two titles hold for a pair, as a numerator over a denominator. */
export const SHARE = [7, 10];

/** The fewest words a title holds for its share of words to be read. */
export const FEWEST_WORDS = 4;

/** The fewest characters a word of a title holds. */
export const SHORTEST_WORD = 3;

/** Vitest's functions of a case. */
const CASES = new Set(["it", "test"]);

/** Vitest's functions of a group. */
const GROUPS = new Set(["describe", "suite"]);

/** The names an assertion's chain starts at. */
const ASSERTIONS = new Set(["expect", "assert"]);

/** The helpers of `apps/desktop/test/own-repository.ts` through which a case reaches the repository by a path. */
const REACHES = new Set(["ownPath", "ownFile"]);

/** A file the parser reads. */
const CODE = /\.(?:ts|mts|cts|js|mjs|cjs)$/u;

/** A test file. */
const TEST_FILE = /\.test\.ts$/u;

/**
 * @typedef {{ path: string, line: number, title: string, body: ts.Node | undefined, function: string, gate: string | null, identity: string }} Site
 * A call of a case or a group: its file's path from the top, its line from
 * 1, its title, the body of its function where one is written at the call,
 * vitest's name of the function, the text of its gate where its chain holds
 * one, and its identity, which names it by its file, its function, its title
 * and its text, a group's text being its gate's, and its place among the
 * sites of the same file, function, title and text, counted from the file's
 * top, wherever it stands.
 */

/** `text` with each run of whitespace one space, and none at its ends. */
function collapsed(/** @type {string} */ text) {
  return text.replace(/\s+/gu, " ").trim();
}

/** The order of two texts, by their UTF-16 code units, which does not change with the locale. */
function byUnits(/** @type {string} */ a, /** @type {string} */ b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** The line, from 1, at which `node` starts. */
function lineOf(/** @type {ts.Node} */ node) {
  const source = node.getSourceFile();
  return source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
}

/** A case or a group as a line names it: its path with its line, a tab, and its title. */
function named(/** @type {Site} */ site) {
  return `${site.path}:${site.line}\t${site.title}`;
}

/**
 * The text of each file of code the command reads under `top`, by its path
 * from `top` with `/` between its parts: each under `TEST`, outside
 * `FIXTURES`, and each of `IMPORTERS`. It throws where a place cannot be read.
 *
 * @param {string} top
 * @returns {Record<string, string>}
 */
export function treeTexts(top) {
  /** @type {Record<string, string>} */
  const texts = {};
  for (const place of [TEST, ...IMPORTERS]) {
    const at = join(top, place);
    if (statSync(at).isFile()) {
      texts[place] = readFileSync(at, "utf8");
      continue;
    }
    for (const entry of readdirSync(at, { recursive: true, withFileTypes: true })) {
      const path = relative(top, join(entry.parentPath, entry.name)).split(sep).join("/");
      if (entry.isFile() && CODE.test(path) && !path.startsWith(`${FIXTURES}/`)) texts[path] = readFileSync(join(top, path), "utf8");
    }
  }
  return texts;
}

/**
 * @typedef {{ line: string, members: string[] }} Item
 * A candidate's line, with the identity of each case, export or test file it
 * names.
 */

/**
 * The candidates among `texts`, each file of code's text by its path from
 * the top, as items, with the identity of everything that stands in them, and
 * the paths whose parse gives a syntax error. Where one does, nothing else is
 * given.
 *
 * @param {Readonly<Record<string, string>>} texts
 * @returns {{ items: Item[], standing: Set<string>, unparsed: string[] }}
 */
function analysed(texts) {
  const code = Object.keys(texts).sort(byUnits);
  const sources = parsed(texts, code);
  const unparsed = code.filter((path) => sources.get(path) === undefined);
  if (unparsed.length > 0) return { items: [], standing: new Set(), unparsed };
  const read = /** @type {Map<string, ts.SourceFile>} */ (sources);
  const tested = code.filter((path) => path.startsWith(`${TEST}/`));
  const sites = tested.flatMap((path) => sitesOf(path, /** @type {ts.SourceFile} */ (read.get(path))));
  const cases = sites.filter((site) => CASES.has(site.function));
  const left = unreached(read, tested, new Set(code));
  /** @type {Item[]} */
  const items = [
    ...sites.filter((site) => site.gate !== null).map((site) => ({ line: `gated\t${named(site)}\t${site.gate}`, members: [site.identity] })),
    ...left.items,
    ...cases.filter((site) => site.body !== undefined && !asserts(site.body)).map((site) => ({ line: `unasserted\t${named(site)}`, members: [site.identity] })),
    ...pairedBodies(cases),
    ...pairedTitles(cases),
  ];
  return { items, standing: new Set([...sites.map((site) => site.identity), ...left.standing]), unparsed: [] };
}

/**
 * The lines of the candidates among `texts`, each file of code's text by its
 * path from the top, sorted, and the paths whose parse gives a syntax error.
 * Where one does, no line is given.
 *
 * @param {Readonly<Record<string, string>>} texts
 * @returns {{ lines: string[], unparsed: string[] }}
 */
export function candidates(texts) {
  const { items, unparsed } = analysed(texts);
  return { lines: items.map(({ line }) => line).sort(byUnits), unparsed };
}

/**
 * The lines of the candidates among `now` that name a case, a gated site, an
 * export or a test file that does not stand among `before`, both a file of
 * code's text by its path from the top, sorted, and the paths whose parse
 * gives a syntax error in either. Where one does, no line is given.
 *
 * @param {Readonly<Record<string, string>>} now
 * @param {Readonly<Record<string, string>>} before
 * @returns {{ lines: string[], unparsed: string[] }}
 */
export function newCandidates(now, before) {
  const was = analysed(before);
  const is = analysed(now);
  const unparsed = [...new Set([...was.unparsed, ...is.unparsed])];
  if (unparsed.length > 0) return { lines: [], unparsed };
  const lines = is.items.filter(({ members }) => members.some((member) => !was.standing.has(member))).map(({ line }) => line);
  return { lines: lines.sort(byUnits), unparsed: [] };
}

/**
 * The parse of each file of `code` in one program over `texts` alone, by its
 * path, and `undefined` for a file whose parse gives a syntax error.
 *
 * @param {Readonly<Record<string, string>>} texts
 * @param {string[]} code
 * @returns {Map<string, ts.SourceFile | undefined>}
 */
function parsed(texts, code) {
  const options = { allowJs: true, noLib: true, noResolve: true, types: [], target: ts.ScriptTarget.Latest };
  const host = ts.createCompilerHost(options, true);
  host.getSourceFile = (fileName, language) => {
    const text = texts[fileName];
    return text === undefined ? undefined : ts.createSourceFile(fileName, text, language, true);
  };
  const program = ts.createProgram({ rootNames: code, options, host });
  return new Map(
    code.map((path) => {
      const source = program.getSourceFile(path);
      return [path, source !== undefined && program.getSyntacticDiagnostics(source).length === 0 ? source : undefined];
    }),
  );
}

/** The local names by which `source` imports vitest's functions of a case and a group, each with vitest's name, and the names of its imports of vitest whole. */
function vitestNames(/** @type {ts.SourceFile} */ source) {
  /** @type {Map<string, string>} */
  const names = new Map();
  /** @type {Set<string>} */
  const wholes = new Set();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) || statement.moduleSpecifier.text !== "vitest") continue;
    const bindings = statement.importClause?.namedBindings;
    if (bindings !== undefined && ts.isNamespaceImport(bindings)) wholes.add(bindings.name.text);
    if (bindings === undefined || !ts.isNamedImports(bindings)) continue;
    for (const element of bindings.elements) {
      const original = (element.propertyName ?? element.name).text;
      if (CASES.has(original) || GROUPS.has(original)) names.set(element.name.text, original);
    }
  }
  return { names, wholes };
}

/** The links of the chain `expression` is, from its start: each identifier, property, call and tagged template on the way. */
function chainOf(/** @type {ts.Expression} */ expression) {
  /** @type {ts.Expression[]} */
  const links = [];
  for (let at = expression; ; ) {
    links.unshift(at);
    if (ts.isPropertyAccessExpression(at) || ts.isCallExpression(at)) at = at.expression;
    else if (ts.isTaggedTemplateExpression(at)) at = at.tag;
    else return links;
  }
}

/** Whether `call` is the last call of its chain, so no call or property continues it. */
function ends(/** @type {ts.CallExpression} */ call) {
  const parent = call.parent;
  return !((ts.isCallExpression(parent) || ts.isPropertyAccessExpression(parent)) && parent.expression === call);
}

/**
 * Vitest's name of the function of a case or a group that the chain `links`
 * calls, where it starts at a local name of `names`, or at a name of `wholes`
 * followed by such a function, and undefined otherwise.
 *
 * @param {ts.Expression[]} links
 * @param {ReadonlyMap<string, string>} names
 * @param {ReadonlySet<string>} wholes
 */
function calledName(links, names, wholes) {
  const [start, next] = links;
  if (start === undefined || !ts.isIdentifier(start)) return undefined;
  if (!wholes.has(start.text)) return names.get(start.text);
  const name = next !== undefined && ts.isPropertyAccessExpression(next) ? next.name.text : "";
  return CASES.has(name) || GROUPS.has(name) ? name : undefined;
}

/** The calls of a case or a group in `source`, the file at `path`. */
function sitesOf(/** @type {string} */ path, /** @type {ts.SourceFile} */ source) {
  const { names, wholes } = vitestNames(source);
  /** @type {Site[]} */
  const sites = [];
  /** How many sites of this file have each identity, without its count, so far from the top: a copy of a case is a case of its own. */
  /** @type {Map<string, number>} */
  const copies = new Map();
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isCallExpression(node) && ends(node) && node.arguments.length > 0) {
      const links = chainOf(node.expression);
      const name = calledName(links, names, wholes);
      if (name !== undefined) {
        const gating = links.findIndex((link) => ts.isPropertyAccessExpression(link) && GATES.has(link.name.text));
        const gateLink = links[gating];
        const called = links[gating + 1];
        const gate = gateLink === undefined ? null : collapsed((called !== undefined && ts.isCallExpression(called) ? called : gateLink).getText(source));
        const title = /** @type {ts.Expression} */ (node.arguments[0]);
        const body = node.arguments.find((argument) => ts.isArrowFunction(argument) || ts.isFunctionExpression(argument));
        const text = collapsed(ts.isStringLiteral(title) || ts.isNoSubstitutionTemplateLiteral(title) ? title.text : title.getText(source));
        const kind = `${path}\t${name}\t${text}\t${CASES.has(name) ? collapsed(node.getText(source)) : (gate ?? "")}`;
        const copy = copies.get(kind) ?? 0;
        copies.set(kind, copy + 1);
        sites.push({
          path,
          line: lineOf(node),
          title: text,
          identity: `${kind}\t${copy}`,
          body: body === undefined ? undefined : /** @type {ts.ArrowFunction | ts.FunctionExpression} */ (body).body,
          function: name,
          gate,
        });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return sites;
}

/** Whether `body` calls anything whose chain starts at a name of `ASSERTIONS`. */
function asserts(/** @type {ts.Node} */ body) {
  let found = false;
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isCallExpression(node)) {
      const start = /** @type {ts.Expression} */ (chainOf(node.expression)[0]);
      if (ts.isIdentifier(start) && ASSERTIONS.has(start.text)) found = true;
    }
    ts.forEachChild(node, visit);
  };
  visit(body);
  return found;
}

/**
 * The file of `code` that the module `specifier` names from the file at
 * `from`, a path from the top, or the path it names where it is relative and
 * no file of `code` is it, and null where it is not relative.
 *
 * @param {string} from
 * @param {string} specifier
 * @param {ReadonlySet<string>} code
 */
function resolved(from, specifier, code) {
  if (!specifier.startsWith(".")) return null;
  const path = posix.join(posix.dirname(from), specifier);
  for (const tried of [path, path.replace(/\.(m?)js$/u, ".$1ts"), `${path}.ts`]) if (code.has(tried)) return tried;
  return path;
}

/**
 * Each module `source`, the file at `path`, names: its path as `resolved`
 * gives it, with the names it takes, `*` for every one, and none for an
 * import of the module alone.
 *
 * @param {string} path
 * @param {ts.SourceFile} source
 * @param {ReadonlySet<string>} code
 * @returns {{ target: string, names: string[] }[]}
 */
function importsOf(path, source, code) {
  /** @type {{ target: string, names: string[] }[]} */
  const found = [];
  const add = (/** @type {ts.Node | undefined} */ specifier, /** @type {string[]} */ names) => {
    if (specifier === undefined || !ts.isStringLiteralLike(specifier)) return;
    const target = resolved(path, specifier.text, code);
    if (target !== null) found.push({ target, names });
  };
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;
      const bindings = clause?.namedBindings;
      /** @type {string[]} */
      const names = clause?.name === undefined ? [] : ["default"];
      if (bindings !== undefined && ts.isNamespaceImport(bindings)) names.push("*");
      if (bindings !== undefined && ts.isNamedImports(bindings)) names.push(...bindings.elements.map((element) => (element.propertyName ?? element.name).text));
      add(node.moduleSpecifier, names);
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier !== undefined) {
      const clause = node.exportClause;
      add(node.moduleSpecifier, clause !== undefined && ts.isNamedExports(clause) ? clause.elements.map((element) => (element.propertyName ?? element.name).text) : ["*"]);
    } else if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === "require"))) {
      add(node.arguments[0], ["*"]);
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      add(node.argument.literal, ["*"]);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** Each name `source` exports, with the node that exports it. */
function exportsOf(/** @type {ts.SourceFile} */ source) {
  /** @type {[string, ts.Node][]} */
  const found = [];
  for (const statement of source.statements) {
    if (ts.isExportAssignment(statement)) found.push(["default", statement]);
    else if (ts.isExportDeclaration(statement) && statement.exportClause !== undefined && ts.isNamedExports(statement.exportClause)) for (const element of statement.exportClause.elements) found.push([element.name.text, element]);
    else if (ts.canHaveModifiers(statement) && ts.getModifiers(statement)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) {
      if (ts.getModifiers(statement)?.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword)) found.push(["default", statement]);
      else if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) found.push(...bound(declaration.name).map((name) => /** @type {[string, ts.Node]} */ ([name, declaration])));
      else if ("name" in statement && statement.name !== undefined && ts.isIdentifier(/** @type {ts.Node} */ (statement.name))) found.push([/** @type {ts.Identifier} */ (statement.name).text, statement]);
    }
  }
  return found;
}

/** The names a binding binds. */
function bound(/** @type {ts.BindingName} */ name) {
  if (ts.isIdentifier(name)) return [name.text];
  return name.elements.flatMap((element) => (ts.isOmittedExpression(element) ? [] : bound(element.name)));
}

/** Whether `node` calls a function of `REACHES`. */
function reaches(/** @type {ts.Node} */ node) {
  let found = false;
  const visit = (/** @type {ts.Node} */ at) => {
    if (ts.isCallExpression(at) && ts.isIdentifier(at.expression) && REACHES.has(at.expression.text)) found = true;
    ts.forEachChild(at, visit);
  };
  visit(node);
  return found;
}

/**
 * The lines of `unreached`: each export of a helper among `tested` that no
 * other file of `sources` takes, and each test file among `tested` whose
 * imports, through the files of `TEST`, reach no file outside it and no call
 * of `REACHES`, as items, with the identity of each export and test file
 * that stands, an export's by its path, its name and its text, and a test
 * file's by its path and its text.
 *
 * @param {ReadonlyMap<string, ts.SourceFile>} sources
 * @param {string[]} tested
 * @param {ReadonlySet<string>} code
 * @returns {{ items: Item[], standing: string[] }}
 */
function unreached(sources, tested, code) {
  /** @type {Map<string, { target: string, names: string[] }[]>} */
  const imports = new Map([...sources].map(([path, source]) => [path, importsOf(path, source, code)]));
  /** @type {Map<string, Set<string>>} */
  const taken = new Map();
  for (const [path, found] of imports) for (const { target, names } of found) if (target !== path) for (const name of names) (taken.get(target) ?? taken.set(target, new Set()).get(target))?.add(name);
  /** @type {Item[]} */
  const items = [];
  /** @type {string[]} */
  const standing = [];
  for (const path of tested.filter((each) => !TEST_FILE.test(each))) {
    const names = taken.get(path) ?? new Set();
    const source = /** @type {ts.SourceFile} */ (sources.get(path));
    for (const [name, node] of exportsOf(source)) {
      const identity = `export\t${path}\t${name}\t${collapsed(node.getText(source))}`;
      standing.push(identity);
      if (!names.has("*") && !names.has(name)) items.push({ line: `unreached\texport\t${path}:${lineOf(node)}\t${name}`, members: [identity] });
    }
  }
  /** The files of `sources` that reach a file outside `TEST` or a call of `REACHES` through their imports, a fixed point so that a cycle's members are read whole. */
  /** @type {Set<string>} */
  const out = new Set([...sources].filter(([, source]) => reaches(source)).map(([path]) => path));
  for (let grew = true; grew; ) {
    grew = false;
    for (const path of sources.keys()) {
      if (out.has(path)) continue;
      if ((imports.get(path) ?? []).some(({ target }) => !target.startsWith(`${TEST}/`) || out.has(target))) {
        out.add(path);
        grew = true;
      }
    }
  }
  for (const path of tested.filter((each) => TEST_FILE.test(each))) {
    const identity = `file\t${path}\t${collapsed(/** @type {ts.SourceFile} */ (sources.get(path)).text)}`;
    standing.push(identity);
    if (!out.has(path)) items.push({ line: `unreached\tfile\t${path}`, members: [identity] });
  }
  return { items, standing };
}

/** The tokens of `node` with each name `I` and each literal `L`, and each other token as written. A comment is no token: the program parses no comment of a `.ts` file into a node. */
function shapeOf(/** @type {ts.Node} */ node) {
  const source = node.getSourceFile();
  /** @type {string[]} */
  const tokens = [];
  const visit = (/** @type {ts.Node} */ at) => {
    const children = at.getChildren(source);
    if (children.length > 0) {
      for (const child of children) visit(child);
      return;
    }
    if (at.kind === ts.SyntaxKind.SyntaxList) return;
    if (ts.isIdentifier(at) || ts.isPrivateIdentifier(at)) tokens.push("I");
    else if (ts.isLiteralKind(at.kind) || ts.isTemplateLiteralKind(at.kind) || at.kind === ts.SyntaxKind.TrueKeyword || at.kind === ts.SyntaxKind.FalseKeyword || at.kind === ts.SyntaxKind.NullKeyword) tokens.push("L");
    else tokens.push(at.getText(source));
  };
  visit(node);
  return tokens;
}

/** The items of `paired` by `bodies`: each group of two cases or more among `cases` whose bodies have one shape. */
function pairedBodies(/** @type {Site[]} */ cases) {
  /** @type {Map<string, { count: number, sites: Site[] }>} */
  const groups = new Map();
  for (const site of cases) {
    if (site.body === undefined) continue;
    const tokens = shapeOf(site.body);
    const key = tokens.join(" ");
    (groups.get(key) ?? groups.set(key, { count: tokens.length, sites: [] }).get(key))?.sites.push(site);
  }
  return [...groups.values()].filter(({ sites }) => sites.length > 1).map(({ count, sites }) => ({ line: `paired\tbodies\t${count} tokens\t${sites.map(named).join("\t")}`, members: sites.map((site) => site.identity) }));
}

/** The words of `title`: its runs of letters and digits, in lower case, of `SHORTEST_WORD` characters or more, each once. */
export function wordsOf(/** @type {string} */ title) {
  return new Set(title.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length >= SHORTEST_WORD));
}

/**
 * The items of `paired` by `titles`: each pair of `cases` whose titles are
 * equal, or hold `FEWEST_WORDS` words or more each and share `SHARE` of their
 * words or more. Two titles are compared only where they share a word among
 * the first of each title's words in the order of the fewest titles holding
 * them, as many as can be missed from it with the share still met, since a
 * pair that shares none of them shares too few words.
 *
 * @param {Site[]} cases
 */
function pairedTitles(cases) {
  const [part, whole] = SHARE;
  /** @type {Item[]} */
  const lines = [];
  /** @type {Map<string, Site[]>} */
  const byTitle = new Map();
  for (const site of cases) (byTitle.get(site.title) ?? byTitle.set(site.title, []).get(site.title))?.push(site);
  for (const same of byTitle.values()) {
    for (let i = 0; i < same.length; i++) {
      for (let j = i + 1; j < same.length; j++) {
        const [one, other] = /** @type {[Site, Site]} */ ([same[i], same[j]]);
        lines.push({ line: `paired\ttitles\tequal\t${named(one)}\t${named(other)}`, members: [one.identity, other.identity] });
      }
    }
  }
  const worded = cases.map((site) => ({ site, words: wordsOf(site.title) })).filter(({ words }) => words.size >= FEWEST_WORDS);
  /** @type {Map<string, number>} */
  const counts = new Map();
  for (const { words } of worded) for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  const order = (/** @type {string} */ a, /** @type {string} */ b) => (counts.get(a) ?? 0) - (counts.get(b) ?? 0) || byUnits(a, b);
  /** @type {Map<string, number[]>} */
  const holders = new Map();
  worded.forEach(({ site, words }, index) => {
    const needed = Math.ceil((part * words.size) / whole);
    const first = [...words].sort(order).slice(0, words.size - needed + 1);
    /** @type {Set<number>} */
    const met = new Set();
    for (const word of first) {
      for (const other of holders.get(word) ?? []) met.add(other);
      (holders.get(word) ?? holders.set(word, []).get(word))?.push(index);
    }
    for (const other of met) {
      const { site: was, words: wasWords } = /** @type {{ site: Site, words: Set<string> }} */ (worded[other]);
      if (was.title === site.title) continue;
      let both = 0;
      for (const word of words) if (wasWords.has(word)) both++;
      const either = words.size + wasWords.size - both;
      if (both * whole >= part * either) lines.push({ line: `paired\ttitles\t${both}/${either}\t${named(was)}\t${named(site)}`, members: [was.identity, site.identity] });
    }
  });
  return lines;
}

/**
 * The text of each file of code the command reads that git holds under `top`
 * at the commit `commit`, by its path from `top`, as `treeTexts` gives it
 * for a tree on disk. It throws where git cannot read it.
 *
 * @param {string} top
 * @param {string} commit
 * @returns {Record<string, string>}
 */
export function committedTexts(top, commit) {
  const git = (/** @type {string[]} */ ...args) => execFileSync("git", ["-C", top, ...args], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
  /** @type {Record<string, string>} */
  const texts = {};
  const listed = git("ls-tree", "-r", "--name-only", "-z", commit, "--", TEST, ...IMPORTERS).split("\0");
  for (const path of listed) if (CODE.test(path) && !path.startsWith(`${FIXTURES}/`)) texts[path] = git("show", `${commit}:${path}`);
  return texts;
}

/**
 * Prints with `out` each candidate of the files the command reads under
 * `top`, or, where `base` is a ref, each that does not stand at the merge
 * base of `HEAD` and `base`, or names with `err` each file it cannot read
 * or whose parse gives a syntax error, or the ref git does not know or that
 * names no commit, or that shares no merge base with `HEAD`, or whose merge
 * base's files git cannot read, and
 * prints none, and gives the exit code.
 *
 * @param {string} top
 * @param {(text: string) => void} out
 * @param {(text: string) => void} err
 * @param {string} [base]
 * @returns {number}
 */
export function main(top, out, err, base) {
  let texts;
  try {
    texts = treeTexts(top);
  } catch (error) {
    err(`The suite's files could not be read, so no candidate is listed: ${/** @type {Error} */ (error).message}\n`);
    return 1;
  }
  let result;
  if (base === undefined) result = candidates(texts);
  else {
    let before;
    let commit;
    const git = (/** @type {string[]} */ ...args) => execFileSync("git", ["-C", top, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    const failed = (/** @type {string} */ sentence, /** @type {unknown} */ error) => {
      err(`${sentence} in ${top}, so no candidate is listed: ${/** @type {Error} */ (error).message.trim()}\n`);
      return 1;
    };
    try {
      git("rev-parse", "--verify", "--quiet", base);
    } catch (error) {
      return failed(`The ref ${base} is not known to git`, error);
    }
    try {
      git("rev-parse", "--verify", "--quiet", `${base}^{commit}`);
    } catch (error) {
      return failed(`The ref ${base} names no commit`, error);
    }
    try {
      commit = git("merge-base", "HEAD", base);
    } catch (error) {
      return failed(`HEAD and ${base} share no merge base`, error);
    }
    try {
      before = committedTexts(top, commit);
    } catch (error) {
      return failed(`The files of ${commit}, the merge base of HEAD and ${base}, could not be read`, error);
    }
    result = newCandidates(texts, before);
  }
  for (const path of result.unparsed) err(`${path} does not parse, so no candidate is listed.\n`);
  if (result.unparsed.length > 0) return 1;
  for (const line of result.lines) out(`${line}\n`);
  return 0;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [flag, base, ...rest] = process.argv.slice(2);
  if ((flag !== undefined && flag !== "--new") || (flag === "--new" && (base === undefined || rest.length > 0))) {
    process.stderr.write("Usage: node apps/desktop/scripts/case-candidates.mjs [--new <base>]\n");
    process.exitCode = 1;
  } else {
    process.exitCode = main(
      process.cwd(),
      (text) => process.stdout.write(text),
      (text) => process.stderr.write(text),
      base,
    );
  }
}
