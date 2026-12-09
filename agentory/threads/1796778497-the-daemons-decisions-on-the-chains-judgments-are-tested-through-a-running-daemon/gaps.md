# Closing memo: 1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon

## Not verified

| Item | Who must answer |
|---|---|
| The work item's tree after phases 1 and 2 under the broad gate: the whole suite, the built-app files `node apps/desktop/scripts/tests-reading.mjs` lists for each phase's paths among it, and the typecheck over the merged tree | the orchestrator, at the broad gate (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| `frame/design.md` `## Rule changes`: the settle applies the promise first, writing `judgment-records.test.ts` and `chain-turn.test.ts` into the `check:` line of the rule opening **A review that does not converge** in `docs/architecture.md`, and into its `docs/architecture.ko.md` edition; no run before that act reads the line in `docs/` | the settle after the release that carries this work, and the session that settles it |

## Not done

Phase 1's hand mutants found eleven wirings of the chain's judgments that no case of `chain-judgments.test.ts`, `chain-handover.test.ts`, `chain-inspection.test.ts` and `chain-handover-cut.test.ts` read, at the phase's base or at its commit: W4, W5, W12, W13, W19, W20, W24, W32, W33, W34 and W35 of `trail/phases/phase-1.md` *H3*. G3's O8 stays unpinned by the daemon cases at the commit as at the base. They are places of #1074's class, and #1074 holds the class, so phase 1 wrote no case for them. The crafter handed their lines to the orchestrator for #1074, since no agent posts to GitHub.

Phase 2's hand mutants found three more that no case of the same four files read at the phase's base or at its commit: V4, V5 and V13 of `trail/phases/phase-2.md` *H3*, the run's state `judged` handed to the act and kept after a yes, V5 being phase 1's W5 measured again, and the stop no turn reaches. Round 1 found a fourth, V28, Owlery's follow-up findings handed to the reading of the orchestrator's settlement, which its probe showed unread at `ce71d788` and its fix pass at the base `4d507bab`. V22, the whole settled in the order of the findings, was read by no daemon case at the base and is held by `chain-settlement.test.ts` at the commit. Phase 2 and round 1's fix pass wrote no daemon case for them, for the same reason, and the crafter handed their lines to the orchestrator for #1074.
