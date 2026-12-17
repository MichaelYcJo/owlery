# Review round 1: 1797542348-the-short-wait-case-asserts-after-a-fixed-time

```iadd
target: 996eead0b against origin/release/v0.10.2
```

The round read issue #1351 through `gh issue view 1351`, then `routing.md`, then the diff `origin/release/v0.10.2...996eead0b` and the code it calls. It reached its stage 1 answers before it opened the frame, `gaps.md`, `changelog.md` and the phase record. It worked in the work item's worktree, which the spawn prompt named. Its one break was an edit through the `Edit` tool, restored after the run, and `git status --porcelain` printed nothing after the restore. This is the first round, so no fact is carried from an earlier one.

## Findings

## Confirmations

What matched: the change does what the issue asks. The short-wait case no longer calls `pause(1500, …)`. After it lets the held read go, it waits with `c.until` for the watch's next `gh pr view` (`apps/desktop/test/chain-pull-request.test.ts:340`), and then asserts the stored pull request. The bound of that wait is `STATE_MS`, 30 s (`apps/desktop/scripts/state-bound.mjs:17`), and the held read's own wait in the case is `prRestPollMs: 60_000`, so the case still fails where the stage's short wait does not stand. The change also removes what produced the failure, not just the symptom. `followHead` now asks git for the branch's head before it rewrites, and returns the read unchanged where the branch stands elsewhere or git gives no head (`apps/desktop/src/daemon/daemon-pull-request.ts:500`). Read.

What matched: what worked before still works. A body is still rewritten for a cleared head the person pushed, where the branch stands at it. The round broke the new call into `branch-since-base.ts#branchHead` so that it gives no head, and four cases that hold that rewrite failed against the break (`## Probes`). `branchHead` catches every git failure and gives null (`apps/desktop/src/daemon/branch-since-base.ts:153`), so the new call adds no failure path to `readPullRequest`. Executed and read.

What matched: the tests protect the change. The two new cases each hold one side of the new check: the branch at the stage's push (`apps/desktop/test/chain-pull-request.test.ts:371`) and no head from git (`:377`). The seam the diff opens into an untouched file, `branchHead`, fails four cases when it is broken. The build's mutation run of the check's own logic is a claim, and the round read it as one in stage 2. Executed and read.

What matched: the version move matches release 0.10.1's move. `git show b4f105bb0 -- apps/desktop/package.json .github/workflows/owlery-inspection.yml` changed the `version`, the step's name and the two `--branch` lines and no other line. This diff changes the same four lines from 0.10.1 to 0.10.2, as H1 states. Executed.

