# Phase 1: 1797936494-a-window-case-reads-before-the-window-has-settled

## What this phase found

### The check's line and the chain's sentence (#1800, S1)

- **The daemon sends the two in two messages, and the window draws each at once.** `apps/desktop/src/daemon/daemon-gate.ts#gateRun` stores the failed stage, which goes out in an `inbox` whose sentence still says `The check lint is running.` It then removes the run's folder, `runGate` judges what follows the failure, and the chain's stop goes out in the next `inbox` with the sentence of the failure. A probe that noted each message in the page saw the two `inbox` 3 ms apart. With 200 folders of 100 files each in the run's folder, so its removal took longer, they came 16 ms apart, and the case's old read then gave `The check lint is running.`, the text #1800 quotes.
- **No defect of the view is filed.** The sentence is the chain's: until the daemon has decided whether the check runs a second time, goes to a crafter or stops the chain, it has no other sentence to send. Judged against S1 of `frame/design.md`, which allows one message of the daemon. The case waits for the sentence.

### The press on a sidebar line (#1816 item 2, S2 and S3)

- **What lost the press in the failed gate is not known.** 24 held presses at 1-minute loads between about 12 and 27, and 32 more at about 4 to 5 beside four other test files of the built app, each held 0 to 2.5 s across an `inbox` that moved the lines, opened their view, and the page heard no `blur` during them. The order did not come up by itself.
- **The window did lose a press held more than a second after a `blur`, and that gives the gate's message.** `apps/desktop/src/renderer/press.ts` ended its hold on the draws 1 s after the window lost the focus. With a `blur` dispatched at the press, the presses held 1.2 s and 2.5 s lost their click: the sidebar was drawn about 1 s after the `blur`, and the release landed on the work item 2, `Cache the avatars`, as in #1816. The presses held 0 and 0.3 s opened their view. In the code, the hold ends before a release in two other ways, a `pointercancel` and a `pointermove` that no longer names the main button, and none of those 56 presses met either.
- **Choice taken from the `left to the build` row *How the window keeps a press*: the hold now ends 10 s after a loss of the focus, in place of 1 s.** Its ground was a sentence of `press.ts` that a release outside the window reaches no listener. The probe sent one through the debugging port at 40 px left of the window, and the page heard its `pointerup`, which ends the hold at once. So the bound serves only a release that never reaches the page. A bound stays, since without one such a release would hold the drawing until the pointer came back, which the frame's row warns of. 10 s is a judgment: it is past any press meant as a click, and it is the longest a lost release leaves the lists undrawn. This lengthens the window's own hold and no wait of a case. A person who reads the window reads the result.
- **At HEAD the same probe, with the `blur` and a release 2.5 s after it, drew nothing before the release and opened the view.**
- **S3 needs no change.** In the failed gate the press had arrived on its line, so the lists had not moved it between the aim and the press. Where they do, a person's press opens the line that stands under the pointer at the press, and in the suite `apps/desktop/test/built-app-held-press.ts` keeps a press that lands on another element from the page and sends it again.
- `apps/desktop/test/inspection-sheet-view.test.ts` stays as it was: it pressed once the line stood still.

### What a failed wait says of a `blur` (S5)

- **The press helper holds it, so each case that presses through `BuiltApp#click` or `BuiltApp#press` gains it.** `apps/desktop/test/built-app-presses.ts#notePress` notes the last `blur` the window heard between a press and its release, the last because `press.ts` counts its bound from there. `missedPress` adds it where the press arrived on its element and its click did not. It adds no wait, and a case that passes reads none of it. The time is taken as the page hears each event.
- An executed run of a scratch copy of the case, with a `blur` sent at the press and the button held 11 s, past the bound, failed with: `the window never showed the view of the work item whose line was pressed; the last click aimed at #repositories button[data-work-item="1"] and its press arrived on it, its release landed on span.title saying "Cache the avatars", the window heard a blur while the button was down, 11108 ms before the release, and no click reached it`.

### The work item the lists had not read (#1816 item 1, S4)

- **The work item stood in the lists, and its branch had not been read yet.** The daemon's `ready` waits 500 ms at most for its first read of the branches (`apps/desktop/src/daemon/daemon-clients.ts#greet`), and until that read a work item carries no `hotfix`. The case now waits for the reading, at its first daemon and at its second, which had the same single read. It holds each daemon's first read of the branches, with `apps/desktop/test/chain-run.ts#heldGit` put in place before that daemon starts, until the client has its `ready`, so that `ready` comes before the read at each run. `readyWaitMs` 0 alone did not give that order at each run: the inspection put each wait back to its single read, and the case still passed in 1 of 8 runs at the first daemon and in 5 of 8 at the second.

