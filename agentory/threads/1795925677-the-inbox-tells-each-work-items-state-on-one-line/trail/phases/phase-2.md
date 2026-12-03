# Phase 2: 1795925677-the-inbox-tells-each-work-items-state-on-one-line

## What this phase found

**The folded frame held at `0d42cc87`, and the build took it as written.** Before building, the crafter read phase 2's *Delivers* and *Verified by* cells as the fold `f2e59a3d` wrote them, the `## Removes` rows of `apps/desktop/src/renderer/view/line.ts`, and each reader of the window's composition the frame's *Grounding* names (`read`). The phase's code is commit `b3ec9896`, and three commits of cases follow it, `3991f2c5`, `bd90c71e` and `db979b3e`.

**How the window reads the state.** `apps/desktop/src/renderer/view/line.ts#inboxLine` takes the state the daemon sent, and the rule's where the work item carries none, through `apps/desktop/src/shared/line-state.ts#lineStateOf`, which this phase adds. The line carries the state, the row that gave it (`why`) and the state's time (`since`). Every part of the window that counted a line's age from `lineSince` reads `since`: the inbox's lines and preview, the sidebar's items, the summary's lines and a view's head and strip. `Entry` no longer carries the request's wait, since the rule reads the request itself. `inboxLine`'s fourth argument is the work items beside the line, where it was the request's wait.

**The second row follows the row.** `lineText` takes the line and reads its `why`. Each row keeps the words the window said for it before: the question, the batch, the stopped chain's sentence, the taken commit's sentence, then the machine's wait, the stage, the framing, the lapsed and the cleared inspection, `reviewedLine`'s words and the pull request's words. Every other row, a row this build has no words for among them, says what the line's pane says, through the private `paneText`. So a later daemon's row reaches no lookup that gives nothing, as round 1's finding 1 asks of a window reader.

**A pull request's state is read once, as the fold states.** `apps/desktop/src/shared/line-state.ts#pullRequestRow` gives a pull request's state and row, and the rule's rows 13 to 16 and 18 read it. `pullRequestSays` keeps the words alone. `pullRequestNotifications` reads the line's row through `lineStateOf`. It raises a notification where that row is one of `BRANCH_ROWS`, which are rows 13 to 18 (`checks`, `check`, `merged`, `closed`, `cleared`, `pull-request`), for a work item with a pull request. The state the pull request gives must be waiting or finished and must differ from what the earlier pull request gave, and the notification says that state's heading. `saysMoreThanTheBranch`, `pullRequestLine`, `inspectionLine`, `branchLine` and `lineSince` are gone. The census of `frame/plan.md` phase 2's *Verified by* cell prints nothing at `bd90c71e`, and at `fab41a5b` it counts 6 lines in `apps/desktop/src/renderer/view/line.ts`, so it can fail (`executed`). `git grep -n -E "lineSince|pullRequestLine|branchLine|inspectionLine" -- . ':!agentory/threads/'` prints nothing (`executed`).

**The marks.** `apps/desktop/src/renderer/shared.ts#stateClass` maps "Inspection lapsed" to the class of a work item that needs the person, and "Cleared" to the finished class. The icon's words are the state's heading. A sidebar's item ends in the inspection's place, `markPlace("line", …)`, where its line is cleared or lapsed. No token, mark or colour is added.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- *How the filter holds the two groups the bell's press shows, and the words of its mark.* The filter gains the value `signal`, which `apps/desktop/src/renderer/view/lists.ts#BELL_CHOICE` names "Needs you and Inspection lapsed". It is no choice of `filterChoices`, so the filter still offers All, the six headings and the decisions. Each filter's control holds it as a hidden option (`shared.ts#filterOptions`), so the control shows its label while the bell's press has chosen it. The control's mark says "Showing: Needs you and Inspection lapsed".
- *The further places outside the policy root that state, call or pin today's composition.* They were found by the typecheck after the composition went, and by running the files phase 2's *Verified by* cell names, which listed each case the change failed. The cases repointed at the line's reading are those of `apps/desktop/test/view-line.test.ts`, `view-inspection.test.ts`, `view-questions.test.ts`, `view-decisions.test.ts`, `view-machine.test.ts`, `view-summary.test.ts`, `view-approval-line.test.ts` and `view-lists.test.ts`. `apps/desktop/test/view-fixtures.ts` gains `lineAge` and `secondRow`, which read a line's age and second row as the window does where the daemon sent no state. `apps/desktop/src/renderer/view/summary.ts#inspectionSinceLook` cited `branchLine`, and now cites the rule's rows 12 and 15.

