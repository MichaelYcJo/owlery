# Phase 5: 1797685001-the-daemon-names-a-case-that-fails-on-this-machine

## What this phase found

**The frame holds for this phase, as its correction row corrects it, with one departure that the screenshot run forced.** Before the app starts, the scene keeps two failed broad gate runs in the scene's shared git folder (`apps/desktop/test/screenshots-app.ts`). They stand on the finished work item's branch and on the shown one's, and each fails the one case `FAILING` of `apps/desktop/test/screenshots-scene.ts`. The suite's own writer `apps/desktop/scripts/kept-failures.mjs#keep` writes them, so they take the form the launcher writes. The message's first line names no folder, so the run's check of the folders a view draws passes. The scene's part stands in files the `screenshots` entry of `Check inputs` in `agentory/config.json` already selects, so the entry is unchanged (*Scope* item 9).

**The group is shown in the view `drafts`, and the run takes no view of its own for it.** This is a departure from *Scope* item 9 and from the `change` operations on the list of views in `## Rule changes`. The first run (`5a095bbb1`) took a view `failing`, which scrolled the group's head to the top of the inbox's list. The list cannot scroll past its end, and the group stands right above the drafts' group, so both views stopped at the list's end. In each appearance the shot of `failing` held the same bytes as the shot of `drafts`. The run refuses a run whose shots repeat bytes, and failed on `expected 178 to be 180`, at `apps/desktop/test/screenshots.test.ts` line 330. So the view `drafts` now also waits for the group's row, and holds the group's head and the drafts' group's first row in sight (`f5ec88508`). `docs/design.md` and `docs/design.ko.md` name that view "the inbox scrolled to its groups of the cases failing on this machine and of draft releases", and the added paragraph says that the view of the inbox scrolled to its group of draft releases shows the group above it. Judged against `docs/design.md` *A pull request that changes the window carries its screenshots*, which asks for a shot of each view a change touched, and the run's own refusal. The proofer reads the departure.

**The operations on the screenshots' rule leave out "Hide", as the correction row asks.** The added paragraph's "shows the row with its two buttons, and presses neither" is written "with the row and its one button, and does not press it", and the Korean edition's "단추 둘이 선 행을 보이고, 어느 단추도 누르지 않습니다" is written "행과 그 단추 하나를 보이며, 그 단추를 누르지 않습니다".

**A branch that does not fit after the sentence goes under it.** In the first run's shots each branch was cut to its first letter, "o…", since the sentence "Failed in the broad gates of 2 branches:" takes most of the row's width in the inbox's column beside the button. `apps/desktop/src/renderer/index.html` now wraps the row of the sentence and the branches, so each branch stands whole under the sentence and is cut only where it does not fit the row's width (`f5ec88508`). The design row *A case of the inbox that fails on this machine* says each part is cut with an ellipsis where it does not fit, and gives no one line to the sentence and the branches. Judged against that row. The proofer reads this choice.

**What the committed shots show** (read, from the PNG files of the second run). `night-watch-dark-drafts.png` and `night-watch-light-drafts.png` show the inbox's list scrolled to its end:

- The group "Failing on this machine" with the count 1, after the group "Asleep" and before "Draft releases 4".
- The row's name "the uploads > retries a failed upload ..." cut with an ellipsis. Its age reads "2 h" in the dark shot and "2 h 1 min" in the light one.
- `apps/web/test/uploads.test.ts` in the monospaced face, and "project".
- "Failed in the broad gates of 2 branches:", with `owlery/fix-the-login-redirect` and `owlery/add-an-export-of-the-history` each whole on a line under it. The branches take the monospaced face of the rule `.branch` of `apps/desktop/src/renderer/index.html`, which the row's own rule leaves; the design row names their size and ink, and no face.
- The message line "AssertionError: expected 'failed' to be ..." cut.
- "Copy issue" at the row's end, in the form *A button*, unpressed.

The run takes the theme a first run opens in, Night watch, in its two appearances. The row is drawn with tokens alone, so no other theme draws its form differently. The inbox's own shot does not reach the group, which stands below its first screen, so it is not committed.

**`user-flow.md` is not drawn in this phase.** `frame/design.md` `## User flow` says the work owes it. The plugin's `skills/code-review/orchestration.md` has the builder draw it once the rounds end, in a commit of its own, so this phase leaves it to that step.

No unit that adds behaviour stands in this phase's change under `apps/desktop/src/`. The stylesheet's wrap is seen in the shots above, and the scene and the view are the run's own code. So no `agentic mutate` run was taken. The first run's failure above showed the view `drafts`'s new wait was reached. That wait is the condition the second run passed.

The runs of the phase, each in `apps/desktop`:

- `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots` at `5a095bbb1` wrote 180 shots and failed, as above. `<scratch>` is the crafter's scratch folder of this phase.
- `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots-2 pnpm run screenshots` at `f5ec88508` printed `178 screenshots in <scratch>/shots-2` and `Tests  1 passed (1)`, and exited 0, after 923 s of waiting for the machine's slots. No other run of this worktree ran beside either.
- `node scripts/tests-reading.mjs` over the 8 paths `de4e51e36..f5ec88508` changed printed 7 test files. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over them printed `Test Files  6 passed | 1 skipped (7)` and exited 0; the one skipped is `test/screenshots.test.ts`, which runs only under `pnpm run screenshots`, as the run above took it.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/failing-cases-view.test.ts` printed `Tests  2 passed (2)` over the wrapped branches.
- `pnpm run typecheck` exited 0.
- `agentory/config.json` declares no `Fast checks` key, so no fast check ran.
