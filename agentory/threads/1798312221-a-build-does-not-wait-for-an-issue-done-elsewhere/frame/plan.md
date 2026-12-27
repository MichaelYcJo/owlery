# Implementation Plan: a build does not wait for an issue done elsewhere

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The hold ends on a commit that closes the issue and that the base holds, read from GitHub for every issue that holds the build | GitHub is not reachable: the build waits, and the clause says so. | chosen: it changes what produces the wait (`frame/grounding.md` F1), and git's answer keeps a build from starting on a base that lacks the work. |
| A pull request into the base whose description closes the issue counts while the issue still reads open | A description says `Closes #<N>` for work that is a part: the build starts after the part. | chosen: GitHub closes no issue from an integration branch (F3), the release's own close reads the same words, and an issue opened again takes the pull request out. |
| The hold is read again each rest wait of the watch | A chain waits up to 5 minutes longer than the merge. | chosen: what is awaited happens on GitHub, outside the repository, and nothing calls the daemon when it does. The pace is the one the watch has for a pull request at rest. |
| An issue's mentions are read page by page until the base holds a closing commit or they end, bounded by the count the first page gives | An issue with very many mentions takes a call for each 100 of them at every read. | chosen: the count bounds the read without cutting off a pull request that closes the issue, where a fixed number of pages would leave such a build waiting for ever. |
| A chain at rest on the hold is at work where each issue goes on here, and waits for the person otherwise | A build waits for another machine that is at work, and the line says "Needs you" though the person need do nothing. | chosen: the issue asks for it in those words, and the daemon cannot read whether another machine works. |
| A merge commit the base does not hold is the person's wait, a fetch that failed among them | The network is away for a moment and the line reads "Needs you" until the next read. | chosen: neither a branch nobody brings up nor a fetch that keeps failing ends here, and the next read takes the mark back where it does. |
| The wording of the clauses of S5 to S7 | None breaks: a window shows them as they are and no program reads them. | left to the build: a clause has no full stop, and no reader matches its words. |
| Who asks for the read each rest wait, how a window's connection reaches it, and what an answer is kept in | None breaks: S9 to S11 hold what can be seen. | left to the build: no later phase and no other program reads it. An answer outlives no daemon, since the next one's start reads the hold. |
| How many calls of git one read of the hold makes in a store of many archived work items, now that it comes each 5 minutes | The read is heavy for a repository with many archived work items. | left to the build: the count cannot be stated before the read stands. The proofer stands on it and reads it, counted with 1 and with 50 archived work items on the base, in `trail/phases/phase-1.md` under `## What this phase found`. |
| Each further place that states a fact of `frame/design.md` *Statements of a rewritten fact*, outside the policy root | A comment keeps the old fact. | left to the build: the proofer stands on the list of those found, and reads it in the phase record of the phase that met them, under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A build that waits for an issue starts by itself once a merged pull request, wherever it was made, closed that issue and its work is in the base. *Scope* items 1 to 4 and 6, H3, S1 to S11, S16, R1, R2, and the first three rows of `## Rule changes` with their `check:` lines. The stand-in `apps/desktop/test/fixtures/sample-gh/gh` answers the new read with an open issue that nothing closes, so the scene's clauses stay. | `pnpm --filter @owlery/desktop run test` and `pnpm --filter @owlery/desktop run test:app`, each on the files `node apps/desktop/scripts/tests-reading.mjs` prints for the change; `node scripts/documents-check.mjs`. The run on the real path is the orchestrator's, since it starts a crafter. In a scratch clone of this repository, with the person's real `gh` and a run folder of its own, two work items on the base `origin/release/next` with a route that opens no pull request hold a committed frame written by hand: one names `#1248`, whose pull request #2058 merged into that branch, and one names `#2006`, which is open and which no pull request closes. Started, the first goes to its build and holds the base; it is then stopped. The second rests. Nothing is written to GitHub. Bound: 25 minutes. Stages: the install and the build of the app, its start, the two work items and their commits, the read of the hold, the start of one crafter, its stop. Limits outside the repository: GitHub's 5,000 points an hour, and the usage limit of the Claude account the crafter would run under. | 6fb204ad1 |
| 2 | nothing: it comes second because both phases change the hold's judgment, and the wait it marks is by then the one phase 1 leaves | The inbox says that a build waits and for which issues, under "Needs you" where nothing on this machine will end the wait and under "Working" otherwise. *Scope* item 5, H1, H2, S12 to S15, R3, the row of `## Removes`, and the last two rows of `## Rule changes` with their `check:` lines. | The commands of phase 1, and `pnpm --filter @owlery/desktop run screenshots`, whose view `inbox` shows the scene's waiting build under "Needs you". The run on the real path is taken in phase 1's run by the orchestrator, for the same reason and inside its bound: the line of the work item that names `#2006` stands under "Needs you" and names `#2006`, in the inbox of the built app. | 9309e9373 |

## Overlap with the release

Read on 2026-12-27 from the issues and from the worktrees of the other items, whose frames held no scope yet. The frame of #2015 on `release/next` names no file of this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2016, #996 | `apps/desktop/src/shared/line-state.ts`, `apps/desktop/src/shared/protocol-work-item.ts` and the rule "A work item's line takes one state by one rule" of `docs/product.md`, where that item gives a held merge a row or a word of its own. | #2017 | This item inserts two rows and moves the numbers of the rows after them. The later item adds its row once to the numbers that stand. |
| #2013 | The same rule, where that item changes what a merged or an archived work item reads as. The hold also says "was archived without a merged pull request" of a prerequisite. | #2017 | The same. That item then reads what this one leaves of the clause of an archived prerequisite. |
| #2054, #2055, #2050 | `docs/architecture.md` *Code runs the order, the orchestrator judges*, in other rules of the section, and the start of a chain, which this item calls and does not change. | either | The two change no sentence in common. |
| #1744, #2010 | `apps/desktop/src/daemon/release-close.ts`, whose reader of closing keywords this item calls and does not change. | either | Neither changes that reader. |

#2021 and #2022, #2044 and #2053, and #2015's second part meet this work in no file it changes.

## Operational impact

No migration, no new dependency and no new variable. While a build waits for an issue, the daemon reads each such issue from GitHub through the person's `gh`, once each 5 minutes and again at once where a window connects or a person has the lists read again, with one call for each 100 mentions the issue has. A chain an earlier daemon stored is read as it stands. An earlier daemon that reads a chain this one stored drops the new fields. The work carries no move of the version: the release's settle does.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issue propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame as the framer handed it back, before its first commit; this commit holds it with the case below folded | `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-27 | Which cases left out are built? One: an issue with more than 100 mentions whose closing pull request is not among the newest 100 | the build would wait for ever for work that is done, which is the harm the issue describes; the framer folded it as S16 | `skills/implement/frame-reading.md` *Each case left out is decided before the build* |
| 2026-12-27 | Which prefix the pull request's title takes: `fix:`. A build that waited for ever for an issue done elsewhere now starts, and its wait is seen. | `git diff --stat origin/release/next`: the hold of a build, its reads of GitHub and the line of the inbox | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
