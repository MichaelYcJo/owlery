// The places whose citations of a unit the command `citations.mjs` reads, and
// those of them the case `apps/desktop/test/citations.test.ts` reads. The
// module imports nothing and reads no file, so `scripts/suite-reads.mjs`,
// which a job with Node alone imports, joins the case's places to the places
// a case reaches by its path from here.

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
