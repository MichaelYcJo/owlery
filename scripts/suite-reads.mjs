// The documents of this repository that the desktop app's suite reads, as
// paths from the repository's top. A change of documents alone skips the
// suite in `scripts/gate.mjs` and in `.github/workflows/check.yml`, except a
// change that holds one of these, which the suite still runs for. A case
// opens such a document through `apps/desktop/test/own-repository.ts#ownFile`,
// which throws for a path this list does not hold.
//
// - `themes.test.ts` reads both editions of `docs/design.md`, the source of
//   every token's value.
// - `records-place.test.ts` reads this repository's records root, its
//   `README.md` and its `config.json`, for the heavy commands its runner
//   reads, and the `README.md` again for the marker it opens with.

/** The documents the suite reads, from the repository's top. */
export const SUITE_READS = ["docs/design.md", "docs/design.ko.md", "agentory/config.json", "agentory/README.md"];
