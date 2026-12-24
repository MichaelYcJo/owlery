# Implementation Plan: a branch's new name reaches the work item's records, or the branch keeps its old one

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Refuse the rename before the branch moves, where its records cannot take the name | A person who wants the branch renamed at once has to mend the cause first | chosen: after a refusal the work item is whole and the same press works once the cause is gone. After a sentence in the window, the person edits a file by hand before a chain declares second records (`frame/grounding.md` F6) |
| Refuse wherever a directory names the branch, in the worktree or at the branch's head, and the worktree gives no single one to write | A branch whose folder is gone for good keeps its name until the folder is back | chosen: it covers a missing folder, a worktree on another branch, a directory taken out with no commit, and two directories, with one rule (F4, F5) |
| Try the write with the file's own text right before git is asked | The file is written once more than needed | chosen: it meets each thing the later write would meet (F10), and no reader sees a difference |
| Take back the change of the route alone where its commit fails | The rule for another edit leaves the change's text in the file until the next try | chosen: nothing another act wrote is lost, and the rename waits for no commit. Three results: the file as the change wrote it goes back whole, the same file with another branch in its row goes back with that branch, and any other text stands |
| Commit the name in the chain after the change of the route, and `routing.md` alone | A history with one commit under the change's subject where both waited | chosen: one commit holds both, and the record of decisions stays the next stage's |
| Stop the chain where the name's commit is refused | A hook that refused for a moment costs a person one start | chosen: #1959 asks for it, and the stop comes before a session is paid for (F14) |
| Keep the name's commit in `apps/desktop/src/daemon/daemon-word.ts` | That file comes near the guide of 800 lines | chosen: it is no new subject, since the file answers for every other try of the same commit, its failed tries and what the lists say of it |
| Refuse a press of "Open pull request" while a name waits, and have the commit tried right after it | A person who pressed at a cleared head pays for one more inspection | chosen: that inspection is owed whichever way the name reaches a commit (F11), and a pull request opened before it would fail its check (F15) |
| The wording of each new sentence | Two sentences differ in their form | left to the build: no program reads them, and H1, H2, H4 and C2 state what each must name |
| Which file holds each new case, C1's outside `apps/desktop/test/chain-pull-request.test.ts` | A case stands where a reader looks later | left to the build: the listing of the files that read a change finds them by their imports |
| How the write-back finds the directory a declaration made, once a rename changed its row | A directory is left behind | left to the build: W3 states the result, and nobody reads the way |
| Each further comment that states a fact of R1 to R4 in other words | A comment tells the next builder an old fact | left to the build: the proofer reads it, in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A rename of a work item's branch is refused, with the branch as it stood, where the records cannot take the new name, and a failed commit of a changed route no longer puts the old name back. *Scope* items 1, 2, 3 and 6; H1, H2; R1, R3 with their rows of `## Rule changes`: both `add` rows and, in the two editions, the row on a failed commit of a changed route | In `apps/desktop`: `pnpm run typecheck`; `node scripts/test-in-electron.mjs test/<file>` for each file of `logic`, `process` and `daemon` that `node scripts/tests-reading.mjs <paths>` lists, and each new or changed daemon file once more with `OWLERY_TEST_SLOW=1`; `OWLERY_BACKGROUND=1 pnpm run test:app` once at the end. From the top: `node scripts/documents-check.mjs`. **The run on the real path** for #1936's two items is N1's, N3's and W1's cases: the running daemon, the window's own messages, real git, a real hook and a real folder that takes no write, with no stand-in. The crafter takes it. `src/shared/` changes in comments alone, which `Check inputs` selects for `screenshots`: the orchestrator runs `pnpm run screenshots` once after the last phase, and no shot is committed | 5ccfadee9 |
| 2 | nothing | A chain that starts while a branch's new name waits commits it before its first stage, or stops and says why it could not, and a press of "Open pull request" opens none until the name is committed. *Scope* items 4, 5 and 6; H3, H4; R2, R4 with their rows of `## Rule changes`: in the two editions, the `change` row of *Records are committed to the repository* and the row on the press | The same commands as phase 1. The press's promise is P1's and P3's cases: the running daemon, the window's own message, real git, a real hook and a bare remote, with a stand-in for `gh` alone, since the refusal comes before `gh` is called. #1959's second item is C1's case, which the issue asks for as a case. It runs on real git and a real hook, with stand-ins for the role sessions and for `gh`. **The run on the real path** for the first item is the orchestrator's, because its last stage spawns an agent. It runs the built app in the background on a temporary repository whose work item's records hold a withheld inspection, so the view offers "New inspection", which starts the chain. Its stages: a `pre-commit` hook that refuses, the rename in the window, and the view that says why the name waits; the press with the hook still there, whose chain stops with C2's sentence and starts no session; the hook taken out and the press again before the pass's next try; the branch's log read once the first role session shows, and that session stopped. It shows the name's commit before the first stage's. Bound: 15 minutes. What bounds it outside the repository: the account's usage limit, which can hold the first session, and Claude Code's start. The name's commit stands before either, so a held session ends the run too | |

