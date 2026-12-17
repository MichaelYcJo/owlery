# Design: a delegated merge of a cleared pull request goes ahead while a person's review requests changes (#1359)

## Grounding

The tree as read at `59a1f079e`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *What holds for every workflow*, item 7 | The conditions of Owlery's own merge and of a person's press stand here. *Scope* items 3 and 6 add a condition and a sentence to them, and `## Rule changes` writes both. |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the paragraph opening **A work item's line takes one state by one rule, and the daemon sends it.** | The line's rows and their order stand here. *Scope* item 5 adds a row after the row of a person's writing and before the row of running checks, and `## Rule changes` writes it. |
| `docs/design.md` *Components and their states*, the row "The merge button of a view's pull request" | The button's sentence and its words stand here. *Scope* item 6 adds a sentence to it, and `## Rule changes` writes it. |
| `docs/architecture.md` *Overall layout*, and the counts and the folders of `scripts/file-sizes.mjs` | A new subject stands in a module of its own, which places *Scope* items 1 and 2. A file under `apps/desktop/src` and `apps/desktop/test` stands near 800 lines and passes 1000 only by a listed exception. |
| `docs/testing.md` *The runs of a work item* | Each phase runs the test files `node apps/desktop/scripts/tests-reading.mjs` prints for its paths, the typecheck once, and each changed file of the layer `daemon` slowed once, which the *Verified by* cells of `plan.md` *Phases* name. |
| `docs/roadmap.md` *Releases and the tracker*, with the description of milestone #38 | The release is a patch whose every issue fixes what a merge does or says wrong, which decides the prefix in `plan.md` *Alternatives considered*. |
| `CLAUDE.md` *Framing and research* | The part *What the daemon could do beyond the issue* below, and the naming of what produces the symptom before a fix is framed. |

**What produces the symptom.** `read`: `apps/desktop/src/daemon/chain/pull-request.ts` decides whether the watch owes a delegated merge from the routing, the person's choice, the base, the draft state, the heads, the inspection, the checks GitHub lists, the person's unread heavy decisions and steps, the merge method, the base's tip and the runs of GitHub's Actions. No review of the pull request is among them. `docs/iadd.md` *What holds for every workflow* item 7 lists the same conditions and no review. This is what the issue asks to change, so the frame changes it and frames no fix of the symptom alone.

The facts the plan stands on, each a structural assumption of the plan:

- **G1, the watch merges before it reads the comments.** `read`: in `apps/desktop/src/daemon/daemon-pull-request.ts`, the watch's read of a pull request makes the delegated merge inside that read, and only after it notes a comments read owed for the `updatedAt` that read gave. The comments reads start at the end of the watch's turn (`apps/desktop/src/daemon/daemon-pull-request-comments.ts`). So the review events stored at a merge are those of a comments read made before the read that merges, and a review that moved `updatedAt` since then is not among them.
- **G2, a hold the merge's reads give is not remembered between reads.** `read`: in `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/daemon/pull-request-watch.ts`, the watch remembers a merge only once it asked GitHub to merge, keyed by the head and the checks. A hold that the reads of GitHub a merge takes give, as the base's tip or the runs of GitHub's Actions do, is read again at the next read of the watch. So a hold added among those reads lifts at the first read of the watch after its cause ends.
- **G3, what the comments read keeps of a review.** `read`: `apps/desktop/src/daemon/pull-request-comments.ts` reads the newest 100 reviews of a pull request with their state, author and time. It keeps a review GitHub reads as `APPROVED`, as `CHANGES_REQUESTED`, or as `COMMENTED` with words, and leaves out a review GitHub reads as dismissed or pending and every review the viewer wrote. `apps/desktop/src/shared/protocol-github.ts` stores each kept review as a comment event whose `review` is `approved`, `changes-requested` or `commented`, with its `author`, `bot` and `written`.
- **G4, GitHub's own reading of a reviewer's standing opinion.** `executed`, on 2026-12-17, by two read-only probes of `gh api graphql` (gh 2.92.0) run from the framer's scratch folder against public pull requests found by `gh search prs --review changes_requested`:
  - Over 150 pull requests, 20 logins had a request for changes followed only by reviews GitHub reads as `COMMENTED`. For all 20, GitHub's `latestOpinionatedReviews` gave the request for changes as the login's latest. For 18 of them, the `latestReviews` field, which `gh pr view --json latestReviews` reads, gave `COMMENTED`.
  - 7 logins whose reviews GitHub read as dismissed, and as nothing other than dismissed or commented, had no entry in `latestOpinionatedReviews`.
  - Over 100 further pull requests on which a request for changes stood, `reviewDecision` read `CHANGES_REQUESTED` on each. It names no login, and the search's own qualifier may read the same field, so the probe does not show what `reviewDecision` gives on a base whose rules require no review.

  So GitHub reads a login's standing opinion as its latest review that approves or requests changes, with a review that comments counting as none and a dismissed review standing nowhere. That is the rule of *Scope* item 1. The probe does not show what GitHub reads where a login's later approval was dismissed.
