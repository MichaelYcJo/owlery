# Implementation Plan: committed screenshots print the screenshot run's temporary folder (#1453)

## Technical context

The tree as read at `90c6132ee`.

- `apps/desktop/test/repositories.ts` makes the scene's folder with a random name under the user's temporary directory, and `apps/desktop/test/screenshots-app.ts` builds the scene in it and hands the app its `worktrees` (`frame/design.md` G1).
- `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots-adoptions.ts` make the two other folders the shots draw, and `apps/desktop/test/built-app.ts` makes the app's user data folder (G2).
- `apps/desktop/test/screenshots.test.ts` takes each shot, in the layer `app`, and its scene is built inside a hook with a limit of 240 s (G4, G5).
- `apps/desktop/scripts/suite-turn.mjs` is the suite's precedent of a hold by a loopback port (G4).
- `agentory/config.json` *Check inputs* names the run's files by path (G7).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One fixed folder, `/tmp/owlery-screenshots`, held by one run at a time through the loopback port 27473, with a second run waiting (H1) | A second run waits the first run's whole length, and while it waits it may hold one of the launcher's slots that another run of the suite could take. A program outside the repository that binds port 27473 stops every screenshot run with the sentence of S7 until it lets the port go. | chosen: what produces the symptom is the run's own random folder (G1), which the issue asks to change. A fixed path is the one way a shot draws the same path in every run, and the hold is what lets two worktrees' runs, which the launcher starts side by side (G4), share it. The system frees a port however its process ended, so a killed run leaves no hold behind (S5). |
| A home folder the run sets, the issue's second example | The app draws a worktree's real absolute path and shortens nothing under the home folder (G3), so the shot still draws the folder the run made. | rejected |
| The window shortens or masks a path while the suite runs, or the run paints over it in the PNG | The shot no longer shows what a person sees, and the app carries a branch that only the suite takes. | rejected |
| A fixed folder that no run holds | Two runs from two worktrees run at one time (G4). The later one removes or builds over the earlier one's scene while its app reads it, and both fail in ways that name neither cause. | rejected |
| A second run refuses at once, in place of waiting | An unattended run that meets another work item's run fails and is started again by hand, after the minutes it took to reach the scene. | rejected |
| The screenshot run takes every slot of the launcher, as a run that measures does | Every other run of the suite on the machine waits the screenshot run's whole length, though only another screenshot run needs the folder. | rejected |
| A lock file that holds the holder's process id | A run killed before its end leaves the file. The next run has to judge whether that id still runs, and an id that the system gave to another process holds the folder until a person removes the file. | rejected |
| A folder per worktree or per branch, which needs no hold | Two work items' shots of one view draw two paths, so a shot one work item takes again differs from another's in a place nobody's change touched, which the issue's *Done when* rules out by "one fixed folder". | rejected |
| The run reads each view's drawn text before its shot and fails at a folder of the machine (S2) | A pane's lines are drawn on a canvas, so a pane that printed a path would pass unread. Today no pane prints one (G6). | chosen: the check lists every view's paths at every run, which `frame/design.md` G2 could not do by reading for the two folders whose drawing nobody has read, and it keeps the issue's first *Done when* item holding for each view a later work item adds. |
| Two runs compared once at this work's phase, and no check in the run | A view a later work item adds that draws a new temporary folder is seen only where a reviewer reads its shot. | rejected |
| The hold and the folder in a module of its own, `apps/desktop/test/screenshots-folder.ts` | The module holds one effect, and the run's start reaches it by one call. | chosen: the hold of one folder for one run is a subject of its own (`docs/architecture.md` *Overall layout*), and its cases run against a folder and a port of their own (S9). |
| The hold inside `apps/desktop/test/screenshots-app.ts` | That file answers for the scene's making and the app's start, and stands at 726 lines against the guide's 800 (G8). | rejected |
| The hold as a function of `apps/desktop/scripts/suite-turn.mjs` | That module answers for the machine's slots, which every test file takes. The folder's hold is one run's ownership of one folder, and only the screenshot run takes it. | rejected |
| The judgment of a view's drawn text in a module of its own, `apps/desktop/test/screenshots-drawn-paths.ts` | none known | chosen: which paths a text may hold is one judgment, which a case of the layer `logic` can hold apart from the run. |
| The judgment inside `apps/desktop/test/screenshots.test.ts` | Its cases would run only where `OWLERY_SCREENSHOTS=1` starts the whole run. | rejected |
| No shot taken again or committed by this work | A shot committed before this work keeps its old path until a work item that changes its view takes it again. | chosen: the issue's third *Done when* item says so, and no shot stands in the tree today (G10). |
| Where the run takes the hold and waits: before the launcher takes its slots, or in the test file before its hooks | — | left to the build: S4 holds either way, since neither place counts the wait against a hook's limit (G5), and no other program reads where the wait stands. |
| The names of the folders under `/tmp/owlery-screenshots` | — | left to the build: each run makes them anew under its own hold, and S3 asks only that every run gives the same ones. |
| Each further folder the check of *Scope* item 3 finds drawn, such as the app's user data folder or the launcher's own folder (G2), and how the build places it under `/tmp/owlery-screenshots` | — | left to the build: the reader is the proofer of the round that reads the phase, in `trail/phases/phase-1.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The screenshot run makes its scene under the one folder `/tmp/owlery-screenshots`, which one run holds at a time, and fails at any view that draws a folder of the machine, so two runs draw the same paths and no shot names the machine or the person that took it. *Scope* items 1 to 5 of `frame/design.md`. Delivers H1 and H2. Writes the two `add` operations of `## Rule changes`. Takes the release's version move by merging the release branch before its first edit, where the release's first pull request has merged by then. Commits no shot. Model: Sonnet. | In `apps/desktop`, `node scripts/test-in-electron.mjs` with the test files that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, run from the repository's top, `test/screenshots-folder.test.ts`, `test/screenshots-drawn-paths.test.ts` and `test/screenshot-command.test.ts` among them, under the launcher's slots; each changed file of the layers `process`, `daemon`, `pty` and `app` once more under `OWLERY_TEST_SLOW=1`, as `docs/testing.md` *The runs of a work item* states; `pnpm run typecheck`. On the real path: `pnpm --filter @owlery/desktop run screenshots`, the heavy command `screenshots`, twice at the phase's commit, one after the other, each exiting 0 with the check of S2 before every shot (the issue's first *Done when* item, S1, S2); the shots of `view`, `machine` and each other view whose shot draws a folder of the scene, opened from both runs and their paths compared (the second item, S3); `test -e /tmp/owlery-screenshots` exiting 1 after each run (S11); `git ls-files` of the work item's `screenshots/` at the phase's commit printing nothing (the third item, S10). | 6abd0c536 |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1351, the short wait case of chain-pull-request | The release's milestone description, read on 2026-12-18 with `gh issue view 1453 --json title,body,comments,labels,milestone`, gives the version move to the release's first pull request, and the framer brief of the release names #1351 as that item (read; the orchestrator answers it). Its issue names a case of chain-pull-request, whose file is `apps/desktop/test/chain-pull-request.test.ts` (executed: `ls`), which this work does not change. Its branch stood on no remote on 2026-12-18 (executed: `git branch -r`). | #1351 | The release's first pull request carries the version move, and this work takes it by merging the release branch. |
| #1463, "Merge" offered on a body without the inspection | Its issue asks that a view say the body does not carry the inspection, so its work likely adds a work item or a view to the screenshot run's scene, in `apps/desktop/test/screenshots-app.ts` or `apps/desktop/test/screenshots-scene.ts`, and an operation on `docs/design.md` *A pull request that changes the window carries its screenshots* and its `.ko.md` edition, where this work adds a paragraph. Its branch stood on no remote on 2026-12-18. | neither: the one cleared first | The two change different lines of those files, and this work's operations are `add`s at the section's end, which quote no text the other changes. The one that merges later merges the release branch and keeps both. Where #1463 merges later, its scene's new views meet the check of S2, and its shots, taken after that merge, draw the fixed folder. |
| #1435, a failed body rewrite is only logged | Its issue asks that the view show a failed rewrite under the pull request, so it meets this work in the same files and section as #1463 does. Its branch stood on no remote on 2026-12-18. | neither: the one cleared first | As for #1463. |
| #1420, a held merge says every check must pass | Its issue changes the held merge's sentences, which a shot of the scene may draw, so its work may take shots and change the same section of `docs/design.md`. Its branch stood on no remote on 2026-12-18. | neither: the one cleared first | As for #1463. Where it only changes sentences, it meets this work in no file. |

The release's other items, #1466, #1441, #1189, #1034, #1146, #1448, #1444 and #1335, stood on no remote branch on 2026-12-18 (executed: `git branch -r`), and the milestone's description with their issues, read that day with `gh issue view` and searched for the screenshot run, its scene and `docs/design.md`, name `docs/design.md` *Components and their states*, the pull request watch's reads, the records and the check that reads them, the records root's marker, and the stand-in for `gh` in `apps/desktop/test/chain-run.ts` and a merge press's case. None of these is a file or a section this work changes, and none reads the scene's folder.

## Operational impact

A person who runs `pnpm run screenshots` while another screenshot run on the machine holds `/tmp/owlery-screenshots` sees the second run wait and say so on its error output (S4). During a run the folder `/tmp/owlery-screenshots` and the loopback port 27473 are the run's (H1). No dependency, variable or migration is added.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. It frames the change of what produces the symptom, the run's random scene folders, as one fixed folder held by one run at a time, with a check of each shot's drawn text; no question for a person. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
