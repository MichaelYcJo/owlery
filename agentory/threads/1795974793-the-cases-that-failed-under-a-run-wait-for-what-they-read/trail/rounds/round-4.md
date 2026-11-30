# Review round 4: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

```iadd
target: e2288c76, fixes 7f140159..e2288c76
```

This is a verifying round over what followed round 3's target. The range holds two merges of the base and four commits of the branch. `2f5c8cf2` merged #129 (#494). `3b544abc` merged #474 (#509) and #393 (#511). Its one conflict, in the imports of `apps/desktop/test/daemon-word.test.ts`, kept both sides: `heldGit` from this branch, and `BUNDLE` and `chainCommand` from the base (`git show --ignore-submodules=none 3b544abc`, executed). `2f5c8cf2` holds no resolution of its own. `aa1071f0` writes the gate record, closes rows of `gaps.md` and adds one row of *Judgments of the run*. `e90c932a` writes `inspection.md`, withheld. `5c11aa74` is the fix pass's answer to the inspection, and `e2288c76` writes that pass's two rows of `gaps.md`.

Round 3 opened no finding, so no close is owed a `confirms:`, `regression:` or `reopens:` line. The inspection's reason is no round finding, and this round answers it as prose under *Confirmations*.

The records step 3 names were read whole at `e2288c76`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `trail/gate.md` and `inspection.md`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English. `trail/phases/` was read for the coordinates this range touches: `phase-2.md:13`, the class of client requests, and *What the build settled*'s statement on `queueChange`. Carried from rounds 1 to 3, and not established again: where `Daemon#close`, `queueChange`, `inWorktree` and the watch's cases stand, and round 3's reading of `machine-du.test.ts`. No `agentory/parity.json` stands.

`aa1071f0` closes ten rows of `gaps.md` *Not verified* in place, each with the word `closed`. It takes no row out (`git diff 7f140159 HEAD -- <the work item>/gaps.md`, executed).

## Findings

### 1. `gaps.md` lists the client requests the close does not wait for, and leaves out `changeRoute`, which the merge of #511 brought

```iadd
severity: should
location: `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/gaps.md:25`
evidence: executed `git show "<rev>:apps/desktop/src/daemon/daemon.ts" | grep -n -E '^\s+void [a-zA-Z]+\(\);'` at `7f140159` and at `e2288c76`, and `git grep -n -F -e readBackRecords -e planRecords e2288c76 -- <the work item>/`; read `apps/desktop/src/daemon/daemon.ts:1818-1832`, `:4093`, `:3647`, `:4127`, `:1176`, `:1181`, `:4189`, `:4214`, `:4674-4683`
```

Why it matters: the *Not done* bullet at `gaps.md:25` is the record of which requests from a client still run git or `gh` past the close. It names them one by one, and the settle and #485 read that list as the class. The merged tree has one more member of the class, and the list does not name it.

Claimed (`gaps.md:25`): the requests that run git or `gh` and are not waited for at the close are `listIssues`, `readIssue`, `searchIssues`, `planWorkItem`, `addRepository`, `planRecords`, `planRename`, `readLoss` and `readBackRecords`. Each runs from `Daemon#handle` as a `void` of a local function.

Found: #511 added the request `changeRoute`. It runs as `void change()` (`daemon.ts:1831`). Two parts of it run git that the close does not wait for:

- For a merge destination, `Daemon#changeRoute` awaits `mergeBase` (`daemon.ts:4093`), and `mergeBase` runs `planWorktree` (`:3647`). `planWorktree` runs git in the repository, as `planWorkItem` does. Nothing the close awaits holds that promise.
- `change()` then calls `commitRouteChange`. Its commit is queued in the worktree's turn (`inWorktree`, `:4127`, `:4674-4683`). The close reads `wordCommits` once its words have settled (`:1176`). A turn queued after that read is not in the close's wait. Until `this.ending.abort()` (`:1181`), `routeCommitted` passes its check at `:4189` and runs `whyNoCommit`'s git (`:4214`). That git takes no signal.

