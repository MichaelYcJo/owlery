# Implementation Plan: a delegated merge that did not merge waits for the person (#1641)

## Alternatives considered

Each alternative dropped is a row of `frame/grounding.md` *Alternatives dropped*.

| Approach | Failure scenario | Verdict |
|---|---|---|
| What became of a call is read from the pull request after every call, in the turn of its base, and judged with how the call ended | The read fails too, and the result stays unknown until a later read (M4) | chosen: an end other than 0 does not say GitHub did not merge (`frame/grounding.md` F6), and the read after is the one fact both merges can stand on |
| A call that left the pull request open waits for the person, and Owlery calls again only once the head or the checks change | A fault that would have passed at a second try waits for a press | chosen: the fix is a wait for a person and not a second call. What produces the failure stands outside the repository, on GitHub or between the machine and it (`frame/grounding.md` F3), so no change of a producer is owed, and the tree's rule already asks again only at a new head or new checks. A press of "Merge" asks at once |
| While no read has said what became of a call, no other delegated merge into that base is asked and its work item keeps the base's turn | GitHub answers for others and never for that pull request, and the base's merges stand held with their sentence until the daemon ends or the pull request leaves the store | chosen: a merge asked meanwhile can land on a tip the first call is about to move (`docs/aicd.md` *What holds for every workflow* 7). Each held pull request says why, and a person's press is not held |
| The release's merge takes the same judgment as the watch's | A fault in the one function reaches both merges | chosen: the release's row says something false of an open pull request today (`frame/grounding.md` F4), and two sentences for one call would drift |
| The structure kept: the watch's merge stays a method of the subject in `daemon-pull-request.ts`, and the new judgment is called from it. Against it, the watch's merge moved whole into a module of its own | Kept: the file stands close under its limit (`frame/grounding.md` F10) and the build must hold it there. Moved: a change of this size to a method that reads the subject's state by many names, in a work item about another matter, with every case of the watch's merge at stake | chosen: kept. The premise is that the new judgment needs none of the subject's state, checked in `apps/desktop/src/daemon/daemon-pull-request.ts`: after the call the method uses the call's end, the client for `gh`, the pull request's address and its own memory of merges asked |
| The hold on a base's merges stands in `merge-turns.ts` | The file gains a second thing to hold | chosen: that file's subject is that the daemon's merges into one base go one at a time so the next reads the tip after the one before, and this hold is the same promise for a call whose end is not read |
| `personHold` on the pull request, with the values `call` and `base` (H1) | A later hold that is the person's needs a third value | chosen: the line and the notification say which of the two it is, and the field stands beside `changesHold` and `releaseHold`, which a read sets the same way |
| Row 15 of `lineState` gives `changes` or `merge` (H2) | A reader of the rule must read one row for two names | chosen: the rows after it keep their numbers, which the files `frame/grounding.md` F11 names cite |
| The hold of M2 keeps the opening "Owlery's merge did not go through:" and `gh`'s first line | The opening says nothing of GitHub where the call never reached it | chosen: it is true of each such call once the read after says "open", and the cases of the release's close and settle that pin it keep holding the same fact |
| Which lines leave `apps/desktop/src/daemon/daemon-pull-request.ts` so that it stays within the limit of 1,000 lines that `scripts/file-sizes.mjs` holds | none | left to the build: no reader stands on which lines move, and the check holds the limit |
| A further place that states a fact of `frame/design.md` *Statements of a rewritten fact* and that the searches there did not print, outside the policy root | none | left to the build: the proofer of the phase's round reads which places the build rewrote, in `trail/phases/phase-N.md` under `## What this phase found` |
| The name of the view the screenshot run adds for M13 | none | left to the build: the orchestrator opens the shots the work item commits, and reads the view's name in `trail/phases/phase-4.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Owlery reads the pull request after each merge it asked for, and says what that read found: merged, not merged with `gh`'s line and the required checks that are missing, still open after GitHub took the call, or not known yet. *Scope* items 1 and 2, M1 to M4, M7, M8, M15, M16. H1 with the value `call`, H3. R1, R3, and the items of `## Rule changes` for `docs/architecture.md` and its Korean edition. | `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs <files>`, the files being those `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the change, of the layers `logic`, `process` and `daemon`. On the real path, for M3, the crafter's run: with the person's `gh`, in its clone, the branch's own read of the rules of this repository's release branch, writing nothing on GitHub, recorded with the required checks it names. The call that GitHub itself refuses, for M1, M2, M4, M7 and M8, is Q1; no run is given to the orchestrator | 35aa1cdba |
| 2 | H3 | While Owlery has not read what became of a merge, it asks no other merge the person gave it into that base, and the pull requests that wait say so. *Scope* item 3, M5, M6. | The same three commands. M5's case starts a daemon with two work items of one base and the suite's stand-in for `gh`; with GitHub itself it is Q1 | 4d9ba9288 |
| 3 | H1 | A work item whose merge is left to the person waits under "Needs you" in the line's state the daemon sends. *Scope* item 4, M9, M10, M14. H1 with the value `base`, H2. R2, and the items of `## Rule changes` for `docs/product.md` and its Korean edition. | The same three commands. On the real path, M10 and M14 are cases that run the daemon's own rule over a work item as the lists carry it; M9's case starts a daemon over real git with a base that conflicts | |
| 4 | H1, H2 | The window says on the line why the merge is the person's, raises one notification for it, and the screenshot run shows both. *Scope* items 5 and 6, M11 to M13, `user-flow.md`, and the items of `## Rule changes` for `docs/design.md` and its Korean edition. | The same three commands, with the files of the layer `app` the change reads, and `pnpm --filter @owlery/desktop run screenshots` for the views the phase adds. On the real path, the built-app case of M11 starts the built app and its daemon; the refusal comes from the suite's stand-in for `gh`, and with GitHub itself it is Q1 | |

