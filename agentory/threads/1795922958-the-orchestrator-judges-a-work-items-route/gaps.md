# Closing memo: 1795922958-the-orchestrator-judges-a-work-items-route

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the whole unit suite, the typecheck of the whole app and the broad gate, over `chain.ts`, `decision-record.ts`, `record-blocks.ts`, `stage-records.ts`, `inspection-state.ts`, `chain-command.ts`, `daemon.ts` and `shared/protocol.ts`, which most of the suite imports. Of the test files that import them, phase 1 ran `decision-record.test.ts`, `record-blocks.test.ts`, `inspection-state.test.ts`, `chain.test.ts`, `chain-judgments.test.ts`, `chain-command.test.ts`, `inspection-sheet-records.test.ts`, `pull-request.test.ts`, `record-writer.test.ts`, `records-migration.test.ts`, `chain-gate.test.ts`, `chain-pull-request.test.ts`, `chain-inspection.test.ts`, `daemon-word.test.ts`, `daemon-inbox.test.ts`, `daemon-work-items.test.ts`, `heavy-run.test.ts` and `pr-check.test.ts`, and typechecked the changed files and the files they import | the orchestrator, at the broad gate |
| Phase 1: the built-app files, which `docs/testing.md` *The runs of a work item* owes once at the end of a phase that changed what the built app is built from, as the daemon's modules are. `decisions-and-questions.test.ts`, `screenshots.test.ts` and `role-bundle.test.ts` import a module phase 1 changed. The spawn of phase 1 withheld `test:app` from the crafter | the orchestrator, by `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` in its turn, or at the broad gate |

## Not done

- **Phase 1: the arms of `daemon.ts#runChain`, `chain-command.ts#stepHere` and `chain-command.ts#owes` for the step `route` carry no case.** Each stands until phase 2 runs the stage in the daemon and phase 3 hands it to a pane's subagent, whose cases are *User scenarios* rows 6 and 8 (`trail/phases/phase-1.md` item 1).
- **Phase 1: the routing of a creation from an issue does not hold the `route` block.** That routing is #50's `chain.ts#issueRoutingText`, which this branch does not hold before #50 merges; *Scope* item 1 gives it the text `routingText` writes for `left` once #372's route and #50's creation are joined.
- **Phase 1: a `route` block that does not read is named by no reader of the daemon.** `routeRows` gives `left` null for it and owes no judgment, as *Scope* item 2 asks, and the sentence that names it, as `decisions.md`'s unread blocks are named, waits for the phase that gives the daemon's view the route (*Scope* item 12).
- **Phase 1: the read of the range did not read the unchanged body of the `Daemon` class whole.** `agentic range` widened `daemon.ts`'s two changed hunks to the import block and to the class, lines 653 to 5505 of the range's file. Phase 1 read the import block whole, and of the class `runChain` and its docstring whole, from line 4020 to 4220 of the file, which holds the arm it added.
