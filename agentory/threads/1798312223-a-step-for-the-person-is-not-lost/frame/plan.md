# Implementation Plan: a step for the person is not lost

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A failed stage's steps go into the commit it already has for its questions and marks | A second commit for steps would run the repository's hooks once more at each failure | chosen: the answer's steps then share every path #2009 built and tested, a refused commit, a cut and a session's own edit among them |
| The steps of a run that left its stage owed bear H1 at the end of their grounds, and the later step bears nothing | A sign that needs two texts compared is wrong in both directions | chosen: whether a run finished its stage is a fact Owlery holds, and it reaches both places a person reads a step with no change of either |
| The sign goes at the end of `grounds:` and not at its opening or into `does:` | At the opening it would hide a ruling from the readers that tell one by it, and in `does:` the same act would stand twice in one wording | chosen: no reader takes the end of the line |
| A take-back keeps the steps, signed | A person who put the branch back to before a pass meets a step for work that is gone, reads the sign and marks it taken | chosen: an act too many costs a look, and an act lost is not seen at all |
| A block the reader refuses still fails its stage, and the blocks that read are kept | Going on past a refused `leaves:` block would commit a record whose act nobody hears of | chosen: the failure is where the person reads of the refused block, and it no longer takes the others with it |
| The chain command records a `met:` block beside a `leaves:` block | Two rules for one answer in a pane, one recorded and one shown | chosen: one cause loses both, and both go through H2 |
| A refused call of the chain command commits nothing and names the steps | A session that drops the file after a refusal loses the act unless the sentence told it | chosen: it keeps the rule on a refused call, and the file is the session's to hand over again |
| The new module `apps/desktop/src/daemon/chain/answer-steps.ts` (H2) | With the reading in the daemon's stage alone, the command would copy it, and the copies part | chosen: two callers read one subject |
| The names and arguments of H2's functions | Another spelling costs phase 2 one read | left to the build: phase 2 stands on what phase 1 takes and reads it in `trail/phases/phase-1.md` under `## What this phase found` |
| How a step already written to the worktree by the stage's refused commit comes to bear H1 | A second block for the step, or one with no sign, and S8's case fails | left to the build: S2 and S8 hold the result, and no other person or program reads the way to it |
| The words of the refusals of S5, S6 and S14 beyond what each row says they name | A sentence worded otherwise names the same steps | left to the build: a person reads what the rows state in either wording, and no program matches the text |
| A further statement of R1 or R2 that the searches do not print, outside the documents under `docs/` | A comment that says a failed stage leaves no step stands on | left to the build: the proofer's round reads what the build took in the phase's record, `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

One pull request carries both phases. Phase 1 could merge on its own for #2021; phase 2 needs phase 1's module.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | What a stage left for the person stays in the work item's records where the stage failed or its commit was taken back, and says where a later run may repeat it. *Scope* items 1 to 3 and 6; S1 to S10, S18 and S19; H1, H2 and H4; R1; the first, second and fifth rows of *Rule changes*, with both editions. Holds both *Done when* items of #2021. | `pnpm --filter @owlery/desktop run typecheck`; `node scripts/documents-check.mjs`; in `apps/desktop`, `node scripts/test-in-electron.mjs test/<file>` for each test file the phase changes and each that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints and that reads the changed subject; `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end. The suite they belong to is `pnpm --filter @owlery/desktop run test`, which the broad gate runs. The cases of S1, S6, S7 and S8 seen red at the base. **On the real path, taken by the orchestrator, since it starts an agent:** the built app on a scratch repository whose committed round 1 holds one finding whose fix asks for an act that leaves the machine, such as a deployment, with an untracked file beside it. Read: the pass failed over the file, the step with H1 in a commit of the record, in the view and in no second copy after the file is moved out and the chain is started again. Stages: the fix pass, then the pass again, and the run ends there. Bound: 30 minutes, taken from the run of the same shape in #2009's frame and from no measurement. Limits outside the repository: the account's usage limit and the model service's answer time. Where the agent leaves no step, the run shows nothing of S1, the row of `gaps.md` says so, and the daemon case holds it. | c86f04296 |
| 2 | H1, H2 | A step a role leaves in a pane stands in the work item's records, and the session tells the person of it. *Scope* items 4 and 5; S11 to S17; H3; R2; the third and fourth rows of *Rule changes*, with both editions. Holds the *Done when* item of #2022. | The same commands as phase 1, over this phase's paths, the test files of the role bundle's texts among them. The cases of S11 seen red at the base for each of the five subcommands. **On the real path, taken by the crafter, since it starts no agent:** `node build.mjs` in `apps/desktop`, then the built `dist/chain.js` with Electron's Node in a scratch repository, `start`, `owed` and `round` with an answer file that holds a `leaves:` and a `met:` block; read both steps in the commit `round` prints and their `does:` text in `left`. | 6a583e808 |

