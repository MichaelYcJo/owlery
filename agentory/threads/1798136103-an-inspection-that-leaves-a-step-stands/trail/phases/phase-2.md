# Phase 2: 1798136103-an-inspection-that-leaves-a-step-stands

## What this phase found

`apps/desktop/src/daemon/left-steps.ts` reads H1 by the text of the docstring of `pr-check/lib/left_steps.py`. Each history of `apps/desktop/test/left-steps.test.ts` and each text of its table `CHANGES` is now given to both readers, and the two gave one answer for every one.

### H1's condition (c) and the finishing of a cut or refused commit (#1984)

The condition holds where the finishing makes the kept commit whole: the verdict and the step then stand in one commit, as after a commit nothing cut. `apps/desktop/test/chain-inspection-cut.test.ts` holds it for a cut commit and for a refused one, each with no second inspector. In two states it does not hold, and one more inspection is owed, as before this work:

- The branch's head already holds the verdict, and `apps/desktop/src/daemon/cut-commit.ts#finishes` commits the step alone. *Scope* of `frame/design.md` leaves this out and says that it takes a daemon killed inside one commit. A refused commit reaches it too, where a person then commits `inspection.md` by hand without `decisions.md`.
- The person marks the inspector's step taken while its commit is still kept. This state was read from the code, and no case runs it. The finishing leaves the block with the person's word (`apps/desktop/src/daemon/decision-record-text.ts#withAddedBlocks`), so the commit adds a step that reads `state: taken`, which H1's (b) does not take. The frame does not name this state.

Neither passes a change H1 does not name, so both keep to S4. The build left them there.

### Choices from the `left to the build` rows, and gaps filled

- `inputSince` of `apps/desktop/src/daemon/gate-checks.ts` leaves `decisions.md` out of what it returns, so the broad gate, each other check of the module and a failure record of a check read H1 at one place. `lapsesSince` of `left-steps.ts` does the same for the inspection, over `commit-reads.ts#pathsSinceCleared`, which is unchanged.
- A walk that names a commit, the one an inspection is owed on or the one that lapsed it, asks H1 of each commit (`left-steps.ts#closingIn`).
- Where the base names no commit, the range leaves no commit out as the base's own, as the daemon's other reads of `Standing.baseHead` do. The check always has a base.
- Where only a side branch's commit made a change of the file, and a merge kept the first parent's text of it, no commit on the branch's own line made that change. After a later mark both readers say that the inspection lapsed and name the file, and the sheet names no commit that lapsed it. Before this work it named the mark's.

### What the next phase needs

The statements of R1 and R3 in `apps/desktop/src` and in `apps/desktop/test/chain-pull-request.test.ts` are rewritten. Those in `apps/desktop/role-bundle`, `apps/desktop/test/role-bundle-review.test.ts`, `docs/` and `pr-check/README.md` are phase 3's.

### What the runs showed

These files ran at c7f8df528, all passing: `left-steps`, `chain`, `chain-standing`, `chain-skeletons`, `inspection-state`, `inspection-sheet-records`, `gate-checks`, `gate-checks-values`, `commit-reads`, `build-stages`, `stage-records`, `chain-gate`, `chain-gate-failures`, `chain-failed-gate`, `gate-failure-stages`, `chain-inspection`, `chain-inspection-cut`, `chain-pull-request`, `chain-test-runner`, `pr-check-base-gained`, `pr-check-shared-commits`, `pr-check-gate`, `pr-check-records`, `daemon-word`, `pull-request-watch`, `pull-request`, `cut-commit`, `chain-stage-cut`, `chain-stage-recorded`, `chain-command-stages`, `chain-command-workflows`, `case-candidates` and `file-sizes`, each `apps/desktop/test/<name>.test.ts`. The listing prints 332 files for `left-steps.ts` at that commit, and the others are left to the broad gate. `left-steps`, `chain-left-steps`, `chain-inspection-cut` and `chain-pull-request` passed at efa6dddd3, the phase's last commit of tests.

Three cases of the daemon's chain, the one of `chain-left-steps` and the two of `chain-inspection-cut`, were seen red against the daemon before the change. Each failed at its assertion, on a second inspector or on the sentences of the pull request, and none at an import:

```
agentic red --from 7f06fb61c --timeout 0 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-left-steps.test.ts test/chain-inspection-cut.test.ts test/chain-pull-request.test.ts" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as 7f06fb61c holds them, exit 0 at HEAD efa6dddd3; 0 of 1 paths did not stand at 7f06fb61c, and 1 files of HEAD's were taken out; 1228.9s): a file HEAD holds under the paths did not stand at 7f06fb61c, so a case that loads one fails at its import whatever the change did; read the failing line above
```

`<scratch>` below is the builder's scratch directory. Each break of `left-steps.ts` in the first batch ran the table of texts. Mutants 1 and 4 survived because the comparison of the lines already holds what each guard asked, so both guards are gone from the code. Mutants 5 and 12 survived for want of a text: two rows of `CHANGES` were added, and the last batch below breaks the same two units red.

```
agentic mutate apps/desktop/src/daemon/left-steps.ts --timeout 0 --cwd apps/desktop --tests 'node scripts/test-in-electron.mjs test/left-steps.test.ts --bail 1 -t "is the same rule over each text"' --out <scratch>/ma, with the 12 pairs of stepsChange's guards
agentic mutate: 12 mutants, 8 red, 4 SURVIVED, 0 with no verdict (1272.9s)
```

The second batch broke the reads over real histories: the file's mode, the strict decoding, the merges, the verdict of (c), the line of first parents, the two walks, a git that does not answer, and `closingIn` and `lapsesSince`. Mutant 15, a walk that leaves out every change of `decisions.md`, and mutant 17, a comparison of two commits without the file's mode, survived. S9's case now runs for a decision too, a history's order was corrected, and the last batch breaks both red.

```
agentic mutate apps/desktop/src/daemon/left-steps.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/left-steps.test.ts --bail 1" --out <scratch>/mb, with 17 pairs
agentic mutate: 17 mutants, 15 red, 2 SURVIVED, 0 with no verdict (761.1s)
```

```
agentic mutate apps/desktop/src/daemon/left-steps.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/left-steps.test.ts --bail 1" --out <scratch>/md \
 --replace 'block.line - 1 < start || ' '' \
 --replace ' && OPENINGS.includes(withoutEnd(now[2] ?? ""))' '' \
 --replace '(path === record && leftStepsAlone(worktree, directory, commit))' 'path === record' \
 --replace 'one?.mode === other?.mode && ' ''
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (977.6s)
```

The calls that wire the rule in were each broken by the same cases, one batch for each file: `gate-checks.ts#inputSince` (its three uses), `chain/standing.ts#standingOf` (the commit the inspection is owed on, and what lapsed one), `inspection-sheet-records.ts#lapsedByOf` and `#earlierOf`, `build-stages.ts#lapseOf` and `inspection-state.ts#inspectionAt`.

```
agentic mutate apps/desktop/src/daemon/gate-checks.ts <as above> --out <scratch>/mc1 --replace 'directory, steps), dropped' 'directory, false), dropped' --replace 'between: withoutRecord(between, directory, steps)' 'between' --replace 'holdsRecord(walked, directory) && (await leftStepsWalked(worktree, directory, range))' 'false'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (1102.0s)
agentic mutate apps/desktop/src/daemon/chain/standing.ts <as above> --out <scratch>/mc2, with the import of `lapsesSince` read as `pathsSinceCleared` and the walk as `closingRecord` alone
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (112.9s)
agentic mutate apps/desktop/src/daemon/inspection-sheet-records.ts <as above> --out <scratch>/mc3, with each `closingIn` read as leaving out nothing
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (87.1s)
agentic mutate apps/desktop/src/daemon/build-stages.ts <as above> --out <scratch>/mc4 --replace 'standing.head, closingIn(worktree, standing.directory)' 'standing.head, () => false'
red: the cases failed against the mutation (exit 1) (69.4s)
agentic mutate apps/desktop/src/daemon/inspection-state.ts <as above> --out <scratch>/mc5, with `lapsesSince` read as `pathsSinceCleared`
red: the cases failed against the mutation (exit 1) (69.5s)
```

`left-steps` took 60 to 63 s with the machine calm, and the `process` layer's budget for a file, which a run reports and never refuses, is 60 s.
