# Implementation Plan: a release's merge into the default branch goes ahead while a review of its pull request requests changes (#1436)

## Technical context

The tree as read at `e7b427044`.

- `apps/desktop/src/daemon/daemon-release-close.ts` runs the close and makes the reads of GitHub its merge takes (`frame/design.md` *Grounding* G1, G4, G5, G10).
- `apps/desktop/src/daemon/release-close.ts` decides whether the close owes the merge and holds the close's sentences (the paragraph **What produces the symptom** of *Grounding*).
- `apps/desktop/src/daemon/merge-reviews.ts` and `apps/desktop/src/shared/changes-requested.ts` read and judge a pull request's reviews (G2, G3).
- `apps/desktop/src/daemon/chain/pull-request.ts` holds the decision of a work item's delegated merge and the type of the reads both merges take.
- `apps/desktop/test/daemon-release-close.test.ts` and `apps/desktop/test/release-close.test.ts` hold the close's cases (G7, G9).
- `docs/aicd.md`, `docs/architecture.md` and their `.ko.md` editions state the rule (`frame/design.md` `## Rule changes`).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Read every review of the release's pull request afresh in the merge's turn, through the reviews read that stands, and judge it by the rule that stands | A request submitted after the read and before GitHub merges is not seen. Each read of a held release makes one more call of GitHub for each page of reviews (G10). | chosen: the issue asks for the rule #1359 added, the read needs nothing of a work item (G2), and the close already makes its merge's reads at that place (G1). #1359's frame argued the fresh read against the stored events and against GitHub's `latestReviews` (G14). |
| Read `reviewDecision` in the `gh pr view` the close already makes, and add no call | It names no login, so the close cannot say who asked. #1359's probe did not show what it gives on a base whose rules require no review (G14). | rejected |
| Keep the close's decision of its merge apart from the watch's decision of a work item's merge, and add the condition to the close's | A condition added later to one decision does not reach the other, which is how #1359 left this merge without the hold. | chosen: the premise that keeps the two apart is that they share only the reads a merge takes. `read` at `e7b427044`: before those reads, `apps/desktop/src/daemon/chain/pull-request.ts` judges the routing, the person's choice, the chosen base, the inspection, the body Owlery sent and the person's unread decisions, and `apps/desktop/src/daemon/release-close.ts` judges the default branch and the settle. Their sentences name different things. The premise holds. `docs/aicd.md` item 7 names both merges at the hold once `## Rule changes` is written, so a later condition written there is read against both. |
| Replace the two decisions by one decision of a merge that the watch and the close both take | It rewrites the watch's decision and its cases for a condition the close alone lacks, in files the issue does not name, one of them, `apps/desktop/src/daemon/daemon-pull-request.ts`, 880 lines at `e7b427044` and past the guide of `scripts/file-sizes.mjs`. A defect in the rewrite reaches every delegated merge. | rejected: what the two share is the reads alone, and the left row below lets the build give them one type. |
| The close composes its own sentence of a standing request from the logins the reviews read gives | A second sentence states who asked and what releases the merge, so a change of the rule's words is made in two places. | chosen: the sentence the reviews read composes tells the person of "Merge" in a work item's view (G3), which a release does not have, and the close's sentence says what goes over the request there: the person's own merge on GitHub (G5). |
| Show the reviews read's sentence as it stands | The person reads of a button the release's row does not offer. | rejected |
| A request for changes is the first of the holds the merge's reads give | Where the base's tip also holds the merge, the person learns of it only after the request is answered. | chosen: it is the one hold among them that only a person's act on GitHub ends, and the watch's decision orders it first for that reason (`read`, `apps/desktop/src/daemon/chain/pull-request.ts`). A6 states the result. |
| A reviews read that fails holds the merge | A fault of GitHub's GraphQL endpoint holds a release that nobody objected to until the read goes through. The sentence says so (A5). | chosen: `docs/aicd.md` item 7 states it for a work item's merge, the issue takes that rule, and a merge into the default branch over reviews nobody read is the failure the issue reports. |
| Stop the close at a request for changes and merge only after the person answers in the dialog | It adds a stored state, a message of the protocol and a control of the dialog, and an approval alone no longer releases the merge, against the issue's second *Done when* item. | rejected: Q1 of `frame/questions.md` offers it to the person. |
| Whether the reads the close's decision takes and the reads the watch's decision takes are one type, and whether one unit makes them for both | none | left to the build: both are types and units inside the daemon, no other person, no other program and no later phase reads them, and the typecheck holds either way. |
| Each further place, outside the policy root, that states which merges read the reviews or which reads the close makes, beyond those *Scope* item 3 names | The frame's search for the fact's words is a sample, so a comment or a case's title may still say that the release's merge reads no review. | left to the build: the proofer stands on which places the build changed, and reads them in `trail/phases/phase-1.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The close of a release whose merge the person gave Owlery reads every review of the release's pull request in the merge's turn, waits while a request for changes stands and says who asked, and merges at its next read once each such login approves or the request is dismissed. `frame/design.md` *Scope* items 1 to 5, the operations of its `## Rule changes`, and `user-flow.md`. | In `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` for the test files `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the paths the phase changed, its documents among them; `pnpm run typecheck` once; and each changed test file of the layer `daemon` once more under `OWLERY_TEST_SLOW=1` (`docs/testing.md` *The runs of a work item*). Each new case is shown red before it is committed. The issue's first *Done when* item, the wait and its sentence: its run on the real path is Owlery's daemon closing a release on GitHub while a second login's request for changes stands on the release's pull request. That run needs a platform no machine of the run has, a second GitHub login (G12), and it merges into a default branch on GitHub, an act that leaves the machine. So neither the build nor the orchestrator takes it, and Q2 of `frame/questions.md` gives it to a person. The cell gives the orchestrator no run on the real path, so it states no bound in minutes. The issue's second *Done when* item, a case of the wait and of its release by an approval: the `daemon` case of A1 and A2 in `apps/desktop/test/daemon-release-close.test.ts`, run by the command above. | 351d30c3f |

