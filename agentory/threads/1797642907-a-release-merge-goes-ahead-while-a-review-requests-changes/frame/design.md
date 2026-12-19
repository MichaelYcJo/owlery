# Design: a release's merge into the default branch goes ahead while a review of its pull request requests changes (#1436)

## Grounding

The tree as read at `e7b427044`. On 2026-12-19 `git rev-parse` gave `origin/release/v0.11.0`, the base this work merges into, at `3bf67c6cd`, which the work item's branch holds (`git merge-base --is-ancestor 3bf67c6cd HEAD`, exit 0). The rest of the frame calls that branch the release branch.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *What holds for every workflow*, item 7 | It states the hold of a work item's delegated merge on a request for changes, which reviews count, that a failed read holds the merge, and the sentence "The release's merge reads no review." *Scope* item 1 takes that rule whole for the release's merge, and `## Rule changes` rewrites the sentence. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **Once every work item of a release that is not archived has merged** | It lists the conditions of the close's merge. *Scope* item 1 adds one, and `## Rule changes` writes it. |
| `docs/architecture.md` *Overall layout*, with the counts of `scripts/file-sizes.mjs` | A new subject stands in a module of its own. *Scope* says why this work adds none. A file under `apps/desktop/src` and `apps/desktop/test` stands near 800 lines and passes 1000 only by a listed exception (G9). |
| `docs/testing.md` *The runs of a work item* | The phase runs the test files that read its paths, the typecheck once, and each changed file of the layer `daemon` slowed once, as the *Verified by* cell of `plan.md` *Phases* names them. |

**What produces the symptom.** `read`: `apps/desktop/src/daemon/daemon-release-close.ts` merges the release's pull request once the decision of `apps/desktop/src/daemon/release-close.ts` owes the merge. That decision reads the pull request's base, its draft state, its checks, the directories its settle removes, the merge method, the base's tip and the runs of GitHub's Actions. No review is among them. `executed`, at `e7b427044`: `grep -n "readMergeReviews\|reviews" apps/desktop/src/daemon/daemon-release-close.ts apps/desktop/src/daemon/release-close.ts apps/desktop/src/daemon/release-close-github.ts` printed no line. `docs/aicd.md` *What holds for every workflow* item 7 says the same in words. This is what the issue asks to change, so the frame changes it and frames no fix of the symptom alone.

The facts the plan stands on, each a structural assumption of the plan:

- **G1, the close reads what a merge takes in the merge's turn.** `read`: in `apps/desktop/src/daemon/daemon-release-close.ts`, the close first asks the decision without the reads of GitHub a merge takes, and only where the merge is owed on every other condition does it take its turn of the merges into the base and make those reads, at once, before it asks GitHub to merge. So a read added there is made only for a merge owed on every other condition, right before the merge.
- **G2, the reviews read needs nothing of a work item.** `read`: `apps/desktop/src/daemon/merge-reviews.ts` reads every review of a pull request from a `gh` read, the pull request's address and its number, a page at a time. It never throws. It answers that nothing holds the merge, or that a request stands with the logins oldest first, or that the read did not give the reviews with a sentence that names why. The rule it judges by stands in `apps/desktop/src/shared/changes-requested.ts`, and counts every login, a bot's and the person's own among them.
- **G3, the sentence of a standing request names the work item's view.** `read`: the sentence `apps/desktop/src/daemon/merge-reviews.ts` composes for a standing request ends by saying that "Merge" in the work item's view merges over it. A release has no such view. The sentence of a read that failed names no view and no work item.
- **G4, a hold is not remembered between two reads of the close.** `read`: `apps/desktop/src/daemon/daemon-release-close.ts` reads each closing release again whole at an interval of two minutes, and keeps of a read that held only its sentence. So a hold added among the merge's reads lifts at the first read after its cause ends.
- **G5, a merge the person makes is tagged by the close.** `read`: in the same file, a closing release whose pull request reads merged keeps its merge commit and, where the person gave Owlery the merge, is tagged by the close, whoever merged.
- **G6, the window draws the close's sentence as one text.** `read`: `apps/desktop/src/shared/protocol-release.ts` stores what a close waits for as one sentence, and `apps/desktop/src/renderer/view/release.ts` appends it to the release's row in the dialog "Open a release". So a new sentence needs no new field and no change of the window.
- **G7, the stand-in of the close's cases answers no reviews read.** `read`: the stand-in for `gh` in `apps/desktop/test/daemon-release-close.test.ts` exits 97 for every `gh api graphql`. So each existing case in which the close merges meets a reviews read that fails, and holds, until the stand-in answers that read.
- **G8, the screenshot scene's closing release waits for the person.** `read`: `apps/desktop/test/screenshots-scene.ts` stores its closing release under an answer that leaves the merge to the person, and `apps/desktop/test/screenshots-release.ts` reads its row as "waits for your merge into main". The close makes no reviews read there (A7), and *Scope* names no path the `screenshots` entry of `Check inputs` in `agentory/config.json` selects, so the work owes no screenshot run.
- **G9, sizes.** `executed`, `wc -l` at `e7b427044`: `apps/desktop/src/daemon/daemon-release-close.ts` 343, `apps/desktop/src/daemon/release-close.ts` 234, `apps/desktop/src/daemon/merge-reviews.ts` 115, `apps/desktop/test/daemon-release-close.test.ts` 398, `apps/desktop/test/release-close.test.ts` 184. `scripts/file-sizes.mjs` sets the guide at 800 and the limit at 1000, so the build passes neither.
- **G10, the calls of GitHub.** `read`: the comment on the interval of the timed reads in `apps/desktop/src/daemon/daemon-release-close.ts` counts the calls one read of a closing release makes and sets them against the person's requests an hour. This work adds one call of `gh api graphql` for each page of 100 reviews, to each read that finds the merge owed on every other condition. `executed`, 2026-12-19: `gh api rate_limit --jq '.resources.graphql.limit, .resources.core.limit'` printed 5000 and 5000 for the login of the framer's machine. The frame sets no number from this. A held release adds 30 such calls an hour at one page, against that limit.
- **G11, the check lines already name the files.** `executed`, `sed -n 248p docs/aicd.md` and `sed -n 514p docs/architecture.md` at `e7b427044`: the check line of item 7 names `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/daemon-release-close.test.ts`, `apps/desktop/test/changes-requested.test.ts` and `apps/desktop/test/merge-reviews.test.ts`, and the check line of the close's paragraph names the first two. So `## Rule changes` changes no check line.
- **G12, one GitHub login.** `executed`, 2026-12-19: `gh auth status` listed one login on the framer's machine. `read`: the comment on issue #1436 says no machine of #1359's run had a second login. Q2 of `frame/questions.md` stands on this.
- **G13, the policy root has no index.** `executed`: `ls docs/README.md` found no file. Each `file:` of `## Rule changes` is a document read in `docs/` itself.
- **G14, the frame of #1359.** `read` on 2026-12-19 from the branch `origin/feat/1359-a-delegated-merge-goes-ahead-over-requested-changes`: it left the release's merge out because the close reads its merge apart, argued reading every review afresh in the merge's turn against judging from stored events and against GitHub's `latestReviews`, and probed which reviews GitHub counts. `plan.md` *Alternatives considered* argues none of these again.

## Scope

In:

