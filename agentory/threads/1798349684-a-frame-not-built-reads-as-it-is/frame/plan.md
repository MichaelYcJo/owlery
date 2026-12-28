# Implementation Plan: a frame not built reads as it is (#590)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| C1. One reading of a build, the chain's, and the crafter's place takes it from `built` | The chain reads no build on work the base took, and the place would say "Not started" of it. C2 answers it | chosen: the order of steps stands on it, the offers read it already, and a second reading is what the issue reports |
| C2. Where the chain reads no build, the place still counts as started in two cases. The first is work the base took whose own commits H1 can count: a head the base holds, or commits it took (H3). The second is a round, a gate's run, a verdict or a merged pull request that is known, beside a count above 0 or a head the base holds. In every other case it has not started | A review that ran on records alone gives no such case, since its count is 0 and the base does not hold its head, so it says "Not started" | chosen: S3 to S7. Each part is a value the lists carry (`frame/grounding.md` F3, F6), H3 since 2026-12-28 |
| C3. H1 leaves out every merge and every commit the base held before it took the branch | A build that a merge alone holds has no commit to count, and the place says "Built" (S8) | chosen: a merge of the base is no work of the crafter's, and the walk of `apps/desktop/src/daemon/commit-reads.ts` reads own work this way already. Since 2026-12-28 a commit that the base's own line holds counts where its routing trailer names the work item (round 2 of the review), which costs one more `log` where the walk ends on that line |
| C4. The number is read again with `built` where the base moved | One more read of git at such a move | chosen: a base that took a part of the branch, or whose name came back, changes both readings, and two readings of one state must not part |
| C5. A build with a phase left keeps its number and takes the mark of a work item asleep, by `buildOwed` where the routing names the crafter | Between two phases of a chain that runs, the place shows that mark for the moment no stage runs | chosen: the inspector's "Gate passed" is the same case, a place that has started and did not finish |
| C6. What was not read says "Not read" | A daemon that has just started shows it until its first read of the branch | chosen: "Not started" there is a statement nobody read. "Your session" gives way to it too, since whether the session has built is what was not read |
| C7. The frame is read at the head and carried in `recorded.framed` | A session that writes a frame by hand sees the framer's place unchanged until it commits | chosen: the chain owes the frame until a commit holds it (`frame/grounding.md` F8) |
| C8. No module is added, against one for the reading of the place | `apps/desktop/src/renderer/view/approval-line.ts` holds one reading more | chosen: how far a role came is that file's one subject, and what a branch holds since its base is `apps/desktop/src/daemon/branch-since-base.ts`'s |
| How the daemon finds that the base holds the head, and how many git processes the count takes | none | left to the build: H1 fixes the answer. No reader stands on the calls, but the case that lists them, which the build rewrites |
| Whether the read of the frame at the head goes with the read of the plan and the rounds there | none | left to the build: H2 fixes the answer |
| The words of the logs and of the mark beyond S10's "not finished" and S11's "Not read" | none | left to the build: no program reads them |
| A further place that states R1 or R2 and that the searches there did not print, outside `docs/` | none | left to the build: the proofer reads which places were rewritten in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and `node scripts/test-in-electron.mjs <files>` in `apps/desktop`, the files being those the phase changed and those `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. Each phase is one crafter's spawn, and no phase gives a run to the orchestrator.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The crafter's place says "Not started" until a build stands, counts the branch's own work alone, does not read finished while a phase is left, and says so where nothing was read. *Scope* items 1 to 4, H1, S1 to S13, S16, the first three rows of `## Rule changes`, R1, both rows of `## Removes`. | The narrow runs. `git grep -n -E 'records-commits\|recordsAlone\|buildCommitCount' -- ':!agentory/threads'` prints no line; at the commit read it prints the lines of `apps/desktop/src/daemon/records-commits.ts`, `apps/desktop/src/daemon/branch-since-base.ts` and their tests. On the real path: the built app over a real repository, in a case of the layer `app` that reads the drawn place after a commit of records, after a merge of the moved base, after a commit of code, and after the base took the branch by a merge commit (S1, S2, S4). The screenshot run, `pnpm --filter @owlery/desktop run screenshots`, since the phase changes what its entry of `Check inputs` selects; the views to open are those whose work item's branch holds a merge or a plan with a phase left, the one of `frame/grounding.md` F10 among them | 0e013f543 |
| 2 | nothing | The framer's place says "Framed" only of a frame the branch holds. *Scope* item 5, H2, S14, S15, the last row of `## Rule changes`, R2. | The narrow runs. On the real path: a daemon over a real worktree, in a case of the layer `daemon` that writes a frame, reads the lists, commits it and reads them again (S14) | 7cdeb6cca |

