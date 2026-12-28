// Each place of the suite that sets a limit, a bound, a timeout or a timer,
// or reads a clock, run at the repository's top (issue #1141):
//
//   node apps/desktop/scripts/limits.mjs
//
// It reads each file under `apps/desktop/test`, outside
// `apps/desktop/test/fixtures/`, whose files are stand-ins and scripts a case
// gives a program, and under `apps/desktop/scripts`, with
// `apps/desktop/vitest.config.mts`, all with the `typescript` package's parser
// and checker under the options of `apps/desktop/tsconfig.json`, and the
// lines of `.github/workflows/check.yml`. It prints one line for each place:
// its kind, a tab, its path from the top and its line, a tab, and the place's
// source text with its whitespace collapsed, sorted by path, then by line,
// then by column, then by the order of `KINDS`. A place of two kinds prints
// once for each. The kinds:
//
// - `limit`: a timeout argument of a call of a case or hook function a file
//   imports from vitest, through any chain such as `.each` or `.skipIf()`,
//   and a `testTimeout` or `hookTimeout`.
// - `wait`: a bound handed to `until` or `within` of
//   `apps/desktop/test/waits.ts`, or to a function that waits on a deadline
//   it computes by adding its own parameter to a reading of `Date.now` or
//   `performance.now`, as `untilGoneNow` of `apps/desktop/test/built-app.ts`
//   does, directly or through each function that
//   hands its own parameter on as that bound, and the default of each such
//   parameter. The checker resolves each call to the function it calls, so a
//   helper is followed by what it is and not by its name. A function hands a
//   parameter on where the bound it hands names the parameter, a property of
//   it, or a name the parameter's object pattern, or an object pattern of the
//   function's body that binds from the parameter, binds; where it hands the
//   options it was given whole; and where the bound is computed from such a
//   name, directly or through a variable's first value, as a deadline is. A
//   bound that is the parameter itself is no place of its own, and a bound
//   computed from it is one. A bound taken from anything else, such as an
//   element of an array or a module's constant, is a place of its own, and
//   the lister follows it no further.
// - `process`: a `timeout` option of a call of `node:child_process`, the
//   `timeout` of the argument its declaration names `options`, directly or
//   through each function that hands its own parameter on as that option,
//   followed as `wait` follows a bound, with the default of each such
//   parameter.
// - `timer`: a call of `setTimeout`, `setInterval` or `AbortSignal.timeout`,
//   as a declaration file declares them, under any name it is called by; and
//   a line of a string or a template literal that calls `setTimeout` or
//   `setInterval`, such as a script a case hands the built app's page.
// - `figure`: a constant, or a parameter's default, whose name ends in `MS`
//   or `Ms` and whose value is written at the place: numbers and names
//   joined by arithmetic, with a number or a name in capitals among them, and
//   no call.
// - `clock`: a line that reads `performance.now`, `Date.now` or
//   `process.hrtime`, in code or in a string.
// - `text`: in a file a line of whose literals opens `// layer: `, a line of
//   a string or a template literal that gives a case, a hook or a wait of a
//   test file's text a limit or a bound. The literals of an array, each a
//   line, are read as one text, which holds no line for an element that is
//   no literal and reads nothing inside it, and each other literal as a text
//   of its own,
//   with `0` for each substitution of a template; each text is parsed and
//   read as `limit` reads code, with vitest's names wherever the text does
//   not import them, and for a call named `until` or `within` whose options
//   name `ms`.
// - `option`: a property whose name ends in `Ms` of an object literal a call
//   or a `new` hands, where the checker resolves the property, in the type
//   the argument's place expects, to a declaration under `apps/desktop/src`,
//   as an option a case hands the daemon is (issue #1142). A literal handed
//   as a variable, one another module exports among them, a spread, an `as`
//   or a literal inside the literal is followed to the place that writes the
//   property, and an option whose value is the
//   handing function's own parameter, or is computed from it, is followed to
//   its callers as `wait` follows a bound. A property declared under
//   `apps/desktop/test` or `apps/desktop/scripts`, such as a field of the
//   suite's own records, is none.
// - `job`: a `timeout-minutes` of the workflow.
//
// It exits 0, or 1 where a file's parse gives a syntax error, after naming
// each such file on its error stream, and 2 where a file it reads cannot be
// read. The cases stand in `apps/desktop/test/limits.test.ts`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

/** The folders and files the command reads, each from the repository's top. */
export const READ = ["apps/desktop/test", "apps/desktop/scripts", "apps/desktop/vitest.config.mts", ".github/workflows/check.yml"];

/** The folder whose files the command does not read: stand-ins and scripts a case gives a program, whose times are their behaviour and no limit of the suite. */
export const FIXTURES = "apps/desktop/test/fixtures";

