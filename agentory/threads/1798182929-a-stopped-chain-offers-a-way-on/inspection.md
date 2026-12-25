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
