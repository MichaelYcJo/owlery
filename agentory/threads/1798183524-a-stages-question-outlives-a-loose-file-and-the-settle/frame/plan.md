# Implementation Plan: a stage's question outlives a failed stage and the settle (#2009)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Record the questions at the end of every failed stage, in the commit a failed stage already has | A stage whose own commit or kept commit holds them would get them twice, so S3 holds | chosen: one place holds every refusal and every kind of stage (`frame/grounding.md` F5), and a question no longer hangs on whether its stage's record was taken |
| Keep the structure in which a stage's questions travel with its record's commit, and add the failed end | The replacement, a commit of the questions before the record in every stage, gives each asking stage two commits and moves the head a record names | chosen: the premise that keeps it is that a stage's record and its questions stand or fall in one commit where the stage succeeds, which #1969's cases hold |
| The take-back keeps the stage's questions | The stage that runs again may ask the same in other words, which costs a second ruling | chosen: a ruling too many costs less than a question nobody answers (F3, F6) |
| No commit of the questions where the build failed over a change of `decisions.md` itself (S7) | The commit would carry a session's edit of the record under Owlery's name | chosen: the question stands in the file the person has to look at anyway (F10) |
| The settle keeps the directory for a stage's question with no ruling, by the reading the order uses | A person has to remove the directory by hand once they read it | chosen: the reason a directory stays is one rule with one reader (F7), and a reading of its own could disagree with the order on what a ruling is |
| The units, and in which of the test files that hold these subjects each new case stands | none | left to the build: no person, program or later phase reads either |
| The words of the settle's row beyond what S9 has it name | none | left to the build: the window and the command print the row whole, and no program parses it |
| Each further statement of R1 to R3 that the searches did not print, outside the policy documents | a comment that states the old fact | left to the build: the proofer and the inspector stand on what the build finds, and read it in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

One crafter's spawn closes the phase, and no part of it merges on its own: the first two *Scope* items put questions on branches, and the third is what keeps such a question from the settle.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A question an agent asked gets its ruling even where its stage failed, and a settle keeps the directory of one that never got it. *Scope* items 1 to 4; R1, R2 and R3. | `pnpm --filter @owlery/desktop run typecheck`; `node scripts/documents-check.mjs`; each test file the phase changes, and those among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints that read the changed subject, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suite they belong to is `pnpm --filter @owlery/desktop run test`, which the broad gate runs. The cases of S1 to S7, S9 and S10, with those the design calls red seen red at the base. **The settle on the real path, taken by the crafter:** `pnpm --filter @owlery/desktop run settle` in a scratch repository with a tagged release and one directory whose `decisions.md` holds a stage's question with no ruling, then with its ruling: the first names the question and exits 1, the second exits 0. **The fix pass on the real path, taken by the orchestrator**, since it starts an agent: the built app on a scratch repository whose committed round 1 holds one finding only a choice of the product can settle, with an untracked file beside it. Read: the question in a commit of the record, the file with its bytes, and, after the file is moved out, the ruling as the next start's first stage. Bound: 30 minutes. Stages: the fix pass, then the ruling, and the run ends there. Limits outside the repository: the account's usage limit and the model service's answer time. Where the agent asks nothing, the run shows nothing of S1, the row in `gaps.md` says so, and the daemon case holds it. | 9682f4778 |

## Overlap with the release

Read on 2026-12-25, at each branch on `origin` and at the frames that stand uncommitted in the release's worktrees.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #469 (release 0.20.0) | The failed stage's commit in `apps/desktop/src/daemon/stage-outcome.ts` and `apps/desktop/src/daemon/daemon-chain-stage.ts`, where it gives a stage more than one mark; comments of `apps/desktop/src/daemon/cut-commit.ts`, `apps/desktop/src/daemon/stage-commit.ts` and `apps/desktop/src/daemon/chain/record-names.ts`; `apps/desktop/test/stage-outcome.test.ts`. In `docs/architecture.md` its rule stands in *Agent adapters*, which this work leaves alone | #469 | its commit is the one this work adds the questions to, so this build starts from the base that holds it, with S4 covering all its marks |
| #927 | No file. It offers a stopped chain a way on, and after this work the first step of that way can be a ruling, which the order owes and no press names | either | neither reads what the other changes |
| #1987 | No file. It reads the same questions to say whether a start may go on, and this work changes none of that reading | either | as above |
| #1641 and #2008 | none seen in their frames | either | nothing shared |

## Operational impact

No migration, variable or dependency. A record committed before this work may hold a stage's question that never got a ruling: from the first settle after the update, its directory is kept and named where it was removed before. The version move is the settle's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | What the reading of the frame against the issue proposed: nothing. Both losses were run again in a clone with a stand-in agent, and both parts of the issue stand in the frame. The frame turns over what #1969 decided, that a build run again asks again, and says why. The build starts once #469 stands in the base, and merges after the tag v0.20.0. Of the parts beyond the issue, what a failed stage left for the person became an issue, and two are lines of #2006 | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | A question a stage asked is no longer lost; nothing new is offered | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