- **G5, the press reads no review.** `read`: `apps/desktop/src/daemon/daemon-merge-pull-request.ts` and `apps/desktop/src/shared/merge-offer.ts` read no review at a press. The button's sentence is composed in `apps/desktop/src/renderer/view/merge-pull-request.ts` from the stored work item alone.
- **G6, the line's rule and an unknown row.** `read`: `apps/desktop/src/shared/line-state.ts` composes the line's state from the stored work item, and its row of a person's writing leaves out a bot's event, an event handed or set aside, and an approval. `apps/desktop/src/shared/protocol-work-item.ts` states that a client reads a row name it does not know as a row it has no words for.
- **G7, the stand-ins of `gh` answer one fixed text to an unknown GraphQL read.** `read`: the stand-in of `gh` in `apps/desktop/test/chain-run.ts` answers every `gh api graphql` but the comments read with one fixed answer that holds no pull request, and the stand-in of `apps/desktop/test/watch-merge.test.ts` answers the comments read alone. So a new GraphQL read among the merge's reads meets, in every existing case of a delegated merge, an answer that does not read.
- **G8, the release's merge reads apart.** `read`: `apps/desktop/src/daemon/daemon-release-close.ts` reads its own merge method, runs and base tip for the release's pull request, and does not decide through `apps/desktop/src/daemon/chain/pull-request.ts`.
- **G9, the comments shot already holds a request for changes.** `read`: the stand-in `apps/desktop/test/fixtures/sample-gh/gh` answers the comments read of the screenshot run with a review GitHub reads as `CHANGES_REQUESTED`.
- **G10, sizes.** `executed`, `wc -l` at `59a1f079e`: `apps/desktop/src/daemon/daemon-pull-request.ts` 806, `apps/desktop/src/daemon/chain/pull-request.ts` 145, `apps/desktop/src/shared/protocol-github.ts` 163, `apps/desktop/src/shared/line-state.ts` 196, `apps/desktop/src/shared/protocol-work-item.ts` 361, `apps/desktop/src/renderer/view/line.ts` 356, `apps/desktop/src/renderer/view/merge-pull-request.ts` 79, `apps/desktop/test/chain-run.ts` 571, `apps/desktop/test/watch-merge.test.ts` 312, `apps/desktop/test/chain-pull-request.test.ts` 836. `scripts/file-sizes.mjs` sets the guide at 800 and the limit at 1000.

## Scope

In:

1. **Which requests for changes stand, one rule in a module of its own: `apps/desktop/src/shared/changes-requested.ts`** (H3). Given reviews, each with its author's login or none, its state, its time and GitHub's id, the rule gives the authors whose request for changes stands, oldest first by the time of that request:
   - a review counts where it approves or requests changes; a review that comments, a pending one, a dismissed one and a review in any other state count as none;
   - for each login, its latest review that counts is its standing opinion, by GitHub's time and then by GitHub's id where two times are one;
   - a login's request for changes stands where its standing opinion requests changes;
   - a review GitHub gives no login for is an author of its own, so only its dismissal takes its request away;
   - every login counts, a bot's and the viewer's among them, which `frame/questions.md` Q1 may narrow.

   This is GitHub's own reading as G4 shows it, and the daemon's hold and the window's button both read it.
