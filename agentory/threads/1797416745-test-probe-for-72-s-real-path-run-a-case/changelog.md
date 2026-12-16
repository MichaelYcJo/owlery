# Changelog: a probe for #72's real-path run, which fails only where `GITHUB_ACTIONS` is set

Issue #1365: #72's real-path run needs a pull request into the release branch whose `check` fails on GitHub's runner while the broad gate passes on the owner's Mac. This work is a probe for that run and is not to merge.

- **A test case fails where `GITHUB_ACTIONS` is defined, whatever its value.** `apps/desktop/test/github-runner-probe.test.ts` holds one case of the layer `logic`. Its failure names the variable and the value it read.
- **The documents' leg reads the documents alone again, under any environment.** The probe's refusal in `scripts/documents-check.mjs` of a run where `GITHUB_ACTIONS` is defined made the job `changes` of `check` fail on the work item's pull request into the release branch, as #72's run asked. The fix pass that the failed check was handed to took the refusal and its case in `apps/desktop/test/documents-check.test.ts` out, so both files hold the text they held before the probe.
