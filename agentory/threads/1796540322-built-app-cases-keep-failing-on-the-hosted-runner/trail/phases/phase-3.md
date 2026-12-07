# Phase 3: 1796540322-built-app-cases-keep-failing-on-the-hosted-runner

## What this phase found

The build stands at `e35172894`, `709f88335`, `a6ca40ca2` and `2ff964bcf`, on the base `ce5957b00`, phase 2's last commit. Each run named below ran at `2ff964bcf`'s tree, with the probes named beside it, unless it names another commit. Its output stands in `/private/tmp/claude-501/s/176091547912/scratchpad/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/phase-3/`, under the file name given.

### The frame, judged before the build

The frame holds for phase 3, with the gaps and the departures written below. *Scope* items 4, 5 and 6 name files and calls the tree at `ce5957b00` holds: `STATE_MS` and the defaults of `BuiltApp`'s waits in `apps/desktop/test/built-app.ts`, the trail of `apps/desktop/test/keyboard-trail.ts`, `hand-git-view.test.ts#gitShows`, the reads of git in `new-inspection-view.test.ts` and `screenshots-views.ts`, and the staging controls and the commit bar of `apps/desktop/src/renderer/stage-controls.ts` and `apps/desktop/src/renderer/commit-bar.ts` (read). G4 and G5 state the tree at `1b2fce552`, the commit `frame/design.md` *Grounding* names, and no longer match `ce5957b00`; as dated statements they stand, and the build read them for their members alone:

- **G4** says `BuiltApp#until` waits 15 s unless the case names another bound. Phase 2 made it 30 s, `STATE_MS` (read: `built-app.ts`).
- **G5** lists "the three reads of git in `new-inspection-view.test.ts`" among the waits of 10 s. At `ce5957b00` #969's `gitHolds` waited 30 s for them, and the second commit's read waited for the bar's sentence (read: `git show ce5957b00:apps/desktop/test/new-inspection-view.test.ts`). The reads still went to *Scope* item 5's one read after the answer.

G6 names the bar's `Committed <short>.` as what the daemon's answer to a commit draws, which holds at HEAD; the phase reads the "Commit" button's `aria-disabled` as the sign, as the gap below states. One statement of the frame does not match HEAD and is not dated:

- **Row A6 and phase 3's *Verified by* cell** ask that `hand-git-view.test.ts` and `new-inspection-view.test.ts` be seen red under a `pre-commit` hook that sleeps 12 s, against the files as they stood. They cannot be: at `ce5957b00` each read of git after a commit waited for the bar's sentence or for git itself, 30 s at most. Copies of both files as they stood, with the hook around their commits, passed: `test_tmp_a6_old_hand.test.ts` 11 of 11 in 31 s, against 19 s without the hook, and `test_tmp_a6_old_inspection.test.ts` 3 of 3 in 43 s (`a6-old-hand.txt`, `a6-old-inspection.txt`, executed). The 12 s are seen in the times, so the hook held each commit. The red of row A6 is shown through the mutants of `answered-acts.ts` under the same hook instead (*Seen red*).

`## Rule changes` of `frame/design.md` carries the operations of *Waits* and its twin *기다림* that add the one bound and the read of git after the answer with no `check:` line. The cases that pin them are `apps/desktop/test/built-app-presses.test.ts` for the bound and `apps/desktop/test/hand-git-view.test.ts` for the read after the answer. The line is the framer's to add, and the build edits no document of `docs/`.

### The class of *Scope* item 4, and what each member became

The method: the files of the layer `app` (`app-files.txt`: each file under `apps/desktop/test/` whose first line is `// layer: app`) and the helpers their imports reach under `apps/desktop/test/` (`reach.txt`), searched for `Date.now() +` (`search-date-now.txt`), for a number given as the last argument of a wait (`search-numeric-args.txt`), and for each `deadline`, default `ms` and bound of `untilGone`, `eventually`, `until`, `message`, `next` and `through` (`search-deadlines.txt`), at `ce5957b00` (executed). Each line was read for whether it waits for a state. The list is a sample: a deadline can be spelled in ways none of the searches reads. After the build, the same searches over the same files, saved in `search-after.txt`, print no deadline under 30 s that waits for a state, except those kept below (executed).