1. **The close's merge reads the reviews and waits on a request for changes.** `apps/desktop/src/daemon/daemon-release-close.ts` makes the reviews read of `apps/desktop/src/daemon/merge-reviews.ts` in the merge's turn, with the reads it makes there (G1, G2), and the decision of `apps/desktop/src/daemon/release-close.ts` owes no merge while that read holds. The results are A1 to A8.
2. **The close's own sentence of the hold.** It stands with the close's other sentences in `apps/desktop/src/daemon/release-close.ts`, composed from the logins the reviews read gives (A1, A4). The sentence of a read that failed is the one the reviews read gives (A5, G3).
3. **The comments that state what this work changes.** The comment that counts a read's calls of GitHub (G10), and the comments of `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/daemon/merge-reviews.ts`, `apps/desktop/src/shared/changes-requested.ts` and `apps/desktop/src/daemon/chain/pull-request.ts` that say which merges read the reviews or which reads the close makes.
4. **The cases.** The stand-in of `apps/desktop/test/daemon-release-close.test.ts` answers the reviews read (G7), and the cases of the *Verifiable how* cells below are added.
5. **The operations of `## Rule changes`.**

This work adds no subject. The hold is one more condition of the decision that `apps/desktop/src/daemon/release-close.ts` already answers for, its sentence is one of the close's sentences that file holds, and the reading of the reviews and the rule have their modules (G2).

Out:

- **Which reviews count.** The rule of `apps/desktop/src/shared/changes-requested.ts` and the reviews read stand as they are, as the issue asks ("by the rule #1359 adds").
- **A work item's delegated merge and a person's press of "Merge".** Neither changes.
- **A release whose merge the person kept.** The close reads no review there and says what it says today (A7).
- **A request submitted after the read.** It is not seen, as `docs/aicd.md` item 7 states for a work item's merge.
- **A screenshot of the new sentence.** G8.
- **The run on the real path with a second GitHub login.** Q2 of `frame/questions.md` holds it, with the two rows of #1359 the comment on the issue re-homed here. The build makes nothing for those two rows.
- **Each part of *What the daemon could do beyond the issue*.**

## User scenarios & acceptance *(mandatory)*

Each row is of a release that reads `closing`, whose merge and tag the person gave Owlery in the dialog "Open a release", and whose pull request is open and owed its merge on every condition the close reads today, unless the row says otherwise.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 the hold | dana's review requests changes, and no later review of dana approves. When the close reads the release, then Owlery asks GitHub for no merge, the release still reads `closing`, and what its close says names the release's pull request by its number, names dana, says that the merge goes once dana approves or the request is dismissed on GitHub, and says that the person's own merge of the pull request on GitHub goes over the request. It names no "Merge" of a work item's view. | a `daemon` case of `apps/desktop/test/daemon-release-close.test.ts`, over the stand-in's calls and the stored close |
| A2 release by an approval | Given A1, when dana's later review approves, then the close's next read merges the pull request, tags the merge commit and reads the release `closed`, and the sentence of the hold is gone. | the same case, the stand-in's answer changed between two reads |
| A3 release by a dismissal | Given A1, when the request is dismissed on GitHub, then the next read merges. | the cases of the rule and of the reviews read that stand (G11); this work adds none |
| A4 several logins, and none | Requests of dana and lee stand: the sentence names both, oldest first, and says the merge goes once each of them approves or their request is dismissed. A request GitHub gives no login for stands: the sentence names it as `apps/desktop/src/shared/changes-requested.ts` names such an author, and says the merge goes once the request is dismissed. | a `logic` case of the close's sentence |
| A5 the reviews do not read | The reviews read fails, or its answer does not read. Then Owlery asks for no merge, the close says that Owlery could not read the reviews of the pull request with the words of the failure, and the next read reads them again. | a `daemon` case with the stand-in failing the reviews read once; a `logic` case of the decision |
| A6 the order of the holds | Where a request stands and the method, the base's tip or the runs of GitHub's Actions hold the merge too, the close says the request. Where a condition the close judges before the merge's reads holds, as a check that still runs does, the close makes no reviews read and says that condition. | a `logic` case of the decision; the `daemon` case of a running check, over the stand-in's calls |
| A7 the person kept the merge | The person kept the release's merge. Then the close makes no reviews read and says, as today, that the pull request waits for the person's merge. | the standing `daemon` case of a kept merge, over the stand-in's calls |
| A8 the person merges over the request | Given A1, when the person merges the release's pull request on GitHub, then the close asks for no merge, tags the merge commit and reads the release `closed`. | a `daemon` case, the stand-in's pull request set merged between two reads |
| A9 the daemon ends during the read | The daemon closes while the reviews read is under way. Then the call ends, the close keeps nothing of that read, and the daemon's next start reads the release again. | the standing `daemon` case of a call ended at the daemon's close, which holds every call the close makes through the person's `gh` |
| A10 an older window | A window of an earlier build reads the sentence of the hold as it reads every sentence of a close, since the stored close gains no field (G6). | G6, read; no case |

