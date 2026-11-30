# Closing memo: 1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: `daemon.ts#Daemon#listing`, the daemon's runner of `Tests reading paths`, refuses to start after the daemon's close and hands `ending` to `gate.ts#runListing`. No case runs a listing through the daemon's chain, since no world of the chain's cases names the key; `runListing`'s end at an aborted signal is held by `test/gate.test.ts`, and the refusal after the close is read, not run | the review chain's rounds, which read `daemon.ts`, and the orchestrator where it judges a case of a daemon closed during a listing worth its cost |
| Phase 1: the repository's typecheck, `pnpm run typecheck`, and the whole suite. `npx tsc --noEmit -p .` in `apps/desktop` exited 0 at the phase's last code commit, and the repository holds no lint or format tool to run on the changed files | the orchestrator's broad gate, `node scripts/gate.mjs` |
| Phase 2: whether `node apps/desktop/scripts/tests-reading.mjs` runs in a crafter's role session under Claude Code's sandbox, the second half of `frame/questions.md` Q2. It ran under `sandbox-exec` with a profile that refuses every write outside the temporary folders and every network use, and printed what it prints outside it; Claude Code's own profile was not run | the first build stage of a role session that meets the listing, which records the result in its phase record, as Q2's default says |
| Phase 2: the repository's typecheck, `pnpm run typecheck`, and the whole suite. A typecheck of the phase's changed TypeScript files and their imports exited 0 at `1baf564d`, the phase's last code commit, and the repository holds no lint or format tool to run on them | the orchestrator's broad gate, `node scripts/gate.mjs` |

## Not done

- **The phase's `changelog.md`.** The crafter's definition writes `changelog.md` in the last phase and in every fix pass, and phase 1 is not the plan's last, so phase 2 wrote it, as `frame/design.md` *Scope* item 9 places it.
- **A reader of the scripts a test file runs by its path.** Owlery's listing names no test file for a script the file runs as a process, such as `apps/desktop/test/repository-gate.test.ts` for `scripts/gate.mjs`, so a crafter's prompt does not name it among the test files that read a changed path (`trail/phases/phase-2.md` *The frame read against the commit the phase began at* item 2). `frame/design.md` *Scope* item 8 states the listing as imports, the paths given and `SUITE_READERS`, and a reader of spawned scripts is a decision of the frame, so the phase built none. The orchestrator judges whether it is a fold or an issue.
