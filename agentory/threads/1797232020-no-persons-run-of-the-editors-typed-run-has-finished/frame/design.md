# Design: 1797232020-no-persons-run-of-the-editors-typed-run-has-finished

## Grounding

The tree as read at `090171c6`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *The editor component*, the paragraph opening "Korean was read by a replay, and a person's typing is still owed." | The decision of the editor component stands on the replay until a person's run of `editors:typed`. This work changes no reading of that run and no row of the decision. The person's run is row Q1 of `frame/questions.md`, and *Scope* item 6 puts the decision's rows out. |
| `docs/architecture.md` *Measure before building*, the item opening "A start of the app that an agent makes on a person's machine sets `OWLERY_BACKGROUND=1`" | Every probe of this frame, and each driven run the phase's *Verified by* cell names, starts the app with `OWLERY_BACKGROUND=1`. A typed Korean line is a run the person makes, so the run with no stand-in is row Q1. |
| `docs/roadmap.md` *Milestones*, the paragraph opening "The Korean input regression test runs two ways" | The terminal pane's typed run (`apps/desktop/test/korean-input.test.ts`) writes the fixture, and only after a run that passed. Its record is that fixture by this rule, so *Scope* item 5 puts it out. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | The new subject of *Scope* item 1 stands in a module of its own. The files the work grows stay under the guide (row G10). |
| `docs/testing.md` *The runs of a work item* | The suite commands of the phase's *Verified by* cell. |
| `CLAUDE.md` *Framing and research*, the item opening "Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom" | Rows G4 to G8 name what was read and measured of what ended the printer, and row G8 says it was not shown. The frame changes nothing in the window, the daemon or the printer for a cause not shown, and makes the next person's run name the cause (*Scope* items 3 and 8). |

**G1. Where the run fails, and why it keeps nothing** (read). `apps/desktop/test/memory.ts` *launch* counts the scene's printers after its caller's `after` returned, and throws `<n> of the scenario's <count> panes still printed at the last sample` where the count differs. `apps/desktop/test/editor-typed.test.ts` gives `launch` the whole typing as `after`, and writes `record.json` and prints its verdicts only once `launch` returned. So a printer that ended at any moment of the typing throws away every item typed.

**G2. The other typed run that keeps its record only at its end** (read). `apps/desktop/test/korean-file-edit.test.ts`, in the case of the typed run of the window's editor (`korean:typed`'s second file), writes its `record.json` once, after its last item. An item that throws, such as a wait for a person's act that runs out after 600 s, loses each item typed before it. The list of typed runs was made from the files `pnpm run editors:typed` and `pnpm run korean:typed` start (`apps/desktop/package.json`): these two, and `apps/desktop/test/korean-input.test.ts` of the policy row above.

**G3. The owner's run of 2026-12-14** (read, from the run's output as the orchestrating session of that day kept it; no record of the repository holds it). The run's file took 133.8 s from its start to the failure, and failed with `0 of the scenario's 1 panes still printed at the last sample` at the count of G1. It got past `after`, so an act ended every item of both components within that time.

**G4. The second run of 2026-12-14** (read, from the same output). It was no person's run. An agent drove it through the debugging port, with a press in the editor and the key that ends each item, in a person's start whose window stood hidden and without the focus. Listings taken every 5 s for its first 3 minutes, and after each of three later stretches of driving, read one printer each time, from the app's start through CodeMirror 6's 19 items, about 18 minutes. The run then waited 600 s for Monaco's editor to take the keyboard, which the driven press did not give it in the hidden window, and failed there (`timed out after 600000 ms waiting for the editor of Monaco given the keyboard`). It never reached the count of G1.

**G5. The run's own acts do not end the printer** (executed). Probe 1 ran, in a clone at `090171c6`, `OWLERY_EDITOR_TYPED=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/editor-typed.test.ts` from `apps/desktop`. A driver beside it sent through the debugging port a press in the editor and the key, press or shortcut each bar names, through both components and the Hanja item of each, and read the count of the run's printers every second. The count read 1 at every read from the scene's first item to the app's stop, the case passed in 73.9 s, and the run printed its verdicts and its record's path. So none of these ends the printer: the stage hidden for the editor, each component drawn in turn, each ending's key, Command-S, Escape, the keyboard moved out of the editor, and the Hanja item. G4 adds that waiting for a person's act does not end it either.

**G6. A close of the scene's pane gives the owner's failure exactly** (executed). Probe 2 was probe 1 with one more act: a Command-W keydown sent to the page at CodeMirror 6's second item. The count of printers read 0 within 1.6 s. The run went on through every item of both components, then failed in 67.2 s with `0 of the scenario's 1 panes still printed at the last sample` at `memory.ts:691`, the owner's message and line, and wrote no record.