## Overlap with the release

Read on 2026-12-25. The frames of #927, #1248, #1266, #1987 and #879 with #1681 stood as skeletons or not at all, so their rows stand on their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1266 | The notifications of a work item: this work adds a kind to those the window's page raises (`apps/desktop/src/renderer/view/notifications.ts`), and #1266 carries the page's kinds to a person with no window connected | #1641 | #1266 reads the kinds that stand when it builds, so it carries this one with the others, and this work adds nothing for the case with no window. Where #1266 merges first, this work adds its kind to what #1266 built, in phase 4 |
| #2004 | `docs/design.md` and its Korean edition, each in a place of its own, and the entry `screenshots` of `Check inputs` in `agentory/config.json` where both add a scene file | #2004 | Its frame holds one phase in the window alone, so it is likely cleared first |
| #1258 and #1094, of the release before | `apps/desktop/src/renderer/view/line.ts` with #1258, `apps/desktop/src/shared/protocol-work-item.ts` and `docs/product.md` with #1094, and `docs/architecture.md` with both, each in a place of its own. Both add a way for work to wait, and neither adds a row to `lineState` or a field to the pull request, as `git diff --stat` of their branches against the release branch showed | #1258 and #1094 | `routing.md` has this work merge after the release that carries them is tagged, and this work's build takes them by merging the base |
| #927, #1248, #1987, #879 with #1681 | Their issues name no file and no rule of this work. `unverified` until their frames stand; the orchestrator's reading of those frames answers it | none stated | A later frame that changes `lineState` or the line's words meets H2, and the item that merges second merges the base |

#1696 and #705 are in the tree this frame read. #705 gave the last look and the call one turn of the worktree, which the read after stands outside. #1696 gave the release's merge a read of what the base's commits change, before the call, which this work leaves as it is.

## Operational impact

No migration, no new environment variable and no new dependency. The lists gain one optional field of a pull request and one value of a line's row (`frame/design.md` H1, H2); a window or a daemon of an earlier build reads neither and draws the line as before. Owlery makes one more read of a pull request after each merge it asked for that did not end with 0. This pull request carries no version move.

The work falls into two parts that can merge on their own: phases 1 and 2, which change what the daemon reads and says, and phases 3 and 4, which make the line wait and stand on H1.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | What the reading of the frame against the issue proposed: nothing. The issue states no *Done when*, so the frame set four results, which hold its three parts and its comment. Q1 keeps its default, the owner's use, since no agent opens a pull request GitHub must refuse. The build starts on the base as it stands, in two parts, and merges after the tag v0.20.0. Its parts 1 and 2 of *What the daemon could do beyond the issue* meet a condition and became an issue; the other three are lines of #2006 | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `feat:` | The line waits for the person and names the check GitHub missed, which the app does not do today | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
