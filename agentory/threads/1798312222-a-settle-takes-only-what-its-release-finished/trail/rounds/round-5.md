# Review round 5: 1798312222-a-settle-takes-only-what-its-release-finished

```aicd
target: 981ce9750, fixes 3400bd837..981ce9750
```

`<scratch>` below is the round's scratch directory. The range changes comments, one rule of both editions of `docs/architecture.md` and the record of round 4, and no code.

## Findings

No finding is open.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: `CommitReading.directories` in `apps/desktop/src/daemon/settle.ts` and the comment of `readJudgmentTip` in `apps/desktop/src/daemon/release-settle-judgment-git.ts` both name the directory whose plan and memo stand as an earlier release shipped them. The probe of that finding prints the same four answers, and the two comments now say them.

```aicd
confirms: round-4#2
```
What holds: line 640 of `docs/architecture.md` and of `docs/architecture.ko.md` says the close names each directory it waits for that the settle removes, which is what `release-close.ts#settleWaits` prints. The head of `settle.ts` speaks of a directory of the release that no row keeps, as `settle.ts#readSettledAt` filters it. The comment of `closeMergeOwed` says "no directory the close waits for", which is what `unsettled` holds.

What matched: the Korean edition's line 640, read to its end beside the English line. Its other sentences on which directories the settle needs, takes out, keeps or names say what the English ones do. The settle is owed where the tip holds a directory the close waits for that the removal takes out, and the pull request's body, not the close, names every directory removed.

What matched: no other comment under `apps/desktop/src` says that the close names each directory the settle removes. A search on the names `readSettledAt`, `UnsettledDirectory`, `unsettled` and `settleWaits` and on a settle that removes was read line by line. A second one joined the wrapped lines of each comment first, and each sentence it printed on a removal was read. The comments of `daemon-release-close.ts`, `daemon-release-settle.ts`, `release-close.ts`, `release-hold.ts` and `release-settle.ts` that name such directories say the ones the close waits for. Both searches choose by words, so together they are a sample.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the chain command's calls for the stages of a work item.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the loop over the steps a work item's records owe and the stages it runs.

One subject: `apps/desktop/test/build-stages.test.ts` the functions of `src/daemon/build-stages.ts` called with no daemon.

One subject: `apps/desktop/test/chain-judgments.test.ts` the daemon's chain where its rounds and fix passes are judged.

One subject: `apps/desktop/test/role-bundle-review.test.ts` what the role bundle tells the parties that review the work.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the merged tree | rows 1 to 6 of `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_reads.cjs`, the probe of round 4, over the readers bundled at `84a31ff69`, whose code is the target's | `readCommit` with `released` false: no directory. `readJudgmentTip` with `unfinished` true: none. `readSettledAt`: nothing unsettled. `readRemoval`: removes `2-kept`, keeps `1-part` |
| `python3 <scratch>/test_tmp_joined.py <root>`: each comment under `apps/desktop/src` that names a settle, a directory or a record, and a removal, with its wrapped lines joined | no sentence says that the close names each directory the settle removes |
