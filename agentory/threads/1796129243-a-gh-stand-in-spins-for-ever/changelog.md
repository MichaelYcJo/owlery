# Changelog: a stand-in for gh spins for ever once its case's folder is gone

Issue #491. The suite's stand-in for `gh` takes a lock before it notes a call, so that calls made at once each take their own number. A call that waited at that lock when its case ended and removed the case's folder kept polling with no end, as an orphan of `launchd`. On 2026-11-30 two such calls had run for 16 and 19 hours.

- **A call of the stand-in for `gh` that waits at its lock fails once its folder is gone.** It exits with 1 within one poll of the wait and prints nothing. While the folder stands, a call waits and answers as before. The new test file `apps/desktop/test/gh-stand-in.test.ts` holds both.
- **The suite's other waits for a file to come end the same way.** Each wait the work item's design lists in G2 now holds a bar on the loop's own line. A stand-in script tests its own path, `[ -e "$0" ]`, since it stands under the case's folder. A command handed to `/bin/sh -c` tests the case's folder with `[ -d … ]`, since its `$0` is `/bin/sh`.
- **The design adds the rule to `docs/testing.md` *Stand-ins* and to its Korean edition** through its `## Rule changes`: a stand-in's wait for a file to come also ends once the case's folder that would hold the file is gone.