What moved to the bound, `STATE_MS`, or dropped its own bound so that the default holds:

- `approval-line.test.ts`: the deadlines of 15 s and 20 s, and the `until` calls of 20 s.
- `archive-earlier-daemon.test.ts` and `daemon-restart.test.ts`: `eventually`'s default of 15 s. In `daemon-restart.test.ts`, the four asserted `untilGone` of 10 s. The chain client's waits kept their bound, `chain-run.ts#WAIT_MS`, 20 s, since the client took no bound from its caller at this phase's commit (corrected in fix pass 1 of round 1, whose commit `7f6cc6e05` gave the client the bound its caller names).
- `diff-view.test.ts`, `theme-controls.test.ts` and `work-item-form.test.ts`: the waits of 5 s for the opened file, the saved file, the opener's addresses and the noted searches.
- `find-bar.test.ts`: `frontMatch` and `marksDrawn`, and its two `until` calls of 5 s.
- `inspection-sheet-view.test.ts`: the wait of 20 s for the earlier inspection, the one member of the class in the file.
- `keep-awake.test.ts`: the default of 5 s of the file's own `until`, and one `until` of 15 s.
- `korean-input.test.ts`: the asserted `untilGone` of 5 s at the stop, and the stop case's limit, `STOP_MS + STATE_MS`.
- `korean-pane.ts`: the wait for the receiver's file, and `Received#next` and `#through`, 5 s each.
- `launch.ts`: the wait for the status line and the wait for the daemon's end at `SIGTERM`, whose message names the bound.
- `machine-dialog.test.ts`: the wait of 10 s for the askers.
- `memory.ts`: the wait of 15 s for the printers.
- `pane-links.test.ts`: `opened`, 5 s. Its two sleeps of 600 ms in the suite's clock, #970's issue comment on line 268, became `PAST_THE_CARD_TIMERS`, a wait of 600 ms on the page's own clock that ends after the card's timers the last move of the pointer armed.
- `pane-menu.test.ts`: `pasteOnceBack` and `heldLines`, 15 s, the wait of 10 s for fewer lines, and an asserted `untilGone` of 5 s.
- `pane-tabs.test.ts`: four asserted `untilGone` of 5 s.
- `role-bundle-app.test.ts`: the three waits of 10 s.
- `screenshots-app.ts`: the deadlines of 10 s, 15 s and 20 s and the `until` calls of 15 s and 20 s. Its wait of 60 s stays, longer than the bound.
- `screenshots-views.ts`: every `until` of 20 s, and the staged view's read of git (*Scope* item 5).
- `terminal-basics.test.ts`: two asserted `untilGone` of 5 s and the wait of 5 s for the main process's paste.
- `terminal-pane.ts`: `pidOf` and `comeOnto`, 15 s each.

What stays, with its grounds, judged against `docs/testing.md` *Waits*, which keeps a fixed wait for a fact about time:

