# Review round 2: 1797057458-every-new-work-item-waits-for-its-whole-setup

```iadd
target: 2d82778a, fixes 78d904c1..2d82778a
```

This is a verifying round. Its range is the fix pass of round 1: the fold `c8e5c791`, the correction rows of `647d9e88`, the version move `fc2f2672`, the measurement's fix `38ed8adf`, the closing memo's row `5aa08246` and round 1's record with its closes `2d82778a`. Every reading below was taken at the target, in a clone of the branch made with `git clone --no-local`. That clone had its own `pnpm install`, which ran under the session's lock on the heavy command `install`.

Facts carried from round 1 and not established again: the round's three samples of kind B and its take at loads near 11 and 17.5 (round 1 *Probes*), which the measurement now quotes; the counts of 60 and 82 install files that name another folder, which round 1's `find` run gave; and that kinds A and B stand for today's creation and for one with a `.worktreeinclude` naming the install (round 1 *Confirmations*). This round checked that the measurement quotes those numbers as round 1 recorded them, and it re-derived every verdict below.

## Findings

### 1. The measurement says the 5 s bar is issue #135's, and the issue sets no bar

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/measurements/ready-worktree.md:3`
evidence: read the issue through `gh issue view 135 --repo MichaelYcJo/owlery`, `apps/desktop/measurements/ready-worktree.md:3`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/plan.md:25`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/questions.md:13`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/changelog.md:6`; executed `git grep -n -F "#135's bar"` and `git grep -n -i "issue #135's bar\|the issue's bar"` at the target, which print line 3 of the measurement alone
regression: round-1#3
```

Why it matters: the measurement is the published document of this work, and it outlives the settle. A later framer who picks #135 up again reads it to decide whether the keeper should be built, and so does the person who answers Q1. Line 3 now reads: "Issue #135's bar lets the work go on past this measurement only where a take is at least 5 s shorter than the faster fresh creation". The issue sets no bar. Its *Done when* items ask only that "the time saved is measured against a fresh creation and published". The 5 s bar is the framer's choice, in the `chosen` row of the bar in `frame/plan.md` *Alternatives considered* (line 25). `frame/questions.md` Q1 (line 13) leaves that bar open for a person, who may set another number, another load or no comparison with kind B. So a reader who takes line 3 at its word reads the threshold as the issue's own request. That reader would hold the work to it rather than weigh it, and would look for it in the issue without finding it. `changelog.md:6` states the same fact correctly, as "the 5 s the work had set as its bar".

The defect came from the fix of round-1#3, in `38ed8adf`. The frame has the bar set by the framer and open in Q1, and H8 of `frame/design.md` asks the measurement for the document's own words with no citation of this work item's records. The fix rightly dropped the citation of `frame/plan.md`, but it named the issue as the bar's source in its place, and the issue does not support that. The search above found no other place that gives the bar to the issue. It is a search on the fact's words, so it is a sample: a sentence that says the same thing in other words would escape it.

```markdown
<!-- apps/desktop/measurements/ready-worktree.md:3, the third sentence -->
The work on issue #135 set its bar before these runs: it goes on past this measurement only where a take is at least 5 s shorter than the faster fresh creation, by more than that creation's spread, the longest of its five runs less the shortest.
```

```iadd
verdict: fixed ea6f3c53
answer: Line 3's third sentence is now the record's paste-ready sentence, as written: "The work on issue #135 set its bar before these runs: it goes on past this measurement only where a take is at least 5 s shorter than the faster fresh creation, by more than that creation's spread, the longest of its five runs less the shortest." It gives the bar to the work and cites no work item record, as H8 of `frame/design.md` asks. The finding's searches, `git grep -n -F "#135's bar"` and `git grep -n -i "issue #135's bar\|the issue's bar"`, run again at `ea6f3c53`, print nothing; they are a sample of the fact's words, and `changelog.md:6`'s "the 5 s the work had set as its bar" already stated it rightly. The same commit takes the round's nit on H8: line 100 now says the review recorded no load before kind B's 5,626 ms sample, and that the load read after it was 17.87. `node scripts/test-in-electron.mjs test/citations.test.ts` in `apps/desktop`, the one file `tests-reading.mjs` prints for the measurement, passed 15 of 15 at `ea6f3c53`.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the measurement now states only what its runs and round 1's samples show about the load. The opening paragraph (`apps/desktop/measurements/ready-worktree.md:3`) and the verdict that opens `## Before the build` (line 7) give the band of 2.63 to 5.29 on 12 cores. Line 7 says the runs tell nothing of a heavier load. The verdict sentence can fail: it compares 28 ms with 3,863 ms against 5,000 ms, so other numbers in the tables would turn it. The sentence at line 96 that could not fail is gone. In its place, line 96 states a trend the tables could contradict. This round recomputed it from lines 57-71: kind B took 3,844 ms and 3,748 ms at loads of 3.17 and 3.51, and 3,863 ms to 3,895 ms at 4.59 to 5.29; the copy took 1,749 ms and 1,729 ms against 1,813 ms to 1,823 ms; and the take took 23 ms to 29 ms from its second run on. "No timed run began above 5.54" matches the empty-store run at line 73. Line 100 names the band as the limit beside the bar. It quotes round 1's samples, and their sums hold: 172 + 2,086 + 2,285 = 4,543, 166 + 2,284 + 2,219 = 4,669, 253 + 2,785 + 2,588 = 5,626, and 5,626 - 42 = 5,584. It gives one sentence of why the bar is not decided near 17.5, citing no record of the work item. That sentence follows the `chosen` row *The load the bar is decided at* (`frame/plan.md:28`) and the row of low priority (line 46), which has the ready worktree's setup give up its turn at every other heavy ask, and `test` is a heavy command in `agentory/config.json`. The title drops "and after", and `changelog.md:6` names the band. A search for the verdict's words (`git grep -n -i -E 'bar fails|bar would hold|bar holds|fell under the bar|under the 5 s'`) printed no statement of the verdict outside the records that lacks the band (executed and read).

