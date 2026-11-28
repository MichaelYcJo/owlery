# Phase 2: 1795904036-the-built-app-layer-is-measured-and-cut

## What this phase found

`<scratch>` below is `/private/tmp/claude-501/-Users-yc-Documents-GitHub-owlery/74f0a312-3b8c-4449-8ec0-7ef88f3a07cf/scratchpad/1795904036-the-built-app-layer-is-measured-and-cut/phase-2`. `<app>` is `cd apps/desktop && OWLERY_BACKGROUND=1 ELECTRON_OVERRIDE_DIST_PATH=<electron> node scripts/test-in-electron.mjs <files>`, where `<electron>` is the Electron of the main checkout, `node_modules/.pnpm/electron@45.3.3`, since this worktree has none of its own. Each command ran alone on the machine, one at a time. Line numbers of `apps/desktop/test/terminal-basics.test.ts` are those of `bf5c15d1`, unless a paragraph names `df9b3f4a`.

**The frame holds, and the build follows it, with the departures below.** The four helpers stood where `plan.md` *Technical context* places them, one line earlier, since phase 1 removed a line above them. The link providers stand in the order `design.md` *Scope* item 6 relies on. xterm's `OscLinkProvider` is registered in the terminal's constructor (`CoreBrowserTerminal.ts:160`). The link add-on is loaded before `term.open`, and `findsPaths` registers the paths' provider after it (`src/renderer/work-item-view.ts`, `newScreen`). In `Linkifier.ts` a move within the active row calls `_askForLink(position, true)`, which reads each provider's cached reply and asks none again. A provider's link is taken only once every provider before it has replied (`_checkLinkProviderResult`). The pointer class is set and cleared synchronously in `_linkHover` and `_linkLeave` (read). The drop handler pastes in the page (`takesDrops`), and `term.onData` sends each byte through `send` in `src/renderer/shared.ts`, on the one socket (read).

**Decision: a read whose fact is that a press opened nothing keeps the 500 ms, as well as each case's last read of the list.** `design.md` *Scope* item 5 says so. Its grounds are that such a claim fails at its own line. `opened(count)` now returns once `count` addresses are there, and `openedNoMore(count)` waits the 500 ms after that. Of the 28 calls, 15 wait and 13 do not:

| Line | Read | Why |
|---|---|---|
| 928, 952, 1100, 1216, 1267 | `opened`, the list before the case's steps | a later read of the case asserts the whole list |
| 930, 946, 1119, 1235, 1321 | `openedNoMore`, the case's last read | the claim's last read |
| 937, 944, 995, 1043, 1105, 1115, 1219, 1229, 1277, 1310 | `openedNoMore`, a press that opened nothing | the fact is an absence |
| 1102, 1108, 1223, 1233, 1285, 1289, 1300, 1302 | `opened`, a step that opened one | a later read of the case asserts the whole list |

Line 1043 is the card case's last read and also a read of a press that opened nothing.

**Q5 of `questions.md`, the calls of `linkAt` that expect no link.** The paths' provider is the last one, so a row that holds a path's link takes the cut, and a row that holds none keeps the second:

| Line | Row | Answer |
|---|---|---|
| 1077, 1079, 1082 | the path, and the path after two wide syllables | the cut, from column 9 of the row |
| 1087 | the second row of the wrapped path | the cut, from column 3 |
| 1092 | `notes/메모` | the cut, from column 3 |
| 1262 | the path with `:12:5` after it, in the editor case | the cut, from column 9 |
| 1089 | `notes/no-such-file.txt` | the second: no file stands there, so the row holds no link |
| 1518, 1526, 1527 | the menu case's rows 1 and 2, after "Clear Screen" and after the return | the second: the cleared rows hold no link |

Each cut call names the column of the row's link as `linkAt`'s third argument. `linkAt` brings the pointer there through `comeOnto`, moves along the row to the cell, and reads `OVER_LINK` once. A read that comes before the page has handled the move finds the pointer still on the link and answers `true`. So a move not yet handled fails such a case and never passes it.

**Q5, the calls of `handedMeanwhile`.** An act whose bytes would take the page's path takes the cut: a key the case types, `=`, whose byte it waits for, and the bytes before it. That is `handedBeforeKey`, over `Received.through`.

| Line at `a25a9ee6` | Act | Answer |
|---|---|---|
| 842 | a drop of a file with a control character | the cut, line 900. The drop gives the pane the keyboard |
| 851 | a drag of text | the cut, line 914, after the click that gives the pane the keyboard. The click sends the pane nothing |
| 863 | a drop outside a pane | the cut, line 922 |
| 968 | modifier keys pressed by themselves | folded into the key A that the case already pressed after them: `received.through("a")` at line 1035 must read A alone |
| 1376 | keys pressed in the pane's menu | the cut, line 1443 |
| 1524 | a paste of nothing | the cut, line 1592. An empty paste is the terminal's own and takes the page's path. A paste the main process was asked about shows in `__pasted`, which the next line reads |
| 1530 | a paste of an image into the find bar's field | keeps the 500 ms, line 1598. What it would hand comes through the main process |
| 1545 | Control+V | keeps the 500 ms, line 1613. "Nothing else" includes a pasted image's path, which comes through the main process |
| 1578 | the main process's held answer, released | folded into the wait of 500 ms above it at line 1645, which now holds the comment. The second 500 ms waited for the same fact |

