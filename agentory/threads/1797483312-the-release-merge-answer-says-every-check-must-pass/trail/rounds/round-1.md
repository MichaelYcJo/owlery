# Review round 1: 1797483312-the-release-merge-answer-says-every-check-must-pass

```iadd
target: a0a170bb9 against origin/release/v0.10.1
```

The round reviews the branch at `a0a170bb9` against `origin/release/v0.10.1` at `59a1f079e`, the merge base. It read issue #1395 (`gh issue view 1395`, no comments), `routing.md`, the diff of every path under `apps/` and `docs/`, and the code the diff calls: `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/daemon/daemon-releases.ts`, `apps/desktop/src/daemon/pull-request-checks.ts`, `apps/desktop/src/daemon/head-runs.ts`, `apps/desktop/src/daemon/chain/pull-request.ts` and `apps/desktop/src/renderer/view/release.ts`. After stage 1 it read `frame/plan.md` *Judgments of the run* (one row, no correction row), `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md`, each whole at the target. No earlier round exists, so no fact was carried from one, and `agentory/parity.json` is not declared.

The builder's account was read as claims. Phase 1 claims that a search for the words and the reading over `apps/desktop` and `docs` found no place beyond those G1 lists. That holds for places that state Owlery's answer or its reading. It does not reach the sentences that state the merge's condition in other words, which finding 1 lists. Phase 1 claims three mutants of `grantingWords` red over `test/view-release.test.ts` and `test/daemon-release-close.test.ts`. The round did not run them again, and broke the seam from `releaseMergeOf` to `grantingWords` itself (`## Probes`). The phase record claims no run of the broad gate, and the round reads its narrow runs as the builder's.

## Findings

### 1. The close of a release, and a work item's delegated merge, still tell the person that Owlery merges once every check has passed, though a skipped check lets the merge go

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-close.ts:207`, `apps/desktop/src/daemon/release-close.ts:189-194`, `apps/desktop/src/daemon/chain/pull-request.ts:134`, `apps/desktop/src/daemon/head-runs.ts:67`, `apps/desktop/test/release-close.test.ts:163`, `apps/desktop/test/daemon-release-close.test.ts:283`, `apps/desktop/test/pull-request-owed.test.ts:76`, `apps/desktop/test/pull-request-owed.test.ts:121`, `apps/desktop/test/head-runs.test.ts:36`, `apps/desktop/test/watch-merge.test.ts:215`
evidence: executed `git grep -n -F -e "merges once every check has passed" -e "merges once every run has ended and passed" -e "each check GitHub lists at its head passed" -- apps docs` and `git grep -n -E "(every|each) (check|run)[^\"\`]*(passed|pass)" -- apps/desktop/src` at a0a170bb9; read `apps/desktop/src/daemon/release-close.ts:202-215`, `apps/desktop/src/daemon/pull-request-checks.ts:16`, `apps/desktop/src/daemon/pull-request-checks.ts:37`, `apps/desktop/src/daemon/pull-request-checks.ts:104-118`, `apps/desktop/src/daemon/head-runs.ts:14`, `apps/desktop/src/daemon/daemon-release-close.ts:297-300`, `apps/desktop/src/renderer/view/route.ts:48`
```

Why it matters: the issue's symptom is a promise the merge does not keep: the person reads that the merge waits for every check to pass, and a skipped check lets it go. The change fixes the answer's words and leaves the same promise in the sentence the release's close keeps while a check still runs. `closeMergeOwed` returns "A check on the head of the release's pull request #N still runs, and Owlery merges once every check has passed." (`release-close.ts:207`). `daemon-release-close.ts:297-300` keeps that sentence as the close's `says`, and the dialog "Open a release" shows it on the release's row. `checksOf` counts a skipped check with the passed ones (`pull-request-checks.ts:104-118`), so the merge goes ahead once the running check ends skipped. The release's row then says one thing about the merge, and Owlery's answer on the same row now says the other.

The same cause, sentences written before #1375 stored a skipped check apart from a passed one, produced two more sentences the person reads:

- `chain/pull-request.ts:134`, the hold of a work item's delegated merge, says "Owlery merges once every check has passed". The route's own label for that merge says "every check has passed or was skipped" (`renderer/view/route.ts:48`).
- `head-runs.ts:67`, the hold of both merges while a workflow runs, says "Owlery merges once every run has ended and passed". A run concluded `skipped` or `neutral` lets the merge go (`head-runs.ts:14`).

The docstring of `closeMergeOwed` (`release-close.ts:189-194`) says each check "passed" and does not name a skipped one. A later editor reads it as the condition.

The list was made from what produces the sentences: each unit that composes a sentence holding a merge for a check or a run still under way, which is `closeMergeOwed`, `mergeOwed` and `headRunsOf`. The two `git grep` runs on the `evidence:` line are a sample by words, under contract rules 12 and 19. A sentence of the renderer that states the condition in other words escapes them. The frame puts "which checks let the merge go" out of scope and names none of these sentences. The issue asks only for the answer's words. So the orchestrator may take the fix in this work or close the finding `deferred` with an Owlery issue. Either way, the three sentences and their pins change together (contract rule 14). The words below keep H1's choice: they name the conditions and list no state that lets the merge go, so they stay true once #1383 stores a neutral check apart.