/** The kinds of a place, in the order the places of one line and column sort. */
export const KINDS = ["limit", "wait", "process", "timer", "figure", "clock", "text", "option", "job"];

/** The folder whose declarations an option of the kind `option` resolves to: the app's own code, the daemon's among it. */
const SOURCE = "apps/desktop/src/";

/** The name of an option a case hands the daemon. */
const OPTION = /Ms$/u;

/** A file the parser reads. */
const CODE = /\.(?:ts|mts|mjs|js)$/u;

/** The module that declares the waits whose bound the kind `wait` lists. */
const WAITS = "apps/desktop/test/waits.ts";

/**
 * @typedef {{ index: number, property: string | null }} Slot
 * Where a function takes a wait's bound: the argument at `index`, or the
 * property `property` of it where one is named.
 */

/** Where each wait of `WAITS` takes its bound: the `ms` of its options. @type {ReadonlyMap<string, Slot>} */
const WAIT_SLOTS = new Map([
  ["until", { index: 2, property: "ms" }],
  ["within", { index: 1, property: "ms" }],
]);

/** The functions of vitest that take a case's or a hook's limit. */
const VITEST = new Set(["it", "test", "describe", "suite", "beforeAll", "beforeEach", "afterAll", "afterEach", "aroundAll", "aroundEach", "onTestFailed", "onTestFinished"]);

/** The configuration's limits. */
const CONFIGURED = new Set(["testTimeout", "hookTimeout"]);

/** A call of a timer in a line of a string. */
const STRING_TIMER = /\b(?:setTimeout|setInterval)\s*\(/u;

/** A read of a clock in a line. */
const CLOCK = /\b(?:performance\.now|Date\.now|process\.hrtime)\b/u;

/** A reading of a clock a deadline is computed from, as the called expression's text spells it. */
const DEADLINE_CLOCK = /^(?:globalThis\.)?(?:performance\.now|Date\.now)$/u;

/** A read of a clock in code, as the expression's text spells it. */
const CLOCK_READ = /^(?:globalThis\.)?(?:performance\.now|Date\.now|process\.hrtime)$/u;

/** The name of a figure. */
const FIGURE = /(?:MS|Ms)$/u;

/** A name in capitals, a constant's. */
const CAPITALS = /^[A-Z][A-Z0-9_]*$/u;

/** A line of a test file's text that names its layer. */
const LAYER_LINE = /^\/\/ layer: /mu;

/** A job's or a step's limit in the workflow. */
const JOB = /^\s*timeout-minutes:/u;

/**
 * @typedef {{ kind: string, path: string, line: number, column: number, text: string }} Place
 * A place: its kind, its file's path from the top, its line and column from
 * 1, and its source text with the whitespace collapsed.
 */

/** The line the command prints for `place`. */
export function lineOf(/** @type {Place} */ place) {
  return `${place.kind}\t${place.path}:${place.line}\t${place.text}`;
}

/**
 * Each place of `texts`, each a file's text by its path from `top`, sorted
 * as the command prints them, and the paths of the files of code whose parse
 * gives a syntax error, whose places are not listed. The files of code are
 * parsed in one program under `options`, which reads a module that is not
 * among `texts` from under `top`.
 *
 * @param {Readonly<Record<string, string>>} texts
 * @param {string} top
 * @param {ts.CompilerOptions} options
 * @returns {{ places: Place[], unparsed: string[] }}
 */
export function places(texts, top, options) {
  /** @type {Place[]} */
  const found = [];
  /** @type {string[]} */
  const unparsed = [];
  const code = Object.keys(texts).filter((path) => CODE.test(path)).sort(byPath);
  const program = programOf(texts, code, top, options);
  const checker = program.getTypeChecker();
  /** @type {Map<string, ts.SourceFile>} */
  const sources = new Map();
  for (const path of code) {
    const source = /** @type {ts.SourceFile} */ (program.getSourceFile(join(top, path)));
    if (program.getSyntacticDiagnostics(source).length > 0) unparsed.push(path);
    else sources.set(path, source);
  }
  /** @type {Map<ts.CallExpression, ts.Declaration | undefined>} */
  const calls = new Map();
  for (const [path, source] of sources) {
    const add = (/** @type {string} */ kind, /** @type {ts.Node} */ node) => found.push(placeOf(kind, path, node));
    const vitest = vitestNames(source);
    const visit = (/** @type {ts.Node} */ node) => {
      if (ts.isCallExpression(node)) {
        const called = checker.getResolvedSignature(node)?.declaration;
        calls.set(node, called);
        if (vitest.has(rootName(node.expression) ?? "")) for (const limit of limitsOf(node)) add("limit", limit);
        if (called !== undefined && isTimer(called)) add("timer", node);
      }
      if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) && CONFIGURED.has(node.name.getText(source))) add("limit", node);
      if (isFigure(node)) add("figure", node);
      ts.forEachChild(node, visit);
    };
    visit(source);
    for (const line of literalLines(source, CLOCK)) found.push(lineAt("clock", path, source, line));
    for (const line of literalLines(source, STRING_TIMER)) found.push(lineAt("timer", path, source, line));
    for (const line of textLines(source)) found.push(lineAt("text", path, source, line));
  }
  /** @type {[ts.Node, Slot][]} */
  const waits = [];
  for (const statement of sources.get(WAITS)?.statements ?? []) {
    const slot = ts.isFunctionDeclaration(statement) && statement.name !== undefined ? WAIT_SLOTS.get(statement.name.text) : undefined;
    if (slot !== undefined) waits.push([statement, slot]);
  }
  for (const source of sources.values()) waits.push(...deadlineSeeds(source, checker));
  /** @type {[ts.Node, Slot][]} */
  const processes = [];
  for (const called of calls.values()) {
    if (called === undefined || !called.getSourceFile().fileName.endsWith("/@types/node/child_process.d.ts")) continue;
    const index = /** @type {ts.SignatureDeclaration} */ (called).parameters.findIndex((parameter) => parameter.name.getText() === "options");
    if (index >= 0) processes.push([called, { index, property: "timeout" }]);
  }
  for (const [path, node] of followedPlaces(sources, calls, checker, waits)) found.push(placeOf("wait", path, node));
  for (const [path, node] of followedPlaces(sources, calls, checker, processes)) found.push(placeOf("process", path, node));
  for (const [path, node] of optionPlaces(sources, calls, checker, join(top, SOURCE))) found.push(placeOf("option", path, node));
  for (const [path, text] of Object.entries(texts)) {
    if (!path.endsWith(".yml")) continue;
    text.split("\n").forEach((line, index) => {
      if (JOB.test(line)) found.push({ kind: "job", path, line: index + 1, column: line.search(/\S/u) + 1, text: collapsed(line) });
    });
  }
  return { places: found.sort(byPlace), unparsed };
}