2. **The reviews read of a delegated merge, in a module of its own: `apps/desktop/src/daemon/merge-reviews.ts`.** It is one more read of what the watch reads of GitHub for a merge, made in the merge's turn of the base with the method, the runs and the base's tip, through the person's `gh` in the worktree. It reads every review GitHub holds on the pull request, however many pages they take, and gives the rule's answer. It never throws: a call that fails, and an answer that does not read, give a hold with a sentence that names the failure.
3. **The delegated merge holds while a request for changes stands.** `apps/desktop/src/daemon/chain/pull-request.ts` owes no merge where the reviews read gives at least one standing request. That hold is the first among the reads of GitHub, before the method, the base's tip and the runs. Its sentence, stored as the pull request's `held` and shown where the view shows `held` today, names each login whose request stands, and "a deleted account" for one with no login. It says that the merge waits until each of them approves or the request is dismissed on GitHub, and that "Merge" in the view merges over it. `apps/desktop/src/daemon/daemon-pull-request.ts` stores H1 with that hold, and drops H1 at each read where it drops `held`. The press in `apps/desktop/src/daemon/daemon-merge-pull-request.ts` drops H1 where it drops `held`, and reads no review.
4. **The stand-ins of `gh` that a case runs a delegated merge through answer the reviews read**, with no review unless the case gives some: `apps/desktop/test/chain-run.ts` and `apps/desktop/test/watch-merge.test.ts`, as G7 shows. `plan.md` *Alternatives considered* leaves each further one to the build.
5. **The line says the hold** (H2). The line's rule in `apps/desktop/src/shared/line-state.ts` gains the row `waiting`, `changes`, and `LineWhy` in `apps/desktop/src/shared/protocol-work-item.ts` gains `changes`. The line's second row, composed in `apps/desktop/src/renderer/view/line.ts`, says that the merge waits for changes requested, with the login of the oldest request in H1 and how many more logins H1 names, as the row of a person's writing names its writers.
6. **The person's press stays unblocked and says what it merges over.** Where the button offers "Merge", its sentence in `apps/desktop/src/renderer/view/merge-pull-request.ts` goes on, after what GitHub says of the merge, with the logins whose request stands by the rule of item 1 over the review events the work item's pull request stores. The words are those `## Rule changes` writes into `docs/design.md`. The button stays pressable, and the press merges as it does today.
7. **The policy root states it**, by the operations of `## Rule changes`, each on the English edition and on its `.ko.md` edition.

Out:

- **The release's merge into the default branch.** It reads apart (G8), and the issue names a work item's delegated merge. *What the daemon could do beyond the issue* names it.
- **A notification of the hold.** The request for changes already raised the notification of a person's writing when the comments read stored it (`apps/desktop/src/renderer/view/notifications.ts`), and the hold adds none.
- **A reviewer GitHub lists as requested who has not reviewed.** No review of theirs stands, so nothing holds the merge. *What the daemon could do beyond the issue* names it.
- **A fresh read of the reviews at the press.** The press reads none (G5). The button names the requests the last comments read stored, and a request newer than that read is not named.
- **GitHub's rules on the base**, required reviews among them, which GitHub enforces on every merge as it does today.

## User scenarios & acceptance *(mandatory)*

