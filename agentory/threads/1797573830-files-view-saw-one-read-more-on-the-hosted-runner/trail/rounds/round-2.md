# Review round 2: 1797573830-files-view-saw-one-read-more-on-the-hosted-runner

```iadd
target: a215cf898, fixes b5032dc87..a215cf898
```

This is a verifying round. It reviews the branch's own commits after round 1's record, `43048967a`, `b9b2654fc`, `fafb4dd77` and `c41f1a5d3`, and the merge `a215cf898` of the release branch. The merge's resolution changes nothing: `git show --ignore-submodules=none a215cf898` prints no diff of a resolution. What the merge brought in, #1518's `gh` stand-in lock and the version move, is other work's text, and this round reviews none of it. It holds this work item's diff and records against the merged tree.

Carried from round 1 as coordinates, not re-established: the daemon's timed read of every branch every 3000 ms (`apps/desktop/src/daemon/daemon-reads.ts:162`, G4 of `frame/design.md`). Re-read at the target: `apps/desktop/src/renderer/sidebar.ts:174`, where a press of the line of the work item already in view opens nothing, and `apps/desktop/src/renderer/work-item-view.ts:220`, where the Files tab draws only while it is in front. Every verdict below was reached at `a215cf898`.

## Findings

No finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the setup of `apps/desktop/test/files-view.test.ts` now wraps the page's `send` at line 166, before it opens the shown work item's view at line 169 and waits for the inspection sheet's tab at line 170. So the first case's `sent()` line at 185 counts every read from the view's first opening on, as at the base. The round re-ran round 1's `evidence: executed` line at the target (executed, *Probes*). The same break, an `else` after line 220 of `work-item-view.ts` that sends one `readFolder` of the worktree's top the first time each view is drawn, now fails the first case at line 185 with `expected { readFolder: 1, readWorktreeFile: +0 } to deeply equal { Object (readFolder, readWorktreeFile) }`. At round 1's target the same break passed the case. The fix moves an order in the setup and replaces no mechanism, and the defect is no race, so the close owed no list of what replaced code handled and no case that opens a window. The comment the fix adds above the case's `openView` (line 180) states the order as the code holds it (read). The file's opening comment (lines 14 to 21) already named the wrap before the setup's opening (read).

```iadd
confirms: round-1#2
```
What holds: the *Verified by* cell of phase 1 (`frame/plan.md:31`), as the correction row at `frame/plan.md:47` last states it, names the slowed run of the `app`-layer file. The close quotes that run at the fix's commit `b9b2654fc`, and quotes the slowed run of the base's file, which passed. It does not claim that run as the case's red, which round 1's fix block asked of it. Round 1's `evidence: executed` line re-ran at the target: `grep -c SLOW` on `trail/phases/phase-1.md` still prints 0, since the close left the phase record as it reads and put the slowed runs in the close itself, and `grep -c OWLERY_TEST_SLOW` on `frame/plan.md` prints 1 (executed). The close's slowed runs are its claim; this round re-ran neither, since each only asks whether the build's cases pass at a commit. The ground the correction gives for the red not shown slowed disagrees with the frame's own G6, which is a nit below.

What matched: whether the change does what the issue asks, as far as the fix commits touch it. The issue's second *Done when* item asks the case to count the reads its tab's own change makes. At the target the count starts before the view's first opening, so a read the opening sends is counted against the case's claim that the tab asks nothing until it is in front, as the break above shows (executed). The strip reads at lines 183 and 189 still hold the sheet's tab once the setup's wait has drawn it (read).

What matched: whether what worked before still works. The fix diff changes one test file and the work item's records, and no product code (`git log --no-merges -p b5032dc87..a215cf898 ^origin/release/v0.10.3`, executed). With the break in place, the first case passed its strip read at line 183 at the merged tree and failed only at the `sent()` line, so the merged-in version move did not change what the case reads (executed). The merged-in `apps/desktop/test/chain-run.ts` is not imported by `apps/desktop/test/files-view.test.ts` or by `apps/desktop/test/chain-roles.ts`, which it imports (read).

