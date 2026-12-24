# Inspection: 1798075784-a-branchs-rename-is-told-as-it-ended

## Claims re-run

The rows are the second run's, whose verdict block is the last. The breaks and the probes ran in a clone with its own install, each file through `node scripts/test-in-electron.mjs`. The rows of `daemon-branch-name.test.ts` ran at `531d7c44c`, the others at `0322540cc`, after which that one test file and the records alone changed. Unbroken, five files that hold these claims pass at `531d7c44c`, 128 cases.

| Claim | Source | Command | Result |
|---|---|---|---|
| Reason 1 of the first verdict: the sentence on the settings | commit `0a46740de` | `test/branch-rename.test.ts` with the old wording put back | holds: the sentence says where the settings stand and not which one git takes, and the case is red with the old wording |
| Reason 2: a refused creation says whether its branch stands | commit `1338657c9` | `stands` of `trackingBranch` made always true, then always false, `test/worktrees.test.ts` | holds: red at "is gone", then at "was not removed again" |
| Reason 3: who tells that git was ended | commit `f7648f034`, both editions | read against each caller of `removeBranch` and against `trackingBranch` | holds, but for the state the first row of *Notes* names |
| Reason 4: a git ended while it made the branch | `changelog.md:10`, `pr.md` | read against `trackingBranch` and its case of a making held in `committed` | holds |
| The putting back starts at the commit of the new name git made | `trail/phases/phase-1.md` | `const base = made ?? before.old;` made `const base = before.old;`, `test/branch-rename.test.ts` | holds: red |
| The putting back reads at its end whether the old name holds the branch's commit | `trail/rounds/round-3.md` | that read taken out, the same file | holds: red |
| Git's line in the log tells the rename's own new name | `trail/rounds/round-3.md` | the commit alone telling it, the same file | holds: red |
| The branch goes back with its log | `trail/rounds/round-1.md`, finding 1 | the move made a create and a delete, the same file | holds: red |
| A removal that did not end well is answered by whether the branch stands | `trail/phases/phase-1.md` | the read made always to refuse, `test/worktree-loss.test.ts` | holds: red |
| The view speaks of the name | `trail/phases/phase-2.md` | the branch of `wordOwedSays` taken out, `test/view-decisions.test.ts` | holds: red |
| The branch's new name is owed and tried again | `trail/phases/phase-2.md` | `owesName` made `return false;`, `test/daemon-branch-name.test.ts` | holds: red |
| A rename's try runs behind one under way | `trail/phases/phase-2.md` | the guard of `tryWord` made to drop it, the same file | holds: red |
| The rename asks for the try itself | `trail/phases/phase-2.md` | the call in `renameWorkItem` taken out, the same file | holds: red |
| The case of B1 the gate failed at `0322540cc` acted before the daemon had read the branch's last commit, and `531d7c44c` has it wait for that | commit `531d7c44c` | the case with a read of the branches every 450, 800 and 1000 ms, without the wait and with it | holds: without the wait red at 450 ms with the gate's own assertion, with it green at each |
| The units of `## Removes` are gone | `frame/design.md` | `git grep` of `commitWord`, `routingCommitTurn`, its two types and `worktrees.ts#renameBranch` | holds: no line outside the records |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1926: a rename git ended with an error after it moved the branch is answered by what the branch is called, held by a case with a held lock | `apps/desktop/src/daemon/branch-rename.ts#renameBranch`, the A1 cases of `apps/desktop/test/branch-rename.test.ts` and `apps/desktop/test/daemon-branch-rename.test.ts` | holds |
| #1926: a rename or a removal that does not end gives its turn back after a time, and the person reads why | `apps/desktop/src/daemon/config-turns.ts#inConfigTurn`, `apps/desktop/src/daemon/worktree-loss.ts#removeBranch`, `said` of `done` | holds |
| #1926, its comment: a tracking branch git made beside a held lock | `apps/desktop/src/daemon/worktrees.ts#trackingBranch` | holds |
| #1873: the commit is tried again at the points a person's word is | `apps/desktop/src/daemon/daemon-word.ts#WordSubject`, `apps/desktop/src/daemon/word-tries.ts#tryDue` | holds. The try sooner at a commit the daemon reads after the failure is what `changelog.md` says of a new commit |
| #1873: the view says that the commit waits, and why | `apps/desktop/src/renderer/view/decisions.ts#wordOwedSays` | holds |
| #1873: a case with a refused commit holds both | `apps/desktop/test/daemon-branch-name.test.ts`, its first case, and `apps/desktop/test/view-decisions.test.ts` | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md`, the row on a delete of an archived work item | It states the one state found in which the window does not say that git was ended beside the exception `docs/architecture.md` *Overall layout* names: a second failure of the same delete is then the answer. The rule's sentence speaks of git's own end and stands |
| `changelog.md`, *What this does not cover*, the row on other ways of making a branch or a worktree | It holds for a work item's. The worktree a release's settle makes for itself has the limit of that settle's git (`apps/desktop/src/daemon/release-settle-worktree.ts#makeSettleWorktree`), and no person makes one |

```aicd
target: ae0b9eb6a against cec55c4d5
Verdict: withheld reason: (1) commit ae0b9eb6a, `apps/desktop/src/daemon/branch-rename.ts`, the constant `settings` of `putBack`: "git takes the later of two values" is false for `merge`, of which git takes the earlier as the upstream; (2) `apps/desktop/src/daemon/worktrees.ts`, `trackingBranch`: the refusal says that the branch "was not removed again" where git was ended after it had removed it, since what stands is not read there; (3) `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*: "the daemon's log says it where a refused creation's branch was being removed" is false where the creation is refused because its upstream was not written, whose refusal says it in the window and not in the log; (4) `changelog.md:10`: "or git was ended while it made the branch, the branch stays and the message says so" is false where git was ended before the branch was made
```

```aicd
target: 531d7c44c against 52b3ac93b
Verdict: cleared
```
