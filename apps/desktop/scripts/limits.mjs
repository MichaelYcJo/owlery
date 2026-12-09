// Each place of the suite that sets a limit, a bound, a timeout or a timer,
// or reads a clock, run at the repository's top (issue #1141):
//
//   node apps/desktop/scripts/limits.mjs
//
// It reads each file of code under `apps/desktop/test`, outside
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
//   `apps/desktop/test/waits.ts`, directly or through each function that
//   hands its own parameter on as that bound, and the default of each such
//   parameter. The checker resolves each call to the function it calls, so a
//   helper is followed by what it is and not by its name. A function hands a
//   parameter on where the bound it hands names the parameter, a property of
//   it, or a name the parameter's pattern, or a pattern of the function's
//   body that binds from the parameter, binds; where it hands the options it
//   was given whole; and where the bound is computed from such a name,
//   directly or through a constant of the function, as a deadline is. A
//   bound that is the parameter itself is no place of its own, and a bound
//   computed from it is one.
// - `process`: a `timeout` option of a call of `node:child_process`.
// - `timer`: a call of `setTimeout`, `setInterval` or `AbortSignal.timeout`,
//   as a declaration file declares them, under any name it is called by.
// - `figure`: a constant, or a parameter's default, whose name ends in `MS`
//   or `Ms` and whose value is written at the place: numbers and names
//   joined by arithmetic, with a number or a name in capitals among them, and
//   no call.
// - `clock`: a line that reads `performance.now`, `Date.now` or
//   `process.hrtime`, in code or in a string.
// - `text`: in a file a line of whose literals opens `// layer: `, a line of
//   a string or a template literal that gives a case, a hook or a wait of a
//   test file's text a limit or a bound. The literals of an array, each a
//   line, are read as one text, and each other literal as a text of its own,
//   with `0` for each substitution of a template; each text is parsed and
//   read as `limit` reads code, with vitest's names wherever the text does
//   not import them, and for a call named `until` or `within` whose options
//   name `ms`.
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

/** The kinds of a place, in the order a line of one place sorts them. */
export const KINDS = ["limit", "wait", "process", "timer", "figure", "clock", "text", "job"];

/** A file the parser reads. */
const CODE = /\.(?:ts|mts|mjs|js)$/u;

/** The waits whose bound the kind `wait` lists, and the module that declares them. */
const WAITS = "apps/desktop/test/waits.ts";

/**
 * @typedef {{ index: number, property: string | null }} Slot
 * Where a function takes a wait's bound: the argument at `index`, or the
 * property `property` of it where one is named.
 */

/** @type {Readonly<Record<string, Slot>>} */
const WAIT_SLOTS = { until: { index: 2, property: "ms" }, within: { index: 1, property: "ms" } };

/** The functions of vitest that take a case's or a hook's limit. */
const VITEST = new Set(["it", "test", "describe", "suite", "beforeAll", "beforeEach", "afterAll", "afterEach", "aroundAll", "aroundEach", "onTestFailed", "onTestFinished"]);

/** The configuration's limits. */
const CONFIGURED = new Set(["testTimeout", "hookTimeout"]);

