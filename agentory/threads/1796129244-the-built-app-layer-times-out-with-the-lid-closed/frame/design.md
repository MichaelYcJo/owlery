# Design: the built-app layer times out while the Mac's display is off with its lid closed (#496)

## Grounding

The tree as read at `f48cf93d`, the routing's commit on the work item's branch, cut from `origin/release/v0.3.2` at `5e71528b`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Measure before building*, the bullet that opens "A start of the app that an agent makes on a person's machine sets `OWLERY_BACKGROUND=1`" | Every start a test or an agent makes is a start in the background, and a person's start is the app as it ships. So the change that makes the page draw with the display off belongs to the start in the background (*Scope* item 2), and a person's start changes nothing (S3). |
| `docs/architecture.md` *Overall layout*, the bullet that opens "The daemon keeps the Mac from idle sleep while an agent works" | The daemon already holds the display awake and wakes it while a heavy command runs, "since a case that waits on what the page draws fails on a sleeping display". With the lid closed macOS turns the display off whatever that hold asks (G1). This work keeps the hold, since only the run on the real path can show the page draws without it (*Scope*, the first item out). |
| `docs/architecture.md` *Overall layout*, the rule that each subject stands in a module of its own and that a file under `apps/desktop/src` or `apps/desktop/test` stays under 1,000 lines | The reading of the page's drawing state is a subject of its own, placed in a module of its own (*Scope* item 1). |
| `docs/testing.md` *The layers* | A built-app file starts the app through `apps/desktop/test/built-app.ts`, three files at a time. A case of the layer `logic` holds the words and the switches (*Scope* items 1 and 2), and a case of the layer `app` holds what a started app answers. |
| `docs/testing.md` *Waits* | A case waits on a state it can read. A wait on what the window shows that never came is where a page that draws nothing shows itself, so the failure of that wait carries the page's drawing state (*Scope* item 1, and the rule on `docs/testing.md` under `## Rule changes`). |
| `docs/testing.md` *The runs of a work item* | A phase that changes what the built app is built from runs the built-app files in one batch at its end with `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, and runs the project's typecheck once. These are the phases' *Verified by* commands. |
| `CLAUDE.md` *Framing and research* | The part *What the daemon could do beyond the issue* below. |

| # | Fact | Label | How |
|---|---|---|---|
| G1 | On 2026-11-30, after the lid closed, each wake by a key or the pointer turned the display on, and 10 s later macOS entered dark wake and turned the display off: "05:10:07 Notification Display is turned on", then "05:10:17 Sleep Entering DarkWake state due to 'Clamshell Sleep'" and "05:10:17 Notification Display is turned off". Each entry into dark wake the log held on 2026-12-01, 86 of them, is due to 'Clamshell Sleep'. | executed | `pmset -g log`, filtered with `grep -E "Clamshell|Display is turned|DarkWake"` and counted by cause |
| G2 | The same log holds full sleeps with the lid closed: "04:52:14 Entering Sleep state due to 'Clamshell Sleep' … 207 secs", 1 minute 48 s after "04:50:26 PID 12781(caffeinate) ClientDied PreventUserIdleSystemSleep". With no assertion against system sleep, a closed lid sleeps the Mac and a run made then measures the sleep. So the run on the real path holds `caffeinate -s -i` on AC power, and its window holds no "Entering Sleep state" line. | executed | `pmset -g log` read around 2026-11-30 04:52 |
| G3 | The lid was open on this Mac as the frame was written ("AppleClamshellState" = No, 2026-12-01 21:49), so no probe of the framer ran in the state the issue names. | executed | `ioreg -r -k AppleClamshellState -d 4` |
| G4 | The window of a start in the background already turns background throttling off at each load of its page, and its creation options set none. The comment beside it gives #164's reading: while the displays sleep, the system counts every window as unseen, and such a page draws no frame until the switch is set again. The issue's first remedy, `backgroundThrottling: false`, therefore stands in the tree, and the timeouts of G1's state came with it. | read | `apps/desktop/src/main/main.ts`, the function that creates the window; `apps/desktop/src/main/background.ts`, the comment on showing the window in the background |
| G5 | No file under `apps/desktop/src` appends a switch of Chromium or starts a power save blocker. | executed | `git grep -n "appendSwitch\|powerSaveBlocker\|disable-renderer-backgrounding\|disable-background" -- apps/desktop/src` printed no such line |
| G6 | Every start of the app the suite makes passes through the harness's start in `apps/desktop/test/built-app.ts`, which sets `OWLERY_BACKGROUND=1` unless the caller keeps the person's start. Only `apps/desktop/test/korean-input.test.ts` and the memory measurement's start of a person keep it. The package's verification also starts the app with `OWLERY_BACKGROUND=1`. So a change under the start in the background reaches each built-app file the issue names and every other start a test or an agent makes. | executed | `git grep -n "keepBackground"` over `apps/desktop/test` and `apps/desktop/src`; `git grep -n OWLERY_BACKGROUND -- apps/desktop/src/package/package.ts` |
| G7 | The failure of the harness's wait on what the window shows names what never came and, where the last click missed its element, where it landed. It names nothing of whether the page was drawing. | read | `apps/desktop/test/built-app.ts`, the built app's wait and the words of a missed press |
| G8 | Parts of the page that run only on a drawn frame: a `ResizeObserver` in `apps/desktop/src/renderer/stage.ts`, and the media query of the system's appearance in `apps/desktop/src/renderer/theme.ts`, which #164 saw stop. | executed | `git grep -n -E "requestAnimationFrame|ResizeObserver|IntersectionObserver|animationend|transitionend|matchMedia" -- apps/desktop/src/renderer` |
| G9 | Reading the lid's state took 41 ms with `ioreg -r -k AppleClamshellState -d 1`. `pmset -g powerstate` took 1.5 s and listed no row named for the display on this arm64 Mac, and `pmset -g log` took 14 s. A line printed before every built-app leg therefore reads the lid from `ioreg`, and not from the log. | executed | `time` of each command, 2026-12-01 |
| G10 | Under load on 2026-11-29 the main process of an app started in the background got 30 ms of CPU or less in 10 s while its daemon ended within 0.6 s (issue #444's reading, kept as the comment on the harness's bound for an app's end). A start in the background that holds the app from suspension changes what that process is given, which #444's work item reads. | read | `apps/desktop/test/built-app.ts`, the comment on how long an app is given to end |

## Scope

In:

1. **A wait on what the window shows that fails because what it waited for never came names whether the page was drawing.** A module of its own, `apps/desktop/test/page-drawing.ts`, reads from a started app's page its visibility state and whether an animation frame came within a bound, and gives the words H1 states. Three waits that throw at their bound add those words to their failures, after what each names now: the harness's wait in `apps/desktop/test/built-app.ts`, the pointer's wait for a link in `apps/desktop/test/terminal-pane.ts`, and the launch measurement's wait for the status line in `apps/desktop/test/launch.ts`. A wait that returns what it read at its bound, such as the two waits for the find bar's marks in `apps/desktop/test/find-bar.test.ts`, stays as it is, and its case's own assertion fails without the words (`frame/plan.md` *Alternatives considered*). The words are held by a case of the layer `logic`, `apps/desktop/test/page-drawing.test.ts`, on given readings (S5, S6), and the reading of a real page by one case of a built-app file (S5).
2. **A start in the background keeps its page drawing while the displays are off, a closed lid among them.** `apps/desktop/src/main/background.ts` gives what a start in the background sets for it: Chromium's switches against backgrounding a hidden or occluded window's renderer and against throttling its timers, and a hold of the app against suspension by the system (App Nap). On macOS that hold is an assertion against the system's idle sleep, so the Mac does not idle-sleep while such an app runs, whatever keep-awake choice a person made for the daemon, "Never" among them. `apps/desktop/src/main/main.ts` applies them under a start in the background alone, the switches before the app is ready. The set is chosen in `frame/plan.md` *Alternatives considered*. Its cases stand in `apps/desktop/test/background.test.ts` (S3, S4).
3. The setter of background throttling at each load of the page stays as #164 left it (G4).
4. The comments of `apps/desktop/src/main/background.ts` that state what a start in the background draws while the displays sleep are rewritten in place to the fact of *Scope* item 2.
5. The two rules under `## Rule changes`, each with its Korean edition.
6. **Only where the run on the real path of *Scope* item 2 fails with the page drawing nothing** (`frame/questions.md` Q3): before the built-app leg runs, one line says the lid is closed and the display off (H2). The launcher, `apps/desktop/scripts/test-in-electron.mjs`, or the global setup of the `app` project, `apps/desktop/test/app-build.ts`, prints it, so it stands before the leg in the broad gate's run and in `pnpm run test:app` alike, and `scripts/gate.mjs` does not change. Its rule change is folded into this frame when the phase is built. No run of this work item showed the page drawing nothing, so the phase stays unbuilt (`frame/plan.md` *Phases*, row 3).

