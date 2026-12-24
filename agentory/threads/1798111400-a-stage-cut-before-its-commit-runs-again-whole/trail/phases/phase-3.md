# Phase 3: 1798111400-a-stage-cut-before-its-commit-runs-again-whole

## What this phase found

**The frame holds, but for one stage.** These are built otherwise than its lines read, or fill what they leave open:

- **The pass on a merge of the base does not run again after a take-back.** S9 and H2 have each stage run again whole. The merge commit stands on the branch, and `docs/aicd.md` *A work item's directory* has the round owed by that commit and not by its record, so the chain goes on to the round. H2's decision then reads "The merge of the base that a pass of round N made stands with no record, since the pass's answer was not committed." The two paragraphs of `## Rule changes` and of `docs/architecture.md` say so in one sentence each. Judged against S9 and that document.
- **A build's Status cell names the head its commit is made on**, computed in the worktree's turn, so a word of the person's that was committed meanwhile is that head. Where the finishing meets another head, the plan first goes back to the text that stood before the stage, then the kept commit takes the new text, then the plan does. An end of the daemon between any two of these leaves a text the next start knows. H1's `cell` is what it is read from.
- **An inspection whose verdict is `withheld` is listed as finished**, and the chain stops with the verdict's own sentence. H1's `stops` reads as the sentence a stage failed with, which holds for a fix pass that left a finding open. Judged against S13, by which the stage's end reads as one nothing cut.
- The view of a work item's decisions names H2's decision "Answer not committed" in place of phase 2's "Stage run again", since the merge pass's says of no stage that it runs again.
- The cases stand in more files than H3 names. `chain-frame-cut.test.ts`, `chain-build-cut.test.ts`, `chain-inspection-cut.test.ts` and `chain-merge-cut.test.ts` hold this phase's stages. The cases of `chain-stage-cut.test.ts` over a worktree or a branch that changed since the cut moved to `chain-stage-cut-worktree.test.ts`, so each of the two stands under its layer's 60 seconds. The `check:` lines name them, with the files phase 2 named.

**What the rows `left to the build` of `frame/plan.md` *Alternatives considered* took.** On how a stage hands its texts over, the frame's batch goes as `StageRecords.change`, a build's plan as the new `StageRecords.cell`, and each other text as `texts`. On further statements of R1 in a comment, the search below printed none that this phase had to rewrite.

**What this phase met and left.** `gaps.md` *Not done* names two ends of a take-back. A third is older than the work: an inspection whose answer leaves a step changes `decisions.md`, which is no closing record, so a second inspection follows a cleared one. A run with nothing cut did the same, so the cleared case of `chain-inspection-cut.test.ts` leaves no step.

**R1 and R2 in `docs/`.** Each row marked `rewritten` is, in both editions, and the two of `merge-pass-stages.ts` are. The rows marked `stands` hold.

**Each case fails with the change taken out.** Each run is in `apps/desktop`, and `...` stands for the replacements:

```
agentic mutate src/daemon/cut-commit.ts --replace ... --tests "node scripts/test-in-electron.mjs test/cut-commit.test.ts --bail 1" --timeout 900
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (18.7s)
agentic mutate src/daemon/cut-commit.ts --replace ... --tests "node scripts/test-in-electron.mjs test/chain-merge-cut.test.ts --bail 1" --timeout 900
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (80.9s)
agentic mutate src/daemon/cut-commit.ts --replace ... --tests "node scripts/test-in-electron.mjs test/chain-inspection-cut.test.ts --bail 1" --timeout 900
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (41.3s)
agentic mutate src/daemon/merge-pass-stages.ts --replace ... --tests "node scripts/test-in-electron.mjs test/chain-merge-cut.test.ts --bail 1" --timeout 900
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (47.2s)
agentic mutate src/daemon/daemon-chain-run.ts --replace ... --tests "node scripts/test-in-electron.mjs test/chain-frame-cut.test.ts --bail 1" --timeout 900
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (22.6s)
```

One break each, red by `agentic mutate`: the keeper taken from the build, on `chain-build-cut.test.ts`, from the inspection, on `chain-inspection-cut.test.ts`, and from the merge pass, on `chain-merge-cut.test.ts`; `cell` taken out of what `stage-commit.ts` keeps, and the build's question out of `build-stages.ts`, on `chain-build-cut.test.ts`; the batch taken out of `stages-before-build.ts`, on `chain-frame-cut.test.ts`; the `withheld` sentence taken out of `stage-records.ts`, on `chain-inspection-cut.test.ts`; and the words of the view, on `view-decisions.test.ts`.

**The search for sentences that state the old facts.** The facts are what keeps its commit, who writes a Status cell, what a refused merge record leaves, and the view's words:

```
git grep -nE "stage-commit-kept|CommitKept|KEPT_KINDS|kept commit|commit is kept|keeps its commit|commit is refused" -- docs apps README.md
git grep -nE "withClosed|Status cell" -- docs apps/desktop/src apps/desktop/role-bundle
git grep -nE "Stage run again|RUN_AGAIN|kind .local|merge record|merges/merge" -- docs apps/desktop/src
git grep -nE "chain-stage-cut|chain-stage-refused|cut-stages" -- docs apps scripts
```

What they print and the build left standing states no old fact. `docs/architecture.md`, on a build's phase, says that Owlery fills the Status cell with the commit the head stands at, which holds. `docs/aicd.md` says that the daemon's chain writes a merge record once the pass has made the merge, which holds too.

**The suite's runs, each in `apps/desktop`, exit 0.** At 59b806e57, `node scripts/test-in-electron.mjs` ran the files outside the layer `app` that import a module this phase changed, with the files it changed, `tests-reading.test.ts`, `file-sizes.test.ts`, `citations.test.ts`, `layers.test.ts`, `chain-prompts.test.ts` and `left-git.test.ts`: 114 files and 1660 cases passed, 1 of each skipped. The commits after it change test files, `check:` lines and one comment. At the phase's last commit the changed test files ran again with `stage-commit-kept.test.ts`, `chain-stage-refused.test.ts` and the files named above but `chain-prompts.test.ts`: 16 files and 150 cases passed. `pnpm run typecheck` passed there, and `node scripts/documents-check.mjs` at the repository's top. The rest of what `tests-reading.mjs` prints is the broad gate's, as the open row of `gaps.md` says.