```iadd
confirms: round-1#2
```
What holds: at the target, `frame/design.md` `## Rule changes` and `## Removes` each read `- nothing` with a why. `frame/plan.md` *Phases* rows 2 to 6 read "Not built", with nothing to run. *Operational impact* states the version move and nothing else. The correction row of `647d9e88` (`frame/plan.md:97`) opens with the correction row's words and names *Scope* items 2 to 9, the acceptance rows, H1 to H5, H7, H6's second section, the #180 row and the *Grounding* rows. `routing.md` *Why this way* states the stop at phase 1. The measurement's title no longer promises an after-build section. The chain check at the target refuses no check line of `frame/design.md`, which round 1's run had refused at four lines (executed, the row of `## Probes`).

```iadd
confirms: round-1#3
```
What holds: `apps/desktop/measurements/ready-worktree.md:87` now opens with the command its counts came from, and says which folder stands for `<folder>` in each kind. Lines 3 and 103 no longer cite a record the settle removes. A search of the branch's diff outside `agentory/` for `frame/`, `agentory`, `trail/`, a G or H row or a round printed nothing. Line 103's new citation of `apps/desktop/src/shared/machine.ts#heavyProposal` states that function's rule (one heavy command for each 8 cores or each 16 GiB, the fewer, and at least 1), which gives 1 on the 12 cores and 36 GiB that line 15 states. `test/citations.test.ts`, which judges the citation, passed (executed and read). Finding 1 above is a regression in line 3, which the same fix rewrote.

What matched: whether the fixes do what #135 asks. The measurement still answers *Done when* 3's first half, a time measured against a fresh creation and published, and it now states the load the verdict holds at. The pull request carries no `Closes #135`, so the issue stays open for its other items. The version move does what `docs/roadmap.md` *Releases and the tracker* asks of the release's first pull request, and it moves the same lines as release 0.6.1's first pull request, `git show 2727120a -- .github/workflows/owlery-inspection.yml apps/desktop/package.json` (read and executed).