## Overlap with the release

The other open items of the release were read on 2026-12-19 by their issues: #1566, #1574, #1477, #1445, #1140, #139 and #1096. On that day each one's branch on the remote held its `routing.md` and no frame.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #139 | Its issue names no file. A settle of a connected repository's records may change `apps/desktop/src/daemon/settle.ts`, which the close reads and this work does not change, and the paragraph of `docs/architecture.md` *Code runs the order, the orchestrator judges* that says how a release branch reads settled, one sentence of which this work rewrites. | #1436 | This work is one phase on the close's files, and #139 adds a capability with a view. The item that merges second merges the release branch and keeps what each `to` adds to the paragraph. |

#1566, #1574, #1477, #1445, #1140 and #1096 do not meet this work: they change a quarantine case, the stand-ins for `gh` of `apps/desktop/test/chain-run.ts`, `apps/desktop/test/creation-issues-cases.ts`, `apps/desktop/test/release-gh.ts` and `apps/desktop/test/github-stand-in.ts`, the display scale of the built-app files, the broad gate's record, and a terminal session's status line. The stand-in this work changes is the one `apps/desktop/test/daemon-release-close.test.ts` holds for itself. The routing has this work merge after the item that carries the version move, and no file of the two meets.

## Operational impact

No migration, no new environment variable and no new dependency. This pull request does not carry the release's version move. A person who gave Owlery a release's merge sees one change: the merge now waits while any login's request for changes stands on the release's pull request, a bot's among them, and while the reviews cannot be read. Each read of such a release makes one more call of `gh api graphql` for each page of 100 reviews, through the person's `gh`.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-19 | Correction of `frame/design.md` A9's *Verifiable how* cell: the scenario is held by the new case of `daemon-release-close.test.ts` phase 1 wrote, not by the existing case "ends the call of gh under way at the daemon's close". | The existing case holds the close's first call of `gh`, so it never reaches the reviews' read; a mutant that left that read running at the daemon's close stayed green under it (`trail/phases/phase-1.md`). | The plugin's `skills/implement/SKILL.md` *Review incorporation* |