### Departures and gaps of the frame

- **A rule changed that the frame did not name before the build, and *Rule changes* of `frame/design.md` holds it now.** `docs/architecture.md` and its Korean edition stated the hold's one second, in the paragraph that opens **A press in the window outlasts the lists the daemon sends**. They now state ten, with what the probe showed of a release outside the window. The proofer and the owner read it.
- **No load was made for the ten runs.** The machine's 1-minute load stood above 12 while the first probes ran, from other work, so a delay was used in place of a load: files in the run's folder, a `blur` with a held button, and `readyWaitMs` 0. The ten runs of the three cases came after them, at 1-minute loads between 5.3 and 10.1 on 12 cores, and all passed: one with the whole files, nine with the cases alone.
- **The build took no slowed run of its changed files**, which `docs/testing.md` *The runs of a work item* asks for. Review round 1 took it with `OWLERY_TEST_SLOW=1` over the three changed case files, and all 40 cases passed (`trail/rounds/round-1.md` *Probes*).
- **`frame/plan.md` *Overlap with the release* names a part of what #1739 changes.** Its frame, read at `0d83a90e0`, names for its three phases `release-hold`, `releases`, `pull-request-owed`, `watch-merge`, `daemon-release-close`, `release-close`, `release-settle`, `release-number`, `daemon-release-settle`, `release-take-on`, `daemon-releases`, `line-state`, `view-line-state`, `last-look` and `view-came-back`, each a `.test.ts` of `apps/desktop/test/`. This phase changes none of them. Both change `docs/architecture.md` and its Korean edition, in different paragraphs. That #1739 calls `apps/desktop/src/daemon/release-merge.ts` and does not change it holds in that frame.

### Red and mutation claims

The new case of `apps/desktop/test/press.test.ts`, "keeps the hold of a press still held five seconds after a blur", was seen red against the code before the change:

```
agentic red --from 6fa44546e --tests "node apps/desktop/scripts/test-in-electron.mjs test/press.test.ts" apps/desktop/src/renderer/press.ts
agentic red: red (exit 1 with the paths as 6fa44546e holds them, exit 0 at HEAD ce74a8335; 0 of 1 paths did not stand at 6fa44546e, and 0 files of HEAD's were taken out; 2.0s)
```

The hold's bound, the wait it lets go and the release's listener, in `apps/desktop/src/renderer/press.ts`:

```
agentic mutate apps/desktop/src/renderer/press.ts --replace "BLUR_HOLD_MS = 10_000" "BLUR_HOLD_MS = 4_000" --replace "    afterBlur = delay(BLUR_HOLD_MS, () => {" "    void delay(BLUR_HOLD_MS, () => {" --replace "  target.addEventListener(\"pointerup\", release, true);" "" --tests "node apps/desktop/scripts/test-in-electron.mjs test/press.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (72.1s)
```

The two waits of the hotfix case, each put back to its single read, at `962192b05`. The run gave the first `--replace` pair eight times and then the second eight times, and the block writes each once. The first gave `expected undefined to be null` in 8 of 8 runs, the second `expected undefined to deeply equal { prefix: 'owlery/' }` in 8 of 8, and the case with both waits passed in 8 of 8:

```
agentic mutate apps/desktop/test/daemon-open-pull-request.test.ts --replace "expect(await stood.c.until(() => hotfixRead(stood.c, a.id))).toEqual({ hotfix: null });" "expect(stood.c.workItem(a.id)?.hotfix).toBeNull();" --replace "expect(await c.until(() => hotfixRead(c, a.id))).toEqual({ hotfix: { prefix: PREFIX } });" "expect(c.workItem(a.id)?.hotfix).toEqual({ prefix: PREFIX });" --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t 'on a hotfix branch whose head holds no inspection'"
agentic mutate: 16 mutants, 16 red, 0 SURVIVED, 0 with no verdict (320.4s)
```

The note of a `blur` in `apps/desktop/test/built-app-presses.ts`: the window's own `blur` alone, that it is noted, and its time before the release:

```
agentic mutate apps/desktop/test/built-app-presses.ts --replace 'window.addEventListener("blur", blurred);' 'window.addEventListener("blur", blurred, true);' --replace 'if (press.arrived && !press.released) press.blurredAt = performance.now();' '' --replace 'if (press.blurredAt !== null) press.blurBefore = Math.round(performance.now() - press.blurredAt);' '' --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/built-app-presses.test.ts -t 'names in a failed wait where'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (37.8s)
```
