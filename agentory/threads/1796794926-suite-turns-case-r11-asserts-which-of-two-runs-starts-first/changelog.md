# Changelog: R11 of the launcher's turn asserts the order of taking slots, and no order of vitest starts

Issue #1062. R11 of `apps/desktop/test/suite-turn.test.ts` asserted that the later run's vitest started after the waiting run's. Nothing in the launcher orders the two starts, because each run frees the turn's port once it holds its slots and only then starts vitest, so the case failed in hosted runs of pull requests whose diffs did not read it.

- **R11 asserts what the launcher promises.** Once the later run's vitest has started, the waiting run holds its `WHOLE` slots and the later run holds one, read from the holders' lines on the slot ports, and the later run's two sentences are the wait for the turn and its start. The case claims no order between the two runs' vitest starts, and its name says so.
- **The case passes with either start mark first.** The case was run with the waiting run's start mark delayed 1 s and with the later run's start mark delayed 1 s, and passed both. The case before the change failed with the first delay, with the value the hosted runs showed.
- **The launcher is unchanged.** `docs/testing.md` *The runs of a work item* promises an order of taking slots and no order of vitest starts, so no rule changes.
- **Left to a follow-up issue, and changed by no part of this work item:** telling across work items that one case fails in diffs that do not read it (#1152).