- **Waits that measure time on purpose, now saying so in a comment**: `work-item-form.test.ts`'s `says("", 2_000)`, whose fact is that the sentence goes at the choice and not once the wait for an answer has passed; `daemon-restart.test.ts`'s wait of 15 s for the sentence of a request the daemon has not answered, which must end before the refresh's own wait; `built-app.ts#atRestAfterFailure`'s 2 s for a press of Escape, which keeps a failed case's hook inside vitest's 10 s for a hook. `terminal-pane.ts`'s wait of 1 s already said so.
- **Graces before `SIGKILL` in a cleanup**, which wait for nothing a case asserts: `untilGone` in `role-bundle-app.test.ts`, `daemon-restart.test.ts` and `archive-earlier-daemon.test.ts`, `memory.ts`'s `untilGone` and `endNow`, and `KILLED_MS`.
- **A period, not a bound**: `terminal-pane.ts`'s 2 s between the moves of `comeOnto`; `FRAME_MS` and `memory.ts`'s `PAGE_READ` inside one read.
- **Cases of a helper's own bound**: `korean-input.test.ts`'s `typed(4_000)`, `typed(100)` and `endNow` calls, and `built-app-navigation.test.ts`'s two `until` calls of 300 ms, whose fact is the failed wait's message.
- **Bounds at or above 30 s**: each explicit `30_000`, `CREATION_MS`, the waits of 40 s, 45 s and 60 s, and `github-stand-in.ts`'s `limitMs`.
- **`chain-run.ts#WAIT_MS`, 20 s**: the files of the layers `process` and `pty` share it, under their case limit of 20 s. The built-app file that reads it, `daemon-restart.test.ts`, kept it at this phase's commit, since the client took no bound from its caller (corrected in fix pass 1 of round 1, whose commit `7f6cc6e05` has the file pass `STATE_MS`).
- **`role-session.test.ts`'s five waits of 10 s for a daemon's message**: the file is of the layer `app`, but each of its cases runs only on a person's own login, which no run of this phase or of the hosted runner takes. `gaps.md` *Not done* names it.

### How *Scope* items 5 and 6 were built

- **Left to the build: the sign of a stage's or an unstage's answer** (`frame/plan.md` *Alternatives considered*). `answered-acts.ts` waits until no staging control of the Changes tab holds `aria-disabled="true"`, the mark `stage-controls.ts` sets at a press and the daemon's answer takes away before the tab draws its list anew (read).
- **Gap: the sign of a commit's answer.** G6 names the bar's sentence. In `new-inspection-view.test.ts`'s second commit, the bar still says the first commit until the daemon answers, so a sentence that reads "Committed" holds before the answer. The sign is the "Commit" button's `aria-disabled="true"`, which `commit-bar.ts` sets at the press and takes away at the answer, a commit or a refusal (read: `commit-bar.ts` lines 129 and 141). A press through `BuiltApp`'s presses returns once the page handled it, so the mark stands when `answered` is called. The cases still assert the bar's sentence once the answer came. The proofer reads the module.
- **`hand-git-view.test.ts#gitShows` went**, and each of its five calls became `answered` and one read of git. The case of Enter on a hunk waits for the stage's answer before it reads where the keyboard went. `new-inspection-view.test.ts#gitHolds` went the same way, and its second commit's wait for a sentence that names another commit became `answered` and an assertion that the head moved and the bar says it. `screenshots-views.ts`'s read of git for 10 s after the stage became `answered` and one read.
- **#653's case** waits, after "Cancel" and after Escape, until `keyboard-trail.ts#untilCloseDelivered` reads the trail's `closeAt`, and reads the keyboard once. The case whose fact is the report of a failed read keeps its one read.

### Other gaps filled, and an instruction declined

- **Gap: a case's own limit at the bound.** The files whose cases had a limit of 30 s, the bound itself, could not let a wait reach the bound and fail with its own message: the describes of `terminal-basics.test.ts`, `find-bar.test.ts`, `pane-links.test.ts`, `pane-menu.test.ts`, `pane-tabs.test.ts`, `menu-dialogs.test.ts`, `notification-click.test.ts`, `work-item-menu.test.ts` and `korean-input.test.ts`, and `role-bundle-app.test.ts`'s three cases. Each went to 60 s, the limit the other built-app files take. `keep-awake.test.ts`'s describe of the hold took 60 s too, since it had vitest's 5 s and its `until` now waits 30 s. Judged against H4, whose bound is the one a failed wait reports.
- **Declined: a short `ms` for the cases of the bound in `built-app-presses.test.ts`.** The prompt asked to pass those cases a short bound through the presses' `ms` and keep one case that reads `STATE_MS` as 30 000. A case that names its bound tests no default, and phase 2's mutants of a default of 5 s for `until`, `reload`, `click`, `key` and `type` would survive it. The cases now fake `Date` alone (`vi.useFakeTimers({ toFake: ["Date"] })`): `boundOf` calls the wait, sets the clock 1 ms short of `STATE_MS`, lets 1.5 s of real time pass and reads that the wait has not ended, then sets the clock to `STATE_MS` and reads the wait's failure, which names 30 s. The file took 21 s alone at full speed and 27 s slowed, against 72.6 s before (`alone-summary.txt`, executed), and the mutants below show the cases still pin each default.

