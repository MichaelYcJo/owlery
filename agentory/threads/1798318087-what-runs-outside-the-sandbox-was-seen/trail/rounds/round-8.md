# Review round 8: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: b69ff3071, fixes 1ab89573f..b69ff3071
```

The range is the three nits of round 7 taken (`223b028d2`), the gate's record (`179ff8d5b`), and the repair of the inspection's newest reason (`781fdcfbb`, `b69ff3071`): one sentence of the policy in both editions, the opening comment of `git-hooks.ts` and *Scope* item 1. No code changed. `<clone>` in this record is a clone at the target, and `<scratch>` is the round's scratch directory.

## Findings

### 1. The policy says that a git in a main checkout runs no hook where it undoes an act of Owlery's that did not finish, and the git that takes back a refused commit there runs them

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:165`, `docs/architecture.ko.md:165`, `apps/desktop/src/daemon/git-hooks.ts:8`, `apps/desktop/src/daemon/git-hooks.ts:355`
evidence: executed `node --experimental-transform-types --import <scratch>/reg.mjs test_tmp_undo.mjs` in `<clone>/apps/desktop`: with a `pre-commit` that refuses, `settle-removal.ts#settleRecords` ran `post-index-change` twice and `post-checkout` once after the refusal, and `record-in-checkout.ts#commitRecord` ran `post-index-change` twice after it, while `branch-making.ts#branchTakenBack` ran none
```

Why it matters: the sentence the repair wrote is true of each caller of `withoutHooks`, and each of those takes back or puts back a branch. It is false of the other gits that undo an act of Owlery's in a main checkout. Where a commit of Owlery's there is refused or ended, these take it out of the index and the files again, and each runs the hooks: `settle-removal.ts:260` and the line after it, `records-migration.ts:583` and `:587`, `records-place.ts:819`, `daemon-adoptions.ts:311`, `record-in-checkout.ts:122`, and `worktree-stands.ts:181`. A person whose `post-checkout` or `post-index-change` does something in the main checkout reads that it does not run at Owlery's undo, and it does. The next work item that builds on the sentence relies on a protection those gits do not have. The code is as it was before this work and does no harm there, so the sentence is what to correct.

`docs/architecture.md:68` already said "What Owlery takes back runs no hook of the repository", which holds of the worktrees and branches its paragraph is about and not of a commit. With line 165 corrected, line 68 would say otherwise than it, so it is given here too, with the two heads of test files that state the list the old way.

```markdown
docs/architecture.md:165, in place of the sentence "A git in a main checkout runs the hooks, but for one that undoes ...":
A git in a main checkout runs the hooks, but for one that takes back or puts back a branch that an unfinished act of Owlery's made or renamed, and for the removal of a linked worktree, since the `git status` that git starts there would run them in that worktree. One that takes a refused commit of Owlery's out of the checkout again runs them, as the commit does.

docs/architecture.ko.md:165, in place of the sentence "메인 체크아웃의 git은 훅을 돌리지만, ..." and the one after it:
메인 체크아웃의 git은 훅을 돌리지만, 끝내지 못한 Owlery의 일이 만들었거나 이름을 바꾼 브랜치를 되돌리는 git과 연결된 워크트리를 지우는 git은 돌리지 않습니다. 워크트리를 지울 때는 git이 그 워크트리에서 띄우는 `git status`가 거기서 훅을 돌리기 때문입니다. 거절된 Owlery의 커밋을 체크아웃에서 되돌리는 git은, 그 커밋처럼 훅을 돌립니다.

docs/architecture.md:68, in place of "What Owlery takes back runs no hook of the repository.":
No hook of the repository runs where Owlery takes back a worktree or a branch.

docs/architecture.ko.md:68, in place of "Owlery가 만든 것을 되돌릴 때는 저장소의 훅을 돌리지 않습니다.":
Owlery가 워크트리나 브랜치를 되돌릴 때는 저장소의 훅을 돌리지 않습니다.

apps/desktop/src/daemon/git-hooks.ts:7, from "A git in a main" to the sentence on `git worktree remove`:
A git in a main checkout runs its hooks as git does, but for these. One that takes back or puts back a branch that an unfinished act of Owlery's made or renamed runs none (`withoutHooks`), while one that takes a refused commit out of the checkout again runs them, as `settle-removal.ts#settleRecords` does.

