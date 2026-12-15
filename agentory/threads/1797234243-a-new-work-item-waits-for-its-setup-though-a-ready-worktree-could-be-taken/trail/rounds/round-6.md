# Review round 6: 1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken

```iadd
target: c30621543, fixes ed35217cc..c30621543
```

This is a verifying round over one merge of the base. The range `ed35217cc..c30621543` holds the records of round 5 and its deferral (`6e8bf16e2`, `cc7ce3e8b`), the orchestrator's records after it (`7caf42710`, `0236b254c`, `60eff8ba2`, `c781eac4e`, `85f244a75`), the base's commit `43df55b82` (#266's update from GitHub Releases) and the merge `c30621543`. The branch's own commits since round 5 change records alone, so the code the round reviewed is the merge's resolution, read with `git show --remerge-diff c30621543` and against both parents, and the work item against the merged tree. What the merge brought in from the base is other work, and the round read none of it beyond the places it meets this work's files.

Round 5's findings 1 and 2 were closed `deferred #1327`. They stand deferred there, and this round does not write them up again. No finding of round 5 was closed `fixed` or `rejected`, so no `confirms:`, `regression:` or `reopens:` line is owed. The facts carried from earlier rounds are coordinates only: the keeper is `apps/desktop/src/daemon/ready-worktree.ts` and its file `ready-worktrees-file.ts`. Every verdict below was reached at `c30621543`. `<root>` is the branch's worktree.

## Findings

### 1. The doc comment of `VIEWS` says the views `merged` and `check-failed` are drawn twice

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots.ts:11`
evidence: executed `grep -o -F 'and the view of the work item the run stores with its pull request merged' apps/desktop/test/screenshots.ts` at `<root>`, which printed two matches on line 11, where `git show 43df55b82:apps/desktop/test/screenshots.ts` and `git show 85f244a75:apps/desktop/test/screenshots.ts` held one each; read `apps/desktop/test/screenshots.ts:12`
```

Why it matters: the merge's resolution of `screenshots.ts` is this work's doc comment with the base's ending added. This work's text already ended with the clauses on the view `merged` and the view `check-failed`, and the base's added ending opens with those same two clauses before it goes on to the update's views. The resolution appended the base's ending whole, so the comment now says twice that the run draws the work item with its pull request merged, and twice that it draws the finished work item whose check `records` failed, each "taken back after its shot". The list below it, `VIEWS` at line 12, holds `merged` and `check-failed` once each and ends in the update's views, so the comment disagrees with the list it describes. The comment is the only account of the order in which the run draws the views. Whoever next edits the list reads it to know where a view stands, and a second description of a view that is drawn once sends that reader looking for a second draw. It decides nothing in the run, so it is a `should` and not a `must`.

The statements of the fact are the one comment. `git grep -F 'taken back after its shot' HEAD -- apps/desktop/test` printed the comment on line 11 alone, and the search is a sample of the fact's wording. The fix removes the repeated tail between the first `taken back after its shot, and the view of the work item the run stores with its pull request merged` and the `; and after the dialog "Open a release"`, so the clauses stand once, in the order of the list.

```text
apps/desktop/test/screenshots.ts:11, the docstring of VIEWS: after "..., each taken back after its shot, and the view of the work item the run stores with its pull request merged, which offers "Archive" in that pull request's place, and the finished work item's view once the stand-in for gh reads its pull request's check `records` failed at its head, with the row of that check ending in "Show output" and, after its press, the text GitHub gave of the failure under the row, taken back after its shot", the next words are "; and after the dialog "Open a release", the summary with the status line ending in the notice of a newer release, ...". The copy of those two clauses that stands between them is deleted.
```

```iadd
verdict: fixed 32fe302ff
answer: the repeated tail of the `VIEWS` comment is removed; the clause about the merged view and the failed check now stands once, before the base's update views, as `VIEWS` lists them.
location: `apps/desktop/test/screenshots.ts:11`
```

## Confirmations

What matched: the change still does what issue #135 asks after the merge. The merge changes none of the keeper's, the take's, the protocol's or the settings row's files, and `git diff --name-only 85f244a75 c30621543` lists, outside the work item's records, the base's update files and the nine files both sides changed. The nine are `agentory/config.json`, `apps/desktop/src/renderer/index.html`, `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.ts`, and the documents `README.md`, `README.ko.md`, `docs/design.md` and `docs/design.ko.md`. The issue's three bullets stand where rounds 1 to 5 read them, and nothing in the base's update work reads or writes a ready worktree.

What matched: each of the three resolved conflicts keeps both sides, except the comment of finding 1. In `agentory/config.json` the `screenshots` entry of `Check inputs` holds the base's list with `apps/desktop/test/screenshots-ready.ts` after `screenshots-release.ts` and `apps/desktop/test/screenshots-update.ts` after it, read in the remerge diff and against `43df55b82`. In `apps/desktop/test/screenshots-views.ts` the imports keep `keepNoneReady`, `readySettings` and `TAKEN_READY_SAYS` of this work and `type UpdateView` of the base, and `show` keeps its type `Record<Exclude<View, UsageView | UpdateView>, ...>` with `settings` turned into `readySettings(show.inbox, openSettings)` and `machine` leaving through `keepNoneReady`; `git diff 43df55b82 c30621543 -- apps/desktop/test/screenshots-views.ts` shows only this work's hunks on top of the base. In `apps/desktop/test/screenshots.ts` the list `VIEWS` is the base's 79 names, which this work did not change, with the update's views last.

What matched: the files both sides changed that git merged without a conflict keep both sides. `apps/desktop/src/renderer/index.html` takes this work's three rules for `#settings-ready-command` and the element `settings-ready-field` in the settings dialog, and the base's rules for `#update-notice` and `#update-page` and the element `update-dialog`; the hunks are at different lines and `grep -o 'id="[^"]*"' apps/desktop/src/renderer/index.html | sort | uniq -d` printed no repeated id. `apps/desktop/src/renderer/renderer.ts` takes this work's import and call of `redrawSettingsReady` and the base's import of `initUpdate` and `noticeButton`, its `updateNotice` entry of `initSidebar` and its `initUpdate()` call. `README.md` and `docs/design.md`, and their Korean twins, take this work's section on the ready worktree and row of the settings and the base's two paragraphs on the update and its row of the status line's notice, in different places. `daemon.ts`, `main.ts`, `menu.ts`, `preload.ts`, `ipc.ts` and `package.json` each changed on one side alone, so the merge took that side whole. `pnpm run typecheck` in `apps/desktop` exited 0 per the orchestrator's account, which the round read as a claim and did not run, since a run whose only question is whether the build passes at the target is the broad gate's.

What matched: this work's ready views still draw among the update views. The view `settings` turns keeping on and `machine` turns it off at its leave (`screenshots-ready.ts`, read), both before the view `release`, after which the update's views follow; `screenshots-update.ts` is typed through `UpdateView` and does not touch the settings dialog or the machine's queue. The view names this work uses are the base's, so the count of `screenshot-command.test.ts`, 79 views times six, holds at 474, as the orchestrator reports. The round did not run the screenshot run, which the orchestrator owes after a merge whose diff touches the paths the `screenshots` entry names.

What matched: the diff touches no seam this round could break with a test on both sides. The merge's own seams are the entry of `Check inputs` and the doc comment, which no test reads, and the wiring in `renderer.ts` and `index.html`, whose two sides' hunks join without overlap. No test of the repository reads the `screenshots` entry for the files it lists, and a missing file there would only leave a screenshot run untaken. The round took no break.

What matched: the records a later step acts on state nothing the merge contradicts. The correction rows of `frame/plan.md` *Judgments of the run* read as they stood at round 5, `c781eac4e` rewrote the Verified-by cells of phases 1, 3 and 4 to them, and the merge changes none of those texts. The base's update work does not change the rows *Older builds* or *A ready worktree no record names* of `frame/design.md`: its restart ends the app and leaves the daemon and its sessions running, which no sentence of this work's records says otherwise of.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at `<root>` printed no line and exited 0, so no case this change adds or changes is a candidate to judge, and no case needed a line of why it stands.

One subject: `apps/desktop/src/daemon/daemon.ts` the root still builds and wires each subject, and the merge changed it on neither side.

One subject: `apps/desktop/src/renderer/index.html` the file is the window's one page of markup and styles, and the merge added only the base's markup and rules for the update's dialog beside this work's settings row.

One subject: `apps/desktop/src/renderer/renderer.ts` the file is the renderer's entry that wires the window's modules and draws the lists, and the merge added only the base's import and the two calls of the update beside this work's redraw.

One subject: `apps/desktop/test/menu-dialogs.test.ts` the file holds the built app's dialogs that the menus open, and this round's range does not change it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the inspection of `inspection.md`, which names a commit before this merge, stands at HEAD. The merge changes code and not records alone, so the chain's inspection arm reads it as lapsed, and a new inspection is the orchestrator's to take after the broad run. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/inspection.md` | the orchestrator |
| The suite of `apps/desktop`, its typecheck and the screenshot run at the merged tree, as the broad gate and the heavy checks run them. The orchestrator's broad gate runs in the background, and the round started none. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` *Not verified* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff c30621543` at `<root>`, written to the scratch folder | Printed the three conflicts and the resolution of each; no other file differs from the automatic merge. |
| `grep -o -F 'and the view of the work item the run stores with its pull request merged' apps/desktop/test/screenshots.ts` at `<root>`, and the same on `git show 43df55b82:apps/desktop/test/screenshots.ts` and `git show 85f244a75:apps/desktop/test/screenshots.ts` | Two matches at `c30621543`, one at each parent. |
| `grep -o 'id="[^"]*"' apps/desktop/src/renderer/index.html` through `sort` and `uniq -d` at `<root>` | Printed nothing, so no id repeats after the merge. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at `<root>` | Named `apps/desktop/src/daemon/daemon.ts` (994 lines, 990 at the merge base), `apps/desktop/src/renderer/index.html` (1885, 1874), `apps/desktop/src/renderer/renderer.ts` (876, 875) and `apps/desktop/test/menu-dialogs.test.ts` (811, 758), each past the guide of 800, and exited 0. The `One subject:` lines above answer each. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at `<root>` | Printed no line and exited 0. |