Each row of a delegated merge holds where every other condition of `docs/iadd.md` *What holds for every workflow* item 7 holds: the merge is owed but for the reviews.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 hold | Given dana's review requests changes, when the watch reads the pull request, then no `gh pr merge` is called, `held` names dana and says the merge waits until dana approves or the request is dismissed, and that "Merge" in the view merges over it, H1 names dana, and the line is `waiting`, `changes`, naming dana | a case of the layer `daemon` through a stand-in `gh`, and cases of the rule and the line |
| S2 release by an approval | Given S1, when dana's later review approves, then the next read of the watch merges, and neither `held` nor H1 stands | the same `daemon` case, the stand-in's answer changed between two reads |
| S3 release by a dismissal | Given S1, when the request is dismissed, so GitHub reads it as dismissed, then the next read merges | a case of the rule, and of the reviews read over GitHub's state `DISMISSED` |
| S4 a later comment | Given S1, when dana's later review only comments, then the merge still holds | a case of the rule |
| S5 several logins | dana requests changes and lee approves: it holds for dana alone. dana requests, lee requests, then dana approves: it holds for lee alone | a case of the rule |
| S6 no login | A review GitHub gives no login for requests changes: it holds, named "a deleted account", and another review with no login that approves does not release it | a case of the rule |
| S7 a bot | A bot's review requests changes: it holds, as Q1's default gives | a case of the rule |
| S8 the read fails | The reviews read's call fails, or its answer does not read: the merge holds with a sentence naming the failure, and the next read of the watch reads again | a case of the reviews read |
| S9 many reviews | A request for changes stands on a page of reviews before the newest: it holds | a case of the reviews read over two pages |
| S10 a review lands during the merge | A request submitted after the reviews read and before `gh pr merge` is not seen, and the merge goes, since GitHub's merge takes no review state to match | stated bound, no case |
| S11 the order of the holds | Where a request stands and the base's tip is missing, the runs have not ended or no method stands, `held` gives the request's sentence | a case of the merge's decision |
| S12 checks running | Where a check still runs, the reviews are not read, and the line reads as it does today | a case of the merge's decision |
| S13 not delegated | Where nothing was asked of Owlery, no reviews read is made and H1 never stands | a case of the merge's decision |
| S14 the press | With a request of dana's stored, the button reads "Merge", stays pressable, and its sentence names dana; a press merges | a case of the button's view, and a `daemon` case of the press with the stored event |
| S15 the press with nothing standing | With no request stored, or dana's later approval stored, the sentence reads as it does today | a case of the button's view |
| S16 older builds | A daemon or a store of an earlier build holds no H1, so the line has no row `changes`. A client of an earlier build that receives `changes` shows the waiting state with no words for its row (G6) | a case of the line's rule over a work item with no H1 |
| S17 interruption | Where the daemon closes during the reviews read, the call ends, nothing merges and nothing is stored, as for the other reads of a merge | the existing close cases of the watch, run with the new read |
| S18 the real path | A pull request of a work item whose merge the person delegated, with a real request for changes by a second login: the merge holds, and goes once that login approves | `frame/questions.md` Q2 |

## User flow

The work changes a flow the person follows: a person who delegated the merge of a work item's pull request now sees the merge wait on the work item's line while a colleague's request for changes stands, and then either waits for the colleague's approval or presses "Merge", whose sentence says which requests it merges over. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `PullRequest.changesHold?: (string \| null)[]` in `apps/desktop/src/shared/protocol-github.ts`. It names each author whose request for changes held Owlery's delegated merge at the watch's last read of the pull request, as a login or as null for a review GitHub gives no login for, oldest first by the time of that request. It stands only where that read held the merge for requests for changes, and only on an open pull request. It is absent otherwise. The watch's read and the press drop it where they drop `held`. A daemon of an earlier build, and a store it wrote, hold none, and a client reads its absence as no such hold | phase 2's line rule and line words; every client through the line's state |
| H2 | The line's row `waiting`, `changes`, with `changes` added to `LineWhy`. It holds where the work item's pull request is open and H1 names at least one author. It stands after the row `waiting`, `wrote` and before the row `working`, `checks`, and its `since` is null | every client: the lists, the bell, the summary and the phone. A client of an earlier build reads `changes` as a row it has no words for |
| H3 | `apps/desktop/src/shared/changes-requested.ts` gives the rule of *Scope* item 1 over reviews, each given with its author's login or null, its state read as `approved`, `changes-requested` or another, its time in ISO 8601 and GitHub's id | phase 1's reviews read, and phase 2's button sentence over the stored review events of G3 |

