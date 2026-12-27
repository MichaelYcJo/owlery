# Implementation Plan: a pull request without a work item is tested, and the built app's stop leaves nothing that writes (#1651, #1318)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The harness ends the app first, while its daemon still serves the window, and ends every daemon of the app's run folder once the main process is gone | An app that never ends holds the daemon's end back until the app is killed | chosen: only a running app starts a daemon (`frame/grounding.md` F1), so once it is gone the daemons of the folder are a set that no longer grows. The kill bounds the wait |
| A daemon is found by its run folder, whether or not it has written `daemon.json` | One search more at each stop | chosen: a daemon writes that file last in its start, so a stop right after a start finds none and waits 30 s to kill it (`frame/grounding.md` F3) |
| `STOP_MS` keeps its value | A stop that waits out the app and then a daemon has less time for each | chosen: each hook of the built-app files that stops the app gives itself at least that time, the hooks of `heavy-decision-view.test.ts`, `kept-findings-view.test.ts` and `merge-left-view.test.ts` since round 1, and the stops that waited out 30 s end sooner |
| One removal, through `apps/desktop/test/remove-folder.ts` | A writer nobody knows of still fails a file | chosen: the failure then names what wrote, which no sighting of #1318 could (`frame/grounding.md` F4) |
| The order stands in `apps/desktop/test/built-app.ts` and in no module of its own | The file grows | chosen: the file answers for the app's start and stop, and the work rewrites units it holds |
| One macOS job runs what the broad gate's course takes for the change | A change that moves the version runs the built-app files, about 25 minutes (`frame/grounding.md` F10) | chosen: the gate already says which files read a change, what the harness is and how a failed file runs again, so `check` and the gate cannot come to differ. One job leaves four of the five macOS jobs to other pull requests |
| A pull request is a work item's where one `routing.md` at its head names its head branch in its one `Branch` row | A branch that two directories name is not read as a work item's, and its files run | chosen: it is the reading the gate makes, and the check `inspection` judges a pull request that declares a work item and refuses it without the gate's record (`frame/grounding.md` F12). What neither covers runs here |
| The job's limit is 150 minutes | A run that hangs holds one macOS runner that long | chosen: every file in one job is about 105 minutes of the hosted runner (`frame/grounding.md` F10), and one runner took 1.3 times another's time for the same files. GitHub ends a hosted job at 360 minutes. A change that reaches no harness ends far under it |
| `reading` keeps no artifact of times | A slow file of such a run is read in the job's log alone | chosen: the deal of the shards reads the newest run that kept records, and a part of the suite would be read as the whole (`frame/grounding.md` F14) |
| The gate's run for the job stands in `scripts/gate.mjs` and `scripts/gate-course.mjs`, and in no module of its own | `scripts/gate-course.mjs` grows | chosen: what a run takes and how it ends is that module's subject, and a second module would hold a second statement of it |
| How the job and the job `changes` call `scripts/gate.mjs`, and in which output `changes` says that a work item names the branch | A call spelt otherwise than the workflow writes it | left to the build: `.github/workflows/check.yml` alone calls it and is written in the same phase, and a case reads the workflow |
| How the harness finds a daemon of a run folder | A daemon that the search misses still writes | left to the build: no other person, program or phase reads the search, and the cases of S1 and S2 fail where it misses one |
| How the time of a stop is shared between the app and its daemon | A slow daemon is killed early | left to the build: `STOP_MS` is what every caller gives itself, and it stays |
| The words of `check`'s lines and of the gate's | None | left to the build: no program reads them, and a person reads any wording that says which files ran and why |

## Phases

