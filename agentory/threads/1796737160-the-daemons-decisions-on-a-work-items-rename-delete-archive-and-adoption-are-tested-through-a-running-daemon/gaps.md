# Closing memo: 1796737160-the-daemons-decisions-on-a-work-items-rename-delete-archive-and-adoption-are-tested-through-a-running-daemon

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the 44 built-app files `node apps/desktop/scripts/tests-reading.mjs` names for the paths the phase changed were not run. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/work-item-setting.ts`, `daemon-work-items.ts` and `chain/record-names.ts`. Their suite is the heavy command `test:app` (`pnpm --filter @owlery/desktop run test:app`), and the spawn asked for the listed files without the broad listing. The phase ran the other files the listings name (`trail/phases/phase-1.md`, *Runs of the phase*). | the orchestrator, at the broad gate, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 1: the whole suite, the lint and the typecheck across the repository at the work item's head. | the orchestrator, at the broad gate, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 1, `frame/design.md` `## Rule changes`: the two `check:` lines of `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* and its `.ko.md` edition that add `apps/desktop/test/work-item-setting.test.ts` are a promise that a later act applies first: the settle writes them, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |

## Not done

- **The routing commit's hold at its turn has no daemon case.** `work-item-setting.ts#routingCommitTurn`'s held arms are pinned by `work-item-setting.test.ts`. That `WorkItemsSubject.commitWord` hands it the chain and the sessions as they stand at the turn is pinned by no case of `daemon-word.test.ts`, `daemon-work-items.test.ts`, `chain-start.test.ts` or `daemon-gate.test.ts`, at `b2a0e2bd` and at the base `ce10758c` (`trail/phases/phase-1.md`, *Seen red and mutation*); the rest of the suite was not run with the hold taken out. A case for it would be a daemon case, a rename of the branch while a session of the work item works, against the frame's direction of moving the part's cases out of the daemon, so the phase wrote none. Whether one is owed is the orchestrator's to weigh, and an issue is its to file.
