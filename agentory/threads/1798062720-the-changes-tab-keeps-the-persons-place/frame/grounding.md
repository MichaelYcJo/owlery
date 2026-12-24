# Grounding: the Changes tab keeps the person's place

`<scratch>` is the framer's scratch folder. The probes ran in a `git clone --no-local` of the work item's branch there, from its `apps/desktop`, as `node scripts/test-in-electron.mjs test/<probe>`.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Screen framework: Electron*, the paragraph opening **The keyboard outlasts a draw of the lists** | It names this tab as the part left to #962 and #1301, and gives the rules a give-back keeps: it scrolls nothing, takes the keyboard from no element that has it, and presses no other control in its place. A15 and A17 follow it |
| `docs/design.md` *Components and their states*, the rows "A staging control", "The composer of a line comment" and "The commit bar" | Where the keyboard goes after a staging act, and what stays over a read again. A4 and A10 keep them, and "greyed only while its own act is on its way" fixes A12 |
| `docs/architecture.md` *Memory design* | A tab that is not in front holds nothing, which leaves the place across a change of tab out |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A new subject stands in a module of its own, which places *Scope* item 2. A file stands around 800 lines and passes 1000 only by a listed exception |
| `docs/testing.md` *The layers* | B1 needs git and no daemon, so it is a `process` case. The tab's rows need the built app |

## Facts

**F1. The defects stand at the commit read** (`executed`: `test_tmp_changes.test.ts`, a branch of 12 files with four changes each and one file of 3,000 lines). With the keyboard on a line's control of `f05.txt`, a commit of another file left the keyboard on the page's body. With line 60 of `f05.txt` at the top of the view, a commit that added a file of 40 lines above left line 59 of `f06.txt` there. A run of the same probe that had just jumped to a file lost that file's element to a read again and failed on it.

**F2. One draw produces #962, #961, #952 and what #1000 reports** (`apps/desktop/src/renderer/diff-view.ts`). Each read again lets every file's drawing go, empties the tab, and builds every element from the list once it is answered. The scroll it keeps is a number of pixels, taken at the ask. A file not drawn yet stands at a height made from its changed lines. The place of a staging control is taken at the ask too, so a second ask while the tab is empty finds none.

**F3. Kept elements keep the keyboard and the place** (`executed`: the same probe). An element of 333 px put in above the files of a standing list, with the rest untouched, left the line at the top of the view at the same 216.9 px and the keyboard on its control. The browser moved the scroll itself at the layout. It does so only for a tab that is scrolled.

**F4. The browser does not hold a line inside a file that is drawn again.** The editor sets `overflow-anchor: none` on its lines (`executed`: the same probe read it on `cm-scroller` and `auto` on the elements around it). The editor corrects the scroll itself only while it has the focus or within 100 ms of a wheel or a touch, and it measures a new drawing after it stands (`@codemirror/view` 6.44.2, its built `index.js`). So A9 needs a rule of the tab's, read after that measure.

**F5. A file that was never drawn stands far under its height, and the lines in sight do not follow it** (`executed`: the same probe). Files of four hunks stood at 148.5 px and 602 px once drawn: the guess counts the changed lines and leaves out the lines of context and the further hunks' heads. #1000's 24 px is the one case it measured. A jump to `f07.txt` with files above it drew the files near it, and its top stayed at 87 px in each frame of 2.5 s while the scroll changed by 5 px. Scrolling up by 60 px at a time, 90 steps and then 120, moved the file at the top by 60 or 61 px in each step until the list's top, but for four steps of 65 px. What makes the 5 px was not traced. The files under the one in sight do move down as it is first drawn.

**F6. The editor's removal of a control and a press on the page look alike at the event and differ a moment later** (`executed`: the same probe). A scroll of 3,000 px took the control out of the page: one `focusout` came, with no element named as the next one and the control still in the page at that moment. After the scroll back the control was drawn and the keyboard stayed on the body. Once the turn has ended, a control the editor removed is out of the page, and one a press left is still in it.

**F7. The list does not say whether a file's lines changed.** An entry holds the path, the status and the counts (`apps/desktop/src/shared/protocol-diff.ts`), so a line changed twice gives the same entry. The body of a file is what tells, so the lines of the files drawn are asked for again at each read, as they are today.

