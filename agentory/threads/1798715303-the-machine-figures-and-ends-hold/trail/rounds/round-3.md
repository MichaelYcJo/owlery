# Review round 3: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: 054f1d49e, fixes 26067e8b5..2d2daafd5
```

A verifying round over the fixes, the close after them, the merge of the base 853941872 and the frame's commit 054f1d49e. `<clone>` below is the round's clone of the branch.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: a group under a stage's id holds nothing once the Mac has started again. `apps/desktop/src/daemon/cut-stage-end.ts:57` compares the mark the stage stored with the one macOS gives now, and both places that ask whether a cut stage's group stands go through it, `endCut` and `bringUpRefused`. The round's probe ran the two cases of the finding with groups of its own under another mark: nothing read, signalled or told, and each group went on. The close is right to leave the clock out: `kern.boottime` read 20:39:37 in round 2 and 20:39:39 in this one, on one run of the Mac.

What matched: each way the mark can be missing, by what the probe and the code give. None starts a second agent beside one that stands, and none signals more than before the mark.

| The stage's mark | The Mac's mark now | The group |
|---|---|---|
| another | read | Another program's: not read, not signalled, not told, and the chain starts |
| the same | read | The stage's: judged by its leader's start, as round 2 read it |
| none, from an earlier build or where macOS gave none | not asked for | The same as the row above |
| stored | not read | The same |

A signal still needs the leader's start within a minute of the stage's, in every row, so after a restart no row signals another program. What the lower two rows can still do is hold a chain over another program's group after a restart. `gaps.md` *Not done* says so, and the sentence tells the person to end nothing there.

What matched: the mark changes at a restart alone, as far as it was read.

- Sleep, run by the Mac itself: the system's log bears one mark nine minutes before the last restart and another seconds after it, and `sysctl` gives that second one now, past the sleeps of 27 to 29 December.
- The published source of macOS's kernel sets the value in one place, as the kernel starts (`IOPMrootDomain::initializeBootSessionUUID`), and gives programs no way to write it. A wake from hibernation restores the kernel's memory and does not start it anew. This is read and was not run: `kern.hibernatecount` is 0 on this Mac.
- An update of macOS that restarts the Mac gives a new mark, as any restart does. One that restarts only the programs and not the kernel would keep the mark, by the same source. The stage's group has ended by then, so the chain goes on, but for the case of an id that came round, which `gaps.md` names.

What matched: the mark lives and goes with the id. It is stored in the one call that stores a session's id and the one that stores a gate's, kept by the store beside an id alone, and dropped with it at both ends of a stage. A daemon of an earlier build keeps the id and drops the mark, which is the third row above.

What matched: the sentence. "When Owlery last looked, a program was still running" holds whenever it is read, in the chain's state, in the work item's view and under the button. "Once the Mac has restarted, nothing there is the stage's" holds too, and the press after it goes on, as `chain-handover-cut.test.ts` "starts a chain held over a cut stage's process group on the person's word once the Mac has restarted" asserts from the press to the chain's end. The round read that case and did not run it on the merged tree: its run waited 40 minutes for the machine and was stopped before it began. The broad run takes the file.

What matched: `user-flow.md` follows the code at each branch, the ten and the twenty seconds and the refused press among them. The changelog was read whole against the code, and each sentence holds. The two editions of `docs/architecture.md` say the same, and what the code does.

What matched: the merge. Git resolved it alone. The files both sides changed are `chain-gate.test.ts` and the two editions of `docs/architecture.md`, and both sides' changes stand in each. The base's work on the chain changed how it reads commits and no start of a stage, and it brought no start of `/bin/ps` beside the one of `process-list.ts`. `tsc --noEmit` passed on the merged tree.

Cases that drive another program:

- `apps/desktop/test/chain-handover-cut.test.ts` "starts a chain held over a cut stage's process group on the person's word once the Mac has restarted": the crash stands on the build at work, shown reached by `buildWorks`; the restart stands on the leader's end, shown reached by the wait on `runs`; the reads and the press stand on the read of the branch, shown reached by the wait for `inspection`; the last read of the group stands on the chain's end, shown reached by the wait for `rested`.
- `apps/desktop/test/chain-handover-cut.test.ts` "ends the cut build stage's process": the crash stands on the build at work, shown reached by `buildWorks`; the reads stand on the chain's end, shown reached by the wait for `rested`.
- `apps/desktop/test/chain-handover-cut.test.ts` "starts nothing beside a cut stage's process group that still stands": the range changed its sentence alone, and round 2's item holds.
- `apps/desktop/test/chain-gate.test.ts` "ends the command at a client's stopGate": the stop stands on the command at work, shown reached by `pidsIn`.
- `apps/desktop/test/chain-gate.test.ts` "runs one broad gate at a time across repositories": the file that lets the second gate end stands on that gate at work, shown reached by the wait at line 286.
- none in `apps/desktop/test/cut-stage-end.test.ts`: the two new cases ask for a group they started and wait for nothing; `apps/desktop/test/chain-store.test.ts`: no process.

One subject: `apps/desktop/test/chain-gate.test.ts` its cases all hold the broad gate of a work item's chain, and the range adds one import to it.

`case-candidates.mjs --new` with the release branch as its base printed the one `gated` line round 2 judged, `role-session.test.ts:500`, a run by hand. Over the range it printed three more, a pair in `daemon-ledger-export.test.ts` and two exports in `chain-stages.ts` and `waits.ts`, which the merge brought from the base.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the first pull request's body tells of what it does not hold: `agentic pr-body` copies `## Removes`, whose rows on the dialog's clause and on the held stop's case are phase 4's | `frame/design.md` *Removes* | the orchestrator, before it opens that pull request |
| Whether the inspection of the first pull request takes `user-flow.md` without the flow of S8, which phase 4 builds while *User flow* says the work owes both | `frame/design.md` *User flow*, `user-flow.md` | the orchestrator, in the inspector's prompt |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_mark.cjs`, `cut-stage-end.ts` of `<clone>` bundled with a script that starts its own groups, under another mark, none and the same, each with a leader another's by its start, `/bin/ps` refused, and the leader ended; `<scratch>` is the round's scratch folder | another mark: nothing told or signalled in all three. None and the same: the leader another's gives nothing standing, the other two tell that the group stands. No group was signalled, and each went on. One reading of the mark took 6 ms |
| `log show` nine minutes before and just after the Mac's last start, and `sysctl -n kern.bootsessionuuid` | one mark before, another after, and the second is today's |
| `node node_modules/typescript/bin/tsc --noEmit -p .` in `<clone>/apps/desktop` | passed |
| `node apps/desktop/scripts/case-candidates.mjs --new` from the release branch and from 3c142cc21 | the lines judged above |
| `node scripts/file-sizes-notice.mjs --grew ea8d1cbcf` | `apps/desktop/test/chain-gate.test.ts`: 845 lines, 842 before |
