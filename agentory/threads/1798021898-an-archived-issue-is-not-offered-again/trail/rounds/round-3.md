# Review round 3: 1798021898-an-archived-issue-is-not-offered-again

```aicd
target: 05bdb0834, fixes 5f931618d..05bdb0834
```

The words **store**, **earlier store** and **stored branch** are those of `trail/rounds/round-1.md`. A **share** is the number of reads each repository keeps for itself.

## Findings

### 1. A repository whose git has answered nothing takes every free place where one of its stores has no stored branch

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/archived-issue.ts:30`, `apps/desktop/src/daemon/archived-issue.ts:174`, `apps/desktop/src/daemon/archived-issue.ts:191`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts`
regression: round-2#1
recurs: round-2#1
```

Why it matters: the unit is `archivedIssues`, which both findings share. H2 of `frame/design.md` gives the free places to a repository once its git has answered. The fix counts a repository as answered when any read of one of its stores ends. A store of a work item with no stored branch ends before git is asked (`apps/desktop/src/daemon/archived-issue.ts:108`), so the defect comes from that count. The comment on `AT_ONCE` then states a rule the code does not keep: "a repository whose git has answered nothing has no more than its share".

The probe put a repository whose git hangs beside eight healthy ones, so each share is one. With no such store, one git began for the hanging repository. With one such store first in its queue, 16 began.

No healthy store was cut in the probe, since each repository keeps its share. What is lost is the help the fix of round 2's finding 1 gives: a healthy repository with very many stores is read by its share alone, as it was then, and the limit cuts it sooner. That takes a repository that hangs, an archived work item of it with no branch, and a second repository with a hundred stores or more, at once. The loss is small and the fix is one condition.

The snippet leaves such a store out of the queues. It has no issue whatever git says, so its place in the answer stays null, and nothing the replaced line handled is dropped. Where every store is such a one, no queue stands and nothing is read. The case "is read for the many stores of one repository in the places the others leave free" holds it once a store with no branch opens its hanging repository's.

```ts
  /** The places of each repository's stores whose read has not begun. A store of a work item with no branch has no issue, and is in none: its read asks git nothing, so its end would say of no git that it answers. */
  const queues = new Map<string, number[]>();
  for (const [at, { manifest, branch }] of stores.entries()) if (branch !== null) queues.set(manifest.repo, [...(queues.get(manifest.repo) ?? []), at]);
```

```aicd
verdict: deferred #1888
answer: The third finding of one chain, so by the repository's rule on such a chain the fix is left for its own change. It costs speed alone, in a state that needs a repository whose git hangs, an archived work item of it with no branch and a second repository with a hundred earlier stores or more. The issue holds the finding, the comment that is false in that state and the fix this record proposes.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: a repository with many stores beside small ones is read about as fast as before the shares. The probe ran the module of 44cf44cf5, of 5f931618d and of the target in turn, twice, at a load average of 15 to 21 on 12 cores. The equal shares were cut by the limit at 300 stores beside 4 repositories in one of two runs and beside 7 in both. The target read those of the 4 in both runs. Beside 7 it read all in one run and was cut at 242 of 307 in the other, in a stretch where 44cf44cf5 itself took 4,519 ms, so what is left there is the machine's load and not the shares.

The scheduling was read as code that can hang, starve or miscount:

- With no store, no read begins, and the loop ends without a wait.
- Each read that begins takes one store out of its queue, and each round of the loop waits for one read to end, so it neither spins nor stops with a store left. The shares alone refill a repository that hangs beside more than sixteen others.
- A read that throws, a git that fails and a read that is cut each end the read, free its place and leave the store without an issue. Only an end after the limit is counted as cut.
- At the limit each running git is ended, and each store not begun ends at its first git without starting one, so the loop drains and the count holds them all.
- A repository that answers and then hangs can hold the free places it was given last. Each other repository keeps its share, as the comment says.

```aicd
confirms: round-2#2
```
What holds: H2, the docstring and the changelog state what the code does in the three states, and the second case of `apps/desktop/test/archived-issue.test.ts` pins the two that give another work item's issue. Deleting the archived work item removes the store both readers take the issue from, so the row offers the press again, and the changelog says that the work item can then not be restored. A5 excepts the three states.

What matched: whether what worked before still works. The range changes one source file, whose callers and result are as they were, and each issue is written to its own store's place in whatever order the reads end.

What matched: whether the tests protect the fixes. The new cases count the reads each repository began, hold the free places, the refill of a share, and a git that fails without being counted as cut. The close block of round 2's finding 1 claims a break of each, so this round broke none again.

The range changes no line of `docs/`, so `## Rule changes` stands as round 2 read it.

## Nits

| What differs | Location |
|---|---|
| "Until now that archive took the issue from the lists" is false: the lists kept the issue until the daemon started again, and only the refusal of a press missed it from the archive on. It holds as: "Until now the lists lost that issue once Owlery's background process started again, so a press could make a second work item beside one that a person can still restore." | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/pr.md:1` |
| "'Hand over' is then missing for an issue that has none" leaves open what the issue has none of. It holds as: "for an issue that has no work item". | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/pr.md:7` |
| H2 says that the readers the others no longer need read the remaining stores of a repository once its git has answered. The code gives them to the one that answered last, so another that answered can go without. It holds as: "and the readers the others do not need read the remaining stores of the repository whose git answered last." | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/frame/design.md:54` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the built-app files among it, the lint and the typecheck | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` in `apps/desktop` of a clone, with the modules of 44cf44cf5 and 5f931618d beside the target's: stores of one small repository beside others of one store each, with the limit of 5,000 ms, each module twice | 300 and none: 3,847 and 1,850 ms, then 1,865 and 1,637, then 1,848 and 1,999 at the target; 300 and 1: 1,458 and 2,423, 1,349 and 2,008, 1,342 and 2,096; 300 and 4: 1,747 and 2,149, 2,959 and cut at 248 of 304, 1,628 and 2,282; 300 and 7: 3,356 and 4,519, cut at 306 and at 305 of 307, cut at 242 and 3,721; 150 and 15: 1,252 and 697, 4,201 and 3,491, 1,112 and 712; 150 and 20: 636 and 600, 2,465 and 2,363, 512 and 652 |
| the same file, the target's module with a limit of 4,000 ms: 30 stores of a repository whose git hangs, 7 repositories of one store and one of 100 | 107 of 107 healthy stores read, and 1 git began for the hanging one; with a store of no stored branch first among the hanging one's, 107 of 107 read, and 16 gits began |