## Rule changes

- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: A pull request whose head lacks the base's tip waits, since GitHub runs no check again when a base moves.
  to: A pull request whose head lacks the base's tip waits, since GitHub runs no check again when a base moves. A work item's pull request waits too while a review requests changes that no later review of the same login approves and that nobody dismissed on GitHub, a bot's among them, a review that only comments changing nothing, and the work item's line says so, naming who requested the changes. Owlery reads every review of the pull request for that in the merge's turn, right before it asks GitHub to merge, and it holds the merge where that read fails. A request submitted after that read is not seen. A colleague's request for changes is the one hold a person does not want a merge they delegated earlier to override. The release's merge reads no review.
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: GitHub's own rules on the base, its required checks among them, decide the rest: the view says beside the button where GitHub reports a conflict, a blocked merge or a head out of date, and shows GitHub's reason where it refuses.
  to: GitHub's own rules on the base, its required checks among them, decide the rest: the view says beside the button where GitHub reports a conflict, a blocked merge or a head out of date, and shows GitHub's reason where it refuses. A review that requests changes does not hold the press: the view names, beside the button, each login whose request for changes stands, as the last read of the pull request's comments gave them, and the press merges over them.
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/release-close.test.ts apps/desktop/test/daemon-release-close.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/release-close.test.ts apps/desktop/test/daemon-release-close.test.ts apps/desktop/test/changes-requested.test.ts apps/desktop/test/merge-reviews.test.ts apps/desktop/test/watch-merge.test.ts
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: head가 base의 끝 커밋을 품지 않은 PR은 기다립니다. base가 움직여도 GitHub은 검사를 다시 돌리지 않기 때문입니다.
  to: head가 base의 끝 커밋을 품지 않은 PR은 기다립니다. base가 움직여도 GitHub은 검사를 다시 돌리지 않기 때문입니다. 작업의 PR은 리뷰 하나가 변경을 요청했고, 같은 로그인이 뒤에 남긴 리뷰가 승인하지 않았고, 누구도 GitHub에서 그 요청을 기각하지 않은 동안에도 기다립니다. 봇의 리뷰도 여기에 들고, 의견만 남긴 리뷰는 아무것도 바꾸지 않으며, 작업의 줄은 누가 변경을 요청했는지 대며 기다린다고 말합니다. Owlery는 이를 위해 머지 차례에서 GitHub에 머지를 청하기 바로 전에 PR의 리뷰를 모두 읽고, 그 읽기가 실패하면 머지를 멈춥니다. 그 읽기 뒤에 올라온 요청은 보지 못합니다. 동료의 변경 요청은 사람이 앞서 맡긴 머지가 넘어서지 않기를 바라는 단 하나의 멈춤입니다. 릴리스의 머지는 리뷰를 읽지 않습니다.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: GitHub이 충돌, 막힌 머지, 뒤처진 head를 알리면 작업 화면이 단추 옆에서 그것을 말하고, GitHub이 거절하면 GitHub이 댄 까닭을 보입니다.
  to: GitHub이 충돌, 막힌 머지, 뒤처진 head를 알리면 작업 화면이 단추 옆에서 그것을 말하고, GitHub이 거절하면 GitHub이 댄 까닭을 보입니다. 변경을 요청한 리뷰는 누름을 막지 않습니다. 작업 화면은 PR의 댓글을 마지막으로 읽은 대로, 변경 요청이 서 있는 로그인을 단추 옆에 하나하나 대고, 누르면 그 요청을 넘어 머지합니다.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/release-close.test.ts apps/desktop/test/daemon-release-close.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/release-close.test.ts apps/desktop/test/daemon-release-close.test.ts apps/desktop/test/changes-requested.test.ts apps/desktop/test/merge-reviews.test.ts apps/desktop/test/watch-merge.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: it waits where its open pull request holds a person's writing that asks something, which the person has neither handed to the crafter nor set aside; it is in progress while its pull request's checks run
  to: it waits where its open pull request holds a person's writing that asks something, which the person has neither handed to the crafter nor set aside; it waits where Owlery holds a merge the person delegated because a review requests changes, and names who requested them; it is in progress while its pull request's checks run
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 열린 PR에 사람이 무언가를 묻는 글을 썼고 사람이 그것을 crafter에게 넘기지도 치워 두지도 않았으면 기다립니다.
  to: 열린 PR에 사람이 무언가를 묻는 글을 썼고 사람이 그것을 crafter에게 넘기지도 치워 두지도 않았으면 기다립니다. 사람이 맡긴 머지를 리뷰의 변경 요청 때문에 Owlery가 멈추고 있으면 기다리고, 누가 변경을 요청했는지 댑니다.