### Seen red

- **Row A7**: `test_tmp_held_close.test.ts`, a copy of `terminal-basics.test.ts` as it stood at `ce5957b00` in which the dialog's next close event is held back a second from every listener of the page, failed "asks before a pane whose session is working closes, and closes it only on "Close pane"" with "the keyboard was not in the pane after Cancel; the keyboard is on button.close saying "×"; … the dialog's close event had not reached the page; a press reached the page", at a 1-minute load of 6.99 (`a7-red-old.txt`, `load-a7-red.txt`, executed). The same copy of the file as built passed the case (`a7-green-new.txt`, executed).
- **Row A6**: the files as they stood cannot be seen red, as the frame's judgment above states. `test_tmp_a6_hand.test.ts` and `test_tmp_a6_inspection.test.ts`, copies of the files as built with the 12 s hook around their commits, passed as the mutation's baseline, and each mutant of `answered-acts.ts` turned them red (*Mutation*). The failing lines of each mutant stand in `mutant-read-m1.txt`, `mutant-read-m2.txt` and `mutant-read-m3.txt`.
- **The cases of the bound** in `built-app-presses.test.ts` are shown red by the mutants of each default below.

### Mutation

Each call ran `agentic mutate <file> --cwd apps/desktop --timeout <s> --tests "env OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs <files> --bail 1"` with one `--replace` for each mutant, from the script `after.sh`, at `2ff964bcf`. `git hash-object` printed the same hash before and after each call (`hash-*-before.txt`, `hash-*-after.txt`, executed).

| File | Hash before and after | Cases | Mutants | Verdict |
|---|---|---|---|---|
| `apps/desktop/test/answered-acts.ts` | `ec133cfdcdb4e8e639a55350bdfcbb8c3d38ed7a` | `test_tmp_a6_hand.test.ts` and `test_tmp_a6_inspection.test.ts`, under the 12 s hook | no wait; the commit's sign inverted; the stage's sign reads `aria-disabled="false"` | 3 red of 3 (`mutate-answered.txt`) |
| `apps/desktop/test/keyboard-trail.ts` | `2f1ef2a0b89a841f3052c822a45de4b087e5a179` | `test_tmp_held_close.test.ts` | `untilCloseDelivered` waits for `true` | 1 red of 1, at the case's line "the dialog's close event had not reached the page" (`mutate-trail.txt`) |
| `apps/desktop/test/built-app.ts` | `d6a362ed3c6afcde1e56e2c81bf2bf2b11e80fcd` | `built-app-presses.test.ts -t waits` | the default of `reload`, `click` and `type` at 60 s; of `until` and `key` at 5 s | 5 red of 5 (`mutate-built-app.txt`) |

`agentic mutate` prints no failing line, so each mutant of `answered-acts.ts` was written again as a `test_tmp_` copy of the module, imported by copies of the two hooked probes, and run once without `--bail` (`make_mutant_reads.py`, executed):

- **No wait**: 4 cases failed. The reads of git after a stage failed with "expected [] to deeply equal [ '-line 2', '+line 2, changed' ]" and "expected '' to contain '+line 2, changed'", and the commit case failed at the bar's sentence on the line after `answered`, which the commit under the hook had not reached (`mutant-read-m1.txt`).
- **The commit's sign inverted**: 3 cases failed. `new-inspection-view`'s read of git after the second commit failed with "expected 'M  lines.txt\n' to be ''", `hand-git-view`'s commit case failed at the bar's sentence, and its lapse case failed at the wait itself, "the window never showed the daemon's answer to the commit the case pressed" (`mutant-read-m2.txt`).
- **The stage's sign reads `aria-disabled="false"`**: 3 cases failed, at the same reads of git after a stage as the first mutant (`mutant-read-m3.txt`). A stage is read too early at full speed and with no hook, so the stage's sign pins without a slowed `git add`.

