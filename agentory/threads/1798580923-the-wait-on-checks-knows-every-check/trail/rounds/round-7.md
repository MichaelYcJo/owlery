# Review round 7: 1798580923-the-wait-on-checks-knows-every-check

```aicd
target: 3e8a237dfcf514ee131b0fbd2d81c3715f80a5a3, fixes 55c2f499431c63ab5be3725735d3cdacecf7851b..3e8a237dfcf514ee131b0fbd2d81c3715f80a5a3
```

A short verifying round over the fixes of round 6's three findings, the folds of the frame, and a merge of the base that brings a later part of the work on the daemon's cases under load. That merge has no resolution of its own and shares no file with this work, so nothing of its text is reviewed here. The round leaves nothing open.

## Findings

None.

## Confirmations

```aicd
confirms: round-6#1
```
What holds: `runsForMerge` holds a merge as `running` while a reopening stands less than a minute from the Mac's clock and GitHub lists no run of a pull request's event created since (`apps/desktop/src/daemon/merge-runs.ts:115`), after the hold of a changed base and before the question of A25. Over GitHub's answer given by value it waits from 59 seconds before to 59 seconds after the reopening. It goes from 60 seconds on either side, where a run created since is listed, and where the head has a push's run alone. A run that goes on keeps its own sentence. A run created in the second before the reopening does not end the wait, which costs the rest of the minute and no merge too early.

```aicd
confirms: round-6#2
```
What holds: "holds a base's change for the workflow that did not start again at it, where another did" (`apps/desktop/test/merge-runs.test.ts`) fails where the hold asks that every run was created before the change.

```aicd
confirms: round-6#3
```
What holds: a read of an open pull request whose list owes no run asks once where the last answer of that head holds a run that failed (`apps/desktop/src/daemon/run-checks.ts:103`). A run that passed since leaves the kept answer and its event ends. A call that fails there leaves the kept answer and the event as they stood. The word stays the list's, and a merge still asks for its own.

What matched: the minute on both sides is the better error. A wait counted on one side alone holds a merge for as long as the Mac's clock is behind, hours where it is hours behind, under a line that says "less than a minute ago" and with nobody called. Counted on both, such a Mac loses the wait alone, and a merge goes in too early only where a read also falls in the few seconds before GitHub lists the first run. `gaps.md` says so.

What matched: the line the person reads is true at the read that writes it, and calls nobody, since the hold ends by itself.

What matched: when the merge is judged again. Once GitHub lists a run that goes on, the watch reads every half minute. Where GitHub starts none, no check runs, so the next read by itself is the one at rest, five minutes later (`apps/desktop/src/daemon/daemon-pull-request.ts:550`), or the person's refresh. "At a later read" is true of both and names no time; the first row of `## Nits` has a sentence for `gaps.md`.

What matched: the documents. Item 7 of `docs/aicd.md` and its Korean edition say one thing and match the code, as do A16, A27, H3 and the row of *Rule changes* in `frame/design.md`, the changelog, and the lines `gaps.md` gained. The rows `frame/plan.md` gained and `routing.md` agree that phase 5 and #2180 follow on a branch of their own.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

Cases that drive another program:
- `apps/desktop/test/watch-merge-runs.test.ts` "is the person's where the base was changed": the read at 114 and the answer at 115 stand on a judged read, shown reached at 112; the reads at 116 and 117 and the answer at 120 stand on an answered `readLists`, shown reached at 116; the reads at 121 and 122 and the answer at 123 stand on one, shown reached at 121, with 110 seconds in which the hold stands; the read at 126 stands on the merge, shown reached at 125
- `apps/desktop/test/watch-run-checks.test.ts` "has its event end where it passed": the list at 255 stands on the stored run, shown reached at 254; the answer at 257 stands on both events, shown reached at 256; the read at 259 stands on the one event left, shown reached at 258
- none in `apps/desktop/test/merge-reviews.test.ts`, `apps/desktop/test/merge-runs.test.ts`, `apps/desktop/test/run-checks.test.ts`: functions called with values

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the range changes one comment of it, and no judgment of a run stands in it.

One subject: `apps/desktop/test/daemon-bring-up.test.ts` the range does not touch it, and round 6's reading of it is carried.

One subject: `apps/desktop/test/daemon-release-close.test.ts` the range does not touch it, and round 6's reading of it is carried.

One subject: `apps/desktop/test/daemon-release-settle.test.ts` the range does not touch it, and round 6's reading of it is carried.

## Nits

| What differs | Location |
|---|---|
| "a merge waits a minute at most": that is what a read judges, and a work item's merge goes in at the read after it, up to five minutes later where GitHub started no run. A sentence for it: "Where GitHub starts none, a work item's merge goes in at the watch's next read, up to five minutes later, or at a refresh." | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/gaps.md:96` |
| A18 says that the event stands while a listed check runs or failed. Since round 6's third fix it ends there once the workflow is run again. Where that run fails again while a listed check still stands failed, A20's new event comes only once every listed check has passed, since no run is asked for there. A wording for the end of A18: "while a listed check runs or failed or a call for the runs fails, until the workflow is run again, so it is told once. One that fails again while a listed check still runs or failed is told once every listed check has passed" | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md:53` |
| Round 6's nit on H3 stands: the third hold of the person's, for a failed run behind a newer one of a fork's, is in no sentence of it | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md:80` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Phase 3 on the real path | `gaps.md` `## Not verified` 4 | the orchestrator, by the agent it gave the run to |
| The full suite, the repository-wide lint and the typecheck of the gate | `gaps.md` `## Not verified` 5 to 8 | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `pnpm exec vitest run test/test_tmp_round7.test.ts`: `runsForMerge` over four answers of the runs, with the clock from an hour before the reopening to five minutes after it | the older run alone: waits at -59, 0, 3 and 59 seconds, goes at -3600, -60, 60 and 300; with a run since: goes at each; with a run of the second before: as the older run alone; with a run that goes on: held by that run at each |
| the same run: `among` and `failuresAfter` over a workflow that failed, beside the listed check `unit` | the call fails: the events `unit` and the workflow's stand. Run again and going on: `unit` alone, three calls in all. Failed again: `unit` alone and no call. `unit` passed: the workflow's event, a fourth call |
| breaks, each over `pnpm exec vitest run test/merge-runs.test.ts test/run-checks.test.ts test/merge-reviews.test.ts`: the minute on one side alone; a run of the reopening's own second not counted; a head with no run of a pull request's event made to wait | each red, `Tests 1 failed \| 36 passed (37)`, the case of what goes in after a reopening |
| break, the same files: a base's change held only where every run was created before it | red, `Tests 3 failed \| 34 passed (37)`, the new case of finding 2 among them |
| breaks, the same files: a kept failed run asked for of a merged or closed pull request; asked for twice in one read | each red, `Tests 1 failed \| 36 passed (37)` |
| `git show --remerge-diff 46d927928`; the files the merge brought against the files this work changes | no resolution; no file in both |
| `node scripts/documents-check.mjs`; `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0; the four files of the `One subject:` lines |
