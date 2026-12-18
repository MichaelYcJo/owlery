# Review round 2: 1797573800-merge-offered-on-a-head-github-does-not-hold

```iadd
target: e9b483c3d, fixes 152be98ef..e9b483c3d
```

This is a verifying round. Its range holds the fix pass of round 1, the orchestrator's closes and correction rows, and one merge of the base, c480c3831, which brings in #1523 (issue #1371) and #1524 (issue #1475). `git show c480c3831` prints no resolution, so the merge resolved nothing by hand. The branch's own commits change `docs/design.md` and `docs/design.ko.md` (b85f78add) and the work item's records, and no code and no test. So the round reviewed those two cells and the records, and held them against the merged tree.

Carried from round 1 and not re-derived, since the range changes none of them: the coordinates of the offer's two arms (`apps/desktop/src/shared/merge-offer.ts:103`, `:107`), the seam of `branchHead` leaving `workItemOf`, and the build's mutation claims in `trail/phases/phase-1.md`. Round 1's finding 1 stands closed `deferred #1209`. Issue #1209 is open in milestone 10, and its last comment names the two slowed runs, so the round does not write that finding up again.

The round read the orchestrator's closing answer of the run on the real path (`gaps.md` `## Not verified` row 1) against the run's log and its summary, which the orchestrator keeps in its own scratch directory. The claims that the round could open there hold: the app ran at 2c752fb4f, the view showed S1 with the sentence quoted, S1 held through the watch's read at 09:27:38Z, the push came at 09:27:42Z, "Merge" was offered at the read at 09:32:39Z, the run ended in 354 s, and the `gh` wrapper refused nothing and recorded two body edits. `gh pr view 1525` reads the pull request closed and not merged, and `git ls-remote` finds no `probe/1474*` branch. The run's intermediate state of S2 does not show in the log: the read that took GitHub's new head also rewrote the body, so the view went from S1's sentence to "Merge" in one turn. That path is #1388's and this work does not change it, so the round takes no finding from it.

## Findings

## Confirmations

```iadd
confirms: round-1#2
```
What holds: the *Disabled* cell of the row "The merge button of a view's pull request" now cites the third case and does not restate it. `docs/design.md:477` reads "the third case of [docs/product.md *The inspection*](product.md#the-inspection) holds", and `docs/design.ko.md:477` reads "[docs/product.ko.md *검수*](product.ko.md#검수)의 셋째 경우에 해당하면". Both anchors name headings that stand (`docs/product.md:88`, `docs/product.ko.md:88`), and the paragraph at `docs/product.md:112` and `docs/product.ko.md:112` states the third case. The correction row of `frame/plan.md` *Judgments of the run* opens with the words a correction row takes. It rewrote the two `to:` lines in place (`frame/design.md:144`, `:163`), and `grep -c -F` finds each `to:` text once in its document. The chain check no longer prints the two notices of round 1 at `frame/design.md:100` and `:144`. The close keeps the two shorter clauses of the row's default cell, and the round agrees. That cell lists every condition under which the button reads "Merge", and it already states the second case of `docs/product.md` *The inspection* there in the same way. Neither clause reaches the chain check's 15-word runs. Executed (`## Probes`) and read.

What matched: the fix does what #1474's second *Done when* item asks. Both editions of `docs/design.md` *Components and their states* still say that the button stands disabled where the branch's head is not GitHub's head. They now say it by citing `docs/product.md` *The inspection*, which states that condition once. No sentence in either edition says the button stays pressable there. Read `docs/design.md:477`, `docs/design.ko.md:477`, `docs/product.md:112`.

What matched: what worked before still works. b85f78add changes one clause of the *Disabled* cell in each edition and nothing else. The merge of the base brings #1475's change to another row of the same section, "A failed check's output" (`docs/design.md:526`), and does not touch row 477. It also brings the optional field `startedAt` of `PullRequestCheck` and `FailedCheck` (`apps/desktop/src/shared/protocol-github.ts`). The field `mergeOffer` reads is `pullRequest.head`, and it reads no check (`merge-offer.ts:94`). Read `git diff c480c3831^1 c480c3831`.

