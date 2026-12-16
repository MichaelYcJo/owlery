# Changelog: a probe for #72's real-path run, which fails only where `GITHUB_ACTIONS` is set

Issue #1365: #72's real-path run needs a pull request into the release branch whose `check` fails on GitHub's runner while the broad gate passes on the owner's Mac. This work is a probe for that run and is not to merge.

- **A test case fails where `GITHUB_ACTIONS` is defined, whatever its value.** `apps/desktop/test/github-runner-probe.test.ts` holds one case of the layer `logic`. Its failure names the variable and the value it read.
- **The documents' leg refuses a run where `GITHUB_ACTIONS` is defined, whatever its value.** `scripts/documents-check.mjs` prints one line that names the variable and the value it read, and exits 1. The job `changes` of `check` runs that leg on every pull request, the pull request into a release branch among them. The broad gate runs it too, and passes where the variable is not defined. The cases of `apps/desktop/test/documents-check.test.ts` run the leg without the variable unless a case sets it.
