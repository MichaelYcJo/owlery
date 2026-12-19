# Design: the built-app files run only at the owner's display scale (#1445)

## Grounding

The tree as read at `05ad7b51a`, the work item's routing commit. Its parent is `3bf67c6cd`. On 2026-12-19, `git ls-remote origin` put the base, `origin/release/v0.11.0`, at that parent, as well as `origin/release/v0.10.5`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *`check` on GitHub*, the paragraph opening **A case holds on GitHub's runner as it holds on the owner's Mac** | A case reads no fact of the machine that its own fact does not name. The display's scale is such a fact, so the start names it (*Scope* items 1 and 2), as the suite already names the machine's memory and cores through `OWLERY_MACHINE` (G4). |
| `docs/testing.md` *`check` on GitHub*, the paragraph opening **A case that fails on GitHub's runner and passes on the owner's Mac is read on the runner before the inspection** | The new cases that start the app at another scale are read on the runner through a draft pull request into `main`, which the orchestrator opens and closes unmerged (`plan.md` *Phases*, phase 1). |
| `docs/testing.md` *The runs of a work item*, the paragraphs opening **A work item's whole suite runs in two places** and **A phase that adds or changes a case of the layers** | The phase runs the test files the listing names for its paths, every built-app file among them, and runs its new built-app file slowed once. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | The new subject stands in a module of its own (*Scope* item 1). `apps/desktop/test/built-app.ts` takes only the wiring (G8). |
| `CLAUDE.md` *Framing and research*, the bullet opening **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | The frame changes what produces the difference (G5). The issue's narrower design is `rejected` in `plan.md` *Alternatives considered*, and a person may still choose it (`questions.md` Q1). |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet opening **A unit of work stays small enough to finish** | The issue asks that the saving be measured before a rule is written. G6 measures it from the hosted runs. The chosen design adds no run, so it has no recurring cost to set against that saving. |

**G1. The display scale on the owner's Mac depends on which display is attached, and Electron gives the page that scale unless a switch names one.** (`executed`, 2026-12-19, Electron 45.3.3, the version `apps/desktop/package.json` pins.) Three runs of a probe main script in the framer's scratch folder, through the Electron binary of another worktree's install, each opened a hidden 1440 by 900 window and printed what Electron and the page read:

| Switch | Display | Page |
|---|---|---|
| none | one display, 1920 by 1080, `scaleFactor` 1 | `devicePixelRatio` 1, 1440 wide |
| `--force-device-scale-factor=1` | `scaleFactor` 1 | `devicePixelRatio` 1, 1440 wide |
| `--force-device-scale-factor=2` | `scaleFactor` 2 | `devicePixelRatio` 2, 1440 wide |

`system_profiler SPDisplaysDataType` printed the same display, `UI Looks like: 1920 x 1080`. So on 2026-12-19 the owner's Mac draws the suite's app at one pixel to the point. The switch sets the scale on a display of either scale.

**G2. The owner's Mac has also run the suite's app at two pixels to the point.** (`read`) `apps/desktop/measurements/memory.md` records two displays shown at two device pixels to a pixel of the page on 2026-11-26. `apps/desktop/measurements/diff-view.md` records a display of 1920 by 1080 at one. The issue and #1416 report two pixels to the point on the Mac when #1377's case passed every gate of release 0.10.0. Together with G1, this means the scale changes with the display, from one day to the next, on one machine.

**G3. The hosted runner's display is 1024 by 768 at one pixel to the point.** (`executed`) The log of job 154103905200 of run 49993872125, #1423's probe on 2026-12-17, prints `PROBE-1416 {"page":{"devicePixelRatio":1,"screen":[1024,768]},"display":[{"scaleFactor":1,"size":[1024,768]}],…`, read with `gh run view --job 154103905200 --log`.

**G4. `BuiltApp.start` names the machine's memory and cores but no scale, and it is the one place the suite starts the built app.** (`read`, `apps/desktop/test/built-app.ts` *BuiltApp.launch* and its constant `SUITE_MACHINE`; `executed`, `grep -n "remote-debugging-port" apps/desktop/test/*.ts apps/desktop/scripts/*.mjs`, which printed the start's own argument line and a process listing inside a case of `memory-measurement.test.ts`, and no other start.) The start's arguments are the inspector's switch, the app's folder, the debugging port and the user data folder.

**G5. What produces the difference.** The producer is the start: it passes no scale, so the app draws at the scale of whatever display is primary when it starts (G1, G4). That display stands outside the repository, but the repository's own run is what hands its scale to every case, so the producer stands in the repository, as `agents/framer.md` *A fix of a symptom is framed only after what produces the symptom is named* defines it. The issue asks for a variable that the start reads, which changes the producer. It does not ask that the two machines stop differing. The frame takes that further step: every start names one scale (*Scope* items 1 and 2).