## Overlap with the release

Read on 2026-12-27, from each frame as it stood uncommitted in its worktree. The frame of #2016 with #996 was not drawn yet, so its row rests on the two issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2015's second part, phase 5 of its frame | `docs/aicd.md` *The record blocks* and its Korean edition, the item on a step left for the person: that work rewrites the clause on a weighing and a settlement, this one adds the sign. No source file: its judgments write their steps themselves and pass by the reading this work changes | #2021 with #2022 | Neither of that work's two phases was built on the day of the read, and this work's change of the shared item is one clause, so the later merge of the base falls inside rounds that work still has to take |
| #2015's second part, phase 6 of its frame | `apps/desktop/test/role-bundle-texts.test.ts`, in other cases. That phase changes the orchestrator's and the inspector's definitions, this work the crafter's and four skills | #2021 with #2022 | As above. Git merges the two |
| #2013 | None of its files. Its third phase turns a stage's question that nothing ruled on into a step, through what writes a step today | #2021 with #2022 | Its frame states the same order: it calls what stands there |
| #2054 with #2055 and #2050 | `docs/architecture.md`, in another rule. Its refusal of a start over a loose record names no `decisions.md`, and the commands that record an answer are not refused, so S4 and S14 hold beside it | either | Git merges them |
| #1744 with #2010 | A comment of `apps/desktop/src/daemon/chain-command-stages.ts`, and `docs/architecture.md`, in other rules | either | Git merges them. A step this work keeps that files an issue keeps its directory at a settle by the rule that stands |
| #2017, and #2044 with #2053 | `docs/architecture.md` and `docs/aicd.md`, in other rules | either | Git merges them |
| #2016 with #996 | none found in the issues | either | Nothing shared by the issues |
| #2059, of the milestone, with no work item yet | The reader of `asks:` and `leaves:` blocks in `apps/desktop/src/daemon/chain/answers.ts`, which H2 calls | #2021 with #2022 | Its fix then reaches a pane and a failed stage through H2 with no change of its own there |
| #2048, of the milestone, with no work item yet | The recorder of a fix pass in `apps/desktop/src/daemon/build-stages.ts` | #2021 with #2022 | This work is framed and that one is not |
| #2063, of the milestone, with no work item yet | The text of a step in the pull request body, to which this work adds H1 | #2021 with #2022 | H1 holds no word GitHub acts on, so it changes nothing of that fix |

## Operational impact

No migration, variable or dependency. The pull request check does not change. An Owlery from before this work that runs the build of a phase on a branch with H4's commit stops with "a commit of the phase changed a record the build does not write"; an update ends the stop. A work item whose stages fail with steps shows more steps than before, and each act holds a delegated merge until the person marks it taken. The version move is the settle's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-27 | Which frame statement this corrects: `frame/design.md` *Cases left out*, the row on a pane whose hook refuses the record's commit and which then hands over another answer. The case is handled and no longer left out: the refused call takes the steps it wrote out of the worktree's `decisions.md`, so another answer leaves one step. After a refused `route` the next `route` commits the step with its judgment | the fix of round 1's finding 1, `822b39c58`, and its cases in `apps/desktop/test/chain-command-left.test.ts` | `trail/rounds/round-1.md` finding 1 |
| 2026-12-27 | Which prefix the pull request's title takes: `fix:`. A step a failed stage left for the person was lost, and a second one stood with no sign that it may be the same | `git diff --stat origin/release/next...HEAD`: the daemon's stages, the chain command and the role bundle's texts | the plugin's `skills/commit-pr-convention/SKILL.md` |
