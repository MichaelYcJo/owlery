# Inspection: 1797934796-a-delegated-merge-waits-while-its-release-closes

## Claims re-run

The rows before the last three ran at bd3b2888e. `git diff --quiet bd3b2888e b51850ad9 -- apps scripts` exits 0, so they stand at b51850ad9. Each command ran in `apps/desktop` of a clone, on the code of the audited commit but where the row names another state of it. The probe file `test_tmp_i2.test.ts` built its cases on `besideWork` of `test/daemon-release-settle.test.ts`: a `closing` release with a settled tip that Owlery merges, and the delegated work item 2, whose branch commits `Merge` as `the person` and whose #1002 is open. The close first says that it waits for #1002, and the change comes after that. A `git` placed before the real one refuses each call that the row names.

| Claim | Source | Command | Result |
|---|---|---|---|
| A failed read never ships the release without work whose merge the person kept, the reason of the verdict on 785820017 | `frame/plan.md`, the row of 2026-12-23 on what the close could not read | `node scripts/test-in-electron.mjs test/test_tmp_i2.test.ts -t ZZ`, with these calls refused one at a time: `rev-parse` of the branch, each `rev-parse`, each `ls-tree`, `cat-file --batch`, `cat-file blob`, each `cat-file`, `show`, and every git call | holds: nothing merged and nothing tagged. The close waited for #1002 or kept git's words |
| The same where the branch and its worktree are gone | the same row | the same file, with both removed | holds: it waits for #1002 and names it |
| The turned default keeps a release waiting for no work whose merge it reads as Owlery's | `trail/rounds/round-3.md`, *Confirmations* | the same file, with the committed `Merge` as `Owlery` | holds: `merged 92`, tagged and `closed`, with no sentence of a wait |
| Work with no branch yet holds no close, and each wait of the turned default has an end | `round-3.md`, the close of finding 1, and `trail/rounds/round-4.md` | `agentic mutate src/daemon/daemon-release-close.ts` with three breaks: without the line for a null branch, with the `catch` answering `true`, and without the merge GitHub's list gives, with `test/daemon-release-settle.test.ts` | holds: 3 red, and the file passes unbroken |
| The cases of a17c31188 are red without it | a17c31188 | `node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts -t "closing release whose own pull request is open"`, with `daemon-release-close.ts` of the commit before it | holds: the five cases of a failed read or a branch that is gone and the two of a wait's end failed |
| Work renamed in the window does not hold the close by its routing until the new name is committed | `docs/architecture.md:559`, `docs/architecture.ko.md:559`, `changelog.md:10` | the probe file, `renameWorkItem` with the branch, first with a `pre-commit` hook that exits 1, then with none, at bd3b2888e | holds: with the commit refused the release is merged and tagged with #1002 open, and with the commit made it waits |
| One failed read lifts the hold in an `open` release whose settle's pull request for the tip was closed, where git cannot read whether a delegated work item's merge is Owlery's | `docs/architecture.md:559`, `docs/architecture.ko.md:559`, `changelog.md:9` | `node scripts/test-in-electron.mjs test/test_tmp_i4.test.ts -t YY` at b51850ad9: that state, with `rev-parse` of the branch of delegated work item 2 refused and its #1002 open, first with an old `gaps.md` at the tip and work of no release, then with nothing left to settle, then with the old `gaps.md` and work of the release | does not hold as written: the hold is lifted in the first state alone. In the other two it stands (`holdsSince` unchanged), and the release is tagged once git answers |
| The wording of b392155ad is true | `docs/architecture.md`, `docs/architecture.ko.md` and `changelog.md` of b392155ad | the same three runs, and a read of `daemon-release-settle.ts#startSettle` and `release-settle-judgment.ts#judgmentRead` | holds: it names the two conditions that the last two states lack |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The hold runs from the settle's pull request to the tag, and is said on the waiting work item | `apps/desktop/src/daemon/release-hold.ts`, `daemon-release-close.ts`, `daemon-release-settle.ts` | holds, but for the failed read above, which #1837 holds |
| A delegated work item that clears while its base's release reads `closing` does not merge, and its row names the release | `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`, `daemon-pull-request.ts#mergeRead`, `apps/desktop/src/renderer/view/line.ts` | holds: the failed read above lifts the hold of an `open` release alone |
| The merges held go ahead once the release's tag is pushed | `daemon-release-close.ts#keep`, `daemon-pull-request.ts#readBase` | holds |
| A person's own merge on GitHub is not held | `mergeOwed` is the watch's alone, and `daemon-merge-pull-request.ts` reads no hold | holds |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* states the hold, in both editions | `docs/architecture.md:559`, `docs/architecture.ko.md:559` | holds, but for the sentence the verdict names |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/rounds/round-3.md`, *Confirmations*, "holds again once it goes on", of a failed read that lifts the hold | It is true only once the late work has merged into the branch or its pull request is closed. The probe's next reads, with git answering, left the hold lifted |

```aicd
target: 785820017 against 386943501
Verdict: withheld reason: round-2#1 does not hold: `apps/desktop/src/daemon/daemon-release-close.ts:348` and `:351` still leave out a work item whose committed routing keeps its merge with the person, where one `git show` of `fileAt` fails, where `branchHead` fails, or where the local branch is gone, and a `closing` release is then merged into the default branch and tagged without that work, which line 344 of that file, line 10 of `changelog.md` and line 559 of both editions of `docs/architecture.md` say cannot happen
```

```aicd
target: bd3b2888e against 0323de109
Verdict: withheld reason: two sentences of the change are false at HEAD in the states deferred to #1837. (1) Line 559 of `docs/architecture.md` and of `docs/architecture.ko.md` says that a read that fails does not end the hold, and line 9 of `changelog.md` that a close that fails keeps it, while in an `open` release whose settle's pull request was closed one refused read of a delegated work item's branch lifts it, and it stays lifted. (2) Line 559 of both editions and line 10 of `changelog.md` say that work whose merge the person kept in the routing its branch commits holds the close as before, while after a rename in the window whose commit was refused the release is merged and tagged without that work
```

```aicd
target: b51850ad9 against 0323de109
Verdict: withheld reason: the sentence on the failed read is false at HEAD in two states it covers. Line 559 of `docs/architecture.md` ("One failed read does lift it (issue #1837)"), line 559 of `docs/architecture.ko.md` ("다만 실패한 읽기 가운데 하나는 이를 풉니다") and line 9 of `changelog.md` ("One failure lifts it (#1837)") name an open release whose settle's pull request was closed, and there the hold stands where nothing is left for the settle, and where the delegated work item is the release's own. The text of b392155ad for those three places settles it whole
```