- change
  file: docs/design.md
  section: Components and their states
  from: Where GitHub reports a conflict, that the base's rules block the merge or that the head is out of date, the sentence goes on with "GitHub reports a conflict with main.", "GitHub reports that the rules of main block the merge." or "GitHub reports that the head is out of date with main.", and the button stays pressable, since GitHub decides the merge.
  to: Where GitHub reports a conflict, that the base's rules block the merge or that the head is out of date, the sentence goes on with "GitHub reports a conflict with main.", "GitHub reports that the rules of main block the merge." or "GitHub reports that the head is out of date with main.", and the button stays pressable, since GitHub decides the merge. Where a review of another login requests changes that no later review of that login approves and that nobody dismissed, the sentence ends with "It merges over the changes dana requested.", naming each such login oldest first, as "dana and lee" or "dana, lee and kim", and "a deleted account" for a review GitHub gives no login for, and the button stays pressable, since the press is the person's own merge.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: GitHub가 충돌, base의 규칙이 머지를 막음, head가 base보다 뒤처짐을 알리면, 문장은 이어서 "GitHub reports a conflict with main.", "GitHub reports that the rules of main block the merge.", "GitHub reports that the head is out of date with main."이라고 말하고, 머지는 GitHub가 정하므로 단추는 그대로 누를 수 있습니다.
  to: GitHub가 충돌, base의 규칙이 머지를 막음, head가 base보다 뒤처짐을 알리면, 문장은 이어서 "GitHub reports a conflict with main.", "GitHub reports that the rules of main block the merge.", "GitHub reports that the head is out of date with main."이라고 말하고, 머지는 GitHub가 정하므로 단추는 그대로 누를 수 있습니다. 다른 로그인의 리뷰가 변경을 요청했고, 그 로그인이 뒤에 남긴 리뷰가 승인하지 않았고, 누구도 그 요청을 기각하지 않았으면, 문장은 "It merges over the changes dana requested."로 끝나며, 그런 로그인을 먼저 요청한 순서로 "dana and lee"나 "dana, lee and kim"처럼 대고, GitHub가 로그인을 주지 않는 리뷰는 "a deleted account"라고 댑니다. 누름은 사람 자신의 머지이므로 단추는 그대로 누를 수 있습니다.

## Removes

- nothing
  why: The work adds a hold, a row and a sentence, and takes nothing out of the tree.

## What the daemon could do beyond the issue

- **The release's merge waits on a request for changes too.** `beyond the scope`. The close of a release reads its own merge (G8), and a colleague's request for changes on the release's pull request is a hold of the same kind. The module of *Scope* item 2 serves that read as it stands. A follow-up draft holds it.
- **A requested reviewer who has not reviewed.** `beyond the scope`. GitHub lists the reviewers a pull request asks for, and a person who asked for a colleague's review may want a delegated merge to wait for it. That is a new condition a person chooses, not a defect. A follow-up draft holds it.
- **How long each delegated merge waited on a review.** `beyond the scope`. The daemon sees every hold and merge on the machine, and the summary could tell the person how long reviews held their merges across work items. It is a new view.
- **The line names who requested changes as soon as the comments read stores the request, before the checks pass.** `beyond the scope`. The row of a person's writing already names the writer until the person hands or sets the request aside, and a row that reads the stored events before the merge's reads would give the line a second source for the hold.

Framed 2026-12-17 by framer, before the build.
