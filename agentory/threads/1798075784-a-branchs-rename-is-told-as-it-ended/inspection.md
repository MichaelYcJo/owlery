# Inspection: 1798075784-a-branchs-rename-is-told-as-it-ended

## Claims re-run

The breaks and the probes ran in a clone of the audited commit with its own install, each file through `node scripts/test-in-electron.mjs`. The six files `branch-rename`, `worktrees`, `worktree-loss`, `word-commit`, `view-decisions` and `config-turns` pass there unbroken, 140 cases.

| Claim | Source | Command | Result |
|---|---|---|---|
| The putting back starts at the commit of the new name git made | `trail/phases/phase-1.md` | `const base = made ?? before.old;` made `const base = before.old;`, `test/branch-rename.test.ts` | holds: red |
| The putting back reads at its end whether the old name holds the branch's commit | `trail/rounds/round-3.md`, round-2#1 | that read taken out, the same file | holds: red |
| Git's line in the log tells the rename's own new name | `trail/rounds/round-3.md`, round-2#2 | the commit alone telling it, the same file | holds: red |
| The branch goes back with its log | `trail/rounds/round-1.md`, finding 1 | the move made a create and a delete, the same file | holds: red at the comparison of the log |
| The case of the settings fails with the wording before `ae0b9eb6a` | commit `ae0b9eb6a` | the wording put back, the same file | holds: red |
| The branch's new name is owed and tried again | `trail/phases/phase-2.md` | `owesName` made `return false;`, `test/daemon-branch-name.test.ts` | holds: red |
| A rename's try runs behind one under way | `trail/phases/phase-2.md` | the guard of `tryWord` made to drop it, the same file | holds: red |
| The view speaks of the name | `trail/phases/phase-2.md` | the branch of `wordOwedSays` taken out, `test/view-decisions.test.ts` | holds: red |
| A removal that did not end well is answered by whether the branch stands | `trail/phases/phase-1.md` | the read made always to refuse, `test/worktree-loss.test.ts` | holds: red |
| "git takes the later of two values", the change of `ae0b9eb6a` | `apps/desktop/src/daemon/branch-rename.ts`, the constant `settings` of `putBack` | a half rename beside a held `HEAD.lock`, `config.lock` held from the setting aside to the move, `branch.<old>` with a `merge` and a URL as its `remote`, `branch.<new>` with another `merge`, in both orders of the file | does not hold: git's upstream was the earlier `merge` in both orders. The plan of the rename blocked neither |
| "The branch … was not removed again" | `apps/desktop/src/daemon/worktrees.ts`, `trackingBranch` | a creation from a remote's branch beside a held `config.lock`, with a hook that hangs once git has removed the branch, under a limit of 2 seconds | does not hold: the message said "The branch remote-only was not removed again: git branch did not end in 2 seconds and was ended", and the branch was gone |
| "git was ended while it made the branch, the branch stays and the message says so" | `changelog.md:10` | the same creation with no lock, and a hook that hangs in `preparing`, then one in `prepared` | does not hold: no branch stood, and the message said only that git was ended |
| The units of `## Removes` are gone | `frame/design.md` | `git grep` of `commitWord`, `routingCommitTurn`, its two types, `worktrees.ts#renameBranch`, and of the words of the behaviour they had | holds: no line outside the records |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1926: a rename git ended with an error after it moved the branch is answered by what the branch is called, held by a case with a held lock | `apps/desktop/src/daemon/branch-rename.ts#renameBranch`, the A1 case of `apps/desktop/test/branch-rename.test.ts` and `apps/desktop/test/daemon-branch-rename.test.ts` | holds |
| #1926: a rename or a removal that does not end gives its turn back after a time, and the person reads why | `apps/desktop/src/daemon/config-turns.ts#inConfigTurn`, `apps/desktop/src/daemon/worktree-loss.ts#removeBranch`, `said` of `done` | holds |
| #1926, its comment: a tracking branch git made beside a held lock | `apps/desktop/src/daemon/worktrees.ts#trackingBranch` | holds beside the lock. Its answer is false where the removal was ended after the branch was gone, as above |
| #1873: the commit is tried again at the points a person's word is | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | holds |
| #1873: the view says that the commit waits, and why | `apps/desktop/src/renderer/view/decisions.ts#wordOwedSays` | holds |
| #1873: a case with a refused commit holds both | `apps/desktop/test/daemon-branch-name.test.ts`, its first case, and `apps/desktop/test/view-decisions.test.ts` | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md`, the third row of `## Not done`: "git takes the value that stands later in the file where both hold one, the upstream among them" | Of two `merge` values git takes the earlier as the upstream |

```aicd
target: ae0b9eb6a against cec55c4d5
Verdict: withheld reason: (1) commit ae0b9eb6a, `apps/desktop/src/daemon/branch-rename.ts`, the constant `settings` of `putBack`: "git takes the later of two values" is false for `merge`, of which git takes the earlier as the upstream; (2) `apps/desktop/src/daemon/worktrees.ts`, `trackingBranch`: the refusal says that the branch "was not removed again" where git was ended after it had removed it, since what stands is not read there; (3) `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*: "the daemon's log says it where a refused creation's branch was being removed" is false where the creation is refused because its upstream was not written, whose refusal says it in the window and not in the log; (4) `changelog.md:10`: "or git was ended while it made the branch, the branch stays and the message says so" is false where git was ended before the branch was made
```
