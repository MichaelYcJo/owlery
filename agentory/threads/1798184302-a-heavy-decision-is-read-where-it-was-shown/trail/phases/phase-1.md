# Phase 1: 1798184302-a-heavy-decision-is-read-where-it-was-shown

## What this phase found

The frame was folded onto `e64a5ac63` in `5da59058c`, before the build. The fold changed these decisions:

- H5 took the hold off the stored pull request at the person's read. The build leaves it out of the lists instead, at each send (`apps/desktop/src/daemon/heavy-reads.ts#holdShown`). A read of GitHub that judged the merge before the report can store the hold after it, and a store at the report would have had that read dropped (`frame/grounding.md` F19).
- The line's words and the notification moved from phase 2 to this one. `apps/desktop/src/shared/merge-left.ts` holds the words by the type `PersonHold`, so the value `read` does not compile without them, and #1641's notification reads the same table.
- `docs/architecture.md` *State lives in three places* and its Korean twin list the daemon's files that are kept aside, which the frame had not named.

What the next phases need:

- Phase 2 reports a decision while its `read` is not `true`, and reports it again where a later list still says so. The daemon drops a report it has not yet read the record for, and answers nothing.
- Phase 2 meets a daemon of an earlier build, which sends no `read` and takes a merge by its own look. This build cannot change what that daemon does.
- Phase 3 ends the hold by `HeavyReads.record`, with the decisions `recordsRead` holds. The lists need no further act, since `holdShown` reads the record at each send. `heavyUnreadSays` takes the two counts, and gains the second place there.
- No part of `apps/desktop/src/daemon/daemon-pull-request.ts` was taken out. This phase put its act in `apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.decisionsRead`, so the file stays under the limit, and a later phase that grows it judges the cut again.

Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*:

- The entries of a work item the store no longer holds are dropped with its other records, at a delete and at a repository's removal (`apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.dropWorkItems`).
- The further places that state R1 or the values of `personHold` and that the frame's searches did not print, each rewritten: the comment of `apps/desktop/src/renderer/view/line.ts#lineText` on the row `merge`; the comments that list the files of the run directory or what is dropped, in `apps/desktop/src/daemon/daemon.ts`, `main.ts`, `whole-file.ts`, `daemon-wiring-load.ts`, `daemon-clients.ts`, `daemon-parts.ts` and `daemon-work-items.ts`; and the cases on the field's values in `apps/desktop/test/repositories.test.ts`, `line-state.test.ts` and `view-line-state.test.ts`.

Gaps of the frame filled:

- Where a report names one decision of two, the lists keep the hold with its old count until the read of GitHub the report makes due has ended. The frame states only the last read.
- One hold is told once by the first unread decision of the record, beside the address and the head (`apps/desktop/src/shared/merge-left.ts#refusalOf`). A new head on which the hold is judged again is told again, as #1641's rule for the field has it.

The hold is the person's too where a pull request in conflict lacks a check it waits for, since the record is judged there before the base's merge is (`apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`).

Each new unit and seam seen red. The commands were run in a clone of the branch, `<out>` stands for a directory outside the repository, and a `<…>` in a `--replace` stands for the statement it names, as the file holds it:

```
agentic mutate apps/desktop/src/daemon/heavy-reads.ts --replace "<the two texts in record>" "" --replace "<the state in record>" "" --replace "<the read already held>" "" --replace "<the write in record>" "" --replace "<the two texts in holds>" "" --replace "<the write in drop>" "" --replace "<some(heavyUnread) in holdShown>" "<false>" --replace "<personHold in holdShown>" "<null>" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/heavy-reads.test.ts" --out <out>
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (11.0s)
agentic mutate apps/desktop/src/shared/heavy-decision.ts --replace "<the read>" "" --replace "<!== true>" "<=== false>" --replace "<the state>" "" --replace "<the heavy text>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/pull-request-watch.test.ts" --out <out>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.1s)
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --replace "<personHold of the hold>" "" --replace "<heavy > 0>" "<true>" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/pull-request-owed.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.7s)
agentic mutate apps/desktop/src/daemon/chain/says.ts --replace "<steps === 0 of the last sentence>" "" --replace "<it or them>" "<it>" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-store.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.4s)
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --replace "<the due read>" "" --replace "<the lists' send>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/heavy-reads-merge.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (325.0s)
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace "<holdShown>" "" --replace "<the marks>" "" --replace "<the drop>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/heavy-reads-merge.test.ts" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (215.7s)
```

The judgment of the merge, each a break of its own. The first is the judgment right before the call taken with every decision read. The second had survived `heavy-reads-merge.test.ts`, so the case of `merge-ask.test.ts` gained the assertion that fails on it:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace "<heavyReads.marked in mergeStands>" "<every decision read>" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/merge-ask.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (83.2s)
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace "<personHold in heldBy>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/merge-ask.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (51.5s)
```

The same form, one break each, was red for `personHold` in `apps/desktop/src/daemon/pull-request-watch.ts#mergeTurn` (`pull-request-watch.test.ts`), the unread decision in `apps/desktop/src/shared/merge-left.ts#refusalOf` (`merge-left.test.ts`), `read` in `apps/desktop/src/daemon/github.ts` (`repositories.test.ts`) and the file kept aside in `apps/desktop/src/daemon/daemon-wiring-clients.ts` (`daemon-repositories.test.ts`).

`apps/desktop/scripts/tests-reading.mjs` prints most of the suite for the paths changed, so the files run were those that `git grep -l` over `apps/desktop/test` gives for each unit, field, message and file name changed: `heavyUnread`, `heavyUnreadSays`, `unreadBeforeMerge`, `mergeTurn(`, `mergeOwed`, `mergeLeftSays`, `mergeLeftNotifications`, `personHold`, `heavy:`, `decisionsRead`, `"looked"`, `last-look.json`, `noticesBetween`, and an import of `pull-request-watch`, `daemon-work-items`, `last-look`, `daemon-handlers` or `whole-file`. Beside them ran `citations`, `file-sizes`, `layers`, `daemon-merge-pull-request`, `daemon-pull-request`, `watch-merge`, `daemon-record-reads`, `daemon-archived-record`, `daemon-late-reversals` and `daemon-inbox`. No git read was added, so no case that counts git processes was looked up. In `apps/desktop`, for each file, and the second line for each file of the layer `daemon` whose cases changed:

```
node scripts/test-in-electron.mjs test/<file>
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>
```
