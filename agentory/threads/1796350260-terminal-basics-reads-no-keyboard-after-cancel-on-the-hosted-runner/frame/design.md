# Design: terminal-basics reads no keyboard after Cancel on the hosted runner

## Grounding

The tree as read at `d53f585e`, the routing commit on `6cfd2936`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits* | A case waits on a state it can read, and a one-time read is right where the fact is about time. The case's fact after Cancel is that the keyboard is back at once, so its read stays one read (`frame/plan.md` *Alternatives considered*, the row on `app.until`). |
| `docs/testing.md` *`check` on GitHub* | A case holds on GitHub's runner as it holds on the owner's Mac. The section says `check` is the one run on the runner and that it starts once the pull request opens, after the inspection. This work reads the runner before the inspection through a draft pull request, so `## Rule changes` adds that practice to the section. |
| `docs/testing.md` *The runs of a work item* | The commands of each phase's *Verified by* cell in `frame/plan.md`. A phase that changes what the built app is built from runs the built-app files in one batch at its end. |
| `docs/design.md` *Components and their states*, the row of the close dialog of panes | It states that "Cancel" and Escape close nothing, and nothing about where the keyboard goes. `## Rule changes` adds where it goes, which the case pins (*Scope* items 2 and 5). |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own: the keyboard trail of *Scope* item 1. |
| `CLAUDE.md` *Work items across sessions and machines* | The orchestrator pushes the branch after every step, and a push to a branch with no pull request starts no `check.yml`. So the runner reads this work item's head only through a pull request (H2). |

Facts the plan stands on:

