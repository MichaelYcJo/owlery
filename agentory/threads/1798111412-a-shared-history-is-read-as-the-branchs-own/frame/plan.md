# Implementation Plan: a shared history is read as the branch's own

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Read what the branch changed from the shared state in each reader of *Scope* items 1 and 2 | git older than 2.38 makes no merge, and the readers fall back to one commit | chosen: it changes what produces #1938 (F1 to F3), and the lapse reads the same state, so one notion serves both |
| Write the base's commit into the verdict's target line (H1), and read what the base gained since (H2) | An inspection cleared before the update has no such commit | chosen, for #1948's question: the base's content at the inspection. No other source gives it (F6), and older checks read the line (F7) |
| Read an inspection that names no commit of the base as today | The old gap stays for an inspection that was cleared before the update, until that branch is inspected again | chosen: both readers take the answer from the same record, so they agree, and no work item pays for the change of rule |
| Lapse only where the head does not hold what the base gained, line by line | The paragraph under `grounding.md` *Facts* names what it misses | chosen: it is the narrowest rule that lapses S9 and lets S10 stand |
| Name the conflicting paths in the prompts, and keep them among the changed ones | A reader opens a file that holds git's conflict marks on one side of the diff | chosen: leaving the path out could hide the branch's own change |
| Two new modules for H2 | The reading is in two languages, as the whole lapse is | chosen: the check runs with no app, and a case reads both over the same histories |
| The words of the prompts' sentences for a conflicting path and for a path that lapsed (S5a, S15) | Two builds word them differently | left to the build: an agent reads them and no program matches them |
| Whether a reading of the shared state is kept for a stage | More git processes for a stage | left to the build: the two counting cases of F12 fail where it asks twice, and nothing else reads the count |
| The names of the units in the two new modules, and how the two readings share a git call | None outside each module | left to the build: only each module's one caller reads them |
| A further statement of R1 to R3 outside the policy root that the searches did not print | A comment states the old reading | left to the build, for the proofer and the inspector, who read it in the phase record `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

Each test file runs as `cd apps/desktop && node scripts/test-in-electron.mjs test/<file>`. Each phase also runs `node scripts/documents-check.mjs` from the top and `pnpm --dir apps/desktop typecheck`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A prompt, a step and the pull request check name this branch's own work alone where the branch and its base share more than one newest commit. *Scope* items 1 and 2, R1, and the parts of `## Rule changes` on what the branch changed: the last four sentences that `docs/aicd.md` *The three states, as Owlery reads them* gains from "The daemon's prompts and steps", the sentence of *A workflow as data*, and both in the Korean edition | The files `commit-reads`, `build-stages`, `stage-records`, `gate-checks`, `shared-state`, `inspector-repository`, `workflow-choice`, `round-commits`, `chain-prompts`, `chain-build`, `chain-workflow`, `chain-test-runner`, `chain-command`, `chain-start`, `chain-command-stages`, `chain-command-workflows`, `pr-check-shared-commits`, `pr-check-records`, `pr-check-gate` and `pr-check-folder` (`.test.ts`). The two counting cases of F12 pass unchanged. On the real path, over real repositories with two shared commits in both orders: the chain command writes the prompts of S1 to S4, and the check's script runs as its own process for S5 | ffa488d9e |
| 2 | nothing | The inspection's verdict names the commit of the base it was read against. *Scope* item 3, H1, R2, S6 to S8 and S13's reading of the word, and the item of *The record blocks* in both editions | The files `stage-records`, `inspection-records`, `inspection-sheet` and its neighbours of that name, `inspection-state`, `chain-inspection`, `chain-command`, `chain-command-stages`, `chain-command-workflows`, `chain-memo`, `chain-start`, `record-blocks`, `pr-check-records`, `pr-check-body-section` and the `role-bundle-*` files (`.test.ts`). `chain-command-stages.test.ts` stands at 996 lines, so S8's case goes to another file. On the real path for S7: the check of the newest release's tag, taken with `git worktree` or `git archive` into a scratch folder, run on a repository whose verdict holds H1's line. For S6, given to the orchestrator because it spawns an agent: one real inspection through a pane's chain command, in a scratch clone of the branch. Bound: 30 minutes. Stages: the clone and its install, the prompt, the inspector's session, the record of the verdict, the check's run. Limits outside the repository: the account's usage window and the model service's rate, and the package registry for the install | 6b9f78da7 |
| 3 | H1 | An inspection lapses, in the daemon and in the check alike, where the branch had taken back work the base gained since, and the next inspection is handed those paths. *Scope* items 4 and 5, H2, R3, S9 to S15, and the rest of `## Rule changes` | The files `pr-check-shared-commits`, `inspection-state`, `commit-reads`, `merge-resolution`, `stage-records`, `chain-prompts`, `chain`, `chain-standing`, `chain-inspection`, `chain-command`, `chain-start`, `daemon-shared-commit`, `pr-check-gate`, `pr-check-records`, `pull-request-checks-titles` and the `role-bundle-*` files (`.test.ts`). On the real path: each history of S9 to S14 read by the chain command and by the check's script as its own process, with the same answer from both; one daemon over a real repository whose base gains X, for the arm end to end; S15's prompt as the chain command writes it | fed140a78 |

