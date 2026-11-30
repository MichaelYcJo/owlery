# Closing memo: 1795924378-the-daemon-runs-design-and-implementation-before-review

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: each test file outside the *Verified by* cell that reads a path the phase changed, `src/daemon/daemon.ts`, `chain.ts`, `stage-records.ts`, `shared/protocol.ts`, `renderer/view.ts`, `renderer.ts` or `index.html`, which is most of the `process`, `pty` and `app` layers; among them `test/chain-judgments.test.ts`, whose judgments of a route run through the rest this phase changed, and `test/chain-command.test.ts`, which writes routings through `routingText` | the orchestrator's broad gate, `node scripts/gate.mjs` |
| Phase 1: the repository's typecheck, `pnpm run typecheck`. `tsc --noEmit -p tsconfig.json` in `apps/desktop` passed on the tree of each of the phase's commits before it was made, and the repository holds no lint or format tool to run on the changed files | the orchestrator's broad gate, `node scripts/gate.mjs` |
| Phase 1: a hand-over in the built app on a real login, whose framer is a real Claude Code session; the built-app cases run the form with no agent on the PATH | the orchestrator's run of `frame/design.md` *User scenarios* row 15 |
| Phase 2: each test file outside the *Verified by* cell that reads a path the phase changed, `src/daemon/daemon.ts`, `chain.ts`, `github.ts` or `shared/protocol.ts`; among them `test/chain-pull-request.test.ts`, whose body cases read `github.ts#backSection`, and `test/chain-judgments.test.ts`, `test/chain-gate.test.ts`, `test/chain-inspection.test.ts`, `test/daemon-inbox.test.ts` and `test/daemon-word.test.ts`, whose chains pass the new read of a request's hold and of a working session before each stage | the orchestrator's broad gate, `node scripts/gate.mjs` |
| Phase 2: the repository's typecheck, `pnpm run typecheck`. `tsc --noEmit -p tsconfig.json` in `apps/desktop`, which reads `src`, `test`, `build.mjs` and `scripts`, passed on the tree of each of the phase's commits | the orchestrator's broad gate, `node scripts/gate.mjs` |
| Phase 2: a request of several real issues whose framers are real Claude Code sessions, answered on the question screen of the built app; the built-app case of the question screen stores no chain, so its answer starts none | the orchestrator's run of `frame/design.md` *User scenarios* row 15 |
| Phase 3: each test file outside the *Verified by* cell, but the four `trail/phases/phase-3.md` names among its runs, that reads a path the phase changed, `src/daemon/daemon.ts`, `chain.ts`, `stage-records.ts`, `record-blocks.ts`, `decision-record.ts`, `last-look.ts`, `settle.ts`, `shared/protocol.ts`, `shared/inspection-sheet.ts` or `renderer/view.ts`; among them `test/daemon-work-items.test.ts`, `test/daemon-inbox.test.ts` and `test/chain-gate.test.ts`, whose chains pass the changed gate before a fix pass, and `test/chain-command.test.ts`, whose command calls `gateBefore` with no frame | the orchestrator's broad gate, `node scripts/gate.mjs` |
| Phase 3: the repository's typecheck, `pnpm run typecheck`. `tsc --noEmit -p tsconfig.json` in `apps/desktop` passed on the tree of each of the phase's commits that changed code | the orchestrator's broad gate, `node scripts/gate.mjs` |
| Phase 3: a fold and a reframe made by real Claude Code sessions, the orchestrator's answer read by `foldOf` and the framer's `Reframed` line read by `recordFrame`; the cases run them on the fake adapter, and the row 15 run meets them only where its round 1 leaves a finding open on the framed hand-over | the orchestrator's run of `frame/design.md` *User scenarios* row 15 |

## Not done

nothing
