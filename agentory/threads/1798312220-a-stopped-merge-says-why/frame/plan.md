# Implementation Plan: 1798312220-a-stopped-merge-says-why

## Alternatives considered

Each alternative dropped is a row of `frame/grounding.md` *Alternatives dropped*.

| Approach | Failure scenario | Verdict |
|---|---|---|
| Each place that answers without a merge says whether the person ends the hold, by the one rule of *Scope* item 1 | A hold added later forgets the mark | chosen: the producer is that the answer does not say it (`frame/grounding.md` F1), and the reason is known there. The answer's type can ask each new hold for its mark |
| `personHold` kept as the field, with more values, against a new structure that holds the hold's kind, sentence and end together | Kept: the sentence and the value are two fields that a write must set together. Replaced: every reader and every stored pull request of an earlier build is read twice | chosen: kept. The premise, checked in `apps/desktop/src/shared/merge-left.ts` and `apps/desktop/src/shared/line-state.ts`, is that an unknown value reads as no hold and that the line's rule names no value |
| A step left for the person moves the line where it holds a delegated merge | A work item whose stage left a routine step now waits under "Needs you" after its inspection | chosen: the merge waits for that mark and for nothing else, and the person has to know |
| The hold is marked only once the inspection is cleared, for the reasons H1 says | A draft is not told while the work still runs | chosen: until then the merge waits for the work and not for the person |
| A standing hold is told once, whatever the head | A person who leaves a draft for a week is not reminded | chosen: a push each hour would tell the same draft each hour. The line keeps waiting |
| The waits the daemon knows are said as it makes its lists | A stored sentence stands behind the one shown | chosen: `frame/grounding.md` F4, and one hold is said so already |
| Reads of a merge that have failed for an hour leave it to the person, decided on time and never on a program's words | An outage of more than an hour tells each work item whose merge waits, for a cause that passes | chosen: the daemon cannot tell a cause that lasts from one that passes, and a merge that cannot be read for that long stands as still as a draft. An hour outlasts a spent rate of calls (`frame/grounding.md` F14), and what it costs where the cause passes is one notification that is true |
| The read of the queue is made only while GitHub took a merge and the pull request still reads open | One call more at each such read, of the 5,000 points an hour GitHub gives a login's GraphQL | chosen: no other field tells a queue that holds from one that let go (F5, F6) |
| A release's stop is told by its kind and place | Two reasons of one kind at one head are told once, as a draft that then has another base | chosen: F8. The dialog's sentence says the newer one |
| A release's stop goes through the one rule of notifications, with a target of its own | An earlier window opens itself and no dialog | chosen: `docs/architecture.md` *Screen framework: Electron* has one rule for the window and the daemon |
| A new reason takes the row `merge` of the line's rule, with no row of its own | One row stands for many reasons | chosen: the row's words already come from the value |
| A build that waits for the work item reads its line as it stands without a hold that carries #2017's `heldForPerson` | Two lines stand under "Needs you" for one act | chosen: the build then reads as it did before this work. Read by the work item's own line instead, a build behind a draft would go from "Needs you" to "Working" |
| Which lines leave `apps/desktop/src/daemon/daemon-pull-request.ts` so that it stays within the limit | none | left to the build: no reader stands on which lines move, and `scripts/file-sizes.mjs` holds the limit |
| How the first read that found a check unlisted is kept until the second | none | left to the build: nothing outside the daemon's process reads it, and a restart that starts the time again only tells later |
| The text of each sentence under the pull request, beyond what H2 asks of it | none | left to the build: no program reads it, and H1 and H3 hold the words the line and the notification say |
| A further place that states a fact of `frame/design.md` *Statements of a rewritten fact* and that the searches there did not print | none | left to the build: the proofer of the phase's round reads which places the build rewrote, in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and `node scripts/test-in-electron.mjs <files>` in `apps/desktop`, the files being those `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. Each phase is one crafter's spawn.

No phase gives a run to the orchestrator. A merge that GitHub itself holds for each reason needs a repository where a merge Owlery makes harms nobody, and no such repository stands in reach of the run. The cases take GitHub's answers through the suite's stand-in for `gh`. The runs of the crafter's named below read GitHub and write nothing there.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A merge given to Owlery that waits for a draft, another base, a base Owlery cannot follow, no way to merge, a worktree that is gone or a step puts the line under "Needs you" and tells the person once. *Scope* item 1, the values `step`, `into`, `draft`, `local`, `method` and `folder` of H1, S1 to S4, S19, S20. The first row of `## Rule changes`. R1. | The narrow runs, with a daemon over real git for `folder`, `local` and a step marked done. On the real path, the crafter's run: from its clone, the branch's own reads of an open pull request of this repository into its default branch, given to the branch's judgment as a merge the person chose into another base, which answers `into` and asks no merge | 7393c81c8 |
| 2 | H1 | Wherever Owlery does not make a merge it was given, the pull request says what it waits for: the chain, the route's commit, a branch or records that are gone, a read that failed. Where such reads fail for an hour, the person is told. *Scope* item 2, H2, H7, the values `branch`, `record` and `unread`, S6 to S9, S21. The second row of `## Rule changes`. R2. | The narrow runs. On the real path: a daemon over a real clone and worktree for each of S6 to S9, the branch renamed and the directory moved with git itself, a key `Test runner` that does not read committed to the base for S21, with the wait between reads shortened by the daemon's option, and the chain and the route's commit the daemon's own | eb81b503b |
| 3 | H1, H2 | A pull request at another commit, a second pull request of the branch, a check that will not judge and a merge queue that let the pull request go each wait for the person. *Scope* item 3 and the rest of item 1, the values `head`, `several`, `check` and `queue`, S5, S10, S11. The third row of `## Rule changes`. R3. | The narrow runs, with a daemon over a real bare remote for S5 and `head`. On the real path, the crafter's run: the branch's own read of the queue, of an open pull request of this repository, which answers that no queue holds it | 86fbad544 |
| 4 | H1, H7 | A release whose close stopped for the person carries which kind of stop it is. *Scope* item 4, H3, S12 to S14, S22 but for its notification, and S19 for the store. | The narrow runs. On the real path: the close run by a daemon over a real clone and a bare remote for the kinds `settle` and `tag`, whose reasons stand in git alone | |
| 5 | H3 | A release that stops is told once, with a window or without one, and the click opens its dialog. *Scope* item 5, H4 to H6, S15 to S19, the notification of S22, `user-flow.md`. The last two rows of `## Rule changes`. R4. | The narrow runs, the files of the layer `app` among them. On the real path: the built app and its daemon, with a release stored as stopped, for S15 and S17, and the app quit and started again beside its living daemon for S16. That macOS shows the notification needs a signed app with the person's permission, which the build's machine lacks; #1266's work item has the same limit, and this work changes nothing between the daemon and macOS | |

