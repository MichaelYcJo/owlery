# Closing memo: 1796766763-the-daemons-decisions-on-sessions-panes-and-accounts-are-tested-through-a-running-daemon

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: `node apps/desktop/scripts/tests-reading.mjs` names 44 built-app files for the paths the phase changed, and none of them ran. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/conversation-start.ts`, `daemon-resume.ts`, `daemon-conversations.ts` and `daemon-panes.ts`. Their suite is the heavy command `test:app` (`pnpm --filter @owlery/desktop run test:app`), and phase 1's *Verified by* cell gives their run to the broad gate. The phase ran the 107 other listed files, with `layers.test.ts` and `reach-guard.test.ts` (`trail/phases/phase-1.md`, *Runs of the phase*). | the orchestrator, at its broad gate (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| Phase 1: the whole suite and the typecheck across the repository at the work item's head. | the orchestrator, at its broad gate (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| Phase 1, `frame/design.md` `## Rule changes`: the settle after the release applies this promise first. The `check:` lines that add `apps/desktop/test/conversation-start.test.ts` to the rules of a resume, a bring-in and a change of account are a promise of that act. The settle writes them into `docs/architecture.md` and its `.ko.md` edition, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |

## Not done

- **Three handings of phase 1 fail no case where a mutant takes them out (`trail/phases/phase-1.md`, *Mutation and seen red*).** They are the account the resume hands the agent's live listing, the act `checkNoneRuns` hands `listingFolders` from a bring-in, and whether the store holds a pane's work item at a change of account. No assertion the phase cut read any of them, so the phase added no case for them, as `frame/design.md` *Scope* item 5 keeps the work to its rows. That none was pinned at the base is read and was not run. #1074 gathers such places, and the crafter's hand-back carries their lines for it.