/**
 * One program over the files of `code`, with the text of each file of
 * `texts` in place of what stands on disk.
 *
 * @param {Readonly<Record<string, string>>} texts
 * @param {string[]} code
 * @param {string} top
 * @param {ts.CompilerOptions} options
 */
function programOf(texts, code, top, options) {
  const settings = { allowJs: true, ...options };
  const host = ts.createCompilerHost(settings, true);
  const given = new Map(Object.entries(texts).map(([path, text]) => [join(top, path), text]));
  const { getSourceFile, fileExists, directoryExists } = host;
  host.getSourceFile = (fileName, language, onError, fresh) => {
    const text = given.get(fileName);
    return text === undefined ? getSourceFile.call(host, fileName, language, onError, fresh) : ts.createSourceFile(fileName, text, language, true);
  };
  host.fileExists = (fileName) => given.has(fileName) || fileExists.call(host, fileName);
  // The resolution of a module looks for a folder before it looks for a file in it, so each folder that holds a given file stands.
  const folders = new Set([...given.keys()].flatMap((fileName) => fileName.split(sep).slice(1, -1).map((_, index, parts) => sep + parts.slice(0, index + 1).join(sep))));
  host.directoryExists = (folder) => folders.has(folder) || /** @type {(folder: string) => boolean} */ (directoryExists).call(host, folder);
  return ts.createProgram({ rootNames: code.map((path) => join(top, path)), options: settings, host });
}

/** The place of `kind` at `node`, in the file at `path`. */
function placeOf(/** @type {string} */ kind, /** @type {string} */ path, /** @type {ts.Node} */ node) {
  const source = node.getSourceFile();
  const { line, character } = source.getLineAndCharacterOfPosition(node.getStart(source));
  return { kind, path, line: line + 1, column: character + 1, text: collapsed(node.getText(source)) };
}

/** The place of `kind` that is the line `line`, from 0, of `source`, the file at `path`. */
function lineAt(/** @type {string} */ kind, /** @type {string} */ path, /** @type {ts.SourceFile} */ source, /** @type {number} */ line) {
  const text = /** @type {string} */ (source.text.split("\n")[line]);
  return { kind, path, line: line + 1, column: text.search(/\S/u) + 1, text: collapsed(text) };
}

/** `text` with each run of whitespace one space, and none at its ends. */
function collapsed(/** @type {string} */ text) {
  return text.replace(/\s+/gu, " ").trim();
}

/** The local names `source` imports vitest's case and hook functions by. */
function vitestNames(/** @type {ts.SourceFile} */ source) {
  /** @type {Set<string>} */
  const names = new Set();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) || statement.moduleSpecifier.text !== "vitest") continue;
    const bindings = statement.importClause?.namedBindings;
    if (bindings !== undefined && ts.isNamedImports(bindings)) for (const element of bindings.elements) if (VITEST.has((element.propertyName ?? element.name).text)) names.add(element.name.text);
  }
  return names;
}

