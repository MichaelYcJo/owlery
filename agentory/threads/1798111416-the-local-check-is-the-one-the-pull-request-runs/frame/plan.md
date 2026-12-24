# Implementation Plan: the local check is the one the pull request runs

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A command runs the copy the job would take, read from the job's own workflow in the merge with the base | GitHub is out of reach, so there is no copy | chosen: it is the same check by construction, through a version's move and through a branch that changes `pr-check/`, and exit 2 says when it could not run |
| The command hands the check a payload of a ready pull request | an orchestrator that opens a draft reads a refusal the draft would not fail on | chosen: without it a refusal exits 0 before the pull request stands, and a draft is made ready later |
| The gate stops where the check refuses, with `--inspecting`, and goes on where the check could not run | a merge a person resolved after the last round stops the gate until its verifying round ran | chosen: the job refuses that branch too, which is #1148's first case, and the stop comes before the suite's minutes and the inspection |
| The orchestrator runs the command whole before the pull request opens and before the push to an open one after which it waits on the checks to merge | the gate record and the inspection come after the gate, so the gate's run cannot judge them | chosen: that run judges all the job judges |
| `chain_check.py` turns bytecode off at its start, unless `PYTHONPYCACHEPREFIX` is set | each direct run compiles its modules again | chosen: the issue asks that the repository's copy leaves none, whoever runs it, and the suite's cases keep their folder |
| The wording of the lines the command and the gate print, apart from the check's own | none that a program reads | left to the build: no program matches them, and the exit codes of H2 carry the answer |
| The bound of each network call | a stalled call ends sooner or later | left to the build: no other person, program or phase breaks on either value, since it ends in exit 2 both ways. The build names beside the value the limits outside the repository it stands within, the network and GitHub's service |
| How much of the clone is fetched or written to disk, and what a run that a signal cut short leaves in the temporary folder | more or less is copied, or a folder stays there | left to the build: the check's files at the ref's commit are the same either way, and nothing reads the folder |
| Each further statement of R1 outside the policy root that the search did not print | a comment states the gate's old order | left to the build: the reader is the proofer, in `trail/phases/phase-2.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A session runs on its own machine the check its pull request will meet, and the run leaves nothing in the worktree. *Scope* items 1 and 3; H1, H2 | `node scripts/test-in-electron.mjs` in `apps/desktop` over the new `test/records-check.test.ts` and each file `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, and `pnpm run typecheck` there. The issue's first *Done when*, on the real path, by the build: in a clone in its scratch directory with GitHub as `origin`, the command on the head that run 51555711700 refused for #1966, on that pull request's branch name and with the base of that day, prints that run's refusal and exits 1, and at that pull request's last head it exits 0. The second *Done when*, by the build: `git status --short` prints nothing new after the command and after a direct run of `pr-check/skills/code-review/scripts/chain_check.py` in that clone | 33854404b |
| 2 | H1, H2 | The broad gate stops at a record the pull request would be refused for, and the rules tell a session when to run the command. *Scope* items 2, 4 and 5; H3; R1 | `node scripts/test-in-electron.mjs` in `apps/desktop` over `test/repository-gate.test.ts`, `test/gate-course.test.ts`, `test/gate-reruns.test.ts`, `test/chain-gate.test.ts` and each file `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, with `OWLERY_TEST_SLOW=1` once over each file whose cases changed, `pnpm run typecheck` there, and `node scripts/documents-check.mjs`. The gate's promise on the real path, by the build: `node scripts/gate.mjs` in a clone in its scratch directory, on the refused head of phase 1 with this work's `scripts/` laid over it and committed, prints the refusal and exits 1 before any typecheck. It runs no test file, since the check stops it | 17a6dd0b5 |

## Overlap with the release

Read on 2026-12-24 in the other items' worktrees, where item 8's scope was the one drawn so far and the others' frames held no scope yet. For those the issues give the subject.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1938 and #1948 (item 7) | `pr-check/skills/code-review/scripts/chain_check.py`: this work changes the lines the script runs at its start, and that work how the check reads a shared history. Once that work merges, this command runs its reading too, since the job does | #1148 | the smaller change, in lines that work has no reason to touch, and the later item then has the gate's check at its own gate |
| every other item of the release | none of their files. Each one's gate runs the new check once it merges the base | #1148 | the earlier it merges, the more items meet a refused record before their inspection. No item waits for it |

## Operational impact

The broad gate of this repository reads GitHub for a few seconds at each run and starts `python3`, 3.12 or newer, as the suite already does. Without either it says that the records were not checked and goes on. The app changes in nothing, and this pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | What the reading of the frame against the issue proposed: 0 proposals, 0 agreed, 0 agreed with a change, 0 rejected. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-24 | The frame takes three things phase 1 built otherwise: an address that does not answer ends the command with exit 2 in place of the next ref (H1), uncommitted files outside the records root are named too (S7), and S12's case stands in the layer `process`. | A copy taken from the next ref after a failed call could judge otherwise than the job does, and H2 has 0 and 1 say what the job would do. The check opens the files a `check:` line names in the worktree. The case starts Python. | `trail/phases/phase-1.md`; H2 of `frame/design.md` |
| 2026-12-24 | Which push the command stands before: the one after which the orchestrator waits on the checks to merge, and not each push to a ready pull request (*Scope* item 4). | Round 1's finding 1: `CLAUDE.md` has each step pushed, and a fix pass lapses the inspection, so the command would hold each push until the next inspection. A draft in between, which the finding offers, adds two steps to each repair and protects nothing: no pull request merges at a push. | `trail/rounds/round-1.md` finding 1; `CLAUDE.md` *Work items across sessions and machines* |
| 2026-12-24 | Which base the gate takes where `origin/main` and a release branch tie: the release branch (H3). | Round 1's finding 2 showed the gate refuse with the released copy what the job would pass. The course and the notice read one merge base either way. | `trail/rounds/round-1.md` finding 2 |
| 2026-12-24 | Which prefix the pull request's title takes: `fix:` | The local check judged with another copy than the pull request's job and passed what the job refused; the command and the gate's new step are how that defect is repaired. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
