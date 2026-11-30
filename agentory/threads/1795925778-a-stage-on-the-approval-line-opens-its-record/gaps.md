# Closing memo: 1795925778-a-stage-on-the-approval-line-opens-its-record

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: each `test:unit` file outside the *Verified by* cell that reads a path the phase changed (`src/daemon/daemon.ts`, `ledger.ts`, `chain.ts`, `worktrees.ts`, `github.ts`, `inspection-sheet-records.ts`, `src/shared/protocol.ts`, `inspection-sheet.ts` or `src/renderer/shared.ts`), directly or through a helper of `test/`. `git grep -l -e 'src/<module>"' -- test` in `apps/desktop` lists the direct ones; among them `daemon-restart`, `daemon-work-items`, `daemon-word`, `chain-inspection`, `worktrees`, `pr-check`, `role-bundle`, `workflow` and `heavy-run` | the orchestrator's broad gate, `node scripts/gate.mjs` |
| Phase 1: `test/role-session.test.ts`, which reads the ledger a role session's stage writes. The suite `test:app` skips each of its cases without `OWLERY_ROLE_RUN`, which `pnpm run role:run` sets for a run on a real agent's login | the orchestrator, by `pnpm run role:run` on a real login, where it judges that run worth its cost |
| Phase 1: the repository's typecheck, `pnpm run typecheck`. `npx tsc --noEmit -p tsconfig.json` in `apps/desktop` exited 0 on the tree of each of the phase's code commits before it was made, and the repository holds no lint or format tool to run on the changed files | the orchestrator's broad gate, `node scripts/gate.mjs` |

## Not done

- **The phase's `changelog.md`.** The spawn asked for it at the phase's end. The crafter's definition writes `changelog.md` in the last phase and in every fix pass, and phase 1 is not the last, so phase 3 writes it, or the orchestrator where it judges otherwise.
- **`worktrees.ts#fileAt`'s docstring.** It says the function gives null where the commit holds no file at the path. For a folder's path it gives what `git show` prints of a folder, the list of its names. At `8eb7641a` each of its callers, which `git grep -n 'fileAt(' -- apps/desktop/src` lists, passes the path of a file a constant of the daemon or a listed record names, and none takes a client's path. `readRecordFile`, which takes a client's path, reads through the new `worktrees.ts#blobAt` instead. Changing `fileAt` reaches every one of its callers, which is outside this work item.