```ts
// apps/desktop/src/daemon/release-close.ts:207
if (pullRequest.checks === "pending") return held(`A check on the head of ${named} still runs, and Owlery merges once no check of it has failed or still runs, so a check GitHub skipped lets the merge go.`);

// apps/desktop/src/daemon/release-close.ts, the docstring of closeMergeOwed, the clause on the checks:
//  * no newest run of a check GitHub lists at its head failed or still runs, a
//  * skipped one letting the merge go, with the check `INSPECTION_CHECK`
//  * concluded `SUCCESS` among them (#918's H2, G8), and

// apps/desktop/src/daemon/chain/pull-request.ts:134
if (pullRequest.checks === "pending") return held("A check on the pull request's head still runs, and Owlery merges once no check of it has failed or still runs, so a check GitHub skipped lets the merge go.");

// apps/desktop/src/daemon/head-runs.ts:67
if (run.status !== "completed") return { ended: false, reason: "running", why: `The workflow ${run.name} is ${run.status} on the pull request's head, and Owlery merges once every run has ended and none failed, so a run GitHub skipped lets the merge go.` };
```

The pins change to the same text: `apps/desktop/test/release-close.test.ts:163` and `apps/desktop/test/daemon-release-close.test.ts:283` (the release's sentence, with `#90` and `#80`), `apps/desktop/test/pull-request-owed.test.ts:121` (the work item's sentence), and `apps/desktop/test/head-runs.test.ts:36`, `apps/desktop/test/pull-request-owed.test.ts:76` and `apps/desktop/test/watch-merge.test.ts:215` (the workflow's sentence).

```iadd
verdict: deferred #1420
answer: The orchestrator deferred the finding to issue #1420, filed on 2026-12-17 in milestone 5, because the fix touches units the frame does not name (`closeMergeOwed`, `mergeOwed`, `headRunsOf`), two of which #1383 and #1359 of the same release change. This pass changed no code for it.
```

## Confirmations

What matched: the change does what the issue asks. Owlery's answer reads H1's words, which say that a skipped check lets the merge go (`apps/desktop/src/shared/protocol-release.ts:253-255`). An answer kept with the words of releases 0.9.0 and 0.10.0 still reads as Owlery's merge, through `grantingWords` (`apps/desktop/src/shared/protocol-release.ts:265-267`, `:278-282`). Cases at the logic, daemon and app layers hold a release kept with those words. Read, and the 0.9.0 and 0.10.0 words checked against `git grep "Owlery merges it into" v0.9.0 v0.10.0 -- apps/desktop/src`, executed.

What matched: what worked before still works. Each reader of the answer goes through `releaseMergeOf`: the close at `apps/desktop/src/daemon/daemon-release-close.ts:251`, the refusal of a new answer at `apps/desktop/src/daemon/daemon-releases.ts:262`, and the dialog's rows at `apps/desktop/src/renderer/view/release.ts:129`. Words from before release 0.9.0 still read as asked, and the person's answer still reads as the person's. H1 is true of `closeMergeOwed` (`apps/desktop/src/daemon/release-close.ts:202-215`) for each state `checksOf` gives: a pending or failed check holds the merge, a skipped or neutral one passes, and the merge needs `inspection` concluded `SUCCESS`. Read.

What matched: the tests protect the change. The round broke the seam from `releaseMergeOf` to `grantingWords` by putting the equality with `releaseMergeWords` back, and one case of each of `test/view-release.test.ts`, `test/daemon-release-close.test.ts` and `test/daemon-releases.test.ts` failed (`## Probes`). The built-app case of `test/release-dialog.test.ts` reads the rows of the same reading, and under the old reading the row of the release kept with the 0.10.0 words would carry the asked sentence and two buttons. Executed for the three files, read for the built-app case.

What matched: no file grew past the guide. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.1." and exited 0. Executed.

What matched: no case candidate needs a judgment. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed no line and exited 0. Executed.

What matched: the screenshot run's view `release` of the work item shows H1's words in the answer's button. Read `agentory/threads/1797483312-the-release-merge-answer-says-every-check-must-pass/screenshots/night-watch-light-release.png`.

## Nits

| What differs | Location |
|---|---|
| The row on a daemon of an earlier build names "no one" as who must answer. Contract rule 4 asks an unverified item to name its answerer. The frame states the scenario as read, so the orchestrator closes the row on that reading or names who answers it. | `agentory/threads/1797483312-the-release-merge-answer-says-every-check-must-pass/gaps.md:7` |
| The row of the built-app run on the real path names the orchestrator. The *Verified by* cell of phase 1 gives that run to the build, and `trail/phases/phase-1.md` records it as run (`OWLERY_BACKGROUND=1 pnpm run test:app`, `test/release-dialog.test.ts` among the passed files). | `agentory/threads/1797483312-the-release-merge-answer-says-every-check-must-pass/gaps.md:8` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The `Fast checks` key's command: `agentory/config.json` holds no `Fast checks` key, so no command exists for the build to run, and the round has nothing to judge. | `agentory/config.json` | the orchestrator |
| Whether the crafter's hand-back labelled the suite `unverified` with the orchestrator as its answerer. The round reads no hand-back. The phase record claims only narrow runs and no broad gate. | `agentory/threads/1797483312-the-release-merge-answer-says-every-check-must-pass/trail/phases/phase-1.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| In the round's clone at a0a170bb9, `releaseMergeOf` edited through the Edit tool to `return words === releaseMergeWords("owlery", release.defaultBranch) ? "owlery" : "asked";` and then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-release.test.ts test/daemon-release-close.test.ts test/daemon-releases.test.ts` in `apps/desktop`, the edit restored after the run | exit 1: 3 failed and 38 passed of 41. Failed: the `view-release.test.ts` case of the reading under the 0.9.0 and 0.10.0 words, the `daemon-release-close.test.ts` case that merges and tags a release kept with those words, and the `daemon-releases.test.ts` case of the refusal of a new answer |
