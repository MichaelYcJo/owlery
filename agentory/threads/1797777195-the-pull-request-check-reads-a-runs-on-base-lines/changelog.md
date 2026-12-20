# Changelog: the pull request check reads a run's on-base lines

Issue #1687: the pull request check refused a gate record whose run block held a `grew:`, an `on-base:` or an `on-base-by-hand:` line, which the plugin's gate writes, so #1685 could not pass its `inspection` check.

- **The pull request check and the daemon read the three lines.** A run block may hold `grew:`, `on-base:` and `on-base-by-hand:` between `run:` and `plugin:`, each at most once, in the plugin's spelling, and both readers read them for their shape alone. A block that holds `on-base:` or `on-base-by-hand:` records a run that failed in the test files it names, each of which fails at the base too. The pull request check decides nothing on those files. The daemon takes no such run as a pass: where the newest run of a check holds one, its chain stops and says which run failed in which files, the person decides whether the check runs again, and the work item's view names no commit for the broad gate's run.
- **`docs/aicd.md` and its Korean edition name the three lines** in their sentence on the gate record, with what a block holding `on-base:` or `on-base-by-hand:` records and what each reader does with it.
