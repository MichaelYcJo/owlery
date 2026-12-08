# Phase 2: 1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved

## What this phase found

The phase was built on `2c764c42` in the commit `253e7220`. `9efdf424` corrected two figures in a docstring, and `a15e9c18` corrected what the read of the phase's range found in docstrings and comments. Neither changes code. It reads H5's runs, which the orchestrator took at `2c764c42`, and sets the counts at once in `apps/desktop/scripts/layers.mjs`. The layers before the built app keep `filesAtOnce(cores)`, two thirds of the cores. The built-app files take `appFilesAtOnce(cores)`, half the cores rounded and never under three. That is 8 and 6 on the owner's Mac of 12 cores, and 2 and 3 on the hosted runner's 3 cores.

### H5, as the orchestrator took it

The orchestrator took each run from the top of the worktree at `2c764c42`, one after another. Each ran under `OWLERY_TEST_ALONE=1` and `/usr/bin/time -p`, with `OWLERY_TEST_TIMES` set and no `OWLERY_CASE_TIMES`. Every run exited 0. The records and logs stood in the orchestrator's scratch folder `h5/` of this work item, which does not last, so the figures this phase read are copied here.

`git log --first-parent` of the base at `2c764c42` lists, after the merge of the release branch: `174d592f` (#1049, #1020's work item), `f775876c` (#1048), `fdd48cd3` (#1042, #1029's work item), then `1d049cea`, the merge of release 0.5.0. #1026 is not among them.

| Run | Command | Load before (1, 5, 15 min) | Load after | real, s | user, s | sys, s | Files | Result |
|---|---|---|---|---|---|---|---|---|
| `whole1` | `pnpm --filter @owlery/desktop run test` | 2.52, 3.19, 3.19 | 5.48, 6.36, 5.03 | 395.98 | 909.45 | 815.79 | 382 passed, 7 skipped | 4,838 cases passed |
| `whole2` | the same | 5.48, 6.36, 5.03 | 5.51, 7.09, 6.09 | 389.20 | 921.20 | 829.64 | 382 passed, 7 skipped | 4,838 cases passed |
| `unit-6-3` | `OWLERY_TEST_AT_ONCE=6,3 pnpm --filter @owlery/desktop run test:unit` | 5.51, 7.09, 6.09 | 8.18, 7.81, 6.66 | 245.54 | 667.02 | 598.61 | 343 passed, 2 skipped | 4,564 cases passed |
| `unit-10-3` | `OWLERY_TEST_AT_ONCE=10,3 pnpm --filter @owlery/desktop run test:unit` | 8.18, 7.81, 6.66 | 14.62, 12.27, 8.90 | 200.62 | 816.14 | 906.09 | 343 passed, 2 skipped | 4,564 cases passed |
| `app-8-4` | `OWLERY_TEST_AT_ONCE=8,4 pnpm --filter @owlery/desktop run test:app` | 14.62, 12.27, 8.90 | 5.83, 9.56, 8.30 | 135.45 | 171.52 | 76.30 | 39 passed, 5 skipped | 274 cases passed |
| `app-8-6` | `OWLERY_TEST_AT_ONCE=8,6 pnpm --filter @owlery/desktop run test:app` | 5.83, 9.56, 8.30 | 5.62, 8.48, 8.03 | 104.70 | 188.17 | 86.27 | 39 passed, 5 skipped | 274 cases passed |

Each run's account, as its record holds it (H1, H2). Times are in seconds. The gap is the time the span stood above the bound.

| Run | Group | At once | Span | Files' sum | Bound | Gap | Last to start | Longest | Past its budget |
|---|---|---|---|---|---|---|---|---|---|
| `whole1` | `logic`, `process`, `daemon`, `pty` | 8 | 204.6 | 1,594.5 | 199.3 | 5.3 | `daemon-role-sessions-panes.test.ts` at 202.1 | `chain-judgments.test.ts`, 86.4 | 3 files |
| `whole1` | `app` | 3 | 190.3 | 524.0 | 174.7 | 15.6 | `memory.test.ts` at 373.0 | `line-comments-view.test.ts`, 41.3 | none |
| `whole2` | `logic`, `process`, `daemon`, `pty` | 8 | 206.2 | 1,615.7 | 202.0 | 4.2 | `pane-memory.test.ts` at 206.2 | `chain-judgments.test.ts`, 89.1 | 3 files |
| `whole2` | `app` | 3 | 174.8 | 520.6 | 173.5 | 1.2 | `screenshots.test.ts` at 381.1 | `line-comments-view.test.ts`, 41.6 | none |
| `unit-6-3` | `logic`, `process`, `daemon`, `pty` | 6 | 234.1 | 1,374.6 | 229.1 | 5.0 | `pane-memory.test.ts` at 233.9 | `chain-judgments.test.ts`, 72.2 | 2 files |
| `unit-10-3` | `logic`, `process`, `daemon`, `pty` | 10 | 194.3 | 1,902.6 | 190.3 | 4.0 | `pane-memory.test.ts` at 194.0 | `chain-judgments.test.ts`, 105.5 | 8 files |
| `app-8-4` | `app` | 4 | 133.1 | 528.0 | 132.0 | 1.1 | `role-session.test.ts` at 133.1 | `line-comments-view.test.ts`, 41.7 | none |
| `app-8-6` | `app` | 6 | 93.9 | 552.9 | 92.1 | 1.7 | `screenshots.test.ts` at 92.5 | `line-comments-view.test.ts`, 42.0 | none |

The files past their budget were these:
- In `whole1` and `whole2`: `chain-judgments.test.ts`, `chain-pull-request.test.ts` and `pr-check-gate.test.ts`.
- In `unit-6-3`: the first two.
- In `unit-10-3`: those three, and `chain-start.test.ts`, `chain-gate.test.ts`, `chain-command-stages.test.ts`, `chain-handover.test.ts` and `chain-workflow.test.ts`.

The slot waits were 0.0 s, 5.4 s, 10.5 s, 5.5 s, 1.2 s and 9.9 s, in the order of the table.

In both whole runs each group's span stood within 16 s of its bound, so each group was held by its sum over its count, as G1 reads. The built-app group held 190.3 s of `whole1`'s 395.3 s.

### H6's rule, read against each run

H6 takes, for each group, the count among the tree's and H5's whose run gave the group the shortest span. It takes that count only where the span stands under the shorter of the two whole runs' spans by more than those two spans differ, and where the count's run passed. Otherwise it takes the tree's count.

**The built-app group: 6, as H6 gives it.**
- The whole runs at 3 spanned 190.3 s and 174.8 s. The shorter is 174.8 s, and the two differ by 15.5 s.
- At 4 the group spanned 133.1 s, and at 6 it spanned 93.9 s. Both stand under 174.8 s by more than 15.5 s, and 6 is the shorter.
- The run at 6 passed. Its files' times summed 552.9 s, against 524.0 s and 520.6 s at 3, which is 5.9% more than their mean. No file ran past its budget.
- The run left a 1-minute load of 5.62, under the 12 cores, and it held about 2.6 cores of CPU on average (`user` and `sys` over `real`).
- So `appFilesAtOnce(12)` is 6.

**The layers before the built app: 8, the tree's count, where H6 as written gives 10.**
- The whole runs at 8 spanned 204.6 s and 206.2 s. The shorter is 204.6 s, and the two differ by 1.6 s.
- At 6 the group spanned 234.1 s, which is longer.
- At 10 it spanned 194.3 s. That stands 10.3 s under 204.6 s, more than the spread, and its run passed. So H6 as written takes 10.
- The build keeps 8 because of what the run at 10 did to the machine and to the files:
  - It left a 1-minute load of 14.62 and a 5-minute load of 12.27 on 12 cores, after it started at 8.18.
  - Its files' times summed 1,902.6 s, against 1,594.5 s and 1,615.7 s at 8, which is 18.5% more than their mean.
  - Its longest file, `chain-judgments.test.ts`, took 105.5 s against 86.4 s and 89.1 s.
  - Eight files ran past their budget, against three at 8.
  - Its 10.3 s of span is 2.6% of a whole run.
- The grounds are `docs/testing.md` *The runs of a work item*, which ranks above the frame. It sets two thirds of the cores because a count whose load stood near twice the cores lengthened every case: one case took 19 s, 23 s and 68 s in three runs (issue #1011). A run that leaves the load above the cores is that case again, at a smaller scale, and each case's time grows toward the case limit of 60 s (`state-bound.mjs#CASE_MS`). The orchestrator's spawn prompt asked for the load to be weighed beside `real`, and named #1011's record of the owner's concern with the load a run makes.
- No case's time is recorded before #1026, so how near the limit any case of the run at 10 came is not known.
- No run of H5 reads the load of the first group alone at 8. The whole runs' loads after stood near 5.5, but they were read after the built-app group. Keeping the tree's count needs no such reading, since H6 keeps the tree's count where it takes no other.

This is a departure from H6 as stated (`frame/design.md` H6 and A6). The frame's rule weighs spans and a passing run, and not the load or the files' summed time. The framer reads it as a gap of H6: what H6 takes where a count's span is shorter and its run leaves the load above the cores.

**#1026's limits.** #1026 has not merged into this branch's base (the first-parent log above), so H6's reading of its limits is not owed now. Where #1026 merges first, the orchestrator takes that reading after the merge of the base, as H6 states.

### Choices taken from the rows `left to the build`

**The form of `appFilesAtOnce` beyond the values H6 states.** It is `Math.max(3, Math.round(cores / 2))`. H6 fixes 3 on 3 cores, and H5 measured 6 on 12. Under 7 cores it gives 3, the count every machine took before this phase, where no run measured another. Above 12 cores it gives more than 6, which no run measured: 8 on 16 cores. A machine of more cores also starts more of everything else at once. The reader of this choice is a person on a machine of more than 12 cores, and the count is what `layers.test.ts` pins for 1 to 16 cores. `filesAtOnce` keeps its form.

### Where the count stood, and what changed with it

`APP_AT_ONCE` is gone, and `git grep -n "APP_AT_ONCE" -- apps .github CLAUDE.md docs` printed nothing after the change. Each place that stated or read the built-app count was found by `git grep -n -E "APP_AT_ONCE|appFilesAtOnce|three at a time|three built-app|built-app files. three|3 at a time|three at once"` over `apps/desktop/src`, `apps/desktop/scripts`, `apps/desktop/test`, `apps/desktop/vitest.config.mts`, `.github` and `CLAUDE.md`, and by reading `test/app-build.ts`. These places changed:
- `apps/desktop/scripts/layers.mjs`: `appFilesAtOnce` replaces `APP_AT_ONCE`, and `countsAtOnce` gives it. The docstrings of `filesAtOnce` and `appFilesAtOnce` carry the runs that chose each count, in place of the sentence that no measured run chose the share.
- `apps/desktop/vitest.config.mts`: the comment on the project `app`.
- `apps/desktop/test/app-build.ts`: its opening comment, as `frame/design.md` *Removes* names.
- `apps/desktop/test/layers.test.ts`: the case of the count gives each machine's built-app count, with a row of 9 cores that tells rounding from flooring.
- `apps/desktop/test/suite-turn.test.ts`: its constant `ALL`, the row S7 of `--project=app` on 12 cores, which asks 6, and a comment.
- `apps/desktop/test/test-times.test.ts`: the record's `atOnce` on the reporter's 12 cores is `{ before: 8, app: 6 }`. The fixture's projects keep their own count of 3, which each group reads.

Two places stand as they are:
- `apps/desktop/test/built-app.ts`, line 105, dates its three built apps to 2026-11-29.
- The fixture of `wall-time.test.ts` runs three built-app files at once by its own figures.

`docs/testing.md` and `docs/testing.ko.md` change at the settle, by `frame/design.md` `## Rule changes`. `suite-turn.mjs` reads the counts through `countsAtOnce` since phase 1, and needed no change.

### Seen red

Each case was run against a stub, `appFilesAtOnce` returning `APP_AT_ONCE`, before the code. The command was `node scripts/test-in-electron.mjs test/layers.test.ts test/suite-turn.test.ts -t "count of files at once|slots a run asks"`.
- The count case of `layers.test.ts` failed with `expected [ …(8) ] to deeply equal [ …(8) ]` at its first line.
- The case "asks one slot for each file …" of `suite-turn.test.ts` failed with `expected [ [ 'S1', [], 8 ], …(37) ] to deeply equal [ [ 'S1', [], 8 ], …(37) ]`, at its row S7 of `--project=app`.
- The record case of `test-times.test.ts` failed in the phase's run of the listed files, after the code changed the tree's count. Then its expected `atOnce` was corrected.

### Mutation run

`agentic mutate scripts/layers.mjs`, over the cases of "the count of files at once" of `layers.test.ts`, at `253e7220`: 5 mutants, 5 red. They set the floor at 2, dropped the floor, floored the half, took a third in place of a half, and gave `countsAtOnce` 3 in place of `appFilesAtOnce`.

### Runs of the phase

- `node apps/desktop/scripts/tests-reading.mjs` over the five paths the phase changed first printed 64 files: 5 `logic`, 15 `process`, and the 44 built-app files. The listing names every built-app file because `test/app-build.ts` is the `app` project's global setup.
  - The run of the 64 was `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 64 files>` in `apps/desktop`, before `test-times.test.ts` was corrected. It passed 58 files and skipped 5. It failed one case, the record case of `test-times.test.ts` named under *Seen red*.
  - Its account read: "app: 90.2 s across, 534.6 s of files 6 at once, a bound of 89.1 s and 1.1 s above it". So the built-app files ran 6 at once.
- `layers.test.ts`, `test-times.test.ts`, `citations.test.ts` and `file-sizes.test.ts` were run again after the last case edits. They passed 41 of 41. `tests-reading.mjs` lists `citations.test.ts`, `file-sizes.test.ts` and itself for `test-times.test.ts`.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/layers.test.ts test/suite-turn.test.ts` passed 38 of 38. These are the changed files of the layer `process`. `app-build.ts` is no case's file, and it changed a comment only.
- `pnpm run typecheck` in `apps/desktop` exited 0.

### What H13 and phase 3 need

H13 is two whole runs in H5's form at phase 2's last commit, with no merge of the base after `2c764c42`. They read the first group at 8 and the built-app group at 6. Each group's figures above are what they are read against. The built-app group's span should fall by about 80 s, by `app-8-6` against `whole1` and `whole2`, which H13 measures. Phase 3 copies the two tables above into H10, since this record goes at the settle.
