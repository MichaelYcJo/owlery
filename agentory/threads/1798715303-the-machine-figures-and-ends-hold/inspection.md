# Inspection: 1798715303-the-machine-figures-and-ends-hold

This inspection covers phases 1 and 2, which one pull request merges. The claims were re-run at `ce27860e2`, but for the three rows that name `9079315e1`: no commit since has touched what they read. `<scratch>` is the inspector's scratch directory, `suite.sh` starts the suite's launcher in a clone there, and each run was made in that clone.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The case of a gate in a sandbox is red against the code before the change | `trail/phases/phase-1.md:33` | `agentic red --timeout 0 --from ab20ec7ac --tests "<scratch>/suite.sh test/chain-command-gate-leftovers.test.ts -t S1.of.#402" apps/desktop/src` | holds: with the base's sources the gate ended with "The chain stopped: spawn EPERM.", and at HEAD the case passed |
| The cases watch what a reading of a command's memory takes for a figure and when the next one comes | `trail/phases/phase-2.md:41` | `agentic mutate apps/desktop/src/daemon/command-memory.ts` with three breaks: the argument for what the command started, the check of the process asked for, the wait of 20 times; `--tests "<scratch>/suite.sh test/heavy-run-memory.test.ts --bail 1"` | holds: 3 of 3 red, each on an assertion of its own guard |
| The reading before counted a shared block once for each process, and the new one counts it once | `trail/phases/phase-2.md:17` | at `9079315e1`, a probe that reads one tree of four processes sharing 64 MiB with the base's `watchMemory` and with HEAD's | holds: 343 to 344 MiB before and 142 now. With the block filled in small parts, 279 to 281 before and 78 now, so what stands above the block comes from how the case fills it |
| A reading costs a fraction of a second | `trail/phases/phase-2.md:12` | at `9079315e1`, the same probe, which times HEAD's reading | holds: 108 to 327 ms at a load of about 31 |
| The memory is read where a sandbox refuses `/bin/ps` | `gaps.md` *Not done*, phase 2 | at `9079315e1`, the same probe under `/usr/bin/sandbox-exec -p '(version 1)(allow default)'` | holds: the base's reading threw `spawn EPERM` at the call, and HEAD's gave a figure |
| A cut stage's group is sent a signal only where `/bin/ps` shows its leader as the stage's own, never for an id at or below 1, and never under an earlier start of the Mac; one whose leader was not read is told as standing | `trail/rounds/round-2.md:81`, `trail/rounds/round-2.md:90`, `trail/rounds/round-1.md:107` | `agentic mutate apps/desktop/src/daemon/cut-stage-end.ts` with four breaks: the comparison of the Mac's mark, `SIGTERM` without the stage's own leader, the refusal of an id at or below 1, a group told as gone; `--tests "<scratch>/suite.sh test/cut-stage-end.test.ts --bail 1"` | holds: 4 of 4 red, each on an assertion of its own guard |
| A stage at work stores the mark of the Mac's start; a start is read whatever the person's language; a group another program's process leads is not signalled | `trail/rounds/round-4.md:21`, `trail/rounds/round-4.md:24` | the same command on the same file with three breaks: no mark stored, no C locale, a `SIGKILL` where the leader is another's; `--tests "<scratch>/suite.sh test/chain-handover-cut.test.ts --bail 1"` over the cases "ignores the hangup, enters", "sends KILL to the cut" and "signals nothing where ps names" | holds: 3 of 3 red |
| A chain starts nothing beside what still runs of a cut stage, at the daemon's start and at a press, and starts on the person's word once the Mac has restarted | `trail/rounds/round-1.md:107`, `trail/rounds/round-2.md:81`, `trail/rounds/round-4.md:41` | `agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts` with four breaks: the refusal of a start, the stop at the daemon's start, the answer of `bringUpRefused`, the mark handed on; `--tests "<scratch>/suite.sh test/chain-handover-cut.test.ts -t S2.of.#402 --bail 1"` | holds for the code: 4 of 4 red. It does not hold for two of its cases, by the next row |
| The cases of a cut stage's group that outlives its leader wait for what they stand on | `trail/rounds/round-2.md:109`, `trail/rounds/round-3.md:47` | `<scratch>/suite.sh test/chain-handover-cut.test.ts -t "S2 of #402\|sends KILL"`, with the stand-in of `cutBuild` slowed by a count of about 3 s between its `echo set` and the start of its second shell | does not hold: 2 of 5 failed. "starts nothing beside a cut stage's process group that still stands where the process that led it has ended" failed at line 485, since the kill at line 477 left no group and the chain started again by itself, and "starts a chain held over a cut stage's process group on the person's word once the Mac has restarted" failed at line 528, since the kill at line 518 left none either. Unslowed, the kills came 45 and 88 ms after that `echo`. With the `echo` after the second shell's start, and the same count before it, all 5 passed |
| The merge of the base drops nothing of either side | `trail/rounds/round-4.md:15` | `git merge-tree --write-tree ce52813a8 ab20ec7ac`, compared with `6cac3f195`; each sentence either side changed in the two editions of `docs/architecture.md`, looked for at HEAD | holds: the merge differs from git's own in the five files that conflicted alone, and no changed sentence of either side is missing |
| The three units *Removes* gives to these phases are gone | `frame/design.md` *Removes* | `git grep` for `treeMemory`, `heavy-runs.ts#watchMemory`, `peakMemory` and each start of `/bin/ps` outside `agentory/` | holds: no such unit stands, and `process-list.ts` alone starts the program in `apps/desktop/src`. No sentence found states the old sum as what stands now; the search is a sample. The two rows of phase 4 stand, as they say |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #402: a `ps` that cannot be spawned leaves the gate running, with the memory watch off for that run | `apps/desktop/src/daemon/process-list.ts#runPs`, `apps/desktop/src/daemon/command-memory.ts#startReading` | holds: no refused start leaves either as an error, and the gate goes on. The watch no longer uses `ps`; where its own program is refused too, the run has no figure |
| #402: a case holds it, seen red against today's call | `apps/desktop/test/chain-command-gate-leftovers.test.ts:101` | holds: red at the base with the issue's own message |
| #2226: the figure counts what the processes share once, and a case holds it over processes that share memory | `apps/desktop/src/daemon/command-memory.ts#footprintOf`, `apps/desktop/test/command-memory.test.ts` "counts a block that four of its processes share once" | holds |
| #2226: what the reading costs is measured | `trail/phases/phase-2.md` *What the measuring costs* | holds |
| The release note | `changelog.md`, read whole against HEAD and both issues | holds: no sentence is contradicted |

## Notes

No note.

```aicd
target: 305bdbb4ded25167b70d14894e73e7b3e41ae5ad against 3be446e8ee7124181d544bbf73133ddf621df424
Verdict: cleared
```

```aicd
target: ce27860e20b030558a690099cece8a8e479d44f8 against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: withheld reason: no broad run at HEAD: the newest run of `trail/gate.md` is of 2e5cb0823, and 42a9c04c4 after it touches `apps/desktop/src/daemon/chain-command-stages.ts`; and two cases of `apps/desktop/test/chain-handover-cut.test.ts` act before their state: the kill of the group's leader at line 477 and the one at line 518 stand on the second shell of the stand-in `cutBuild`, which line 213 starts after the `echo set` that the case waits for, so with that shell started late both cases failed, at lines 485 and 528, and the claim of `trail/rounds/round-2.md:109` and `trail/rounds/round-3.md:47` does not hold for them
```
