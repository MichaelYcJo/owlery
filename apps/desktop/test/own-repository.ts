// A document of this repository itself that a case reads, and a script of it
// that a case runs as a process by its path. A change of documents alone
// skips the suite (`scripts/gate.mjs`), except a change of a document
// `scripts/suite-reads.mjs` names, so a case opens such a document here,
// where a path the list does not name throws. Neither a document nor a script
// is an import, so the listing of the test files that read given paths names
// the test files that open or run each from the same file's maps, and each
// throws here for a test file its map does not name among its readers.
import { join, relative, sep } from "node:path";
import { SCRIPT_READERS, SUITE_READERS, SUITE_READS } from "../../../scripts/suite-reads.mjs";

/** The repository's top. */
const TOP = join(__dirname, "..", "..", "..");

/** The path of `reader`, a test file given by its absolute path, from the repository's top, as `scripts/suite-reads.mjs` writes each reader. */
function fromTop(reader: string): string {
  return relative(TOP, reader).split(sep).join("/");
}

/**
 * The path of `path`, from the repository's top, which `SUITE_READERS` of
 * `scripts/suite-reads.mjs` names with `reader`, the test file that opens it
 * (its `__filename`), among its readers. It throws for any other path, and
 * for a reader the list does not name.
 */
export function ownFile(path: string, reader: string): string {
  if (!SUITE_READS.includes(path)) throw new Error(`The suite reads ${path} of this repository, which scripts/suite-reads.mjs does not name. Add it there, so a change of it alone runs the suite.`);
  const by = fromTop(reader);
  // The .mjs object's inferred type has no index signature.
  if (!((SUITE_READERS as Record<string, readonly string[]>)[path] ?? []).includes(by)) throw new Error(`${by} opens ${path}, and SUITE_READERS of scripts/suite-reads.mjs does not name it among the readers of ${path}. Add it there, so the listing of the test files that read given paths names it.`);
  return join(TOP, path);
}

/**
 * The path of `script`, from the repository's top, which `SCRIPT_READERS` of
 * `scripts/suite-reads.mjs` names with `reader`, the test file that runs it
 * by its path (its `__filename`), among its readers. It throws for any other
 * script, and for a reader the map does not name.
 */
export function ownScript(script: string, reader: string): string {
  const readers = (SCRIPT_READERS as Record<string, readonly string[]>)[script];
  if (readers === undefined) throw new Error(`A case runs ${script} of this repository by its path, which SCRIPT_READERS of scripts/suite-reads.mjs does not name. Add it there with the test files that run it, so the listing of the test files that read given paths names them.`);
  const by = fromTop(reader);
  if (!readers.includes(by)) throw new Error(`${by} runs ${script}, and SCRIPT_READERS of scripts/suite-reads.mjs does not name it among the readers of ${script}. Add it there, so the listing of the test files that read given paths names it.`);
  return join(TOP, script);
}
