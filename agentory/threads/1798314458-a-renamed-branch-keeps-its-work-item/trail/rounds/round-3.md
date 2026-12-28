# Review round 3: 1798314458-a-renamed-branch-keeps-its-work-item

```aicd
target: 5e1ab868a, fixes 83e6f9e68..5e1ab868a
```

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: O1 and O2, a colleague's branch merged in or checked out and renamed, now push to the new name and leave the colleague's branch as it stood. O3, the name taken by a colleague since, goes to the new name once fetched; before the fetch git refuses the push and nothing lands. Each of the seven guards of the rule that was taken out or turned fails a case (`## Probes`).

```aicd
confirms: round-2#2
```
What holds: O4 is refused with the command. Run by hand as printed, it pushes the new name, and the next push goes there with no list asked for. The window draws the command by `codeParts`, which pairs the backticks of `gh`'s own words apart from it.

```aicd
confirms: round-2#3
```
What holds: `git grep` finds neither of the two sentences in `changelog.md`, and the new ones hold in each state of `## Probes`.

What matched: a push goes on to an earlier name only where three things hold: a line "update by push" of this clone within the time the branch bore the name, the pushed commit held by this branch, and the same commit held by the remote's branch as last fetched. A push of this clone is so behind every name that is taken, and what the time can get wrong is only which of this clone's own pushes counts. A clock set back between push and rename (B6), a branch log cut past the push (B5), a push of the name made while the branch bore another (B4) and a commit of another branch pushed under the name from a second worktree (B7) each go to the new name. A name borne twice and pushed the first time (B4), the branch's own commit pushed from a second worktree (B7), and a force push by hand of a rewritten branch before or after the rename (B3) go on to the old name, whose last push is the person's own.

What matched: two events in one second fall within the time on both of its ends, so a push in the second of a rename counts for both names. It is a push of this clone, as the rule states.

What matched: one state remains in which a push stands on a branch a colleague made. This clone pushed the old name, that work was merged by a merge commit, the remote's branch was deleted, a colleague made a branch of the same name from a base that holds the merge, and the person then pulled the colleague's branch into their own (B2, C1). Without the pull git refuses the push. It is no finding: the same steps with no rename push to the same branch (C2), the person took the colleague's commits in themselves, and nothing in the clone tells this from a colleague who committed on the person's own branch. Where the colleague's base does not hold the push, the push goes to the new name even after the pull (C3).

What matched: a branch the clone's log no longer tells of as pushed gets a second branch on the remote, which `frame/plan.md` *Judgments of the run* states as the smaller harm.

What matched: each sentence the range changed holds against the code: `changelog.md`, both editions of `docs/architecture.md` in the rule of the branch a push goes to, which say the same, and the comments of `hand-push.ts`, `pull-request-find.ts` and `renamed-branch.ts`. `user-flow.md` and both editions of `docs/product.md` and `docs/design.md` did not change in the range, and the fix makes none of their sentences false.

Cases that drive another program:

- `apps/desktop/test/hand-git-view.test.ts` "draws the command of a refused push of a branch renamed in git without its backticks": the read of the head at 477 stands on the commit of the new name, shown reached by `until` at 476; the press at 479 stands on the tab drawn at that head, shown reached by `app.until` at 478; the reads at 482 and 483 stand on the drawn refusal, shown reached by `app.until` at 480; the press at 486 stands on the bar free again after the refusal, shown reached by the same wait at 480, since the head of the wait at 485 did not move; the read of the remote at 488 stands on the push's answer, shown reached by `app.until` at 487
- none in `apps/desktop/test/hand-push.test.ts`: git, a shell and the stand-in for `gh`, each run to its end before the next line, and the push the case awaits; `apps/desktop/test/renamed-branch.test.ts`: git, run to its end before the next line, and the module, whose promise the case awaits

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the range does not touch it, and the file still holds the pull request of a work item alone.

One subject: `apps/desktop/src/renderer/index.html` the range does not touch it, and the file still holds the window's page and its styles.

## Nits

| What differs | Location |
|---|---|
| "only where the records there name the branch": the code asks whether the upstream's remote-tracking branch holds the work item's own `routing.md`, and after a rename that file still names the old branch. In its place: "only where the branch there holds the work item's own `routing.md`" | `frame/design.md` *Scope*, "The branch's name on GitHub" |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target: it is labelled `unverified`, which is honest | `gaps.md` *Not verified* | the broad run |

## Probes

Each ran in a clone at the target, from `apps/desktop`. The file `test_tmp_own.test.ts` is the round's own and is in no commit.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_own.test.ts`, O1 to O6 of round 2 | O1, O2, the fetched O3 and O5: the new name. O3 before a fetch: refused by git. O4: refused with the command, and pushed to the new name after it. O6: the old name with records, the new one without |
| The same file, B2 to B7 | as the paragraphs of `## Confirmations` give them |
| The same file with `-t "C1"`, C1 to C3 | C1 and C2: refused before the pull, on the colleague's branch after it. C3: refused before the pull, on the new name after it |
| Seven mutants, each with `node scripts/test-in-electron.mjs test/renamed-branch.test.ts test/hand-push.test.ts`: no `at <= until`; no `at >= from`; the log's begin read as 0; no `--is-ancestor`; no `holds`; the first push in place of the last; no bound by the work item's making | each fails one to three cases |
| `git grep -n -F -e "takes it only where that branch holds" -e "Where one open pull request stands on it, your next push"` over `changelog.md` | nothing |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | names `apps/desktop/src/daemon/daemon-pull-request.ts`, 985 lines, 980 at the base, and `apps/desktop/src/renderer/index.html`, 2276 lines, 2275 at the base, as in round 2 |
