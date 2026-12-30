# Changelog: the command that says which tests read a change answers in seconds, and a change of its maps no longer runs every test

Issue #1009: a change in how Owlery itself is built. Nothing changes in the app.

- **The command that lists the test files a change can break reads the imports itself.** `apps/desktop/scripts/tests-reading.mjs` had the test runner translate each file first, which took most of a minute of the processor's time, and on a busy machine the command's own test ran out of its 60 seconds. In a measurement on 2026-12-30 the time fell from 38.1 to 8.9 seconds. The files that an import of types alone reaches are listed no more, since no test loads them.
- **A change of `scripts/suite-reads.mjs` lists the 26 test files that read its maps, and not all 958.** That file names the scripts and documents that tests open by their path. A new test, `reader-rows.test.ts`, fails where a test opens such a file and the maps do not say so.
- **Fewer tests are left out of the list.** A test that names a file the change removed is listed now, and so is the test of the maps where a removed test file still stands in them. Where the command meets an import whose file it cannot read from the text, it stops and says what to write there.
