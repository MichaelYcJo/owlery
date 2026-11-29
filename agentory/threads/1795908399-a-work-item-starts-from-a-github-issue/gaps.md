# Closing memo: 1795908399-a-work-item-starts-from-a-github-issue

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's `OWLERY_BACKGROUND=1 pnpm run test:app`, which `frame/plan.md` names once at the phase's end: the built-app files other than `test/role-bundle.test.ts` load the daemon this phase changed, and none of them ran | the orchestrator, by that run |
| The broad gate over phase 1's tree: the whole suite of `apps/desktop` and the files of the unit suite that read a changed path and are not named in `trail/phases/phase-1.md` *Runs* | the orchestrator, by `node scripts/gate.mjs` |
| That a creation from an issue commits the record before `worktree-setup.ts#beginSetup` copies a path, which `daemon.ts`'s `createWorkItem` case orders and no case watches with a `.worktreeinclude` | the proofer, by reading that case of `daemon.ts` |

## Not done

- A failure after the record's commit, in the setup's copy or the store's write, is not undone: the branch and its commit stay, as a creation's worktree stays today. `worktree-setup.ts#beginSetup` records a failed copy and does not throw for it, so the undo covers the steps that can fail, the branch's making, the records root's check, the directory's write and the commit. `trail/phases/phase-1.md` names this narrowing of `frame/design.md` *Scope* item 3.