/** The name a chain of calls and properties, such as `it.each(cases)`, starts from. */
export function rootName(/** @type {ts.Expression} */ expression) {
  for (;;) {
    if (ts.isIdentifier(expression)) return expression.text;
    if (ts.isPropertyAccessExpression(expression) || ts.isCallExpression(expression)) expression = expression.expression;
    else return null;
  }
}

/** The limits a call of a case or hook function gives: each `timeout` of an options object among its arguments, and each argument after its function. */
export function limitsOf(/** @type {ts.CallExpression} */ call) {
  const body = call.arguments.findIndex((argument) => ts.isArrowFunction(argument) || ts.isFunctionExpression(argument));
  return call.arguments.flatMap((argument, index) => (ts.isObjectLiteralExpression(argument) ? named(argument, "timeout") : body >= 0 && index > body ? [argument] : []));
}

/** The properties of `object` named `name`, written with a value or as a shorthand. */
function named(/** @type {ts.ObjectLiteralExpression} */ object, /** @type {string} */ name) {
  return object.properties.filter((property) => (ts.isPropertyAssignment(property) || ts.isShorthandPropertyAssignment(property)) && property.name.getText() === name);
}

/** Whether `declaration`, a called function's, is a timer a declaration file declares. */
function isTimer(/** @type {ts.Declaration} */ declaration) {
  if (!declaration.getSourceFile().isDeclarationFile) return false;
  const name = nameOf(declaration);
  if (name === "setTimeout" || name === "setInterval") return true;
  if (name !== "timeout") return false;
  for (let node = declaration.parent; !ts.isSourceFile(node); node = node.parent) if (nameOf(node) === "AbortSignal") return true;
  return false;
}

/** The name `node` declares, where it declares one by an identifier. */
function nameOf(/** @type {ts.Node} */ node) {
  const name = /** @type {{ name?: ts.Node }} */ (node).name;
  return name !== undefined && ts.isIdentifier(name) ? name.text : null;
}

/** Whether `node` is a constant, or a parameter's default, that is a figure. */
function isFigure(/** @type {ts.Node} */ node) {
  if (!(ts.isVariableDeclaration(node) || ts.isParameter(node) || ts.isBindingElement(node))) return false;
  if (!FIGURE.test(nameOf(node) ?? "") || node.initializer === undefined || !written(node.initializer)) return false;
  if (ts.isVariableDeclaration(node)) return (node.parent.flags & ts.NodeFlags.Const) !== 0;
  return ts.isParameter(node) || ts.isParameter(ts.walkUpBindingElementsAndPatterns(node));
}

/** Whether `expression` is a value written at its place: numbers and names joined by arithmetic, with a number or a name in capitals among them, and no call. */
function written(/** @type {ts.Expression} */ expression) {
  let anchored = false;
  /** Whether `node` is made of numbers and names alone, noting a number or a name in capitals. */
  const holds = (/** @type {ts.Node} */ node) => {
    if (ts.isNumericLiteral(node) || (ts.isIdentifier(node) && CAPITALS.test(node.text))) anchored = true;
    if (ts.isNumericLiteral(node) || ts.isIdentifier(node)) return true;
    if (ts.isPropertyAccessExpression(node) || ts.isParenthesizedExpression(node)) return holds(node.expression);
    if (ts.isPrefixUnaryExpression(node)) return holds(node.operand);
    if (ts.isBinaryExpression(node)) return holds(node.left) && holds(node.right);
    return false;
  };
  return holds(expression) && anchored;
}

/**
 * The lines, from 0, of `source` that `pattern` finds in the text of a
 * string or a template literal, each once; for `CLOCK`, also each line whose
 * code reads a clock, by the expression.
 */
