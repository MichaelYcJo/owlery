# Review round 4: 1798136117-a-stages-questions-outlive-the-daemon

```aicd
target: 77ec5baf57fccb5adfe7bb0d6f21162be4f1eeaf, fixes c1bbaa0b341ce4018ce708d7f790f597da36989b..77ec5baf57fccb5adfe7bb0d6f21162be4f1eeaf
```

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `changelog.md:15` names a later decision, answer or reversal, each of which lapses an inspection in the daemon and in the check. A step marked taken is no longer among them, so the line agrees with the changelog of #1977.

What matched: whether the merge's resolution keeps both sides. `git show --remerge-diff` prints one hunk, in `apps/desktop/test/chain-no-request.test.ts`. The case of #1969 is closed before the case of #1981 opens, and each stands as its own side wrote it. The rest of the merge is git's own.

What matched: whether each step of the work is placed under the right repository. The work queues no step of the daemon's changes and moves none. Its diff against the base adds no call of `ChangeQueue.queue` or `first` and changes none, so it owes `apps/desktop/test/changes-named.test.ts` no line. The ruling and the commit of a question run inside a chain's run. The start of that run is a step of #1981's, which `changes-named.test.ts` names as "the start of a chain" and as the start after a daemon's end. The one read the work adds to a start, `phaseOpen` in `apps/desktop/src/daemon/daemon-chain-start.ts:745`, is a file read inside a step already placed.

What matched: whether the work's sentences on a turn or an order still hold. Each speaks of the worktree's turn, which orders the commits of one worktree, of a turn of the chain's run, or of the order of a work item's steps. None speaks of the daemon's queue of changes, so #1981 made none of them false. The changelog names no queue.

What matched: whether the two works' texts in `docs/architecture.md` and `docs/architecture.ko.md` agree. #1981's rule orders changes of folders and branches and says what a start holds while it waits. This work's rule says which step a run takes first once it has started. Neither states the other's fact, and both editions hold both rules whole.

What matched: whether the tests protect the range. It adds no seam of this work's, so the round broke none.

The files past the guide are those round 3 judged. Of them the range grew `apps/desktop/src/daemon/daemon-chain-start.ts` alone, by the base's lines, and it still holds the start of a chain. `case-candidates.mjs --new` with the merged base printed the pair round 3 judged, which stands for the reason given there.

## Nits

| What differs | Location |
|---|---|
| The paragraph below the table says that #1981 meets no file of this work. The two both change `apps/desktop/src/daemon/daemon-chain-start.ts` and `apps/desktop/test/chain-no-request.test.ts`. The merge is made, so no reader acts on it | `agentory/threads/1798136117-a-stages-questions-outlive-the-daemon/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The promise with a real agent in the running app, whose row is open | `gaps.md` *Not verified*, row 4 | the orchestrator, before the preflight |

## Probes

| Command | Result |
|---|---|