/** A read of a clock in a line. */
const CLOCK = /\b(?:performance\.now|Date\.now|process\.hrtime)\b/u;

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
    const source = program.getSourceFile(join(top, path));
    if (source === undefined || program.getSyntacticDiagnostics(source).length > 0) unparsed.push(path);
    else sources.set(path, source);
  }
  /** @type {Map<ts.CallExpression, ts.Declaration | undefined>} */
  const calls = new Map();
  for (const [path, source] of sources) {
    const add = (/** @type {string} */ kind, /** @type {ts.Node} */ node) => found.push(placeOf(kind, path, source, node));
    const vitest = vitestNames(source);
    const visit = (/** @type {ts.Node} */ node) => {
      if (ts.isCallExpression(node)) {
        const called = checker.getResolvedSignature(node)?.declaration;
        calls.set(node, called);
        if (vitest.has(rootName(node.expression) ?? "")) for (const limit of limitsOf(node)) add("limit", limit);
        if (called !== undefined && called.getSourceFile().fileName.endsWith("/@types/node/child_process.d.ts")) for (const timeout of optionsNamed(node, "timeout")) add("process", timeout);
        if (called !== undefined && isTimer(called)) add("timer", node);
      }
      if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) && CONFIGURED.has(node.name.getText(source))) add("limit", node);
      if (isFigure(node)) add("figure", node);
      ts.forEachChild(node, visit);
    };
    visit(source);
    for (const line of clockLines(source)) found.push(lineAt("clock", path, source, line));
    for (const line of textLines(source)) found.push(lineAt("text", path, source, line));
  }
  for (const [path, node] of waitPlaces(sources, calls, checker)) found.push(placeOf("wait", path, node.getSourceFile(), node));
  for (const [path, text] of Object.entries(texts)) {
    if (!/\.ya?ml$/u.test(path)) continue;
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
  const settings = { allowJs: true, noEmit: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, ...options };
  const host = ts.createCompilerHost(settings, true);
  const given = new Map(Object.entries(texts).map(([path, text]) => [join(top, path), text]));
  const { getSourceFile, fileExists, readFile, directoryExists } = host;
  host.getSourceFile = (fileName, language, onError, fresh) => {
    const text = given.get(fileName);
    return text === undefined ? getSourceFile.call(host, fileName, language, onError, fresh) : ts.createSourceFile(fileName, text, language, true);
  };
  host.fileExists = (fileName) => given.has(fileName) || fileExists.call(host, fileName);
  host.readFile = (fileName) => given.get(fileName) ?? readFile.call(host, fileName);
  // The resolution of a module looks for a folder before it looks for a file in it, so each folder that holds a given file stands.
  const folders = new Set([...given.keys()].flatMap((fileName) => fileName.split(sep).slice(1, -1).map((_, index, parts) => sep + parts.slice(0, index + 1).join(sep))));
  host.directoryExists = (folder) => folders.has(folder) || (directoryExists?.call(host, folder) ?? true);
  return ts.createProgram({ rootNames: code.map((path) => join(top, path)), options: settings, host });
}

