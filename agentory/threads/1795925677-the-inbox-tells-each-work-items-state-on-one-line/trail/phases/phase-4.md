# Phase 4: 1795925677-the-inbox-tells-each-work-items-state-on-one-line

## What this phase found

**The run.** `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch>/phase-4/shots pnpm run screenshots` ran in `apps/desktop` at `a21dd3b4`, and again with the change to `apps/desktop/test/screenshots-views.ts` below, committed as `7669a389` with the shots (`executed`).

- **The first run stopped at the inbox's view and wrote only the summary.** The view waited for the line of the finished work item, "Add an export of the history", to say "Checks passed". That work item's inspection is cleared, and its pull request's checks passed, so H1's row 17 gives the line `cleared`, and its second row says "Cleared". The wait pinned the composition phase 2 removed (*Scope* item 8). It now waits for "Cleared", and its description names the cleared state over the pull request. This failed run is the red of that wait against the new window.
- **The second run took all 38 views in Night watch, Register and Desk, each dark and light: 228 shots.** It exited 0.
- **The run compares the drawing with conditions, not with earlier shots.** Each view waits until its conditions hold before it shoots, and fails where they never do. The inbox's view waits on the lines' words and marks, the summary's on its sentence opening "1 cleared, 1 inspection lapsed" and its first two lines' inspection places, and each work item's view on its own parts. No earlier shot is opened or compared, and none stands for this work item before this phase.

**The shots read against `## Rule changes` and `docs/design.md` *Principles*** (`read`, opened with the image reader):

- **`night-watch-dark-inbox`.** The inbox's sentence reads "7 need you, 1 inspection lapsed, 2 working, 1 cleared, 3 finished". The groups stand in H3's order, each with its heading and count:
  - "Needs you" 7, "Inspection lapsed" 1, "Working" 2, "Cleared" 1 and "Finished" 3.
  - The cleared line ends in the lit place, and the lapsed line in the parted place beside the mark of a wait.
  - The reviewed and the judged-direct lines stand under "Finished".
  - The sidebar's items of the cleared and the lapsed work item end in the inspection's place.
  - The keys under the preview say "⇧J ⇧K move to the next and the previous state".
- **`register-light-inbox`.** The same groups and places stand with Register's marks: the filled square of a wait on the lapsed line, and the checked box on the cleared one.
- **`night-watch-light-summary`.** It reads "1 cleared, 1 inspection lapsed, 2 need you, 1 working, 3 finished. 3 decisions made without asking.". Each change opens with its state, and the three lines asleep say "Asleep.".

**The views committed, by the `left to the build` row of `frame/plan.md` *Alternatives considered* on the views the change redraws beyond *Scope* item 10.** 28 files are under this work item's `screenshots/`:

- **The summary, the inbox and `narrowed`, in each theme's dark and light appearances (18).** These three hold every part the change redraws in a theme's own marks: the six groups, the sentences, the state marks, the sidebar's places and the keys' hint. Register and Desk draw a state's mark differently from Night watch, so each theme's drawing stands.
- **The views `finished`, `lapsed`, `reviewed`, `direct` and `judged-direct`, in Night watch's two appearances (10).** In these views the change redraws the state's heading at the view's head and the sidebar's places. The inbox and `narrowed` already show those places and marks in every theme.

**The other 33 views are not committed.** The sidebar's places of the cleared and the lapsed work item do redraw in every view that shows the sidebar, as round 2 noted. Each of those views draws the sidebar as the inbox's and `narrowed`'s shots show it, in every theme, and its own part is unchanged by this work. The bell's drawing is unchanged: in the scene it counts eight, the seven that need the person and the one lapsed. Its words are pinned by the cases of phase 2.

**Gaps for the framer, each a view of the screenshot run that `docs/design.md` *A pull request that changes the window carries its screenshots* names, so a rule change and not the build's.**

1. **The inbox's shot shows five of the six groups.** The scene holds a line in each of the six: the sentence counts 14 of the 17 lines, and the three that are not counted, "Sort the history by date", "Check the columns of the export" and "Fix a typo in the README", are asleep, as the summary's shot says. The "Asleep" group stands below the list's fold, so *Scope* item 10's "the inbox's shot shows a line under each of the six groups" holds for the scene but not for the shot. A scroll of the inbox's view, or a scene with fewer lines that wait, would show it.
2. **No view shows the history screen**, which now lists the cleared lines too, as round 2 noted. Phase 2's cases hold the history's lines in logic, and no shot holds them.

**Q2 of `frame/questions.md`** is answered by this run's measurement. The scene holds a line in each of the six groups: the finished work item stands under "Cleared", and the reviewed and judged-direct ones under "Finished". So Q2's default holds, and the scene is unchanged. Its `Status` cell is the orchestrator's to write. The inbox's shot shows five of the six groups, which is gap 1.

**The runs** (`executed`, at the tree of this phase's commit):
- `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/screenshots-views.ts` printed `test/citations.test.ts`, `test/file-sizes.test.ts` and `test/screenshots.test.ts`. They ran through `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`: 24 passed, and `test/screenshots.test.ts` skipped without `OWLERY_SCREENSHOTS`. The screenshot run above is that file's run with the variable set.
- `pnpm run typecheck` exited 0.

**`changelog.md`** gains the lines of phases 2, 3 and 4, as the last phase writes them.