**Departure: the phase removes three waits that `design.md` *Removes* does not name.** Its row for `handedMeanwhile` names the callers at lines 843, 852, 864 and 969 at `959c31ba`. The phase also cut the menu keys' wait and the empty paste's wait (1377 and 1525 at `959c31ba`), whose acts take the page's path. It also removed the second 500 ms after the main process's released answer (1579 at `959c31ba`), which waited for the fact the 500 ms above it already holds.

Q5's row in `questions.md` belongs to `the work`, and the two tables above answer it. Its Status cell is not this phase's to write.

**Departure: `Received` gains `through(last)`, in `apps/desktop/test/korean-pane.ts`.** `design.md` *Data & interfaces* names `terminal-basics.test.ts` alone. `Received.next` waits 200 ms after its count, and its offset is private, so the read could not end at the key without a method of its own. The method waits on a state: the bytes since the last read end with `last`. No other file calls it.

**Departure: two cases wait for the first pane's replay before the act, which the frame did not name.** A screen that came back onto the stage sends its pane nothing until its terminal has drawn the replay (`src/renderer/view.ts`, `screenTurns`). A byte typed before then is dropped, not held. The old 500 ms read `""` there whether or not the act's bytes could have been sent. The key after the act has to arrive, so a case whose pane had just come back could time out on it. The control-character case now waits with `untilReplayDrawn()` before its drop (line 896). The menu case waits for the first pane's tile to draw its replay before it presses the right button there (lines 1401 to 1404). So the keys pressed in the menu, and the key after them, both reach a screen that sends. `design.md` *Scope* item 7 says only that the act's bytes take the page's path, and it states nothing of the replay. This is the frame line the build contradicts.

**Decision: the card case's read that the card stays after the modifier keys is taken right after their releases.** It used to come after the 500 ms of `handedMeanwhile`. The case's fact is that a modifier key pressed by itself leaves the card as it is, and the read after each press and the read after the releases hold that fact. No timer of the page hides the card after a key. Judged against `design.md` *Scope* item 7 and the case's own comment.

