# Closing memo: a pane's tab stands out of sight past the strip of a work item's tabs (#1207)

## Not verified

| Item | Who must answer |
|---|---|
| The suite, the repository-wide lint and the typecheck as the broad gate runs them over the tree the build and the review rounds leave | the orchestrator, by the broad gate (contract rule 2) |
| Row R7: on a display whose work area is narrower than the least width, the window's minimum is the work area's width and the window stays inside the screen, where the window opens on that display, moves to it, or stands on a display whose work area narrows under it. No machine of the run has such a display, and the suite starts the app in the background, which keeps the least width on any screen. The case "reads the window's least width again…" of `apps/desktop/test/pane-tabs.test.ts` holds that a move and each change of the displays read the minimum again, through events the case emits in the main process, and not which display the system reads or what it does with a window wider than the new work area. | a person who runs the app on such a display, as `frame/questions.md` Q3 names; `frame/plan.md` *Phases* row 1 gives the run to the orchestrator, which closes this row with that person's answer |
| Limit L1: the places' tabs, "More tabs" and the head's buttons whole at the least width on machines other than the one phase 1 ran on, the hosted macOS runner of `check` among them. Phase 1 ran row R6's case on one machine. | the orchestrator, from `check`'s run of `apps/desktop/test/pane-tabs.test.ts` on the pull request |
| `apps/desktop/test/files-view.test.ts`'s case "opens a file of the Changes tab at the line where the person's selection starts…" failed in phase 1's run of 75 files and passed alone twice and once slowed (`trail/phases/phase-1.md`). Whether it fails on the base too under the same load was not run. Phase 2's run of its 9 files, its slowed run and its three screenshot runs did not meet it. | the orchestrator, by the broad gate's run and its second run of a failed file |

## Not done

Phase 2 committed the shots of `view`, `tabs` and `tabs-more` in Night watch's two appearances and of `tabs-more` in the two appearances of `register` and `desk`, and not those of the other views of a work item, which the three runs took too. Their head and strip are those of `view`, and a shot of each in three themes and two appearances is 60 files more. Phase 2's runs were taken at the build's own commit and each ended at its wait for `Tests  1 passed (1)`, with no wait of the adoptions views (#1209) failing in them.
