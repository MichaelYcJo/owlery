# Implementation Plan: one repository's change holds no other

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The structure that goes: one queue for every repository. In its place, one order for each name of a repository's folder, compared as the disk compares names | A step added later names no repository | chosen: a step has to name its repository to be queued, and the one step of no repository is the read of the archives at the start. What one queue kept apart was gone through (`frame/grounding.md` F2 to F10), and ports are the one thing that needs a new hold. |
| The structure that stays: a repository's changes run one after another, chains' starts and ready worktrees among them | A long step still holds its own repository | chosen: they share the folder, the branches and the main checkout, and that premise was checked (`frame/grounding.md` F2, F8). |
| A block of ports is held in memory from its choice until its maker says it is stored or failed, and choices run one after another | A way out that frees nothing loses a block until the daemon ends | chosen: without the hold two repositories get one block, and with choices side by side a free block is passed by (`frame/grounding.md` F3, F4). P3 holds each way out. |
| The turn of each of the two holds is taken for one repository | Two chains of two repositories start at once | chosen: that is what the issue asks, and the caps on agents and on heavy commands count them as they do today (`frame/grounding.md` F10). |
| Changes asked for after a creation whose folder is not known yet wait for the read that says its repository | A folder on a disk that does not answer holds later changes for as long as git may run | chosen: without the wait, a creation by a folder inside a repository could run behind a delete asked for after it. The read runs no hook, and a main folder the store holds needs none (`frame/grounding.md` F15). |
| The changes of two repositories load the disk together, with no count set | Two large checkouts each take longer | chosen: every count brings back a hold of one repository on another (`frame/grounding.md` *Alternatives dropped*). |
| The sentence on another's commit is corrected, and the code stays | A hook that commits, leaves the branch there and refuses still loses that commit in a creation from an issue | chosen: the state was met only in a probe, and the text is what is false (`frame/grounding.md` F18). |
| The names and the arguments inside the two new modules, how a step names its repository, and how later changes wait for a folder's read | | left to the build: no other program reads them, and the results are S2 to S5 and H1. |
| Whether the hold on a taken ready worktree's block stands with the keeper or in `port-claims.ts` | | left to the build: P2 fixes the result, and nobody reads the way. |
| Which cases stand in which file, and which test files the `check:` lines of the added rule name | | left to the build: the proofer reads them in `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, under `## What this phase found`. |
| Each further comment that says one queue holds every repository, or keeps two choices of a block apart | | left to the build: the proofer reads which ones it rewrote in the phase record of the phase that did, under `## What this phase found`. |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suite those files belong to is `pnpm --filter @owlery/desktop run test:unit`; a file of the layer `app` belongs to `pnpm --filter @owlery/desktop run test:app`. The broad run answers for the files a phase does not run. No run on the real path is the orchestrator's: none spawns an agent or needs another platform.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A block of ports can no longer be given twice, whatever runs meanwhile, and a chain that waits for the usage limit or for other work is let go for its own repository. One queue still holds every change. *Scope* items 1 and 2, H1, H2, R2, and the rows of R1 on `daemon-usage-hold.ts` and `daemon-prerequisites.ts` as far as the phase makes them true. | The narrow runs. The issue's *ports*: P1 on the real probe, P2 and P4 by their cases, P3 for a creation by a running daemon and a real hook that refuses. | ef28f379c |
| 2 | H1, H2 | A hook, or anything else that lasts, in one repository no longer holds a change in another. *Scope* items 3 and 4, the rest of R1, R3, `## Removes`, and `## Rule changes` in both editions. | The narrow runs, with the cases of the archives, the ready worktree, the two holds, the requests, the creations and the close. The issue's *another repository* and *the same repository*: S1 and S2 on the real path, by a running daemon with two repositories and a real hook that hangs for the whole case. *Two repositories whose folders bear one name*: S3 by a case of the new module. *Ports*: two creations at once in two repositories, by the same daemon. *Chains*: C1 and C2 by cases of the two holds in which one repository's change is held. *The start and the close*: S6 and S7, S7 on the real path by a daemon that is closed while hooks hang in two repositories. S4, S5 and S8 by their cases. | e57b42303 |

Each phase is one crafter's spawn. Phase 1 adds one module and changes the three makers of a block and the two holds. Phase 2 adds one module and passes the repository through each place that queues a step, about twenty-five, most by one argument. Phase 1 merges on its own where the second grows past its spawn: it changes nothing a person sees, and no text of it waits for phase 2.

## Overlap with the release

Read on 2026-12-25: each item's issue, and the changes of #1940 on its branch. The frame of #1824 stood as a draft, those of #1204 and #705 were begun and held no scope yet, and the others had none.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1940, of release 0.19.6 | `apps/desktop/src/daemon/daemon-chain-start.ts`, a comment above a queued step and one above the step's subject; `apps/desktop/src/daemon/daemon-work-items.ts` and `daemon-wiring-work-items.ts`, a removal added to a delete; `docs/architecture.md`, in another section | #1940 | It is in its last rounds. It queues no new step. The commit it finishes at a daemon's start is made in the chain's run, outside the order, and may wait for a git the killed daemon left; that wait holds no repository. |
| #1977 | None found. Its subject is what the chain reads as a lapsed inspection | either | It queues no change. |
| #1978, with #1969 and #1982 | At most `apps/desktop/src/daemon/daemon-chain-start.ts`, where its fix can touch how a chain starts again | #1981 | Its frame starts later. A step its fix queues names its repository, which the types ask for once this work stands in the base. |
| #705 | At most `apps/desktop/src/daemon/daemon-chain-start.ts` and `daemon-route.ts`, where the start after a change of the route is queued | #705 | It is the smaller. What it settles about the moment a chain counts as running stands above the order of the changes, and this work changes one argument there. |
| #1204, with #783 | None found. Its reads stand in `diff-reads.ts` and `commit-reads.ts`, and queue nothing | either | |
| #1971, #1824 | None: the window's draws, and what the chain and the pull request check read of earlier rounds | either | |

## Operational impact

No migration, no new dependency, no new environment variable and no change of a stored file. Changes of different repositories run beside each other from now on, so two large checkouts can load the disk at once, and at the daemon's start the ready worktrees of several repositories are made at once.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: 0 proposals. Each item of the issue's *Done when* stands in a scenario, and the frame adds the hold on a chosen block of ports, which one queue had hidden. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | One repository's hook held every other repository's changes; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
