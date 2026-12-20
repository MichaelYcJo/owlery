# Changelog: the sign-in stand-in's login ends at a fixed time

Issue #1683: the suite's stand-in for the CLI's sign-in named a login that ended at 2026-12-20T09:30Z, and the window words a login whose end has passed as one that may have ended, so the built-app case of Add an account failed on every run after that time, on every branch.

- **The stand-in's login ends far past any run's clock.** It now names 2099-12-31T09:30Z, and each case that reads the value it names reads that date.