What matched: the test's hold of git matches only the branch read among the `for-each-ref` callers the daemon runs during the case. The hold is `[ "$1" = for-each-ref ] && case "$2" in *objectname*)` (`apps/desktop/test/chain-pull-request.test.ts:355`), and the daemon's `git` passes its words with `for-each-ref` first and the working folder as `cwd` (`apps/desktop/src/daemon/worktree-git.ts:18`). `git grep -n "for-each-ref"` over the tree lists every caller. `branch-since-base.ts:57` and `:73` (`readBranches`) carry `REF_FIELDS`, `%(refname) %(symref) %(objectname)` (`apps/desktop/src/daemon/worktree-bases.ts:24`), as their second word, and the hold matches both. `worktrees.ts:140`, `:365`, `:377`, `worktree-bases.ts:17` and `pull-request-find.ts:76` name no `objectname` in their second word, so the hold lets them run. That includes the read of the base the chain's start makes and the branch read of the look for a pull request. Two other callers name `objectname`: `release-close-github.ts:147` (`tagRelease`, which runs only at a release's close) and `scripts/gate-course.mjs:185` (the broad gate's course, which no daemon of the case runs). Neither runs during the case. The phase record claims that the format names `%(objectname)` "which only `branch-since-base.ts#readBranches` issues"; `release-close-github.ts:147` issues one too. The difference does not change what the case holds, and no later step acts on the phase record, so it is no finding. Executed and read.

What matched: the cleanups end the held branch read before the daemon closes. The file's `afterEach` runs its cleanups in reverse (`apps/desktop/test/chain-pull-request.test.ts:41`), and `heldGit` pushes its release after `standing` pushed the daemon's close. So the release runs first, and the daemon's close, which waits for the branch read, does not wait on a held process. Read.

What matched: the frame's placement holds. The `left to the build` row of `frame/plan.md` lets the check stand in `rewriteOf` or in `followHead`. The build put it in `followHead`, beside `mergeRead`'s own read of the branch's head in the same subject. The new cases stand in `chain-pull-request.test.ts`, whose header gives it the order of the stage's and the watch's reads. Read.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The file still holds the one subject its header names, a work item's pull request: the stage, the watch's reads and the delegated merge. The change adds one line of git to `followHead` and docstring words.

One subject: `apps/desktop/test/chain-pull-request.test.ts` The file still holds the cases of the order of the stage's and the watch's reads and stores, and the helper and two cases the change adds hold that order.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed one line, `paired`, for the cases at `apps/desktop/test/chain-pull-request.test.ts:371` and `:377`. Both cases stand. Each fails under a mutant the other passes. A check that passes where git gives no head fails only the case at `:377`, as the phase record's mutation claim states. A check that refuses only where git gives no head fails only the case at `:371`, since that case's branch gives a head other than GitHub's. So neither case covers the other, and the two cases are the two outcomes of S1 and S3. The phase record gives why they are two `it`s over one helper and not one table: a second hold in one case stacks over the first.

Two of the new waits time out where the check is removed. The cases at `:371` and `:377` then fail by the 30 s bound of their wait for the watch's second `pr view`, as the phase record's mutation claim says. A rewrite stores GitHub's head as the push, so the watch's next read is due after `prRestPollMs`. The red is real, though its message names the wait and not the `pr edit` call.

The other three fixed waits of `apps/desktop/test/chain-pull-request.test.ts` (`:264`, `:511`, `:686`) wait for something not to happen. A loaded machine can only make each pass when it should fail, never fail when it should pass. They are not the class of the issue, as `frame/design.md` G13 states.

The concurrency axis leaves one window that the frame names. A commit can land between the new git read and `gh pr edit`. `frame/design.md` S7 states that the rewrite then goes as before this work. The window is now the span of one git read and one edit, where before it lasted until the next read of the branches.

## Nits

| What differs | Location |
|---|---|
| The row of the window that connects within seconds of a stage's push (G4) gives the run to "the orchestrator at the pull request's own runs". No run of the pull request opens a window or holds that order, and the plan's *Verified by* cell names no run of G4. The row should name no act, or name the act that would show the order. | `agentory/threads/1797542348-the-short-wait-case-asserts-after-a-fixed-time/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the short-wait case passes under the load of the launcher's slots, the issue's *Done when* item. The round ran no run of the case, since the builder ran it, slowed too, at this code. The broad gate runs it beside other runs. | `apps/desktop/test/chain-pull-request.test.ts:318` | the orchestrator, at the broad gate |
| The suite, the lint and the typecheck at the target are `unverified` here (contract rule 2). | the whole tree | the orchestrator, at the broad gate |
| Q1, whether to keep the work to the case alone, stays open with its default, the frame as written. | `agentory/threads/1797542348-the-short-wait-case-asserts-after-a-fixed-time/frame/questions.md` Q1 | a person, through the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts test/daemon-pull-request-retry.test.ts -t "watch"` in `apps/desktop`, with `daemon-pull-request.ts:500` calling `branchHead` on the repository's folder with `-broken` appended, so the call gives no head, and restored after the run | 2 files, 4 cases failed and 1 passed: "runs no stage and calls no gh where the watch rewrote the body before the press", "has the watch rewrite the body of a pull request the press opened once the person pushes a later cleared head", and both "has the watch try a failed rewrite of a head again" cases failed. The case that passed reads checks and no rewrite. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` at the top of the worktree | exit 0; named `apps/desktop/src/daemon/daemon-pull-request.ts`, 833 lines, 830 at the merge base, and `apps/desktop/test/chain-pull-request.test.ts`, 899 lines, 861 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` at the top of the worktree | exit 0; one line, `paired`, for the cases at `apps/desktop/test/chain-pull-request.test.ts:371` and `:377` |
