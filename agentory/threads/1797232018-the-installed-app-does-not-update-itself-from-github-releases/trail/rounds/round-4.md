# Review round 4: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

```iadd
target: f91f1bd94, fixes bac1e97b8..f91f1bd94
```

This round is a verifying round whose range holds a merge of the base, `5c3eb09c5`, so it opened `skills/code-review/merge-round.md` and reviewed as that file states. It opened round 3's record first, then read issue #266 through `gh issue view 266` and the branch's `routing.md`. The range holds the merge, whose first parent is the branch before it and whose second parent is the release branch at the commit that holds #70's pull request, and `f91f1bd94`, which writes a row of `frame/plan.md` *Judgments of the run* and a line of `changelog.md`. The branch's own commits in the range change no code: `git diff bac1e97b8 cbc7543c0` was read for `apps/` and holds no line of it. The code the round reviewed is the merge's resolution, which it read by `git diff` of the merge against each parent, and the merged tree where this work's units meet #70's. What the merge brought from the base is other work items' text, and the round reviewed none of it.

In this record `<root>` is the worktree's top and `<scratch>` is this round's scratch directory outside the repository.

Facts carried and not established again: that `agentory/config.json` is where `Check inputs` stands, and that `apps/desktop/test/screenshots.ts` holds the one list of views `shots()` reads. Every verdict below is this round's own.

Round 3's two findings were closed `deferred #1324`, at the chain's third finding (`CLAUDE.md` *Review*), and they stand deferred there: finding 1, the entry name of a zip through the catch arm of `updateTrust`, and finding 2, the folder a zip's `./` mode leaves behind. The range changes neither `update-trust.ts` nor its test files, so this round writes neither up again and names no `confirms:`, `regression:` or `reopens:` line for them, since none is closed `fixed` or `rejected`. No other finding of rounds 1 to 3 is open: the earlier close blocks that read `fixed` were confirmed by the round after each.

## Findings

No finding. The merge resolution holds, and the round found nothing in the merged tree that contradicts a unit of this work's diff or a sentence of its records.

## Confirmations

What matched: the merge lost no view, path or import of either side. The round read each of the five conflicted files against both parents with `git diff cbc7543c0 5c3eb09c5` and `git diff 65097712d 5c3eb09c5`. The list of views, taken out of `apps/desktop/test/screenshots.ts` at each commit, holds 78 at the branch before the merge, 72 at the release branch and 79 at the merge. Against the release branch the merge adds exactly `update`, `update-download`, `update-downloading`, `update-failed`, `update-notice`, `update-restart` and `update-waits`. Against the branch it adds exactly `check-failed`, which stands at the 71st place before `release` at the 72nd, and the seven update views end the list. Executed, as a `diff` of the sorted lists.

What matched: the counts are right. 79 views in 6 shots each (three themes, two appearances) are 474, and `screenshot-command.test.ts` holds `toHaveLength(474)`, the same number as a set of file names, and `all[473]` as `desk-light-update-waits.png`, the last of the list. The Night watch lists of that test hold `night-watch-dark-check-failed.png` and `night-watch-light-check-failed.png` before the release's two, and the seven update files after them, in the order of the list. A Night watch run draws 79 times 2 shots, which is the 158 the row of *Judgments of the run* says. Executed: `node scripts/test-in-electron.mjs test/screenshot-command.test.ts` passed 8 of 8, and the list was counted as stated above.

What matched: `Check inputs`, the `screenshots` entry of `agentory/config.json`, holds the union of both sides. Against the release branch it adds `apps/desktop/test/screenshots-update.ts`, and against the branch it adds `fixtures/sample-gh/`, `screenshots-adoptions.ts` and `screenshots-check.ts`; `docs/design.md` and `apps/desktop/src/main/` stand in it, and the missing space after `screenshots-update.ts` that the branch's own entry had is gone. Executed, as a `diff` of the sorted members at the three commits.

What matched: `screenshots-views.ts` keeps both sides' imports. It drops `mkdirSync`, `mkdtempSync`, `dirname` and `afterAll`, which the release branch moved out with the adoptions' views into `screenshots-adoptions.ts`, and it imports `UpdateView` beside `checkViews` and `adoptionViews`, and types `show` as `Record<Exclude<View, UsageView | UpdateView>, ...>`, which this work's `screenshots.test.ts` completes with `update.show` and `update.leave`. `screenshots.test.ts` imports both `readsTheFailure` and `updateViews`, asserts the failure's calls and joins the update's views with the usage panel's, and its header comment names the failed check's text and the update's views, each at its place. `pnpm run typecheck` exited 0 at the merge, read from the spawn prompt's account as a claim; this round ran the one suite file above and not the typecheck, which is the broad run's.

What matched: git's automatic merges compose. `index.html` holds the update's notice and dialog styles and the dialog's markup, which this work added at the status line and before `hidden-dialog`, and #70's rows of a failed check at `#pull-request-list`, in separate places and with no id or selector in common. `renderer.ts` holds `initUpdate` and `noticeButton` beside #70's `takeCheckOutput` and `takeCheckOutputRefusal`, each import and each call once. `sidebar.ts`, `shared.ts`, `preload.ts` and `ipc.ts` are this work's alone, and #70's diff changes none of them, so the status line and the sidebar are touched by this work only: #70's failed check draws under a row of the work item's pull request list, a place the status line does not hold. The two do not meet at one element. Read.

