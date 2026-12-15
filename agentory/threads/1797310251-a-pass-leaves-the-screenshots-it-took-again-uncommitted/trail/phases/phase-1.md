# Phase 1: 1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted

## What this phase found

**The frame did not exist at the build.** The build `fd8fc6af8` ran with `Planning: none` and no `frame/design.md`. The session drew `frame/design.md` and `frame/plan.md` afterwards, at the inspection's withhold, and this record is written after the build against that later frame. So no departure from the frame can be named: the frame states what the build holds. The build judged the issue's request and the tree at `d4d4e1a75`, and the frame's *Grounding* reads the same tree.

**What the build holds** (`fd8fc6af8`, `0606b76ca`, read with `git show`):

- `stage-commit.ts#passWrites` takes each uncommitted file under the work item's `screenshots/`, so a pass's record commit carries the shot it took again. A sibling folder such as `screenshots-draft/` stays uncommitted.
- The three prompts (`chain/prompts.ts`, `chain/comments-prompt.ts`, `gate-failure-stages.ts`) and `crafter.md` say that Owlery commits the shots a pass took again.
- One case per pass holds it: `build-stages.test.ts`, `gate-failure-stages.test.ts`, `comment-stages.test.ts`.
- The build wrote `changelog.md` and `gaps.md` in `0606b76ca`.

**The fix passes.** Both followed a round record and closed its findings.

- `de4760825`, round 1: *Job* of `crafter.md` named the crafter's copy of the shot instead of saying the screenshot run writes it.
- `1cff5c50e`, round 2: the copy widened to each view the change touches (round-2#1), and a case in `role-bundle-review.test.ts` (S2 of #1281) holds the crafter's three shot sentences (round-2#2).

**Runs of the build** (the commands as the round records and the inspection give them):

- executed: typecheck, exit 0.
- executed: the narrow files that read the changed paths passed.
- executed, seen red: `agentic red --from 1918ab856` turned 4 cases red against the code before the change. The newest inspection ran it again and it held.
- executed, mutation: `agentic mutate src/daemon/stage-commit.ts` gave 2 of 2 red. The inspection ran the sibling-folder mutation again and it held.
- executed, seen red for round 2's case: `agentic red --from da5fdb347 --tests "node apps/desktop/scripts/test-in-electron.mjs test/role-bundle-review.test.ts" apps/desktop/role-bundle/agents/crafter.md` gave 1 failed, 28 passed at the old definition and green at `1cff5c50e`.
- executed: the broad gate at `5eb0d3d29` passed (`trail/gate.md`). The build itself did not run it (contract rule 2).

**Decisions.** The shot folder is taken whole rather than by a list of views: judged against `frame/plan.md` *Alternatives considered*, which chose it because the policy gives the shots one folder, and `docs/design.md` *A pull request that changes the window carries its screenshots*. The issue's second *Done when* line is answered by reading, not by a run of a real chain: `shot-links.test.ts` and `shot-links-stage.test.ts` hold that the body links each file at the head, so the link was not what failed (`gaps.md`, closed row).

The next phase needs nothing: the work item has one phase.