function literalLines(/** @type {ts.SourceFile} */ source, /** @type {RegExp} */ pattern) {
  /** @type {number[]} */
  const lines = [];
  const visit = (/** @type {ts.Node} */ node) => {
    if (pattern === CLOCK && ts.isPropertyAccessExpression(node) && CLOCK_READ.test(node.getText(source).replace(/\s+/gu, ""))) lines.push(source.getLineAndCharacterOfPosition(node.getStart(source)).line);
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      const first = source.getLineAndCharacterOfPosition(node.getStart(source)).line;
      node.getText(source).split("\n").forEach((text, index) => {
        if (pattern.test(text)) lines.push(first + index);
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return [...new Set(lines)];
}

/** The text of a string or a template literal, with `0` for each substitution, or null for any other expression. */
function literalText(/** @type {ts.Node} */ node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map((span) => `0${span.literal.text}`).join("");
  return null;
}

/**
 * The lines, from 0, of `source` whose literals give a case, a hook or a
 * wait of a test file's text a limit or a bound, each once, where a line of
 * a literal of `source` opens `// layer: `, and none where none does.
 */
function textLines(/** @type {ts.SourceFile} */ source) {
  /** @type {{ text: string, lines: number[] }[]} */
  const texts = [];
  const lineOfPosition = (/** @type {number} */ position) => source.getLineAndCharacterOfPosition(position).line;
  /** Each line of `node`'s text with the line of `source` it stands on, and none for an expression that is no literal. */
  const linesOf = (/** @type {ts.Node} */ node) => {
    const text = literalText(node);
    if (text === null) return [];
    const first = lineOfPosition(node.getStart(source));
    const last = lineOfPosition(node.getEnd());
    return text.split("\n").map((each, index) => ({ text: each, line: Math.min(first + index, last) }));
  };
  const add = (/** @type {{ text: string, line: number }[]} */ lines) => texts.push({ text: lines.map((each) => each.text).join("\n"), lines: lines.map((each) => each.line) });
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isArrayLiteralExpression(node) && node.elements.some((element) => literalText(element) !== null)) add(node.elements.flatMap(linesOf));
    else if (literalText(node) !== null) add(linesOf(node));
    else ts.forEachChild(node, visit);
  };
  visit(source);
  if (!texts.some(({ text }) => LAYER_LINE.test(text))) return [];
  /** @type {number[]} */
  const lines = [];
  for (const { text, lines: at } of texts) {
    const parsed = ts.createSourceFile("text.ts", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    for (const node of textPlaces(parsed)) lines.push(/** @type {number} */ (at[parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line]));
  }
  return [...new Set(lines)];
}

/** The places of `text`, a test file's text, that give a case, a hook or a wait a limit or a bound. */
function textPlaces(/** @type {ts.SourceFile} */ text) {
  const vitest = new Set([...VITEST, ...vitestNames(text)]);
  /** @type {ts.Node[]} */
  const found = [];
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isCallExpression(node)) {
      if (vitest.has(rootName(node.expression) ?? "")) found.push(...limitsOf(node));
      const slot = WAIT_SLOTS.get(ts.isIdentifier(node.expression) ? node.expression.text : ts.isPropertyAccessExpression(node.expression) ? node.expression.name.text : "");
      const options = slot === undefined ? undefined : node.arguments[slot.index];
      if (options !== undefined && ts.isObjectLiteralExpression(options)) found.push(...named(options, "ms"));
    }
    if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) && CONFIGURED.has(node.name.getText(text))) found.push(node);
    ts.forEachChild(node, visit);
  };
  visit(text);
  return found;
}

/**
 * The value each call of `calls` hands a function of `seeds` at its slot,
 * the bound of a wait of `WAITS` or the timeout of a call of
 * `node:child_process`, directly or through a function that hands its own
 * parameter on as that value, where the value is not that parameter itself,
 * and the default of each parameter such a function takes the value as, each
 * with its file's path.
 *
 * @param {Map<string, ts.SourceFile>} sources
 * @param {Map<ts.CallExpression, ts.Declaration | undefined>} calls
 * @param {ts.TypeChecker} checker
 * @param {[ts.Node, Slot][]} seeds
 * @returns {[string, ts.Node][]}
 */
function followedPlaces(sources, calls, checker, seeds) {
  /** @type {Map<ts.Node, Slot[]>} */
  const slots = new Map();
  const take = (/** @type {ts.Node} */ taker, /** @type {Slot} */ slot) => {
    const held = slots.get(taker) ?? [];
    if (held.some((each) => each.index === slot.index && each.property === slot.property)) return false;
    slots.set(taker, [...held, slot]);
    return true;
  };
  for (const [seed, slot] of seeds) take(seed, slot);
  const slotsOf = (/** @type {ts.Declaration | undefined} */ called) => slots.get(/** @type {ts.Node} */ (called)) ?? [];
  for (let grew = true; grew; ) {
    grew = false;
    for (const [call, called] of calls) for (const slot of slotsOf(called)) for (const on of handedOn(call, slot, checker).takers) if (take(on.taker, on.slot)) grew = true;
  }
  const pathOf = (/** @type {ts.Node} */ node) => /** @type {string} */ ([...sources].find(([, source]) => source === node.getSourceFile())?.[0]);
  /** @type {[string, ts.Node][]} */
  const found = [];
  for (const [call, called] of calls) for (const slot of slotsOf(called)) {
    const handed = handedAt(call, slot);
    if (handed !== null && !handedOn(call, slot, checker).itself) found.push([pathOf(call), handed.node]);
  }
  for (const [taker, held] of slots) for (const slot of held) {
    const given = defaultOf(/** @type {ts.SignatureDeclaration} */ (taker), slot);
    if (given !== null) found.push([pathOf(taker), given]);
  }
  return found;
}

