# Review round 3: 1798111408-a-hook-that-does-not-end-holds-one-change

```aicd
target: d10ce83c9f96e9d775845f1ca500519e60d60489, fixes 698abf92a..d10ce83c9
```

A verifying round. Round 2's one finding is closed for its class, and nothing is open.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: both undos keep a branch that gained a commit, and name it (`apps/desktop/src/daemon/daemon-creation.ts:66`, `apps/desktop/src/daemon/worktrees.ts:279`). Round 2's probes Q4 and Q5, which lost the commit, now find it on its branch and in the error.

What matched: an ordinary refused creation leaves nothing and does not stand in the way of the next. In S1, S2 and S4 the branch was gone after a hook that refuses the checkout, after a hand-over of two issues whose second was refused, and after a refused creation from a remote's branch, whether the worktree or the issue's commit was refused. A local branch the person picked stood untouched in both. Where the same creation was asked again, it was made on the same name, and the log held nothing.

What matched: the reading by other refs errs toward keeping.
- **A tag on the hook's commit:** the branch goes and the tag keeps the commit (S3). The same follows for a remote-tracking ref and for another work item's branch, since git's `--all` takes every ref alike. It also takes the `HEAD` of each worktree, so a base that stands on a detached `HEAD` alone does not read as a hook's commit.
- **Another worktree on the branch:** git refuses the removal, the branch stays and the log says why (S3).
- **A ref that names no object:** git cannot answer, so the branch stays, the log says so, and the next creation takes the next free name. No commit is lost.

What matched: the reading by trailer. The setting `grep.patternType` in each of its values and `grep.extendedRegexp` do not change what `git rev-list` matches. A `commit-msg` hook that strips the trailer makes Owlery's own commit read as another's (S2): the branch stays, the refusal says that Owlery did not make that commit, which is wrong there, and the creation asked again is made as `owlery/start-from-an-issue-2`. It takes a hook that rewrites every message and a hand-over that fails at a later issue, and it keeps where it could have removed, so no finding is made of it.

What matched: the time the question takes. In a repository with 50,000 tags, each on a commit of its own, git answered in 0.27 s. It is asked at a failed creation alone, and under the limit every git has.

What matched: the close's list of each place that removes a branch is whole. A wider search, with `"-d"`, `"-M"`, `"--delete"` and `"--stdin"` added over `apps/desktop/src`, found no other place. `branch-rename.ts:89` only creates a ref by `--stdin`, and its other `update-ref` moves a branch on from a named old value.

What matched: the three commits after the first. The three cases the close marks as written after the fix are each red with the guard they hold broken: the read of a branch that is gone, in both files, and the other refs in place of the base commit. The sentences added to `docs/architecture.md` and `docs/product.md` say the same in both editions and as `frame/design.md` `## Rule changes` writes them. The title of the frame no longer speaks of other repositories, and neither does the drawn path in the composed body.

The documents say that a branch that gained a commit Owlery did not make stays, and the undo of a creation from an issue takes it away where another ref holds that commit. Nothing is lost by it and no reader acts on the difference, so it is said here alone.

What stays open as the close says it: the read and `git branch -D` are two commands in three places. Round 2 weighed that window, and what it said of it holds at this target.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the change adds one line, an import, and the file still holds the run of a work item's chain alone.

`case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes over phases 1 to 3 and the fixes | `gaps.md` `## Not verified` | the orchestrator's broad run |
| The merge of the base with its conflicts, which the target does not hold | the branch's next merge | the orchestrator, by a round of that merge where its conflicts touch what this work changed |

## Probes

Each ran in a clone at the target, in `apps/desktop` where it is a test file.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_two.test.ts -t "Q4\|Q5"` | both commits stand on their branches and each error names its commit |
| `node scripts/test-in-electron.mjs test/test_tmp_three.test.ts` (S1 to S4) | as the confirmations give them. A first run waited for a message of the wrong name and timed out in three cases; the probe was corrected and run again |
| `git rev-list --max-count=1 --invert-grep --grep='^AICD-Routing: ' refs/heads/o --not --exclude=refs/heads/o --all` in a scratch repository | nothing for Owlery's commit under each `grep` setting; the lone commit once `HEAD` left it; `fatal: bad object` with a broken ref; 0.27 s with 50,000 tags |
| `daemon-creation-issues.test.ts`, `worktrees.test.ts` | 28 and 50 passed |
| The same two with the guards of the three marked cases broken | three failed, each on the line of its own guard |
| `agentic pr-body` over the work item with a stand-in `pr.md` | composed, exit 0; the one line that says repositories no longer wait for one another is phase 4's row of *Phases*, which that section gives to a second pull request |
| `node scripts/documents-check.mjs` | passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | one line, `daemon-chain-run.ts`, 959 lines against 958 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line |
