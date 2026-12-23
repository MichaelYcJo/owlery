# Inspection: 1798017255-a-closing-release-waits-for-work-the-person-kept

## Claims re-run

The rows up to *The second audit* ran at 235297059, and the rows that name it at 84336a3f6. Each command ran in `apps/desktop` of a clone at that commit, and each break was restored after its run. `<run>` is `node scripts/test-in-electron.mjs`.

| Claim | Source | Command | Result |
|---|---|---|---|
| The new cases fail against the code before the change | `trail/phases/phase-2.md` and `trail/phases/phase-3.md`, *Runs* | `<run> test/daemon-release-left-out.test.ts test/daemon-release-settle.test.ts -t 1837`, with the base's `daemon-release-close.ts`, `release-hold.ts`, `settle.ts`, `daemon-pull-request.ts` and `daemon-pull-request-comments.ts` | holds: exit 1, 17 failed, among them A1, each row of A2, A3, A9, both rows of A10, A12 and the A14 rows on a gone worktree and on a pull request stored closed and then merged |
| A read that fails in `mayLeaveOut` has the close wait | `trail/phases/phase-2.md`, *Runs* | `<run> test/release-left-out.test.ts`, with the `catch` returning true | holds: exit 1, 3 failed, the refused `merge-base` among them |
| A routing of the branch's name answers alone | `trail/phases/phase-3.md`, *Runs* | the same file, without `if (own.length > 0) return own;` | holds: exit 1, the A8 case failed |
| The close's call of `mayLeaveOut` is held by cases | `trail/phases/phase-2.md`, *Runs* | `<run> test/daemon-release-left-out.test.ts -t A1`, with the call replaced by `mayLeaveOut !== undefined` | holds: exit 1, 10 failed, the four rows of A1 and A2 among them |
| The store's step for a merge GitHub lists is held by cases | `trail/rounds/round-1.md`, finding 1 | `<run> test/daemon-release-left-out.test.ts -t A14`, with the store's write taken out | holds: exit 1, 3 failed: work kept in its routing, work kept in the window, and delegated work left out |
| No failed read lifts the hold after the settle's pull request was closed | `trail/phases/phase-3.md`, *Runs* | `<run> test/daemon-release-settle.test.ts -t 1837`, with `liftsHold` replaced by `!owed.owed` | holds: exit 1, 4 failed: A9, both rows of A10, and the release branch's own work |
| A newest tag that git refuses to read fails the read | `trail/phases/phase-3.md`, *Runs* | `<run> test/daemon-release-settle.test.ts test/settle.test.ts -t A12`, with `newestTag` giving null in place of the throw | holds: exit 1, 2 failed |
| The pull request says why Owlery does not merge where the worktree is gone | `trail/rounds/round-1.md`, finding 2 | `<run> test/watch-merge.test.ts -t 1837`, with the check of the folder never true | holds: exit 1, both rows failed |
| The watch reads in the repository's folder where the worktree is gone | `trail/phases/phase-3.md`, *Runs* | `<run> test/daemon-pull-request.test.ts test/daemon-release-left-out.test.ts -t A14`, with `ghFolder` giving the worktree | holds: exit 1, 6 failed |
| The release ships without kept work, in the last state the changelog names, where the release already holds a routing in the work's folder | `changelog.md:5` | a probe on the harness of `test/daemon-release-left-out.test.ts`: the branch's earlier commits, its kept routing among them, merged into the release's branch; the window's rename refused by a hook; the worktree's folder removed. Once with the routing still at the release's tip, and once with `git rm` of the work's folder pushed there, as a settle makes it | does not hold: both releases read `closed` with #1002 open and `merged 92` called, and in the second the release's tip held no routing in the work's folder |
| A newest tag whose object the clone cannot read starts no settle | `changelog.md:6` | a probe on the harness of `test/daemon-release-settle.test.ts`, with the annotated tag's object unreadable | holds: the row gives git's words, the hold stood and no pull request was opened. The fetch refused before the tag was read |
| The moved cases are the same cases | `trail/phases/phase-1.md` | each line commit 8d8de06c3 took from `test/daemon-release-settle.test.ts`, looked for in the three files it wrote | holds: only an import, the header's end and the `const` or `function` openers that gained `export` differ. The later changes to four of the moved cases are the ones `frame/design.md` `## Removes` and `trail/phases/phase-2.md` name |
| Each item of `## Rule changes` is what `docs/` changed | `frame/design.md` *Rule changes* | a script that applies the ten items to the base's two editions and compares | holds: each `from` stands once, and both editions come out byte for byte |
| The second audit: the release ships without kept work where the release's branch held a routing in the work's folder when the work's branch last shared a commit with it, also once the settle has removed that folder | `changelog.md:5` | the same probe at 84336a3f6 | holds: both releases read `closed` with `merged 92` called, one with the routing at the release's tip and one without it |
| The second audit: each item of `## Rule changes` is what `docs/` changed | `frame/design.md` *Rule changes* | the same script, against the base at 50364b7c1 | holds: each `from` stands once, and both editions come out byte for byte |
| The second audit: the merge of the base changed nothing of the close, the hold, the settle or the watch | commit 84336a3f6 | `git diff --name-only 235297059 84336a3f6` over the source and test files of the release, the settle and the pull request | holds: it names none of them. Only the two editions of `docs/architecture.md` were changed on both sides |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1837: after a rename whose commit has not happened, the close waits for work whose routing in the worktree keeps the merge, and a case with a refused commit holds it | `apps/desktop/src/daemon/release-left-out.ts#mayLeaveOut`, `apps/desktop/test/daemon-release-left-out.test.ts` (A1 to A3) | holds, with the window's own rename and a real `pre-commit` hook |
| #1837: a failed read ends no hold | `apps/desktop/src/daemon/release-hold.ts#liftsHold`, `apps/desktop/src/daemon/settle.ts#newestTag`, `apps/desktop/src/daemon/daemon-release-close.ts#openClose` | holds: a read that fails has the close wait for the work item, gives a directory a reason, refuses the version, or ends the read of the close |
| #1837: the sentences of `docs/architecture.md`, in both editions, that name the two states go | `docs/architecture.md`, `docs/architecture.ko.md` | holds: neither names #1837 |
| #1837: the sentence does not call a closed pull request open | `apps/desktop/src/daemon/daemon-pull-request.ts#ghFolder`, the A14 cases | holds, with the worktree gone and with the branch gone too |
| #1838: the second subject's cases stand in a file of their own with its header and layer, the shared helpers in `release-settle-world.ts`, and the cases that begin and lift the hold stay | `apps/desktop/test/daemon-release-left-out.test.ts`, `apps/desktop/test/release-settle-world.ts`, `apps/desktop/test/daemon-release-settle.test.ts` | holds |
| #1838: the same cases run before and after | commit 8d8de06c3 | holds |

## Notes

No note.

```aicd
target: 235297059742aee4dc89fe38224346e73d9a76a5 against 52b3183b8c886bd232b796612a7b47586af79162
Verdict: withheld reason: the crafter's changelog.md:5 lists the states in which a release still ships without work whose merge the person kept, and gives the last as "where the release already holds a routing in the work's folder"; at HEAD the release ships without that work also where it no longer holds one, since its settle removed the folder, because apps/desktop/src/daemon/release-left-out.ts#answering asks what the last commit shared with the release's tip held and not what the tip holds
```

```aicd
target: 84336a3f69721be6ea526a2e1e7236a839c0999c against 50364b7c19f59215a913885668cbc76061fb3e26
Verdict: cleared
```
