# Closing memo: importers and comments still name the old paths (#564)

## Not verified

| Item | Who must answer |
|---|---|
| Mutation runs over `treeTexts`, `citable` and the command's own lines of `apps/desktop/scripts/citations.mjs`, which no case of phase 1 reads: phase 1 ran them on the real path alone | the builder of phase 7, whose case on the tree (`frame/design.md` S9, `frame/plan.md` A14) reads them |
| Phase 2: that the four cases that failed in its batched runs at `2bfbc389` (`worktree-setup.test.ts`, `daemon-machine-queue.test.ts`, `daemon-route-commit.test.ts` and `daemon-word-questions.test.ts`, `trail/phases/phase-2.md`) failed on the machine's load and not on the phase's change: each file passed alone at `c7bed3fa`, and none ran at the base under the same load | the orchestrator, whose broad gate runs the four files in the whole suite (`skills/verify/orchestration.md` *The broad gate*) |
| Phase 3: the screenshot run, `pnpm run screenshots` in `apps/desktop`. The phase changes paths under `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects, and `CLAUDE.md` *Work items across sessions and machines* runs the screenshot run in a work item whose diff changes what the window draws. The phase changes import lines and comments alone (`frame/design.md` S12), and `frame/plan.md` row 3's *Verified by* cell does not name the run. The built-app batch at `6e324af4` skipped `screenshots.test.ts`, which runs only where `OWLERY_SCREENSHOTS` is set | the orchestrator, who decides whether the work item takes the run and commits its shots, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 3: the gated runs of `apps/desktop/test/role-session.test.ts`, which the listing names for the phase's paths. The built-app batch at `6e324af4` skipped its six cases: each runs only under a `pnpm run role:*` command of `apps/desktop/package.json`, and each starts the person's own `claude` as a role | the orchestrator, since each run starts an agent, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |

## Not done

nothing
