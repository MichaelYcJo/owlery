# Implementation Plan: 1798580921-the-built-app-cases-wait-for-what-they-read

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The daemon asks whether the terminal has closed before it sets a size | A size for a terminal that closed is dropped, and nobody misses it, since the window draws an ended pane from its replay | chosen: the closed terminal is what throws (F1), and the input asks the same already (F4) |
| #305's case stays as it is | It fails again where the daemon ends for another cause, and H2 then says so | chosen: the case waits on the tab, as the issue asks, and it found a defect of the product |
| A wait on a promise fails, and does not await it | A case that wants a promise's value awaits it itself | chosen: a wait that awaited could stand on one promise past its bound, and no case of today needs it (S2) |
| The two place cases read where the text stands in the window | A view that jumps by less than a pixel passes | chosen: this is what a person sees move, and what Chromium holds (F5) |
| The Files tab's cases ask that a reading came, and count none | A tab that read twice for one change would pass | chosen: two readings cost no person anything, the count belongs to what the daemon tells and not to the tab (F8), and the contents and the line in sight still hold |
| Each stage of a chain has its own wait, each with the bound every state has | A chain whose stages each take 29 s passes slowly | chosen: the producer is one wait over many states (F17), and no wait gets longer |
| The harness's hook lets an unsaved edit go, and every file that shares an app takes the hook | A failing file takes some seconds more | chosen: 16 failures for one hide the one (F14) |
| A repository for each creating case, in the one app | The file copies a repository more often, which starts no process | chosen: the daemon orders creations by the name of the repository's folder (F15), so a slow one holds no other case's |
| A window with no frame past every display for a start in the background | macOS moves it back when a display changes, until the place is chosen again; meanwhile it still lets clicks through and shows nothing | chosen: no display shows it, so no pointer reaches it (F10, F11). It needs no permission and leaves a person's start alone |
| The page draws the menus of the two cases | The system's own menu is then held by no case | chosen: the hold asks the page whether a menu is open and not the system, `workflow-edit.test.ts` does the same, and a locked Mac opens none (F12, F21) |
| The launcher says the lock and runs on | A reader overlooks the line and reads a failure as a defect | chosen: most built-app files pass under a lock, and a stop would hold every work item of a night |
| Item 8's scene waits for the daemon's reading before the look | The scene takes a moment longer | chosen: the order is what the scene means to show (F25) |
| The names of the harness's new parts, and the files the new cases stand in | None: only this repository's cases call them | left to the build: no other person, program or later phase breaks on either way |
| Which display the place past the displays is reckoned from where they stand in more than one row | None, as long as no display shows a part of the window, which S12 holds | left to the build: no reader breaks on either way |
| How the hook lets an unsaved edit go, by the window's own dialog or by the daemon's request | None, as long as neither the page nor the daemon holds the edit after it (S10) | chosen by the build: the window's own dialog, since a request to the daemon would leave the page's copy |

## Phases

Each phase merges on its own. They go in four pull requests: phase 1, a defect a person meets; phases 2 and 3; phases 4 and 5; and phases 6 and 7, which change the app's start in the background and the launcher. The first changes something a person sees, and so does phase 4 with S15.