## User flow

The user is the person who gave Owlery a release's merge and its tag in the dialog "Open a release". The flow this work changes is the close of that release: where a review requests changes on the release's pull request, the close now waits and says who asked, and the person has the reviewer approve, dismisses the request, or merges the pull request on GitHub. The work owes `user-flow.md`.

## Data & interfaces

The work has no handover: the stored close keeps its form (G6), the reviews read keeps its answer (G2), and the plan has one phase.

## What the daemon could do beyond the issue

- **A press that merges the release over a request.** The dialog could offer, beside the sentence of the hold, a press that makes the person's own merge of the release's pull request, as "Merge" in a work item's view does. Beyond the scope: it adds a control and a message of the protocol.
- **The request as a wait for the person.** The stored close could name the logins in a field of its own, so the window marks the release as waiting for the person and a notification can name who asked. Beyond the scope, for the same reason.
- **The request read before the merge is owed.** The close reads the reviews only once every other condition holds (G1), so a request that stands while a check still runs is not said until the checks end. The close could read the reviews at each read of a closing release. Beyond the scope: it adds a call of GitHub to every read.
- **A release the person merges.** Where the person kept the merge, the row could still say that a request for changes stands. Beyond the scope.

No part is both cheap and inside the issue.

## Rule changes

- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: The release's merge reads no review.
  to: The release's pull request waits the same way in the close of a release whose merge the person gave Owlery: the close reads every review of that pull request in the merge's turn, holds the merge where a request for changes stands or that read fails, and names who requested the changes where the release's row in the dialog "Open a release" says what the close waits for. The person's own merge of the release's pull request on GitHub goes over the request, and the close then tags that merge.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 릴리스의 머지는 리뷰를 읽지 않습니다.
  to: 릴리스의 PR도 사람이 Owlery에 머지를 맡긴 릴리스를 닫는 일 안에서 같은 규칙으로 기다립니다. 닫는 일은 머지 차례에서 그 PR의 리뷰를 모두 읽고, 변경 요청이 서 있거나 그 읽기가 실패하면 머지를 멈추며, "Open a release" 대화 상자의 릴리스 줄이 닫는 일이 무엇을 기다리는지 말하는 자리에서 누가 변경을 요청했는지 댑니다. 사람이 GitHub에서 릴리스의 PR을 직접 머지하면 그 요청을 넘어 머지되고, 닫는 일은 그 머지에 태그를 답니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: and that head holds the default branch's tip and reads settled.
  to: that head holds the default branch's tip and reads settled, and no request for changes stands among the pull request's reviews, read as [docs/aicd.md *What holds for every workflow*](aicd.md#what-holds-for-every-workflow) 7 reads a pull request's reviews.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 head가 기본 브랜치의 끝 커밋을 품고 settle된 것으로 읽힌 뒤에만,
  to: 그 head가 기본 브랜치의 끝 커밋을 품고 settle된 것으로 읽히며, [docs/aicd.ko.md *모든 워크플로에 성립하는 것*](aicd.ko.md#모든-워크플로에-성립하는-것) 7이 PR의 리뷰를 읽는 대로 읽어 그 PR의 리뷰 가운데 서 있는 변경 요청이 없는 뒤에만,

## Removes

- nothing
  why: the work adds a condition and a sentence, and takes no unit, case, rule sentence or copy out of the tree beyond the sentences `## Rule changes` rewrites in place.

Framed 2026-12-19 by framer, before the build.
