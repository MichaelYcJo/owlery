# Review round 1: 1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule

```aicd
target: 9b1d1f6c7 against origin/release/next
```

The round read the change in a clone of the target. No defect was found in the code, the cases or the policy documents. Both findings are sentences of the frame, and their fixes stand together below. `<item>` in a command is this work item's directory.

## Findings

### 1. `## Removes` says that a case held a hidden pointer and stands unchanged, where no case held one and this work added it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule/frame/design.md:129`
evidence: executed `git show origin/release/next:apps/desktop/test/pr-check-base-gained.test.ts | grep -nE "ignore|submodule"`; executed `git diff --stat origin/release/next...HEAD -- apps/desktop/test/pr-check-base-gained.test.ts apps/desktop/test/merge-drops.test.ts`; executed `git grep -n -E "stand unchanged" -- <item>`
```

Why it matters: `agentic pr-body` copies `## Removes` into the pull request body, so a person who reads the pull request is told that an older case guards the option taken out of `base-gained.ts` and `base_gained.py`. At the base, `apps/desktop/test/pr-check-base-gained.test.ts` holds a submodule under no setting and no `ignore` line. The case that guards the removal is new, at `apps/desktop/test/pr-check-base-gained.test.ts:146`. `trail/phases/phase-2.md` says so, and the frame was not corrected. What the row says of `merge-drops.test.ts` holds. The search for the row's words is a sample, and it printed this row and the phase record's account of it.

```markdown
| the option passed by single callers | `apps/desktop/src/daemon/base-gained.ts#DIFFER`, `apps/desktop/src/daemon/merge-drops.ts`, `pr-check/lib/base_gained.py#DIFFER` | H1 gives the option at the start of the command. The case of `merge-drops.test.ts` that holds a hidden pointer stands unchanged. `pr-check-base-gained.test.ts` held none, and gains a case whose branch hides the submodule in `.gitmodules`, read by the check and by the daemon |
```

```aicd
verdict: fixed 604471666
answer: the row of `## Removes` says that `pr-check-base-gained.test.ts` held no hidden pointer and gains the case.
```

### 2. The design says that the read of hunks under `diff.submodule` is not taken here, and the work takes it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule/frame/design.md:46`, `agentory/threads/1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule/frame/plan.md:48`
evidence: executed `git grep -n -F -e "diff.submodule" -e "submodule=short" -- <item>/frame <item>/gaps.md`; read `apps/desktop/src/daemon/diff-reads.ts:54`, `apps/desktop/test/submodule-pointers.test.ts:117`
```

Why it matters: the orchestrator reports to the owner each part of *What the daemon could do beyond the issue* that the work leaves out, and this item is stated as left out. `diff-reads.ts#DIFF_OPTIONS` carries `--submodule=short`, two test files hold it, and `changelog.md` announces it. The first row of `frame/plan.md` *Judgments of the run* says that the work takes the item, so it says that the design's sentence no longer holds, and the design was left as it was. That row also gives the option to phase 2, which the table's last row takes back. No *Scope* item names the option either. The search printed the design's item and the three rows of the judgments.

In `frame/design.md`, take the item "Read a file's hunks the same under `diff.submodule=log`" out of *What the daemon could do beyond the issue*, and add to the end of *Scope* item 1:

```markdown
Each diff of the tab "Changes" and of a stage or an unstage takes `--submodule=short`. Under `diff.submodule=diff` git would run a diff inside the submodule, which writes the submodule's index, and under `diff.submodule=log` the tab would say that the source no longer changes the submodule.
```

In the first row of *Judgments of the run*, in place of "Phase 2 also takes the read of hunks under the person's `diff.submodule`, from *What the daemon could do beyond the issue*: a pointer's hunk reads the same under each value.":

```markdown
The work also takes the read of hunks under the person's `diff.submodule`, as *Scope* item 1 gives it: a pointer's hunk reads the same under each value.
```

```aicd
verdict: fixed 604471666
answer: the item left the list of what the work leaves out, *Scope* item 1 names the option, and the first judgment points there. The empty row of the table is gone too.
```

## Confirmations

What matched: the change does what #1204 asks. Every `git diff` of the daemon that compares the worktree runs on `apps/desktop/src/daemon/index-copy.ts#onIndexCopy`, read at `diff-reads.ts:105`, `index-acts.ts:106`, `merge-sides.ts:32` and `file-reads.ts:81`. The module comment of `diff-reads.ts` states what the reads write. `test/index-copy.test.ts` pins it against a stale index and passed in the clone.

What matched: the change does what #783 and its comment ask. The round listed each start of git under `apps/desktop/src/daemon` and `pr-check/`. Each one whose output says what a commit or the index changed starts through `bounded-git.ts#start`, `release-close-github.ts#releaseGit` or `gitcmd.py#argv`. The starts outside those three run commands that print no such change, or a `git status`, which names a staged pointer under `ignore = all` too. `test/pr-check-submodules.test.ts` passed in the clone under no setting and under each of the two.

What matched: what worked before still works. A diff of a commit with the worktree takes git's own default, a merge that left a hidden submodule in conflict is still named by the read of the unmerged paths, and a message about a failed git names the command as before. Where the copy of the index cannot be made after a merge stopped, `take-base.ts:124` still takes the merge back and gives git's own words.

What matched: the tests protect the seams the diff touches. The phase records hold a break of each start of git, of each caller of the copy but the one below and of each `git status`, and each replaced text is the seam it names. The round broke the remaining caller, the read of one file's hunks, and a case failed.

What matched: the additions to `docs/aicd.md` and `docs/aicd.ko.md` stand word for word as `## Rule changes` gives them, and the two say one thing.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves a line to judge.

The choices left to the build hold as code. `onIndexCopy` hands over the environment, so no caller can take the copy and forget the lock. `namingPointers` and `argv` keep their callers as they were. The copy takes the index's own second, so git still reads a file changed in that second by its text.

Two things need no change. The environment that `diff-reads.ts:338` passes to the read of a file past the bound is held by no case, and git writes no index there, since it refreshes one only where a path of the diff proves unchanged. Where `core.splitIndex` was set and the index is not split yet, git writes a `sharedindex` file into the worktree's git folder beside the copy's write, and the index itself is not what git was given.

## Nits

| What differs | Location |
|---|---|
| The table opens with a row whose cells are all empty | `agentory/threads/1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the lint and the typecheck of the whole tree, `unverified` | `agentory/threads/1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/index-copy.test.ts test/pr-check-submodules.test.ts` in the clone | 14 cases passed |
| `agentic mutate apps/desktop/src/daemon/diff-reads.ts` with `sourceFileRead` reading outside `onRange`, under `index-copy.test.ts` and `diff-reads.test.ts` | red |
| the same with the environment taken from the second diff of `bodyOf`, under the same files, and under a `test_tmp_*` case that reads a tracked file past the bound with a stale index | survived both; the case shows that the index stays as it was in either form |
| `git diff --git-completion-helper` of git 2.54.0 against `DIFF_VALUED` of `gitcmd.py` | the set holds each option the helper ends with `=`, and the five of one letter |
| a merge that conflicts in a submodule under `ignore = all`, then `git diff --name-only --diff-filter=U` | the submodule's path |
| a populated submodule left at the old commit while the branch moved its pointer under `ignore = all`, then `git diff --ignore-submodules=untracked --raw <base commit> --` | the submodule's path, so the tab "Files" marks it |
| `git status --porcelain` with a staged pointer under `ignore = all` | `M  sub` |
| `git diff --raw` on a copy of an unsplit index with `core.splitIndex=true` and stale files | one `sharedindex` file appeared in the git folder |
