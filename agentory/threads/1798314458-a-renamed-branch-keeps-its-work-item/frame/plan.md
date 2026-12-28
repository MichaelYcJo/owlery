# Implementation Plan: 1798314458-a-renamed-branch-keeps-its-work-item

## Alternatives considered

Each alternative dropped is a row of `frame/grounding.md` *Alternatives dropped*.

| Approach | Failure scenario | Verdict |
|---|---|---|
| A rename is told by the line git logs for it, read from the log of the worktree's `HEAD` and the logs of the local branches, and followed name by name in each log's own order | A log that git was told not to keep, or whose lines have expired, tells of none, and S10's sentence stands | chosen: git writes the fact itself, for a rename from any folder and while no daemon ran (`frame/grounding.md` F2, F3) |
| A followed work item is told by no message; where the log does not say, the window tells the person what brings it back | A person who does not open the work item sees only its new name | chosen: the issue takes either way, and the new name is what the person typed |
| The row of `routing.md` is written first and the store last, in one step of the daemon's thread, and a worktree whose row already names the new branch counts as written | The daemon ends between the two, and the next one finds the row written | chosen: the look finds the same line again, so each half can be done again |
| The follow waits while the chain runs, and while a rebase, a merge, a cherry-pick, a revert or a `git am` is under way in the worktree | The work item stands without its branch for that long | chosen: a chain finds the records by the old name (F9), and the row could not be committed then |
| Whether Owlery made the branch stays as it was | A delete removes a branch the person named | chosen: it is the same branch, and the delete's dialog names what it removes |
| The structure that finds the records by the branch's name is kept | A rename whose row cannot be written is not followed | chosen: kept. The premise, checked in `apps/desktop/src/daemon/decision-record.ts`, is that the row is one line of one file, which the daemon already rewrites |
| The commit of the new name is made over a cleared inspection too, and lapses it | The person pays for another inspection after a rename in a terminal | chosen: without the commit, the head's records name no branch of the clone, and a merge finds none. It is a row of `frame/design.md` *Cases left out* |
| The sentence of a gone branch comes from the daemon whole | An earlier window shows none | chosen: only the daemon holds the reason, and a window that composed it would need each part as a field |
| The full text of the sentences, beyond what S10 and S11 ask of them | none | left to the build: no program reads them, and S10 holds the command a person runs |
| The words of a refusal that `apps/desktop/src/daemon/renamed-routing.ts` gives a rename in the window, which say that the branch keeps its name, and how the follow says the same reason of a branch git already renamed | none | left to the build: S8 and S11 hold what each says, and the window's own refusals keep their cases |
| How the look asks git for the two kinds of log, and in how many processes | none | left to the build: S12 holds when it asks at all |
| A further place that states a fact of `frame/design.md` *Statements of a rewritten fact* and that the searches there did not print, outside the policy root | A comment that says the old fact | left to the build: the proofer reads which places the build rewrote, in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

The narrow runs of a phase are, in `apps/desktop`, `pnpm run typecheck` and `node scripts/test-in-electron.mjs <files>`, the files being those `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints at the top, with `OWLERY_BACKGROUND=1 pnpm run test:app` for those of the layer `app`; and `node scripts/documents-check.mjs` at the top. The suites the changes fall in are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

No phase gives a run to the orchestrator: git, the daemon and the built app stand on the build's machine, and nothing here starts an agent.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A work item whose branch a person renames in a terminal goes on under the new name, with its records and its pull request. *Scope* items 1 to 4, S1 to S9, S12 but for the sentence, S13, H2, R1, R2, and the second and third rows of `## Rule changes`, with the first half of the first row | The narrow runs. On the real path, the issue's *Done when*: a case of the layer `daemon` in which a daemon over a real repository and worktree lists the new name after `git branch -m` typed in that worktree, and `git log` of the branch holds the commit of the row | cca128c42 |
| 2 | H2 | Where a gone branch cannot be followed, the work item's view says why and what brings it back. *Scope* item 5, S10, S11, the rest of S12, S14, H1, the rest of the first row of `## Rule changes` and its last row, and `user-flow.md` | The narrow runs. On the real path, the crafter's run: the built app with its own daemon and a real worktree, `git switch -c` and `git branch -D` typed there, the sentence read in the view, then the sentence's command typed there and the sentence gone | 66cd045f1 |

Phase 1 closes the issue by itself, and phase 2 can follow as a pull request of its own where the work is cut.

`pnpm --filter @owlery/desktop run screenshots` runs once in the work item, since phase 2 touches `apps/desktop/src/shared/` and `apps/desktop/src/renderer/`. The sentence takes the form of one that stands, so no scene is added and no shot is owed.

## Overlap with the release

