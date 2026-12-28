# Review round 5: 1798312220-a-stopped-merge-says-why

```aicd
target: ac99e677ccd6bc1ac977fdfb10b8f9f144c5fbf6, fixes bf79023bc..ac99e677ccd6bc1ac977fdfb10b8f9f144c5fbf6
```

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: E4 run again. The refusal of a mark says what ends it, no lapse and no merge on GitHub. The pull request then merges at the next read after the mark's commit, with nothing pressed and the inspection cleared. E1 keeps the sentence of the lapse beside a reversal, and the inspection does lapse there. `chain/says.ts#waitingWords` alone decides it, and `recordHoldOf`, `wordsRefused` and `commitRefusedSays` read it there. Mutants that say it always and never are red, and so is the new case over a daemon where a mark is said to lapse.

What matched: the rule in the comment of `COMMIT_LAPSES` against its readers. `left-steps.ts#stepsChange` leaves out a commit that only turns `state: left` into `state: taken`, and answers no for a reversal, for an answer and for a commit that takes lines out or mends them, which are the commits `headEndsSays` asks for. The worktree's mark of a step the head holds is counted as a mark and never sent there. `routing.md` is no member of `CLOSING_RECORDS`, so a route's or a name's commit lapses the inspection too, and their sentences say nothing of it, as the comment has it.

What matched: the deferred findings. `round-4#2` and `round-4#3` stand deferred at #2016's second part, in the row of phase 5 of `frame/plan.md`. The rows of `gaps.md` and the two sentences under *What to know* of `changelog.md` say what E1, R2 and N6 showed. That the work item's view says when a word was not committed holds beside a refused name and beside a refused route. The comments of `mergeTold`, `toldMerge` and `daemon-notices.ts` say what the code does.

What matched: the row 2 of `gaps.md`. Its evidence holds the four answers the closure names, at the commit it names. The change since then touches the sentences of a refused commit and no judgment of a base.

What matched: the merge of the base, bf79023bc. In each file that both sides changed, every line and sentence of either side stands, and none that neither wrote. The one conflict, the imports of `daemon-release-settle.test.ts`, holds both sides'. The base's change of `decision-record-text.ts` leaves the text of a mark as `left-steps.ts` reads it.

What matched: the merge of the base with #583, ac99e677c. In `github.ts` the one start `gitRun` gives its arguments through `git-past-settings.ts#pastSettings`, and `pushTarget` and `gitOut` both go through it, so no argument is told twice. Every other sentence and line of the files both sides changed stands. The head comment of `git-past-settings.ts` still names `github.ts#gitOut` among the starts; `gitOut` applies the rule by its call of `gitRun`, and `git remote`, the other call, prints nothing a setting changes. In `chain-pull-request-merge.test.ts` the moved block carries the one matcher #583 changed.

What matched: #583's rule over this work. The one git this work adds is `branch-since-base.ts#branchGone`, which goes through `bounded-git.ts`. No line this work adds names an option the rule states. The stand-ins for git in this work's cases match `commit`, `push`, `for-each-ref`, `rev-parse` or `cat-file` by position or by the whole line, and the rule tells those commands nothing; the others match a path or a ref wherever it stands, or as the last argument, before which the rule's options go. `rev-list` is matched by the changed matcher alone.

One subject: `apps/desktop/src/daemon/github.ts` holds the calls of the person's `gh` and the reads of git a pull request needs, and the merge changed how that git is started.

One subject: `apps/desktop/src/daemon/repositories.ts` holds the store of repositories and work items, and the fix pass changed two comments of it.

One subject: `apps/desktop/test/repositories.test.ts` holds the cases of that store, and the fix pass changed one title.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are the three of round 4, each `paired`. `agent-state.test.ts` "is waiting after a permission request" beside cases of `chain-store.test.ts`, `merge-method.test.ts` and `merge-waits.test.ts` stands, since they share a shape of expected values alone. `base-again.test.ts` "holds the merge, with gh's own words" beside `base-tip.test.ts`, and beside `head-runs.test.ts`, stands, since each holds another read of GitHub.

Cases that drive another program:

- `apps/desktop/test/heavy-merge-mended.test.ts` "is held where the head holds a step left and the worktree's record holds it taken": the refusal stands on the hook's run, shown reached by the wait at line 154 of `apps/desktop/test/heavy-merge-cases.ts`, and the hold's end on two whole reads, shown reached by the answers at line 162 there
- `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once where the commit of a step marked taken": the changed sentence stands on the lists of the second daemon, shown reached by the waits at lines 220 and 228
- none in `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/merge-waits.test.ts`: judgments of values; `apps/desktop/test/repositories.test.ts`: a store in a folder of the case's own

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub itself gives for a workflow run that waits for an approval, whose status and conclusion the cases take from a stand-in | `apps/desktop/src/daemon/head-runs.ts` | the orchestrator, at a repository that asks for such an approval |
| Why the case of `daemon-bring-up.test.ts` timed out in the full run of the pass before | `apps/desktop/test/daemon-bring-up.test.ts:739` | the broad run, where it comes again |

## Probes

Each command runs in `apps/desktop` of a clone. The first row ran at 4474ea9f7 and again at the target, the mutants at 4474ea9f7, whose `chain/says.ts` the merge leaves as it is. `test_tmp_r4.test.ts` is round 4's, prints what it read and stays in the clone.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r4.test.ts -t 'E1\|E4'` | E4: a refused mark says no lapse, and the pull request merged after its commit with the inspection cleared. E1: a refused reversal says the lapse. With the branch renamed beside it the merge on GitHub is offered, as deferred. |
| `node scripts/test-in-electron.mjs test/test_tmp_r4.test.ts test/heavy-merge-mended.test.ts test/watch-merge-persons.test.ts test/watch-merge-unread.test.ts` at the target | 33 passed: a stand-in for git that no longer met its command would leave a failing git unseen in the last two |
| `agentic mutate src/daemon/chain/says.ts --replace 'lapses: reversed > 0' 'lapses: true' --replace 'lapses: reversed > 0' 'lapses: false'` over `chain-store` and `merge-waits` | 2 mutants, 2 red |
| `agentic mutate src/daemon/chain/says.ts --replace 'lapses: reversed > 0' 'lapses: true'` over the case "holds it taken" of `heavy-merge-mended` | red, on the sentence |