What matched: whether the tests protect the change. The seam the fix diff touches is the setup's wrap of the page's `send` against the reads the window sends when a view opens. The round broke it with round 1's break C, and the first case failed on it (executed, *Probes*).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.3" (executed).

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, and exited 0 (executed).

No new test case: the fix diff moves one block of the setup and adds a comment to an existing case, so no case is read against its group.

The correction rows at `frame/plan.md:46` and `frame/plan.md:47` each open with `Which frame statement this corrects:`. The newer row rewrote S1 and the *Verified by* cell in place, so no script-read part of the frame stands against a correction row. S1 at `frame/design.md:56` now has the setup open the view after the wrap, and round 1's nit on S1 no longer stands (read).

## Nits

| What differs | Location |
|---|---|
| The *Verified by* cell says the failure is a race "which slowing the run does not make lose", and the correction row says "the race turns on where the daemon's timed read falls, not on the machine's speed", on the ground that one slowed run at the base passed. G6 of the same frame says the span from the setup's commit to the strip's read is what reads the machine's speed, longer on a slower runner, "so the read lands inside it more often". A slowed run lengthens that span, so it raises the odds of the red and does not remove them. One passing run shows that a slowed run does not make the case fail every time, and it does not show that a slowed run cannot show the red. The red stays shown by the base probe of round 1 and by the `agentic mutate` of the wait, so no reader of the cell runs or clears anything wrongly. | `agentory/threads/1797573830-files-view-saw-one-read-more-on-the-hosted-runner/frame/plan.md:31`, `agentory/threads/1797573830-files-view-saw-one-read-more-on-the-hosted-runner/frame/plan.md:47` |
| The *Verified by* cell says twice that the case is shown red by removing the setup's wait with `agentic mutate`: once in the sentence that adds the base probe of round 1, and again in the next sentence, "as S1 states". | `agentory/threads/1797573830-files-view-saw-one-read-more-on-the-hosted-runner/frame/plan.md:31` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the first case passes on the hosted runner, in the `app` job of `check` on the release's pull request into `main` (S4). No run of this round reaches the hosted runner. | `agentory/threads/1797573830-files-view-saw-one-read-more-on-the-hosted-runner/gaps.md` *Not verified* | the orchestrator, once the work item has merged into the release branch |
| The broad gate. The suite stays labelled `unverified`, and this round ran no whole suite. | the work item's `trail/gate.md`, not yet written | the orchestrator |
| Whether `docs/testing.md` *The runs of a work item*, whose sentence "A crafter who fixes a case that failed on the hosted runner or under load shows it red the same way first" asks a slowed red, should say what a fix of a case that fails on a timer's phase shows in its place. The correction row exempts this work from that ask on its own ground. A rule's change is not this work item's, and the method's lesson is the orchestrator's to file or not. | `docs/testing.md:188` | the orchestrator |

This round leaves nothing open. What comes due is the orchestrator's run on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Probes

Each run below went through the repository's launcher in `apps/desktop`, in the work item's worktree. The break was made through the editing tool and taken out through it after the run. `dist/` was then built again from `HEAD` with `node build.mjs dist`, and `git status --porcelain` printed nothing before the break and after it was taken out.

| Command | Result |
|---|---|
| Break C of round 1 at the target: after `if (placeInFront === "files") showFiles(workItem);` at `src/renderer/work-item-view.ts:220`, an `else` that sends one `readFolder` of the worktree's top (path empty) the first time each work item's view is drawn, drawing nothing; `node build.mjs dist`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts -t "asks nothing until its tab"` | exit 1, 1 failed and 8 skipped: `AssertionError: expected { readFolder: 1, readWorktreeFile: +0 } to deeply equal { Object (readFolder, readWorktreeFile) }` at `test/files-view.test.ts:185`, the `sent()` line. The strip read at line 183 passed. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3`, from the worktree's top | exit 0, no file named |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3`, from the worktree's top | exit 0, no line printed |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts apps/desktop/package.json`, from the worktree's top | exit 0; names `apps/desktop/test/files-view.test.ts`, which reads the built app the version file's move reaches |