In each phase, the build runs `pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs`, and in `apps/desktop` the files it adds or changes through `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`, once at full speed and once with `OWLERY_TEST_SLOW=1`. The first broad gate of the pull request runs every built-app file. "The commands" below are these.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Owlery's background process no longer ends, with every terminal, when a terminal is drawn or resized in the moment its program ends, or when the system refuses to start a terminal's program. *Scope* item 1, S1, R2, and the release note's entry in `changelog.md` | The commands, with `pty.test.ts`, `machine-dialog.test.ts` and `keyboard-place.test.ts`. S1's run on the real path, by the build: panes of `/usr/bin/true` in the built app under a dragged width, once at the base and once built, with the daemon's process at both ends in the phase record | a4cb1f293 |
| 2 | nothing | A wait that could never fail now fails, a failed run says when the background process had ended, and a case that starts an app has the time its start and stop may take. *Scope* items 2, 3 and 4, S2 to S4, H1, H2, R3 | The commands, with the files of F22 and `kept-findings-view.test.ts`, and `node apps/desktop/scripts/limits.mjs` | 87339e978 |
| 3 | nothing | The cases on the reading place, the link's card, the Files tab and three late readings hold what a person sees, whatever order a slow machine gives. *Scope* items 5 to 8, S5 to S8, the first row of `## Rule changes` | The commands, with each file of items 5 to 8, and for each scenario the run it names. For item 8's scene, `pnpm run screenshots`, since the diff holds a path the `screenshots` entry selects | 48b32b44a |
| 4 | nothing | A case that waits for a chain names the stage that did not come, and one failed case no longer fails the next ones. A press on a finding's place, on "Show the record" or "Hide the record" of the sheet, or on a place of the approval line is no longer lost while the sheet reads its records anew. *Scope* items 9, 10 and 14, S9, S10, S15, the rows of `## Rule changes` on a course of several stages, on a press on the sheet and on the hook after a failed case | The commands, with the four files of item 9, `file-edit`, `workflow-edit` and `unsaved-edit-kept`, and `held-answers` with the case of S15. The files that take only the hook's one line run in the broad gate | 1bef2ada4 |
| 5 | nothing | A slow creation fails its own case of the form and no other. *Scope* item 11, S11 | The commands, with the two files of the form, and S11's run. After the third pull request has merged, Q2's run on GitHub, by the orchestrator. Its bound is 120 minutes: 20 for the job `changes` and the wait for a machine, 60 for ten jobs `app` of up to 30 minutes in two waves, and 40 where GitHub places a job late or gives it up and it is started again. GitHub runs at most five macOS jobs at once and gives up a job it places nowhere for about 15 minutes | 1a5ea25ed |
| 6 | nothing | The pointer of the person at the Mac reaches no window a test or an agent opens, and shows none of it. *Scope* item 12 and the menus of item 13, S12, S13, the last row of `## Rule changes`, R1 | The commands, with `background.test.ts`, `pane-links`, `pointer-notes`, `held-answers`, `held-dialogs`, `theme-controls`, `single-instance-app`, `korean-input` and `launch`, and `test:app` once, since S13 is of every built-app file. GitHub's runner shows its small display in the job `app` of a draft pull request into `main`, which the orchestrator opens as Q2's was and closes unmerged. Bound: 90 minutes, for a machine and three jobs of up to 30 minutes; GitHub runs at most five macOS jobs at once | bdf3700d0 |
| 7 | nothing | The test runner says that the Mac's screen is locked before it runs the cases a lock can fail. The case that a hosted run of phase 5 failed on 2026-12-31 no longer reads the ask of a file that came near the screen late as one of the list. *Scope* items 13 but for its menus, and 15, S14, S16, H3, the row of `## Rule changes` on the launcher and the locked screen | The commands, with the case of the reading and `changes-place.test.ts`, and S16's runs. A run on a locked Mac is Q1, a person's | 23b8be4b9 |

## Overlap with the release

Read on 2026-12-30, at the heads of the branches on `origin` and in the work items' frames.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2048, second part (#2178, open) | `apps/desktop/test/late-reversal-carry.test.ts` and `apps/desktop/test/screenshots-app.ts`, which item 8 changes | #2048 | It is built and in review. Phase 3 takes it by a merge of the base |
| #314 with #2028, later parts | `apps/desktop/test/screenshots-app.ts`, and `docs/architecture.md` in other sections | #314 for a part already built, otherwise whichever is ready | The scene's look is one place; the second takes the first by a merge |
| #2061 and others (1798580922-the-daemon-cases-hold-under-load) | `docs/testing.md` *Waits*, each work with rules of its own; its frame gives `apps/desktop/test/remove-folder.ts` to itself | whichever is ready | No rule of the one speaks of the other's subject |
| #2128 with #2025 | `docs/testing.md` *The runs of a work item*, where it narrows which built-app files a phase runs. This plan runs by that rule already but for phase 6, which says why | #2128 | Phase 7 writes one sentence beside it |
| #2049, #2037 and #2156, later parts | `docs/architecture.md` in other sections. #2049 and #2156 change the daemon's stop, and neither changes `apps/desktop/src/daemon/pty.ts` | whichever is ready | Phase 1 is small and loses nothing by going first |

