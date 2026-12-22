# Review round 1: 1797936494-a-window-case-reads-before-the-window-has-settled

```aicd
target: 0c9f71bcb against origin/release/next
```

## Findings

The round opened no finding.

## Confirmations

What matched: the change does what the two issues ask. #1800: `apps/desktop/src/daemon/daemon-gate.ts#gateRun` sends the failed stage, removes the run's folder, and `runGate` then throws the sentence that `apps/desktop/src/daemon/daemon-chain-run.ts` stores at `rest("stopped", ...)`. Each store sends an `inbox`, so the order the case's new comment states holds, and `trail/phases/phase-1.md` judges the moment between the two. #1816: the case of the hotfix branch waits for the read at both of its daemons, the probe found one way the window loses a held press, and the window was changed for it. No text of the change says that this way is what failed the gate: `docs/architecture.md:763`, its Korean edition, `changelog.md`, `frame/design.md` and `trail/phases/phase-1.md` each say that it is not known, and `apps/desktop/src/renderer/press.ts:22` states the probe alone.

What matched: what worked before still works. `apps/desktop/src/renderer/press.ts#holdDraws` changed in its constant alone. Where a release never reaches the page after a loss of the focus, the sidebar, the screen in front and the open dialogs keep what they show for ten seconds from the `blur` in place of one. Messages are still taken and notifications still raised, and a draw the person's own act asks for still runs at once. The wait ends sooner where the pointer comes back over the window with no button down, since that `pointermove` is read as a release, so ten seconds is the bound for a pointer that stays away. That cost is stated in `frame/plan.md` *Judgments of the run* and in both editions of the architecture document.

What matched: no other part of the window reads the bound or states the second. A search of `apps/desktop`, `docs` and `scripts` for `BLUR_HOLD_MS` and `blur` gives `press.ts`, its tests, the press helper and one comment of `apps/desktop/test/theme-controls.test.ts`, which the change corrected. The window's other `blur` listener, `apps/desktop/src/renderer/renderer.ts:913`, records the person's last look and holds nothing.

What matched: the tests protect the change. The hotfix case fails where the daemon's lists carry no reading, and the case of the failed check fails where the chain's stop carries another sentence (*Probes*). Each waits for a state the daemon sets, and both hold under the slowed run. The wiring of the hold into the window, `holdDraws(window)`, is not touched by the diff, and the case of `apps/desktop/test/inspection-sheet-view.test.ts` holds it.

What matched: the note of a `blur` changes nothing a case does. The listener of `apps/desktop/test/built-app-presses.ts#notePress` writes two fields of the note, stops no event, prevents nothing and adds no wait. `missedPress` alone reads the fields, after a wait has already failed, and the next press or the click takes the listener away. A real `blur` can reach it: the background window reports no focus at its start and reports it during a held press (*Probes*).

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves a file or a case to judge.

No case pins the ten seconds from above: `apps/desktop/test/press.test.ts` holds that a press five seconds after a `blur` is kept and that the hold ends at `BLUR_HOLD_MS`, and it passes with the constant at 60 s (*Probes*). The round opens no finding for it, since the end of the wait is held and the number is recorded as a judgment, and a case that repeats the constant would hold no behaviour.

## Nits

| What differs | Location |
|---|---|
| "lost its click if the lists moved its line" is narrower than the code: a draw replaces every line, so a press held past the second lost its click wherever the lists were drawn again, moved or not. The sentence can read "lost its click if the lists were drawn again before the release". | `agentory/threads/1797936494-a-window-case-reads-before-the-window-has-settled/changelog.md` `:5` |
| The phase record names no slowed run of the changed files, which `docs/testing.md:204` asks of a phase that changes a case of the layers `daemon` and `app`. The round took that run and it passed (*Probes*). | `agentory/threads/1797936494-a-window-case-reads-before-the-window-has-settled/trail/phases/phase-1.md` *Departures and gaps of the frame* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| What lost the press in the failed gate of #1816. The records say it is not known, and the round found no more. A later failure's message says whether the window heard a `blur`. | `apps/desktop/test/inspection-sheet-view.test.ts:464` | the orchestrator, where the case fails again |

## Probes

Each ran in a clone at the target, in `apps/desktop` unless the row says otherwise. `<agentic>` is the plugin's `agentic` command.

| Command | Result |
|---|---|
| `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gate-line-view.test.ts test/built-app-presses.test.ts test/daemon-open-pull-request.test.ts` | exit 0, 40 cases of 3 files passed |
| `test_tmp_focus.test.ts`: starts the built app in the background, holds a press on a button, and reads `document.hasFocus()` | false at the start and true during the press, with two `focus` events heard. The probe's next step, a `blur` from the main process, did not run: the app starts with no inspector of that process. |
| at the clone's top, `<agentic> mutate apps/desktop/src/renderer/press.ts --replace "BLUR_HOLD_MS = 10_000" "BLUR_HOLD_MS = 60_000" --tests "node apps/desktop/scripts/test-in-electron.mjs test/press.test.ts" --timeout 0` | survived: 15 cases passed, no case failed |
| at the clone's top, `<agentic> mutate apps/desktop/src/daemon/daemon-work-items.ts --replace ", hotfix: hotfixBranch(" ", hotfox: hotfixBranch(" --timeout 0 --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t 'on a hotfix branch whose head holds no inspection'"` | red: "opens a ready pull request on a hotfix branch whose head holds no inspection" failed, timed out in its wait |
| `<agentic> mutate apps/desktop/src/daemon/daemon-chain-run.ts --replace 'rest("stopped", error instanceof StageStopped ? said :' 'rest("stopped", error instanceof StageStopped ? "The chain stopped." :' --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/gate-line-view.test.ts"` | red: the case failed with "the window never showed the chain's sentence of lint's failure" |
