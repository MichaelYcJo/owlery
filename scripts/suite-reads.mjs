// The documents of this repository that the desktop app's suite reads, as
// paths from the repository's top. A change of documents alone skips the
// suite in `scripts/gate.mjs` and in `.github/workflows/check.yml`, except a
// change that holds one of these, which the suite still runs for. A case
// opens such a document through `apps/desktop/test/own-repository.ts#ownFile`,
// which throws for a path this list does not hold.
//
// No import names a document a case opens, so the listing of the test files
// that read given paths, `apps/desktop/scripts/tests-reading.mjs`, names a
// document's readers from `SUITE_READERS`.

/** Each document the suite reads, from the repository's top, with the test files that open it, from the repository's top. */
export const SUITE_READERS = {
  // The source of every token's value, in both editions.
  "docs/design.md": ["apps/desktop/test/themes.test.ts"],
  "docs/design.ko.md": ["apps/desktop/test/themes.test.ts"],
  // This repository's records root: its `config.json` for the heavy commands, their inputs and the listing the daemon reads, and its `README.md` for the marker it opens with.
  "agentory/config.json": ["apps/desktop/test/records-place.test.ts"],
  "agentory/README.md": ["apps/desktop/test/records-place.test.ts"],
};

/** The documents the suite reads, from the repository's top. */
export const SUITE_READS = Object.keys(SUITE_READERS);