**G7. What can end the scene's pane in a typed run** (read). The window ends a pane's process through a close it asks of the daemon: the tab's "×", Command-W (`apps/desktop/src/renderer/renderer.ts` *onCommandKey*, which closes the pane in front whatever the stage shows), the pane's and the tab's menus, and the dialog that asks before a close (`apps/desktop/src/renderer/tabs.ts` *closePanes*). The daemon also ends it at an archive or a removal of its work item, a change of its account, and its own close (`apps/desktop/src/daemon/daemon-panes.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon.ts`). The printer (`apps/desktop/test/fixtures/printer.sh`) ends by itself where a line cannot be written to its terminal. The harness hides the stage (`apps/desktop/test/editor-measurement.ts` *PLACE*), so the terminal cannot take the keyboard, and no key a person types reaches the printer. The strip of tabs stands outside the stage (`apps/desktop/src/renderer/index.html`, `#pane-bar` above `#stage`), so the scene's tab, with its "×", stays in sight just above the editor.

**G8. What ended the printer in the owner's run was not shown.** The run kept no record of its acts (G1). No probe can type at a macOS Korean input source: the computer-use key reaches no key code the Korean input method reads, and osascript's key code drops without the Accessibility permission (the owner's runs of 2026-12-14, as the spawn states them; this frame opened no record of them, and the orchestrator answers for them). G5 shows that the acts the bar asks for, sent through the debugging port, do not end it, and G6 that a close of the pane by the window ends it with the owner's message. Whether the owner's run met a close, a daemon's end or a printer that ended by itself is row Q2 of `frame/questions.md`. Each candidate of G7 stands in the repository, and none of them is shown, so the frame changes none of them.

**G9. The record already notes each key a person presses** (read). `apps/desktop/test/editor-korean.ts` *noteIn* notes each key, pointer, composition, input and focus event of the whole page in capture, a key with its `code` and whether Command was held, and each result of the typed run holds the events of its item. A Command-W pressed during an item stands in that item's events. So a reading of the pane after each item (H2), read beside those events, names the act that closed it.

**G10. Sizes** (executed, `wc -l` at `090171c6`). `apps/desktop/test/memory.ts` 703 lines, `apps/desktop/test/editor-korean.ts` 380, `apps/desktop/test/editor-typed.test.ts` 114, `apps/desktop/test/korean-file-edit.test.ts` 118. `scripts/file-sizes.mjs` names 800 lines as the guide and 1000 as the limit for files under `apps/desktop/test`.

**G11. No number is set from runs.** The frame states no wait, interval or count read from a run, so no limit outside the repository bounds one.

## Scope

1. A typed run's record is kept as the run goes, by a module of its own, `apps/desktop/test/typed-record.ts`, in the form H1 states. Both typed runs of G2 keep their record through it.
2. `editors:typed` (`apps/desktop/test/editor-typed.test.ts`) keeps its record through item 1, and prints its verdicts (`apps/desktop/test/editor-korean.ts` *typedVerdicts*) for the items typed whatever ended its case after its first item, the throw of G1 among them (rows A1 to A4). The count of G1 stays in `launch` as it stands and still fails the run, after the record and the lines.
3. `editors:typed` reads the scene's pane after each item and keeps the reading in that item's result (H2), and prints one line of what the readings show (H3, row A3).
4. The typed run of the window's editor (`apps/desktop/test/korean-file-edit.test.ts`) keeps its record through item 1, and still prints the lines it prints today (row A5).
5. Out: the terminal pane's typed run (`apps/desktop/test/korean-input.test.ts`), whose record is the fixture a run that passed writes, by the policy row of `docs/roadmap.md` above.
6. Out: the owner's typed run itself (row Q1), and #1082's decision rows after it, which stay in #1082.
7. Out: the bar's wording, which #1228 changes (`frame/plan.md` *Overlap with the release*). This work adds no text to the bar.
8. Out: a change of the window, the daemon or the printer for a cause G8 did not show (row Q2, and `frame/plan.md` *Alternatives considered*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 The record stands from the first item | Given a run of `editors:typed`, when it shows its first item's bar, then its output has named the record's path, and when each item ends, the file holds every item ended so far and `ended` reads `null` (H1). | The driven runs of phase 1's *Verified by* cell, reading the file between two items; the cases of `typed-record.ts`. |
| A2 A run that passes | Given every item ended and the scene's printer still running at the count of G1, then the run exits 0, the record's `ended` reads `"passed"`, and the run prints the verdicts, the line of H3 and the record's path. | The driven run with the bar's acts alone, as probe 1 (G5) ran it. |
| A3 The pane ends during the typing | Given a close of the scene's pane at an item, then the typing goes on, the record holds every item with its pane reading, and the run prints the verdicts, then the line of H3 naming that component and item with its tab and daemon readings, then fails with the message of G1, which the record's `ended` holds. | The driven run with a Command-W keydown at an item, as probe 2 (G6) sent it. |
| A4 A failure inside an item | Given a person's act that does not come within the item's wait, or any other error inside an item, then the record holds each item ended before it, `ended` holds the error's message, and the run prints the verdicts of those items. | The cases of `typed-record.ts`. |
| A5 The window's editor's typed run keeps its record the same way | Given `korean:typed`'s typed run of the window's editor, when an item ends or the case fails, then its record holds what A1 and A4 state, and the case's own assertion on the lines that read otherwise is unchanged. | The driven run of that file's typed case with the bar's acts alone, whose lines read otherwise and fail its assertion. |
| A6 A person stops the run | Given a person's Ctrl-C during an item, then the record holds each item ended before it and `ended` reads `null`, since the run's handler ends the process at once. | The cases of `typed-record.ts`: each item's write stands on the disk before the next item starts. |
| A7 A person's finished run | A person at a macOS Korean input source finishes `editors:typed` and answers its three readings. | Row Q1 of `frame/questions.md`. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The record of a typed run. Each run makes one folder under the system's temporary folder, named `owlery-editors-typed-` for `editors:typed` and `owlery-korean-file-edit-` for the window's editor's typed run, each followed by the random part `mkdtemp` gives, with the file `record.json` in it, as the runs name it today. The run prints the file's path once before its first item, and again with its last lines as it does today. The file holds one JSON object, written whole again after each item ends and once more as the case ends: `date`, `macos`, `electron` and `xterm`, as `apps/desktop/test/korean-pane.ts` *versions* gives them; `results`, the result of each item ended so far in the order typed, each in the run's own result type (`TypedResult` of `apps/desktop/test/editor-korean.ts`, `FileTyped` of `apps/desktop/test/korean-file-edit.ts`), an item typed again holding its last typing as today; and `ended`, which reads `null` until the case ends, `"passed"` where it passed, and the message of the error it failed with otherwise. | The person who ran it, the orchestrator, and #1082's decision after row Q1, which read the file. |
| H2 | The pane's reading in `editors:typed`. Each `TypedResult` the run writes holds `pane`, read once its item ended: `printers`, the count of the scene's printers that the launch's daemon runs, read as G1's count reads them; `daemon`, whether the daemon's process the launch started still runs; and `tab`, whether the window's strip of tabs still holds the tab of the pane the scene opened. | The line of H3; the person and the orchestrator reading the record for row Q2. |
| H3 | The pane's line. After the verdicts, `editors:typed` prints one line. Where every result's `printers` equals the scene's count, it says that the pane's process ran through every item. Otherwise it names the component and the item after which `printers` first read below the count, that item's `tab` and `daemon` readings, and that the item's events in the record show the keys pressed. | The person who ran it, who hands the lines to the orchestrator under row Q1. |

## Rule changes

- nothing
  why: The policy documents name the typed runs a person makes and what the runs decide, and none states when a typed run writes its record or what it prints of its pane.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The one write of the record after the last item | `apps/desktop/test/editor-typed.test.ts#the editors' typed run` | `apps/desktop/test/typed-record.ts` writes it after each item and as the case ends (H1). |
| The one write of the record after the last item | `apps/desktop/test/korean-file-edit.test.ts#the typed run of the window's editor` | The same module (H1). |

## What the daemon could do beyond the issue

- **Say why a pane's process ended.** The daemon ends a pane at a close a window asks for, an archive, a change of account or its own close, and sees a process end by itself with its status (G7). It records none of these as a cause. Had it kept one line for each end, the owner's run of 2026-12-14 would have named what ended the printer, and row Q2 would not be open. The line would serve every pane a person loses, not only this run. It is out of this issue's scope, and the framer's hand-back names its issue text.
- **Keep the output of a person's run that a work item owes.** The owner's failed run of 2026-12-14 stood only in the orchestrating session's own output (G3, G4), and the issue was written from that session's account of it. The daemon sees each run a work item asks a person for, and could keep its output beside the work item's records. It is out of this issue's scope, and the framer's hand-back names its issue text.

Framed 2026-12-14 by framer, before the build.