/** The place of `kind` at `node` of `source`, the file at `path`. */
function placeOf(/** @type {string} */ kind, /** @type {string} */ path, /** @type {ts.SourceFile} */ source, /** @type {ts.Node} */ node) {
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
function rootName(/** @type {ts.Expression} */ expression) {
  for (;;) {
    if (ts.isIdentifier(expression)) return expression.text;
    if (ts.isPropertyAccessExpression(expression) || ts.isCallExpression(expression)) expression = expression.expression;
    else return null;
  }
}

/** Whether `node` is a function written in place. */
function isFunction(/** @type {ts.Node} */ node) {
  return ts.isArrowFunction(node) || ts.isFunctionExpression(node);
}

/** The limits a call of a case or hook function gives: each `timeout` of an options object after its first argument, and each argument after its function that is no function or object. */
function limitsOf(/** @type {ts.CallExpression} */ call) {
  const body = call.arguments.findIndex(isFunction);
  /** @type {ts.Node[]} */
  const limits = [];
  call.arguments.forEach((argument, index) => {
    if (index === 0) return;
    if (ts.isObjectLiteralExpression(argument)) limits.push(...named(argument, "timeout"));
    else if (body >= 0 && index > body && !isFunction(argument)) limits.push(argument);
  });
  return limits;
}

/** Each property named `name` of each object written in place among `call`'s arguments. */
function optionsNamed(/** @type {ts.CallExpression} */ call, /** @type {string} */ name) {
  return call.arguments.flatMap((argument) => (ts.isObjectLiteralExpression(argument) ? named(argument, name) : []));
}

/** The properties of `object` named `name`, written with a value or as a shorthand. */
function named(/** @type {ts.ObjectLiteralExpression} */ object, /** @type {string} */ name) {
  return object.properties.filter((property) => (ts.isPropertyAssignment(property) || ts.isShorthandPropertyAssignment(property)) && ts.isIdentifier(property.name) && property.name.text === name);
}

/** Whether `declaration`, a called function's, is a timer a declaration file declares. */
function isTimer(/** @type {ts.Declaration} */ declaration) {
  if (!declaration.getSourceFile().isDeclarationFile) return false;
  const name = nameOf(declaration);
  if (name === "setTimeout" || name === "setInterval") return true;
  if (name !== "timeout") return false;
  for (let node = declaration.parent; node !== undefined && !ts.isSourceFile(node); node = node.parent) if (nameOf(node) === "AbortSignal") return true;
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
  if (!ts.isIdentifier(node.name) || !FIGURE.test(node.name.text) || node.initializer === undefined || !written(node.initializer)) return false;
  if (ts.isVariableDeclaration(node)) return ts.isVariableDeclarationList(node.parent) && (node.parent.flags & ts.NodeFlags.Const) !== 0;
  if (ts.isParameter(node)) return true;
  let pattern = node.parent;
  while (ts.isObjectBindingPattern(pattern) || ts.isArrayBindingPattern(pattern) || ts.isBindingElement(pattern)) pattern = pattern.parent;
  return ts.isParameter(pattern);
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

/** The lines, from 0, of `source` that read a clock: in code, by the expression, and in a literal, by its text. */
function clockLines(/** @type {ts.SourceFile} */ source) {
  /** @type {Set<number>} */
  const lines = new Set();
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isPropertyAccessExpression(node) && CLOCK_READ.test(node.getText(source).replace(/\s+/gu, ""))) lines.add(source.getLineAndCharacterOfPosition(node.getStart(source)).line);
    if (isLiteral(node)) {
      const first = source.getLineAndCharacterOfPosition(node.getStart(source)).line;
      node.getText(source).split("\n").forEach((text, index) => {
        if (CLOCK.test(text)) lines.add(first + index);
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return [...lines];
}

/** Whether `node` is a string or a part of a template literal. */
function isLiteral(/** @type {ts.Node} */ node) {
  return ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node);
}

/** The text of a string or a template literal, with `0` for each substitution, or null for any other expression. */
function literalText(/** @type {ts.Node} */ node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map((span) => `0${span.literal.text}`).join("");
  return null;
}

/**
 * The lines, from 0, of `source` whose literals give a case, a hook or a
 * wait of a test file's text a limit or a bound, where a line of a literal
 * of `source` opens `// layer: `, and none where none does.
 */
function textLines(/** @type {ts.SourceFile} */ source) {
  /** @type {{ text: string, lines: number[] }[]} */
  const texts = [];
  const lineOfPosition = (/** @type {number} */ position) => source.getLineAndCharacterOfPosition(position).line;
  /** Each line of `node`'s text with the line of `source` it stands on, or an empty line for an expression that is no literal. */
  const linesOf = (/** @type {ts.Node} */ node) => {
    const text = literalText(node);
    if (text === null) return [{ text: "", line: lineOfPosition(node.getStart(source)) }];
    const first = lineOfPosition(node.getStart(source));
    const last = lineOfPosition(node.getEnd());
    return text.split("\n").map((each, index) => ({ text: each, line: Math.min(first + index, last) }));
  };
  const add = (/** @type {{ text: string, line: number }[]} */ lines) => texts.push({ text: lines.map((each) => each.text).join("\n"), lines: lines.map((each) => each.line) });
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isArrayLiteralExpression(node) && node.elements.some((element) => literalText(element) !== null)) {
      add(node.elements.flatMap(linesOf));
      for (const element of node.elements) if (literalText(element) === null) ts.forEachChild(element, visit);
      return;
    }
    if (literalText(node) !== null) add(linesOf(node));
    else ts.forEachChild(node, visit);
  };
  visit(source);
  if (!texts.some(({ text }) => LAYER_LINE.test(text))) return [];
  /** @type {Set<number>} */
  const lines = new Set();
  for (const { text, lines: at } of texts) {
    const parsed = ts.createSourceFile("text.ts", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    for (const node of textPlaces(parsed)) lines.add(/** @type {number} */ (at[parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line]));
  }
  return [...lines];
}

/** The places of `text`, a test file's text, that give a case, a hook or a wait a limit or a bound. */
function textPlaces(/** @type {ts.SourceFile} */ text) {
  const vitest = new Set([...VITEST, ...vitestNames(text)]);
  /** @type {ts.Node[]} */
  const found = [];
  const visit = (/** @type {ts.Node} */ node) => {
    if (ts.isCallExpression(node)) {
      if (vitest.has(rootName(node.expression) ?? "")) found.push(...limitsOf(node));
      const name = ts.isIdentifier(node.expression) ? node.expression.text : ts.isPropertyAccessExpression(node.expression) ? node.expression.name.text : "";
      const slot = Object.hasOwn(WAIT_SLOTS, name) ? WAIT_SLOTS[name] : undefined;
      const options = slot === undefined ? undefined : node.arguments[slot.index];
      if (slot !== undefined && options !== undefined && ts.isObjectLiteralExpression(options)) found.push(...named(options, /** @type {string} */ (slot.property)));
    }
    if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) && CONFIGURED.has(node.name.getText(text))) found.push(node);
    ts.forEachChild(node, visit);
  };
  visit(text);
  return found;
}