**G6. The saving, measured from the hosted runs since #1334.** (`executed`: `gh run list --workflow check.yml` on each pull request into `main` since 2026-12-16 and `gh api …/runs/<id>/attempts/<n>/jobs` for each attempt, kept in the framer's scratch folder; a job counts as run in an attempt only where its start and end differ from the earlier attempt's, as `docs/testing.md` *`check` on GitHub* requires. `read`: each cause from the issue named.) Leaving out #1423's probe, which failed by design, an `app` job ran and failed 7 times:

| Run, attempt | Pull request | Case that failed | Cause, as its issue names it |
|---|---|---|---|
| 49895042758, 1 | #1381, release 0.9.0 | `pull-request-comments-view.test.ts`, a box that moved under the click | #1382: the view moved between press and release (`read`) |
| 49974034950, 1 and 2 | #1415, release 0.10.0 | `dialog-foot.test.ts` (`executed`, the job's log) | #1416: a point half a point inside the card, read at one pixel to the point |
| 50233302332, 1 | #1515, release 0.10.2 | the neutral check's case of `pull-request-comments-view.test.ts` | #1516: the view never counted the check in 30 s (`read`) |
| 50251110532, 1 | #1519, #1451's draft | `draft-releases-view.test.ts`, `machine-dialog.test.ts`, `slowed-page.test.ts` (`executed`, the job's log) | #1538, #654, #1539: the address, load and the throttle's ratio (`read`) |
| 50385427459, 2 and 4 | #1580, release 0.10.4 | `unsaved-edit-kept.test.ts` (`executed`, the job's log) | #1581: the window's drawing kept the mark (`read`, #1581's `frame/design.md` G7) |

The scale caused 2 of the 7 failed jobs. A gate at one pixel to the point would have turned that case red on the Mac on the day it was written: the issue and `docs/testing.md` record that the case failed under the switch on the Mac in under 3 s. None of the other five issues names the scale as a cause.

**G7. The hosted `app` job takes 8.5 to 11 minutes, and an attempt that no runner takes costs 15 minutes.** (`executed`, the same job lists.) On 2026-12-18 the `app` job ran 8 min 56 s, 9 min 44 s, 10 min 54 s and 9 min 43 s. Each attempt that no runner took was cancelled 15 min 1 s after it was queued, and `rerun-unstarted.yml`'s rerun started 1 to 6 minutes after that (run 50385427459 attempts 1 to 2, run 50115435693 attempts 1 to 4).

**G8. The size of `apps/desktop/test/built-app.ts`.** (`executed`, `wc -l`.) It has 777 lines. `scripts/file-sizes.mjs` sets `GUIDE` at 800 and `LIMIT` at 1000, and `apps/desktop/test/file-sizes.test.ts` holds the limit. The wiring keeps the file well under the limit. Where it passes the guide, the proofer's judgment of `node scripts/file-sizes-notice.mjs --grew <base>` reads it.

**G9. The precedent for a run's variable that the start reads.** (`read`) `apps/desktop/test/slowed-page.ts` is a module of its own for `OWLERY_TEST_SLOW`, read by the start. Its cases stand in `apps/desktop/test/slowed-page.test.ts` (layer `app`) and in `apps/desktop/test/slowed-page-setting.test.ts` (layer `logic`).

**G10. No document states the app's scale as a present fact of the suite.** (`executed`, `git grep -n -i -E "pixels? to (the|one) point|device pixel|display'?s? scale|scale of the display|scaleFactor" -- ':!agentory/threads'` at `05ad7b51a`.) It printed the following, and each stays as it stands. The rows of `apps/desktop/measurements/memory.md`, `diff-view.md` and `editor-component.md` are dated measurements that name the scale each one ran at. `apps/desktop/test/memory.ts` and `memory-measurement.test.ts` read the page's scale into a measurement's row. `apps/desktop/test/pane-tabs.test.ts` and `work-item-menu.test.ts` override the page's size with `deviceScaleFactor: 0`, which keeps the scale the app started at. `docs/testing.md` *`check` on GitHub* tells #1416's case as history. A row of `docs/roadmap.md` names release 0.10.1. `apps/desktop/test/screenshots.test.ts` reads `devicePixelRatio` and writes each shot at the window's size in pixels whatever the density.

## Scope

In:

1. **A module of its own, `apps/desktop/test/page-scale.ts`, answers for the scale a run asks for.** It reads `OWLERY_TEST_SCALE` from the suite's environment as H1 states, and gives the scale, or the refusal that H1 states.
2. **Every start of the built app draws its page at that scale.** `BuiltApp.start` in `apps/desktop/test/built-app.ts` passes Chromium's switch `--force-device-scale-factor=<scale>` to the app it spawns, and its docstring says so. The measurement runs (`measure:memory`, `measure:editors`, `measure:launch`), the screenshot run and a start that passes `keepBackground` take the scale too. A measurement then reads one scale whatever display is attached, and its row already records the scale (G10). A shot keeps the window's size in pixels (G10).
3. **The cases of the variable and of the start's scale**, in the two files H2 names (U1 to U4).
4. **The rule in `docs/testing.md` and `docs/testing.ko.md`**, as `## Rule changes` states it.

Out:

- **The app's own code under `apps/desktop/src/`.** A person's app keeps the scale of their display. Only the suite's start names one.
- **`.github/workflows/check.yml`.** The runner's display is already at one pixel to the point (G3), so the hosted run draws at the scale it drew at before.
- **The existing cases.** The base's `app` job passed every built-app file on the runner at one pixel to the point (run 50409880240 at `870c65b66`, `executed`). The phase's run on the Mac shows whether a case on the Mac needs the runner's scale.
- **The measurement documents under `apps/desktop/measurements/`.** They are dated, and each one names its scale (G10).
- **The `screenshots` entry of `Check inputs` in `agentory/config.json`.** See `plan.md` *Alternatives considered*.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| U1 One scale by default | Given no `OWLERY_TEST_SCALE` in the suite's environment, when a built-app file starts the app on any display, then the page's `devicePixelRatio` is 1, on the owner's Mac at any display and on the hosted runner. | A case of `apps/desktop/test/page-scale.test.ts` that reads `window.devicePixelRatio` from a started app. On a display at one pixel to the point, as the Mac's on 2026-12-19 (G1) and the runner's (G3), the case passes with or without the switch, so removing the switch cannot show it red there (contract rule 13). It is shown red by `agentic mutate` of the default's value from 1 to 2, which the case fails on any display. On a display of two pixels to the point, removing the switch also turns it red. |
| U2 Another scale by the variable | Given `OWLERY_TEST_SCALE=2`, when a built-app file starts the app, then the page's `devicePixelRatio` is 2 and the start's check of the window's page size (1440 by 900) still holds. | A case of `apps/desktop/test/page-scale.test.ts`, shown red against the old code with `agentic red` on a display at one pixel to the point. A run of an existing built-app file under the variable on the real path (`plan.md` phase 1). |
| U3 A value the start refuses | Given `OWLERY_TEST_SCALE` holding a value H1 refuses, when a case starts the app, then the start fails before it spawns any process, and its error names `OWLERY_TEST_SCALE` and the value. | Cases of `apps/desktop/test/page-scale-setting.test.ts` over H1's refused forms. |
| U4 Runs beside each other | Given two runs of the launcher at once whose environments name different scales, when each starts the app, then each app draws at its own run's scale. The variable is read from the run's own process and passed on that start's own command line, so nothing is shared. An interrupted run leaves nothing behind for the scale. | Read in review against H1. No case holds it, since one run's process holds one environment. |
| U5 The built-app layer at the pinned scale | When the phase runs every built-app file the listing names, on the owner's Mac with no variable, then every case passes at one pixel to the point. | The phase's run (`plan.md` phase 1). |
| U6 The runner | When the hosted `app` job runs the new cases, then the cases of U1 and U2 pass on the runner's 1024 by 768 display. | The orchestrator's run through a draft pull request into `main` (`plan.md` phase 1). |

## User flow

The work changes no flow a user follows. It changes the suite's start of the app alone.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **`OWLERY_TEST_SCALE`**, read from the suite's environment at each `BuiltApp.start`. Where it is absent or empty, the scale is `1`. Where it matches `^[0-9]+(\.[0-9]+)?$` and its number is greater than 0, such as `2` or `1.5`, the scale is that number. Every other value is refused, `0`, `-1`, `two`, `2x`, ` 2` and `Infinity` among them: the start throws before it spawns the app, and the message holds `OWLERY_TEST_SCALE` and the value as given. The scale reaches the app as the one command-line switch `--force-device-scale-factor=<scale>`, on every start. | A person or an agent who runs a file at another scale; `docs/testing.md` and its `.ko.md` edition, which name the variable; the cases of H2 |
| H2 | **The rule's case files**, which the rule's check line names: `apps/desktop/test/page-scale.test.ts`, first line `// layer: app`, and `apps/desktop/test/page-scale-setting.test.ts`, first line `// layer: logic`. | The check line of `## Rule changes`, read by `scripts/documents-check.mjs` at the broad gate |