/**
 * Each property whose name ends in `Ms` of an object literal that a call or
 * a `new` of `sources` hands as an argument, where the checker resolves the
 * property, in the type the argument's place expects, to a declaration under
 * `source`, the folder of the app's own code, with its file's path. A literal
 * handed as a variable, one another module exports among them, is followed to
 * the variable's first value, a spread to what it spreads, an `as` or
 * parentheses to what they hold, and a property whose value is a literal to
 * that literal, in the type of the property. A property declared anywhere
 * else, such as a field of a record of the suite's own, is no option. Where
 * the option's
 * value is the parameter of the function that hands it, or is computed from
 * one, the option is followed as `wait` follows a bound (`followedPlaces`):
 * each value the function's callers hand as that parameter, and its default,
 * is a place, and an option that is that parameter itself is none.
 *
 * @param {Map<string, ts.SourceFile>} sources
 * @param {Map<ts.CallExpression, ts.Declaration | undefined>} calls
 * @param {ts.TypeChecker} checker
 * @param {string} source
 * @returns {[string, ts.Node][]}
 */
function optionPlaces(sources, calls, checker, source) {
  /** @type {Set<ts.Node>} */
  const found = new Set();
  /** @type {[ts.Node, Slot][]} */
  const seeds = [];
  const symbolOf = valueSymbols(checker);
  const pathOf = (/** @type {ts.Node} */ node) => [...sources].find(([, file]) => file === node.getSourceFile())?.[0];
  /** @type {Set<ts.Node>} */
  const seen = new Set();
  const declaredIn = (/** @type {ts.Symbol | undefined} */ symbol) => (symbol?.declarations ?? []).some((declaration) => declaration.getSourceFile().fileName.startsWith(source));
  /** The property `name` of `type`, or of each type a union of it joins. */
  const propertiesOf = (/** @type {ts.Type} */ type, /** @type {string} */ name) => (type.isUnion() ? type.types : [type]).flatMap((each) => checker.getPropertyOfType(each, name) ?? []);
  const follow = (/** @type {ts.Expression} */ expression, /** @type {ts.Type} */ type) => {
    if (seen.has(expression)) return;
    seen.add(expression);
    if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression) || ts.isSatisfiesExpression(expression)) follow(expression.expression, type);
    else if (ts.isIdentifier(expression)) {
      const symbol = checker.getSymbolAtLocation(expression);
      // A name another module exports stands for that module's declaration.
      const declaration = (symbol !== undefined && (symbol.flags & ts.SymbolFlags.Alias) !== 0 ? checker.getAliasedSymbol(symbol) : symbol)?.valueDeclaration;
      if (declaration !== undefined && ts.isVariableDeclaration(declaration) && declaration.initializer !== undefined) follow(declaration.initializer, type);
    } else if (ts.isObjectLiteralExpression(expression))
      for (const property of expression.properties) {
        if (ts.isSpreadAssignment(property)) follow(property.expression, type);
        if (!ts.isPropertyAssignment(property) && !ts.isShorthandPropertyAssignment(property)) continue;
        const name = ts.isIdentifier(property.name) || ts.isStringLiteral(property.name) ? property.name.text : null;
        if (name === null) continue;
        const targets = propertiesOf(type, name);
        if (OPTION.test(name) && targets.some(declaredIn)) {
          if (pathOf(property) === undefined) continue;
          const value = ts.isPropertyAssignment(property) ? property.initializer : property.name;
          if (parameterOf(value, symbolOf) === null) found.add(property);
          for (const { taker, slot } of takersOf(value, symbolOf)) seeds.push([taker, slot]);
        } else if (ts.isPropertyAssignment(property)) for (const target of targets) follow(property.initializer, checker.getTypeOfSymbolAtLocation(target, property));
      }
  };
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isCallExpression(node) || ts.isNewExpression(node))
      for (const argument of node.arguments ?? []) {
        const type = checker.getContextualType(argument);
        if (type !== undefined) follow(argument, type);
      }
    ts.forEachChild(node, visit);
  };
  for (const file of sources.values()) visit(file);
  return [...[...found].map((node) => /** @type {[string, ts.Node]} */ ([pathOf(node), node])), ...followedPlaces(sources, calls, checker, seeds)];
}

/**
 * Each function of `source` that computes a deadline by adding its own
 * parameter, a property of it or a name its patterns bind, alone or in an
 * expression, to a call of `Date.now` or `performance.now`, with the slot
 * that parameter is to it: a wait outside `waits.ts`, whose callers hand it
 * a bound as a caller of `until` does.
 *
 * @param {ts.SourceFile} source
 * @param {ts.TypeChecker} checker
 * @returns {[ts.Node, Slot][]}
 */
