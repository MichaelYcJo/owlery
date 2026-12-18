# Review round 2: 1797573806-a-check-of-one-address-keeps-the-earlier-event

```iadd
target: be2b66c04, fixes 3739da6ef..be2b66c04
```

This is a verifying round. It read `trail/rounds/round-1.md` first. It then read issue #1475 and `routing.md`. It reviewed three parts of the range. The first is the fix of round 1's finding 1 (`f706ee761`). The second is the orchestrator's correction of S6 (`3d34968db`), with the correction row it added to `frame/plan.md` *Judgments of the run*. The third is the merge of `origin/release/v0.10.3` at `76940a4fa` (`be2b66c04`). It read the code the fix calls: `check-output.ts#handedFailure` and `HandedFailure`, `check-failures.ts#failuresAfter`, and `comments-prompt.ts#commentsPrompt`. After stage 1 it read the work item's records whole at the target.

Facts carried rather than re-established: `frame/design.md` G1, G2 and G3, the reads of `gh` the framer ran, as round 1 carried them. Also carried are round 1's coordinates of the units the build changed. Every verdict below is this round's own.

## Findings

No finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: for `gone`, `failureSays` (`apps/desktop/src/daemon/chain/comments-prompt.ts:52`) now says that "The failed run the batch handed no longer stands at that head: the check passed since, or ran again, and a later run may have failed again". This is the round's sentence, word for word. The new sentence no longer tells the crafter that the check no longer fails. In the case this work adds, `check-failures.ts#failuresAfter` replaces the handed event with a new failed event at the same address, and the sentence is true there. `check-output.ts#handedFailure` (`check-output.ts:259-262`) answers `gone` wherever no event of the name at the handed head holds the batch's mark (read). The round read each way `HandedFailure`'s docstring (`check-output.ts:256`) names for that, and the new sentence holds for each of them. The check passed. The check ran again, whether that run failed again or not, at another address or at the same. The head moved, in which case the check runs again at the new head. In each of these, the crafter is sent to read the check at its address, which is the act that answers the failure. The case at `apps/desktop/test/chain-prompts.test.ts:418-425` compares the whole list of `failureSays` sentences with `toEqual` (read). So any other text for `gone` fails it, and reading settles the close's `seen red` claim without a run. The fix is a sentence and replaces no mechanism. It is no fix of a race, the close names no mutation run, and the finding carries no `recurs:` line, so the close owes none of the lists `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* names. The round re-ran the finding's `evidence: executed` line, `git grep -n -F "no longer reads failed"`, at the target (executed). It printed `frame/plan.md:63`, `trail/phases/phase-1.md:62` and `trail/rounds/round-1.md`, and no line of code, tests or `docs`. `frame/plan.md:63` is the correction row, which quotes the old sentence as what it corrects. `trail/phases/phase-1.md:62` is the phase's account at its own commit, which no later step acts on. A search over `docs`, `apps/desktop/src` and `apps/desktop/role-bundle` on "passed or ran again", "ran again" and "passed since" found one other statement of the prompt's `gone` line (executed). That statement is `docs/architecture.md` *Code runs the order, the orchestrator judges*: "Where that event no longer stands, as after the check passed or ran again, the prompt says so". It speaks of the event, so it stays true, and so does its Korean sentence in `docs/architecture.ko.md`. A search on words is a sample (contract rules 12 and 19): a statement of the fact in other words escapes it.

What matched: the correction holds against the close and against the target (read). The row of `frame/plan.md:63` opens with "Which frame statement this corrects:" and names S6. S6 of `frame/design.md:68`, rewritten in place in the same commit, has the prompt say three things: that the run the batch handed no longer stands at that head, that a later run may have failed again, and where to read the check. `comments-prompt.ts:52` says all three. The frame's parts a script reads do not state the old sentence. Those parts are the `to:` lines of `## Rule changes`, the `## Removes` cell and the *Phases* cells. `changelog.md:8` states the new sentence as the code gives it.

What matched: the merge's resolution changes nothing (executed). `git show --cc be2b66c04` printed no hunk, and `git diff 9cb200976 be2b66c04 --stat` lists the same files as `git diff d0c815568 76940a4fa --stat`. The merge brought in three things: the version move to 0.10.3 in `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, the stand-in lock fix of #1493 in `apps/desktop/test/chain-run.ts` and `apps/desktop/test/gh-stand-in.test.ts`, and #1493's records. None of these touches a file of this work's diff. The merged tree contradicts no unit of the diff. It also contradicts no sentence of the records a later step acts on. `frame/plan.md` *Overlap with the release* says this work's cases may run against the stand-in's lock without changing it, and the merged tree shows exactly that.

What matched: what worked before still works (read). The fix changes one string in `failureSays` and its expected line, and no branch of the function. The other `HandedFailure` answers keep their sentences, which the same `toEqual` holds. The fix diff touches no seam, so it owes no break.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` holds the cases of the daemon's watch of a work item's pull request (`src/daemon/daemon-pull-request.ts`) in two groups, the watch (line 27) and the watch's rewrite of the body of a found pull request (line 893), both of which are that watch, and the fix range does not change the file.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed is `paired`, for `apps/desktop/test/check-failures.test.ts:205` against `apps/desktop/test/comment-events.test.ts:103`. Both cases stand. They share a title but cover two functions. The first calls `check-failures.ts#checksHandedIn` on failed-check events, and this work adds its assertions for the same address with another start. The second calls `comment-events.ts#handedIn` on comment events. Each file imports only its own function, so a break of one function fails only its own case.

No finding of this round stays open, and no earlier finding stays open. What comes due next is the orchestrator's run on the real path that `frame/plan.md` *Phases* row 1 and the `gaps.md` `## Not verified` row name, then its broad run, then the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `gh` prints a status context's `startedAt` as the time of its newest post. The round carried `frame/design.md` G1 and did not run it again. | `apps/desktop/src/daemon/pull-request-checks.ts:46`, `frame/design.md` G1 | The orchestrator, in its run on the real path that `frame/plan.md` *Phases* row 1 and the `gaps.md` `## Not verified` row name |
| The whole suite, the repository-wide lint and the typecheck at the target, which no agent runs (contract rule 2). The suite stays `unverified`. | the branch at be2b66c04 | The orchestrator, in its broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -n -F "no longer reads failed"`, from `<root>` at be2b66c04 | Printed `frame/plan.md:63`, `trail/phases/phase-1.md:62` and five lines of `trail/rounds/round-1.md` in the work item's directory, and no line under `apps` or `docs`. |
| `git grep -n -i "passed or ran again\|passed, or ran again\|passed since\|ran again" -- docs apps/desktop/role-bundle apps/desktop/src`, from `<root>` | Printed `comments-prompt.ts:52`, `check-output.ts:256`, `check-failures.ts:132`, the `docs/architecture.md` paragraph of the failed-check event, and lines whose "passed since" or "ran again" speak of other things (`failed-gate.ts`, the waits of `daemon-pull-request.ts`, `pull-request-watch.ts`, `daemon-clients.ts`, `form.ts`, the verify skill). |
| `git show --cc be2b66c04`, and `git diff --stat` of `9cb200976..be2b66c04` against `d0c815568..76940a4fa`, from `<root>` | The combined diff held no hunk, and the two stats listed the same 15 files with the same counts. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3`, from `<root>` | Exit 0. It named one file: `apps/desktop/test/daemon-pull-request.test.ts: 920 lines, past the guide of 800, and 860 at the merge base with origin/release/v0.10.3.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3`, from `<root>` | Exit 0. It printed one `paired` line, for `check-failures.test.ts:205` against `comment-events.test.ts:103`. |
