# Phase 5: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

## What this phase found

### The frame, judged before the build

The frame was read at `c8b9f10a`. `test/built-app.ts#click` and `#missedPress`, `test/work-item-form.test.ts#create` and `#howFar`, and `renderer.ts#createWorkItem`, which disables Create as it sends, stand where `frame/plan.md` *Technical context* names them, at lines that #53's merge moved (read). Two statements do not hold at HEAD.

- **The unit-layer files that read `test/built-app.ts` are six, not four.** `frame/plan.md` *Phases* row 5 names `built-app.test.ts`, `chain-gate.test.ts`, `daemon-client.test.ts` and `gate.test.ts` from `git grep -l 'from "./built-app"' -- test`. At `c8b9f10a` that search also prints `daemon-word.test.ts`, which phase 2 made import `untilGone` (`trail/phases/phase-2.md` says so). `layers.test.ts` reads the harness too: its fixture file imports `buildApp` from it (`test/layers.test.ts:82`, read). The phase ran all six.
- **The runs under load ran the file alone, not beside two other built-app files.** The plan's row asks for three built-app files at once. The crafter's spawn has each built-app file run alone, and a spawn that narrows the scope is followed (contract rule 3). `gaps.md` *Not verified* names the run of three at once for the orchestrator.

### What the build settled

- **The press record notes the release and the click.** `BuiltApp#click` listens in the capture phase for the first `pointerdown`, the first `pointerup` after it and the first `click` after that. The record holds whether the release landed on the element aimed at, or on what, and whether a click reached that element. `missedPress` says nothing where the click reached the element. A miss message that names no click therefore means the last click clicked its element, and `until`'s docstring says so. Judged against `frame/design.md` *Scope* item 5.
- **`create`'s miss names Create's state and the status line.** "Create is disabled" means the page sent the creation and no refusal came. "Create is enabled" with nothing under the form means no creation was sent. The status line shows the daemon's state where no refusal of another request stands in it, for example "Daemon running, no agent".

### The forced miss, and the mutations

The probe `test_tmp_forced_miss.test.ts`, a copy of the form's file kept under the crafter's scratch, moved Create 300 px down at its `pointerdown`. Its first creation missed with this message (executed):

> the window never showed the view of the work item cosmic-plover; the last click aimed at #work-item-create and its press arrived on it, its release landed on div.row.end saying "Cancel Create", and no click reached it; the form says: nothing; Create is enabled; the status line says: Daemon running, no agent; gh was asked to read no issue, and the worktree …/worktrees/project/cosmic-plover does not stand

The probe `test_tmp_forced_miss_2.test.ts` asserted the whole message of two forced misses: the one above, and a creation that was sent and was waited for under another name, which names no click and says "Create is disabled". It ran with `-t 'offers a generated name|forced miss probe'`. Each `agentic mutate` run was red at `a61e7c09` (executed):

| Mutation | What failed |
|---|---|
| `press.clicked = aimed(event.target);` replaced by `press.clicked = true;` | the first message named no click |
| the release's target is never noted | the first message said "its release arrived on it too" |
| `missedPress`'s sentence for a press with no click returns `""` | the first message named no click |
| in the probe's copy of `create`, Create reads "enabled" whatever its state | the second message said "Create is enabled" |
| in the probe's copy of `create`, the status line reads `"nothing"` | the first message said "the status line says: nothing" |

The last two mutations break the probe's copy of `create`, whose text is the committed one. No committed case pins these words, as `frame/design.md` *User scenarios & acceptance* decided, and `gaps.md` *Not done* says so. The first baseline of the last mutation failed: its second creation passed the case's 60 s bound. That run fell in a sleep of the Mac, as the next section shows.

### The Mac slept through many of the runs

The owner's Mac was in clamshell mode, with the lid closed on AC power. It slept for 1 to 10 minutes after each 44 s or so awake, except while a process held an assertion against system sleep. Every failure of the runs below that were made without `caffeinate` falls inside a sleep that `pmset -g log` lists (executed). The first run of the unit-layer files met the sleep from 05:53:16 to 05:54:30, the runs of the form file the sleeps from 06:12:51 to 06:17:56, from 06:19:28 to 06:24:57 and from 06:28:54 to 06:32:48, and the base's runs those from 07:00:40 to 07:05:42 and from 07:06:26 to 07:07:15. A case whose bound passed during a sleep failed by the vitest timeout, and the cases after it failed on the time that had gone by. So those runs measure the sleep and not the code. The runs that count were made under `caffeinate -s -i`, which holds the Mac awake, and `pmset -g log` lists no sleep during them (executed).

The runs without `caffeinate`, for the record. With 10 busy processes, the first run's `beforeAll` passed its 120 s bound at a load of 158, and the runs were stopped. With 4 busy processes at `a61e7c09`, runs 1, 3, 5, 6 and 7 of 9 passed. Runs 2, 4 and 8 failed by a timeout inside a sleep. Run 9 was stopped after 24 minutes that spanned two sleeps. With 4 busy processes at `c8b9f10a`, run 1 failed by a timeout, and run 2 failed with the shape of #440 in "creates while the fetch is under way". Both fell inside sleeps, and run 3 was stopped. Twice the crafter read the page of a running app through its debugging port, at 06:18 and at 06:33, and both runs had other failures anyway.

### #440's cause, shown

With `caffeinate -s -i`, 8 busy `yes` processes and the lock held, `work-item-form.test.ts` ran 5 times at `a61e7c09`. Runs 2, 3 and 5 failed in "lists the open issues once the Issue field has the focus …" (load 15 to 25, executed), each with this message:

> the window never showed the view of the work item The login redirect drops the query string; the last click aimed at #work-item-create and its press arrived on it, its release landed on dialog#work-item-dialog saying "New work item Repository folder Browse…", and no click reached it; the form says: nothing; Create is enabled; the status line says: Daemon running, no agent; gh was asked to read no issue, and the worktree …/the-login-redirect-drops-the-query-strin does not stand

From "the form says" on, this is the runner's miss of #440 (`frame/design.md` *What each cause is*, #440). The new words answer `frame/questions.md` Q2: the press arrived on Create, the release landed on the dialog, no click came, and so no creation was sent. That is the first of the three readings the frame left standing.

The probe `test_tmp_layout_probe.test.ts`, under the crafter's scratch, recorded Create's box and every change of the page between the press and the release. Its second run under the same load missed and recorded this (executed). Create stood at y 767 at the press and at y 753 at the release. The focus was in `input#work-item-issue` when the press arrived. Between the two events the Issue field drew again: its list, its picks and `span.says`, whose text became empty.

So the cause is the field's sentence. At the case's start the repository has no records place, and the field says `ISSUE_NEEDS_RECORDS` once it has the focus. The case then commits the records place, and the daemon lists it at its next pass. The field drew itself only at its own events and at the answers to its own requests, so the sentence stood after the lists had made it false. The press of Create blurred the field, the blur's draw took the sentence away, and the form, a line shorter, moved Create 14 px up before the release. Chromium sends a click only where the press and the release fall on the same element. A person's press meets the same thing: the blur comes at the press, and the release comes after the move. On a quick machine the daemon's lists come before the field's last draw, so the sentence was already gone.

### The fix

`renderer.ts#drawLists` now draws the field again (`IssueField#redraw`) while the form is open, so what the field says follows the lists. `drawLists` runs through the window's hold on draws (`press.ts`), so a list that comes during a press is drawn after the release, as `docs/architecture.md` *A press in the window outlasts the lists the daemon sends* asks for each dialog that names what the daemon lists. This was judged against `frame/design.md` *Scope* item 5, "Where the cause shows, the crafter fixes it in phase 5". It is a fix in the window's source, which the frame's *Removes* and *Data & interfaces* did not foresee.

The case of a creation from an issue was changed to hold the fix, and it was run before the fix was written. It opens the form, gives the field the focus, and waits for the list and for `ISSUE_NEEDS_RECORDS` under the field. Then it commits the records place, which it committed before opening the form until now. Then it waits for the field to say nothing while the field keeps the focus. Seen red at `a61e7c09` with the changed case, under `caffeinate -s -i` and the lock (executed): "the window never showed the field saying nothing once the daemon lists the records place, the field keeping the focus". The two later cases that read its work item failed after it. At `bef7daa4`, `agentic mutate src/renderer/renderer.ts --replace '  if (workItemDialog.open) issues.redraw();' '' --tests "caffeinate -s -i <scratch>/locked-settle.sh env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts"` was red with the same message (executed). The one line removed is the one call of `IssueField#redraw`, so the run reaches both units.

The fixed tree under load: 10 runs of `work-item-form.test.ts` with `caffeinate -s -i`, 8 busy processes and the lock, 08:13:00 to 08:17:43, at a load of 5 to 15. All 10 passed, 19 cases each (executed). Before the fix, the same load gave 3 misses in 5 runs.

### The runs of the phase

- The six unit-layer files that read `test/built-app.ts`, `node scripts/test-in-electron.mjs test/built-app.test.ts test/chain-gate.test.ts test/daemon-client.test.ts test/daemon-word.test.ts test/gate.test.ts test/layers.test.ts`, under `caffeinate -s -i` and the lock, at `a61e7c09`: 6 files, 132 cases passed in 48.1 s, load 27.8 before and 20.8 after (executed). The two runs before it, without `caffeinate`, failed in `chain-gate.test.ts` and `daemon-word.test.ts` inside sleeps. Those files import only `alive`, `untilGone` and `endWithHelpers` from the harness, and the phase changed none of them (read).
- `test/themes.test.ts`, a `logic` file that reads every module of `src/renderer/` (`test/themes.test.ts:394`, read), at `bef7daa4`, under `caffeinate -s -i` and the lock: 17 cases passed (executed). No other test file of the unit layers reads `renderer.ts` or `issue-field.ts`: `git grep -l 'src/renderer\|renderer/' -- 'test/*.test.ts'` lists the others as files of the layer `app` or as readers of `view.ts`, `press.ts`, `notifier.ts`, `refresh.ts` or `themes.css` (read). The fix's built-app run is the form's file, above.
- The changed files typechecked with `tsc --noEmit` and the compiler options of `apps/desktop/tsconfig.json` on the command line: `test/built-app.ts`, `test/work-item-form.test.ts`, `src/renderer/renderer.ts` and `src/renderer/issue-field.ts`, exit 0 (executed). The repository configures no linter or formatter.
- `OWLERY_BACKGROUND=1 pnpm run test:app` was not run. `gaps.md` *Not verified* names it.

### What it leaves for #440

The cause shows in the local runs, and the fix holds there. The frame's Q2 default, a pull request that references #440 and does not close it, assumed that no cause would show. #440's *Done when* also asks for ten runner runs in a row (`frame/questions.md` Q5), and only the pull request's `check` makes them. The orchestrator writes Q2's Status cell, and decides whether the pull request closes #440.