function deadlineSeeds(source, checker) {
  /** @type {[ts.Node, Slot][]} */
  const seeds = [];
  const symbolOf = (/** @type {ts.Node} */ node) => checker.getSymbolAtLocation(node);
  const isClock = (/** @type {ts.Expression} */ side) => ts.isCallExpression(side) && DEADLINE_CLOCK.test(side.expression.getText(source).replace(/\s+/gu, ""));
  const read = (/** @type {ts.Node} */ node) => {
    const origin = parameterOf(node, symbolOf);
    if (origin !== null) seeds.push([origin.taker, origin.slot]);
    else ts.forEachChild(node, read);
  };
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      if (isClock(node.left)) read(node.right);
      else if (isClock(node.right)) read(node.left);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return seeds;
}

/**
 * @typedef {{ node: ts.Node, value: ts.Node, whole: boolean }} Handed
 * What a call hands as a bound: the place, the expression its value is, and
 * whether the expression is the whole options object the bound is a
 * property of.
 */

/**
 * What `call` hands at `slot`, or null where it hands nothing there.
 *
 * @param {ts.CallExpression} call
 * @param {Slot} slot
 * @returns {Handed | null}
 */
function handedAt(call, slot) {
  const argument = call.arguments[slot.index];
  if (argument === undefined) return null;
  if (slot.property === null) return { node: argument, value: argument, whole: false };
  if (!ts.isObjectLiteralExpression(argument)) return { node: argument, value: argument, whole: true };
  const [property] = named(argument, slot.property);
  if (property === undefined) return null;
  return { node: property, value: ts.isPropertyAssignment(property) ? property.initializer : property.name, whole: false };
}

/**
 * @typedef {{ taker: ts.SignatureDeclaration, slot: Slot }} Taker
 * A function that takes a wait's bound as its own parameter, and the slot
 * that parameter is to it.
 */

/**
 * Each function whose own parameter the bound `call` hands at `slot` reads,
 * with the slot that parameter is to that function, and whether the bound is
 * that parameter itself and not a value computed from it. A bound reads a
 * parameter where it is one `parameterOf` names, or names a variable whose
 * first value reads one; where the call hands the options it was given
 * whole, the bound is the parameter itself.
 *
 * @param {ts.CallExpression} call
 * @param {Slot} slot
 * @param {ts.TypeChecker} checker
 * @returns {{ takers: Taker[], itself: boolean }}
 */
function handedOn(call, slot, checker) {
  const handed = handedAt(call, slot);
  if (handed === null) return { takers: [], itself: false };
  const symbolOf = valueSymbols(checker);
  const itself = parameterOf(handed.value, symbolOf);
  if (handed.whole) return itself === null || itself.slot.property !== null ? { takers: [], itself: false } : { takers: [{ taker: itself.taker, slot: { index: itself.slot.index, property: slot.property } }], itself: true };
  if (itself !== null) return { takers: [itself], itself: true };
  return { takers: takersOf(handed.value, symbolOf), itself: false };
}

/** The symbol of a name, the value's where the name is a shorthand property's. */
function valueSymbols(/** @type {ts.TypeChecker} */ checker) {
  return (/** @type {ts.Node} */ node) => (ts.isShorthandPropertyAssignment(node.parent) && node.parent.name === node ? checker.getShorthandAssignmentValueSymbol(node.parent) : checker.getSymbolAtLocation(node));
}

/**
 * Each function whose own parameter `value` reads, with the slot that
 * parameter is to it: where `value` is one `parameterOf` names, holds one, or
 * names a variable whose first value reads one.
 *
 * @param {ts.Node} value
 * @param {(node: ts.Node) => ts.Symbol | undefined} symbolOf
 * @returns {Taker[]}
 */
function takersOf(value, symbolOf) {
  /** @type {Taker[]} */
  const takers = [];
  /** @type {Set<ts.Node>} */
  const seen = new Set();
  const read = (/** @type {ts.Node} */ node) => {
    if (seen.has(node)) return;
    seen.add(node);
    const origin = parameterOf(node, symbolOf);
    if (origin !== null) takers.push(origin);
    else if (ts.isIdentifier(node)) {
      const declaration = symbolOf(node)?.valueDeclaration;
      if (declaration !== undefined && ts.isVariableDeclaration(declaration) && declaration.initializer !== undefined) read(declaration.initializer);
    } else ts.forEachChild(node, read);
  };
  read(value);
  return takers;
}

/**
 * The function whose own parameter `node` is, a property of it, or a name
 * its pattern or a pattern of the function's body binds from it, with the
 * slot it is to that function, or null where it is none of these.
 *
 * @param {ts.Node} node
 * @param {(node: ts.Node) => ts.Symbol | undefined} symbolOf
 * @returns {Taker | null}
 */
