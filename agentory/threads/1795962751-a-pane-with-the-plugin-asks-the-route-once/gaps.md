# Closing memo: 1795962751-a-pane-with-the-plugin-asks-the-route-once

## Not verified

| Item | Who must answer |
|---|---|
| closed Phase 1: the unit suite (`pnpm --filter @owlery/desktop run test`), the built-app suite (`pnpm --filter @owlery/desktop run test:app`) and the broad gate (`node scripts/gate.mjs`), with the typecheck of the whole project, at the phase's commit `b01496e8`. The phase ran the files of its set one command at a time (`trail/phases/phase-1.md` items 6 and 7), and the spawn left the batch of built-app files to the orchestrator | answered by the orchestrator's broad gate, `trail/gate.md` `run: e6c5186a against 1f591805`, whose suite (`pnpm -r run check`) runs the repository's typecheck and every layer's files, the built-app layer among them, and passed; and by PR #476's green `check` at its merge `8f2e6882`, whose `unit` shards run the typecheck and the three layers and whose `app` job runs the built-app files. |
| closed Phase 1: `pane-session.test.ts`, whose one case reads the head in a real pane, runs only under `pnpm run pane:run`, which sets `OWLERY_PANE_RUN`, uses the person's own `claude` login and costs their usage. The run the *Verified by* cell names skipped it (`trail/phases/phase-1.md` item 5) | re-homed to #493, whose *Done when* 1 and 3 add cases to `pane:run` and run it on a real login, which runs this case beside them. |
| closed Phase 1: whether a session in a real pane, with the AgenticSeal plugin enabled, follows the heads' new sentences, asking the route only through `choose-route` and writing no `routing.md` before `start`. The cases hold the text the session reads, not what a model does with two texts | re-homed to #57, the walk of milestone 3 in the built app by hand, whose *Done when* carries each open *Not verified* row of the release's records that names a person, and to which `frame/questions.md` Q1 is deferred; a comment on #57 lists this row with its work item and its answerer. |
| closed Round 1's fix pass: the unit suite, the built-app suite and the broad gate at the fix commit `2cf6edfd`, with the typecheck of the whole project. The pass ran `pane-chain.test.ts` and `chain-command.test.ts` in one command, and `daemon-word.test.ts` and `role-bundle.test.ts` each alone under the machine's lock, as the close block of `trail/rounds/round-1.md` finding 1 says | answered by the orchestrator's broad gate, `trail/gate.md` `run: e6c5186a against 1f591805`, whose suite (`pnpm -r run check`) runs the repository's typecheck and every layer's files, the built-app layer among them, and passed; and by PR #476's green `check` at its merge `8f2e6882`, whose `unit` shards run the typecheck and the three layers and whose `app` job runs the built-app files. |

## Not done

nothing
