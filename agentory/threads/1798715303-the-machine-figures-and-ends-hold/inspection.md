# Inspection: 1798715303-the-machine-figures-and-ends-hold

This inspection covers phases 1 and 2, which one pull request merges. The claims were re-run at `9079315e1`; only records of this work item changed between it and the audited commit. `<scratch>` is the inspector's scratch directory, `suite.sh` starts the suite's launcher in a clone there, and each run was made in that clone.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The case of a gate in a sandbox is red against the code before the change | `trail/phases/phase-1.md:33` | `agentic red --timeout 0 --from 3be446e8e --tests "<scratch>/suite.sh test/chain-command-gate-leftovers.test.ts -t S1.of.#402" apps/desktop/src` | holds: with the base's sources the gate ended with "The chain stopped: spawn EPERM.", and at HEAD the case passed |
| The cases watch what a reading of a command's memory takes for a figure, a refused start and the wait after a reading | `trail/phases/phase-2.md:41` | `agentic mutate apps/desktop/src/daemon/command-memory.ts` with five breaks: the argument for what the command started, the check of the process asked for, the refusal of a marked sum, the catch of a refused start, the wait of 20 times; `--tests "<scratch>/suite.sh test/heavy-run-memory.test.ts --bail 1"` | holds: 5 of 5 red, each on an assertion or error of its own guard |
| The reading before counted a shared block once for each process, and the new one counts it once | `trail/phases/phase-2.md:17` | a probe that reads one tree of four processes sharing 64 MiB with the base's `watchMemory` and with HEAD's | holds: 343 to 344 MiB before and 142 now. With the block filled in small parts, 279 to 281 before and 78 now, so what stands above the block comes from how the case fills it |
| A reading costs a fraction of a second | `trail/phases/phase-2.md:12` | the same probe, which times HEAD's reading | holds: 108 to 327 ms at a load of about 31 |
| The memory is read where a sandbox refuses `/bin/ps` | `gaps.md` *Not done*, phase 2 | the same probe under `/usr/bin/sandbox-exec -p '(version 1)(allow default)'` | holds: the base's reading threw `spawn EPERM` at the call, and HEAD's gave a figure |
| A cut stage's group under an earlier start of the Mac is neither read, signalled nor told, and one whose leader was not read is told as standing | `trail/rounds/round-2.md:81`, `trail/rounds/round-1.md:107` | `agentic mutate apps/desktop/src/daemon/cut-stage-end.ts` with two breaks: the comparison of the Mac's mark, and a group told as gone where `/bin/ps` gave no start; `--tests "<scratch>/suite.sh test/cut-stage-end.test.ts --bail 1"` | holds: 2 of 2 red |
| A chain starts nothing beside what still runs of a cut stage, at the daemon's start and at a press, and starts on the person's word once the Mac has restarted | `trail/rounds/round-1.md:107`, `trail/rounds/round-2.md:81` | `agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts` with four breaks: the refusal of a start, the stop at the daemon's start, the answer of `bringUpRefused`, the mark handed on; `--tests "<scratch>/suite.sh test/chain-handover-cut.test.ts -t S2.of.#402 --bail 1"` | holds: the cases passed on the merged tree, and 4 of 4 breaks were red |
| The three units *Removes* gives to these phases are gone | `frame/design.md` *Removes* | `git grep` for `treeMemory`, `heavy-runs.ts#watchMemory` and each start of `/bin/ps` outside `agentory/` | holds: no such unit stands, and `process-list.ts` alone starts the program. No sentence found states the old sum as what stands now; the search is a sample. The two rows of phase 4 stand, as they say |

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
