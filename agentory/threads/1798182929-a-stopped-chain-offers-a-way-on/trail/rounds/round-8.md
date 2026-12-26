# Review round 8: 1798182929-a-stopped-chain-offers-a-way-on

```aicd
target: c4eb0a555035720a2e3fba076832bd1f7fb1cc7c, fixes d1f8bfdf2..c4eb0a555035720a2e3fba076832bd1f7fb1cc7c
```

This round reads the fix pass over the second withheld inspection, in a clone at the target, with the proofer that wrote rounds 6 and 7. The base is `origin/release/next` at `e48f91638`, which did not move. Round 7 closed its one finding `deferred`, to the orchestrator's report, so none is owed a confirmation, and it is not written up again.

**The round leaves nothing open.** It has no finding, so no chain of findings grew. What comes due is the broad run and then the inspection.

In the text below `T` stands for `node scripts/test-in-electron.mjs`, run in `apps/desktop`, and an odd name is one that `record-blocks.ts#ROUND_BASE` does not take, here `release/1.0+rc`.

## Findings

## Confirmations

What matched: the order of the bases. The step owed was compared before the pass and at the target over 672 states of a branch, the 336 of round 7 with the base merged in and not, with the base there and gone, and by four ways a caller gives its bases: 5376 readings for a base named `main` and as many for an odd name.

- With `main`, no reading changed.
- With the odd name, 184 changed, 92 for the daemon and 92 for a caller that stores the branch's name. Each has the base standing and merged in, nothing built and no round record.
- Before round 1's record, each reading of the daemon now gives the same step for the odd name as for `main`, with the base there and gone. The two part from that record on, where it names the commit.
- `buildAt` and `standingOf` gave one answer in each reading of the daemon where the order reads a build.

What matched: the base handed over as known. Where the read of the branch found the base, `buildAt` hands git its name and not a commit read earlier. So where the name goes between the two, git reads the name as gone, throws, and the build is null, which offers nothing. The distance kept from that read then differs from the next one's, so the next read reads the build again. In P20 the name went just as the build was read, once at a head that moved and once at a base that moved, and `built` was false after the next read. Where the distance could not be read, the name is not handed over and git is asked for it.

What matched: the new row of `gaps.md` on a round's record that names the commit. In P21 a record written by hand in that form stood, the branch's build was taken back and the base merged in. "First inspection" stood, and its press ended with an open pull request over the records alone. Without the merge nothing was offered. So the row names the state and its price is as it says, but for the nit below. It takes an odd name, a recorded round, a build taken back and a merge of the base together, with no verdict, and the policy states that reading in both editions.

What matched: each sentence the pass changed in `changelog.md`, `user-flow.md` and both editions of `docs/architecture.md` was read against the states it covers, and holds. "On a branch no round has reviewed yet, a merge of the base is no build, as long as the base branch still stands" held for both names in every reading. The two editions say the same.

What matched: the probes of rounds 6 and 7 for a base that is gone, a frame nobody committed, a plan whose phases are all built and a git that fails once (P1, P1b, P2, P6, P9 and P11) give what round 7 records.

What matched: no case the pass adds acts before the state it stands on or ends by a deadline of its own. The three cases of W20 passed in two runs with 2 s before each read of the branches.

What matched: the two commands of `CLAUDE.md` *Review* were run. `case-candidates.mjs --new origin/release/next` prints no line.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the start of a work item's chain alone, and this pass did not touch it.

One subject: `apps/desktop/src/daemon/records-place.ts` still holds where a repository keeps its records, and this pass did not touch it.

No case holds that a build still offers "First inspection" where the base's name goes and the head stays (N7). The code does it right, and the gap is of the kind of round 6's finding 4.

## Nits

| What differs | Location |
|---|---|
| The row on an odd name says that "First inspection" can still stand. On the review alone it is "Continue chain", and its press runs one more round (P21). A merge of the base from before round 1 counts too once that record stands, where the row names "a merge of the base after that round" | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the head, labelled `unverified` | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md` | the broad run |
| What the other readers of `roundBase` make of an odd name, among them the base a pane's environment names, which is the commit | `apps/desktop/src/daemon/daemon-panes.ts:561` | the issue the orchestrator filed |

## Probes

`P` stands for `T test/test_tmp_round8.test.ts -t <the probe>`, a file of the round's clone on the fake adapter over a temporary repository.

| Command | Result |
|---|---|
| The step owed, `stepOwed` of `standingOf`, at `d1f8bfdf2` and at the target, over the readings above | `main`: none differ. The odd name: 184 differ, each with the base standing and merged in, nothing built and no round |
| P20: `git branch -m main trunk` run by a `git` first on the path at the first `merge-base` after the distance was read, at a head that moved and at a base that moved | `built` false after the next read in both, and nothing offered |
| P21: the odd name, a build, round 1's record against the commit the work started from, the build taken back, the base merged in, then the press | the whole chain: `first`, `first`, refused, `first`; the press ran a round, the gate, the inspection and the pull request stage. The review alone: `chain`, refused, refused, `chain`; the press ran round 2 |
| P22: the odd name with the base merged in: a direct route judged with nothing built, then a crafter's frame and its press | nothing offered; `chain`, and the press built, reviewed, inspected and opened the pull request. Round 1's record names the commit |
| P1, P1b, P2, P6, P9 and P11 of round 7 | as in round 7 |
| `T test/daemon-new-inspection.test.ts -t "W20 of #927"`, twice, with a `git` first on the path that sleeps 2 s before a command that asks `ahead-behind` | 3 passed, 3 passed |
| N1: `buildAt` reads the stored bases before the recorded one | red |
| N2: `standingOf` reads `base` before the stored bases | red |
| N3: `standingOf` leaves the recorded base out | red |
| N4: `standingOf` leaves `base` out | red |
| N5: the known base is not handed over | red, `test/chain-start.test.ts` |
| N6: the base is always handed over as known | red |
| N7: the same, at a head that stayed alone | none failed in `test/daemon-new-inspection.test.ts` |
