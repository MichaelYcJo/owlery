# Inspection: 1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule

## Claims re-run

Every run stood in a clone of the audited commit. `<cases>` is `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/index-copy.test.ts test/daemon-diffs.test.ts`. Its control at the audited commit passed 19 cases of 19, and `git status --porcelain` printed nothing before the runs and after them.

| Claim | Source | Command | Result |
|---|---|---|---|
| The new cases fail with `diff-reads.ts` as the base holds it | `trail/phases/phase-1.md` *What this phase found* | `git show c81c330f1:apps/desktop/src/daemon/diff-reads.ts` in place of the file, then `<cases>` | holds: 7 of 19 failed, those of the stale index in the tab's sources, in a submodule and in a refused stage, of the copy that stands while git works, of the copy that cannot be made, and both of the running daemon |
| The new cases fail with `commit-reads.ts` as the base holds it | `trail/phases/phase-1.md` *What this phase found* | the same with `commit-reads.ts` | holds: one failed, at the index's bytes after `uncommittedPaths` (`apps/desktop/test/index-copy.test.ts:154`) |
| The new cases fail with `worktree-loss.ts` as the base holds it | `trail/phases/phase-1.md` *What this phase found* | the same with `worktree-loss.ts` | holds: one failed, at the index's bytes after `readLoss` (`apps/desktop/test/index-copy.test.ts:156`) |
| 18 mutants of the rule in Python are red | `trail/phases/phase-3.md` *What this phase found* | the `agentic mutate pr-check/lib/gitcmd.py` command of the record | holds: the baseline passed, 18 red, none survived |
| The option that single callers passed is gone, and so is the copy in `file-reads.ts` | `frame/design.md` *Removes* | `git grep -n "ignore-submodules" -- . ':!agentory'`; `git grep -n -E "function onIndexCopy\|nowhere and writing nothing\|writes nothing: no\|names which keys\|which no key can" -- . ':!agentory'` | holds: `base-gained.ts`, `base_gained.py` and the commands of `merge-drops.ts` carry no option, `onIndexCopy` stands in `index-copy.ts` alone, and no sentence states the old facts |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1204: the reads of the tab "Changes" write nothing to the worktree's index, its lock or its refs, and a case pins it against a stale index | `apps/desktop/src/daemon/diff-reads.ts#onRange`, `apps/desktop/src/daemon/index-copy.ts#onIndexCopy`, the first group of `apps/desktop/test/index-copy.test.ts`, the case of #1204 in `apps/desktop/test/daemon-diffs.test.ts` | holds: the one source that compares the worktree is read on a copy with no optional lock, and the cases compare the index's bytes, the files beside it and the refs |
| #1204: the module comment of `diff-reads.ts` states what the reads write | `apps/desktop/src/daemon/diff-reads.ts:4` | holds: it says that they write no index, no ref and no file, and by what means |
| #783: every read of the paths a branch changed, in the daemon and in the pull request check, passes `--ignore-submodules=none` | each start of git under `apps/desktop/src/daemon` and `pr-check/`; `apps/desktop/src/daemon/submodule-pointers.ts`, `pr-check/lib/gitcmd.py` | holds: each read of what commits or the index changed takes `none` at its start. The two reads that compare a commit with the worktree take `untracked`, which names a moved pointer as well |
| #783: a case with `diff.ignoreSubmodules=all` and a moved pointer names the submodule's path | `apps/desktop/test/submodule-pointers.test.ts`, `apps/desktop/test/pr-check-submodules.test.ts` | holds, for the daemon and for the check, and under `ignore = all` of `.gitmodules` too, which the issue's comment adds |
| The two commits no round read, `017d2384a` and `0f4c2513f`, which change one paragraph of `pr-check/README.md` | `pr-check/lib/gitcmd.py#argv`, each git command of `chain_check.py` and of `pr-check/lib/`, `apps/desktop/test/pr-check-submodules.test.ts` | holds: the check's lists of what commits changed get the option by the rule the daemon holds, and the test file runs the check over such a branch and gives each example to both. The change is of one paragraph and touches no code |
| The release note | `changelog.md` read against HEAD and both issues | holds, the sentence on a check that an older release pins among it |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *Scope* item 5: the list in `pr-check/README.md` *The cases* takes the new test file | the paragraph before *The cases* names the file, and the list does not |
| `trail/phases/phase-2.md`, the paragraph "A *no* of the frame": `## Removes` says that `pr-check-base-gained.test.ts` held a hidden pointer and stands unchanged | the row says since `604471666` that the file held none and gains a case |

```aicd
target: 0f4c2513f4ea0467b1a9d008c2d0fcb23f00920f against origin/release/next
Verdict: cleared
```
