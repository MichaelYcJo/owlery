# Closing memo: 1796777355-the-daemons-decisions-on-the-chains-turn-are-tested-through-a-running-daemon

## Not verified

| Item | Who must answer |
|---|---|
| closed The work item's tree after phases 1 and 2 under the broad gate: the whole suite, the built-app files `node apps/desktop/scripts/tests-reading.mjs` lists for each phase's paths among it, and the typecheck over the merged tree | `agentic gate --base origin/release/v0.6.0 --record` by the orchestrator at `4a9e0076`: the typecheck and every test file passed but seven, which the gate's run skipped whole (`trail/gate.md`). 39 of the 44 built-app files `tests-reading.mjs` lists ran and passed. The run skipped `role-session`, `screenshots`, `pane-session`, `launch` and `memory` (each `.test.ts`, `app`), each of which runs only under its own script's variable and by design in no run of the suite, and `pane-memory.test.ts` and `pane-first-start.test.ts` (`pty`), which run only where `OWLERY_PANE_MEMORY` or `OWLERY_PANE_FIRST_START` reads `1`; none ran in this work, so whatever of this work's code they reach stays unrun. The counts are the gate's kept suite output, `Test Files  428 passed | 7 skipped (435)`, which `trail/gate.md` does not repeat. This work owes no screenshot run: its diff changes no path the `screenshots` entry of `Check inputs` selects (`CLAUDE.md`, the rule opening **A heavy check runs where its input changed**) |
| `frame/design.md` `## Rule changes`: the settle applies the promise first, writing `chain-turn.test.ts` into the `check:` line of the rule opening **The daemon runs a work item's review rounds and fix passes one stage at a time** in `docs/architecture.md`, and into its `docs/architecture.ko.md` edition; no run before that act reads the line in `docs/` | the settle after the release that carries this work, and the session that settles it |

## Not done

Phase 1's hand mutants found six wirings of `ChainRunSubject.runChain` that no case read at the phase's base or at its commit, over the twelve daemon and pane files `trail/phases/phase-1.md` *H3* names: the daemon's close read after the route's commit, the end after that commit, the store read again after it, the run's single ask of its request's others (two mutants), and the rest of a run for the judgment alone where the judgment asked nothing. They are places of #1074's class, and #1074 holds the class, so phase 1 wrote no case for them. The crafter handed their lines to the orchestrator for #1074, since no agent posts to GitHub.

Two mutants of the daemon's close at the top of a turn gave no verdict at either tree: each run timed out at its bound. The phase took no longer run of them, since the hang itself shows a case waiting on a close the run no longer ends.

`chain/says.ts#paneWorksSays`'s docstring still cites `daemon-chain-run.ts#ChainRunSubject.runChain` for the wait, and not `chain-turn.ts#waitSays`. The citation stays true, since `runChain` runs the wait, and the phase left `chain/says.ts` unchanged because the file is an input of the screenshot run in `agentory/config.json` *Check inputs*.
