// A document of this repository itself that a case reads, and every other
// file or folder of it that a case reaches by its path. A change of documents
// alone skips the suite (`scripts/gate.mjs`), except a change of a document
// `scripts/suite-reads.mjs` names, so a case opens such a document here,
// where a path the list does not name throws. Neither a document nor a place
// reached by its path is an import, so the listing of the test files that
// read given paths names the files that reach each from the same file's
// maps, and each throws here for a reader its map does not name among its
// readers. Each place either returns is declared for the rest of the test
// file's run, which the guard of every layer, `reach-guard.ts`, reads.
//
// The guard is a setup file of every project and imports this module, so the
// listing names every test file for a module this one imports. This module
// therefore loads the maps at run time, by a path the listing cannot read, and
// a change of the maps names the files that read them and not the whole suite.
// `reader-rows.test.ts` holds the maps against the calls of the two helpers, so
// a row that goes while its call stands still fails at that change.
import { join, relative, sep } from "node:path";

/** The repository's top. */
const TOP = join(__dirname, "..", "..", "..");

// The path of the maps, computed, with `@vite-ignore` at the import below, so that `scripts/import-closure.mjs` passes the import over.
const MAPS = join(TOP, "scripts", "suite-reads.mjs");
const { PATH_READERS, SUITE_READERS, SUITE_READS, WALK_READERS } = (await import(/* @vite-ignore */ MAPS)) as typeof import("../../../scripts/suite-reads.mjs");

/** Each place `ownFile` and `ownPath` returned in this test file's run, by its absolute path. */
const declared: string[] = [];

/** The places `ownFile` and `ownPath` returned in this test file's run, by their absolute paths, which the guard of `test/reach-guard.ts` reads as declared. */
export function declaredPlaces(): readonly string[] {
  return declared;
}

/** `path`, an absolute path the helpers return, noted among the places declared. */
function declaring(path: string): string {
  declared.push(path);
  return path;
}

/** The path of `reader`, a test file or a helper module given by its absolute path, from the repository's top, as `scripts/suite-reads.mjs` writes each reader. */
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
  return declaring(join(TOP, path));
}

/**
 * The absolute path of `place`, a file or a folder from the repository's
 * top, which `PATH_READERS` or `WALK_READERS` of `scripts/suite-reads.mjs`
 * names with `reader`, the test file or helper module that reaches it by its
 * path (its `__filename`), among its readers. It throws for any other place,
 * and for a reader neither map names.
 */
export function ownPath(place: string, reader: string): string {
  // The .mjs objects' inferred types have no index signature.
  const held = [PATH_READERS, WALK_READERS].flatMap((map) => (map as Record<string, readonly string[] | undefined>)[place] ?? []);
  if (held.length === 0) throw new Error(`A case reaches ${place} of this repository by its path, which PATH_READERS of scripts/suite-reads.mjs does not name. Add it there with the files that reach it, so the listing of the test files that read given paths names them.`);
  const by = fromTop(reader);
  if (!held.includes(by)) throw new Error(`${by} reaches ${place}, and PATH_READERS of scripts/suite-reads.mjs does not name it among the readers of ${place}. Add it there, so the listing of the test files that read given paths names it.`);
  return declaring(join(TOP, place));
}