Phase 1 merges on its own, and settles #1938. Phases 2 and 3 settle #1948 and go together: phase 2 alone records a commit nothing reads.

## Overlap with the release

Read on 2026-12-24 in the other items' worktrees, where the frames of #1940, #1959, #1943, #1645 and #1148 had a scope and those of #1941, #1935 and #1952 had none yet. For those three the rows stand on their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1148 | `pr-check/skills/code-review/scripts/chain_check.py`, at the lines the script runs at its start. Its command also runs the check from the tree, so it runs this work's reading once this merged | #1148 | The smaller change, and its frame states the same order. The new module here is loaded as the check's others are, so its rule on bytecode covers it |
| #1940 | `apps/desktop/src/daemon/build-stages.ts`, where this work changes the start of a first phase, and `apps/desktop/src/daemon/stage-records.ts`, where it changes the inspection's target. That work keeps a finished stage's commit and finishes it at the next start | #1938 | Its frame states the same order: this changes what is read, and that what is handed to the commit. A verdict it kept holds H1's line with the commit its session was given, and is committed as it stands |
| #1941, #1942 | `apps/desktop/src/daemon/stages-before-build.ts` at most, where this work changes which paths the judgment of the route is told | either | One call here, and no rule of one reads the other's |

#1959 with #1936, #1943 with #1953, #1935 with #269, #1952 with #1961, and #1645 meet no file or rule of this work. `docs/aicd.md` is changed by none of the frames that stood.

## Operational impact

No migration, variable or dependency. A repository's workflow runs the check of the release it pins: an earlier one reads the new target line as before and lapses nothing by H2, so until the pin moves, the daemon reads the lapse of #1948 and the check on GitHub does not. An inspection the daemon cleared before the update is read as before it (S12). This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-24 | What the reading of the frame against the issue proposed: 0 proposals, 0 agreed, 0 agreed with a change, 0 rejected. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | All six findings of round 1 are fixed in one pass. S4 leaves the heavy runs out of what the start excludes (finding 5), and the policy's sentence says what the rule does where the branch wrote its own lines (finding 4), with the rule as it stands. | Finding 2 is a `must` and owes a verifying round, which reads the others too. Finding 5: a heavy run too few leaves the merged tree untried. Finding 4: a stricter rule lapses a stacked branch that refined the other work's lines, which S10 keeps. | `trail/rounds/round-1.md`; `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule on the heavy commands a crafter's prompt names |
| 2026-12-24 | Which prefix the pull request's title takes: `fix:` | Reads that took another work's commits for the branch's own, and an inspection that stood over work it took back, are corrected; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-25 | Both findings of round 2 are fixed as text, and the rule stays: a place the branch did not put back as it was before the change is the branch's own, but for a file the other work deleted, which the branch puts back by holding it again. | Finding 1 is a `must` and owes a verifying round. For finding 2, a rule that also names a block taken out in part would have to tell a refinement from a removal, which S10 keeps apart by leaving both alone, and it would lapse a stacked branch that refined the other work. | `trail/rounds/round-2.md`; S10 and H2 of `frame/design.md` |
