# Implementation Plan: two acts of one repository, or of one worktree, take turns

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A new turn for each repository, for its config alone, in a module of its own (H1) | A later writer of the config that does not take the turn brings the failure back | chosen: no turn that stands fits. The worktree's turn is one worktree's, a base's turn is held across a merge, and the queue of changes across a checkout. `frame/grounding.md` F3 lists the writers. |
| The rename, the removal and the tracking branch take the turn too, not only the upstream | Without them, a rename beside a push is answered with an error though the branch was renamed | chosen: they are the same class, by `frame/grounding.md` F3. |
| A push reads the upstream first and writes only what the config does not hold | Without it, a git in a person's terminal that holds the lock stops a chain after a push that had nothing to write | chosen by the orchestrator at the spawn of phase 1: a read takes no lock, and the change stands in the unit the turn changes already. |
| The press holds the worktree's turn from before its first check until it has ended | A slow push holds back the Changes tab's acts, a save and the commit of a word in that worktree. A chain's start waits for it inside the queue of changes, so creations wait too | chosen: a push of the Changes tab does the same today, and each call is bounded (`frame/grounding.md` F11). In this turn both orders of a press and a start are closed. |
| The worktree's turn stays as it is, in the daemon's memory, and #956 and #987 stay in it | An act that forgets to take the turn runs beside the others | chosen: its premise, that a start, a send and a route's commit take it, was checked by runs (`frame/grounding.md` F6, F8). |
| The mark that a route's try is under way covers the request's try as well as the pass's | A mark that the first of two requests takes away lets the pass start a try beside the second's | chosen: the pass reads that mark already. It stands until the last of them has ended (R3). |
| #956 gets a case and no code | The windows open again unseen when the start's checks leave the turn | chosen: `frame/grounding.md` F5 and F6. |
| How the mark counts two tries, the names of the new module's functions, and how the press is given the worktree's turn | | left to the build: no other person, program or phase reads them. |
| Which file holds the cases of T1 and T2, and how the stand-in keeps the lock | | left to the build: no other party reads it. The module's own cases stand in `apps/desktop/test/config-turns.test.ts`, which `## Rule changes` names. |
| Each further comment that says what takes the worktree's turn, or whose tries the mark holds | | left to the build: the proofer reads which ones it rewrote in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` under `## What this phase found`. |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. The broad run answers for the files a phase does not run.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Two work items of one repository can push, and a branch can be renamed beside them, with neither failing on git's config lock (#1569), and a push whose upstream the config names already writes nothing there. *Scope* item 1, H1, and the two `add` items of `## Rule changes` with the four `change` items on a push's upstream. | The narrow runs. #1569's *Done when*: T1's case on real git, red without the turn; and on the real path, S11, S12 of `apps/desktop/test/daemon-usage-hold.test.ts`, where a running daemon starts the two chains at once, and beside it a case of the two chains in which the first write of an upstream holds the lock. T2 to T5 by their cases. | 10ac77582 |
| 2 | nothing | A chain's start waits for a press that opens the pull request, a route change that fails to commit waits its time before the next try, and a send during a chain's start is held by a case (#967, #987, #956). *Scope* items 2 to 4, and the other `change` items of `## Rule changes`. *Scope* item 5 falls to each phase for what it changes. | The narrow runs. On the real path, each with a running daemon, a client that sends the window's own messages and real git: #967's *Done when* by the case of P1 and P2, #987's by the case of R1 and R2, #956's by the case of C1. In these `gh` is the stand-in the suite uses, since a real one would open a pull request on GitHub. P3 to P5 and R3 by their cases. | 76601c28f |

Each phase is one crafter's spawn, and the two are one pull request. Where the work has to be cut, phase 1 merges first, with #1569 alone; the two share no file but the two editions of `docs/architecture.md`.

## Overlap with the release

Read on 2026-12-24: each item's issue and its worktree. #1902 and #1910 held a frame, not committed; #1301, #1903 and #1707 held none.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1902 (with #887) | `apps/desktop/src/daemon/daemon-word.ts`: its frame changes the refusals of a person's word, this work a comment there. Both change `docs/architecture.md` and its Korean edition, in other paragraphs | either | The two units stand apart, so git merges them. #1902's frame asks to go first where this work moves the turn in that file, and it does not. |
| #1903 | `docs/architecture.md` and its Korean edition, in another rule. By its issue it changes the base's turn, in `apps/desktop/src/daemon/daemon-bring-up.ts` or `apps/desktop/src/daemon/daemon-pull-request.ts`, which this work does not touch | either | A base's turn still waits for the worktree's turn and never the other way round. Were #1903 to change that, the later one reads `frame/grounding.md` F10 again. |
| #1707 (with #1772, #1808) | no file by its issues | either | It steadies cases under load, as #1569's case is one, and neither reads the other's. |

#1301 and #1910 change the window, by the issue of the one and the frame of the other, and share no file with this work.

## Operational impact

No migration, no environment variable, no dependency, and no change of the protocol or of a stored file.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | A chain stops on a lock another work item holds, and two pull requests can open for one branch. | AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
