# Implementation Plan: a merge a limit held goes back to the crafter

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The stored chain that rests on the limit is the fact that tells a held pass from a failed one | A chain can rest on the limit for a stage other than the merge pass. | chosen: the watch asks for a merge of the base only at a cleared head, where the merge pass is the session the chain then owes. The fact is stored today and outlives the daemon (`frame/grounding.md` F2). |
| The watch starts no chain for a merge in conflict while the chain rests on the limit, and the start after the rest forgets the attempt | The merge waits for one more read after the reset. | chosen: the attempt is what produces the defect (F1), and without the first half the chain starts at each read (F3). The read after the reset judges the base, the turn and the person's choice as they then stand. |
| The attempt is forgotten also where that start is refused | The watch asks for the start at each read and is refused each time. | chosen: that is what a refused start does today, it changes nothing in the tree, and the merge goes on once the cause is gone (A13). |
| "Start now" lasts one run more where its run started no session and rested at the end of its route (H2) | Nothing owes the merge at the next read, and a later run passes the limit once. | chosen: the press is the person's word to go on now, and without it the word does nothing (F5). |
| The decision of H2 stands in `apps/desktop/src/daemon/usage-hold.ts` | | chosen: that module decides the hold from values alone, and `apps/desktop/src/daemon/daemon-chain-run.ts` stands 21 lines under its limit (F10). |
| The names and arguments of the units, and how the start tells the bring-up to forget | | left to the build: only the daemon's own modules call them. A chain that rested on the work it is built after may forget too, since it has no attempt at a cleared head. |
| How the paths of H3 are read, before the merge begins or after it | | left to the build: H3 fixes which paths they are. |
| The words of H3 | | left to the build: the prompts of the fix pass and of the build have such a line, and no program reads it. |
| Each further comment or header of a source or test file that says when a merge is tried again, what a limit does to a chain, or how long "Start now" lasts | | left to the build: the proofer reads which ones it rewrote in `trail/phases/phase-1.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A merge of the base that a usage limit held goes back to the crafter by itself once the limit lets the chain go on, or at "Start now", and the pull request says so meanwhile. *Scope* items 1 to 6, H1, H2, H3 and every row of `## Rule changes`. | In `apps/desktop`, the files that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>`, run from the repository's top, prints, each through `node scripts/test-in-electron.mjs`, the built-app files among them under `OWLERY_BACKGROUND=1 pnpm run test:app`, once at the phase's end; and `pnpm run typecheck`. The new cases of A1 to A3, A6 to A10 and A13 stand on a real daemon and real git, with the fake agent and the stand-in for `gh`. The run on the real path starts agents, so the orchestrator takes it: `pnpm --filter @owlery/desktop run role:run:merge`, whose case in `apps/desktop/test/role-session-merge.test.ts` the phase changes so that its chain first rests on a value of the limit the case writes and a raised share lets it go on. A real crafter then makes the merge and a real proofer reads it. | 8b029a867 |

The phase is one crafter's spawn. If it grows, *Scope* item 3 is the part to cut into an issue of its own, since the merge goes back at the reset without it. Item 4 is not cut: without it the merge that goes back can stop the chain (F7).

## Overlap with the release

Read on 2026-12-23, in each item's frame, and #1706 in its issue.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1837 (with #1838) | `docs/architecture.md` and `docs/architecture.ko.md`, neighbouring rules of *Code runs the order, the orchestrator judges*. It changes `apps/desktop/src/daemon/daemon-pull-request.ts`, which this work does not. | #1837 | It is under way. After it the watch reads a pull request whose worktree is gone, and H1 is not said there. |
| #281 (with #283) | the same two documents, in *State lives in three places* | either | The rules do not meet. |
| #1842 (with #1859, #1857) | the same two documents, in *Records are committed to the repository* | either | as above |
| #1542 | the same two documents, in *Records are committed to the repository* | either | as above. It changes the window, and this work changes no file of it. |
| #1861 | the same two documents, in *Overall layout* | either | as above |
| #1706 | the same two documents, another rule of *Code runs the order, the orchestrator judges* | either | It counts a release's work items, which nothing here reads. |

No source file and no test file is expected to be shared with any of them.

## Operational impact

No migration, no environment variable, no dependency, and no change of the protocol or of a stored file. An earlier build that reads the same store keeps its own behaviour.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | Which prefix the pull request's title takes: `fix:`. | A merge that Owlery would hand to its crafter waits for a person, though only a usage limit stopped it. | AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-23 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | Read at the commit that adds the frame. The merge that goes back by itself is A1 to A3, the sentence meanwhile H1, the case and the rule of the document phase 1, and the two docstrings of the issue's comment *Scope* item 5. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
