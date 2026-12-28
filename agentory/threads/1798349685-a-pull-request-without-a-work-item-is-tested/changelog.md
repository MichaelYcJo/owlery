# Changelog: the tests end the built app's background process before they remove its folder

Issue #1318: three test files that start the built app failed with `ENOTEMPTY`, "directory not empty", as their app's temporary folder was removed. Each time cost a rerun of the suite or of a job on GitHub. The tests asked the app and its background process to end at the same moment. An app that is still running starts a new background process when it loses the old one. The tests did not wait for that one, so it could write into the folder while the folder was being removed. Nothing in the app changes.

- **The tests end the app first, and its background process after it.** By then nothing is left that starts another one. This also holds where the app's start fails.
- **A background process that is still starting is found and ended.** Before, a test that stopped the app while that process was still starting waited 30 seconds and then killed it. The tests find it by the folder it was started with, so the Owlery you have open and the runs in other worktrees are left alone.
- **A removal that another writer stops still fails the test, and the failure now names each file that was not there before.** The tests do not try the removal again, because a second try would hide what wrote there.

## A pull request with no work item runs the tests that read its change

Issue #1651: a pull request into a release branch passed the check named `check` on GitHub with no test run. The tests of a work item run on the owner's Mac before it merges, so `check` left them out for every such pull request. Nothing on GitHub asks for such a run of a pull request with no work item, such as a release's settle or a move of the version. On 2026-12-20 a move of the version broke a test and merged with `check` green, and the next work item met the failure. Nothing in the app changes.

- **Such a pull request now runs the type check and the test files that read what it changed, on GitHub, and `check` passes it only where they pass.** This holds for a change of documents alone too, where a test reads one of them, as tests read `docs/architecture.md`. The log says which files run and why. A file that fails runs once more, as in the run on the Mac.
- **A work item's pull request still runs no test on GitHub, and neither does one that changes only documents no test reads.**
- **A pull request with no work item now takes longer to pass.** A move of the version takes about 25 minutes, and a change to how the tests themselves are run takes an hour and a half or more, since every test file runs. It takes one of the five Macs GitHub gives this repository at once.
