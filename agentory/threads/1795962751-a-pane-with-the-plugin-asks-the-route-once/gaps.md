# Closing memo: 1795962751-a-pane-with-the-plugin-asks-the-route-once

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the unit suite (`pnpm --filter @owlery/desktop run test`), the built-app suite (`pnpm --filter @owlery/desktop run test:app`) and the broad gate (`node scripts/gate.mjs`), with the typecheck of the whole project, at the phase's commit `b01496e8`. The phase ran the files of its set one command at a time (`trail/phases/phase-1.md` items 6 and 7), and the spawn left the batch of built-app files to the orchestrator | the orchestrator, at the broad gate |
| Phase 1: `pane-session.test.ts`, whose one case reads the head in a real pane, runs only under `pnpm run pane:run`, which sets `OWLERY_PANE_RUN`, uses the person's own `claude` login and costs their usage. The run the *Verified by* cell names skipped it (`trail/phases/phase-1.md` item 5) | the orchestrator, with `pnpm run pane:run` where it judges the run worth its cost |
| Phase 1: whether a session in a real pane, with the AgenticSeal plugin enabled, follows the heads' new sentences, asking the route only through `choose-route` and writing no `routing.md` before `start`. The cases hold the text the session reads, not what a model does with two texts | the owner, by the walk of the built app by hand in #57, to which `frame/questions.md` Q1 is deferred |
| Round 1's fix pass: the unit suite, the built-app suite and the broad gate at the fix commit `2cf6edfd`, with the typecheck of the whole project. The pass ran `pane-chain.test.ts` and `chain-command.test.ts` in one command, and `daemon-word.test.ts` and `role-bundle.test.ts` each alone under the machine's lock, as the close block of `trail/rounds/round-1.md` finding 1 says | the orchestrator, at the broad gate |

## Not done

nothing