What matched: `docs/design.md` and `docs/design.ko.md` hold both sides' rows. The release branch's change of the sentence "reads a stored pull request again through `gh`" and this work's row of the notice and the dialog, and its additions to the screenshot section's list, stand each once, and the edition of each language changed the same places. The `from:` text of the four `change` operations of `## Rule changes` still stands once in `docs/architecture.md` and `docs/architecture.ko.md`, since the merge changed those files only at the paragraph of the pull request's opening, which this work does not name. Executed: `git grep -c -F` of each `from:` printed 1.

What matched: the newest row of `frame/plan.md` *Judgments of the run* states the merge as it is. It says every view and path of both sides stands, that `VIEWS` holds 79 views, that the count is 474 shots and the last file `desk-light-update-waits.png`, that `screenshots-views.ts` stands at 859 lines, and that a Night watch run drew 158 shots. Each of those holds at the target, by the reads above and by `wc -l`. The row corrects no frame sentence and does not claim to, so it takes no correction row's opening. The commit `f91f1bd94` changes that row and `changelog.md` alone.

What matched: the change still does what issue #266 asks, and what worked before still works. The merge touches the app's code only through the three auto-merged renderer files and the screenshot lists, none of which changes the update's course, source or trust module, which stand as round 3 left them. Read.

What matched: this round touches no seam it had to break. The fix range holds no code of a unit and no wiring between modules beyond the lists that name each file's views, and the narrow run above holds the one list's counts. A break of `VIEWS` would be caught by `screenshot-command.test.ts` at its two counts, read from the test.

One subject: `apps/desktop/src/renderer/index.html` holds the markup and styles of the one page the window draws, and this work adds the update's dialog and notice to it beside the dialogs and notices it already holds.

One subject: `apps/desktop/src/renderer/renderer.ts` wires the window's parts, and this work adds the import and the one call of the update's part to it, as the file does for each part.

One subject: `apps/desktop/src/renderer/shared.ts` holds the state the window keeps, and this work adds one field, `update`, to it.

One subject: `apps/desktop/test/screenshots-views.ts` holds each view's way to the front and back, and the merge moved the adoptions' views out into their own file and added no view of this work's, so it holds that one subject at 859 lines against 858 at the merge base.

The four lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed are judged as follows:
- `paired bodies 17 tokens`, which names `package.test.ts:231` and `:235` with six cases that this work did not add: each of the two pins one arm of `updateConfigFinding` with its own sentence, and the other cases share only a body's size, so each stands.
- `paired bodies 47 tokens`, `update-source.test.ts:61` with `view-connection.test.ts:163`: they cover `updatesItself` and `noticeWithout` and share only the shape of three assertions, so the case stands.
- `paired bodies 77 tokens`, `update-trust-system.test.ts:117` with `:123`: the first holds `lstat` not following the entry's link and the sentence "holds no app", the second holds `readdir` listing a second entry and the sentence "more than one entry", each the one case of its arm on the Mac's own tools, so both stand.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: the file reads `VIEWS` itself, no file imports it, and the `export` stood at the release branch before this work, so the list stands as it did. `git grep -n -w VIEWS` found no other importer.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 6 was rewritten in place and no row of *Judgments of the run* records it, as round 3 recorded. The sentence agrees with the target. | `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/frame/design.md:70` |
| S7 still keeps the words "hands nothing to Electron's updater", which the correction row at `frame/plan.md:99` corrects, as rounds 2 and 3 recorded. | `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/frame/design.md:108` |
| The row records a decision on the trust check's arms and does not open with "Which frame statement this corrects:", as rounds 2 and 3 recorded. | `agentory/threads/1797232018-the-installed-app-does-not-update-itself-from-github-releases/frame/plan.md:101` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck and the suite at the target. This round ran one test file and nothing of the broad gate. | `trail/gate.md` | the orchestrator, by its broad run |
| The 158 shots of the Night watch run, which the row of *Judgments of the run* says differ only in per-run commit ids and times. The round read the lists that draw them and ran no screenshot run, since the run takes the machine's whole turn and the merge's diff changes lists and imports alone. | `apps/desktop/test/screenshots.ts`, `screenshots-views.ts` | the orchestrator, by its screenshot run after the merge |

## Probes

| Command | Result |
|---|---|
| `git show "<commit>:apps/desktop/test/screenshots.ts"` at `cbc7543c0`, `65097712d`, `5c3eb09c5` and `f91f1bd94`, the list of `VIEWS` read out and compared with `diff` | 78, 72, 79 and 79 views. Against the release branch the merge adds the seven update views alone, against the branch it adds `check-failed` alone, and the target's list equals the merge's. |
| `git show "<commit>:agentory/config.json"` at the three commits, the members of the `screenshots` entry sorted and compared with `diff` | Against the release branch the merge adds `screenshots-update.ts`, and against the branch it adds `fixtures/sample-gh/`, `screenshots-adoptions.ts` and `screenshots-check.ts`. |
| `node scripts/test-in-electron.mjs test/screenshot-command.test.ts` in `apps/desktop` | Exit 0, 1 file and 8 tests passed. |
| `git grep -c -F` of each `from:` of the `change` operations of `## Rule changes` in `docs/architecture.md` and `docs/architecture.ko.md` | 1 each. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` | Exit 0. It named `index.html` (1874 lines, 1857 at the merge base), `renderer.ts` (875, 871), `shared.ts` (819, 817) and `screenshots-views.ts` (859, 858). Each is judged under `## Confirmations`. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` | Exit 0. The four lines are judged under `## Confirmations`. |