Each phase can merge by itself. They stay in one pull request, since both write the same section of `docs/architecture.md` and both concern one row of one file.

## Overlap with the release

Read on 2026-12-24. The rows of #1943 and #1148 stand on their committed frames, and that of #1940 on its frame as it stood uncommitted. The frames of #1941 and #1935 held no scope, so their rows stand on their issues, and the orchestrator reads them again once those frames are committed.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1941, #1942 | The rule for a `routing.md` with a change no commit holds. That item has a judgment of the route that was cut before its commit taken up at the next start. This one commits the file at the top of the chain's turn, before the step is read, so a cut judgment's rows would go into the name's commit. Files: `apps/desktop/src/daemon/daemon-chain-run.ts`, and *Code runs the order, the orchestrator judges* of `docs/architecture.md` in both editions | #1941 | This item then writes the joint case against the rule that stands: a cut judgment of the route with a name that waits goes on with no hand of a person, the judgment is not asked again, and an edit a person made of the file is not overwritten. Where the name's commit would hide the cut judgment from its take-up, the take-up comes first. Phase 1 meets nothing of it |
| #1940 | The top of the chain's turn in `apps/desktop/src/daemon/daemon-chain-run.ts`, 956 lines of the 1,000 a file may hold at the commit read, and *Code runs the order, the orchestrator judges* | #1940 | Its frame states the same order. The turn finishes a kept commit, then commits a change of the route, then the name, so a phase's Status cell still names the commit right before its record's. Phase 2 writes the joint case (C9) and takes the line count it finds |
| #1935, #269 | The daemon's queue of changes, which a rename runs in, and the rename in `apps/desktop/src/daemon/daemon-work-items.ts` if that item touches it | either | This item adds no wait to the rename, and says why in `frame/grounding.md` *Alternatives dropped*. The later one merges the base |
| #1943, #1953 | The act of the press: that item changes what a sending reads before it creates a pull request (`apps/desktop/src/daemon/merged-meanwhile.ts`, `apps/desktop/src/daemon/pull-request-send.ts`), and phase 2 refuses the press before any sending. `apps/desktop/src/daemon/daemon-open-pull-request.ts` is this item's, and that item's frame leaves its statements standing. Both change other paragraphs of *Code runs the order, the orchestrator judges* in both editions | #1943 | Its frame says so too. A press refused here asks GitHub nothing, so none of its counts of calls changes |
| #1148 | None in the code. It has the broad gate run the pull request's check, which reads this frame's `## Rule changes` | either | That check keeps the form this frame writes |

#1952 with #1961, #1938 with #1948, and #1645 meet no file or rule of this work, by their issues' titles and the milestone's description.

## Operational impact

No migration, no new variable, no new dependency and no new field. A window of an earlier build shows the refusals where it shows a refused rename today. The version's move is the settle's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | What the reading of the frame against the issue proposed: 1 proposal, 1 agreed, 0 agreed with a change, 0 rejected. It brought the press of "Open pull request" while a name waits into phase 2. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