The method was a command that lists every member of the spelling the bullet names. The command lists the `void <name>();` lines of `daemon.ts` at `7f140159` and at `e2288c76`. The two lists differ only by `void change();` (executed). A comparison of `void this.<name>` across the same two commits adds `void this.commitRouteChange` (the pass of `tryRoute`) and one more `void this.queueChange`, the line `5c11aa74` fixed. Neither is a request from a client. A request written in another spelling would escape this search, so the list is whole for that spelling only. `git grep` on the list's words prints `gaps.md:25` and `trail/phases/phase-2.md:13`. `phase-2.md:13` says what phase 2's search printed at that phase's commit. It is a statement about that moment, so it stays as it is. The fix changes `gaps.md:25` alone.

```markdown
- **The requests a client sent that run git or `gh` are not waited for at the close**: `listIssues`, `readIssue` and `searchIssues`, whose `gh issue` calls go through `github.ts#runProcess` with no signal, `planWorkItem`, `addRepository`, `planRecords`, `planRename`, `readLoss` and `readBackRecords`, which read git, and `changeRoute`, which #511 brought: for a merge destination it reads git through `mergeBase`'s `planWorktree`, and it queues its commit in the worktree's turn (`inWorktree`), where a turn queued after the close has read `wordCommits` runs `whyNoCommit`'s git before the close's wait ends, outside that wait. Each runs from `Daemon#handle` as a `void` of a local function, which the frame's search `void this\.` did not print, and the close ends the client that asked. Taking them is a wait on every request in flight at each close, beyond the frame's list, and the one runner of every process the daemon starts, which #485 holds (`frame/design.md` *What the daemon could do beyond the issue*), would hold them.
```

```iadd
verdict: fixed 57abc36e
location: `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/gaps.md`
answer: The bullet of `gaps.md` *Not done* that lists the requests the close does not wait for is replaced by the round's text: it names `changeRoute`, which #511 brought, with its read of git through `mergeBase`'s `planWorktree` and its commit queued in the worktree's turn. `trail/phases/phase-2.md:13` stays, a statement of phase 2's search at its commit. The fix touches the work item's records alone, so the inspector reads it.
```

## Confirmations

What matched: the inspection's reason (`inspection.md`, the block of `target: aa1071f0`) holds at its target, and `5c11aa74` answers it. `daemon.ts:4139` now reads `if (!inChain) void this.queueChange(() => this.resumeChain(id, "rested"));`. At `e2288c76`, `git grep -n -E 'changing(\s*=|\.then)' -- apps/desktop/src` prints `daemon.ts:1198` alone, the line inside `queueChange` (executed). So every step of `Daemon#changing` goes through `queueChange` again. That makes the member comment at `daemon.ts:732`, the close's docstring at `:1127-1129`, `changelog.md:5` and `phase-2.md`'s account of `queueChange` true again (read). A resume step that began before the close and reaches `beginChain` after it starts no git: `runChain` returns at its first `if (this.closed) return;`, before any git (`daemon.ts:5079`, read).

What matched: the merges bring nothing else that breaks this work's rule. #511 adds the request `changeRoute` (finding 1), the pass's `tryRoute`, and the commit of a route change. `tryRoute` runs from the word pass, whose timer the close clears. The commit goes through `inWorktree` and `commitBounds`, so the close waits for one under way and ends it at the abort. `routeCommitted` starts nothing once the close has aborted (`:4189`). `commitRouteChange` reads `this.closed` before `readBranchNow` and before it queues the resume (`:4132`). #129 adds `StageModelsStore`, which writes a file of the run folder and starts no process, and `routedModel`, which reads git inside a chain's run, which the close awaits (read). The merges leave `Daemon#close` and `queueChange` unchanged (the hunk list of `git diff 7f140159 3b544abc -- apps/desktop/src/daemon/daemon.ts`, executed). `3b544abc`'s resolution of the import conflict keeps every name both sides use (read).