**Where H1 changes what a case pinned.** Each change below is a row of H1, and the case now pins H1:

- A lapsed inspection's line is `lapsed`, where it was waiting.
- A cleared inspection's line is `cleared`, where it was finished. A cleared inspection over an open pull request whose checks passed now says "Cleared" (row 17 before row 18), where it said "Checks passed".
- A head that owes `reviewed` is `finished`, where it took its pane's state.
- A request still being framed is `working` (row 10), where it took the rest's state.
- A chain between two stages takes the pane's time where a pane stands (row 8), where it gave none for a pane that finished.

**Words a person reads that changed, each pinned (contract rule 14).**

- The bell counts the lines that need the person and those whose inspection lapsed. It says both counts, as in "1 needs you, 2 inspections lapsed. Show them alone." Where it counts none, it says "Show the work items that need you or whose inspection lapsed alone." `bellSays(waiting, lapsed)` holds the words. `view-summary.test.ts` and `notification-click.test.ts` pin them, and `inspection-sheet-view.test.ts` pins the count of a lapsed line.
- A change's sentence in the summary opens with "Inspection lapsed." or "Cleared." for those states. Phase 3 owns the summary's sentences. Its first control still treats a lapsed line as one that needs the person, as before.

**The summary's comparison with the look** reads each side through `inboxLine`. A look this build recorded carries the state the lists carried, which that side now reads. A look an earlier build wrote is read through the rule. Phase 3 changes this comparison (H2, *Scope* item 6).

**Each guard was seen red against a mutant (contract rule 15)** (`executed`, through `agentic mutate`):

- `src/shared/line-state.ts`: 7 mutants, all red. Six of them break the pull request's reading and its two calls in the rule. The seventh reads the rule over the sent state, and it failed every case of `test/view-line-state.test.ts`.
- `src/renderer/view/line.ts`: 15 mutants, all red. They covered the groups' order, the plural "inspections lapsed", two headings, and each row's words in `lineText`, the fallback for an unknown row among them. Each case the key mutants failed was read from a run of that mutant alone.
- `src/renderer/view/lists.ts`: 4 mutants (the bell's filter, the history's cleared lines, the bell's label, the label's lookup), all red. `src/renderer/view/notifications.ts`: 3 mutants, all red. `src/renderer/view/summary.ts`: 3 mutants, all red.
  - The summary's first control, with the lapsed line taken out, first survived. Its cases still built lapsed lines with the state `waiting`. `3991f2c5` repoints them at `lapsed`, and the mutant then failed "opens the first work item that waits for another reason".
- On the built app, `src/renderer/shared.ts#stateClass` (2 mutants) and the sidebar's inspection place and bell count (2 mutants) went red against the new case of `test/inspection-sheet-view.test.ts`. The bell's press choosing `waiting` went red against `test/notification-click.test.ts`'s bell case.

**The bell's app case met the form an earlier case left open.** Its press landed on the dialog of a new work item, which the case after it used to close. The bell's case now closes it, and the case after it no longer does (`bd90c71e`).

**The runs.** `node apps/desktop/scripts/tests-reading.mjs` over the paths changed since `5f612f90` printed 90 files: 85 that are not built-app files and 5 built-app files. The phase's *Verified by* files are among them, `test/view-notifications.test.ts` included. At `bd90c71e`:

- The 85 files ran through `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `apps/desktop`: 1759 passed, exit 0.
- `pnpm run typecheck` exited 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app` gave 24 files passed, 3 skipped and 1 failed, `test/decisions-and-questions.test.ts`. That file pinned today's states. It pinned the inbox's sentence "1 needs you, 1 finished" and "1 finished" for a cleared work item, now "1 needs you, 1 cleared" and "1 cleared". It pinned the filter's four headings, now six visible options and the bell's hidden one. Its second failure, "1 cleared, 1 needs you", followed from the first case stopping before the answers.
- `db979b3e` repoints that file, after which it passed alone (4 tests). The files that read it, `test/citations.test.ts` and `test/file-sizes.test.ts`, passed (24 tests). `pnpm run typecheck` exited 0.

On the real path of Done when 1, 2, 3 and 7, the cell's cases passed on the built app: `test/inspection-sheet-view.test.ts`'s new case reads the groups, the marks, the sidebar's places and the bell's count of its cleared, lapsed and plain work items. `test/notification-click.test.ts`'s bell case presses the bell (`executed`).

The screenshot run is phase 4's, and this phase took no shot.