**F8. The daemon can put an older reading over a newer one, and that sends an empty reading after the head** (`executed`: `test_tmp_reads.test.ts`, the reads' own code over a real repository, with the records' reads stood in and the first one held 1.5 s). `readBranchNow` began at the base commit, a commit landed, and the timed read began and ended. The readings kept were, in order: the new head with one commit, the base with no commit and no file, and at the next read the new head again. A client was told each of the three. `readBranchNow` waits for a timed read under way, and nothing makes a timed read wait for it or tells the two results apart (`apps/desktop/src/daemon/daemon-reads.ts`).

**F9. The other ways to an empty reading after a head, from each place that writes or drops a reading** (`apps/desktop/src/daemon`):
- a creation writes one before it answers, so before any head but the base;
- a read that finds no branch drops the reading, which is right where the branch is gone. A probe of git ran 11,351 reads of a branch's ref beside 3,471 moves of it, and none missed it (`executed`: `test_tmp_refs.py`, git 2.54.0). A git that cannot run at all reads the same as a branch that is gone; nobody has seen that here;
- a rename holds the reads off;
- a delete drops the work item.

**F10. The run #962 quotes was not reproduced.** Its record names the order head, empty reading, head again, which is F8's order, and says that the sender was not found. F8 is the one way found that gives this order with the branch in place. Which act asked for the crossing read in that run is not known.

**F11. The tab learns of the folder from `WorkItem.handHeld`.** The daemon composes it from the folder at each list, and its read of the counts sends the lists where it changed (`apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon-reads.ts`). `changesKey` holds neither. That the tab then keeps its refusal is read from the code and was not run.

**F12. A comment's card in a kept drawing needs no new side.** The side a file was read to decides which cards stand only for a commit's source, whose side never moves (`apps/desktop/src/renderer/view/line-comments.ts`).

**F13. The sizes** (`executed`: `wc -l`). `diff-view.ts` 394 lines, `diff-editor.ts` 566, `line-comments.ts` 450, `stage-controls.ts` 127, `daemon-reads.ts` 512, `diff-view.test.ts` 343, `line-comments-view.test.ts` 516, `hand-git-view.test.ts` 465. Each has room under 800.

**F14. The places that state the old draw** (`executed`: `git grep` for `changes-reading`, `data-before` and `Reading the changes` over `apps` and `docs`). The cases are the ones *Scope* item 9 names. The screenshot run waits for elements that a first opening still draws.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Empty the tab as today and give everything back after the draw | A press made between the emptying and the draw lands on nothing, a selection is lost, and a syllable being composed is cut | It repairs the symptoms one by one, and #962 reports the emptying itself |
| Hold the list's draw while the person has the keyboard in the tab | An agent works for an hour and the list stands still under a person who reads it | It hides the change the person looks for |
| Rely on the browser's own holding of the scroll alone | The first file in sight changes and its lines move; the file at the top leaves the list | F4 |
| Carry the staging control's place from read to read (#952 as written) | None found | A kept list takes no control away at the ask, so there is nothing to carry |
| Send each file's count of rows from the daemon (#1000 as written) | Each read of a list has git print the whole patch: the case of 2,001 files holds one of 22,000 lines | F5: the lines in sight stay. Q1 leaves it to the owner |
| Make the guess larger by three lines on each side of a hunk | The list gives no count of hunks, and a file with four of them stays wrong | It trades one wrong height for another |
| Compare the lists' entries alone to tell an unchanged file | F7: a second change of the same line stands undrawn | The person would read an old line as the present one |
| Add `handHeld` to `changesKey` | Each start and end of a hold reads the list of a tab that stands | #1910 keeps the key too, and only a refused list needs the read |
| Have a timed read wait for a read that an act asked for | One slow work item holds the counts of the others | An order of the results needs no wait |
| Drop an empty reading in the window | A branch that was reset to its base shows its old commits | The window cannot tell it from a true one |
| Keep the give-back of the gutter for a scroll that stays inside the editor's drawing | A short file scrolled off the screen is let go, and the keyboard is lost as before | The person sees the same loss, and #958 asks for a scroll out and back |
| The person's place as units of `apps/desktop/src/renderer/diff-view.ts` | None found | It is a subject of its own, and that file answers for the reads and the elements |