## Rule changes

- add
  file: docs/testing.md
  section: `check` on GitHub
  to: **Every start of the built app in the suite draws its page at one pixel to the point, unless `OWLERY_TEST_SCALE` in the run's environment names another scale, so a case reads the same page on every display.** `BuiltApp.start` passes Chromium's switch `--force-device-scale-factor` to the app with the scale. Where the variable is absent or empty the scale is 1. A decimal number greater than 0 sets it, and the start refuses any other value before the app starts, naming the variable and the value. Without the switch, the app drew at the scale of whichever display stood first. On the owner's Mac that was two pixels to the point on 2026-11-26 and one on 2026-12-19, and on the hosted runner's display of 1024 by 768 it is one. So a case that read within a device pixel passed one run and failed another of the same tree. #1377's case of `dialog-foot.test.ts` passed every gate of release 0.10.0 on the Mac at two and failed both `app` jobs of #1415 at one. Of the 7 hosted `app` jobs that failed between issue #1334 and 2026-12-19, it failed 2 (issue #1445). One pixel to the point is the scale the runner draws at, so the hosted run draws as each gate did. A run that reads how the page is drawn on a display of two pixels to the point sets `OWLERY_TEST_SCALE=2`. The measurement runs and the screenshot run take the scale too. The memory measurement's row names the scale it read (`apps/desktop/test/memory.ts`).
    check: apps/desktop/test/page-scale.test.ts apps/desktop/test/page-scale-setting.test.ts
- add
  file: docs/testing.ko.md
  section: GitHub의 `check`
  to: **테스트 묶음이 띄우는 빌드된 앱은 실행 환경의 `OWLERY_TEST_SCALE` 이 다른 배율을 지정하지 않는 한, 언제나 한 포인트에 한 픽셀로 페이지를 그립니다. 그래서 어떤 디스플레이에서든 케이스는 같은 페이지를 읽습니다.** `BuiltApp.start` 는 그 배율을 Chromium 의 스위치 `--force-device-scale-factor` 로 앱에 넘깁니다. 변수가 없거나 비어 있으면 배율은 1입니다. 0보다 큰 십진수를 주면 그 값이 배율이 되고, 그 밖의 값은 앱을 띄우기 전에 변수와 값을 밝히며 거절합니다. 이 스위치가 없을 때는 앱이 먼저 서 있는 디스플레이의 배율로 그렸습니다. 소유자의 Mac 에서는 2026-11-26 에 한 포인트에 두 픽셀, 2026-12-19 에 한 픽셀이었고, 호스티드 러너의 1024×768 디스플레이에서는 한 픽셀입니다. 그래서 장치 픽셀 하나 안쪽을 읽는 케이스는 같은 트리에서도 어느 실행에서는 통과하고 다른 실행에서는 실패했습니다. #1377 이 쓴 `dialog-foot.test.ts` 의 케이스는 릴리스 0.10.0 의 게이트를 Mac 의 두 픽셀에서 모두 통과했지만, #1415 의 `app` 잡 두 번을 한 픽셀에서 모두 실패했습니다. 이슈 #1334 부터 2026-12-19 까지 호스티드 `app` 잡이 실패한 7번 가운데 2번이 이 케이스였습니다 (이슈 #1445). 한 포인트에 한 픽셀은 러너가 그리는 배율이므로, 호스티드 실행은 각 게이트와 같게 그립니다. 두 픽셀 디스플레이에서 페이지가 어떻게 그려지는지 읽는 실행은 `OWLERY_TEST_SCALE=2` 를 줍니다. 측정 실행과 스크린샷 실행도 같은 배율을 따릅니다. 메모리 측정의 행에는 그 측정이 읽은 배율이 적힙니다 (`apps/desktop/test/memory.ts`).
    check: apps/desktop/test/page-scale.test.ts apps/desktop/test/page-scale-setting.test.ts

## Removes

- nothing
  why: the work adds a switch to the suite's start, two case files and a rule; it takes no code, case or sentence out of the tree.

## What the daemon could do beyond the issue

- **Name the facts of the machine each gate ran on.** The daemon sees every gate on the machine. It could write the display's scale, the cores and the load beside each gate's line, so that a failure only the hosted run shows can be read against what differed.
- **Replay a hosted failure under the runner's facts.** When a hosted `app` job fails, the daemon could run the failed file on the Mac at the runner's scale and slowed, before a person reads the log. That would tell a case that holds on one machine alone from one that fails by itself.

Framed 2026-12-19 by framer, before the build.