**Item 8: the fixed waits the file keeps, and the waits on a state.** `git grep -n -F 'A wait that measures time on purpose' -- apps/desktop/test/terminal-basics.test.ts` at `bf5c15d1` printed 20 lines: 236, 246, 267, 318, 328, 334, 446, 474, 685, 788, 795, 1001, 1006, 1423, 1466, 1644, 1923, 1930, 1962 and 2004. Each stands directly above a fixed wait, at lines 237, 247, 268, 319, 329, 335, 447, 475, 686 to 690 (`linkAt`'s second, on a row with no link), 789 (`openedNoMore`), 796 (`handedMeanwhile`), 1002, 1007, 1424, 1467, 1645, 1924, 1931, 1963 and 2005 (executed). Every other timer line of the file belongs to a wait on a state, which ends when the state comes: the polls at 145, 632, 781, 1632, 1665, 1727, 1816 and 1826. Line 689 is the interval of `linkAt`'s second, which is the fixed wait above. Line 1921 is the case's own printing and waits for nothing (read). `design.md` *Grounding* lists line 1597, now 1665. It is the interval of `heldLines`, which waits on a state, so it carries no such comment.

**Departure from item 8's two kinds: the waits at lines 1924 and 1931 are of a third kind.** A line the case prints into the pane has to be drawn before the find bar's step, and the page shows no sign of it that the case can read. The case could read the terminal only through a selection, and a selection would move the match the step starts from. So these waits are not on a state the case can read, and their fact is not an absence either. Each keeps its second, and the comment says so. `design.md` *Scope* item 8 and `docs/testing.md` *Waits* name only the two kinds.

**The mutations.** Each ran from `apps/desktop` with `agentic mutate`, against the whole file under `<app>`, since its cases share one app and run in order (executed, `<scratch>/mutate-*.log`):

| Commit | File | Break | Verdict, and the line that failed |
|---|---|---|---|
| `df9b3f4a` | `src/renderer/view.ts` | `if (!(mac ? click.meta : click.ctrl)) return null;` to `if (false) return null;`: a click without the Command key opens the link | red: "opens nothing at a click on a link without the Command key" failed at its `openedNoMore(1)`, line 935 at `df9b3f4a` (937 at `bf5c15d1`), with 3 addresses against 1 |
| `df9b3f4a` | `src/renderer/work-item-view.ts` | `end.x + end.width - 1` to `end.x + end.width`: a path's link reaches one cell past the path | red: the path case failed at `linkAt(last + 1, 2, 9)`, line 1075 at `df9b3f4a` (1077), and the editor case at `linkAt(PRINTED_PATH.length, 2, 9)`, line 1260 (1262), each `expected true to be false`. Both reads are from the row's cache |
| `df9b3f4a` | `src/renderer/view.ts` | `droppedText`'s filter of control characters removed | red: the control-character case failed at `handedBeforeKey`, line 898, with `1b5b3230307e…` (the bracketed paste of the path) before the key |
| `bf5c15d1` | the same | the same | red: line 900, the same bytes. Rerun because the case gained `untilReplayDrawn` after `df9b3f4a`. Its first run at `bf5c15d1` timed out at its baseline, below |
| `df9b3f4a` | `src/renderer/work-item-view.ts` | a second `showInFinder` of the same path 300 ms after the first, a probe of *Scope* item 5's grounds | red: the Finder case's `opened(3)` passed, and its `openedNoMore(3)` failed at line 1103 (1105) with 4 against 3. The worktree case failed at its `openedNoMore` at line 1227 (1229) |

The first run at `df9b3f4a` of the drop mutant also failed A5, "leaves with its pane…", at line 2006: its click on the first tile's screen landed on `div.slider`. That case and its lines are not phase 2's. It did not fail in the drop mutant's run at `bf5c15d1`, or in any run of the tree as it is. In the probe's run, the worktree case failed with the second work item's view in front, and the `afterEach` did not put the first view back. So each later case read a view without the first pane, and failed for that reason. That `afterEach` stood as it is at `a25a9ee6`, and this phase did not change it. In that state the menu case failed at the key after the act, where the old 500 ms would have read `""`.

**The runs of the file** (executed, each with every case passing but the one named):

| Commit | Files | Result | Load before, after | Log |
|---|---|---|---|---|
| `df9b3f4a`'s tree | `terminal-basics` alone | 40 passed; the file 55.6 s | 2.27, 2.42 | `<scratch>/run1.log` |
| `bf5c15d1`'s tree | `terminal-basics` alone | 40 passed; 53.1 s | 3.36, 2.83 | `run2.log` |
| `bf5c15d1` | `terminal-basics` alone | 40 passed; 54.4 s | 2.54, 14.79 | `run3.log` |
| `bf5c15d1` | `terminal-basics`, `daemon-restart`, `work-item-menu` | 83 passed in 54.0 s. `terminal-basics` 53.5 s, `daemon-restart` 31.1 s, `work-item-menu` 17.2 s | 5.31, 3.88 | `trio.log` |
| `bf5c15d1` | `terminal-basics` alone, as the drop mutant's baseline | timed out after 400 s, with no case's line printed | | `mutate-drop-2.log` |
| `bf5c15d1` | `terminal-basics` alone, `--reporter=verbose`, three runs | 40 passed each; 53.6 s, 55.1 s, 53.8 s | 7.49, 6.35; 5.73, 3.72; 3.72, 5.23 | `run4.log`, `run5.log`, `run6.log` |

`run2.log` ran on the working tree that `bf5c15d1` then committed, with no edit between the run and the commit. The load of 14.79 after `run3` came from no process this phase started: `ps` a minute later showed no busy process, and the load fell to under 4 within about three minutes. The plan's runs are the file alone twice, and once beside two other files. Those are `run2` and `run3`, and `trio`. Against 71.6 s at `959c31ba` (`design.md` *Grounding*), the file took 53.1 to 55.1 s in the six runs of `bf5c15d1` that ended, and the case "makes a path a pane printed a link…" took 1.4 s.

**The baseline that timed out is not explained.** One of the seven runs of the tree at `bf5c15d1` ran past 400 s. Its reporter printed nothing before the end, so the run gives no place. A case is bounded at 30 s, so a run past 400 s holds many cases that ran into their bound. That points to an early failure that left the app in a state the later cases could not use, as the probe's cascade above did. The run left the daemon of the worktree's `dist/` running in a process group of its own, PID 46602, with its pane PID 46675. The phase stopped both by those PIDs. `gaps.md` names the timed-out run.

**The other files the phase boundary takes.** `korean-pane.ts` changed, so each built-app file that imports it reads it. `daemon-restart` and `work-item-menu` ran in the trio. `<app>` with `test/work-item-form.test.ts test/korean-input.test.ts test/notification-click.test.ts` passed 49 cases and skipped 1, and with `test/theme-controls.test.ts test/launch.test.ts test/memory.test.ts` passed 58 and skipped 2 (executed, `importers1.log`, `importers2.log`). `test/layers.test.ts`, which reads every test file's first line, passed 6 under `<unit>` (executed, `unit-layers.log`).

The commit after `bf5c15d1` that touches `terminal-basics.test.ts` rewrites one sentence of the comment above the empty paste's read, after the range's read, and changes no statement. So the runs above, made at `bf5c15d1`, stand for it, and `plan.md`'s Status cell names `bf5c15d1`. Before each commit the phase typechecked the two changed files with `tsc --noEmit -p <scratch>/tsconfig.json`, which extends `apps/desktop/tsconfig.json` and names them. It exited 0 each time (executed, `tsc.log`, `tsc2.log`). The repository configures no linter or formatter for them.