What matched: no seam to break. The fix diff touches no code and no test, only two cells of the policy root and the records. A test pins each cited link: `apps/desktop/test/citations.test.ts`, which the fix pass ran. Read.

One subject: `apps/desktop/test/screenshots-views.ts` still holds the screenshot run's views alone: for each view of `screenshots.ts#VIEWS`, how it is brought to the front and how it is left. This range does not change it, and phase 2's change added two presses of the sidebar's refresh to one of those views.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a candidate to judge.

No record names a path, user or host of this machine. The fix diff names no other product. The round checked this with `git grep` over the work item's directory, which printed nothing.

## Nits

| What differs | Location |
|---|---|
| The paragraph says that none of the release's other items "changes a file this work changes". #1475's pull request, merged into the base at a8d9c5b9a and into this branch at c480c3831, changed `docs/design.md` and `docs/design.ko.md`, the row "A failed check's output" of *Components and their states*. Its `## Rule changes` names that section, and so do this work's. The merge resolved nothing by hand, and the two works change different rows. | `agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold/frame/plan.md:56` |
| The closing answer of the run on the real path lists how its run departs from the *Phases* row 1 cell: records written by hand, no role session, a pull request the orchestrator opened. It does not say that the probe work item was routed with `Destination` `pull-request` (the summary's `workItem.route`), while the row's *Item* cell and the cell name "stop before the pull request". `mergeOffer` reads no route (`apps/desktop/src/shared/merge-offer.ts:94`), so the view's offer is the same either way. | `agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold/gaps.md:7` |
| `CLAUDE.md`'s rule that opens **A run on the real path has a bound written before it starts** reached the release branch at 6e27af6bf (17:36 local time), before the run began (09:26:49Z, 18:26 local time). For a cell that states no bound, that rule has the orchestrator state the bound in a correction row of *Judgments of the run* first. The *Phases* row 1 cell states no bound, and no row of *Judgments of the run* states one. The run's bound of 20 minutes stands only in the closing answer of `gaps.md` row 1. The run ended inside it and waited on no pull request's checks. | `agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether every test file that reads the change passes at the target. The round ran no case of the build, and the suite stays labelled `unverified`. | `gaps.md` `## Not verified` row 2 | The orchestrator, at the broad gate |
| The closing answer's claim that "the same driver over a build of the base failed S1a, S1b and S2 on a stand-in `gh`". The log and summary the round was given are of the run at 2c752fb4f alone, so the round opened no record of the control run. | `gaps.md` `## Not verified` row 1 | The orchestrator |

## Probes

| Command | Result |
|---|---|
| `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.10.3 --root <root> --worktree`, `<plugin>` being the plugin's root | exit 0. No notice at `frame/design.md:100` or `:144`. It printed round 1's finding 2 closed `fixed b85f78add` with no later round, round 1's `target:` behind HEAD, no gate record and no inspection yet, which this record, the orchestrator's broad run and the inspector answer. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` | exit 0. It named `apps/desktop/test/screenshots-views.ts: 909 lines, past the guide of 800, and 905 at the merge base with origin/release/v0.10.3.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` | exit 0, printed nothing |
| `grep -c -F` of the `to:` text at `frame/design.md:144` over `docs/design.md`, and of the `to:` text at `:163` over `docs/design.ko.md` | 1 and 1 |
| `git grep -n -E "/Users/\|/private/\|/tmp/\|scratchpad\|owlery-wt" -- agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold` | exit 1, no line |
| `gh pr view 1525 --json state,mergedAt,closedAt`; `git ls-remote --heads origin 'probe/1474*'` | `CLOSED`, `mergedAt` null; no branch |
| `gh issue view 1209 --json state,milestone,comments` | open, in milestone 10; its last comment, of 2026-12-18, names #1474's two slowed runs |