/**
 * The bound each call of `calls` hands a wait of `WAITS`, directly or
 * through a function that hands its own parameter on as that bound, where
 * the call does not itself hand on a parameter, and the default of each
 * parameter such a function takes the bound as, each with its file's path.
 *
 * @param {Map<string, ts.SourceFile>} sources
 * @param {Map<ts.CallExpression, ts.Declaration | undefined>} calls
 * @param {ts.TypeChecker} checker
 * @returns {[string, ts.Node][]}
 */
function waitPlaces(sources, calls, checker) {
  /** @type {Map<ts.Node, Slot[]>} */
  const slots = new Map();
  const take = (/** @type {ts.Node} */ taker, /** @type {Slot} */ slot) => {
    const held = slots.get(taker) ?? [];
    if (held.some((each) => each.index === slot.index && each.property === slot.property)) return false;
    slots.set(taker, [...held, slot]);
    return true;
  };
  const waits = sources.get(WAITS);
  if (waits !== undefined) for (const statement of waits.statements) if (ts.isFunctionDeclaration(statement) && statement.name !== undefined && Object.hasOwn(WAIT_SLOTS, statement.name.text)) take(statement, /** @type {Slot} */ (WAIT_SLOTS[statement.name.text]));
  for (let grew = true; grew; ) {
    grew = false;
    for (const [call, called] of calls) for (const slot of (called === undefined ? undefined : slots.get(called)) ?? []) for (const on of handedOn(call, slot, checker).takers) if (take(on.taker, on.slot)) grew = true;
  }
  const pathOf = (/** @type {ts.Node} */ node) => /** @type {string} */ ([...sources].find(([, source]) => source === node.getSourceFile())?.[0]);
  /** @type {[string, ts.Node][]} */
  const found = [];
  for (const [call, called] of calls) for (const slot of (called === undefined ? undefined : slots.get(called)) ?? []) {
    const handed = handedAt(call, slot);
    if (handed !== null && !handedOn(call, slot, checker).itself) found.push([pathOf(call), handed.node]);
  }
  for (const [taker, held] of slots) for (const slot of held) {
    const given = defaultOf(taker, slot);
    if (given !== null) found.push([pathOf(taker), given]);
  }
  return found;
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
  if (property !== undefined) return { node: property, value: ts.isPropertyAssignment(property) ? property.initializer : property.name, whole: false };
  const spread = argument.properties.find(ts.isSpreadAssignment);
  return spread === undefined ? null : { node: spread, value: spread.expression, whole: true };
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
 * parameter where it names it, a property of it, or a name the parameter's
 * pattern or a pattern the function's body binds from the parameter binds,
 * or names a constant of the function whose value reads one; where the call
 * hands the options it was given whole, the bound is the parameter itself.
 *
 * @param {ts.CallExpression} call
 * @param {Slot} slot
 * @param {ts.TypeChecker} checker
 * @returns {{ takers: Taker[], itself: boolean }}
 */
function handedOn(call, slot, checker) {
  const handed = handedAt(call, slot);
  if (handed === null) return { takers: [], itself: false };
  const symbolOf = (/** @type {ts.Node} */ node) => (ts.isShorthandPropertyAssignment(node.parent) && node.parent.name === node ? checker.getShorthandAssignmentValueSymbol(node.parent) : checker.getSymbolAtLocation(node));
  if (handed.whole) {
    const origin = parameterOf(handed.value, symbolOf);
    return origin === null || origin.slot.property !== null ? { takers: [], itself: false } : { takers: [{ taker: origin.taker, slot: { index: origin.slot.index, property: slot.property } }], itself: true };
  }
  const itself = parameterOf(handed.value, symbolOf);
  if (itself !== null) return { takers: [itself], itself: true };
  /** @type {Taker[]} */
  const takers = [];
  /** @type {Set<ts.Node>} */
  const seen = new Set();
  const read = (/** @type {ts.Node} */ node) => {
    if (seen.has(node)) return;
    seen.add(node);
    const origin = ts.isIdentifier(node) || ts.isPropertyAccessExpression(node) ? parameterOf(node, symbolOf) : null;
    if (origin !== null) return void takers.push(origin);
    if (ts.isIdentifier(node)) {
      const declaration = symbolOf(node)?.valueDeclaration;
      if (declaration !== undefined && ts.isVariableDeclaration(declaration) && declaration.initializer !== undefined && (declaration.parent.flags & ts.NodeFlags.Const) !== 0) read(declaration.initializer);
      return;
    }
    if (ts.isPropertyAccessExpression(node)) return read(node.expression);
    ts.forEachChild(node, read);
  };
  read(handed.value);
  return { takers, itself: false };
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
  if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression)) {
    property = node.name.text;
    node = node.expression;
  }
  if (!ts.isIdentifier(node)) return null;
  const declaration = symbolOf(node)?.valueDeclaration;
  if (declaration === undefined) return null;
  if (ts.isParameter(declaration) && ts.isIdentifier(declaration.name)) return { taker: declaration.parent, slot: { index: declaration.parent.parameters.indexOf(declaration), property } };
  if (property !== null || !ts.isBindingElement(declaration) || !ts.isObjectBindingPattern(declaration.parent)) return null;
  const name = declaration.propertyName ?? declaration.name;
  if (!ts.isIdentifier(name)) return null;
  const bound = declaration.parent.parent;
  /** @type {ts.ParameterDeclaration | undefined} */
  let parameter;
  if (ts.isParameter(bound)) parameter = bound;
  else if (ts.isVariableDeclaration(bound) && bound.initializer !== undefined && ts.isIdentifier(bound.initializer)) {
    const from = symbolOf(bound.initializer)?.valueDeclaration;
    if (from !== undefined && ts.isParameter(from) && ts.isIdentifier(from.name)) parameter = from;
  }
  return parameter === undefined ? null : { taker: parameter.parent, slot: { index: parameter.parent.parameters.indexOf(parameter), property: name.text } };
}

