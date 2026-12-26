# Inspection: 1798182929-a-stopped-chain-offers-a-way-on

`T` stands for `node scripts/test-in-electron.mjs`, run in `apps/desktop` of a clone at the audited commit, with a home of its own. A probe is a case of the inspector's in that clone, on the fake adapter, and is not in the tree.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The rule's cases fail without its arms | `trail/phases/phase-1.md`, *The cases fail without the rule* | seven breaks of `src/shared/new-inspection.ts`: no arm of a stopped chain; no first inspection of a build; one on the direct route too; no build after a direct route; no frame of a named crafter; no refusal of a branch with no records; no refusal of a chain that waits. Each with `T` over `test/new-inspection.test.ts`, `test/pull-request-offer.test.ts`, `test/merge-offer.test.ts`, `test/view-new-inspection.test.ts`, `test/chain-start-refusal.test.ts` and `test/records-place-checkout.test.ts` | holds: each red |
| The refusal while a pane runs a stage is held by a case at each layer | `trail/phases/phase-1.md`, its table | `src/daemon/chain-start-refusal.ts` without the refusal, `T test/chain-start-refusal.test.ts`; `src/daemon/daemon-chain-start.ts` handing on no pane's stage, `T test/daemon-new-inspection-pane.test.ts` | holds: each red |
| The daemon's cases fail without the arm of a stopped chain | `trail/phases/phase-1.md`, its table | that break, `T test/chain-gate-failures.test.ts test/daemon-new-inspection.test.ts` | holds: red in both files, `first` where `chain` is expected |
| The sentences of the pull request's section on records and on a chain that goes are held | `apps/desktop/test/pull-request-offer.test.ts`, `apps/desktop/test/merge-offer.test.ts`, `apps/desktop/test/records-place-checkout.test.ts` | `src/shared/pull-request-offer.ts` without the arm of the running chain, and without that of the direct route; `src/shared/merge-offer.ts` deaf to a branch with no records; `src/daemon/records-place.ts#rootlessAt` turned round; `T` over the files of the first row | holds: each red |
| No changed case acts before its state, nor gives up before the suite's bound | `trail/rounds/round-4.md`, *Confirmations* | 1.5 s put before the daemon takes each reading of a branch, and 2.5 s between the answer `inspectionStarted` and what follows it; `T test/daemon-new-inspection.test.ts test/daemon-new-inspection-pane.test.ts test/chain-gate-failures.test.ts`, then `OWLERY_BACKGROUND=1 T test/new-inspection-view.test.ts test/open-pull-request-view.test.ts` | holds: 21 passed, then 8 passed. Each wait of these cases takes the suite's own bound |
| "First inspection" stands where the branch holds a build | `docs/architecture.md:517`, `docs/architecture.ko.md:517` | probe: a branch that holds its routing alone, whose route the orchestrator judged the whole chain, with the moved base merged in; then the press | does not hold: `git diff --name-only main...HEAD` names `routing.md` alone, `buildCommits` is 2, and `inspectionOffer` gives `first`. The press ran round 1, the gate and the inspector and opened the pull request, with nothing built |
| The chain cannot start while the worktree holds a change the person did not commit | `changelog.md:15` | probe: a build stage that failed and left `src/half.ts`, then `notes.txt` written by hand, then the press | does not hold: the press was answered `inspectionStarted`, and the next build began. `apps/desktop/test/chain-start-refusal.test.ts:210` holds the same |
| The pull request's section says so while Owlery's chain runs or waits | `changelog.md:12` | probe: `mergeShown` and `openPullRequestWords` for the whole chain's route, the chain running and resting on the usage limit, with a pull request open and with none | does not hold: with a pull request open, or at a cleared head, the sentence says nothing of the chain. It says it only beside an "Open pull request" that is refused |
| On the direct route "First inspection" waits for an open pull request | `changelog.md:6` | probe: `inspectionOffer` for a direct route with a build and an open pull request, `reviewed` holding the head, and null | does not hold where the records owe nothing more: "The work item's route takes no inspection." It is offered only where `reviewed` is null |
| What `## Removes` takes away is gone | `frame/design.md`, *Removes* | `git grep -n -i -E 'offers no inspection\|new inspection or a first\|goes on once the work\|and the chain goes on\|새 검수나 첫 검수\|검수를 내놓' -- . ':(exclude)agentory/threads'`, a sample | holds: no line outside the records states an old rule |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when*: the policy documents say which heads offer a way to an inspection | `docs/architecture.md:517`, `docs/product.md:120`, `docs/design.md:484`, `docs/design.md:485`, `docs/design.md:499`, and their Korean editions | holds: the paragraph gives each case in the order of `inspectionOffer`, and the two editions say the same |
| *Done when*: and whether a stopped chain restarts | `docs/architecture.md:517` | holds: a person's press goes on with it, at the step the records owe |
| *Done when*: and the view offers it where they say | `apps/desktop/src/shared/new-inspection.ts#inspectionOffer`, `apps/desktop/src/daemon/branch-since-base.ts#buildCommits` | does not hold where the base was merged into a branch with nothing built: the document asks for a build, and the view offers "First inspection" without one |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `user-flow.md`, the arrow from "Can the chain start?" to "The reason stands under the button" | It names "while the worktree holds a change you did not commit" with no exception. After a build that failed or was cut, or a fix pass that the daemon's end or the usage limit cut, the start takes the change as that stage's draft |
| `user-flow.md`, the arrow to "'First inspection' stands" | It gives the button for "an open pull request with none". On a direct route whose records owe nothing more there is no button |
| `user-flow.md`, the box "A build with no verdict" | A merge of the base alone gives the button too, as the first reason below says |
| `user-flow.md`, the box "Is the route the review alone?" | It leads every stopped chain there to "Continue chain". At a cleared head whose pull request stage failed, as after a change of the route, `inspectionOffer` gives "Retry pull request" alone |

