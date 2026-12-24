# Inspection: 1798111408-a-hook-that-does-not-end-holds-one-change

## Claims re-run

Each command ran in `apps/desktop` of a clone at the target. The probe was one file of four cases on a running daemon, real git and real hooks, run once.

| Claim | Source | Command | Result |
|---|---|---|---|
| The making of a branch is held by its cases: a branch another worktree is on, a branch git could not read before, the limit | `trail/phases/phase-3.md`, the breaks of `branch-making.ts` | those three breaks by `agentic mutate`, with `test/branch-making.test.ts` | holds: 3 red |
| The removal of a worktree is held by its cases: the limit, and a worktree that is gone though git was ended | `trail/phases/phase-1.md`, the breaks of `worktree-loss.ts` | those two breaks, with `test/worktree-loss.test.ts` | holds: 2 red |
| The taking back of a half-made worktree, and the second `--force`, are held | `trail/phases/phase-2.md`, the breaks of `worktree-making.ts` | those two breaks, with `test/worktree-making.test.ts` | holds: 2 red |
| The undo of a creation keeps a branch with a hook's commit | `trail/rounds/round-2.md`, the answer to finding 1 | the test of the other commit in `daemon-creation.ts#undoCreation` replaced by `false`, with `test/daemon-creation-issues.test.ts` | holds: red on the case of the hook that commits and refuses |
| No second try at the commit git was ended at, and the sentence of a branch that was made | `trail/phases/phase-3.md`, and `trail/rounds/round-1.md`, the answer to finding 1 | the two breaks in `daemon-reads.ts`, with `test/daemon-branch-making.test.ts` | holds: 2 red |
| The daemon's option sets the limit | `trail/phases/phase-1.md`, the break of `daemon.ts` | `setGitLimit(options.gitLimitMs);` taken out, with `test/daemon-worktree-removal.test.ts` | holds: red |
| The view draws the sentence | `trail/phases/phase-3.md`, the break of `shared.ts` | the draw replaced by `if (false)`, with `test/branch-owed-window.test.ts` | holds: red |
| Every module of the daemon that starts a git which can run a hook, a filter or a monitor does it under a limit | `trail/phases/phase-1.md`, A3's search | `git grep -nE "execFile\|spawn\(\|execFileSync" -- apps/desktop/src/daemon`, each line read by its arguments, with the gits #1980 brought | holds for the daemon. `chain-command-drops.ts` starts `git status` with none, in the command a pane or a session runs |
| "A branch that gained a commit Owlery did not make ... stays, and the refusal or Owlery's log names the branch and the commit" | `changelog.md:7`, `docs/architecture.md:62`, `docs/product.md:64` | the probe: a `post-checkout` hook commits on the branch of a creation from an issue and exits 3 | does not hold. With a tag on that commit the branch is gone, and the answer is the hook's words alone. With a message that carries the line `AICD-Routing: x` the branch is gone and the commit dangles |
| The view says what git had not finished "until the next commit" | `changelog.md:8`, `docs/architecture.md:62`, `docs/product.md:58` | the probe: the sentence is read, and the daemon closed and started again on the same commit | does not hold: `branchUnfinished` is null then |
| After a rename the close ended, the work item "and its routing name the same one" | `changelog.md:9`, `docs/architecture.md:59` | the probe: the row's folder cannot be written when the hook hangs, and the daemon closes | does not hold: the store has the new name and the `Branch` row the old one, and the log names the file and the row to write |
| A rename whose branch git half made has it taken away again "unless something else took it up meanwhile" | `changelog.md:7`, `docs/architecture.md:62` | the probe: a stale lock file stands on the branch's ref | does not hold: the branch stays with nothing on it, and the refusal says that Owlery could not remove it |
| The cases of the three commands, on a running daemon with a hook that does not end, and the built window | `frame/plan.md` *Phases*, *Verified by* | `node scripts/test-in-electron.mjs --bail 1 test/branch-owed-window.test.ts test/daemon-worktree-making.test.ts test/daemon-worktree-removal.test.ts test/daemon-branch-making.test.ts` | holds: 24 passed |
| The two units of `## Removes` are gone from their old places | `frame/design.md` `## Removes` | `git grep -n "commitRunner\|makeBranch" -- apps/desktop/src docs` | holds: each stands in its new module, and no text places it in the old one |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1935: each of the three commands ends after a limit, and the next change runs, held by a case with a hook that does not end | `worktree-making.ts#runAdd`, `branch-making.ts#makeBranch`, `worktree-loss.ts#removeWorktree`; `daemon-worktree-making.test.ts`, `daemon-branch-making.test.ts`, `daemon-worktree-removal.test.ts` | holds with phases 1 to 3 alone. The one queue stays, and the item asks that the next change runs, which it does once the limit ended git |
| #1935: what stands after each was ended is stated, and the person reads why | the refusals of those three units, `daemon-reads.ts#branchUp`, `view/decisions.ts#branchOwedSays` | holds |
| #269: each git command the daemon runs that can start a hook in the person's repository ends within a bound | `bounded-git.ts`, and the search above | holds |
| #269: the window says what did not finish | `error` and `done.said` of a creation, a restore, a rename and a delete; `WorkItem.branchOwed` and `WorkItem.branchUnfinished` for the first commit; the repository's settings for a ready worktree | holds |
| #1935: "a hook that does not end holds every creation, rename and delete of every repository" | `changelog.md:3`, the documents, the diff outside the work item's directory | holds: no text of the request promises an order kept for each repository, and the changelog says that the changes still wait for one another |
| The merge of #1980 after round 4 | `git show --remerge-diff 6084b288f`, `scripts/suite-reads.mjs`, `daemon-chain-run.ts`, `base-gained.ts`, `shared-state.ts` | holds: git merged both sides whole and no line was resolved by hand. The list holds both works' entries, this work's part of `daemon-chain-run.ts` is one import, and the gits #1980 added read objects or go through `worktree-git.ts#git` and `shared-state.ts`, which hold the limit |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` `## Rule changes`, the `to:` texts of the close's rule, the rule on the limit and the two sentences of `docs/product.md`, in both editions | They hold the document sentences the verdict names, so they take the same new words |
| `frame/design.md` D5 and E2 | D5 says that a branch which gained a commit Owlery did not make stays, and E2 that the store, the routing and git name one branch. The probe's rows above give the state in which each does not |