Phases 1 to 3 are the work item's side and phases 4 and 5 the release's. Where the work is cut, the first three merge alone, and the last two follow as a pull request of their own.

`pnpm --filter @owlery/desktop run screenshots` runs once in the work item, since its diff touches `apps/desktop/src/shared/` and `apps/desktop/src/renderer/`. No view changes its form, so no scene is added and no shot is owed.

## Overlap with the release

Read on 2026-12-27, from the other items' worktrees, where the frames of items 2 to 7 stood uncommitted, and from their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2017 (item 2) | `apps/desktop/src/shared/line-state.ts`, the rule "A work item's line takes one state by one rule" of `docs/product.md` and its Korean edition, and the judgments that set `heldForPerson`: `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/chain/says.ts`, `apps/desktop/src/daemon/base-bring-up.ts`, `apps/desktop/src/daemon/daemon-bring-up.ts` and `apps/desktop/src/daemon/daemon-pull-request.ts` | #2017, which merged as `3850af65d` | This work adds no row and rewrites its clauses of the rule on the text that stands. Where the two marks of a hold meet is `frame/design.md` *Data & interfaces* |
| #1744, #2010 (item 3) | `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/daemon-release-settle.ts` and the rule on a release's close in `docs/architecture.md` | either | It changes what those files read, and phase 4 marks what they then say. Where it merges first, a new reason to keep a directory falls under `settle` with no work |
| #2021, #2022 (item 4) | No file of the judgment. It keeps more steps in `decisions.md`, and phase 1 has a step that holds a delegated merge move the line | either | Each holds alone. Together a kept step is also told |
| #2013 (item 5) | `apps/desktop/src/renderer/view/decisions.ts` and `docs/product.md`, for a merged work item's steps | either | It speaks of a merged pull request and this work of an open one |
| #2044, #2053 (item 6) | The view's pull request section, in which this work adds sentences to a place that stands | this work | That item's frame asks for it, since it retakes screenshots of the section |
| #2054, #2055, #2050 (item 7) | The start of a chain, which phase 2 only reads | either | No unit is changed by both |

#2015 (item 8) meets this work only in what it leaves as steps that file issues, which hold no merge. Of the milestone's issues without a work item, #2049 (the daemon's life after the last agent), #2064 (the direct route's pull request), #1937 (a branch renamed in a terminal, which would end the hold `branch`) and #2065 (a settle's signature) each stand on what this work says and take nothing from it.

## Operational impact

No migration, no new dependency and no new environment variable. A pull request and a release stored by an earlier build read as today, and an earlier build that reads this one's store reads past the fields it does not know. After the update a merge that already waited for a reason of H1 is told once, at the first read, and one that cannot be read after an hour of failed reads. The version's move is the settle's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame as the framer first handed it back, before its first commit; this commit holds it with the fold of the row below | "`skills/implement/frame-reading.md` *The frame is read against the issue at the spawn*" |
| 2026-12-27 | Which cases left out are built? One: a read that fails at every try for a cause the person can mend, such as `gh` signed out | the harm of #2016 comes in it whole; the framer folded it as the hold `unread`, S21 and S22, decided by a count of failed reads and not by a program's words | "`skills/implement/frame-reading.md` *Each case left out is decided before the build*" |
| 2026-12-28 | The work merges as two pull requests, cut after phase 3. The first closes `#996` and refers to `#2016`, and the second closes `#2016` | Phases 1 to 3 are the work item's side and deliver #996 whole. Five other work items of the release wait for them, and the release's side stands on H3 alone | `CLAUDE.md` *Work items across sessions and machines*, a unit of work stays small enough to finish |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. A merge given to Owlery could stand still for a reason only the person could end, and the line said nothing of it | `git diff --stat origin/release/next`: the watch of a work item's merge, the line's words and the notification, and the documents that state them | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
| 2026-12-28 | What do the lists carry while a change of the route waits and Owlery cannot commit it (finding 2 of round 1)? The stored `folder` or `branch`, and otherwise, where a try was refused, a hold of its own, `route`, told once and again only for another reason. S7, H1, H2 and *Scope* item 1 state it | *Scope* item 1 makes a hold the person's where no act of Owlery ends it, and a refused commit is refused again until the person puts right what refuses it. A wait for a session or the chain ends by itself and keeps its sentence | `frame/design.md` *Scope* item 1, and #2016's first *Done when* item |
| 2026-12-28 | Whose is a workflow run that waits for an approval (finding 7 of round 1)? The person's, as `check`, where GitHub gives `action_required`. The status `waiting` stays as it was, a row of *Cases left out* | GitHub gives `waiting` to a run that waits out a timer too, which ends by itself | the same |
