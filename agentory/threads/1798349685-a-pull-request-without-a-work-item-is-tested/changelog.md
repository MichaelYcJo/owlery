# Changelog: the tests end the built app's background process before they remove its folder

Issue #1318: three test files that start the built app failed with `ENOTEMPTY`, "directory not empty", as their app's temporary folder was removed. Each time cost a rerun of the suite or of a job on GitHub. The tests asked the app and its background process to end at the same moment. An app that is still running starts a new background process when it loses the old one. The tests did not wait for that one, so it could write into the folder while the folder was being removed. Nothing in the app changes.

- **The tests end the app first, and its background process after it.** By then nothing is left that starts another one. This also holds where the app's start fails, and where you stop a measurement or a typed run with Ctrl-C.
- **A background process that is still starting is found and ended.** Before, a test that stopped the app while that process was still starting waited 30 seconds and then killed it. The tests find it by the folder it was started with, so the Owlery you have open and the runs in other worktrees are left alone.
- **A folder something else writes into still fails the test, and the failure now names the files.** The tests do not try the removal again, because a second try would hide what wrote there.