What matched: `chain.test.ts` *starts the chain again after the change at no turn of the queue that comes after the daemon's close …* (`:3109-3152`) passes for the reason its name gives. It holds a creation at `git worktree add`, so the resume that the route change owes is queued behind it. It then closes the daemon, marks the close, and releases the creation. It notes every git that starts after the mark, with its folder and arguments. With the fixed line put back to the old `this.changing = this.changing.then(() => this.resumeChain(id, "rested"));`, `agentic mutate` reported `red`. The case failed at `chain.test.ts:3149`, the expectation of no git in the worktree, and the received list held `whyNoChain`'s reads: `rev-parse`, `status --porcelain`, `show` of round 1's record, `merge-base` and `log`. That is the guard the case names, and no other guard keeps it green. At `e2288c76` the case passed (executed, both). The claim in `gaps.md:20` that the stored chain read `running` once that expectation was removed was read and not run again. By reading, `beginChain` stores `running` before `runChain` returns at the close (`:4773-4774`). The case adds what its group lacks: `:3077` holds the resume after a change, and no case of the group closes the daemon.

What matched: the case reads two private members of `Daemon`, `changing` and `branchReads`, through `d as unknown as {…}` (`chain.test.ts:3136`). `docs/testing.md` has no rule on a case that reads a private member (`grep -n -i 'private\|as unknown as\|internal' docs/testing.md`, executed). `daemon.test.ts:665` reads `headless` the same way. *Waits*' rule, "A case waits on a state it can read", holds, since the case waits on those two values and not on time. A rename of either member fails the case loudly: an absent `changing` reads `undefined` on both sides of `!==`, so the wait never passes and times out, and an absent `branchReads` throws at `.size`. Neither can pass silently. A message-only wait was possible: `commitRouteChange` queues the resume in the same synchronous block as `readBranchNow`, whose end sends the lists. That wait would have read no private member, and the pass did not take it. This is no defect under the suite's rules.

What matched: the case's place is right. The fact it holds is that a change of the route made outside the chain's run starts the chain again only through the queue. The helpers it uses stand only inside the group "the person's change of the route in the work item's view, as the work item's chain meets it" of `chain.test.ts`: `changed`, `onOwlChain`, `subjects`, `CHANGED`, `standing` with `builtWork`, and `reviewedSays`. `daemon-word.test.ts` *waits at its close for a rename of the branch under way …* (`:188-206`) holds the same guard of `queueChange` for a rename. That case pins `queueChange` itself, and the new case pins a caller of it. The rule's `check:` line (`frame/design.md:103`) names a file and not every case of the rule. The spawn asked for `daemon-word.test.ts`. No record of the work item gives the pass's grounds for choosing `chain.test.ts` instead (`git grep -n -F 'chain.test.ts'` over the work item's records at `e2288c76`, executed). The grounds stand only in the pass's hand-back, which the orchestrator holds.

What matched: the two rows of `gaps.md` that `e2288c76` adds match the tree. Row 20 names the case, the mutation and the files #511 changed. Those files match `git diff --name-only 2ad4a585 19376625 -- apps/desktop/test` (executed). The row leaves the whole suite and the built-app files to the broad gate. Bullet 33 states what the pass read, and does not claim more.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide typecheck and the built-app layer at `5c11aa74` or later. `trail/gate.md`'s run is `3b544abc`, and `5c11aa74` changed `src/daemon/daemon.ts`. `gaps.md:20` labels them for the gate | the branch at `e2288c76` | the orchestrator's broad run, then the inspector |
| Whether the pass's choice of `chain.test.ts` over the spawn's `daemon-word.test.ts` goes into *Judgments of the run* with its grounds. This round judged the choice right, under *Confirmations* | `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/frame/plan.md` *Judgments of the run* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| In a clone at `e2288c76` under `<scratchpad>/1795974793-…/round-4/clone`, with the worktree's `node_modules` linked, from `apps/desktop`: `agentic mutate src/daemon/daemon.ts --replace 'if (!inChain) void this.queueChange(() => this.resumeChain(id, "rested"));' 'if (!inChain) this.changing = this.changing.then(() => this.resumeChain(id, "rested"));' --tests "node scripts/test-in-electron.mjs test/chain.test.ts -t 'starts the chain again after the change at no turn of the queue'" --timeout 540` | `red`: 1 failed and 170 skipped, at `chain.test.ts:3149:90`, "expected [ …(8) ] to deeply equal []", with eight git lines in the worktree. The clone's tree was clean after |
| The same clone: `node scripts/test-in-electron.mjs test/chain.test.ts -t 'starts the chain again after the change'` | 1 passed, 170 skipped |
