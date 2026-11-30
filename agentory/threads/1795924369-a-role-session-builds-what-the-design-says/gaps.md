# Closing memo: 1795924369-a-role-session-builds-what-the-design-says

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the typecheck, `tsc --noEmit` in `apps/desktop`, over the pair and the kind this phase adds to `ROLE_STAGES` and `CHAIN_STAGE_KINDS` and over the `PairKey` move. The tables typed over them were found by `git grep -n 'Record<ChainStageKind\|Record<PairKey\|PairKey'`, a sample: a table typed another way is caught by the typecheck alone | the orchestrator's broad gate, after the rounds settle |
| Phase 1: each test file outside the *Verified by* cell that reads `shared/protocol.ts`, `role-grants.ts` or `workflow.ts`, which is most of the suite | the orchestrator's broad gate, after the rounds settle |
| Phase 1: `OWLERY_BACKGROUND=1 pnpm run test:app`, which the *Verified by* cell names at the phase's end, since the build copies the bundle into `dist/bundle` | the orchestrator's run on this machine |
| closed Phase 1: `node scripts/test-in-electron.mjs test/stage-models.test.ts`, which the *Verified by* cell owes where #129 has merged first | run alone under the lock and `caffeinate -s -i` after the merge `388c7d88` and its entries, 12 passed, by the builder of phase 2 (`trail/phases/phase-2.md` *The merge of the release after #129 landed*) |
| Phase 2, the merge `388c7d88`: the typecheck, `tsc --noEmit -p .` in `apps/desktop`, over the merged tree, where #129's tables typed over `StageName` meet the stage `build`; the files of the suite the merge touched and the runs after it did not open | the orchestrator's broad gate |
| Phase 2: the typecheck, `tsc --noEmit` in `apps/desktop`, over the `Step` members `build` and `unplanned`, the `Standing` fields `implementation` and `phases` and `RouteRows.implementation`. Every reader of `Step` that switches on `is` was found by `grep -rn 'stepOwed(' src`, a sample: a reader that switches another way is caught by the typecheck alone, and vitest runs the cases with no typecheck | the orchestrator's broad gate, after the rounds settle |
| Phase 2: each test file outside the *Verified by* cell that reads `chain.ts`, `stage-records.ts`, `daemon.ts`, `decision-record.ts` or `test/chain-run.ts`, which is most of the `process` and `pty` layers; `test/pr-check.test.ts`, whose `Standing` literal the phase gave its two fields, was run alone | the orchestrator's broad gate, after the rounds settle |
| Phase 2: `OWLERY_BACKGROUND=1 pnpm run screenshots`, and the shots of the new view `build` in Night watch's dark and light appearances committed under the work item's `screenshots/`. The scene's new work item, its view's step and its wait were written and not run: the spawn forbade the screenshot run | the orchestrator's run on this machine |
| Phase 2: `OWLERY_BACKGROUND=1 pnpm run test:app`, which the *Verified by* cell names at the phase's end | the orchestrator's run on this machine |

## Not done

Phase 1. The bundle's `skills/verify/SKILL.md` *An absence claim is only as good as the search behind it* does not state the keep file, which `agents/framer.md` cites it for at `:34` and `:146`. 0.41.0's crafter cites it too. The crafter's *Job* names the files instead. Taking 0.41.0's paragraphs of the keep file into the bundle's skill is outside *Scope* items 4 and 5, so this phase leaves it for an issue.

Phase 1. `agents/crafter.md` still names AgenticSeal's `seal layout --pairs`, in **A new test starts from its group**, for a repository whose test files declare `TARGET`. It still names `docs/layout/the-record-layout.md` in *Job* and `skills/legacy-parity/SKILL.md` in step 2, neither of which the bundle ships. Each holds for a condition the build of Owlery's repository does not meet, and *Scope* item 4 names none of them, so this phase leaves them.

Phase 2. No case pins the half of `Daemon#whyNoChain`'s exception that reads the newest stage's state: a start where the newest stage is a build that finished, with a change no commit holds outside the directory, is refused, and no case starts a chain there. The chain reaches that state where the daemon ends between a finished build and the next stage's start. The half that reads the kind is pinned by scenario 8's last start, after a failed round. A case would close the daemon at that moment, which no case of `test/chain.test.ts` times today, so the phase leaves it.

Phase 2. The read of the range against HEAD was not made to the file's last line. `agentic range` wrote 16766 lines for `8f305eb0..70288de2`, most of them the whole units around the hunks of `test/chain.test.ts`, `daemon.ts` and `chain.ts`, which the spawn's budget did not hold. The builder wrote every hunk of the range in this session and read the records the file ends with whole before it. The part not read is the range file's lines 1 to 16335, the units around the hunks; the hand-back names it to the orchestrator, who decides whether a builder reads it before round 1.
