# Inspection: 1798062720-the-changes-tab-keeps-the-persons-place

`<T>` is `node scripts/test-in-electron.mjs`, run in `apps/desktop` of a clone made for this inspection at the audited commit. The base is `5d64f8d7f`, where `origin/release/next` stood.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of `apps/desktop/test/changes-place.test.ts` fail against the old window code, each at its own assertion | `trail/phases/phase-1.md` *The reds*, `trail/phases/phase-2.md` *The reds* | `<T> test/changes-place.test.ts test/daemon-reads-order.test.ts` with `apps/desktop/src` as the base holds it, then `<T>` over the same files and `test/view-found-row.test.ts` at the audited commit | holds: each case of `changes-place.test.ts` failed at the base, among them the keyboard lost (`keyboard: false, lost: 1`), `e.txt` in sight in place of `g.txt`, `x.txt` held at 1006.5 px and drawn at 1014.5 px, and `BODY` in place of a hunk's control. At the audited commit all passed |
| Two of the first three cases of `apps/desktop/test/daemon-reads-order.test.ts` fail against the old daemon code, and the third passes there | `trail/phases/phase-3.md` | the same two runs | holds, and the fourth case fails there too |
| A file never drawn was held 8 px short, and the case goes red without the padding | `trail/rounds/round-1.md` finding 1 | `<T> test/changes-place.test.ts -t '#1000'` with `+ 8px` taken out of the rule of `apps/desktop/src/renderer/index.html` | holds: red, 1006.5 px held and 1014.5 px drawn |
| The line that lets an old height go is held by a case | `trail/rounds/round-1.md` finding 2 | the same case with that line of `sayHead` in `apps/desktop/src/renderer/diff-view.ts` taken out | holds: red, 1014.5 px held and 57.5 px drawn |
| A read asked before the act's answer frees no staging button | `trail/rounds/round-1.md` finding 3 | `<T> test/changes-place.test.ts -t 'A12'` with the comparison in `letMarksGo` of `apps/desktop/src/renderer/stage-controls.ts` taken out | holds: red, the mark was gone |
| A pressed file, and a comment's place, are scrolled to once | `trail/rounds/round-1.md` finding 4 | `<T> test/changes-place.test.ts -t 'A14'` with `now.scrollTo = null;` taken out, and `<T> test/pull-request-comments-view.test.ts` with `now.comment.scrolled = true;` taken out | holds: both red, the second 3770 px off |
| A press of the pointer ends what a control is owed | `trail/phases/phase-2.md`, the mutants of `drawn-keyboard.ts` | `<T> test/changes-place.test.ts -t 'A16'` with `pointerdown` taken out of the counted acts of `apps/desktop/src/renderer/drawn-keyboard.ts` | holds: red, line 20 had the keyboard in place of `BODY` |
| A read that began earlier writes nothing over a later one | `trail/phases/phase-3.md`, the mutants | `<T> test/daemon-reads-order.test.ts` with the comparison of the turns in `readBranch` of `apps/desktop/src/daemon/daemon-reads.ts` taken out | holds: three cases red |
| A scrolled list no longer moves when it is read again, also where files with lines of context stand above | `pr.md`, `changelog.md` | a probe of this inspection over the world of `changes-place.test.ts`: twelve files of 40 lines with one line changed, the twelfth put at the bar, "Refresh", two more files put in above, "Refresh" | holds: the file stood 0.3 px from the bar before and after each read, and the scroll stayed at 2245 px over the first |
| A file with lines of context is held shorter than it is drawn | `pr.md`, `frame/questions.md` Q1 | the same probe | holds: 57.5 px held, 157.5 px drawn |
| The removed scroll in pixels, the place carried from the ask to the draw, the case's reads of the scroll in pixels and the wait for a control with no mark after "Refresh" are gone | `frame/design.md` *Removes* | `git grep` for the words of each over `docs` and `apps/desktop`, and the diff | holds: neither a unit, a case nor a sentence of them was found. The search is a sample |

The clone's `git status --porcelain` listed the probe's own file alone after the runs.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #962: a read again keeps an unchanged file's drawn lines, focus and selection, and redraws only the files whose diff changed | `drawList` and `showIn` of `apps/desktop/src/renderer/diff-view.ts`, case A1 | holds |
| #962: the empty reading after the head is found and stopped, or explained | `readBranch` of `apps/desktop/src/daemon/daemon-reads.ts` and its comment, `apps/desktop/test/daemon-reads-order.test.ts` | holds: an older read that ends last writes nothing |
| #962: a built-app case moves the head while a line of an unchanged file holds the keyboard | `apps/desktop/test/changes-place.test.ts`, case A1 | holds |
| #961: a read again keeps the file at the top of the view and the line in it, whatever comes or goes above | `apps/desktop/src/renderer/changes-place.ts`, `apps/desktop/src/renderer/view/found-row.ts`, cases A6 to A9 | holds |
| #961: a built-app case adds a file above the one in view | `apps/desktop/test/changes-place.test.ts`, the case of A6 to A8 | holds |
| #1000: the held place is 24 px shorter than the file once drawn, so a scrolled list moves when it draws again | `apps/desktop/src/renderer/index.html:622`, `sayHead` and `drawList` of `apps/desktop/src/renderer/diff-view.ts`, the case of #1000, the probe above | holds: the issue's list is one of added files, whose missing 8 px each are now held, and a list that is read again no longer moves, whatever its files hold |
| #1301's words for the part #1000: "an undrawn file's held place matches its drawn height" | the same, and the probe above | holds for the case #1000 reports and for the harm it names. The height is not exact for a file with lines of context, several hunks or a comment, or one too large to draw. There the file in sight stays, and the files under it and the scroll bar move at the first drawing. `pr.md` and `changelog.md` say so |
| #952: a case orders a second read after a staging answer's read, and the keyboard returns | `giveListKeyboard` of `apps/desktop/src/renderer/stage-controls.ts`, case A11 | holds |
| #952: the carry exists only where that case goes red without it | `showChanges` of `apps/desktop/src/renderer/diff-view.ts` | holds: nothing is carried from the ask to the draw |
| #958: a scroll out and back gives the keyboard to the stop's control, and a pointer press leaves it on the page | `apps/desktop/src/renderer/drawn-keyboard.ts`, the case of A16 and A17 | holds |
| #958: a built-app case scrolls the line out and back, red before the fix | the same case, red at the base | holds |
| #958: both editions of the design document and the changelog say the keyboard stays on the column while the diff scrolls | `docs/design.md:489`, `docs/design.ko.md:489`, `changelog.md` | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/questions.md` Q1, open | The merge closes #1000 and #1301, the issues that ask for the room to match the height, and no open issue was found that asks for the exact height of a file with lines of context. Once they close, Q1 alone holds that question for the owner |

```aicd
target: 8a2ef9f822a24cc31b6af38ab26fc2c78ff54448 against 5d64f8d7f654580f334b17ab70dabbb6983e4214
Verdict: cleared
```
