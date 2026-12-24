# Review round 4: 1798111408-a-hook-that-does-not-end-holds-one-change

```aicd
target: 2577c828521c317def78889efac92876e8a5c7ec, fixes d10ce83c9..2577c8285
```

A round on the merge of the base, `0d7cc6f0b`, and the one commit after it. Round 3 left no finding open, so none is answered here. Nothing is open.

## Findings

None.

## Confirmations

What matched: both sides stand whole in what the merge resolved, read with `git show --remerge-diff`. It resolved by hand the imports of `daemon-chain-run.ts`, the rename in `daemon-work-items.ts`, the function `branchOfHead` in `worktrees.ts`, the import of it in `renamed-routing.ts` and the head comment of `daemon-branch-rename.test.ts`, and nothing else. The one `branchOfHead` left, in `worktree-git.ts`, is the function the base had exported, word for word in what it does. The types of the desktop app check.

What matched: what the rename says. `said` holds this work's words of a branch git did not finish making, the words of a rename git did not end well, and #1959's sentence of a row that could not be written, in that order, each closed as a sentence of its own. The person's answer and the log at the close are given the same text (`apps/desktop/src/daemon/daemon-work-items.ts:371`).

What matched: a rename the close ends, in both states of the row. Where the row is written, the case of E2 holds it, and the next daemon commits it. Where it cannot be written, probe T1 finds the branch and the store on the new name, git ended, and one line of the log with both sentences, the second naming the file and the row the person writes. The same rename ended at its limit gives the person that text in `done`. E2 of `frame/design.md` says that the row takes the new name before the close resolves. That holds but for a file that cannot be written, which #1959's own rule in `docs/architecture.md` states.

What matched: each git #1959 added that can run a program of the repository is under this work's limit and ends with the close. The commits of `daemon-word.ts#commitName` and `stages-before-build.ts#commitRouteOwes` go through `commitPaths` with the daemon's bounds, which hold the limit and the signal of the close. The rest are reads that start no hook, no filter and no file system monitor, so the rule this work writes does not reach them. `commit-reads.ts#fileReadAt` and `branchOfHead` still have the limit, through `worktree-git.ts#git`. `renamed-routing.ts#routingFound`'s read of the records at a branch's head, by `git ls-tree` and `git cat-file --batch` in `record-at-commit.ts`, has none.

What matched: the documents. #1959 and this work changed different paragraphs of both editions of `docs/architecture.md`, the merge took both, and neither says what the merged code does not do. The records' *Overlap with the release* foresaw the merge as it came: #1959 first, with E2 over its write of the row.

What matched: the list the delete's case met is one the product should send. `daemon-work-items.ts#deleteWorkItem` sends it after each refused delete that had begun. While a delete is under way the lists offer no resume of the work item's ended panes, so without that list a window would keep the offer away after the refusal. *Overlap with the release* names it too, in the row of #1952.

The list did not come with this merge. It came with the base merge `65d2f4197`, before round 1, by #1973, and the case fails at `d10ce83c9` as it does at `0d7cc6f0b`, in every run and by no race: the refused delete always sends that list, and the case took the first list of one work item it held. So the case was red at the targets of rounds 1 to 3, and no round ran it. The fix is right. `listedAfter` reads the lists sent after the answer, and the case still fails where the delete leaves the work item listed.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` this work adds one line, an import, and the file still holds the run of a work item's chain alone.

One subject: `apps/desktop/src/daemon/daemon-word.ts` this work adds one line, an import, and the file still holds the commit of what a work item owes, the person's words and the branch's new name.

`case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes over phases 1 to 3, the fixes and both merges. A file neither side of this merge touched can be red from the merge before round 1, as the delete's case was | `gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

Each ran in a clone, in `apps/desktop` where it is a test file.

| Command | Result |
|---|---|
| `git show --remerge-diff 0d7cc6f0b` | five files, each read whole |
| `node scripts/test-in-electron.mjs test/test_tmp_four.test.ts` (T1) | at the close and at the limit: the branch and the store on the new name, the row on the old one, the hook ended, and both sentences in the log or in `done` |
| `daemon-worktree-removal.test.ts` and `daemon-branch-rename.test.ts`, twice each | 2 and 13 passed each time |
| `renamed-routing.test.ts` | 7 passed |
| `daemon-worktree-removal.test.ts` as `0d7cc6f0b` holds it, twice at the target and once at `d10ce83c9` | both cases failed each time, on the list with "First name" |
| `tsc --noEmit -p .` | exit 0 |
| `node scripts/documents-check.mjs` | passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `daemon-chain-run.ts`, 967 lines against 966, and `daemon-word.ts`, 830 against 829 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line |
