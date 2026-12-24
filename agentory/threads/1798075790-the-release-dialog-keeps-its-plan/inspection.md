# Inspection: 1798075790-the-release-dialog-keeps-its-plan

## Claims re-run

Each run below stands in a clone at `242affaf0`, from `apps/desktop`, with `OWLERY_BACKGROUND=1`. `<suite>` is `node scripts/test-in-electron.mjs`. The clone's `git status --porcelain` was empty before the runs and after them.

| Claim | Source | Command | Result |
|---|---|---|---|
| Each compared field taken out of `releaseMoves`, and a release with no close compared as no `false`, fails the case (mutants 1 to 12) | `trail/phases/phase-1.md` | `<suite> test/view-release.test.ts`, once for each mutant | holds: exit 1 each time, one case failed, and its line names the field taken out; for the id it names the release that went with another like it in its place. At HEAD 24 cases pass |
| Comparing more than the named fields fails the case (mutant 13), taken here with `close?.readAt` added to the list | `trail/phases/phase-1.md` | `<suite> test/view-release.test.ts` | holds: exit 1, naming "a later read of the close" and "the first close, which found nothing" |
| The comparison as it stood at the base asks the plan a second time (S1) | `trail/phases/phase-1.md` | `<suite> test/release-dialog.test.ts` with the base's comparison in `showRelease`, in one run with the next row's break | holds: `[1, 2]` against `[1, 1]` in the case that keeps the plan. At HEAD 7 cases pass |
| The case on the release dialog's presses is red without the style rule (S7) | `trail/phases/phase-2.md` | the same run, with the margin of the rows taken out of `src/renderer/index.html` | holds: the case of #1778 failed on what it reads of the list and its presses |
| "Hand over" left on while a press waits fails the case (S6) | `trail/phases/phase-1.md` | `<suite> test/release-dialog.test.ts` with `handing !== undefined` taken out of the button's `disabled` | holds: "the window never showed every Hand over held while the press waits" |
| `version` left out of `releaseMoves` fails the built app's case of the word (S2) | `trail/phases/phase-1.md` | `<suite> test/release-dialog-word.test.ts` | holds: "the window never showed the plan of the version typed, asked again after the word". At HEAD 2 cases pass |
| The margin taken out, the container on the release dialog alone, and the margin given whether a list scrolls or not, each fail the case over the page's lists | `trail/phases/phase-2.md` | `<suite> test/dialog-foot.test.ts -t 1778`, once for each mutant | holds: exit 1 each time on that case. At HEAD the file's 4 cases pass |
| In the views `release`, `release-number` and `release-number-kept` the presses end before the bar's strip, in both appearances | `gaps.md` *Not verified* | opened the six shots of the run at `9bc6e4e37` | holds: "Take this number", "Hand over", "Open the draft" and "Publish…" end 16 points before the list's edge in each shot that shows them |
| The second guard of the send and the old list of left-out fields are gone | `frame/design.md` *Removes* | `git grep` over `docs` and `apps/desktop` for the guard, the old comparison and their words, a sample | holds: neither stands, and no sentence found states either |
| Round 1's finding 1 is closed: the pull request's text | `trail/rounds/round-1.md` | read `pr.md` against `daemon-releases.ts#planRelease`, `daemon-release-close.ts` and `view/release.ts#openingOf` | holds: the three false sentences are gone, and the daemon's refusal before any call, the two-minute read of open and closing releases, the press that reads again and the refusal the press repeats are as the code does them |
| Round 1's finding 2 is closed: the module's header | `trail/rounds/round-1.md` | read `apps/desktop/src/renderer/view/release.ts:18` against `releaseMoves` and `showRelease` | holds: the header names what #1928 adds, as the code does it |
| First judged clause: a test holds the changed behaviour | `git show f66bcd0ca 16b6a07d4` | read the diff of the commits after the round's target | holds: outside the records they change one comment and no behaviour |
| Second judged clause: no format another program reads is altered | the same commits | read the same diff | holds: none is touched |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1928: a read of a release's close that finds nothing moved drops no plan in the dialog, and a case holds it | `apps/desktop/src/renderer/view/release.ts#releaseMoves`, `apps/desktop/src/renderer/release-dialog.ts#showRelease`, `apps/desktop/test/view-release.test.ts`, `apps/desktop/test/release-dialog.test.ts` | holds: `close.readAt` is not compared, and a case over the function and one in the built app hold it |
| #1928: a close that did move still drops the plan | the same function and its case; `apps/desktop/src/daemon/daemon-release-close.ts#followClose` | holds: the state, the close's pull request, merge commit and tag are compared. A release's pull request closed with no merge changes the close's sentence and hold alone, on which no plan rests |
| #1778: a row's last press stands clear of the list's scrollbar in both appearances, and the screenshot run's views of the dialog show it | `apps/desktop/src/renderer/index.html:976`, `apps/desktop/test/dialog-foot.test.ts`, `apps/desktop/test/release-dialog.test.ts`, the six shots | holds |

## Notes

No note.

```aicd
target: 242affaf0c7d2ef7b2a2dc82c0c116777e91421e against 87955e6451380e6e1ccd5c6dc70acb82ecb3a287
confirms: round-1#1
confirms: round-1#2
Verdict: cleared
```