The runs of the 60 s mutants of `built-app.ts` took 122 s to 128 s, past the file's case limit of 120 s, since the waits' clock stands at 30 s, and those of the 5 s mutants 3.8 s and 6.8 s (`mutate-built-app.txt`, executed); their failing lines were not printed and were not read.

### The runs of the phase

Each run of a built-app file ran in `apps/desktop` under `OWLERY_BACKGROUND=1 caffeinate -s -i` and took the launcher's turn, one at a time, after the 1-minute load stood under the machine's 10 cores. #67's crafter shared the machine.

- **Each changed built-app file alone, and each built-app file whose imports reach a changed helper**, at full speed and with `OWLERY_TEST_SLOW=1`: `terminal-basics`, `hand-git-view`, `new-inspection-view`, `built-app-presses`, `pane-links`, `inspection-sheet-view`, `approval-line`, `archive-earlier-daemon`, `daemon-restart`, `diff-view`, `find-bar`, `keep-awake`, `korean-input`, `machine-dialog`, `menu-dialogs`, `notification-click`, `pane-menu`, `pane-tabs`, `role-bundle-app`, `theme-controls`, `work-item-form`, `work-item-menu`, `built-app-navigation`, `work-item-form-choice`, `launch` and `memory`. Each of the 52 runs passed every case it ran, 393 s at full speed and 783 s slowed in all (`alone-summary.txt`, `alone/`, executed). `pane-links.test.ts` passed 9 of 9 slowed in 35 s and `inspection-sheet-view.test.ts` 6 of 6 slowed in 22 s, one run each.
- **`pnpm run typecheck`** in `apps/desktop` exited 0 at `2ff964bcf`'s tree, and `tsc --noEmit` again with the probes in the tree (executed).
- **The other layers' files of the listing**: `node apps/desktop/scripts/tests-reading.mjs` over the phase's 31 paths printed 48 files, the probe `test_tmp_held_close.test.ts` among them, 38 of the layer `app` and 9 of the others (`tests-reading.txt`, `non-app.txt`, executed). `node scripts/test-in-electron.mjs` over the 9, `built-app.test.ts`, `chain-gate.test.ts`, `citations.test.ts`, `daemon-client.test.ts`, `daemon-conversations.test.ts`, `daemon-panes-claude.test.ts`, `daemon-resume.test.ts`, `file-sizes.test.ts` and `gate.test.ts`, passed 135 cases in 54 s (`non-app-run.txt`, executed).
- **`node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`** printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines (executed).
- **The heavy command `screenshots`**: `OWLERY_SCREENSHOT_DIR=<scratch>/shots OWLERY_BACKGROUND=1 pnpm run screenshots` passed its one case in 104 s and wrote 118 shots (`screenshots-run.txt`, executed). The staged view's shot, `night-watch-light-staged.png`, shows the Staged list holding the hunk of `avatars.ts` (read). The work item commits no shot.
- **`OWLERY_BACKGROUND=1 pnpm run test:app`** at `2ff964bcf`, with every probe removed and only this phase's two records untracked, passed 38 files and 341 cases, 3 files and 11 cases skipped, in 151.8 s by vitest's duration, 152 s by the wall clock, at a 1-minute load of 2.92 (`test-app-full.txt`, `after2-loads.txt`, executed). Phase 2's last two runs took 167.9 s and 172.4 s.
- **`OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 pnpm run test:app`** right after passed the same 38 files and 341 cases in 327.4 s, 329 s by the wall clock, at a 1-minute load of 6.39 (`test-app-slow.txt`, executed). No case failed slowed. Slowed, the layer took 2.16 times its time at full speed. `line-comments-view.test.ts` took 108.4 s, past the layer's budget of 100 s a file, as in phase 2; this phase did not change it.
