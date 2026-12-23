# Implementation Plan: a closing release waits for work the person kept

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The close reads the routings that are the work's: those that name its branch, and where none at the head does, those its own commits added (H1) | A branch cut from another's unmerged work and with no routing of its own waits for the person where that routing keeps the merge. | chosen: what the branch's commits added is the fact that tells kept work from work with no routing yet, whatever name stands in it and whether or not the worktree stands. The scenario waits and is named, and ends when the work commits its own routing. |
| The worktree's routing counts beside the committed one | A hand edit that is not committed holds a release. | chosen: the issue asks for it, and a release that waited can go on, while one that shipped cannot be taken back. |
| The settle's closed pull request lifts the hold by what the settle would bring, in every state of the release (H2) | In an `open` release a person closes a settle that the close does not need, while other work is open, and delegated merges go on waiting. | chosen: it is the rule a `closing` release already has and the one the held work item's sentence tells the person. It asks neither the release's state nor whether the close is owed, and adds no exception. `frame/questions.md` Q1 offers the other answer. |
| A read of the newest tag that fails throws | The window's own settle dialog shows git's words where it listed too much. | chosen: "no tag" and "not read" were one answer, and the wrong one starts a settle over an earlier release's records. |
| The watch's `gh` runs in the repository's folder where the worktree's is gone | A read that never ran before now reaches the steps after it. | chosen: it changes what makes the store stale. The merge and the rewrite of the body still ask for the worktree's directory and find none, so neither runs. |
| #1838 is taken as the first phase | The pull request holds a move of cases beside the change. | chosen: the move stands in a commit of its own that changes no assertion, and A1 to A6 land in the file it makes. |
| The unit names and arguments of `apps/desktop/src/daemon/release-left-out.ts`, and the order in which it reads | | left to the build: the close alone calls it in this work, and H1 fixes the answer. |
| Whether the watch picks the folder at each call or in one place, and which of its calls for such a work item beside the pull request's own read run there | | left to the build: A14 and A15 fix what the store holds, and a call that still fails keeps its sentence as today. |
| How the read of the tag tells "none" from a failure | | left to the build: A12 fixes both answers. |
| Which of the moved helpers stand in `apps/desktop/test/release-settle-world.ts` and which stay with their one file | | left to the build: only the two test files read them. |
| Each further comment, docstring or header that states what this work changes, such as those on `HeldItem.keepsMerge`, on `liftsHold`, on the closing release in `apps/desktop/src/daemon/daemon-release-settle.ts` and in the headers of the test files | | left to the build: the proofer reads which ones it rewrote in `trail/phases/phase-N.md` under `## What this phase found`. |
| A state of the branch that A1 to A8 do not name | | left to the build: H1 answers each, and where it cannot be read the close waits, so no reader meets a second answer. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The cases on which delegated work a closing release waits for stand in a test file of their own, and each case runs as before. *Scope* item 1, and the `check:` line under `## Rule changes`. | In `apps/desktop`, `node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts test/daemon-release-left-out.test.ts`: the names of the cases in both files together are those of the one file before the move. The other files that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>`, run from the repository's top, prints. `pnpm run typecheck`. | 8d8de06c3 |
| 2 | nothing | A closing release waits for work whose merge the person kept, also after a rename whose new name is not committed. *Scope* item 2, the first row of `## Rule changes`, and H1. | The files `tests-reading.mjs` prints for the phase's paths, each through `node scripts/test-in-electron.mjs` in `apps/desktop`, the built-app files among them under `OWLERY_BACKGROUND=1 pnpm run test:app`, once at the phase's end, and `pnpm run typecheck`. The issue's first *Done when* item is A1's case: the daemon's own rename and close, real git and a real hook. GitHub is a stand-in there, and the run on GitHub is `frame/questions.md` Q2. | 25ae8ffd4 |
| 3 | nothing | No failed read ends a hold, and the close does not call a closed pull request open. *Scope* items 3, 4 and 5, the other rows of `## Rule changes`, and H2. First, H1's second sentence read in the worktree too (A17), which phase 2 built for the branch's head alone. | The same suites for the phase's paths. The issue's second item is the daemon cases of A9, A10 and A12 with a `git` that refuses the call. Its third is `git grep -n '#1837' -- docs/architecture.md docs/architecture.ko.md`, which prints nothing at the phase's close. Its fourth is A14's cases, and one run on the real path: a daemon with the person's own `gh`, in a scratch folder, on a clone of this repository whose work item stores a pull request that GitHub reads closed without a merge, as open, and whose worktree's folder is gone. The store then reads it closed. That run only reads GitHub. | 83236e0e3 |

Each phase is one crafter's spawn, and the work is one pull request, so nothing is cut out of it. Phase 1 changes no line under `src`. If the work grows, phases 1 and 2 merge first as one pull request, since the shipped release is the defect that cannot be taken back.

## Overlap with the release

Read on 2026-12-23. The frames of #281, #1542 and #1842 stood on their branches. #1861 was read by its issue.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #281 (with #283) | `docs/architecture.md` and `docs/architecture.ko.md`, in other sections: it changes *State lives in three places*. It rewrites `apps/desktop/src/daemon/releases.ts`, which this work reads through and does not change. | #1837 | The sections do not meet, and this is the smaller diff. |
| #1542 | `docs/architecture.md` and its edition, in one shared paragraph, the one on the read of a pull request's checks. It changes the window, and no source file is shared. | either | The later one keeps the words of both. |
| #1842 (with #1859, #1857) | `docs/architecture.md` and its edition, in other sections. Its frame changes no source file this work names. | either | No rule of one reads the other's. |
| #1738, later | `docs/architecture.md`, a neighbouring paragraph of the same section. Its code is the merge pass and the bring-up. `apps/desktop/src/daemon/daemon-pull-request.ts` may be shared, and stands 43 lines under the limit (`frame/grounding.md` F9). | #1837 | It stands on nothing of H1 or H2. It takes from *Scope* item 5 that a pull request is still read where the worktree is gone, so its new sentence must hold there too. |
| #1706, later | The same section of the document. Its code is the count of a release's work items. | #1837 | It needs an archived work item's directory at its branch's head with no worktree, which H1's second sentence finds, also for a branch renamed before the archive. It can take the finding from `apps/desktop/src/daemon/release-left-out.ts` and keep the merge's judgment out. |

#1861 changes a pane's terminal and does not meet this work.

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol or of a stored file. An earlier build that reads the same `releases.json` keeps its own rules. A release whose hold a failed read already lifted stays lifted until its hold begins again.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | Which prefix the pull request's title takes: `fix:`. | The issue reports a release that ships without work, a hold that a failed read lifts, and a sentence that is false. The move of the cases serves the fix. | `skills/commit-pr-convention/SKILL.md` |
| 2026-12-23 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | Read at the commit that adds the frame. The four *Done when* items of #1837 are held by A1, by A9 to A12, by the search of phase 3, and by A14; #1838 by phase 1. Both rows of `frame/questions.md` go on with their defaults. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-23 | Does the close wait in the two states phase 2 found that H1 let ship? In one: a routing nobody committed, under another name, is read in the worktree as it is at the head (A17). The other stays outside and H1 names it: the release already holds the directory, a rename's commit was refused, and the worktree does not show the routing. | A release cannot be taken back and a wait can, so the state a second read closes is closed. For the other, the branch holds no trace that the directory is its own, and a rule that counted what the release holds would make the close wait for released work whose branch is gone. | `frame/design.md` H1; `docs/architecture.md` on what a closing release waits for |
