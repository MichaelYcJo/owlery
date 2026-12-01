# Closing memo: 1796129241-a-load-flake-reruns-the-whole-broad-gate

## Not verified

| Item | Who must answer |
|---|---|
| the broad gate, `node scripts/gate.mjs`: the whole suite and the typecheck over the work item's tree, with `apps/desktop/test/test-failures.test.ts` among the suite's files and the failures reporter named in every whole run | the orchestrator's broad run, after the review rounds settle (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| the case of `apps/desktop/test/test-failures.test.ts` that starts the launcher, Electron and vitest over a tree of its own, on GitHub's runner, within its bound of 60 s | the orchestrator, from the unit shard of `check` that runs the file on this work item's pull request (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |

## Not done

nothing