Between this work's own pull requests, phase 1 goes first, since a person meets it. The others wait for none. Two that both change `apps/desktop/test/built-app.ts` or `apps/desktop/test/held-answers.test.ts` meet in other parts of the file.

## Operational impact

No migration, no new variable and no new dependency. This work does not move the version. `apps/desktop/test/built-app.ts`, `apps/desktop/test/work-item-form.test.ts` and `apps/desktop/test/file-edit.test.ts` stand near the 1,000 lines `scripts/file-sizes.mjs` allows, so a part that would pass it goes into a module of its own.

The first pull request finishes `#305`. The second finishes `#2067`, `#2093`, `#2094`, `#2137` and `#1219`. The third finishes `#2187` and `#1636`. The fourth finishes `#2060` and `#1681`, and `#879`, `#1614` and `#512`, whose cases held in each of the eleven runs of Q2. It is `Part of` `#496` until Q1's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-30 | In which parts does the work merge? Four pull requests, as the frame gives them, each on a branch of its own cut from the base after the one before it merged: phase 1; phases 2 and 3; phases 4 and 5; phases 6 and 7 | `frame/plan.md` *Phases* | `CLAUDE.md`, *A unit of work stays small enough to finish* |
| 2026-12-30 | What holds Q1, the run with the lid closed, until the owner answers? Its default: the work goes on, and #496 stays open for that run. The orchestrator names it to the owner in this day's report | `frame/questions.md` Q1 | the owner's words in `routing.md` *Why this way* |
| 2026-12-30 | What becomes of the way one fault of a request ends the daemon with every pane? Phase 1 ends the one fault that was met, and an issue of its own holds the rest, since a daemon that goes on after a fault may hold a state half written | `frame/grounding.md` F1 | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-30 | Does phase 1 take the second fault round 1 found, a pane's start the system refuses, which ends the daemon as the size did? It does: a person at the system's process limit meets it, it costs every running agent, and the callers beside it catch the same failure already | `trail/rounds/round-1.md`; `ba9813436` | `frame/design.md` *Scope* item 1; #2179 keeps the handlers at large |
| 2026-12-30 | Which prefix did the title of the first pull request take: `fix:`, since a person's terminals and agents no longer end where one terminal ends or cannot start | `changelog.md` | `commit-pr-convention` and *Phases*, phase 1 |
| 2026-12-30 | Which prefix did the title of the second pull request take: `test:`. It holds phases 2 and 3, which change the suite's built-app cases and their helpers, and nothing a person's app does | `changelog.md`; `git diff --stat origin/release/next...HEAD` | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
| 2026-12-30 | Which prefix did the title of the third pull request take: `fix:`. It holds phases 4 and 5: a press on the inspection sheet is no longer lost (`#2187`), with the cases on a chain's stages, one failed case and the form beside it | `changelog.md`; `git diff --stat origin/release/next...HEAD` | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
| 2026-12-31 | When does Q2's run on GitHub end? At 08:24 of 2026-12-31 in Korea, 120 minutes after its draft #2211 opened, whatever it has read by then. The draft's `check.yml` holds the job `app` ten times and no other job, at `release/next` 36cafe3fa | `frame/questions.md` Q2; *Phases*, phase 5 | `CLAUDE.md`, *A run on the real path has a bound written before it starts* |
| 2026-12-31 | Which prefix the pull request's title takes: `test:`. It holds phases 6 and 7, which change the suite, its launcher and what an agent's start of the app does, unless the build changes what a person's own app does | *Scope* items 12 and 13 | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
| 2026-12-31 | What did Q2's run show? Eleven runs of the layer `app` at `36cafe3fa` by draft #2211, closed unmerged: ten passed with 686 cases each. One failed in `changes-place.test.ts` "reads again the lines of each file that were refused …" alone, whose cause phase 7 found in the case and mended. GitHub placed no machine for two jobs of the first attempt, and they passed in the second. So `#879`, `#1614` and `#512` close with this pull request | the logs of the run 52842981406 | `frame/questions.md` Q2 |
| 2026-12-31 | Does the window past the displays hold on GitHub's small display (S13)? It does: draft #2214, closed unmerged, ran the layer `app` three times at `1209dff97`, which is `release/next` with phase 6's commits, and passed each time with 687 cases | the logs of the run 52852927669 | `frame/design.md` S13 |
