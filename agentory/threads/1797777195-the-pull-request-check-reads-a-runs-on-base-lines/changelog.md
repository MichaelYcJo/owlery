# Changelog: the pull request check reads a run's on-base lines

Issue #1687: the pull request check refused a gate record whose run block held a `grew:`, an `on-base:` or an `on-base-by-hand:` line, which the plugin's gate writes, so #1685 could not pass its `inspection` check.

- **The pull request check and the daemon read the three lines.** A run block may hold `grew:`, `on-base:` and `on-base-by-hand:` between `run:` and `plugin:`, each at most once, in the plugin's spelling; both readers read them for their shape alone and decide nothing on the files they name.
- **`docs/aicd.md` and its Korean edition name the three lines** in their sentence on the gate record.