```aicd
target: 17aaed44184248b2851b8e909f59f7ee3ebd2686 against e48f916388d32a2716ef117586fc134ecea7df11
Verdict: withheld reason: (1) The issue's *Done when* asks that the view offer a way where the policy says, and `docs/architecture.md:517` gives "First inspection" to a branch that "holds a build". `apps/desktop/src/shared/new-inspection.ts#inspectionOffer` reads a build from `buildCommits`, which counts a merge of the base and the base's own commits, so the view offers it on a branch with nothing built once the base is merged in, and the press ran a review and an inspection and opened a pull request. The same count takes the frame's "Continue chain" away there and gives it to a direct route with nothing built. (2) `changelog.md:15` says the chain cannot start "while the worktree holds a change you have not committed"; after a build that failed the press starts the chain over that change (`apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart`). (3) `changelog.md:12` says that the pull request's section says so while Owlery's chain runs or waits; with a pull request open, or at a cleared head, it says nothing of the chain (`apps/desktop/src/shared/merge-offer.ts#mergeOffer`, `apps/desktop/src/shared/pull-request-offer.ts#pullRequestOffer`). (4) `changelog.md:6` says that on the direct route "First inspection" still waits for an open pull request; where that route's records owe nothing more, an open pull request brings none
```

## The second inspection

The rows below are of the audited commit `d1f8bfdf2`, which follows the block above by a fix pass and rounds 6 and 7. While this inspection ran, commit `2d001e238` came onto the branch. It is not audited here, and the first and the last row say what two runs gave at it.

### Claims re-run in the second inspection

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passes | `trail/gate.md` | its two runs at `d1f8bfdf2`; then `T test/chain-start.test.ts` at `d1f8bfdf2`, with `apps/desktop/src` of `17aaed441`, and with `daemon-reads.ts#builtOf` asking git nothing | does not hold: `apps/desktop/test/chain-start.test.ts:546` fails in both runs of the gate and in this one, "reads where the worktree stands with one git process…", on `rev-parse --verify --quiet main^{commit}`. It passes, 22 of 22, with either of the two changes, so the read that `standing.ts#buildAt` starts for each branch reading causes it. At `2d001e238` the file passes |
| The first reason above is answered: a merge of the base alone is no build | `changelog.md:6`, `trail/rounds/round-6.md` | the probe of the first inspection again, with the base branch named `main` and `release/1.0` | holds: `built` is false after the merge, no button stands, and the press is refused with no session run |
| The second reason is answered | `changelog.md:15` | the probe again: a build cut short left `src/half.ts`, then a hand's `notes.txt`, then the press | holds: the sentence is gone, and the press starts the chain as before |
| The third reason is answered | `changelog.md:11` | the probe again: `mergeShown` and `openPullRequestWords` with the chain running, with and without a pull request | holds: the sentence is now of a refused "Open pull request" alone, and there the section says "The work item's chain is running already." |
| The fourth reason is answered | `changelog.md:6` | the probe again: a direct route with `reviewed` at the head and an open pull request | holds: the sentence is gone, and nothing is offered |
| The cases of the repair fail without it | `trail/rounds/round-7.md`, *Confirmations* | `T test/daemon-new-inspection.test.ts test/chain-standing.test.ts` with `apps/desktop/src` of `17aaed441`, then with one break at a time in `standing.ts`: every path a build; no stored base in `buildAt`; an unread plan owing nothing; every phase open | holds: 43 pass at `d1f8bfdf2`, and each of the five is red, on the case that names the break |
| No case of the repair acts before its state | `trail/rounds/round-7.md`, *Confirmations* | 1.5 s before each `built` a branch reading gives, `T test/daemon-new-inspection.test.ts` | holds: 15 of 15 |
| A merge of the base is no build, as long as the base branch still stands | `changelog.md:6`, `docs/architecture.md:517` | the same probe with the base branch named `release/1.0+rc`, and `feature/#12-login`, each a branch git takes and the daemon lists as a base | does not hold: the base stands, `git diff --name-only <base>...HEAD` names `routing.md` alone, `built` is false before the merge and true after it, and "First inspection" stands. The press ran a round, the gate and an inspection over no work and ended "Pull request #1 is open." The same at `2d001e238` |