Out, each with why:

- **The daemon's hold of the display and its wake of the display while a heavy command runs** (`apps/desktop/src/daemon/keep-awake.ts`), and the sentence of `docs/architecture.md` that gives them their reason. Only the run on the real path can show the page draws without them, and with the lid open the hold still keeps a display from sleeping during a run. The part below names the issue the orchestrator files for it.
- **Holding the Mac out of sleep with the lid closed** (`caffeinate -s`, whose assertion holds on AC power alone, which the daemon does not hold now). Whether Owlery's daemon keeps a closed Mac awake is a product decision for a person, named in the part below.
- **Changing what the cases wait for**, and **drawing the page offscreen**: both are weighed and rejected in `frame/plan.md` *Alternatives considered*.
- **Skipping the built-app leg while the lid is closed**: the broad gate is a step no inspection skips, and the issue asks for a line, not a skip.
- **The bound of an app's end and the stop path of the harness**, which #444's work item frames (`frame/plan.md` *Overlap with the release*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The lid closed | Given this Mac on AC power with its lid closed, `caffeinate -s -i` holding, and the display off in dark wake due to 'Clamshell Sleep' (G1), when `OWLERY_BACKGROUND=1 pnpm run test:app` runs in `apps/desktop`, then every built-app file passes. The run's start and end stand between `pmset -g log` lines that show the display off, and no "Entering Sleep state" line stands between them (G2). | Not run in this work item: S1's run stays on #496, as the owner chose on 2026-12-02 (`frame/plan.md` *Judgments of the run*, the row of 2026-12-02). The run of 2026-12-02 was the lid closed with the external display on, which is not this scenario's state (`frame/questions.md` Q1) |
| S2 The display on | Given the display on, when the same command runs, then every built-app file passes as before the change. | Phase 2's batch of `test:app`, and the `app` job of `check` at the pull request |
| S3 A person's start | Given the app started with no `OWLERY_BACKGROUND=1`, then it appends none of the switches of *Scope* item 2 and holds no block against suspension. | A case of `apps/desktop/test/background.test.ts`, shown red with the condition on the start in the background removed |
| S4 A start in the background | Given the app started with `OWLERY_BACKGROUND=1`, then it appends each switch of the set and holds the block from its start to its end. | A case of `apps/desktop/test/background.test.ts`, shown red with one switch taken out of the set |
| S5 A wait that never came, on a drawing page | Given a built app started in the background with the display on, when a wait on what the window shows reaches its bound, then its failure ends with words saying the page was visible and drew a frame within the bound. | A case of `apps/desktop/test/page-drawing.test.ts` on given readings, and one case of a built-app file on a started app with a short bound |
| S6 A wait that never came, on a page that draws nothing | Given the reading of a page that is hidden and drew no frame within the bound, then the words say so. | A case of `apps/desktop/test/page-drawing.test.ts`, shown red with that arm removed |
| S7 Three apps at once, and an app killed | Given three built-app files running at once, each with an app of its own, and an app ended by the harness's kill, then no app's block outlives its process: the system releases a process's assertions at its end. | `pmset -g assertions` read after phase 2's batch has ended lists no assertion held by an Electron process of the run |
| S8 The leg's line, only where phase 3 is built | Given the lid closed and the display off, when the broad gate or `pnpm run test:app` reaches the built-app leg, then one line before it says so (H2). Given the lid open, no such line stands. | The run on the real path of phase 3, where Q3 has it built |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The failure of each wait *Scope* item 1 names ends with the page's drawing state, after the words it carries now: the page's `document.visibilityState` as the page answers it, and whether one animation frame came within a bound the module sets. Where the page cannot be read, the failure carries no such words, as the words of a missed press do now. The wording is the build's; these two facts and their place at the end are the handover. | S1's run, which stays on #496, where it fails; the orchestrator reading a failed broad gate; phase 3, which is built only where a run's failure carries "hidden" or no frame, and which no run of this work item showed (`frame/questions.md` Q3). The issue's *Done when* 1 is read by *Scope* item 2 and by H1, whose words name the cause in a run where the page does not draw; *Done when* 3 is read by H1, since its line (phase 3) is owed only where H1's words show the page undrawn. *Done when* 2 is S1's, which stays on #496 |
| H2 | Only where phase 3 is built: one line, printed before the first built-app file runs and only where `ioreg` reads the lid closed (G9), that names the lid's state and the display's state and says the built-app files time out while the display is off. Where the lid is open, nothing is printed. | The person or the orchestrator reading the broad gate's output |

## What the daemon could do beyond the issue

The daemon outlives the window, holds every heavy command's turn, and sees each check's result and the machine's state. With that it could:

- **Name the display's state beside each heavy command's result.** At the turn's start and end it can read the lid (`ioreg`, 41 ms, G9) and the wakes and sleeps `pmset -g log` records over the turn, and keep them with the result, so a failed gate run in dark wake or in a sleep reads as that and not as a defect. This is outside the issue's scope: an issue for the daemon's machine turns.
- **Hold the Mac out of sleep with the lid closed while a chain runs.** The daemon holds `caffeinate -i`, which keeps no closed lid from sleeping the Mac (the comment on the holder in `apps/desktop/src/daemon/keep-awake.ts`, read), and the owner wraps each gate in `caffeinate -s -i` by hand. A hold of `-s` while a chain runs on AC power would keep overnight work in dark wake instead of sleep. Whether Owlery keeps a closed Mac awake is a person's decision: an issue with that question.
- **Drop the display's hold and wake once the page draws without them.** Where S1 passes, the reason the daemon holds the display during a heavy command is gone, and the hold and its wake can be weighed for removal: an issue that still waits on S1's run, which stays on #496, since the run of 2026-12-02 had the external display on and shows nothing of a page drawing without a display.
- **Defer a built-app leg to the next full wake** where phase 3 is built and the lid is closed, rather than run a leg that cannot pass: an issue, only where Q3 answers no.

## Rule changes

- add
  file: docs/architecture.md
  section: Measure before building
  to: - **A start of the app in the background keeps its page drawing while the displays are off, a closed lid among them.** It switches off Chromium's backgrounding of a hidden or occluded window's renderer and the throttling of its timers, and holds the app from suspension by the system, so a test or an agent that waits on what the page draws reads it whatever the displays' state. On macOS that hold is an assertion against the system's idle sleep, so the Mac does not idle-sleep while such an app runs, whatever keep-awake choice the person made for the daemon, "Never" among them. A person's start sets none of these, and draws as the app ships.
    check: apps/desktop/test/background.test.ts
- add
  file: docs/architecture.ko.md
  section: 만들기 전에 잴 것
  to: - **백그라운드로 띄운 앱은 화면이 꺼져 있는 동안에도, 덮개를 닫아 꺼진 때까지 포함해, 페이지를 계속 그립니다.** 숨겨지거나 가려진 창의 렌더러를 백그라운드로 돌리는 Chromium의 동작과 그 타이머를 늦추는 동작을 끄고, 시스템이 앱을 잠재우지 못하게 붙잡습니다. macOS에서는 이 붙잡음이 시스템의 유휴 잠자기를 막는 assertion이므로, 그런 앱이 떠 있는 동안에는 사람이 데몬에 고른 선택이 "Never"여도 Mac이 쉬다가 잠들지 않습니다. 그래서 페이지가 그리는 것을 기다리는 테스트나 에이전트는 화면의 상태와 상관없이 그것을 읽습니다. 사람이 띄운 앱은 이 가운데 아무것도 켜지 않고, 배포된 앱 그대로 그립니다.
    check: apps/desktop/test/background.test.ts
- add
  file: docs/testing.md
  section: Waits
  to: **A wait of a built-app case on what the window shows that fails because what it waited for never came says whether the page was drawing.** Its failure ends with the page's visibility state and whether the page drew a frame within a bound, after what it names already. A wait that returns what it read at its bound leaves the failure to the case's own assertion, which carries no such words. A page that draws nothing makes every such wait run to its bound, and the words let a run made while the display was off read as that and not as a defect of the case.
    check: apps/desktop/test/page-drawing.test.ts
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **빌드한 앱의 테스트가 창에 보일 것을 기다리다 끝내 오지 않아 실패하면, 그 실패는 페이지가 그리고 있었는지를 말합니다.** 실패 메시지는 지금 적는 것 뒤에 페이지의 visibility 상태와, 정한 시간 안에 페이지가 프레임을 하나 그렸는지를 붙입니다. 시간 끝에 읽은 값을 돌려주는 기다림은 실패를 테스트 자신의 단언에 맡기고, 그 단언은 이 말을 붙이지 않습니다. 아무것도 그리지 않는 페이지에서는 그런 기다림이 모두 시간 끝까지 가므로, 화면이 꺼진 동안 돈 실행은 이 말로 그렇게 읽히고 테스트의 결함으로 읽히지 않습니다.
    check: apps/desktop/test/page-drawing.test.ts

## Removes

The work removes no file, unit or sentence: the setter of background throttling at each load stays (*Scope* item 3), and the comments of *Scope* item 4 are rewritten in place. It adds two rules, those under `## Rule changes`, and a mechanism, the words of H1 at the end of a failed wait, and takes no mechanism out in return. The one candidate, the daemon's hold and wake of the display while a heavy command runs, stays until S1's run, which stays on #496, shows the page draws without it, since with the lid open it still keeps a display from sleeping during a run (*Scope*, the first item out). The catch record of H1's words on the day they are added is the issue's: four broad gates and one `pnpm run test:app` on 2026-11-30 failed by timeouts that read as defects of `approval-line`, `terminal-basics`, `decisions-and-questions` and `question-screen`, and each file then passed alone.

Framed 2026-12-01 by framer, before the build.
