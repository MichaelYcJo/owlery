# Grounding: 1797936493-a-daemon-case-reads-before-what-it-reads-has-settled

## Facts

- Read at `0aeade92a`: `delegatedMerge` awaits `Promise.all` over the reviews, the repository's facts, the head's runs and the base's tip, and its `finally` ends the turn. Nothing awaits the reads that have not settled where one throws.
- Read: the case "throws where gh repo view fails in its turn, after it ended the turn" removes its folder in `afterEach`. It failed with `ENOTEMPTY` in the hosted job `unit (3)` in two of three attempts on 2026-12-21, and in one on 2026-12-22.
- Read: `world` calls `beforeAll` with no limit, and `apps/desktop/vitest.config.mts` sets a `testTimeout` and no `hookTimeout`.
- Reported by #1815, not run again: hooks were cut at 10 s in six files, at 1-minute loads from 8.5 to 33 on 12 cores.
- What produces the load stands partly outside the repository: other programs of the machine and other agents' runs. The suite's own part is ordered by the launcher's slots. So a limit of the hook is the change here, and no change of what the machine runs.
- Limits outside the repository that bound the hook's limit: a hosted job's time, and the machine's cores. The hosted runner has 3 cores, and its job ends by itself at the limit `.github/workflows/check.yml` gives.
