# Closing memo: 1797893289-a-repository-names-the-check-that-runs-its-suite

## Not verified

| Item | Who must answer |
|---|---|
| The desktop app's whole suite with phase 1's change, the 72 test files of the layer app that read it among them, and the repository's other checks | the broad run |
| closed The verdict's reader over the answer of gh pr view <N> --json headRefOid,statusCheckRollup for a pull request of this repository, once for a name the answer lists and once for a name it does not (phase 1) | ran `node read-check.cjs answer.json records https://github.com/MichaelYcJo/owlery/pull/1750` at `8ae6d9638`: nine readings of five pull requests of this repository, each as expected. #1787: `check` and `unit (1)` passed, `unit` and `suite` absent. #1750 and #1705: `records`, cancelled in one run and passed in a later one of the same workflow, passed. #1750 with no address, so with no read of the runs: failed. #1659: `records`, cancelled and then failed, failed. #1784: `app` skipped. The reader was the crafter's bundle of that commit. No reading met a check still running or two jobs of one name in one run, which the cases hold |
| The desktop app's whole suite with phase 2's change, the files of the layer app that phase-2.md does not name among them, and the repository's other checks | the broad run: the whole suite, the repository-wide lint and the typecheck |
| The desktop app's whole suite with phase 3's change, and the repository's other checks | the broad run: the whole suite, the repository-wide lint and the typecheck |
| The verdict's reader over the answer of gh pr view <N> --json headRefOid,statusCheckRollup for a pull request of this repository, once for a name the answer lists and once for a name it does not, after the fix pass over round 1 changed which entries a later workflow run replaces | before the preflight: the run phase 1's Verified by cell gives the orchestrator, taken again since the fix changed the reader |
| The desktop app's whole suite with the fix pass over round 1, the files of the layer app among them, and the repository's other checks | the broad run: the whole suite, the repository-wide lint and the typecheck |

## Not done

- The chain still runs the broad gate on the machine where the base names a check. `frame/plan.md` *Phases* gives that to phase 4.
