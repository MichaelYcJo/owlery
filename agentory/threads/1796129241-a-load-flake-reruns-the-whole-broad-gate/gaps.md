# Closing memo: 1796129241-a-load-flake-reruns-the-whole-broad-gate

## Not verified

| Item | Who must answer |
|---|---|
| the broad gate, `node scripts/gate.mjs`: the whole suite and the typecheck over the work item's tree, with `apps/desktop/test/test-failures.test.ts` among the suite's files and the failures reporter named in every whole run | the orchestrator's broad run, after the review rounds settle (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| the case of `apps/desktop/test/test-failures.test.ts` that starts the launcher, Electron and vitest over a tree of its own, on GitHub's runner, within its bound of 60 s | the orchestrator, from the unit shard of `check` that runs the file on this work item's pull request (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| that the daemon removes a run's notes folder (H3) where a `stopGate`, the gate's time limit or the daemon's close ended the run: read in the `finally` of `daemon-gate.ts#GateSubject.gateRun`, which a passing and a refused run are shown to reach, and run by no case for these three ends | the proofer, in the round that reads phase 2's range |

## Not done

- A notes folder is left in the system's folder of temporary files where the process that made it is killed during the run. This happens to the daemon when it is killed during a gate, and to the chain command when its process is ended by a signal, since no handler of the chain command's runs a `finally` at a signal (phase 2's record). The folder holds one file of a run's notes. Removing it at such an end would need a signal handler in the chain command, or the daemon's start removing folders an earlier daemon left. Neither is in *Scope* item 4, and H3 names the run's end as the time of removal.
