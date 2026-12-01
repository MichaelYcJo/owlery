// The citations of a unit of code whose unit the cited file does not
// declare, run at the repository's top.
//
//   node apps/desktop/scripts/citations.mjs
//
// A citation is a path that ends in `.ts`, `.mts` or `.mjs`, then `#`, then a
// name, which may hold `.` and a member's name after it, such as
// `apps/desktop/scripts/citations.mjs#stale`. A leading `./` or `../` of the
// path is dropped, and the path names each cited file whose path from the
// top is that path or ends with `/` and that path. The citation stands where
// one of those files declares the name at its top level, read with the
// `typescript` package's parser, and holds the member where one is given and
// the declaration is one that holds members.
//
// The command reads every text file of `CITING` in the working tree, with no
// git, prints one line for each citation it names, opening with the citing
// file's path from the top and the line's number, and exits 1. Where it names
// none it prints one line that says so and exits 0. A place it cannot read
// ends it at 2 with one line on the error output.
//
// The case `apps/desktop/test/citations.test.ts` holds the judgment `stale`
// on given texts and on this repository's working tree, the files at the
// places of `CASE_READS` read by `treeTexts`, and the listing `apps/desktop/scripts/tests-reading.mjs`
// names that case for a path that is or stands under a place of `CASE_READS`.
// The case reads no document under `docs/`, since a change of documents alone
// runs no suite (docs/testing.md *A document the suite reads*), so this
// command is the one reader of a document's citations.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

/** The folders and files whose citations the command reads, each from the repository's top. */
export const CITING = [
  "apps/desktop/src",
  "apps/desktop/test",
  "apps/desktop/scripts",
  "apps/desktop/measurements",
  "apps/desktop/role-bundle",
  "apps/desktop/build.mjs",
  "apps/desktop/vitest.config.mts",
  "scripts",
  "pr-check",
  ".github",
  "docs",
  "CLAUDE.md",
  "README.md",
  "README.ko.md",
];

/** The places of `CITING` the case reads: every one but the documents a change of which alone runs no suite, so each is a folder or a file of code. */
export const CASE_READS = CITING.filter((place) => place !== "docs" && !place.endsWith(".md"));

/** The extensions of a file a citation can name. */
const CITED = [".ts", ".mts", ".mjs"];

/**
 * A citation: a path whose last part ends in one of `CITED`, `#`, a name, and
 * an optional `.` and member's name. The path's first character follows the
 * start of the line or a character no path holds, so a `#` with no path
 * before it, a link to a heading and a unit of another language's file are
 * not read.
 */
const CITATION = /(?<![\w./-])([\w.-]+(?:\/[\w.-]+)*\.(?:ts|mts|mjs))#([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?/g;

/**
 * @typedef {{ path: string, line: number, citation: string, why: string }} Named
 * A citation the judgment names: the citing file's path from the top, the
 * line's number from 1, the citation as written, and why it is named.
 */

/**
 * Each citation in the texts of `citing` whose unit no file of `cited` at the
 * cited path declares, in the order of the citing paths, then of the lines,
 * then of the citations on a line. Each key is a path from the repository's
 * top and each value the file's text; it reads no file.
 *
 * @param {Readonly<Record<string, string>>} citing
 * @param {Readonly<Record<string, string>>} cited
 * @returns {Named[]}
 */
export function stale(citing, cited) {
  const paths = Object.keys(cited);
  /** @type {Map<string, Map<string, Set<string> | null>>} */
  const parsed = new Map();
  const declarations = (/** @type {string} */ path) => {
    let found = parsed.get(path);
    if (found === undefined) {
      found = declared(path, /** @type {string} */ (cited[path]));
      parsed.set(path, found);
    }
    return found;
  };
  /** @type {Named[]} */
  const named = [];
  for (const path of Object.keys(citing).sort(byPath)) {
    const lines = /** @type {string} */ (citing[path]).split("\n");
    lines.forEach((text, index) => {
      for (const match of text.matchAll(CITATION)) {
        const [citation, written, name, member] = /** @type {[string, string, string, string | undefined]} */ (/** @type {unknown} */ (match));
        const target = written.replace(/^(?:\.{1,2}\/)+/, "");
        const files = paths.filter((file) => file === target || file.endsWith(`/${target}`));
        const why = judged(target, name, member, files.map(declarations));
        if (why !== null) named.push({ path, line: index + 1, citation, why });
      }
    });
  }
  return named;
}

/**
 * Why a citation of `name`, and of `member` where one is given, at `target` is
 * named, or null where it stands, given the declarations of each file the
 * path names.
 *
 * @param {string} target
 * @param {string} name
 * @param {string | undefined} member
 * @param {Map<string, Set<string> | null>[]} files
 * @returns {string | null}
 */
function judged(target, name, member, files) {
  if (files.length === 0) return `no file read ends with ${target}`;
  const holders = files.filter((declarations) => declarations.has(name));
  if (holders.length === 0) return `no file at ${target} declares ${name}`;
  if (member === undefined) return null;
  if (holders.some((declarations) => { const members = declarations.get(name); return members === null || members?.has(member); })) return null;
  return `${name} at ${target} holds no member ${member}`;
}

