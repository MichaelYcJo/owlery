# Review round 1: 1797713713-a-build-stage-reads-the-closing-memo-where-the-branch-meets-its-base

```aicd
target: bbc92ac02 against origin/release/v0.13.0
```

This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at `bbc92ac02`. `<clone>` in a command below is a `git clone --no-local` of the worktree at `bbc92ac02`, made in the round's scratch directory, with the worktree's `node_modules` and `apps/desktop/node_modules` copied in by `cp -R`.

## Findings

The round found no defect.

## Confirmations

What matched: the change does what issue #1638 asks. `apps/desktop/src/daemon/build-stages.ts:249-251` (`forkOf`) reads `git merge-base` of the head the stage started from and `standing.base`. `buildStage` (`build-stages.ts:282`) and `recordBuild` (`build-stages.ts:350`) hand that commit to `stage-commit.ts#memoStops` in place of the base's name. The case at `apps/desktop/test/build-stages.test.ts:708-738` holds a base given by its name whose tip holds the memo (A1), and the stop's sentence names a commit of the branch by seven characters (A2, `build-stages.test.ts:696`, `:717-727`). Read, and executed by the breaks under `## Probes`.

What matched: what worked before still works. Where the branch has not merged a moved base, `fork..HEAD` and `<base>..HEAD` walk the same commits of the branch's line, so the reading changes only in that the base's own tip is no longer read as a commit the branch held. Where the branch merged the base, the shared commit is the merged tip, and `memoStops` still walks the branch's own commits before the merge (A3, `build-stages.test.ts:728-737`). A base given by a commit gives that commit back from `git merge-base`, so the cases that hand a commit read as before (A4). `phaseCommits` still reads its line by the range `<base>..<head>` (`build-stages.ts:213`), which takes a name rightly. Read: `build-stages.ts:211-251`, `stage-commit.ts:137-161`, `commit-reads.ts:83-86`, `commit-reads.ts:338-358`.

What matched: the tests protect the change. Each of the four seams the diff touches was broken in the clone, and a case failed on each, as `## Probes` lists: the memo `buildStage` hands `memoStops`, the memo `recordBuild` hands `commitRecords`, the start `phaseCommits` gives, and the start `buildStage` hands `chain/prompts.ts#buildPrompt`. Executed.

The fallback of `forkOf` where git names no shared commit (`build-stages.ts:250`), the mutant the phase record says survived, is not a finding. That value is used only where `git merge-base` fails while `standing.base` still names a commit, so where the head and the base share no history. `buildStage` then throws a `ChainStop` in `heavyRunsOf` through `runsSince` (`build-stages.ts:82-83`). A base that names no commit makes `lineCommits` in `phaseCommits` (`build-stages.ts:213`) throw before the memo is read. The chain's start refuses such a base too (`chain/standing.ts:102-106`). `recordBuild` runs only after a `buildStage` that passed for the same standing. So no build stage reaches the fallback, as the `chosen` row of `frame/plan.md` *Alternatives considered* opening "Where git names no commit the head shares with the base" states, and the row of `gaps.md` *Not done* names the read. Read.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` named no file: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` printed no line, so it named no case to judge. Executed, each exit 0.

## Nits

| What differs | Location |
|---|---|
| The *Verified by* cell of phase 1 has the phase run the test files `node apps/desktop/scripts/tests-reading.mjs` prints for its paths. The phase ran the files it changed and the files of the changed rule's `check:` line, and left the 260 printed files to the broad run, which runs every test file at the work item's first gate, as `trail/phases/phase-1.md` states. | `agentory/threads/1797713713-a-build-stage-reads-the-closing-memo-where-the-branch-meets-its-base/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck over the tree, labelled `unverified`. The round ran only its breaks of `build-stages.test.ts` and `chain-build.test.ts`. | `node scripts/gate.mjs` | the orchestrator, by its broad run |
| A7: the daemon of the app built from the branch runs the build of phase 1 in a crafter session over a scratch repository whose base is a branch given by its name. The row of `gaps.md` `## Not verified` gives it to the orchestrator, as the plan's cell does. | `agentory/threads/1797713713-a-build-stage-reads-the-closing-memo-where-the-branch-meets-its-base/gaps.md` *Not verified* | the orchestrator, by its run on the real path |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop`, with `build-stages.ts:282` changed to hand `memoStops` `[standing.head, standing.base]`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/build-stages.test.ts` | `Tests  1 failed \| 19 passed (20)`. The case of A1, A2 and A3 failed at A1's prompt: `expected 'The build of phase 1 of the work item…' not to contain 'Owlery would not commit this stage\'s…'`. Restored after the run. |
| In `<clone>/apps/desktop`, with `build-stages.ts:350` changed to hand `commitRecords` `memo: [standing.head, standing.base]`, and `build-stages.ts:234` changed to give `standing.base` as the start where none stands: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/build-stages.test.ts` | `Tests  2 failed \| 18 passed (20)`. The case of A1, A2 and A3 failed at A1's record commit (`build-stages.test.ts:715`) with `the branch held it at release`, and the case of A5 failed at its record commit's stop (`build-stages.test.ts:755`). Restored after the run. |
| In `<clone>/apps/desktop`, with `build-stages.ts:282` changed to hand `buildPrompt` `from: before?.commit ?? standing.base`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/build-stages.test.ts test/chain-build.test.ts` | `Tests  2 failed \| 23 passed (25)`. The case of A5 failed at its prompt line (`build-stages.test.ts:754`), and the case of `chain-build.test.ts` opening "fails a phase whose build left a change outside the directory" failed at its line "The phase starts after" (`chain-build.test.ts:125`). Restored after the run; `git status --porcelain` in `<clone>` then printed nothing. |
