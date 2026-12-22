# Closing memo: 1797893289-a-repository-names-the-check-that-runs-its-suite

## Not verified

| Item | Who must answer |
|---|---|
| The desktop app's whole suite with phase 1's change, the 72 test files of the layer app that read it among them, and the repository's other checks | the broad run |
| closed The verdict's reader over the answer of gh pr view <N> --json headRefOid,statusCheckRollup for a pull request of this repository, once for a name the answer lists and once for a name it does not (phase 1) | ran `node read-check.cjs answer.json records https://github.com/MichaelYcJo/owlery/pull/1750` at `8ae6d9638`: nine readings of five pull requests of this repository, each as expected. #1787: `check` and `unit (1)` passed, `unit` and `suite` absent. #1750 and #1705: `records`, cancelled in one run and passed in a later one of the same workflow, passed. #1750 with no address, so with no read of the runs: failed. #1659: `records`, cancelled and then failed, failed. #1784: `app` skipped. The reader was the crafter's bundle of that commit. No reading met a check still running or two jobs of one name in one run, which the cases hold |
| The desktop app's whole suite with phase 2's change, the files of the layer app that phase-2.md does not name among them, and the repository's other checks | the broad run: the whole suite, the repository-wide lint and the typecheck |
| The desktop app's whole suite with phase 3's change, and the repository's other checks | the broad run: the whole suite, the repository-wide lint and the typecheck |
| closed The verdict's reader over the answer of gh pr view <N> --json headRefOid,statusCheckRollup for a pull request of this repository, once for a name the answer lists and once for a name it does not, after the fix pass over round 1 changed which entries a later workflow run replaces | ran `node read-check.cjs <the saved answer> <check> <the pull request>` at `72a250cfb`: the nine readings of five pull requests that phase 1 took, taken again with the reader bundled from that commit, each as before. #1787: `check` and `unit (1)` passed, `unit` and `suite` absent. #1750 and #1705: `records` passed, a cancelled run being replaced by a later one. #1750 with no read of the runs: failed. #1659: `records` failed. #1784: `app` skipped. No reading met an older run with a job that began after a newer run, which the case of round 1's first finding holds |
| The desktop app's whole suite with the fix pass over round 1, the files of the layer app among them, and the repository's other checks | the broad run: the whole suite, the repository-wide lint and the typecheck |
| The desktop app's whole suite with phase 4's change, the test files of the layer app among them, and the repository's other checks | the broad run: the whole suite, the repository-wide lint and the typecheck |
| closed The two committed shots of the view merge-check, which draw the sheet's row whose words phase 4 changed, taken again and looked at | ran `pnpm --filter @owlery/desktop run screenshots` at `858184e20`: exit 0. The orchestrator opened both shots of the view beside the ones committed before: the row says that the check runs the suite in the place of a run on this machine, whole on one line in both themes, and nothing else differs but the scene's commits and times |
| The desktop app's whole suite with phase 5's change, the test files of the layer app among them, and the repository's other checks | the broad run: the whole suite, the repository-wide lint and the typecheck |

## Not done

- The first commit of phase 5, `0c9d891c0`, holds its `AICD-Routing:` line above a blank line, so git reads it as text of the body and not as a trailer. The branch rewrites no commit, and each later commit of the phase holds it as a trailer.
