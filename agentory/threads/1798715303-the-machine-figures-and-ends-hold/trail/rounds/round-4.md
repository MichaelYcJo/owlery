# Review round 4: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: 42a9c04c4, fixes ce52813a8..42a9c04c4
```

A verifying round over the merge of the base, 6cac3f195, which takes release 0.24.0 in, and the one commit after it. Round 3 left no finding, so no earlier close is answered here. `<clone>` below is the round's clone of the branch and `<scratch>` its scratch folder.

## Findings

None.

## Confirmations

What matched: the resolutions drop nothing of either side. The branch's changed lines before the merge, from its old base to ce52813a8, and after it, from ab20ec7ac to 42a9c04c4, differ in the command two cases of `chain-gate.test.ts` name, in the one paragraph each edition of `docs/architecture.md` merged by hand, and in the line 42a9c04c4 mends. The difference in each is the base's own text.

What matched: each fact the resolved cases keep can fail. Every break below was made in `<clone>` and gave a failure at the line that holds the fact.

| Fact kept | Break | Case that failed |
|---|---|---|
| A stage at work stores the mark of the Mac's start beside its process's id | `cut-stage-end.ts#stageProcess` gives no mark | the two cases of `chain-gate.test.ts` and the one of `chain-handover-cut.test.ts` that read it |
| The mark goes with the id once the stage has ended | `daemon-chain-start.ts#withoutProcess` keeps it | "ends the cut build stage's process" and scenario F |
| The first run's memory was read before the command ended | `daemon-gate.ts` hands on null | scenario F, at `peakFootprint` |
| A process's start is read whatever the person's language | `endCut` reads `/bin/ps` with no C locale | "sends KILL to the cut stage's process group" |

The base's facts in those cases are the shorter chains, a gate and an inspection from a settled world, and a build and a round on the route that ends at the review. Each is an exact list of stages, which any other chain fails.

What matched: the line 42a9c04c4 mends. `turn-socket.ts` reads `peakFootprint` alone and takes a missing field as not read, so the old name lost no figure and failed the typecheck only. `tsc --noEmit` passes on the merged tree. No `peakMemory` stands in `apps/desktop/src` but the null that `heavy-runs.ts` writes for an earlier build.

What matched: what the base brought beside the branch's readings, as read.

- A route changed while a pane's gate waits: the gate gives its turn back before any command starts, so `watchMemory` and the reading of what a run left are not reached. A first run that failed is kept over the change with what it left (`kept.first`), in the type the branch's `gate-leftovers.ts` gives.
- The worktree's turn that a rename, a delete and an archive now take: a start of a chain asks for a cut stage's group inside that turn, and holds it for two waits of 10 s at most. What it does there, the ledger's write, the read of the session's log and the store's write, asks for no step of the order of the repository's changes, which those acts hold while they wait. So neither waits for the other without end. An act pressed meanwhile waits those seconds.
- The stop before an act: the base changed the merges and the openings of a pull request, and nothing in `daemon-gate.ts`. A merge still asks for what a cut stage left through `cut-session-records.ts`, which reads the process's id the stage keeps.
- The new line of what happens now, `path-live.ts`, shows a chain held over a group as "Stopped, while building phase N" with the chain's own sentence.
- No other start of `/bin/ps` stands in `apps/desktop/src` beside `process-list.ts`, and the base brought no reading of a process's id, group or memory there. Its new reading of other runs, in `apps/desktop/scripts/suite-spare.mjs`, asks ports and no process.
- `boot` is among the fields `repositories.ts` knows beside the base's `ringTold` and `attempts`. No case the base brought compares a whole stage with a process's id and lacks the mark.

What matched: the sentences. Both editions of `docs/architecture.md` say the same, and what the code does, on a cut stage (*What a session survives*), on a ready worktree's setup and on a command's memory (*Memory design*). The base's sentences beside them, on an act that waits for its first turn and on the acts that end a work item's sessions, contradict none of them.

Whether the branch's own four cases in `chain-handover-cut.test.ts` can end at the review: they can. With `stood.hand("review")` in place of `stood.hand("inspection")` at lines 472, 509 and 534, and `"round"` in place of `"gate", "inspection"` in the three lists of stages that end them, all four passed, and each failed with the guard it names taken out. What they hold, the refusal, the sentence, the log, the id kept and the start that then goes on, is read before the chain's end or at it, and none needs the inspection. It saves little. Over two runs with the order of the two forms turned round, the four took 20.9 s and 18.4 s as they stand and 21.7 s and 15.6 s ending at the review. It is no finding: the file's other cases took most of its time, a file's budget is read in a whole run and blocks nothing (`docs/testing.md` *The budget*), and no file is split to pass it.

