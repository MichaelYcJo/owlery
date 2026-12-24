# Phase 1: 1798111400-a-stage-cut-before-its-commit-runs-again-whole

## What this phase found

**The frame holds.** Two of its lines are built otherwise than they read, and one was filled:

- H1's `paths` does not name `frame/questions.md`. An answer of the person's owes that file a row, and every commit of a stage computes the row from `decisions.md` as it stands (`frame-answers.ts#writeFrameAnswers`). The finishing computes it again and adds the file to its commit, so an answer given after the cut is carried too. Judged against *Scope* item 2.
- S8 names two texts that may stand at a path of `texts`. The build takes a third, the text the kept head holds. A pass's refused commit puts the committed record back over the worktree's (`build-stages.ts#recordFixPass`), and a daemon that ends in that moment leaves that text. No party wrote it after the session, so the kept text may still replace it. Phase 2, which stops the put-back, can judge whether it is still needed.
- `Verified by` names each file `tests-reading.mjs` prints, and it prints 750 test files for this phase's paths, nearly the whole suite, since the daemon's modules reach nearly every case. The phase ran 136 files: those outside the layer `app` that import a changed module or the chain's roles, and the tree-wide `file-sizes.test.ts` and `citations.test.ts`. `tests-reading.test.ts`, which reads the map `scripts/suite-reads.mjs` that gained the new helper, ran on its own. The rest is the broad gate's, as a row of `gaps.md` says.

**What the rows `left to the build` of `frame/plan.md` *Alternatives considered* took:**

- A stage gives `stage-commit.ts#commitRecords` its texts (`texts`), its change of `decisions.md` (`change`) and what follows (`then`) in place of a `write` that does them. `keepCommit` computes the kept commit from these before the first write. `write` stays for the callers whose commit is not kept yet, which phase 3 moves.
- `daemon-chain-stage.ts#runStage` hands its callback a fifth argument, the keeper of the stage's commit, which the callback puts on its `Place` as `keep`. A stage that does not is committed as before.
- The log's lines: `the commit "<subject>" in <worktree> is not kept until it stands, so an end of the daemon meanwhile runs its stage again: <why>`, and `the commit of a stage of work item <id> that the daemon's end cut was not finished, so the stage runs again: <why>`.

**What phases 2 and 3 need:**

- `cut-commit.ts#finishCut` is one call at the top of the chain's turn in `daemon-chain-run.ts`, before `commitRouteChange`. That file stands at 971 lines of its limit of 1000.
- `finishes` returns why a commit cannot be finished as one sentence. Phase 2 writes H2's decision from it, in place of the log's line.
- `cell` is read and validated, always null, and never acted on. `refused` is always null. A commit git refuses while the daemon runs drops the kept file, as before this phase.
- Where a daemon ends after the kept file is gone and before the ruling ends, the questions are lost, as `frame/design.md` leaves out of scope.
- `chain-stage-cut.test.ts` took 60 to 78 s on a loaded machine, against the daemon layer's 60 s for a file. Phases 2 and 3 add cases to it.
- `cut-daemon-run.ts` holds the daemon in its own process and the hook that holds a commit, for this file and for `chain-judgment-cut.test.ts`.

**R1 in the code.** The four statements the frame marks `rewritten` under `apps/desktop/src` are rewritten, and the two marked `stands` there hold. Two more were found and rewritten: the documentation of `daemon-chain-run.ts#runChain` on what a turn does first, and on what a close leaves for the next daemon. The documentation of `dropKept` in `daemon-work-items.ts` and `daemon-creation.ts` names the kept commit too. The rows in `docs/` are phase 3's.

**What changed for a person, for phase 3's changelog fragment.** When Owlery closes or crashes while git runs the hooks of a review round's commit, or of a crafter's fix pass, the next start now makes that commit from what the first session answered. The step the session left stands once, the word a person put on it stays, and no second session is paid for. Before, the stage ran again whole.

**Each case fails with the change taken out.** The runs of `agentic mutate`, each in `apps/desktop`:

```
agentic mutate src/daemon/decision-record-text.ts --replace ... --tests "node scripts/test-in-electron.mjs test/stage-commit-kept.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (178.2s)
agentic mutate src/daemon/stage-commit-kept.ts --replace ... --tests "node scripts/test-in-electron.mjs test/stage-commit-kept.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (959.6s)
agentic mutate src/daemon/stage-commit.ts --replace ... --tests "node scripts/test-in-electron.mjs test/stage-commit-kept.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (292.5s)
agentic mutate src/daemon/stage-commit.ts --replace ... --tests "node scripts/test-in-electron.mjs test/chain-stage-cut.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (1254.6s)
```

The removal of the kept commit at a delete was red on S15, and at a creation on the case of `daemon-gate.test.ts` on an id given anew, one mutant each.

The breaks of `cut-commit.ts` and `daemon-chain-run.ts` ran in five groups by a script that copied each file, wrote the breaks and put the copy back, because each run waited up to 17 minutes for the machine. Each run was `node scripts/test-in-electron.mjs test/chain-stage-cut.test.ts` and exited 1:

| Break | Red on |
|---|---|
| the keeper taken from the round, the fix pass, the pass on comments and the pass on a failure | S1 of each stage |
| the look for a landed commit taken out | S3 |
| the throw of `then.stops` taken out, and the pass's `fails` not handed over | S4 |
| the ruling on `then.asks` taken out | S4 |
| the kept file not written again with a block's new id | S6 |
| the reversals not marked | S2 |
| the finished stage not listed | S1, S3 |
| the stage not compared with the chain's newest, the head not compared, the texts not compared | S12 |
| the stop at the daemon's close taken out, by `agentic mutate` | S6, S11 |

**The suite's runs, each in `apps/desktop`, exit 0.** `node scripts/test-in-electron.mjs` with the 136 files: 135 files and 1948 cases passed, 1 of each skipped, at the phase's first commit. At its last: `node scripts/test-in-electron.mjs test/chain-stage-cut.test.ts test/stage-commit-kept.test.ts test/daemon-gate.test.ts test/chain-judgment-cut.test.ts test/file-sizes.test.ts test/citations.test.ts`, 6 files and 73 cases passed, `node scripts/test-in-electron.mjs test/tests-reading.test.ts`, and `pnpm run typecheck`.
