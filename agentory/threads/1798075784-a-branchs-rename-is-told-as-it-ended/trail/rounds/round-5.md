# Review round 5: 1798075784-a-branchs-rename-is-told-as-it-ended

```aicd
target: f72a90e95, fixes 0931305e1..f72a90e95
```

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: `docs/architecture.md:83` and `docs/architecture.ko.md:83` now except a creation that failed once its branch was made, with its upstream where it follows a remote's. That covers the undone creation from an issue (`apps/desktop/src/daemon/daemon-creation.ts:49`), which writes no upstream, and the refused one (`apps/desktop/src/daemon/worktrees.ts:346`). Both editions say the same, and each `to:` of `## Rule changes` stands in the target's document and each `from:` in the base's. The code did not change since round 4, so its run of the case stands.

What matched: the paragraph of both editions, read against each place that ends one of the three commands at its limit. The callers were listed by a search for `inConfigTurn`, `commitRunner`, `renameBranch`, `removeBranch` and `createWorktree` in `apps/desktop/src`.

- **A rename** (`apps/desktop/src/daemon/daemon-work-items.ts:314`): the window is told by the error, or by `said` where the branch bears its new name.
- **The making of a tracking branch**, and the removal beside it (`apps/desktop/src/daemon/worktrees.ts:263`): the creation's refusal tells the window, for the making, the write of the upstream and the removal.
- **The removal at a delete, and at a removal of the repository** (`apps/desktop/src/daemon/daemon-work-items.ts:486`, `apps/desktop/src/daemon/daemon-repositories.ts:213`): the error or `said` tells the window.
- **The removal after a creation that failed later**: `worktrees.ts:346`, and `undoCreation` for a creation from an issue, for one that checked out a remote's branch, and for the earlier work items of a hand-over whose later one failed. The log tells it, as the exception says.

A push's write of the upstream is named among the writers and not among the three commands with a limit, and it has none (`apps/desktop/src/daemon/github.ts:373`). The other sentences of the paragraph hold as round 4 left them. The first two rows of `## Nits` are what the reading found beside these.

What matched: the two rows of `gaps.md` `## Not done`. The one on the race says what the answers were in the probes of rounds 3 and 4: both commits named where the other branch does not hold the branch's commit, and "put back" where it does. The one on the failed read of the refs says what `trackingBranch` answers there, that no case holds it and that nothing is lost, as round 4 measured.

What matched: the chain on `renameBranch` and `putBack` stands at its second round, and this round adds nothing to it.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves one to judge.

## Nits

| What differs | Location |
|---|---|
| "The window says that git was ended" does not hold at one delete: of an archived work item, where git was ended after it removed the branch and the removal of the archive's store then fails. `deleteOne` throws the store's error, and the sentence `removeBranch` gave is dropped, with no line in the log. It takes two rare failures in one delete, and nothing is lost by it: a second delete finds the branch gone and goes on. Read, and not run. A row of `gaps.md` *Not done* holds it: "Where a delete of an archived work item has git ended after it removed the branch, and the archive's store then cannot be removed, the window says why the store was not removed and not that git was ended. Nothing is lost by it." | `apps/desktop/src/daemon/daemon-work-items.ts:487` |
| The commands that put a half-made rename back have limits of their own. Where git's own error ended the rename and the git that moves the name back is ended after it moved it, the window shows the first git's words and that the branch was put back, and not that the second was ended. No hook runs there, so only a disk that does not answer would do it, and what the window says of the branch is right. The paragraph speaks of the rename's own command, so its words can stay | `apps/desktop/src/daemon/branch-rename.ts`, `putBack` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target | the target | the broad run |

## Probes

| Command | Result |
|---|---|
| None: the code did not change since round 4 | |