Cases that drive another program:

- `apps/desktop/test/chain-gate.test.ts` "ends the command at a client's stopGate": the stop stands on the command and its child at work, shown reached by `pidsIn`; the read of the failed stage stands on the chain's stop, shown reached by the wait for `stopped`; the read of the processes stands on their end, shown reached by `gone`.
- `apps/desktop/test/chain-gate.test.ts` "runs one broad gate at a time across repositories": the second start stands on the first command at work, shown reached by `startsIn`; the file that lets each gate end stands on that gate's command at work, shown reached by `startsIn`, and for the second by the wait for its stage too; the last reads stand on each chain's end, shown reached by the wait for `rested`.
- `apps/desktop/test/chain-gate.test.ts` "runs a broad gate that failed while the machine was over its load once more": the file that lets the first run end stands on its command at work and on a reading of its memory, shown reached by the one wait on both; the reads of the second run stand on its stage in the lists, shown reached by the wait for two gates.
- `apps/desktop/test/chain-handover-cut.test.ts` "ends the cut build stage's process": the crash stands on the build at work, shown reached by `buildWorks`; the reads stand on the chain's end, shown reached by the wait for `rested`.
- `apps/desktop/test/chain-handover-cut.test.ts` "sends KILL to the cut stage's process group": the crash stands on the build at work, shown reached by `buildWorks`; the reads stand on the chain's end, shown reached by the wait for `rested`.

One subject: `apps/desktop/test/chain-gate.test.ts` its cases all hold the broad gate of a work item's chain, and the branch adds three lines to it over the base's 846.

`case-candidates.mjs --new` with the release branch as its base printed one line, `gated` at `role-session.test.ts:500`. The case stands: it is a run by hand of a real session, which round 2 judged, and the branch changed one comment in it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `chain-handover-cut.test.ts` passes its layer's 60 s in a whole run. Where it does, `docs/testing.md` *The budget* asks the records to say which behaviours the work's cases there check and why no lighter layer shows them | `apps/desktop/test/chain-handover-cut.test.ts` | the orchestrator, from the report of the broad gate |
| Whether the merged tree passes the whole suite: `trail/gate.md` names the tree before the merge | `trail/gate.md` | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `git diff` of the branch's side before and after the merge, its changed lines sorted and compared | the differences named above and no other |
| `node node_modules/typescript/bin/tsc --noEmit -p .` in `<clone>/apps/desktop` | passed |
| `node scripts/test-in-electron.mjs test/chain-gate.test.ts test/chain-handover-cut.test.ts -t "client's stopGate\|one broad gate at a time\|ignores the hangup, enters the stage"` with the mark taken out of `stageProcess` | 3 of 3 failed, each on the missing mark |
| `node scripts/test-in-electron.mjs test/chain-gate.test.ts test/chain-handover-cut.test.ts test/chain-command-route.test.ts -t "scenario F\)\|ignores the hangup, enters the stage\|sends KILL to the cut\|starts no gate where the change came"` with the mark kept in `withoutProcess`, the C locale out of `endCut`, and the refusal after the gate's turn thrown as another error | 4 of 4 failed. Scenario F failed on the mark. The fourth failed on the error's kind, so it shows nothing of the line 42a9c04c4 mends |
| `test_tmp_routes.test.ts`, the file `chain-handover-cut.test.ts` with its four cases of "S2 of #402" in both forms, the review first: the eight alone | passed: 21.7 s at the review, 20.9 s at the inspection |
| the same file whole, the inspection first | 26 of 26 passed: 18.4 s at the inspection, 15.6 s at the review, 117.2 s for all its cases at a load of 18 to 32 |
| its four cases at the review and scenario F, with the memory handed on as null, the refusal of a start over a standing group taken out, and a group that is gone told as standing | 4 of 5 failed, each at its own fact. The case of the restarted Mac passed, since a start that is never refused hides the third break from it |
| the case of the restarted Mac at the review, with the comparison of the Mac's mark taken out of `stageGroupStands` | failed: `bringUpRefused` gave "person" |
| `node scripts/file-sizes-notice.mjs --grew` from the release branch | `apps/desktop/test/chain-gate.test.ts`: 849 lines, 846 before |
| `node apps/desktop/scripts/case-candidates.mjs --new` from the release branch | the line judged above |
