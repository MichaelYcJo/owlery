# Review round 4: 1797934796-a-delegated-merge-waits-while-its-release-closes

```aicd
target: 3231523de, fixes 6c822f602..921c1d18f
```

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```

What holds: a `closing` release beside delegated work with no branch ships and says nothing of waiting for it (N). The new case fails without the line and passes with it. The two comments, the sentence of `changelog.md` and the row of `frame/plan.md` say what the code does.

What matched: a null branch does not hide work whose merge the person kept.

- The store's branch is null from a creation alone, and nothing sets it back to null. Its two later writers, the rename (`apps/desktop/src/daemon/daemon-work-items.ts:310`) and the read that takes a branch up (`apps/desktop/src/daemon/daemon-reads.ts:356`), each write a name.
- So a head detached later, or a branch deleted by hand, leaves the name in the store, and the close waits for that work. A rename under way leaves the old name there until the new one is written, and the old name reads as a branch that is gone.
- Work can stand on a branch the store does not name yet: a person makes one in the worktree of a branchless work item. The daemon takes it up at its next read of the worktrees, every three seconds. In the probes K and J, with the pull request open and with none, the daemon took the branch up before the close went on, and the release waited and merged nothing.
- Where the name stays null for longer, as where git refuses to make the branch or the person pushed the detached commit under another name, a pull request open into the release's branch still holds the close, since the store ties it to no work item the hold leaves out (`apps/desktop/src/daemon/daemon-release-close.ts#openClose`, read).

What is left is a read of the close that falls within those three seconds, on work with no pull request, whose routing was committed by hand against the answer in the window. That is no finding: a pull request, which the person's own merge needs, already holds the close.

The two named scripts print nothing new: `daemon-release-settle.test.ts` went from 806 to 819 lines by the new case, and its split is deferred to #1838.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the layer `app` and the screenshot run, which this round did not run | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/gaps.md` | the broad run |

## Probes

Each command ran in `apps/desktop` of a clone at the target, beside a run of the whole suite on the same machine. The one failure below is a timeout, and its case passed in the run right before it under the same load; without the line the release waits for good, as round 3's probe N showed.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r4.test.ts`, N: `besideWork(null)` of `daemon-release-settle.test.ts` | `merged 92`, `closed`, no sentence of a wait |
| the same, K and J: as N, with the worktree on a new branch whose committed routing gives the person the merge, with #1002 open and with no pull request | the store names the new branch, the close waits for it, nothing merged |
| `node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts -t 'on a closing release whose own pull request is open and whose tip'` | 9 passed |
| the same without `if (branch === null) return true;` | 1 failed, "ships beside the delegated work that has no branch yet"; 8 passed |