1. **The close dialog of panes gives the pane the keyboard at its `close` event alone** (read). In `apps/desktop/src/renderer/tabs.ts`, `initTabs` wires "Cancel" to close the dialog and nothing else. The dialog's `close` listener focuses the terminal of the pane in front. Unlike the listeners of the two other dialogs in that file, it has no guard for a dialog that opened again.
2. **The page delivers a dialog's `close` event at the next frame after the close, and frames lag on the hosted runner** (read, as #672 measured it). The docstring of `holdCloseUntilSent` in `apps/desktop/test/terminal-pane.ts` states it. This framer did not run it.
3. **The class of dialogs whose `close` listener moves the keyboard to a pane** (executed: `grep -rn 'addEventListener("close"' apps/desktop/src/renderer`; read: each listener it printed). Three listeners move it, each in `apps/desktop/src/renderer/tabs.ts`: the close dialog of panes, the dialog that changes a pane's account, and the rename dialog of a pane. The listeners of `app-settings.ts`, `work-item-dialogs.ts`, `form.ts` and `records.ts` forget their dialog's state and move no keyboard. The listener in `renderer.ts` is a WebSocket's.
4. **The failed read is one read of the keyboard, 500 ms after the press of "Cancel"** (read). It is in the case "asks before a pane whose session is working closes, and closes it only on "Close pane"" of `apps/desktop/test/terminal-basics.test.ts`. The case's read after Escape reads no keyboard. Its last read, after "Close pane", waits with `app.until`.
5. **A failed `expect` on what `evaluate` returned says nothing of where the keyboard was** (read). In `apps/desktop/test/built-app.ts`, the note of a missed click and the note of a page that loaded anew reach only a failed `until` and a failed `evaluate`. The job log of run 47246215086, attempt 3, holds only `expected false to be true` at the read (executed: `gh run view 47246215086 --job 144757956634 --log-failed`).
6. **The harness emulates the window's focus and records whether the window had it at the start** (read). `startApp` in `apps/desktop/test/terminal-pane.ts` turns on `Emulation.setFocusEmulationEnabled`. `BuiltApp.start` in `apps/desktop/test/built-app.ts` keeps `document.hasFocus()` from before that, as `focusedAtStart`.
7. **`app.click` sends a press and a release of the mouse at the element's middle through the debugging port** (read, `apps/desktop/test/built-app.ts`). The click on "Cancel" is a person's click, and so it can move the keyboard as a person's click does.
8. **`check.yml` starts from a pull request's events alone, and a draft starts it** (read, `.github/workflows/check.yml`). Its trigger is `pull_request` into `main` and `release/**`, with no list of types and no condition on a draft, and it has no `workflow_dispatch`. A newer push cancels the run still in progress for the same pull request. `.github/workflows/owlery-inspection.yml` asks a cleared inspection of a ready pull request alone.
9. **The case fails on the runner on branches that change no terminal code, at a rate a run of ten passes by chance** (executed: `gh run list --workflow check.yml --limit 80`, then each attempt's `app` job and each failed job's log through `gh api`). Of the 67 hosted `app` jobs that ran to an end among the `check.yml` runs created from 2026-12-02T07:07Z to 2026-12-04T01:45Z, this case failed in 8. Of the 24 that started on 2026-12-03 or later, it failed in 5: run 47005889508 (PR #704), run 47124052506 (#566's branch) and the three attempts of run 47246215086 (PR #803). Release v0.3.4's run 47143635425 passed it in both attempts. Ten jobs in a row pass by chance with a probability of about 0.28 at 8 in 67 and about 0.09 at 5 in 24.
10. **The same build passed the file three runs in three on a local machine** (unverified: the owner's comment on #653 of 2026-12-04 states it; nobody of this frame ran it). Phase 1's local runs answer it again.
11. **No file this work changes stands near the bound on a file's size** (executed: `wc -l`). `apps/desktop/src/renderer/tabs.ts` holds 293 lines, `apps/desktop/test/terminal-basics.test.ts` 574 and `apps/desktop/test/terminal-pane.ts` 403. `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000 (read).

## What the daemon could do beyond the issue

- **Count each case's failures on the runner across every pull request.** The daemon sees each check result on the machine. It could keep, per built-app case, the hosted `app` jobs it failed and passed, and name a case whose rate rises, with the runs, as fact 9's probe did by hand. It is not cheap, and it is outside this issue's scope: the orchestrator files it.
- **Tie a failed `app` job to the open issue of the case that failed.** The owner commented the same failure on #653 by hand three times on 2026-12-04. The daemon could match the failed case's title to an open issue and add the run to it. It is outside this issue's scope: the orchestrator files it.
- **Take the count of ten hosted jobs itself.** The daemon could rerun a pull request's `app` job and keep the count of *Scope* item 6 as a record. It is outside this issue's scope, and the orchestrator takes the count by hand here.

## Scope

In:

1. **The keyboard trail, in a module of its own, `apps/desktop/test/keyboard-trail.ts`.** A case installs it in the page before a press, and it records there what moves the keyboard after the press, with no effect on what it records. At a failed read of the keyboard it gives the report of H1. Results: S1 and S2.
2. **The case's reads of the keyboard after "Cancel" and after Escape**, in the case named by fact 4. Each is one read, and each failure carries the trail's report (H1). The read after Escape is new. Results: S1 and S4.
3. **The cause, named from a hosted run.** Phase 2's record names which cause the trail of a failed hosted run shows (S3). This is the first line of the issue's *Done when*.
4. **The fix where the cause is that the keyboard waits for the `close` event (cause A).** In `apps/desktop/src/renderer/tabs.ts`, each dialog of fact 3's class gives the keyboard back to the pane in front at its close, and does not wait for the delivery of its `close` event. A `close` event delivered after the dialog opened again moves no keyboard. Results: S4, S5 and S6. Where the trail shows another cause, this item is reframed (`frame/plan.md` *Alternatives considered*, the row on a cause other than A).
5. **Cases that show item 4 on the owner's Mac.** Each holds the dialog's `close` event back from the page, as `holdCloseUntilSent` in `apps/desktop/test/terminal-pane.ts` does, and reads the keyboard after the close. Results: S4, S5 and S6.
6. **Ten hosted `app` jobs in a row that pass the case**, counted as `frame/plan.md` *Alternatives considered* states. The orchestrator takes them. Result: S7.

Out, and why:

- **A wait with `app.until` in place of the one read.** It would pass where the keyboard comes late, which a person who types at once after "Cancel" meets as lost keys (`frame/plan.md` *Alternatives considered*).
- **The other reads of the keyboard that are one read.** `git grep` prints them in `find-bar.test.ts`, `pane-links.test.ts`, `pane-menu.test.ts` and `terminal-basics.test.ts` (executed). Those this frame opened, in `terminal-basics.test.ts` and `pane-menu.test.ts`, follow a drop or a press of a menu's item, and no dialog's close. The others were not opened. They join the class only where phase 2's cause reaches them, which the fold of item 4 would state.
- **The dialogs whose `close` listener moves no keyboard** (fact 3). The cause does not reach them.
- **The other failures of fact 9's probe**, in `pane-links.test.ts`, `built-app-navigation.test.ts`, `menu-dialogs.test.ts`, `korean-input.test.ts` and the Settings case of `terminal-basics.test.ts`. They are other cases with other causes. The orchestrator files or finds an issue for each.
- **A change to `.github/workflows/check.yml`.** The draft pull request of H2 reads the runner with the workflow as it stands.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The report at a failed read | Given the trail installed before the press of "Cancel", or of Escape, in the case of fact 4. When the read of the keyboard after it fails. Then the failure's message holds each field of H1. | Phase 1's local run with the dialog's `close` event held back, before item 4's fix: the read fails, and its message is read for each field |
| S2. The trail changes nothing it records | Given the trail installed. Then it requests no animation frame, moves no keyboard, dispatches no event and holds back no event, and the case passes where it passes without the trail. | The proofer reads the module. The file passes on the owner's Mac with the trail |
| S3. The cause on the runner | Given the draft pull request of H2, at phase 1's head. When a hosted `app` job fails the case at a read the trail covers. Then phase 2's record names the cause from that job's report, with the run, the attempt and the job. | The orchestrator's hosted runs (H2), and phase 2's record |
| S4. Cancel and Escape leave the keyboard on the pane at once | Given the close dialog of panes open over a working pane, and the page's delivery of the dialog's `close` event held back. When "Cancel" is pressed, or Escape. Then the first read after the press finds the keyboard on the pane in front, before the held event is delivered, and no pane is closed. | A built-app case per press, shown red before item 4's fix |
| S5. The two other dialogs of the class | Given the dialog that changes a pane's account, or the rename dialog of a pane, open, and its `close` event held back. When it closes by "Cancel", by Escape or at the daemon's `done`. Then the first read after the close finds the keyboard on the pane in front. | A built-app case per dialog, shown red before item 4's fix |
| S6. A late `close` event after the dialog opened again | Given a dialog of the class closed, its `close` event held back, and the same dialog opened again. When the held event is delivered. Then the keyboard stays where the open dialog put it, and the dialog stays open. | A built-app case for the close dialog of panes, shown red before item 4's fix |
| S7. The runner, after the fix | Given item 4's fix at one head of the draft pull request. When the hosted `app` job runs, and is run again. Then ten jobs in a row pass the case. | The orchestrator's hosted runs, counted as `frame/plan.md` *Alternatives considered* states |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The trail's report at a failed read of the keyboard, in the failure's message, one field each: the element that holds the keyboard at the read, named as `app.click` names an element it missed (its tag, its id, its classes and its first words); `document.hasFocus()` and `document.visibilityState` at the read; `focusedAtStart` of the harness; whether the dialog's `close` event reached the page by the read, and the milliseconds from the press's `click` to it; and each `focusin` and `focusout` since the press, in order, with its element named the same way and its milliseconds from the press's `click`. A field the page cannot answer says so, and none is left out. | Phase 2, which names the cause from it (S3); the orchestrator, which decides from phase 2's record whether item 4 holds or a fold is owed; a person who reads a hosted job's log |
| H2 | The hosted runs. After phase 1's commit is pushed, the orchestrator opens a draft pull request from the work item's branch into the release branch. It reruns that pull request's `app` job until a job fails the case or twenty jobs at phase 1's head have passed it. It writes each job it took as the close of the row of `gaps.md` *Not verified* that phase 1 opens for S3: the run, the attempt, the job, the head, and whether the case passed. The same pull request is the work item's pull request at the inspection. | Phase 2, which reads the failed job's log with `gh run view <run> --job <job> --log-failed`; the orchestrator, for S7's count |

## Rule changes

- add
  file: docs/testing.md
  section: `check` on GitHub
  to: **A case that fails on GitHub's runner and passes on the owner's Mac is read on the runner before the inspection, through a draft pull request into the branch its work item merges into, which the orchestrator opens and whose `app` job it runs again.** `check.yml` starts from a pull request's events alone, and a draft starts it, so a draft is how a work item's head runs on the runner before its pull request is ready. The case's failure names what it read, so that one failed job names the cause. The draft becomes the work item's pull request at the inspection. On 2026-12-04 the case of issue #653 that reads the keyboard after "Cancel" had failed 8 of 67 hosted `app` jobs since 2026-12-02, and passed on the owner's Mac.
- add
  file: docs/testing.ko.md
  section: GitHub의 `check`
  to: **GitHub의 러너에서 실패하고 소유자의 Mac에서는 통과하는 테스트는 검수 전에 러너에서 읽습니다. 작업이 합쳐질 브랜치로 향하는 초안 PR을 orchestrator가 열고, 그 PR의 `app` 작업을 다시 돌립니다.** `check.yml`은 PR의 이벤트로만 시작하고 초안도 그것을 시작하므로, 작업의 머리 커밋이 PR이 준비되기 전에 러너에서 도는 길은 초안입니다. 테스트의 실패는 자기가 읽은 것을 밝히므로, 실패한 작업 하나가 원인을 밝힙니다. 초안은 검수 때 그 작업의 PR이 됩니다. 2026-12-04에 이슈 #653의 테스트, 곧 "Cancel" 뒤에 키보드를 읽는 테스트는 2026-12-02 이후 GitHub에서 끝까지 돈 `app` 작업 67개 가운데 8개에서 실패했고, 소유자의 Mac에서는 통과했습니다.
- change
  file: docs/design.md
  section: Components and their states
  from: "Cancel" and Escape close nothing.
  to: "Cancel" and Escape close nothing, and the keyboard is back on the pane in front as the dialog closes.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: "Cancel"과 Escape는 아무것도 닫지 않습니다.
  to: "Cancel"과 Escape는 아무것도 닫지 않고, 대화 상자가 닫히는 그때 키보드는 앞에 놓인 칸으로 돌아갑니다.

## Removes

- nothing
  why: The work adds a trail, reads and a return of the keyboard, and takes nothing out of the tree. Whether the `close` listener of a dialog of the class keeps its own call beside the new return is the build's, under S6.

Framed 2026-12-04 by framer, before the build.
