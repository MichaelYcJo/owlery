# Implementation Plan: 1797232020-no-persons-run-of-the-editors-typed-run-has-finished

## Technical context

The tree as read at `090171c6`.

- `apps/desktop/test/editor-typed.test.ts`: the run of `pnpm --filter @owlery/desktop run editors:typed`, which writes its record only after `launch` returned (`frame/design.md` G1).
- `apps/desktop/test/memory.ts` *launch*: the scene's start, the count of its printers after the typing, and the stop. The count stays as it stands (*Alternatives considered*). The work reads the same count after each item (H2).
- `apps/desktop/test/editor-korean.ts`: the typed run's result type, its printed verdicts and the events it notes (G9). The pane's field (H2) and line (H3) join them.
- `apps/desktop/test/korean-file-edit.test.ts` and `apps/desktop/test/korean-file-edit.ts`: the typed run of the window's editor, which writes its record only after its last item (G2).
- `apps/desktop/test/korean-pane.ts` *versions*: the fields every typed record opens with (H1).

The structural assumptions stand in `frame/design.md` *Grounding*: where the run fails and why it keeps nothing (G1), what the run's own acts do to the printer (G5), what a close of the pane does (G6), and that each item's events name the keys pressed (G9).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Keep a typed run's record as the run goes, in `apps/desktop/test/typed-record.ts`, written whole after each item and as the case ends, for both typed runs of G2 (H1). | A write that fails, such as on a full disk, fails the run at that item with the write's error, and the items written before it stand. | chosen: every way the run can end after an item, a throw of G1, an error inside an item and a person's Ctrl-C among them, leaves each item ended before it on the disk. One module serves both runs, so the two records cannot drift apart. |
| Write the record once, in a `finally` or a catch at the end of each case. | A person's Ctrl-C ends the process from the run's signal handler, which no `finally` outlives (`apps/desktop/test/memory.ts` *launch* says so), so a run a person stops keeps nothing. | rejected |
| Take the count of G1 out of `launch` for a run that takes no sample, or let it warn in place of failing. | A close of the scene's pane during a person's run (G6), or a daemon that ended, passes unseen. The one trace that something ended the owner's printer goes, while what ended it was not shown (G8). This answers the symptom. | rejected |
| Keep the record on failure alone, with no reading of the pane per item. | The next person's run that loses the printer keeps the typing, but still cannot say at which item, or whether the window, the daemon or the printer itself ended it, so row Q2 stays open after every run. | rejected |
| Read the scene's pane after each item, with its tab and the daemon, and print what the readings show (H2, H3). | A close made at an item's last act may show only in the next item's reading. Both items' events stand in the record (G9), so the act is still named. | chosen: the reading names the moment and the kind of end, and the item's events name the keys, so the run itself answers row Q2 where the printer ends again. |
| Give the typed run a launch of its own, with a quiet pane process in place of the printer and no count. | The typed run's scene would differ from the scene in which #1082's replay ran (`apps/desktop/test/editor-korean.ts` *replayKorean* starts it through `placed` and `launch`), so a line that reads otherwise in a person's run could come from the scene. The trace of G6 would also go. | rejected: the structure is kept on a checked premise. Probe 1 (G5) shows that the shared scene holds its printer through a whole run driven by the bar's acts, so the structure does not end the printer. |
| Guard the scene's pane against a close while a typed run runs, such as by keeping Command-W and the tab's "×" from the page. | It is built for a cause G8 did not show. Where the owner's printer ended otherwise, the guard hides nothing, and it changes the window the run measures. | rejected |
| Read the pane per item inside `apps/desktop/test/editor-typed.test.ts`, counting the printers as `apps/desktop/test/memory.ts` counts them. | The run and the measurement could count printers in two ways, so `memory.ts`'s own count is the one the reading takes. | chosen: the reading is one act that the typed run alone makes of its own scene, and `memory.ts` already answers for counting the scene's printers. |
| A module of its own for the pane's reading. | It would hold one reading that one run makes, and import the count from `memory.ts` all the same. | rejected |
| At which point of an item's end the pane is read: after the document is read, or before the next item's bar. | Either reading falls before the next item's events begin. | left to the build: no reader breaks on either way, since H2 states "once its item ended" and H3 names the first item whose reading fell, and the events of that item and the one before it both stand in the record. |
| Whether the printed verdicts after a failure come from the record's results or from what the typing returned. | Both hold the same items. | left to the build: no reader breaks on either way, since the lines H3 and *typedVerdicts* print are the same for the same items. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Both of the person's typed runs into an editor keep their record item by item, and `editors:typed` names the item after which its pane ended. *Scope* items 1, 2, 3 and 4; H1, H2 and H3. | In `apps/desktop`: the `logic` files the phase adds or changes, with `node scripts/test-in-electron.mjs test/<file>`, the cases of `typed-record.ts` and of the pane's line among them (rows A4 and A6); the built-app file whose replay case runs in every suite, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-file-edit.test.ts`; the files `node scripts/tests-reading.mjs` prints for the paths changed; and `pnpm run typecheck`. The runs on the real path, each started under `OWLERY_BACKGROUND=1` and driven through the debugging port by the bar's acts, as probes 1 and 2 drove it (G5, G6): `OWLERY_EDITOR_TYPED=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/editor-typed.test.ts` driven to its end, exiting 0, its record read between two items and at the end (rows A1 and A2); the same run with a Command-W keydown at one item, failing with G1's message after the verdicts and the line of H3 name that item (row A3); and `OWLERY_KOREAN_TYPED=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-file-edit.test.ts` driven to its end, failing its assertion with every item in the record and the message in `ended` (row A5). A person's keys at a macOS Korean input source are the one part these runs stand in for, which no party of the run can make (G8): row A7 is row Q1 of `frame/questions.md`. || `bc91a23cf` |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1228 | `apps/desktop/test/editor-korean.ts`: #1228 rewrites the bar's text that each item's `does` and *barOf* compose, and this work adds `pane` to `TypedResult` and the line of H3 beside *typedVerdicts*. Both can change `apps/desktop/test/editor-korean.test.ts`. #1228 can change the bar's text of the window's editor's items in `apps/desktop/test/korean-file-edit.ts`, which this work's change of `apps/desktop/test/korean-file-edit.test.ts` reads. #1228's branch held only its routing when read on 2026-12-14. | #1228 | The orchestrator's spawn of 2026-12-14 names #1228 as the item that carries the release's version move, and that item merges before every other item. Issue #1230 asks for #1228 first too. The two change different units of the same files, so this work takes #1228's change by merging the base, inside rounds it spends anyway. The owner's run (row Q1) follows both merges, so the order changes nothing the person runs. |

#919, #147 and #266, whose branches held only their routing when read on 2026-12-14, and #917, #70, #73, #811, #135 and #1082, read by their issues, change no file of the typed runs, no part of `apps/desktop/test/memory.ts` and no close of a pane, so none meets this work. #135's issue names the setup of a new work item's worktree, and the typed run's scene makes its work item through the "New work item" form (`apps/desktop/test/memory.ts` *openWorkItem*). Where #135's frame changes that form's steps, the item that merges later runs the driven run of row A2 again after it merges the base.

## Operational impact

None: no migration, no variable, no dependency, and the commands a person types are unchanged. The two typed runs print their record's path before their first item as well as at the end. This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-14 | What did the orchestrator's reading of the frame against the issue at the spawn propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. The issue's first *What would close it* item stands in *Scope* items 1 to 4 and rows A1 to A6; its second, a person's finished run, stands in row A7 and Q1 of `frame/questions.md`, which no party of the run can take. The cause of the printer's end, which the milestone's description names "found and fixed", stands open as Q2 after two probes (G5, G6); the issue's *What would close it* does not ask for it. | The frame at `717ce91d8`; issue #1230's *What would close it*. | The plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*. |
