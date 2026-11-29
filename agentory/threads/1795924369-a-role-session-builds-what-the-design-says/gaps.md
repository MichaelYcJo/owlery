# Closing memo: 1795924369-a-role-session-builds-what-the-design-says

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the typecheck, `tsc --noEmit` in `apps/desktop`, over the pair and the kind this phase adds to `ROLE_STAGES` and `CHAIN_STAGE_KINDS` and over the `PairKey` move. The tables typed over them were found by `git grep -n 'Record<ChainStageKind\|Record<PairKey\|PairKey'`, a sample: a table typed another way is caught by the typecheck alone | the orchestrator's broad gate, after the rounds settle |
| Phase 1: each test file outside the *Verified by* cell that reads `shared/protocol.ts`, `role-grants.ts` or `workflow.ts`, which is most of the suite | the orchestrator's broad gate, after the rounds settle |
| Phase 1: `OWLERY_BACKGROUND=1 pnpm run test:app`, which the *Verified by* cell names at the phase's end, since the build copies the bundle into `dist/bundle` | the orchestrator's run on this machine |
| Phase 1: `node scripts/test-in-electron.mjs test/stage-models.test.ts`, which the *Verified by* cell owes where #129 has merged first; #129 had not merged | the round after the merge of the base that brings #129 |

## Not done

Phase 1. The bundle's `skills/verify/SKILL.md` *An absence claim is only as good as the search behind it* does not state the keep file, which `agents/framer.md` cites it for at `:34` and `:146`. 0.41.0's crafter cites it too. The crafter's *Job* names the files instead. Taking 0.41.0's paragraphs of the keep file into the bundle's skill is outside *Scope* items 4 and 5, so this phase leaves it for an issue.

Phase 1. `agents/crafter.md` still names AgenticSeal's `seal layout --pairs`, in **A new test starts from its group**, for a repository whose test files declare `TARGET`. It still names `docs/layout/the-record-layout.md` in *Job* and `skills/legacy-parity/SKILL.md` in step 2, neither of which the bundle ships. Each holds for a condition the build of Owlery's repository does not meet, and *Scope* item 4 names none of them, so this phase leaves them.
