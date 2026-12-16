# Review round 2: 1797457410-skipped-check-stored-as-passed

```iadd
target: d6689b63c, fixes 7e03c7af2..5000012ce
```

This is a verifying round. Every verdict below was reached at `d6689b63c`. Stage 1 read issue #1375 through `gh issue view 1375`, the diff `047f41e76..d6689b63c` and the code it calls, after `trail/rounds/round-1.md` and before any other record of the work item. Carried from round 1 as coordinates and not as verdicts: the places that state the rule of the skipped words (`line.ts`, `facts.ts`, `pull-request-checks.ts`, `view-line.test.ts`) and the three sentences of the window that say who merges once checks passed (`route.ts`, `protocol-release.ts`, `chain/pull-request.ts`). Each was opened again at the target.

## Findings

This round has no finding. Round 1's three findings are each named under `## Confirmations`.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `checksPassedSays` (`apps/desktop/src/renderer/view/line.ts:74-79`) takes `listCount` and answers "Checks skipped" only where every kept check is skipped and `list.length === listCount`; where every kept check is skipped and the daemon kept fewer than GitHub listed, it answers "N or more checks skipped". `CHECKS_KEPT` is 50 (`pull-request-checks.ts:13`), so a kept list shorter than `listCount` is exactly the cut one, and N is the count kept. Both callers pass the count: `line.ts:93` (`pullRequestSays`) and `facts.ts:283` (`pullRequestFacts`). They are the only two callers of the function, from `git grep -n checksPassedSays -- apps`. The kept items of the old words stand: no skipped check reads "Checks passed", some skipped with one passed reads "Checks passed, N skipped", and a whole list all skipped reads "Checks skipped", each held by the cases that stood before the fix. The new lines of the case at `view-line.test.ts:734` hold the cut list in the line and in the view (`50 skipped, listCount 51`), and they name the guard they pin, the equality with `listCount`. Read. The rewritten S6 of `frame/design.md:79`, the correction row of `frame/plan.md:64`, the comment of `LISTED_FIRST` (`pull-request-checks.ts:99`), the type comment of `PullRequestFacts.checks` (`facts.ts:208`) and the bullet of `changelog.md` say the same words; `git grep -n -i "checks skipped\|none passed\|no kept check passed" -- apps docs agentory/threads/1797457410-skipped-check-stored-as-passed` found no other statement of the rule left at the old words. That search is a sample over words, and the fix's list was made the same way. The break of the equality, claimed by the fix pass through `agentic mutate`, was not run again here (contract rule 2: this round reruns no mutation of a case the builder ran).

```iadd
confirms: round-1#2
```
What holds: for the two sentences the fix changed. The destination hint of `route.ts:48` says "every check has passed or was skipped", and its three cases (`view-route.test.ts:47` and `:50`, `work-item-form.test.ts:754`) carry the same words. The docstring of `mergeOwed` (`chain/pull-request.ts:85-88`) says "passed or was skipped" and the code beside it is unchanged. Read.

What holds for the one sentence left: `releaseMergeWords` (`protocol-release.ts:249-251`) still says "once every check of its pull request has passed". `releaseMergeOf` (`protocol-release.ts:262-266`) reads an answer as Owlery's only where its stored words equal `releaseMergeWords("owlery", defaultBranch)`, and any other words read `asked`, which `daemon-release-close.ts:250-251` turns into a close that leaves the merge and the tag to the person, and `daemon-releases.ts:262` into a new question. So changing the label takes the merge from every release open when the build lands, until its person answers again. Keeping the old words readable needs a second constant, which the frame names nowhere and the issue does not ask for. Leaving the sentence is the right call for this work item: the words are an inexactness of one clause of a label whose change has a user-visible cost larger than the inexactness, and the issue's two *Done when* items do not reach it. The reason stands in the close's `answer:` and in `gaps.md` `## Not done`, read at the target. Two rows below say what stays open: a nit that the reason is in a record no later step acts on, and a `## Not judged` row that nothing files the change.