function parameterOf(node, symbolOf) {
  /** @type {string | null} */
  let property = null;
  if (ts.isPropertyAccessExpression(node)) {
    property = node.name.text;
    node = node.expression;
  }
  const declaration = symbolOf(node)?.valueDeclaration;
  if (declaration === undefined) return null;
  if (ts.isParameter(declaration)) return { taker: declaration.parent, slot: { index: declaration.parent.parameters.indexOf(declaration), property } };
  if (property !== null || !ts.isBindingElement(declaration) || !ts.isObjectBindingPattern(declaration.parent)) return null;
  const bound = declaration.parent.parent;
  const parameter = ts.isParameter(bound) ? bound : ts.isVariableDeclaration(bound) && bound.initializer !== undefined ? symbolOf(bound.initializer)?.valueDeclaration : undefined;
  if (parameter === undefined || !ts.isParameter(parameter)) return null;
  return { taker: parameter.parent, slot: { index: parameter.parent.parameters.indexOf(parameter), property: (declaration.propertyName ?? declaration.name).getText() } };
}

/** The default `taker` gives the parameter at `slot`: in the parameter's own default or pattern, or in a pattern of its body that binds from the parameter; or null where it gives none. */
function defaultOf(/** @type {ts.SignatureDeclaration} */ taker, /** @type {Slot} */ slot) {
  const parameter = /** @type {ts.ParameterDeclaration} */ (taker.parameters[slot.index]);
  const property = slot.property;
  if (property === null) return parameter.initializer === undefined ? null : parameter;
  const element = (/** @type {ts.ObjectBindingPattern} */ pattern) => pattern.elements.find((each) => (each.propertyName ?? each.name).getText() === property && each.initializer !== undefined) ?? null;
  if (ts.isObjectBindingPattern(parameter.name)) return element(parameter.name);
  /** @type {ts.Node | null} */
  let found = null;
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name) && node.initializer !== undefined && node.initializer.getText() === parameter.name.getText()) found ??= element(node.name);
    ts.forEachChild(node, visit);
  };
  visit(taker);
  return found;
}

/** The order of two places: by path, line, column, then kind. */
function byPlace(/** @type {Place} */ a, /** @type {Place} */ b) {
  return byPath(a.path, b.path) || a.line - b.line || a.column - b.column || KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind);
}

/** The order of two paths, by their UTF-16 code units, which does not change with the locale. */
function byPath(/** @type {string} */ a, /** @type {string} */ b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * The text of each file the command reads under `top`, by its path from
 * `top` with `/` between its parts: each file under a folder of `READ`,
 * outside `FIXTURES`, and each file of `READ`.
 *
 * @param {string} top
 * @returns {Record<string, string>}
 */
export function treeTexts(top) {
  /** @type {Record<string, string>} */
  const texts = {};
  for (const place of READ) {
    const at = join(top, place);
    if (statSync(at).isFile()) {
      texts[place] = readFileSync(at, "utf8");
      continue;
    }
    for (const entry of readdirSync(at, { recursive: true, withFileTypes: true })) {
      const path = relative(top, join(entry.parentPath, entry.name)).split(sep).join("/");
      if (entry.isFile() && !path.startsWith(`${FIXTURES}/`)) texts[path] = readFileSync(join(top, path), "utf8");
    }
  }
  return texts;
}

/**
 * Prints with `out` each place of the files the command reads under `top`,
 * under the options of `apps/desktop/tsconfig.json`, names with `err` each
 * file whose parse gives a syntax error, and gives the exit code.
 *
 * @param {string} top
 * @param {(text: string) => void} out
 * @param {(text: string) => void} err
 * @returns {number}
 */
export function main(top, out, err) {
  let texts;
  let options;
  try {
    texts = treeTexts(top);
    const configuration = ts.readConfigFile(join(top, "apps/desktop/tsconfig.json"), ts.sys.readFile);
    if (configuration.error !== undefined) throw new Error(ts.flattenDiagnosticMessageText(configuration.error.messageText, "\n"));
    options = ts.convertCompilerOptionsFromJson(configuration.config.compilerOptions, join(top, "apps/desktop")).options;
  } catch (error) {
    err(`The files of the limits could not be read: ${/** @type {Error} */ (error).message}\n`);
    return 2;
  }
  const { places: found, unparsed } = places(texts, top, options);
  for (const place of found) out(`${lineOf(place)}\n`);
  for (const path of unparsed) err(`${path} does not parse, so its places are not listed.\n`);
  return unparsed.length === 0 ? 0 : 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(
    process.cwd(),
    (text) => process.stdout.write(text),
    (text) => process.stderr.write(text),
  );
}
