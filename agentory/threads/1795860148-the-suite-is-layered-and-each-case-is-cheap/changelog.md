# Changelog: the desktop app's suite is layered, and each case is cheap

Issue #200. One whole verification of the desktop app took 13 minutes on the owner's Mac and 14 on GitHub's runner.

- **A whole run of the suite on the owner's Mac took 283 s on 2026-11-29, against 789 s on 2026-11-28 before the work.** The three layers before the built app ended at 96 s, against 576 s. Each test file names its layer on its first line, builds each world once and copies it for each case, runs the real git where macOS puts a shim first, and makes its stand-in scripts as links of one wrapper the run already ran, since macOS checks each newly written executable at its first run. `apps/desktop/measurements/suite-times.md` holds each run's figures.
- **A run of the suite reports each test file past its layer's budget**, after the run, in a JSON file `OWLERY_TEST_TIMES` names, and on GitHub in the step summary and a warning annotation. It blocks nothing.
- **`check` runs the three layers in three shards beside the built-app files, and no suite for a pull request that changes documents alone.** It still reports one result, `check`. The broad gate, `node scripts/gate.mjs`, skips the suite by the same rule.
- **`docs/testing.md` holds how a case is written and which runs a work item takes**, and `CLAUDE.md` points at it.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-11-29 | `CLAUDE.md` points at `docs/testing.md` for how a case of the desktop app's suite is written and which runs of the suite a work item takes, and the rule on the built-app files moved there from `docs/architecture.md` *Measure before building* | A session that writes a case reads the guidance without the whole of `docs/architecture.md`, and the guidance holds each run a work item takes in one place | https://github.com/MichaelYcJo/owlery/issues/200 |