The phases are two pull requests, one for each issue, and neither stands on the other. They share this work item's directory, so the second branch is cut from `release/next` after the first merges and is named in `routing.md` (`docs/roadmap.md` *Releases and the tracker*). Phase 1 goes first because the job of phase 2 runs the built-app files on the hosted runner, where #1318 was last seen.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The built app's stop ends the app before its daemon, so nothing writes into the folder it removes (#1318). *Scope* items 1 to 3; S1 to S9; R2; the first row of `## Rule changes` | In `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` with `test/built-app.test.ts`, `test/built-app-user-data.test.ts`, `test/remove-folder.test.ts`, `test/running-case.test.ts`, `test/slowed-page.test.ts` and the files the phase adds; `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end; `pnpm run typecheck`; `node scripts/documents-check.mjs` from the top. The cases of S1 and S2 seen red with the order of the base. **The orchestrator's run on the real path (S9):** ten runs of `OWLERY_BACKGROUND=1 pnpm run test:app` in a row in this worktree, while a second worktree of `release/next` runs the same command again and again. It counts the runs in which `running-case.test.ts` passed, and reads each other failure's message for a path a stop left. Bound: 150 minutes. Stages: the installs, the ten runs, the second worktree's last run stopped. What bounds it from outside: the machine has ten cores and gives a run of the built-app files five of its ten slots, so a third session's run makes these wait; one such layer took 5 to 13 minutes in the latest kept runs (`frame/grounding.md` F7). A second worktree that ran the whole suite would hold seven slots, and the two would take turns and make no load for each other | 640a94f6b |
| 2 | nothing | A pull request into a release branch with no work item runs the tests that read what it changed, and cannot pass `check` while one fails (#1651). *Scope* items 4 to 7; S10 to S20; R1; the other rows of `## Rule changes` | In `apps/desktop`: `node scripts/test-in-electron.mjs` with `test/check-workflow.test.ts`, `test/check-workflow-result.test.ts`, `test/gate-course.test.ts`, `test/gate-reruns.test.ts`, `test/repository-gate.test.ts`, `test/rerun-unstarted.test.ts` and the files the phase adds; `pnpm run typecheck`; `node scripts/documents-check.mjs` from the top. **The orchestrator's run on the real path (S10, S11):** a throwaway branch of the phase's head, which no `routing.md` names, as a draft pull request into `release/next`. Its first commit changes the version of `apps/desktop/package.json` alone, as #1649 did: `reading` fails and names `records-place-workflow-text.test.ts`, and `check` fails. Its second commit moves the pin of `.github/workflows/owlery-inspection.yml` too: `reading` and `check` pass. The pull request closes unmerged and its branch goes. S12 is read on the work's own pull request, whose `reading` is skipped. Bound: 120 minutes for the two runs. Stages of each: `changes`, the wait for a macOS runner, the install, the listing and the typecheck, about 130 test files, `check`. What bounds it from outside: GitHub runs five macOS jobs at once for the repository, and cancels a job that found no runner after about 15 minutes, which `rerun-unstarted.yml` runs again. The run dispatches no workflow: a pull request's own events start `check` | |

## Overlap with the release

Read on 2026-12-27: the files each other item's branch and worktree change, and a search of each other item's frame for the files this work changes. The items not named below meet none of them.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #314 and #2028 | `scripts/gate-course.mjs`, where its H3 has the gate read its branch from `OWLERY_GATE_BRANCH` in a checkout with a detached `HEAD`; and `docs/testing.md` *The runs of a work item*, beside this work's *`check` on GitHub* | either; the second merges the base | Its frame is committed and its build has not begun. Both add the reading of a branch that `HEAD` does not name. The second to build uses the first one's reading and adds no other. The job of this work sets no such variable for a work item's branch |
| #1744 and #2010 | `docs/roadmap.md` *Releases and the tracker*: another bullet than the one R1 rewrites | #1744 | Its rounds have begun. The bullets are apart, so git merges them |

No other issue of the milestone meets this work. #2064 speaks of the direct route's pull request in the window. Such a pull request declares no work item, so in this repository the job of phase 2 tests it, and nothing of #2064's *Done when* changes.

## Operational impact

- Phase 1 (#1318) changes the tests and their harness alone, and nothing of how a pull request is checked or a release is closed.
- Once phase 2 (#1651) has merged, a pull request into `release/next` that no work item names, such as a release's settle, waits for one macOS runner and, where it moves the version, for about 25 minutes of tests. `CLAUDE.md` has the merging party read every check, so the release's close takes that much longer.
- No setting on GitHub changes and no workflow is dispatched. `check` is not among the checks GitHub requires for a release branch, before this work or after it (`frame/grounding.md` F13).
- No migration, no dependency and no environment variable. This work does not carry the release's version move: the settle does.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-27 | The two phases merge as two pull requests, #1318 first. The second branch is cut from `release/next` after the first merges | neither reads the other's code, and phase 2 runs the built-app files on the hosted runner, where #1318 was seen last | `CLAUDE.md`, the rule on the size of a unit of work |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? None is. They are lines of #2006 | none meets a condition of an issue | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-27 | The stand-in for `gh` of `draft-releases-view.test.ts` answers from one file, in this work | Round 1 met its race as it read phase 1's failed `test:app` run, and S9's ten runs read each such failure | `docs/roadmap.md` *How a finding becomes an issue* |