What matched: whether what worked before still works. `git grep -n -E '0\.6\.1|0\.7\.0' -- apps/desktop/src apps/desktop/test apps/desktop/scripts scripts` printed nothing, so no code or case holds the old version. `apps/desktop/src/daemon/records-place.ts` writes the workflow from the version, and `node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts test/citations.test.ts` in `apps/desktop` passed 20 of 20 (executed).

What matched: whether the tests protect the change. The case at `apps/desktop/test/records-place-workflow-text.test.ts:93-106` compares the whole of `.github/workflows/owlery-inspection.yml` with `workflowText(version)`, where the version is read from `apps/desktop/package.json`. So a move of one file without the other fails it. The fix diff splits no module and removes, moves or narrows no case, so it touches no seam to break (read).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0` printed no line, since the branch adds and changes no case. Neither leaves a file or a line to judge (executed, in the clone at the target).

## Nits

| What differs | Location |
|---|---|
| The why of `## Rule changes` says the pull request "adds the measurement alone", and the why of `## Removes` says the work "changes no code, case or rule". The pull request also moves the version in `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`. The correction row of `647d9e88` names neither line. Both sections still read `- nothing`, which holds, so the settle and the reader of the body act rightly. | `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/design.md` *Rule changes* and *Removes* |
| `routing.md` says "it opens first", and the correction row says "this pull request opens before #1082's". Both predict which pull request of the release opens first, which is a state outside the branch (contract rule 19). At the target neither pull request is open, and #1082's branch moves no version (`gh pr list --state all`, `git diff --stat 374d3fd0 origin/docs/1082-...`). The move itself is this branch's commit, so no reader acts wrongly on the prediction. | `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/routing.md:22`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/plan.md:98` |
| H8 asks for each of the round's samples "with the load before each". The measurement gives kind B's 5,626 ms with the load after it, 17.87, and gives the take's load before, 17.51, just ahead of it. No reader reads it otherwise. | `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/design.md:99` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate. The suite stands `unverified`, as `gaps.md` *Not verified* labels it, and the label is honest: the fix pass ran the one file that holds the workflow to the version, and this round ran it with the citations case. `apps/desktop/test/records-dialog.test.ts` also reads the version from `apps/desktop/package.json`, and neither the fix pass nor this round ran it. | `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/gaps.md:7` | the orchestrator |
| The run of `owlery-inspection` on GitHub's runner at 0.7.0, which clones the branch `release/v0.7.0` until the tag exists. The memo's row names the orchestrator, and the label is honest. | `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/gaps.md:8` | the orchestrator |
| `frame/questions.md` Q1, the bar and the load it is decided at, and Q2, whether the work is cut. Both are open on their defaults. | `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/questions.md:13-14` | a person |
| Carried from round 1, still not probed: whether a `.bin` shim run in a worktree of kind B can load a package from the main checkout's install through its `NODE_PATH`. It weighs only where the person takes Q1's option of a `.worktreeinclude`. | `apps/desktop/measurements/ready-worktree.md:87` | the orchestrator, with Q1 |

## Probes

| Command | Result |
|---|---|
| `pnpm install` at the clone's top, under the session's install lock | Exited 0. pnpm printed "Done in 8.7s". |
| `node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts test/citations.test.ts` in `apps/desktop` | Both files ran in the `logic` layer and passed 20 of 20. These are the two files `node apps/desktop/scripts/tests-reading.mjs` printed for the measurement and the workflow. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0` at the clone's top | The first printed no file past the guide. The second printed no line. Both exited 0. |
| `git grep -n -E '0\.6\.1\|0\.7\.0' -- apps/desktop/src apps/desktop/test apps/desktop/scripts scripts` | Printed nothing. |
| `git diff origin/release/v0.7.0...HEAD -- ':!agentory'`, searched for `frame/`, `agentory`, `trail/`, a G or H row and `round-` | Printed nothing. |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.7.0 --root <the branch worktree> --worktree`, with this record in place | Printed finding 1 above as open, for having no close block, and the gate record and inspection not yet written. It refused no check line of `frame/design.md`. |
