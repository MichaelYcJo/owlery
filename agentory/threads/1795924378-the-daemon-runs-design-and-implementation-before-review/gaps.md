# Closing memo: 1795924378-the-daemon-runs-design-and-implementation-before-review

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: each test file outside the *Verified by* cell that reads a path the phase changed, `src/daemon/daemon.ts`, `chain.ts`, `stage-records.ts`, `shared/protocol.ts`, `renderer/view.ts`, `renderer.ts` or `index.html`, which is most of the `process`, `pty` and `app` layers; among them `test/chain-judgments.test.ts`, whose judgments of a route run through the rest this phase changed, and `test/chain-command.test.ts`, which writes routings through `routingText` | the orchestrator's broad gate, `node scripts/gate.mjs` |
| Phase 1: the repository's typecheck, `pnpm run typecheck`. `tsc --noEmit -p tsconfig.json` in `apps/desktop` passed on the tree of each of the phase's commits before it was made, and the repository holds no lint or format tool to run on the changed files | the orchestrator's broad gate, `node scripts/gate.mjs` |
| Phase 1: a hand-over in the built app on a real login, whose framer is a real Claude Code session; the built-app cases run the form with no agent on the PATH | the orchestrator's run of `frame/design.md` *User scenarios* row 15 |

## Not done

nothing