/**
 * The names `text`, the file at `path`, declares at its top level, each with
 * the set of its members where every declaration of the name is a class, an
 * interface, an object type or an enum, and null where one is any other
 * declaration, whose members are not read. A name the file exports from
 * another module, or imports, is no declaration.
 *
 * @param {string} path
 * @param {string} text
 * @returns {Map<string, Set<string> | null>}
 */
export function declared(path, text) {
  // The parser takes the language of the file from the extension of `path`.
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest);
  /** @type {Map<string, Set<string> | null>} */
  const found = new Map();
  /** Records `name` with `members`, where null reads no member, and a name declared twice holds the members of both unless either is null. */
  const add = (/** @type {string} */ name, /** @type {Set<string> | null} */ members) => {
    const before = found.get(name);
    if (before === undefined) found.set(name, members);
    else if (before === null || members === null) found.set(name, null);
    else for (const member of members) before.add(member);
  };
  for (const statement of source.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name !== undefined) add(statement.name.text, null);
    else if (ts.isClassDeclaration(statement) && statement.name !== undefined) add(statement.name.text, membersOf(statement.members));
    else if (ts.isInterfaceDeclaration(statement)) add(statement.name.text, membersOf(statement.members));
    else if (ts.isEnumDeclaration(statement)) add(statement.name.text, membersOf(statement.members));
    else if (ts.isTypeAliasDeclaration(statement)) add(statement.name.text, ts.isTypeLiteralNode(statement.type) ? membersOf(statement.type.members) : null);
    else if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) for (const name of bound(declaration.name)) add(name, null);
  }
  return found;
}

/**
 * The names of `members`, a class's, an interface's, an object type's or an
 * enum's, with a class's constructor and each parameter its constructor
 * declares as a property.
 *
 * @param {ts.NodeArray<ts.ClassElement | ts.TypeElement | ts.EnumMember>} members
 * @returns {Set<string>}
 */
function membersOf(members) {
  /** @type {Set<string>} */
  const names = new Set();
  for (const member of members) {
    if (ts.isConstructorDeclaration(member)) {
      names.add("constructor");
      for (const parameter of member.parameters) if (ts.isParameterPropertyDeclaration(parameter, member) && ts.isIdentifier(parameter.name)) names.add(parameter.name.text);
      continue;
    }
    const name = member.name;
    if (name !== undefined && (ts.isIdentifier(name) || ts.isStringLiteral(name))) names.add(name.text);
  }
  return names;
}

/**
 * Each name `name`, the name of a variable's declaration, binds, those of a
 * destructuring pattern among them.
 *
 * @param {ts.BindingName} name
 * @returns {string[]}
 */
function bound(name) {
  if (ts.isIdentifier(name)) return [name.text];
  return name.elements.flatMap((element) => (ts.isOmittedExpression(element) ? [] : bound(element.name)));
}

/**
 * The text of each text file under the places of `places` in the working tree
 * at `top`, by its path from `top` with `/` between its parts. A file that
 * holds a NUL byte is no text file. A place that does not stand holds no file.
 *
 * @param {string} top
 * @param {readonly string[]} places
 * @returns {Record<string, string>}
 */
export function treeTexts(top, places) {
  /** @type {Record<string, string>} */
  const texts = {};
  const read = (/** @type {string} */ file) => {
    const bytes = readFileSync(file);
    if (!bytes.includes(0)) texts[relative(top, file).split(sep).join("/")] = bytes.toString("utf8");
  };
  for (const place of places) {
    const at = join(top, place);
    let stat;
    try {
      stat = statSync(at);
    } catch (error) {
      if (/** @type {NodeJS.ErrnoException} */ (error).code === "ENOENT") continue;
      throw error;
    }
    if (stat.isFile()) {
      read(at);
      continue;
    }
    for (const entry of readdirSync(at, { recursive: true, withFileTypes: true })) if (entry.isFile()) read(join(entry.parentPath, entry.name));
  }
  return texts;
}

/** Of `texts`, the files a citation can name. */
export function citable(/** @type {Readonly<Record<string, string>>} */ texts) {
  return Object.fromEntries(Object.entries(texts).filter(([path]) => CITED.some((extension) => path.endsWith(extension))));
}

/** The order of two paths, by their UTF-16 code units, which does not change with the locale. */
function byPath(/** @type {string} */ a, /** @type {string} */ b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let texts;
  try {
    texts = treeTexts(process.cwd(), CITING);
  } catch (error) {
    process.stderr.write(`The files of the citations could not be read: ${/** @type {Error} */ (error).message}\n`);
    process.exit(2);
  }
  const named = stale(texts, citable(texts));
  for (const { path, line, citation, why } of named) process.stdout.write(`${path}:${line}: ${citation}: ${why}\n`);
  if (named.length === 0) process.stdout.write("Each citation of a unit names a file that declares it.\n");
  process.exitCode = named.length === 0 ? 0 : 1;
}
