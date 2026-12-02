// The documents of this repository that the desktop app's suite reads, as
// paths from the repository's top. A change of documents alone skips the
// suite in `scripts/gate.mjs` and in `.github/workflows/check.yml`, except a
// change that holds one of these, which the suite still runs for. A case
// opens such a document through `apps/desktop/test/own-repository.ts#ownFile`,
// which throws for a path this list does not hold, and for a test file it
// does not name among that path's readers.
//
// No import names a document a case opens, nor a script a case runs as a
// process by its path, so the listing of the test files that read given
// paths, `apps/desktop/scripts/tests-reading.mjs`, names a document's readers
// from `SUITE_READERS` and a script's from `SCRIPT_READERS`. A case runs such
// a script through `apps/desktop/test/own-repository.ts#ownScript`, which
// throws for a script `SCRIPT_READERS` does not hold, and for a test file it
// does not name among that script's readers.

/** Each document the suite reads, from the repository's top, with the test files that open it, from the repository's top. */
export const SUITE_READERS = {
  // The source of every token's value, in both editions.
  "docs/design.md": ["apps/desktop/test/themes.test.ts"],
  "docs/design.ko.md": ["apps/desktop/test/themes.test.ts"],
  // This repository's records root: its `config.json` for the heavy commands, their inputs and the listing the daemon reads, and its `README.md` for the marker it opens with.
  "agentory/config.json": ["apps/desktop/test/records-place-config.test.ts"],
  "agentory/README.md": ["apps/desktop/test/records-place-config.test.ts", "apps/desktop/test/records-place-workflow.test.ts"],
};

/** The documents the suite reads, from the repository's top. */
export const SUITE_READS = Object.keys(SUITE_READERS);

/**
 * Each script a test file runs as a process by its path, from the
 * repository's top, with the test files that run it, from the repository's
 * top. The scripts stand apart from `SUITE_READERS`, whose keys
 * `scripts/gate.mjs` reads as documents. A module the gate loads, which a
 * case reaches only through the gate run by its path, names the test files
 * that run the gate among its readers.
 */
export const SCRIPT_READERS = {
  "scripts/gate.mjs": ["apps/desktop/test/repository-gate.test.ts", "apps/desktop/test/gate-reruns.test.ts"],
  "scripts/gate-reruns.mjs": ["apps/desktop/test/gate-reruns.test.ts", "apps/desktop/test/repository-gate.test.ts"],
  "scripts/documents-check.mjs": ["apps/desktop/test/documents-check.test.ts"],
  "scripts/file-sizes-notice.mjs": ["apps/desktop/test/file-sizes-notice.test.ts"],
  "apps/desktop/scripts/tests-reading.mjs": ["apps/desktop/test/tests-reading.test.ts", "apps/desktop/test/gate-reruns.test.ts"],
  ".github/scripts/rerun-unstarted.mjs": ["apps/desktop/test/rerun-unstarted.test.ts"],
  "pr-check/lib/shots.py": ["apps/desktop/test/shot-links.test.ts"],
  "pr-check/lib/small_change.py": ["apps/desktop/test/pr-check.test.ts", "apps/desktop/test/pr-check-body.test.ts", "apps/desktop/test/pr-check-gate.test.ts", "apps/desktop/test/pr-check-post.test.ts", "apps/desktop/test/pr-check-shots.test.ts", "apps/desktop/test/pr-check-small-change.test.ts", "apps/desktop/test/round-record.test.ts"],
  "pr-check/skills/code-review/scripts/chain_check.py": ["apps/desktop/test/pr-check.test.ts", "apps/desktop/test/pr-check-body.test.ts", "apps/desktop/test/pr-check-gate.test.ts", "apps/desktop/test/pr-check-post.test.ts", "apps/desktop/test/pr-check-shots.test.ts", "apps/desktop/test/pr-check-small-change.test.ts", "apps/desktop/test/round-record.test.ts"],
};