apps/desktop/src/daemon/git-hooks.ts:354, the docstring of `withoutHooks`:
The environment of a git that runs no hook wherever its folder stands, for a branch Owlery takes back or puts back in a main checkout, for the making of a settle's worktree, and for the look into a submodule.

apps/desktop/test/git-hooks.test.ts:7:
and so does a git in the main checkout, but for the removal of a linked worktree and the take-back of a branch;

apps/desktop/test/hanging-hook.ts:7:
Where Owlery takes back a worktree or a branch no hook runs, and neither does one at a git of Owlery's in a linked worktree (`src/daemon/git-hooks.ts`),
```

```aicd
verdict: fixed 9ca98acb5
answer: the policy in both editions, the comments of `git-hooks.ts` and the heads of the two test files name the take-back of a branch, and the policy says that the take-back of a refused commit runs the hooks; the three nits are taken in the frame
```

## Confirmations

What holds: each caller of `withoutHooks` that runs in a main checkout undoes an act that did not finish, and each is of a branch. `branch-making.ts:68` takes back a branch that a git which was ended left, for a creation and for a restore. `branch-rename.ts:84` puts the old name back, and `:201` moves it on to a commit made while the rename failed. `daemon-creation.ts:79` and `worktrees.ts:366` take back the branch of a creation that failed, and `worktrees.ts:282` the one whose upstream could not be written. The text of finding 1 covers all of them.

What holds: with those, the removal of a linked worktree and the making of a settle's worktree, the list of gits that run no hook in a main checkout is whole. The daemon has no other place that turns a hook off (`git grep -nE "hooksPath|withoutHooks|hooks: \{" -- apps/desktop/src`). `submodule-look.ts:147` is no git of a repository's checkout: it runs on a git directory Owlery made. A forced removal, `worktree lock`, `unlock`, `move` and `repair` run with the hooks on, and git starts none at them. A `git worktree remove` with no force starts `post-index-change`, as the policy says.

What matched: the two editions of `docs/architecture.md:165` say one thing at the target, the false part included. "The" for "Only the" in `changelog.md:7`, the added sentence of *Operational impact* and the changed line of `gaps.md` hold, and `changelog.md` needs no change for finding 1, since it says that the main checkout runs the hooks as before, and the take-back of a branch ran none before this work.

Cases that drive another program: `none`

## Nits

| What differs | Location |
|---|---|
| "and one that undoes an act of Owlery's that did not finish" is false as finding 1 has it. In its place: "and one that takes back or puts back a branch that an unfinished act of Owlery's made or renamed". | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/design.md:11` |
| "but for two that enter a linked worktree by themselves" leaves out the take-back of a branch. After that sentence: "One that takes back or puts back a branch that an unfinished act of Owlery's made or renamed runs none either, as at the commit read." | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/design.md:81` |
| "a main checkout does, but for a removal with no force and the making of a settle's worktree" leaves it out too. In its place: "a main checkout does, but for a removal with no force, the making of a settle's worktree and the take-back of a branch". | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md:8` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the type check and the documents' check once finding 1 is fixed. | `docs/architecture.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `test_tmp_undo.mjs` in `<clone>/apps/desktop`, on the daemon's modules: a settle's commit and a record's commit refused by a `pre-commit` in a main checkout, and a branch taken back there, with `post-checkout`, `post-index-change` and `reference-transaction` each noting its run | after the refusal: `post-index-change post-index-change post-checkout`; `post-index-change post-index-change`; no hook for the branch |
| `sh <scratch>/test_tmp_hooks.sh`: git 2.54.0 by hand, with every hook of the client noting its run, at each `git worktree` command the daemon starts in a main checkout | `add` starts `post-checkout`, `post-index-change` and `reference-transaction`; `remove` starts `post-index-change`; `remove --force`, `lock`, `unlock`, `move` and `repair` start none |
| `node scripts/test-in-electron.mjs test/citations.test.ts` in `<clone>`, with finding 1's text for `docs/` and `git-hooks.ts` in place | passes, 15 cases |
