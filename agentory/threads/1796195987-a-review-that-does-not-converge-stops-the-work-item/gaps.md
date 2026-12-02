# Closing memo: 1796195987-a-review-that-does-not-converge-stops-the-work-item

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's run on the real path, for *Done when* items 1 to 3 as the rounds keep them: the built app's daemon, started with `OWLERY_BACKGROUND=1`, runs the chain of a work item in a scratch repository whose route is the review alone and whose committed records stand at a round past the ceiling with open findings, with a real orchestrator session on Sonnet; the settlement's decision, its `heavy:` line and the `deferred decision <id>` close blocks are committed, and the chain rests `reviewed`, never `stopped`. The run starts an agent, which `frame/plan.md` phase 1's *Verified by* cell gives to the orchestrator, so the promise stands `unverified`. | The orchestrator, which takes the run and closes this row (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| The screenshot run. Phase 1 changes `apps/desktop/src/shared/protocol-chain.ts`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. The change is to doc comments alone, and `frame/design.md` *Scope* says that no screenshot is owed, since the settlement draws as a `judgment` stage and a `route` decision. The build did not take the run. | The orchestrator, which decides whether the rule of `CLAUDE.md` *Work items across sessions and machines* owes the run for a change of comments alone (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| The desktop suite as a whole at the phase's head. The build ran the files the phase's *Verified by* cell names, the files it changed, the file `tests-reading.mjs` printed and the built-app files; no other file of the suite was run. | The orchestrator, whose broad gate runs the suite once at the head the inspection reads (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| A chain an older build stopped at the ceiling of rounds or at a `no`, started again on this build: the order's cases give the arm (`apps/desktop/test/chain.test.ts`), and no case starts a chain on records an older build wrote. | The proofer, by reading `chain/step.ts#gateBefore` and `chain/judgments.ts#convergedOf` |

## Not done

Phase 2 is not built: the inspector's ceiling of rulings (H3), *Scope* item 7, the parts of items 5 and 8 for the inspection, and rows 12 to 16. `undecidedCeilingSays` and the doc of `UNDECIDED_CEILING` in `apps/desktop/src/daemon/chain/step.ts` stand as they were, apart from one clause of each that compared that stop with the ceiling of rounds.

The option `byPerson` of `Daemon#startChain`, and the `first` that `apps/desktop/src/daemon/daemon-chain-run.ts` passes to `chain/step.ts#gateBefore`, no longer change the daemon's order: `gateBefore` reads `first` only in a run that does not settle, which the chain command's alone is. Taking them out of the daemon's start, its callers and the cases that pass them was within reach and not taken. The removal touches every start of a chain and its cases, outside what *Scope* names, and the value is harmless where it stands.

`docs/` is the settle's (`frame/design.md` `## Rule changes`).
