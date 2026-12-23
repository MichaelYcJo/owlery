# Closing memo: 1797988409-the-tests-of-left-processes-hold-where-ps-shows-the-systems-environments

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the repository-wide lint and the typecheck over the finished change | the broad run: the orchestrator, once the rounds end |

## Not done

Nothing of the issue is left out. The sentence of `docs/architecture.md` that said macOS shows no environment of its own programs held on a machine with System Integrity Protection on alone. It is corrected in both editions, and the rule it stands in, which process is ended and which is left, is unchanged.

Before the commit, the cases were run with the hosted runner's condition made on a Mac that hides the environment: a copy of the shell with an ad hoc signature, whose environment `ps` shows, stood in for `/bin/sh` in `left-child.ts`, `leftover-ends.test.ts`, `chain-gate.test.ts`, `chain-command-stages.test.ts` and `chain-command-gate-leftovers.test.ts`. With the change, 113 cases of those four test files passed. With the empty environments taken out again, 5 failed: the S4 case and the two `TMPDIR` cases the hosted job had failed in, and two cases of `chain-command-gate-leftovers.test.ts`, which the hosted job had not reached. The H2 case cannot fail so, since it passes under both answers of `ps` by its purpose. The files were restored after the runs.