Read on 2026-12-27 from the issues and from the frames in the other items' worktrees. The frames of #583 with #2065 (item 10) had not been begun, and those of #2019 with #2066 (item 9), #2011 with #2012 (item 11) and #2036 (item 13) were being written.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2016, #996 (item 1) | The watch's judgment of a delegated merge in `apps/desktop/src/daemon/daemon-pull-request.ts`: its S8 and its hold `branch` tell the person that a branch is gone "or was renamed outside Owlery", and S9 here has a renamed one followed before that hold | #2016 | Its frame is committed and this work's is not. Phase 1 then puts the look before a hold that stands, and has that item's case of a renamed branch take a branch that is gone, in rounds this work spends anyway. Should this work be cleared first, it merges, and that case is written so there |
| #2054, #2055, #2050 (item 7) | Its frame names neither `apps/desktop/src/daemon/renamed-routing.ts` nor the stored branch. It refuses a start over loose records a stage writes whole, and `routing.md`, which this work leaves loose until its commit, is none of them. It changes what a read of the records gives, which this work reads by the new name | either | No unit and no sentence is changed by both |
| #2013 (item 5) | `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/shared/protocol-work-item.ts` and `apps/desktop/src/renderer/view/decisions.ts`, each with an addition of its own. It reads how far a merged work item's branch goes, which a followed branch keeps | either | The later one takes the base |
| #2017 (item 2) | `apps/desktop/src/shared/protocol-work-item.ts` and `apps/desktop/src/daemon/daemon-pull-request.ts`, in other units | either | The same |
| #2015's second part (item 8) | `apps/desktop/src/renderer/view/decisions.ts`, in other units | either | The same |
| #583, #2065 (item 10) | #583 asks that a `git log` the daemon parses not change under the person's configuration. This work adds one | either | S13 holds the new call to that rule, so a check of the class that #583 may add finds it kept |

No meeting was found with #1744 and #2010 (item 3), #2021 and #2022 (item 4) or #2044 and #2053 (item 6). Of the milestone's other issues, #2049 (the daemon's life after the last agent) decides how long the watch of S9 runs with no window, and takes nothing from this work.

## Operational impact

No migration, no new dependency, no new environment variable and no change of a stored form. After the update, a work item whose branch was renamed before it is followed at the first read, where git's log still holds the line, and the daemon then makes one commit of its `routing.md` on that branch. The release's version move is the settle's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issue propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | "`skills/implement/frame-reading.md` *The frame is read against the issue at the spawn*" |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. The issue reports a work item that loses its branch, its commits and its pull request after a rename in a terminal, and the work repairs that. It adds no surface and no setting | issue #1937; the orchestrator's instruction of this date | the frame's *Scope* |
| 2026-12-28 | F5 of `frame/grounding.md`, and *Scope*'s sentence that cites it, hold on a condition they do not state. The upstream does move with a branch renamed by `git branch -m`, but an upstream of another name was taken only where its remote-tracking branch holds the work item's `routing.md`. Without records, or without an upstream, a push after the rename made a second branch. The build now reads the names the branch bore before, too, and goes on with the remote's branch of such a name where this clone pushed the branch there and one open pull request stands on it | finding 1 of `trail/rounds/round-1.md`; the cases "of a branch renamed in git after it was pushed" of `apps/desktop/test/hand-push.test.ts` | `docs/architecture.md`, the rule of the branch a push goes to |
| 2026-12-28 | Units the frame does not name were built in the fix pass over round 1 with no fold of a framer: `namesBefore` and `holds` in `renamed-branch.ts`, `recordsTell` in `renamed-routing.ts`, `boreOn`, `BranchRefs.bore` and `earlierOf` in `pull-request-find.ts` | the orchestrator took the direction of findings 1 and 2 and gave leave to write S2 and S6 anew | `trail/rounds/round-1.md` findings 1 and 2 |
| 2026-12-28 | An earlier name counts for a push only where this clone pushed the branch there while the branch bore the name, and the remote's branch still holds that push. A push made from another clone, or whose line git's log no longer holds, does not tell, and the push then goes to the new name: a branch too many on the remote is the smaller harm than a commit on another person's branch. The time comes from the branch's own log, so a push of an earlier branch of the same name does not count. The units are `Borne` and `pushedWhile` in `renamed-branch.ts`, built with no fold | the orchestrator's instruction over finding 1 of `trail/rounds/round-2.md` | `docs/architecture.md`, the rule of the branch a push goes to |
| 2026-12-28 | Four grounds on which the inspector would have withheld at `77e2f8c1e`, all taken, and answered by `cea3b7df3`. (1) A push after the rename took another person's branch of the new name, which this clone had fetched, for its own, and left the pull request behind: `boreOn` now asks for a push of this clone to that name since the rename. (2) The changelog said of every push what holds for the Changes tab alone. (3) Three texts said a change of `routing.md` that nobody committed always holds the follow back, or stays as it was, though Owlery's own owed commit takes the file whole. (4) Two comments of `daemon-branch-follow.ts` said git is asked no more after two looks that found no line, where the last of two looks decides, and `docs/architecture.md` said it too. The box `new` of `user-flow.md` now says that only a work item with records gets the commit | the orchestrator's instruction over the inspector's draft; the case "goes on to the old name where the remote's branch of the new name is another person's" of `apps/desktop/test/hand-push.test.ts` | `docs/architecture.md`, the rule of the branch a push goes to and the rule of the follow |
