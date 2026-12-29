# Closing memo: 1797988409-the-tests-of-left-processes-hold-where-ps-shows-the-systems-environments

## Not verified

```aicd
unverified: 1
item: The hosted `unit` and `app` jobs pass at the branch's head on the draft pull request into `main`, the last item of the issue's *Done when*
answerer: before the preflight: the orchestrator
state: closed
closure: ran `gh pr checks 1849` at `e9762ec8d`: the four hosted jobs and `check` passed on the draft pull request #1849, which is closed unmerged. The commits after it change the work item's records alone.
```

```aicd
unverified: 2
item: The whole suite, the repository-wide lint and the typecheck over the finished change
answerer: before the preflight: the orchestrator
state: closed
closure: recorded in `trail/gate.md`: the run at `e9762ec8d` passed, one file on its second run, and the one at `f2be31508` owed no test file
```

## Not done

Nothing of the issue is left out. The sentence of `docs/architecture.md` that said macOS shows no environment of its own programs held on a machine with System Integrity Protection on alone. It is corrected in both editions, and the rule it stands in, which process is ended and which is left, is unchanged.

Before the commit, the cases were run with the hosted runner's condition made on a Mac that hides the environment: a copy of the shell with an ad hoc signature, whose environment `ps` shows, stood in for `/bin/sh` in `left-child.ts`, `leftover-ends.test.ts`, `chain-gate.test.ts`, `chain-command-stages.test.ts` and `chain-command-gate-leftovers.test.ts`. With the change, 113 cases of those four test files passed. With the empty environments taken out again, 5 failed: the S4 case and the two `TMPDIR` cases the hosted job had failed in, and two cases of `chain-command-gate-leftovers.test.ts`, which the hosted job had not reached. The H2 case cannot fail so, since it passes under both answers of `ps` by its purpose. The files were restored after the runs.

That GitHub's runner has System Integrity Protection off was read and not run: issue 8162 of the repository `actions/runner-images`, GitHub's own source of the runner's images, holds the output of `csrutil status` as disabled on the image of macOS 13, and its maintainers answer that the protection may stay off. The hosted job's own failure shows that `ps` prints the environments on the image of macOS 26.

`docs/testing.md` *A job that fails in the hosted run* asks that the frame of such a work item names what produces the failure. This one has no frame, and the issue names it, with the run it was read from.
