# Review round 3: 1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second

```aicd
target: cc121d258, fixes 8ca74be8d..cc121d258
```

`<scratch>` below is the round's scratch directory, and `<scratch>/clone` a clone of the target.

## Findings

The round opens no finding, so no line marks one that recurs.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: beside an upstream of another name, `pushedAs` gives the branch's own name only where the remote-tracking branch of that name, on the upstream's remote, holds the work item's `routing.md` (`apps/desktop/src/daemon/pull-request-find.ts:105-109`, `apps/desktop/src/daemon/pull-request-find.ts:178-190`). The probe of round 2, another person's branch of the name with a pull request open, now gives the upstream's name alone and adopts nothing. The case the fix adds holds both sides on real git, and fails with the mark removed.

```aicd
confirms: round-2#2
```
What holds: `pr.md:5` names the two cases in which the next part opens its own pull request. The nit below narrows the first of them.

What matched: the mark holds in the states a clone can be in, each run on real git (`## Probes`).

- **The own branch deleted on the remote.** Until a prune both names are given, and no open pull request can stand on the deleted one. After a prune the upstream's is given alone.
- **Another person's branch put in its place, not fetched.** The clone still holds the work item's records under that name, so both names are given until the next fetch, and a pull request of theirs opened in that time can be followed. It needs a branch that Owlery pushed, deleted by a person and made again by another between two fetches, so the round opens no finding on it.
- **The upstream deleted and pruned.** No upstream is taken, and the own name is given without the mark, as before the work item.
- **Two remotes.** The own name is read on the upstream's remote alone. The records under that name on a second remote do not admit it, which is right, since the look lists the pull requests of one repository.
- **A push that failed half way.** Where git wrote no remote-tracking branch, the own name is not given, and the retry pushes again. Before the work item such a failure left no upstream either.

What matched: the test holds the seam of the fix, the read of the record on the own name's branch.

On the limit `gaps.md` *Not done* accepts: its first two sentences are true. The look goes on to the second name both where no pull request stands on the first and where several do, and "no one open pull request stands on that one" says that. Its last sentence claims more than the code does, which the first nit corrects. The comment of `BranchRefs` (`apps/desktop/src/daemon/pull-request-find.ts:76-78`) has the same gap: "holds none, unless they made it from the work item's" leaves out a branch cut from a base that already took the work in. The case is the accepted limit by another way, and no reader of the comment would build otherwise for it, so it is no finding. Where the line is next edited, it can read "holds none, unless they made it from a branch that holds the work item's records, as the work item's own or a base that took it in".

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` is the work item's pull request as the daemon stores and follows it, and the range did not change it.

One subject: `apps/desktop/test/chain-pull-request.test.ts` is the pull request stage of a chain on a running daemon, and the range did not change it.

The two lines of `case-candidates.mjs --new origin/release/next` stand as in round 1: the `paired` cases hold two methods, `readFound` and `read`, each with its own guard, and `GH_CALLS` is read by the types of its own file.

## Nits

| What differs | Location |
|---|---|
| "The record in the branch is the one mark the look reads, for the upstream's name and for the branch's own" does not hold where no upstream is taken, as after the upstream's branch was deleted and pruned: the own name is then taken with no mark, as before this work. A branch cut from a base that took the work in holds the record too. The row can open "Another person's branch of the work item's local name that was made from a branch that holds the work item's records, as its own or a base that took it in, holds the same `routing.md`", and end "Where no upstream of another name is taken, the look takes the branch's own name with no mark, as before" | `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/gaps.md` *Not done* |
| "Where its branch took that merge in" holds only where it did so before Owlery stored the merge, as the row of `gaps.md` on a branch that goes on says. The sentence can end "where its branch took that merge in before Owlery met it, or its work item was made after it" | `agentory/threads/1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second/pr.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target | `gaps.md` *Not verified* | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1899c.test.ts` in `<scratch>/clone/apps/desktop`: `pushedAs` over `branchRefs` for `feat/greet`, whose upstream is `person-named` with the records, in nine states of the clone | Both names: the own branch pushed with the records; then deleted, not fetched; then replaced by another person's, not fetched; another person's cut from a base that took the work in. `person-named` alone: the own branch deleted and pruned; another person's; the own on a second remote alone; its remote-tracking branch not written. `feat/greet` alone: another person's, with the upstream deleted and pruned |
| `agentic mutate apps/desktop/src/daemon/pull-request-find.ts --replace '(await holds(own))' 'true'`, with the case of round 2's finding 1 in `pull-request-send-head.test.ts` | Red: that case failed |
