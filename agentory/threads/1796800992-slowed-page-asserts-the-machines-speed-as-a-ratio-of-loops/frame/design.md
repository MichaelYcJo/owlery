# Design: #1160, slowed-page asserts the machine's speed as a ratio of loops

## Grounding

The tree as read at `4e84ac7c`, the branch cut from `origin/release/v0.6.0` at `a9e51f27`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *`check` on GitHub*, the rule opening **A case holds on GitHub's runner as it holds on the owner's Mac** | A case reads no fact of the machine that its own fact does not name. Each time comparison of the file becomes an order or a state that no load of the machine crosses (*Scope* items 1 to 3). |
| `docs/testing.md` *`check` on GitHub*, the rule opening **A case that fails on GitHub's runner and passes on the owner's Mac is read on the runner before the inspection** | The reruns of the draft pull request's `app` job stop at a bound the frame states. Phase 1's *Verified by* cell states it. |
| `docs/testing.md` *The runs of a work item*, the rule opening **A phase that adds or changes a case of the layers `process`, `pty` and `app` runs its file slowed once** | Its check line names this file, and its sentence says each start slows the page's main thread six times. The slowed cases still hold that the start sets the throttle at six (*Scope* item 1). Phase 1 runs the file slowed once. |
| `docs/testing.md` *Waits*, the rule opening **A case waits on a state it can read** | The wait of three times the lateness for the cancelled callbacks measures time on purpose and stays (*Scope*, out). |
| `CLAUDE.md` *Framing and research*, the rule opening **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G2 names what produces the symptom. It stands in the case's measurement, and the run's own load adds to it. The frame changes the measurement, and a wider bound, a retry and a rerun are `rejected` rows of `frame/plan.md` *Alternatives considered*. |

**G1. The failures (executed).** `gh api repos/MichaelYcJo/owlery/actions/jobs/<id>/logs`, over the first attempt's `app` job of each of the six runs the issue names, prints the failures as the issue lists them. The case started with the variable absent failed at its loop ratio four times (0.497, 0.424, 0.405 and 0.342, against less than 0.333). A slowed case failed at its loop ratio three times (1.581, 2.313 and 2.974, against more than 3). No failure was at a frame's time. Over every run of `check.yml` created on 2026-12-09 (`gh api repos/MichaelYcJo/owlery/actions/workflows/425996976/runs?created=2026-12-09`), 36 `app` jobs completed across all attempts, and 15 of them failed a case of this file, each counted in the job's log by `grep -c 'FAIL .*slowed-page.test.ts >'`.

