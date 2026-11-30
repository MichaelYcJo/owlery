# Closing memo: 1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: `daemon.ts#Daemon#listing`, the daemon's runner of `Tests reading paths`, refuses to start after the daemon's close and hands `ending` to `gate.ts#runListing`. No case runs a listing through the daemon's chain, since no world of the chain's cases names the key; `runListing`'s end at an aborted signal is held by `test/gate.test.ts`, and the refusal after the close is read, not run | the review chain's rounds, which read `daemon.ts`, and the orchestrator where it judges a case of a daemon closed during a listing worth its cost |
| Phase 1: the repository's typecheck, `pnpm run typecheck`, and the whole suite. `npx tsc --noEmit -p .` in `apps/desktop` exited 0 at the phase's last code commit, and the repository holds no lint or format tool to run on the changed files | the orchestrator's broad gate, `node scripts/gate.mjs` |

## Not done

- **The phase's `changelog.md`.** The crafter's definition writes `changelog.md` in the last phase and in every fix pass, and phase 1 is not the plan's last, so phase 2 writes it, as `frame/design.md` *Scope* item 9 places it.