### The change against the issue in the second inspection

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when*: the policy documents say which heads offer a way to an inspection, and whether a stopped chain restarts | `docs/architecture.md:517`, `docs/architecture.ko.md:517` | holds, and the two editions say the same |
| *Done when*: and the view offers it where they say | `apps/desktop/src/shared/new-inspection.ts#inspectionOffer`, `apps/desktop/src/daemon/chain/standing.ts#buildAt` | holds but for a base branch whose name `record-blocks.ts#ROUND_BASE` does not take, after a merge of the base |

### Notes of the second inspection

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md`, *Not done* | It does not name one more limit, which round 7 left under *Not judged*. Where the base branch's name is gone and a crafter's committed plan waits, "Continue chain" stands, and its press starts the chain, which stops at once with "fatal: bad revision 'main..<head>'" and offers the button again. With the base standing the same press builds and reviews. Run here in both states |
| `user-flow.md`, the arrow to "'First inspection' stands" | It says that a merge of the base is no build while the base branch stands, which the last row of the first table above contradicts for such a name |
| `user-flow.md`, the four notes of the first inspection | Each is answered |

```aicd
target: d1f8bfdf2b31c4657bd51fdebd9a96ab1e35d763 against e48f916388d32a2716ef117586fc134ecea7df11
Verdict: withheld reason: no broad run at HEAD: the gate's run at `d1f8bfdf2` failed twice in `apps/desktop/test/chain-start.test.ts:546`, and `trail/gate.md` holds no run block after the one at `17aaed441`, which commit `24b6e036` follows with `apps/desktop/src/daemon/chain/standing.ts`. The change causes the failure: `standing.ts#buildAt` starts a `rev-parse` of the base for each branch reading. (2) `changelog.md:6` says "A merge of the base is no build, as long as the base branch still stands", and `docs/architecture.md:517` with its Korean edition says "so a merge of the base is none". Neither holds where the base branch's name is one git takes and `apps/desktop/src/daemon/record-blocks.ts#ROUND_BASE` does not, with a `+`, `@`, `#`, `,` or `!` in it or a `-` at its end, as `release/1.0+rc`: `standing.ts#roundBase` then gives the commit the work started from, and `buildAt` reads that before the stored branch, so the base's own commits count as a build. The view offers "First inspection" on a branch with nothing built, and the press ran a round, the gate and an inspection and opened a pull request over the routing alone
```

## The third inspection

The rows below are of the audited commit `c7e3f7bd5`, which follows the block above by `2d001e238`, `af4cf37b3` and `c4eb0a555`, by round 8, which reads all three, and by one commit of `gaps.md` alone.

### Claims re-run in the third inspection

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passes, the first reason above | `trail/gate.md` | its run at `c7e3f7bd5`; `T test/chain-start.test.ts` | holds: the run's exit is 0 and its block names this commit. The file that failed passes here too |
| A merge of the base is no build under a base branch's name that no `target:` line takes, the second reason above | `changelog.md:6`, `docs/architecture.md:517` | the probe of the second inspection again, with the base branch named `main`, `release/1.0`, `release/1.0+rc` and `feature/#12-login`, the base merged in with nothing built, then the press | holds: for each name `built` is false, no button stands, the press is refused, and no session but the route's judgment ran |
| The four reasons of the first inspection stay answered | `changelog.md` | the other probes of the second inspection again | holds, as they gave there |
| The cases of the repair fail without it | `trail/rounds/round-8.md`, *Confirmations* | `T test/daemon-new-inspection.test.ts test/chain-standing.test.ts` with `apps/desktop/src` of `2d001e238` | holds: the two new cases and the changed one are red, the other 42 pass |
| No case of the repair acts before its state | `trail/rounds/round-8.md`, *Confirmations* | the same two files with 1.5 s before each `built` a branch reading gives | holds: 45 of 45 |

### The change against the issue in the third inspection

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when*: the policy documents say which heads offer a way to an inspection, and whether a stopped chain restarts | `docs/architecture.md:517`, `docs/architecture.ko.md:517` | holds. The sentence on the commit that stands in for the base branch names both cases, and the two editions say the same |
| *Done when*: and the view offers it where they say | `apps/desktop/src/shared/new-inspection.ts#inspectionOffer`, `apps/desktop/src/daemon/chain/standing.ts#buildAt` | holds: the build is read against the base round 1's record names, then the stored branch, then the commit the work started from |

### Notes of the third inspection

| Record | What HEAD or the issue gives |
|---|---|
| `changelog.md:6` and `user-flow.md`, the sentence on a merge of the base | Each now speaks of a branch no round has reviewed yet, and holds there. `gaps.md` *Not done* names what stands after a round |
| `gaps.md`, *Not done* | It names the limit that the second inspection's notes give, a crafter's plan with the base's name gone |

```aicd
target: c7e3f7bd532dc557d02d8cadeefbd169dc893e10 against e48f916388d32a2716ef117586fc134ecea7df11
Verdict: cleared
```
