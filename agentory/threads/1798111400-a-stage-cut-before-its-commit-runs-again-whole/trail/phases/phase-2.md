# Phase 2: 1798111400-a-stage-cut-before-its-commit-runs-again-whole

## What this phase found

**The frame holds.** These are built otherwise than its lines read, or fill what they leave open:

- **S8's third accepted text, the text the kept head holds, is still needed**, though no pass of phase 1's stages puts its record back any more where its commit is kept. On the branch's side, `before` can be a text that no commit holds, as a round record an earlier run left, and the head then holds neither of H1's two texts. In the worktree, a take-back whose decision git refuses has already put the head's text back, and S9 has the next start finish that commit. So `finishes` still accepts the three. Judged against S8 and S9 of `frame/design.md`.
- S10's wait stands before `finishCut` at the top of each turn of the chain, as the newest row of *Judgments of the run* places it. It covers the commit of a changed route and, once #1941 merges, its commit of a left judgment of the route, which runs later in the same turn. The look runs in the worktree's turn, so the chain waits for no commit of its own daemon. It costs one more git process each turn.
- A commit counts as refused where a write into the worktree fails and where the record of decisions takes no block, as where git, a hook or the limit of a commit refuses it. Nothing else the daemon could do with them differs, and the first words of each stand in the chain's sentence.
- H1's `refused` holds one refusal. Where the daemon's end cut a commit that is then refused at two starts, the decision's grounds name the first refusal as what first kept it from standing, not the daemon's end.
- A kept file that does not read names no blocks, so H2's decision is committed and nothing is taken back. It is said of the chain's newest stage where that stage is of a kind that keeps its commit and has not finished. Otherwise the file goes with a line of the log. H2 says of no other stage that it runs again, since none does.
- H2's decision is found again by its `decided:` text and by the kept head its grounds open with. So it stands once where the daemon ended while it was committed, and it is taken out where the kept commit is finished after all. Where the head holds it, the kept commit is dropped and never made, though git would take it by then.
- The stage a take-back ends is listed as failed with why, so the pass that runs again is told so in its prompt (`chain/step.ts#failedPass`).
- `src/renderer/view/decisions.ts` named each decision of the kind `local` "Changed on the machine", which H2's is not. One with no `heavy:` line now reads "Stage run again". The frame names no line of the window. Judged against H2, which gives the decision to the person.

**What the rows `left to the build` of `frame/plan.md` *Alternatives considered* took.** The words of the chain's sentences stand in `chain/says.ts`: `gitWaitSays` while it waits, `gitLockedSays` for its stop on the lock, and `commitAgainSays` after a refusal. The log's one new line is `the kept commit of a stage of work item <id> does not read, and it was removed`.

**What phase 3 needs:**

- A recorder that puts its record back on a refused commit rethrows `stage-commit.ts#CommitKept` before it does. `merge-pass-stages.ts` is the one left, with its two rows of R2.
- `stage-commit-kept.ts#KEPT_KINDS` names the frame and the build, whose stages keep no commit yet. A take-back of `texts` puts a phase's `frame/plan.md` back too, once H1 lists it there. `cell` is not acted on yet.
- The cases stand in more files than H3 names. `chain-stage-refused.test.ts` holds S9, S10, S14, S15 and S16 over a daemon, `cut-commit.test.ts` holds S7 to S9, S11, S12, S16 and H4 with no daemon, and `left-git.test.ts` the wait. The `check:` lines of `## Rule changes` for the kept commit owe them. `cut-stages.ts` holds the stages both daemon files cut.
- `chain-stage-cut.test.ts` took 62.5 s, 69.6 s and 84.9 s beside other runs against its layer's 60 s, the last after S14 and S15 moved out of it to the refused file, which stays under it. A stage more in `CUTS` adds a case to each of the two files.
- `daemon-chain-run.ts` stands at 975 lines of its limit of 1000. #1941's branch adds 2 to the base's 956.

**R2 in the code.** Each row under `apps/desktop/src` that the frame marks `rewritten` is, but for the two of `merge-pass-stages.ts`, which the plan gives phase 3. The rows marked `stands` hold: a pass still meets such a text where no commit of it was kept. `docs/` is phase 3's.

**The cases that read a refused commit.** `chain-command-stages.test.ts` and `gate-failure-stages.test.ts` hold the pane's sentences and stand unchanged. Of `comment-stages.test.ts` and `chain-judgments.test.ts`, the one case each that read the daemon's put-back now runs where the run folder takes no file (S14), since the put-back stands there alone.

**What changed for a person, for phase 3's changelog fragment.** Where a hook refuses the commit of a review round or a fix pass, the chain stops with the hook's words, and the next start makes that commit again with no session. Where git refuses it a second time, the branch was rewritten or another text stands at the record, Owlery takes its own text back, keeps each word the person gave, writes why into the work item's decisions, and runs the stage again. The chain waits for a git command that a daemon that ended left behind, in place of failing on its lock.

**Each case fails with the change taken out.** Each run is in `apps/desktop`, and `...` stands for the replacements:

```
agentic mutate src/daemon/cut-commit.ts --replace ... --tests "node scripts/test-in-electron.mjs test/cut-commit.test.ts --bail 1"
agentic mutate: 20 mutants, 18 red, 2 SURVIVED, 0 with no verdict (99.4s)
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (13.7s)
agentic mutate src/daemon/left-git.ts --replace ... --tests "node scripts/test-in-electron.mjs test/left-git.test.ts --bail 1"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (306.1s)
agentic mutate src/daemon/stage-commit-kept.ts --replace ... --tests "node scripts/test-in-electron.mjs test/stage-commit-kept.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (19.8s)
agentic mutate src/daemon/stage-commit.ts --replace ... --tests "node scripts/test-in-electron.mjs test/stage-commit-kept.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (15.2s)
agentic mutate src/daemon/decision-record-text.ts --replace ... --tests "node scripts/test-in-electron.mjs test/stage-commit-kept.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (13.9s)
```

The two that survived were the third accepted text of S8 and the look for H2's decision in the head. A case of each was then added, and the second line of the first command is those two breaks run again.

One break each, red by `agentic mutate`: the wait taken out of `daemon-chain-run.ts`, on S10; the rethrow of `CommitKept` taken out of `build-stages.ts`, `comment-stages.ts` and `gate-failure-stages.ts`, on S16 of each stage; the read of the record after a take-back, on S9; H2's subject taken out of `record-names.ts`, on `chain-prompts.test.ts`; and the word "Stage run again", on `view-decisions.test.ts`.

**The suite's runs, each in `apps/desktop`, exit 0, at the phase's last commit.** `tests-reading.mjs` prints 460 files for this phase's paths. `node scripts/test-in-electron.mjs` ran 152 of them and of phase 1's set: the files of that set, those outside the layer `app` that import a module this phase changed, and `tests-reading.test.ts`. 151 files and 2230 cases passed, 1 of each skipped. `pnpm run typecheck` passed. The rest is the broad gate's, as the open row of `gaps.md` says.