Either phase merges by itself, and phase 1 alone answers the issue.

## Overlap with the release

Each frame was read on 2026-12-27 in its item's worktree, and each branch's files were compared with this work's on the same day.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2054 with #2055 and #2050 (item 7) | `apps/desktop/src/daemon/daemon-work-items.ts` and `apps/desktop/src/daemon/daemon-reads.ts`, where it gives the lists the verdict the head holds; `docs/product.md` *The inspection*, the same item of the list, in both editions; the comment of `recorded`. Its H1 says that the frame keeps the worktree's reading, which this work's H2 changes | #2054, which has merged | Phase 2 adds the frame beside its verdict in the same place. It also changed which base a branch of an odd name is read against, which `built` reads here too |
| #583 with #2065 (item 10) | `apps/desktop/src/daemon/branch-since-base.ts` and `apps/desktop/src/daemon/commit-reads.ts`, where it takes the option against `log.showSignature` out of single calls and puts one rule where the daemon starts git; `apps/desktop/test/branch-since-base.test.ts` and `apps/desktop/test/daemon-reads-build-commits.test.ts` | #583 | This work moves the count to a walk that lacks the option (`frame/grounding.md` F5), and after #583 that walk needs none. Where this work merges first, the build gives the walk the option and #583 takes it out |
| #2013 (item 5) | `apps/desktop/src/daemon/daemon-reads.ts` and `apps/desktop/src/shared/protocol-work-item.ts`, each with an addition of its own. It finds more merged pull requests, which C2 reads | either | No sentence and no rule is changed by both |
| #1937 (item 12) | `apps/desktop/src/daemon/daemon-reads.ts` and `apps/desktop/src/shared/protocol-work-item.ts`, in other statements and fields | either | Git merges them |
| #2017 (item 2), #2044 with #2053 (item 6) and #2011 with #2012 (item 11) | `docs/design.md` and `docs/product.md` with their Korean editions, in other rows and items | either | Git merges them |

## Operational impact

No migration, no new dependency, and no compatibility break. The lists carry one new optional field, `buildTaken` (H3). The number on the crafter's place falls where a branch merged its base, and a place that said "Not started" of an archived work item after a restart says "Built" or "Not read". This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? None is. The three are lines of #2006 | none meets a condition of an issue, and the work answers the issue without them | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. The crafter's place showed a build where none stood and the framer's place a frame no commit held, against what the chain's order reads. The work adds no control and no setting; one optional field of the lists the daemon sends (`WorkItem.buildTaken`) lets the place read as it did | the diff of the branch: the daemon's readings of a head, the words of two places of the approval line, their cases and documents | the plugin's `skills/commit-pr-convention/SKILL.md` *Commit messages* |
| 2026-12-28 | Do the two histories git cannot tell stay deferred, though the place showed a number there before this work? They do: a fast-forward by hand of commits with no trailer, and a squash merged back | After the fast-forward git tells no commit of the work from the base's, after the squash it gives the same answer as for code that was taken back, and before this work the number counted the base's commits with it. The orchestrator decided it under the run's delegation, and names it to the person in its report | `docs/roadmap.md` *How a finding becomes an issue* |
