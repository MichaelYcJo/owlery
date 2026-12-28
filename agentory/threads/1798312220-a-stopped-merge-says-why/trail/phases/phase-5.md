# Phase 5: 1798312220-a-stopped-merge-says-why

## What this phase found

### The merge of the base before the phase

`b126e2569` takes `release/next` in at `cdcd8f5fa` (#2154), which gives each merge Owlery makes a message that closes no issue. Three files met phase 4:

- `apps/desktop/src/daemon/release-merge.ts`: both stand. #2154 reads the message between the judgment of the merge and the last read of the base. A message that did not read is a failed read of phase 4's kind, `closeWait(message.why, "read", head)`, as the read of the base beside it is, since GitHub gave no answer to judge by.
- `apps/desktop/test/release-merge.test.ts`: both sets of cases stand. #2154's case of a message that does not read now asks for `readFailed: true`.
- `apps/desktop/test/release-settle-world.ts`: the stand-in for `gh` holds #2154's answer to the message and phase 4's to the queue, `queue-fails` among them.

### Departures from the frame, and gaps filled

- **The words of `tag` are "The release's tag waits for you".** #2065 adds a tag that its signature stops, which "stands on another commit" would tell falsely. #2065 then needs no kind of its own: `closeWait(says, "settle", tip)` for the settle and `closeWait(says, "tag", mergeCommit)` for the tag, which `stopOver` keeps over a merge already. H3's table and a row of *Judgments of the run* say so.
- **A refused commit of the branch's new name says nothing of the inspection where a word waits beside it.** The text of finding 2 of round 4 gave `lapses: true`. The comment of `apps/desktop/src/daemon/chain/says.ts#COMMIT_LAPSES` has the sentences of a name and of a route leave that out, since they stand also where no inspection is cleared. So `lapses` is `false` for both, which takes the offer of a merge on GitHub away and adds nothing. Judged against that comment.
- **A hold goes out of the untold ones only with the notice that tells of it.** The text of finding 3 of round 4 cleared them all at any hand-on, which would keep as told a hold found before the first whole read, whose notice was never gathered, once another notice went. `apps/desktop/src/daemon/daemon-notices.ts#NoticesSubject.untold` holds the work item's id until its own notice goes or a window connects.
- **The daemon's first lists still take a stored hold as told.** Finding 3 is closed for the holds a daemon finds by its own tries. A hold that the store keeps with the pull request stands in the next daemon's first lists, and `gaps.md` *Not done* says what that costs, with the same limit of a release's stop. Telling it there would tell each hold of an earlier build's store at the first start after an update.
- **A stop that comes while its repository's dialog is in front counts as told.** `InFront` of `apps/desktop/src/shared/notices.ts` gains the repository whose dialog is open, and S15 does not say what becomes of the stop once the dialog closes. It is noted as told, as a hold of the work item in front is.

### What the window decides by, beside what follows

- The notification of a release and the row its click opens both read `ReleaseClose` of the same lists: the notification `stops`, the row `says`. `daemon-release-close.ts#keep` writes the two in one write.
- The click reads the release and its repository from the window's lists at the click, and `openRelease` reads the repository from the same lists.
- Whether a stop was told is `releaseStopsTold`, by the key of `is` and `at` in the daemon and in the window, through one function.

### The account of the search

The facts the change removed or changed: what a click on a notification opens; which kinds of event the one rule tells of; that a hold is stored as it is found; that a refused name or route offers the merge on GitHub; the words of the stop `tag`; and that a refusal of either kind is `itself` where the line names what the person would end.

```
git grep -n -i -E 'A click opens Owlery at the work item|request/<id>|question screen at a request|the window alone' -- docs apps/desktop/src apps/desktop/test
git grep -n -E 'mergesLeftTold|wayBacksTold' -- apps/desktop/src docs
git grep -n -i -E 'last hold found|as it is found|whether or not it was told|told or not' -- docs apps/desktop
git grep -n -i -E 'or merge the pull request on GitHub yourself|merge on GitHub' -- docs apps/desktop
git grep -n -i -E 'notif' -- docs/product.md docs/architecture.md docs/design.md docs/aicd.md docs/testing.md docs/roadmap.md
git grep -n -i -E 'stands on another commit|tag waits' -- docs apps/desktop
```

What they print and the build leaves:

- `apps/desktop/src/main/notice-click.ts` "What a click on the notification with this identifier opens": R4 has it stand, and it reads each target through the one reader.
- `apps/desktop/src/shared/notices.ts` on the notices of sessions, and the cases of `apps/desktop/test/notices.test.ts` and `apps/desktop/test/notice-click.test.ts`: the window alone is what those targets open.
- `apps/desktop/src/shared/merge-left.ts` "the last hold found for each work item": it is the caller's map, which still holds what was found.
- `apps/desktop/src/daemon/base-adds-nothing.ts`, `apps/desktop/src/daemon/pull-request-watch.ts`, `apps/desktop/src/daemon/release-close.ts` and `apps/desktop/src/daemon/release-settle.ts` on a merge on GitHub: their merges wait for no word of the person's.
- `docs/architecture.md` "A click on the notification or on the Dock icon shows the window again": it is of a closed window, and holds.
- `docs/product.md` *Foundation* on the notification of a delegated merge: it is of a work item's.
- `apps/desktop/src/shared/protocol-release.ts` "the release's tag stands on another commit (`tag`)" and `apps/desktop/src/daemon/release-close.ts` "A tag of the release's name stands on another commit": the one reason of that stop until #2065 merges.

### The files run

The search below finds the cases that name a changed file, unit or field. The phase adds no read of git, so no case that counts git's processes was looked for. The three merged files were run by the cases that name them.

```
git grep -lE 'release-stops|noticesBetween|keptLists|readOpens|opensText|noticeOpens|NoticesSubject|daemon-notices|merge-waits|wordsRefused|routeCommit|commitRefusedSays|toldMerge|mergeTold|mergesLeftTold|releaseStopsTold|wayBacksTold|merge-left|refusedOf|markWaits|WordSubject|daemon-word"|chain-start-refusal|release-dialog|openRelease|notice-opens|notifications"|noticeStandIn|__notifications' -- apps/desktop/test
```

Left out are `apps/desktop/test/screenshots.test.ts`, which the orchestrator runs, and `apps/desktop/test/role-session-proposal-dialog.test.ts`, which runs a real session. The files run at `65491e979`, `R` being `node scripts/test-in-electron.mjs` in `apps/desktop`:

```
R <the 82 files below>
      Tests  1380 passed (1380)
```

`approval-line`, `chain-gate`, `chain-pull-request-merge`, `chain-restart`, `chain-start-refusal`, `chain-start-stopped`, `chain-word-during-build`, `cut-files-merge`, `cut-stage-files`, `daemon-archived-record`, `daemon-branch-facts`, `daemon-bring-up`, `daemon-merge-leaves`, `daemon-merge-pass-left`, `daemon-merge-pull-request`, `daemon-new-inspection-pane`, `daemon-new-inspection`, `daemon-notices-merge`, `daemon-notices-pane`, `daemon-notices-run`, `daemon-notices`, `daemon-pane-agents`, `daemon-release-close-stops`, `daemon-release-close`, `daemon-release-hold`, `daemon-release-left-out`, `daemon-release-number`, `daemon-release-settle-judgment`, `daemon-release-settle`, `daemon-releases`, `daemon-route-work-item`, `daemon-stage-turn`, `decisions-and-questions`, `dialog-foot`, `draft-releases-view`, `file-sizes`, `heavy-merge-head`, `heavy-merge-mended`, `heavy-reads-merge`, `heavy-reads`, `held-answers`, `layers`, `menu-dialogs`, `merge-ask`, `merge-holds`, `merge-left-view`, `merge-left`, `merge-message`, `merge-waits`, `notice-click`, `notice-process`, `notice-program`, `notices-with-no-window`, `notices`, `notification-click`, `pane-tabs`, `prerequisites-turn`, `publish-draft-view`, `pull-request-comments-view`, `pull-request-watch`, `question-screen`, `release-close-github`, `release-close-stops`, `release-dialog-word`, `release-dialog`, `release-merge`, `release-stop-app`, `release-stop-notices`, `repositories`, `screenshot-command`, `taken-back`, `usage-hold-turns`, `view-menus`, `view-notifications`, `wait-app`, `watch-merge-end`, `watch-merge-persons`, `watch-merge-unread`, `watch-merge-waits`, `watch-merge`, `work-item-menu`, `worktree-stands`.

Then, at `4f27a36b6`, the file changed after that run, with the two whose cases changed last and the ones that read the whole tree:

```
R test/notices-with-no-window.test.ts test/repositories.test.ts test/release-stop-notices.test.ts test/citations.test.ts test/file-sizes.test.ts test/layers.test.ts
      Tests  90 passed (90)
```

The run on the real path is `apps/desktop/test/release-stop-app.test.ts`: the built app with its own daemon over a real clone and a bare remote. The release stops as `settle` once its work reads merged, with the window for S15 and S17, and for S16 while the app is quit. The program that shows notices is a stand-in there, so nothing shows that macOS shows the notification.

Both of its cases passed with each call of `gh` and the program answered two seconds late, and so did the five rows of "is told by the daemon once where the commit of" with a hook that takes two seconds more.

### The cases shown able to fail

Each was broken one place at a time in a clone of the branch, by `agentic mutate`, `R` as above with `--bail 1`:

```
agentic mutate apps/desktop/src/shared/release-stops.ts --tests "R test/release-stop-notices.test.ts" <7 --replace pairs>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (16.7s)
agentic mutate apps/desktop/src/shared/notices.ts --tests "R test/notices.test.ts test/release-stop-notices.test.ts" <7 --replace pairs>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (17.6s)
agentic mutate apps/desktop/src/daemon/daemon-notices.ts --tests "R test/daemon-notices.test.ts" <9 --replace pairs>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (24.6s)
agentic mutate apps/desktop/src/daemon/merge-waits.ts --tests "R test/merge-waits.test.ts" <5 --replace pairs>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (10.6s)
agentic mutate apps/desktop/src/renderer/view/notice-opens.ts --tests "R test/view-notifications.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.6s)
agentic mutate apps/desktop/src/daemon/daemon-word.ts --tests "R test/watch-merge-waits.test.ts -t 'is told by the daemon once'" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (138.6s)
agentic mutate apps/desktop/src/renderer/release-dialog.ts --tests "R test/notices-with-no-window.test.ts -t 'raises each notice'" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (8.8s)
agentic mutate apps/desktop/src/renderer/renderer.ts --tests "R test/notices-with-no-window.test.ts -t 'raises each notice'" <3 --replace pairs>
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (46.7s)
agentic mutate apps/desktop/src/renderer/renderer.ts --tests "R test/notices-with-no-window.test.ts -t 'raises each notice'" <the survivor>
red: the cases failed against the mutation (exit 1) (28.7s)
agentic mutate apps/desktop/src/daemon/daemon-notices.ts --tests "R test/release-stop-app.test.ts -t S16" <2 --replace pairs>
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (114.6s)
```

The three cases the inspection of the first pull request asked for, each red at its own assertion:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --tests "R test/daemon-merge-pass-left.test.ts" <2 --replace pairs, a merge left under way as the person's always and never>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (361.0s)
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --tests "R test/daemon-bring-up.test.ts -t A10" <1 --replace pair, a pane's stage as the person's>
red: the cases failed against the mutation (exit 1) (630.7s)
agentic mutate apps/desktop/src/daemon/worktree-stands.ts --tests "R test/worktree-stands.test.ts" <1 --replace pair, git's silence as an answer>
red: the cases failed against the mutation (exit 1) (1242.2s)
```

The first survivor was the releases the window compares with. The case now has a release that had stopped before the window came. The second is the `ready` that names no stop as told. The window that comes back holds the stop in its first lists there, so it tells nothing either way. The field matters where the stop went away and comes back, which the case of `apps/desktop/test/daemon-notices.test.ts` "is told by the daemon once, though the stop goes and comes again" holds for the daemon, and the stand-in's release 6 in `apps/desktop/test/notices-with-no-window.test.ts` for the window.

Cases that drive another program:

- `apps/desktop/test/release-stop-app.test.ts` "is told by the window once": the empty list of notifications stands on the close waiting for the work item's pull request, which the stand-in shows open until `merges`; `merges` presses once the window's refresh button is at rest and returns once the daemon answered, by `pressRefresh`; the click stands on the notification, shown reached by the wait on `window.__notifications`; the read of what was raised stands on the row in the open dialog, shown reached by the wait on both
- `apps/desktop/test/release-stop-app.test.ts` "is told by the daemon once while the app is quit": the quit stands on the read of the close, shown reached by the wait on the file `held`, which the stand-in for `gh` makes while the case holds it; the release of that read stands on the app's end, shown reached by `untilGone`; what was told stands on the program's run, shown reached by the wait on `runs`; the count after the second start stands on the window having drawn its first lists, shown reached by the wait on the release's row
- `apps/desktop/test/notices-with-no-window.test.ts` "raises each notice the daemon hands it": the click stands on the notifications of the second lists, shown reached by the wait on their count; the third lists go once the dialog is open, shown reached by the wait on `open`; the count after them stands on their row, shown reached by the wait on the new commit in the dialog
- `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once where the commit of": the row added runs the case's waits as they stood, and its two acts stand on the read that found the decision, shown reached by `holdsOn`, and on the reversal in the lists, shown reached by the wait on the decision's state
- `apps/desktop/test/daemon-bring-up.test.ts` "merges nothing while a pane of the work item runs a stage" and `apps/desktop/test/daemon-merge-pass-left.test.ts` "keeps what the person resolved and staged" and "takes back at no read of the watch": the read added stands on the pull request's sentence, shown reached by the wait before it, and the two come in one list
- `apps/desktop/test/worktree-stands.test.ts` "asks the commands of today": reads what the call returned, once its git ended
- none in `apps/desktop/test/release-stop-notices.test.ts`, `apps/desktop/test/release-close-stops.test.ts`, `apps/desktop/test/notices.test.ts`, `apps/desktop/test/notice-click.test.ts`, `apps/desktop/test/view-notifications.test.ts`, `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/repositories.test.ts`: values alone; `apps/desktop/test/daemon-notices.test.ts`: the subject on a clock of the case's own; `apps/desktop/test/daemon-pane-agents.test.ts`: an argument its comparison gained
