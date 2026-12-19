# Implementation Plan: a cut-short run of the snapshot's cases leaves its hanging filter spinning a core forever (#1603)

## Technical context

The tree as read at `42961237b`, `origin/release/v0.11.0`.

- `apps/desktop/test/worktree-snapshot.test.ts#hangingFilter`: the filter script and its cleanup. What produces the load is `frame/design.md` G1, and which end comes is G2.
- The five cases that call it: G3.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The filter loops on `wait` only while the process it started runs (`kill -0` of its id), and ends once it ended | none found: each case ends the filter while the started process runs (G3), and a filter no cleanup reaches ends within 600 s | chosen: it removes the spin where it is made, and every mode keeps its process tree |
| The filter ends once the `git` that started it has exited, as the issue's first item asks | The leaked `git` waits on the filter and never exits (G2), so the filter would spin on | rejected |
| A sweep before or after each run that kills the processes left under `owlery-work-items-*` | A sweep in one run kills the filters of another run on the same machine while their cases still read them, and the spin stays in the fixture | rejected: it answers the symptom, and the producer stands in the repository |
| A bound on the filter's own life, such as a `sleep` in each turn of the loop | The loop with a sleep still never ends, so the filter and its `git` stay on the machine for good, cheap but leaked | rejected |

No choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The snapshot's test filter ends once the process it started ended, so a cut-short run leaves no process that spins. *Scope* items 1 to 3. | In `apps/desktop`: `pnpm run typecheck`; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/worktree-snapshot.test.ts`, and the same under `OWLERY_TEST_SLOW=1`; the new case shown red with the loop of the base. The run on the real path is the file's own run: the filter is a real `/bin/sh` that a real `git add --all` starts, with no stand-in. | built at `e8df7f303` |

## Overlap with the release

Read on 2026-12-19: #139 is the one open work item of release 0.11.0 in progress, and it changes no file under `apps/desktop/test/worktree-snapshot.test.ts`'s readers. None meets this work.

## Operational impact

None: the work changes one test fixture.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-19 | Which prefix the pull request's title takes: `test:`. | The change is a fixture of the suite and changes no result of the app. | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-19 | Which frame statement this corrects: the issue's first *Done when* item, that the filter ends once the `git` that started it has exited. In its place: the filter ends once the process it started has ended (`frame/design.md` G2). | The leaked `git` was alive, waiting on the filter, in each of the ten cases G1 read. | The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| 2026-12-19 | Which frame statement this corrects: the issue's first and second *Done when* items, that the filter ends once the `git` that started it has exited, and that a case shows a filter no cleanup reached ending on its own after its `git` exited. In their place: the filter ends once the process it started has ended, and the case of *Scope* item 2 shows the filter ending on its own once that process ended, while its `git` still waits on it (`frame/design.md` G2). | The leaked `git` waits on the filter and exits only after the filter has ended, so no case can show the filter ending after its `git` exited. | The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| 2026-12-19 | Whether the rounds end at round 1 or go on to round 2: they end at round 1, and the inspector reads the close. | Round 1's one finding is located in the work item's records alone, and the orchestrator fixed it in those records; the round found the build sound in all five modes and broke both sides of the seam. | `docs/running/the-run.md` *The rounds* |
| 2026-12-19 | Under which `PATH` the broad gate runs on this Mac: the session's own, with no folder put first. | The branch is cut from `origin/release/v0.11.0`, which holds #1566's change of the quarantine case. | The plugin's `skills/verify/orchestration.md` *The broad gate* |
| 2026-12-19 | Which frame statement this corrects: the two correction rows above, which correct the frame and not the issue. In their place: the issue's body now states both *Done when* items as the end the work delivers, edited on 2026-12-19 by the orchestrator that filed the issue in this run, with the reason written under them in the issue. | The inspection at `fb2d651c7` withheld because a correction row cannot change the issue's *Done when*. The issue is the orchestrator's own, filed from a reading that G2 showed wrong, and no owner's words stand in it. | `docs/running/the-run.md` *The run* |
