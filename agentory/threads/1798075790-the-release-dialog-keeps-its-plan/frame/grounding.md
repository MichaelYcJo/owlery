# Grounding: the release dialog keeps its plan, and its lists' rows stand clear of their scroll bar

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *Components and their states*, the row "A dialog" | The place of the rule of *Scope* item 3, and its Korean edition with it |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | Which appearances and themes the pull request's shots show |
| `docs/testing.md` *The layers* | The fields of a move are a case of `logic`; the built app holds what needs its window. A fact two guards hold has no case that can fail, which is why *Scope* item 2 leaves one |

## Facts

In the commands, `<out>` is a folder of the framer's scratch. Each probe was a test file of its own, `test/test_tmp_1928.test.ts`, run in `apps/desktop` as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_1928.test.ts` and removed since.

- **F1. The defect of #1928 stands, and the comparison in the window produces it.** `apps/desktop/src/renderer/release-dialog.ts` compares every field of a release but the milestone's reading and its failure. `executed`: a probe started the built app with an open release, typed a version and waited for the daemon's own timed read, with no stand-in for the timer. The file `releases.json` took a new `readAt` and nothing else, and the window had asked for the plan once. At the next lists, sent for a new commit in the repository, it asked a second time.
- **F2. The timed read alone sends the window nothing.** `apps/desktop/src/daemon/daemon-release-close.ts` sends the lists only where more than the time changed. So the drop comes with the first lists after a read, whatever they were sent for, and lists are sent often while agents work.
- **F3. What the daemon's plan reads of the releases.** `apps/desktop/src/daemon/daemon-releases.ts` and `apps/desktop/src/daemon/release-opening.ts`: the repository, the version, the state and the branch, for the release that holds the integration branch and for a stopped one of the version typed. The rest it reads from the remote (the default branch, whether the branch stands), from GitHub (whether the milestone of the version's title is open), from the repository's settings and from its files.
- **F4. Which kept fields tell that the remote or GitHub was changed by a release.** `apps/desktop/src/shared/protocol-release.ts`: `cutFrom` and the milestone from an opening's steps, the stop, which says that a step ran and may have left something, and of the close its pull request, its merge commit and its tag. The milestone's title changes at the close's rename. The branch, the remote, the default branch and the repository of a release are set when it is opened and do not change after.
- **F5. A stale plan starts nothing unseen.** `apps/desktop/src/daemon/daemon-releases.ts` reads the remote, the milestone and the holder of the branch again at the press that opens a release, and the setup command goes with the press as the dialog showed it.
- **F6. No press reaches the second guard of "Hand over".** `apps/desktop/src/renderer/release-dialog.ts`: the press sets the wait and draws the dialog in the same call, and the draw replaces each "Hand over" with one that is off while the wait stands.
- **F7. What the bar covers.** `executed`, by a probe in the built app (Electron 45.3.3, Chromium 156) with five open releases, on a Mac with the system's own setting for scroll bars, which draws them over the content and gives them no room: the list's inner width equals its outer width, 680px, and "Take this number" ended at the list's edge. With the pointer on the bar, the bar was 16px wide, so it covered the press's last 16px. At rest its thumb alone stood in that strip.
- **F8. The other lists of dialogs are covered in the same way.** `executed`, in the same probe: the elements inside a dialog that scroll were taken from the page by their computed style. They are the lists of the hidden repositories, the accounts, the folders an archive leaves out, the room of the usage hold, a removal, the records dialog, the conversations and the issues of the "New work item" form, the three lists of the release dialog, and two text fields. Filled with rows, "Show", the accounts' press and "Keep" ended at their list's edge, under the bar. `apps/desktop/src/renderer/dialog-lists.ts` makes further lists in a dialog, the one of a delete's losses among them.
- **F9. An inset taken from the list's scroll state holds S7, S8 and S9.** `executed`, by a second probe that added to the page a style rule: each `ul` and `ol` of a dialog is a container of its scroll state, and its rows take 16px at their end while it can scroll down its height. With thirty rows each list of F8, and a list of the losses' class, ended its rows' content 16px or more before its edge. With two rows each ended where it does today. The rows widened no list. At 21 heights about the point where the release list begins to scroll, each read over six frames, no list changed back and forth.
- **F10. The width is bound by the platform.** 16px is what this Chromium draws on macOS. A later Electron or macOS may draw another width, which the repository does not set.
- **F11. The size of the files.** `scripts/file-sizes.mjs` names a file past 800 lines and refuses one past 1,000. `executed`, `wc -l`: `apps/desktop/src/renderer/release-dialog.ts` 612, `apps/desktop/src/renderer/view/release.ts` 495, `apps/desktop/test/release-dialog.test.ts` 386. `apps/desktop/src/renderer/index.html` is on the script's list of exceptions.
- `unverified`: how the rows look on a Mac set to show scroll bars at all times, where the inset stands beside the bar's own room. The owner, or a Mac so set, answers it. S7 is stated so that its case holds there.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A third exception, `close.readAt` | The next field a read writes at each turn brings the defect back, as the milestone's reading and then the close's time did. | It repairs the instance and keeps what made two of them |
| A table that names each field of a release as a move or not, held by the type check | None in the window. | A field nobody named costs a plan that stays, which F5 shows to be harmless, so the table guards against little |
| Compare only what the plan reads (F3) | A stopped opening that pushed the branch, or a close that merged, would keep the plan read before it. | S2 and S4 ask for the drop |
| Compare the releases of the dialog's repository alone | Two checkouts of one remote are two repositories, and an opening in one changes what the plan of the other reads. | It narrows more than the defect asks |
| The daemon keeps no time, or sends none | The time is a field of the file that a daemon of an earlier build reads, and that build takes a close without it as none. | The window's comparison is what takes a time for a move |
| Keep both guards of "Hand over" and add a case that clicks a button the page has already replaced | It holds what no person can do. | A case for a guard nothing reaches, where the guard can go |
| Rows that end 16px early at all times | Each short list of each dialog ends its rows short of the fields and the foot under it. | It changes every dialog for the lists that scroll |
| The list reaches into the dialog's own padding, and its bar with it | The release dialog scrolls too, and the two bars then stand over each other: the list's took 1060 to 1075 of a dialog that ends at 1080 (`executed`, in the probe of F7), and the dialog's own is drawn at that end. | It moves the overlap to another place |
| `scrollbar-gutter: stable` | None: a bar drawn over the content takes no gutter. | It changes nothing where the defect is seen |
| A bar the page styles, which takes room | The bar no longer follows the system's setting, and the page draws the system's part itself. | `docs/design.md` *Tokens* leaves the scroll bar to the system |
| The release dialog's lists alone | The same bar stays over "Keep", "Show" and the accounts' press (F8). | One rule over a dialog's lists is no larger than one over three of them |