/** The default `taker`, a function, gives the parameter at `slot`: in the parameter's own default or pattern, or in a pattern of its body that binds from the parameter; or null where it gives none. */
function defaultOf(/** @type {ts.Node} */ taker, /** @type {Slot} */ slot) {
  if (!ts.isFunctionLike(taker)) return null;
  const parameter = taker.parameters[slot.index];
  if (parameter === undefined) return null;
  if (slot.property === null) return parameter.initializer === undefined ? null : parameter;
  const property = slot.property;
  const element = (/** @type {ts.ObjectBindingPattern} */ pattern) =>
    pattern.elements.find((each) => {
      const name = each.propertyName ?? each.name;
      return ts.isIdentifier(name) && name.text === property && each.initializer !== undefined;
    });
  if (ts.isObjectBindingPattern(parameter.name)) return element(parameter.name) ?? null;
  if (parameter.initializer !== undefined && ts.isObjectLiteralExpression(parameter.initializer)) {
    const [given] = named(parameter.initializer, property);
    if (given !== undefined) return given;
  }
  const name = parameter.name;
  /** @type {ts.Node | null} */
  let found = null;
  const visit = (/** @type {ts.Node} */ node) => {
    if (found !== null || (node !== taker && ts.isFunctionLike(node))) return;
    if (ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name) && node.initializer !== undefined && ts.isIdentifier(node.initializer) && ts.isIdentifier(name) && node.initializer.text === name.text) found = element(node.name) ?? null;
    ts.forEachChild(node, visit);
  };
  if ("body" in taker && taker.body !== undefined) visit(taker.body);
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
 * `top` with `/` between its parts: each file of code under a folder of
 * `READ`, outside `FIXTURES` and each `node_modules`, and each file of `READ`.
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
      if (entry.isFile() && CODE.test(path) && !path.startsWith(`${FIXTURES}/`) && !path.split("/").includes("node_modules")) texts[path] = readFileSync(join(top, path), "utf8");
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
    const configuration = join(top, "apps/desktop/tsconfig.json");
    const read = ts.readConfigFile(configuration, ts.sys.readFile);
    if (read.error !== undefined) throw new Error(ts.flattenDiagnosticMessageText(read.error.messageText, "\n"));
    options = ts.convertCompilerOptionsFromJson(read.config.compilerOptions, join(top, "apps/desktop")).options;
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
