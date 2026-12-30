# Changelog: the command that says which tests read a change answers in seconds, and a change of its maps no longer runs every test

Issue #1009: a change in how Owlery itself is built. Nothing changes in the app.

- **The command that lists the test files a change can break reads the imports itself.** `apps/desktop/scripts/tests-reading.mjs` had the test runner translate each file first, and on a busy machine the command's own test ran out of its 60 seconds. In a measurement on 2026-12-30 the processor's time for one start fell from 38.0 to 8.9 seconds. A test file that reaches the change only through an import of types is listed no more, since it does not load what changed.
- **A change of `scripts/suite-reads.mjs` lists the test files that read its maps, 26 on 2026-12-30, and not every test file.** That file names the scripts and documents that tests open by their path. A new test, `reader-rows.test.ts`, fails where a test opens such a file and the maps do not say so.
- **Fewer tests are left out of the list.** A test that names a file the change removed is listed now, and so is the test of the maps where a removed test file still stands in them. Where the command meets an import whose file it cannot read from the text, it stops and says what to write there.