```aicd
target: 6084b288f87c951effba5a3ec6d8cf2797134536 against c6f5ee6aa6e2cb5ca0339437e7611fcc710d24e4
Verdict: withheld reason: sentences HEAD or the issue contradicts, in one list. (1) `changelog.md:7`, `docs/architecture.md:62`, `docs/product.md:64` and their Korean editions, and the comment at `apps/desktop/src/daemon/daemon-creation.ts:467`: a branch that gained a commit Owlery did not make stays; `daemon-creation.ts#undoCreation` removes it where another ref holds the commit or its message carries the routing trailer. (2) `changelog.md:8`, `docs/architecture.md:62`, `docs/product.md:58` and their Korean editions: the view says what git had not finished until the next commit; a daemon that starts again says it no more. (3) `changelog.md:9`, `docs/architecture.md:59` and its Korean edition: after a rename the close ended, the routing names the same branch; it keeps the old name where the file cannot be written. (4) `changelog.md:7`, `docs/architecture.md:62` and its Korean edition: a half-made branch the worktree is not on is taken away again, unless something took it up; it also stays where git cannot remove it. (5) `changelog.md:5`, `docs/architecture.md:62` and its Korean edition: a delete is refused where git did not end while it removed the worktree; `worktree-loss.ts#removeWorktree` lets it go on where the worktree is gone. (6) `changelog.md:3`: each git Owlery starts ends within a limit; `chain-command-drops.ts` starts `git status` with none, outside the daemon. (7) `changelog.md:3`: git, and every change behind it, waited without end for any such program; #1935 and #269 say that the commit, the rename, the removal of a branch and the making of a tracking branch had a bound already. (8) `changelog.md:6`: the refusal names what could not be taken away, and the log only a branch; of a hand-over's earlier issue, `daemon-creation.ts#undoCreation` gives a worktree that was not removed to the log alone
```