```iadd
confirms: round-1#3
```
What holds: phase 2's row of `frame/plan.md` *Phases* ends `| be742fea2 |` with five cells, and `agentic path agentory/threads/1797457410-skipped-check-stored-as-passed` at the worktree's top, run this round, draws routing, frame, phase 1, phase 2, two judgments, two frame changes, round 1 and fix 1, and no "phases not read". Executed.

What matched: the change since round 1 does what issue #1375 asks and nothing the issue rules out. The two *Done when* items were met at round 1 and the fix diff touches neither the daemon's read (`pull-request-checks.ts` changes a comment only) nor the store. The pull request's one result is unchanged, so `mergeOwed`, the release's close and the failed-check events read what they read at round 1. Read.

What matched: the correction row added to `frame/plan.md` *Judgments of the run* opens with "Which frame statement this corrects:" and names S6 as the sentence it corrects, and the build follows the row's words. A reader of the frame therefore reads S6 as the row states it. Read.

One subject: `apps/desktop/test/view-line.test.ts` holds the words the window gives a work item in its line and in its view, read from the `renderer/view` modules at the `logic` layer, and the four lines this fix adds stand in the case that already holds the skipped words of the pull request's result.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line, so no case of the change is a candidate to judge. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` named only `view-line.test.ts` (879 lines, 858 at the merge base), which the `One subject:` line above judges.

## Nits

| What differs | Location |
|---|---|
| The reason `releaseMergeWords` stays at "has passed" stands in the close's `answer:` and in `gaps.md` `## Not done`, and `## Not done` is no record a later step acts on. The frame's `## Rule changes` and *Scope*, Out, do not say that this one sentence of the window stays, so the next framer who folds the frame reads it from `gaps.md` only if they open it. | `agentory/threads/1797457410-skipped-check-stored-as-passed/gaps.md:15` |
| The first row of *Judgments of the run* is still the template's empty row `\| \| \| \| \|`, as at round 1. It is the same nit and was not part of the fix. | `agentory/threads/1797457410-skipped-check-stored-as-passed/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the release dialog's merge answer, which still says "once every check of its pull request has passed", is changed in a later work item with a stored reading of the old words. No issue holds it: `gaps.md` says "a fold of the frame decides", and no fold of this work item is owed. A follow-up issue in the repository holds it, as `CLAUDE.md` *Review* does for a `should` that is left. | `apps/desktop/src/shared/protocol-release.ts:249-251` | the orchestrator, who files or declines the issue |
| A window of an earlier build attached to a daemon of this build gets a check whose state is `skipped`, as round 1 stated. The fix pass changed nothing of it. | `apps/desktop/src/renderer/view/facts.ts:222` | the orchestrator |
| The result of `test/work-item-form.test.ts`, which the fix pass did not run. This round ran it alone with `test/view-line.test.ts`; at the time of writing the run still waited for the launcher's slots behind other worktrees' runs, so this round has no result for either file. The orchestrator's broad run answers it. | `apps/desktop/test/work-item-form.test.ts:754` | the orchestrator, at its broad run |
| The broad suite, the repository-wide lint and the typecheck were not run by this round (contract rule 2). | `apps/desktop` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `agentic path agentory/threads/1797457410-skipped-check-stored-as-passed`, at the worktree's top | Exit 0. It drew phase 1 and phase 2 as steps and no "phases not read". |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`, at the worktree's top | Exit 0. It named `apps/desktop/test/view-line.test.ts` at 879 lines, past the guide of 800. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0`, at the worktree's top | Exit 0, no line. |
| `node scripts/test-in-electron.mjs test/work-item-form.test.ts test/view-line.test.ts` in `apps/desktop`, under `env -u CLAUDECODE bash -c`, the session's variables stripped | Started, and waited for the launcher's slots behind runs of other worktrees. No result of a case by the time this record was written. |
