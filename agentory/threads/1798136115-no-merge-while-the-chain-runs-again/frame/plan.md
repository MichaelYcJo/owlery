# Implementation Plan: 1798136115-no-merge-while-the-chain-runs-again

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The last look and the merge are one act of the worktree's turn, for the watch and the press alike | A person's save or commit waits while GitHub answers the merge, at most the limit of a call of `gh`, 60 s for each of two calls | chosen: every commit of Owlery's and every chain's start takes that turn, so nothing of Owlery's falls between, whatever git or GitHub takes to answer. The press that opens a pull request already works so (`frame/grounding.md` F2 to F4) |
| The merge takes the turn only where it is free | A merge falls on the moment of a commit and goes out at a later read, or the person presses again | chosen: a wait can last as long as a hook, and would hold the watch's reads of every repository and the merges into the base |
| A change of the route stops the press only where it was stored after the press began | An older change, whose commit is refused, is overtaken by the press | chosen: the later word of the person counts, and the press merges there today |
| A module of its own, `apps/desktop/src/daemon/merge-ask.ts` | One more file to open | chosen: the last look before a merge is one subject, and two copies of it went apart once |
| The moved-head case holds the stage's own read of the head, and commits before it lets go | The stage's reads change their order one day, and the case's hold is never reached, which its wait then says | chosen: it is the one place a commit can land between the records and the head, and no other reader is taken for it (F5) |
| The case of scenario 32 makes its second change before the hook goes, with short waits of the pass and its tries | A try of the first change already under way when the second is stored commits the first alone once the hook is gone (`trail/phases/phase-2.md`) | rejected: it still races |
| The case's hook refuses each commit whose `routing.md` does not hold the second change, and is never removed | None met in the runs | chosen: the first change can then never be committed alone, and the case needs no short waits |
| T3 is a workflow of its own on a probe branch, started by the push | It takes the account's macOS runners for up to an hour, and another item's hosted run waits | chosen: `check` runs the suite only for a pull request into `main`, and a probe pull request there would start the built-app job too |
| How the daemon tells that a worktree's turn is free | | left to the build: no other person, program or phase reads it, and either way holds as long as every taker that the comment in `daemon.ts` lists is seen |
| The words of the press's new refusals | | left to the build: the person reads why and what to do in any wording, and no program matches the text |
| Whether the watch stores a sentence where it merged nothing for a busy worktree | | left to the build: the next read replaces it either way, and it stores none today where the merge waits for a change |
| Each further comment that states R1 or R2 in other words | | left to the build: the proofer reads each one the build found in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Owlery merges no work the person has just changed the route of, or whose chain is about to run again: the last look and the merge run in the worktree's turn, for the watch and for the press. *Scope* items 1 to 3, H1, R1, R2, both `add` and both `change` items of `## Rule changes`, and the new cases in `apps/desktop/test/merge-ask.test.ts` | From `apps/desktop`: `node scripts/test-in-electron.mjs` with the files the phase touches or whose subject it changes, among them `merge-ask`, `watch-merge`, `chain-pull-request`, `daemon-merge-pull-request`, `daemon-merge-pull-request-pane`, `daemon-pull-request`, `daemon-open-pull-request`, `chain-merged-meanwhile`, `test-runner-merge`; the built-app files `merge-pull-request-view` and `merge-pull-request-way-back-view`, the same way; `pnpm --filter @owlery/desktop run typecheck`; `node scripts/documents-check.mjs`. On the real path: M1 to M6 against a running daemon with real git, hooks and worktrees. GitHub's side is the stand-in for `gh`, since a merge there cannot be repeated | db75ba1a8 |
| 2 | nothing | The cases that raced their own setup hold on a loaded machine. *Scope* items 4 to 6 | From `apps/desktop`: `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts test/screenshots-folder.test.ts`; each corrected case also with the delay or the extra read of `frame/grounding.md` F5 and F6 put in for the run: red with the old order, green with the new. **T3 is the orchestrator's, since it needs GitHub's hosted runner.** Once both phases stand and the rounds have settled, it pushes a probe branch of the work's head that holds one more workflow file, started by that push: ten jobs of a matrix, each with the steps of `check.yml`'s job `unit` over the one shard of three that holds `chain-pull-request.test.ts` (`test:unit --shard=<n>/3`). The probe branch gets no pull request, the workflow file never enters the work's branch, and the branch is deleted after. In each job's log it reads that the file passed. **Bound: 75 minutes** from the push. Stages: up to 5 for a runner to start, then two waves of five jobs at 17 to 20 minutes each, and the rest for a queue. Limits outside the repository: GitHub runs five macOS jobs of the account at once, shared with every other hosted run of the release, and each job ends at its own limit of 30 minutes. A job in which the file failed ends the count, and what failed goes back to the build. The cases must be the ones that merge: a later change of the file, of `merge-ask.ts` or of a caller of it asks for the run again | 7370bfc5b |