**G2. What produces the symptom (executed and read).** The case times one run of a fixed loop at one throttle, then one run at the other a moment later, and asserts their ratio. Each loop runs on the page's main thread while the runner's other work holds its cores, and that work lengthens both loops:
- A loop at full speed takes the loop's own time plus every moment the system gave the core to another process.
- A throttled loop takes load too. Chromium's CPU throttle on macOS stops the page's thread at each signal of a throttling thread, about every 200 microseconds. At each stop it reads on the clock the time since the last stop, capped at 1000 microseconds, and holds the thread in a busy wait for that time times the throttle less one. So a moment the system takes the core between two stops lengthens the wait after it five times over at the throttle 6, up to the cap. A moment taken during the wait adds only what outlasts the wait, and a moment past the cap adds itself and no more wait (read: `third_party/blink/renderer/platform/scheduler/common/thread_cpu_throttler.cc` of Chromium's mirror on GitHub through `gh api`, at the tag `156.0.8078.100`, the Chromium of Electron 45.3.3, which the Electron binary reports as `process.versions.chrome` (executed). That copy differs from the mirror's main branch in one variable's name. Electron's own patches to Chromium were not read). So a throttled loop lengthens under load by about the same share as a full-speed loop where the system takes the core for moments shorter than the cap, and by a smaller share where it takes it for longer.
- The hosted records show both (executed: `gh run download <run> -p 'case-times-app-*'` for runs 48238215922, 48230481426, 48239960136 and 48243912416 of #1141's branch, the readings of this file). The loop at full speed read 98 to 432 ms across the records, and the throttled loop 554 to 1489 ms. In the two slowed cases of those records that failed, the page's own loop read 792 and 857 ms, as in the passing ones, and the loop at full speed read 308 and 286 ms, against 122 and 189 ms in the other slowed case of the same run.

So the ratio of two runs read at different moments reads how the load changed between them. Under a steady load both loops stretch by about the same share and the ratio holds. A rise of the load between the runs moves it, and the old bound turned where the full-speed run alone stretched twice as much as the throttled run. Part of that load is the run's own: the `app` job runs three built-app files at once on the runner's three cores (`apps/desktop/scripts/layers.mjs`, the comment of `appFilesAtOnce`), and the records' 1-minute load at the run's start stood at 6.2 to 58.3.

**G3. The order of *Scope* item 1 passes the recorded readings (executed).** Over the four records of G2, the square of the page's own loop over the product of the loop at the throttle 1 and the loop at the throttle 6 read 2.51 to 8.16, where the order asks for more than 1. The two slowed cases that failed the old bound read 2.51 and 3.19. No slowed case of those records read a loop at the throttle 6, so the loop at the throttle 6 of the same run's case with the variable absent stands in for it.

**G4. At a start, the slowing is the one code that sets the page's throttle or replaces its `requestAnimationFrame` (executed).** `git grep -n "setCPUThrottlingRate\|slowPage("` over `apps` and `scripts` prints the slowing's own call in `apps/desktop/test/slowed-page.ts`, its one caller in the start of `apps/desktop/test/built-app.ts`, and calls that cases of `slowed-page.test.ts` and `built-app-navigation.test.ts` make inside their own bodies. `git grep "requestAnimationFrame ="` over `apps/desktop/src` prints nothing. The slowing sets the throttle and replaces `requestAnimationFrame` in one call, and the start makes that call only where `slowingOf` gives a slowing (`apps/desktop/test/built-app.ts`, read), which `slowed-page-setting.test.ts` holds for each value of the variable. So a page whose `requestAnimationFrame` is the browser's own was not slowed at its start. This is the structural assumption of *Scope* item 3.

**G5. The frames' lateness is an order the slowing guarantees (read).** The slowing's script in `apps/desktop/test/slowed-page.ts` asks the page for the frame only from a timer of the lateness, so a callback runs at least the lateness after its request on any machine. A slower machine lengthens that time and does not shorten it. No failure of G1 was at it.

**G6. #1141 changes this file before this work builds (executed).** `git diff HEAD...origin/test/1141-no-run-records-how-long-each-case-hook-and-wait-took -- apps/desktop/test/slowed-page.test.ts` adds a record of each loop's time and of the ratio, through `recordReading` of `apps/desktop/test/recorded-times.ts`, and changes no assertion. `git grep "fixed loop\|recordReading"` on that branch prints no reader of the words a reading is recorded under, outside the cases that record them.

**G7. What a check of the tree holds the commit to (executed and read).** `wc -l` gives `apps/desktop/test/slowed-page.test.ts` 119 lines and `slowed-page.ts` 84, against the guide of 800 lines of `scripts/file-sizes.mjs`. The `app` layer's budget for one file is 100 s (`BUDGET_MS` of `apps/desktop/scripts/layers.mjs`), the file's cases took 0.9 to 4.0 s each in the records of G2, and each case's limit is 60 s in those records.

**G8. The search of phase 1's *Verified by* cell (executed).** `git grep -n -E 'SLOWED\.rate / 2|2 / SLOWED\.rate|toBeLessThan\(SLOWED\.lateFramesMs\)' 4e84ac7c -- apps/desktop/test`, run from the repository's top level, prints three lines of `apps/desktop/test/slowed-page.test.ts`: the bound of the slowed cases' ratio, which *Scope* item 1 replaces, and the bounds of a frame's time and of the loop ratio with the variable absent, which *Scope* item 3 removes. The design keeps none of them.

**G9. The throttle stands on the page across a reload, and nothing sets it again at a new document (read and executed).** The slowing in `apps/desktop/test/slowed-page.ts` sets the throttle once through the debugging port, and adds only the late frames' script for each new document (read). At phase 1's build commit `942bd3b1`, with the throttle's call removed from the slowing, a run of the whole file failed the first slowed case and passed the second, and the second case failed when run alone (`trail/phases/phase-1.md` *Seen red, and how each start was forced*, executed by the crafter). So the second case reads whatever throttle stood on the page before its reload.

## Scope

In:

1. **Each case of the group started with `OWLERY_TEST_SLOW=1` asserts that the page's own loop is nearer, by ratio, to the loop at the throttle `SLOWED.rate` than to the loop at the throttle 1.** The case reads three loops of the same document: the page as the start or the reload left it, the page at the throttle 1, and the page at the run's throttle `runRate()`, each read as item 2 states. It asserts that the square of the first is greater than the product of the other two. The order holds whatever share of the throttle the machine keeps, since the page slowed at its start and the page at the throttle `SLOWED.rate` run under the same throttle (G2, G3). A start that set no throttle fails the first slowed case, since its loop then reads as the loop at the throttle 1. The second slowed case reads the throttle that stands on the page before its reload, which the reload keeps (G9). In a run of the whole file that throttle is the first case's put-back at `runRate()`, so the second case shows the throttle standing across a reload, and it fails a start that set no throttle only where it runs alone. Acceptance rows A1 to A3.
2. **Each of the three loops is read as the shortest of several runs of the fixed loop.** Load on the machine only lengthens a run, so the shortest run reads the throttle with the least of the load. The page's own runs come first, before the case sets any throttle. The runs at the throttle 1 and at `runRate()` are taken in turn, so each pair stands close in time. The case leaves the throttle at `runRate()` at its end, whether it passes or fails, as the file does today.
3. **The case started with the variable absent asserts the state the slowing did not set, and reads no clock.** It keeps its assertion that the page's `requestAnimationFrame` is the browser's own, which G4 shows the start leaves only where it did not slow the page. Its bound on a frame's time and its loop ratio go (`## Removes`). Acceptance row A4.
4. **Each slowed case records the time of each loop run it compares, through `recordReading` of `apps/desktop/test/recorded-times.ts`.** #1141 adds that call to this file and its module (G6). This work keeps a reading for each run, so each hosted record shows how far each case stood from its order. The case with the variable absent records none, since it reads no clock.
5. **The comments of `apps/desktop/test/slowed-page.test.ts` that state the old reading are rewritten to items 1 to 3.** The comment on the slowed bound took half the throttle as the bound, since a throttle the system adds under load slows both loops alike. G2 shows that a change of the load between the runs crosses a ratio of single runs. The comment above the order states that load lengthens all three loops, and that the order turns only where the load while the case sets the throttles stretches the loops more than √6 times as much as it stretched the page's own runs (`frame/plan.md` *Alternatives considered*, the first row).

Out:

- **The frames' lateness in the slowed cases**, at least `SLOWED.lateFramesMs` for each of three frames. It is an order the slowing guarantees (G5).
- **The cancelled callbacks' wait**, three times the lateness. No machine runs a cancelled callback, so a slower machine cannot turn the assertion red. It measures time on purpose and says so in its comment (`docs/testing.md` *Waits*).
- **Every other case that asserts the machine's speed, and the rule for that class.** #1142 holds them (`frame/plan.md` *Overlap with the release*).
- **The count of built-app files at once on the runner.** The run's own load adds to G2, and `frame/plan.md` *Alternatives considered* weighs lowering it.
- **The slowing itself**, its throttle and its lateness (`apps/desktop/test/slowed-page.ts`). `frame/plan.md` *Alternatives considered* weighs replacing it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. The slowed document the start found | Given the app started with `OWLERY_TEST_SLOW=1`, when the first slowed case reads its three loops, then the square of the page's own loop is greater than the product of the loop at the throttle 1 and the loop at the throttle `SLOWED.rate`, on the owner's Mac and on the hosted runner under the load of a whole `app` job. | the case; phase 1's runs, slowed and not; the hosted runs of A5 |
| A2. The slowed document a reload loads | Given the same app after `BuiltApp`'s reload, then the second slowed case asserts A1's order on the new document. | the case; as A1 |
| A3. A start that sets no throttle | Given a start whose slowing leaves the page's throttle unset while it still installs the late frames, then the first slowed case fails at A1's order and names the document it read. In a run of the whole file the second slowed case passes, since it reads the first case's put-back, which its reload keeps (G9). Run alone, the second slowed case fails at A1's order the same way. | the first slowed case shown red in a run of the whole file, and the second shown red run alone, each with the slowing's throttle removed (contract rule 15) |
| A4. A start with the variable absent | Given the app started with the variable absent, then the case asserts that the page's `requestAnimationFrame` is the browser's own and asserts no time. Given a start that slowed the page anyway, then the case fails. | the case; shown red against a start that slows the page while the variable is absent |
| A5. The hosted runner | Given the work item's draft pull request into the release branch, then consecutive hosted `app` jobs pass the file, and each job's `case-times-app-*` record holds the slowed cases' loop readings. | the orchestrator's reruns of the `app` job, phase 1's *Verified by* cell |
| A6. A case that fails or throws | Given a loop's evaluation that throws, or a slowed case that fails its order, then the page's throttle stands at `runRate()` when the case ends, so the next case reads the page as the run slowed it. | the case's own put-back, read by the proofer |

## Data & interfaces

This work has no handover. It changes the assertions of one test file, and no other program reads what they assert.

## Rule changes

- nothing
  why: `docs/testing.md` *The runs of a work item* states the slowing that each start asks of the page, six times on the main thread and frames 150 ms late, and this work leaves the slowing as it is. That rule's check line names this file, which still holds it through *Scope* item 1. The rule for the class of cases that assert the machine's speed is #1142's.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The bound of the slowed cases' loop ratio, more than `SLOWED.rate / 2`, with the comment that a throttle under load slows both loops alike | `apps/desktop/test/slowed-page.test.ts`, the helper that reads the slowing in a document | replaced by *Scope* item 1's order |
| The bound of a frame's time with the variable absent, the shortest of three frames under `SLOWED.lateFramesMs` | `apps/desktop/test/slowed-page.test.ts`, the case "runs the page at its own speed" | *Scope* item 3: the state that the page's `requestAnimationFrame` is the browser's own shows the late frames absent (G4) |
| The loop ratio with the variable absent, less than `2 / SLOWED.rate` | `apps/desktop/test/slowed-page.test.ts`, the case "runs the page at its own speed" | *Scope* item 3: the same state shows the start did not slow the page, since the slowing sets the throttle and the late frames in one call (G4) |

## What the daemon could do beyond the issue

The daemon sees every check result and every hosted record of the machine's runs. Neither of the following is inside this issue's scope, and each is the orchestrator's to file:

- **Name a failed case whose assertion reads a clock before anyone reruns it.** Where a hosted job fails at a comparison of numbers in a case that #1141's lister prints as `clock`, the daemon can say so on the work item's view, with the case's earlier readings from the records, rather than leaving a person to rerun the job blind. On 2026-12-09, 15 of 36 completed `app` jobs failed this file (G1), and each failure held the merge queue for a rerun.
- **Keep each case's readings across hosted runs.** The daemon can read each run's `case-times-*` artifact and keep a case's readings over time, so a frame such as this one reads the spread of many runs and not the four records a framer downloads by hand.

Framed 2026-12-09 by framer, before the build.
