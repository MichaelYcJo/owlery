// A document of this repository itself that a case reads. A change of
// documents alone skips the suite (`scripts/gate.mjs`), except a change of a
// document `scripts/suite-reads.mjs` names, so a case opens such a document
// here, where a path the list does not name throws.
import { join } from "node:path";
import { SUITE_READS } from "../../../scripts/suite-reads.mjs";

/** The repository's top. */
const TOP = join(__dirname, "..", "..", "..");

/** The path of `path`, from the repository's top, which `scripts/suite-reads.mjs` names, and it throws for any other. */
export function ownFile(path: string): string {
  if (!SUITE_READS.includes(path)) throw new Error(`The suite reads ${path} of this repository, which scripts/suite-reads.mjs does not name. Add it there, so a change of it alone runs the suite.`);
  return join(TOP, path);
}