The phases touch no file in common, but `chain-pull-request.test.ts` where phase 1's change asks one of its cases for a new line. Either could merge without the other. They stay in one pull request, since the hosted run is owed to both.

## Overlap with the release

Read on 2026-12-25: every item's issue, the changes of #1940 on its branch, and the frames of #1981, #1204 with #783 and #1824 in their worktrees. #1977, #1978 with #1969 and #1982, and #1971 had none.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1940, of release 0.19.6 | None: it changes no file that merges | #1940 | It is of the release before this one |
| #1981 | `docs/architecture.md` *Overall layout* and its Korean edition, where each adds a rule; the comments in `apps/desktop/src/daemon/daemon.ts` around the queue of changes and the worktrees' turns | #705 | It is the smaller, and #1981's frame states the same order. #1981 changes the order of the changes of folders and branches, and not a worktree's turn, so H1 holds under it |
| #1978, with #1969 and #1982 | At most `apps/desktop/src/daemon/daemon-chain-start.ts`, in which this work changes no line by its plan | either | Its frame has not started |

#1977, #1971, #1204 with #783 and #1824 meet no file and no rule of this work. #1204 changes `docs/aicd.md` in another section.

## Operational impact

No migration, no new variable, no new dependency and no change of what is stored. This work carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: 0 proposals. The issue's ten hosted jobs stand as a run of the orchestrator's with a bound, and the frame fixes the two ways the product can still merge the old head, which the issue's case was written to hold. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | Owlery could merge a head the person had just told it not to; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-25 | What phase 2 still builds: the case of issue #393 alone. The moved-head case of `chain-pull-request.test.ts` was corrected in #1984, where it failed that work's broad run, by holding the stage's own read of the head until the case has committed. The hosted run of T3 stays as it is and answers for both cases. | #1984's diff of the file, which this branch holds since its merge of the base | `frame/plan.md`, phase 2 |
| 2026-12-25 | The work takes a third racing case, T4. | The hosted run of release 0.19.6's pull request failed on it once: `Atomics.wait` returned `not-equal`, which says that the line had come before the wait began, and the case takes `ok` alone. Its product code answered as it should. | The issue's second part, cases that race their own setup; `docs/testing.md` |
| 2026-12-25 | T3's four jobs that GitHub never started are started again, with a bound of 60 minutes from the start. The first run was pushed at 21:52 UTC on 2026-12-24: six jobs ran and passed, and four were cancelled with no runner and ran no test, so the count stands at six and none broke it. Stages: up to 30 minutes for GitHub to give a runner, then one wave of 20 to 25 minutes. The limits outside the repository are those of phase 2's cell, and GitHub's own capacity of macOS runners, which that cell did not name. | The run's jobs and their annotations, "The job was not acquired by Runner of type hosted even after multiple attempts" | `frame/plan.md`, phase 2 |
| 2026-12-25 | T3's last job is started again, with a bound of 60 minutes from 23:31 UTC on 2026-12-24. Nine jobs have run and passed, and none failed; GitHub gave the tenth no runner in three starts. Stages: up to 35 minutes for a runner, at two starts of 15 minutes each, then one job of 20 to 25 minutes. | The run's three attempts | `frame/plan.md`, phase 2 |
