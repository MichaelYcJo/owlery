# Design: the view offers "Merge" while the pull request stage stopped (#1388)

## Grounding

The tree as read at `59a1f079e`, the base of `release/v0.10.1`. #1374's work, which this work stands on and which the release branch does not hold at that commit, was read on 2026-12-17 from `origin/fix/1374-stopped-pull-request-stage-restart` with `git show` and `git diff`, as `frame/plan.md` *Overlap with the release* states.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *What holds for every workflow*, item 7, the sentence that opens "At the press the daemon reads the branch's head" | It lists every condition a person's press of "Merge" is held by, and says no other holds it. The two refusals of *Scope* item 1 are such conditions, so the sentence gains them in both editions (`## Rule changes`). |
| `docs/product.md` *The inspection*, the paragraph that opens **A person merges a work item's open pull request from its view while the inspection is cleared at its head, or on a hotfix branch.** | It says where the button stands disabled with its reason. The two refusals add two such places, in both editions (`## Rule changes`). |
| `docs/design.md` *Components and their states*, the row "The merge button of a view's pull request" | It says where the button reads "Merge" at a cleared head, and its *Disabled* cell lists where it stands at 45% of its strength. Both change, in both editions (`## Rule changes`). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The work changes a view, so its pull request carries that view's screenshot, and the run's list and its scene name it (*Scope* item 4). |
| `docs/architecture.md` *Overall layout* | A file under `apps/desktop/src` and `apps/desktop/test` passes 1,000 lines only where `scripts/file-sizes.mjs` lists it (G9). The work adds no subject: the two refusals are judgments of what the merge offers, the subject of `apps/desktop/src/shared/merge-offer.ts` (`frame/plan.md` *Alternatives considered*). |
| `docs/testing.md` *The runs of a work item* | Each phase runs the files `node apps/desktop/scripts/tests-reading.mjs` lists for its paths, the built-app files where it changed what the app is built from, the typecheck, and each changed file of the layers `process`, `daemon`, `pty` and `app` once slowed (`frame/plan.md` *Phases*). |
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 names what produces the symptom. It stands in the repository and is what the issue asks to change, so the frame changes it as the issue asks. |

**G1. What produces the symptom: the merge offer reads neither the chain nor whether the pull request carries the cleared head's body** (read). `apps/desktop/src/shared/merge-offer.ts` gives `cleared` for an open pull request that is no draft wherever the daemon's reading of the branch holds a cleared inspection at its head. It reads neither the work item's `chain` nor the stored pull request's `pushed`. The window draws the button by it (`apps/desktop/src/renderer/view/merge-pull-request.ts`), and the daemon's press refuses by it and by GitHub's head matching the branch's head (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`). So the view offers "Merge" in the state the issue names. The offer stands in the repository, and it is what the issue asks to change.

**G2. A failed pull request stage leaves the stored pull request as it was** (read). `apps/desktop/src/daemon/daemon-pull-request.ts` stores the pull request only after its send and its read both succeeded, as #1374's frame G4 also reads it. `apps/desktop/src/shared/protocol-github.ts` defines `pushed` as the commit the stage or a person's press last pushed, the head of a pull request the look found open and adopted, or the head whose body the watch rewrote. So where the push reached GitHub and the body's edit failed, `pushed` still names the earlier commit.

**G3. The watch rewrites such a body, and leaves it stale while its rewrite fails** (read). `apps/desktop/src/daemon/pull-request-watch.ts` follows an open pull request of a work item whose chain does not run, a stopped chain's among them. It rewrites the body where GitHub's head is not `pushed` and the daemon's last read of the branch found that head cleared, at most once in each rest wait after a failed try. `apps/desktop/src/daemon/daemon-pull-request.ts` sets `pushed` to that head where the rewrite went, and only logs a failed rewrite. So GitHub's head can differ from `pushed` at a cleared head, with a body that carries an earlier inspection, after a stopped stage and after a person's own push alike, for as long as the rewrite does not go through.

**G4. The daemon's press judges the merge offer over the stored work item and the pull request it reads again** (read). `apps/desktop/src/daemon/daemon-merge-pull-request.ts` passes the stored work item, whose `chain` the store holds (`apps/desktop/src/daemon/repositories.ts`), with the inspection read at the branch's head and the pull request read again with `gh pr view`, to the merge offer, and refuses with the offer's sentence before any `gh pr merge`. The read again holds no `pushed` (`Viewed` in `apps/desktop/src/daemon/github.ts`), so the pull request the offer judges keeps the stored `pushed` beside GitHub's head as read at the press. A refusal of the offer therefore refuses the press too, with no change to that file.

**G5. #1374's retry is the stage's way forward, and its offer is one shared rule** (read on 2026-12-17 from `origin/fix/1374-stopped-pull-request-stage-restart`; executed: `git show origin/release/v0.10.1:apps/desktop/src/shared/pull-request-retry.ts` exits 128, so the release branch does not hold it at `59a1f079e`). `apps/desktop/src/shared/pull-request-retry.ts` offers the stage again where the work item is not archived, has a branch, holds a cleared inspection at its head, its pull request has not merged, and its chain is `stopped` with a newest stage of the kind `pull-request` that `failed`. The view draws "Retry pull request" by it, before the place of the merge button, and #1374 left the merge button standing beside it (#1374's `frame/design.md` *Scope*, out item 3).

**G6. Owlery's own delegated merge already holds on a stale body** (read). `apps/desktop/src/daemon/chain/pull-request.ts` owes no delegated merge unless the check `inspection` concluded `SUCCESS` on the pull request's head. The check's body arm (`pr-check/skills/code-review/scripts/chain_check.py`) refuses an inspection section that is no work item's newest verdict block at HEAD. So the defect stands at the person's press alone (*Scope*, out item 2).

**G7. Every stored pull request holds `pushed`** (executed: `git log -S"pushed: string"` over `apps/desktop/src/shared/protocol-github.ts` and `apps/desktop/src/shared/protocol.ts`, whose oldest commit, `70504e25b`, is held by tag `v0.0.2`). A daemon of an earlier build that sends no `chain` is read by the window as one with no chain (`apps/desktop/src/shared/protocol-work-item.ts`).

**G8. GitHub merges at a matching head whatever the body says** (read: the issue's *What happens*). `apps/desktop/src/daemon/daemon-merge-pull-request.ts` names only the head with `--match-head-commit`. No run here reached GitHub, and the work does not turn on it: the refusals stand before any call of `gh`.

**G9. The files the work grows, against the bound of `scripts/file-sizes.mjs`** (executed: `wc -l` at `59a1f079e`, and `git diff --stat` of #1374's branch). The guide is 800 lines and the limit 1,000. `apps/desktop/src/shared/merge-offer.ts` stands at 74, `apps/desktop/src/renderer/view/merge-pull-request.ts` at 79, `apps/desktop/test/merge-offer.test.ts` at 99, `apps/desktop/test/merge-pull-request-view.test.ts` at 134 and `apps/desktop/test/daemon-merge-pull-request.test.ts` at 300. Of the screenshot run's files, `apps/desktop/test/screenshots-views.ts` stands at 874, past the guide, `apps/desktop/test/screenshots-app.ts` at 706 and `apps/desktop/test/screenshots-scene.ts` at 591, and #1374 adds 15, 11 and 10 lines to them. The work adds a few arms and a scene's work item, far under the room left.

**G10. The screenshot run's other pull requests keep their offer** (read). `apps/desktop/test/screenshots-app.ts` stores the finished work item's open pull request with `pushed` equal to its head, and the views `merge-lapsed` and `merge-hotfix` reach the lapsed and the hotfix arms (`docs/design.md` *A pull request that changes the window carries its screenshots*). So the second refusal leaves their shots as they are.

**G11. The diff changes what the built app is built from and what the window draws** (read). `Check inputs` in `agentory/config.json` selects `apps/desktop/src/` for `test:app`, and `apps/desktop/src/shared/` and the screenshot files for `screenshots`. So the built-app files belong to phase 1, and the screenshot run to phase 2.

**G12. The policy root has no index** (executed: `ls docs`). `docs/README.md` does not stand, so each `file:` of `## Rule changes` is the document that states the rule, with its `.ko.md` edition, as #1374's frame wrote its operations.

**G13. The check lines of the changed rules already name the cases the work adds to** (read). The check line under `docs/iadd.md` *What holds for every workflow* names `apps/desktop/test/merge-offer.test.ts` and `apps/desktop/test/daemon-merge-pull-request.test.ts`, and the one under the paragraph of `docs/product.md` names those and `apps/desktop/test/merge-pull-request-view.test.ts`. So no check line changes.

**G14. Each `from` of `## Rule changes` stands in its section of the documents as #1374's branch holds them** (executed on 2026-12-17: a probe in the framer's scratch directory ran the plugin's `skills/settle/scripts/rule_changes.py`, its `parse` over this design and its `apply_op` over each document `git show origin/fix/1374-stopped-pull-request-stage-restart:docs/<file>` gave, and printed no error and each operation placed). The operations on `docs/design.md` *A pull request that changes the window carries its screenshots* and its `.ko.md` edition quote the `to` that #1374's build wrote as their `from`, as `skills/settle/rule-changes.md` *Rule changes* asks of a text another pending design writes.

## Scope

In:

1. **Two refusals of the merge offer, in `apps/desktop/src/shared/merge-offer.ts`** (H1). At a cleared head, the merge is refused while #1374's offer of the stage stands (S1, S2, S4), and otherwise while GitHub's head of the pull request is not the commit Owlery last sent with its body (S5). The window draws the button by it and the daemon's press refuses by it (G4), so the view and the press read one rule.
2. **The cases of each arm**: the offer's, the view's words, and a press the daemon refuses with no `gh pr merge` (S1, S5, S8).
3. **The comments and docstrings that state what the merge offers.** `git grep -n "cleared head" 59a1f079e -- apps/desktop/src/shared/merge-offer.ts apps/desktop/src/renderer/view/merge-pull-request.ts apps/desktop/src/renderer/merge-pull-request.ts apps/desktop/src/daemon/daemon-merge-pull-request.ts` (executed) prints the head comment of `apps/desktop/src/renderer/view/merge-pull-request.ts`, the docstring of `mergeShown` there, and the docstring of `MergeOffer` in `apps/desktop/src/shared/merge-offer.ts`. With them goes the docstring of `mergeOffer`, which lists the offer's arms (read). The comments of `apps/desktop/src/daemon/daemon-merge-pull-request.ts` name the offer without its arms, and hold as they stand. `frame/plan.md` leaves each further place by a row.
4. **The screenshot run's scene gains a work item whose pull request stage stopped after its pull request opened**, and its view is added to the run's list (S9, `## Rule changes`).
5. **The operations of `## Rule changes`**, each written by the phase that `frame/plan.md` *Phases* names.

Out:

1. **#1374's retry itself**: its control, its press and its run stand as #1374 built them. This work reads its offer (G5) and changes none of it.
2. **Owlery's delegated merge**: it already holds on the check `inspection`, which refuses a stale body (G6).
3. **The watch's rewrite of a body, and its failure**: it stays as it is (G3). That a failed rewrite is only logged is a follow-up draft (*What the daemon could do beyond the issue*).
4. **A merge GitHub refuses where the push did not reach it**: the issue says it needs nothing. The first refusal covers it in the view anyway, since the chain stands stopped there (S2).
5. **What other states of the merge say, as #1359 and #996 hold them**: the issue names them as other states.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The issue's state: the push reached GitHub, the body's edit failed | Given a work item whose pull request is open and no draft, whose inspection is cleared at its branch's head, and whose chain stopped where its pull request stage failed. Then the view's merge button reads "Merge" and stands disabled, and its sentence says that the work item's chain stopped where its pull request stage failed, that the pull request does not merge until that stage runs again, and that "Retry pull request" runs it. "Retry pull request" stands above it, as #1374 draws it. A press from a window of an earlier build is refused with that sentence, with no `gh pr merge` called. | cases of `apps/desktop/test/merge-offer.test.ts`, of the view's words and of the daemon's press; the run on the real path of `frame/plan.md` *Phases* row 1 |
| S2. The push did not reach GitHub | Given the same, where the stage failed at its push. Then the view says the same as in S1, before any press reaches GitHub. | a case of the offer |
| S3. After the retry rests | Given S1, after the person pressed "Retry pull request" and the chain rested at the end of its route with the pull request carrying the cleared head. Then the button reads "Merge", enabled, with the sentence of a cleared head as today. | a case of the offer; the run on the real path |
| S4. The watch rewrote the body while the chain stays stopped | Given S1, after the watch's rewrite went through (G3), so the stored pull request's `pushed` is its head, while the chain still stands stopped. Then the button stays disabled with S1's sentence until the retry runs, which finds the stage carried and rests with no call of `gh` (#1374's S6), and S3 follows. | a case of the offer |
| S5. GitHub's head is not the commit Owlery sent with the body | Given a work item whose pull request is open and no draft, whose inspection is cleared at its head, whose chain does not stand stopped at a failed pull request stage, and whose stored pull request's `head` is not its `pushed`, as after a person's own push whose body the watch has not rewritten. Then the button reads "Merge" and stands disabled, and its sentence names GitHub's head by its first seven characters, says Owlery did not send that commit with the pull request's body, so the body does not carry the inspection cleared there, and that the pull request does not merge. No "Retry pull request" stands. A press is refused with that sentence, judged against GitHub's head as the press reads it again (G4), so a press from a view that read the pull request before the push is refused too. Once the watch's rewrite goes through, the button reads "Merge", enabled. | cases of the offer, of the view's words and of the daemon's press, with the stand-in for `gh` reading a head that is not the stored `pushed` |
| S6. The states that do not change | A draft, a lapsed inspection, a route that took no inspection, no inspection at all, a hotfix branch whose head holds no cleared inspection, a merged pull request, and a cleared head whose chain does not stand stopped at a failed pull request stage and whose pull request's `head` is its `pushed`, each give the offer they give today. A hotfix branch whose head holds a cleared inspection takes S1 and S5 as any cleared head does. | the existing cases of `apps/desktop/test/merge-offer.test.ts`, which stand as they are; a case of a hotfix branch at a cleared head |
| S7. Concurrency and interruption | A press while the chain runs is refused as today, with the sentence that the chain runs. The work stores nothing: each refusal is read from values the daemon already stores and sends, so a daemon's end and its next start leave the offer as those values give it. | the existing cases of the press |
| S8. Builds of different ages | A window of this build against a daemon of an earlier build draws the button by its own offer, so it stands disabled in S1 and S5. A daemon that sends no `chain` gives no first refusal (G7). A window of an earlier build against this daemon offers "Merge", and its press is refused with the sentence of S1 or S5, which the window shows under the button. | a case of the daemon's press |
| S9. The screenshots | The screenshot run's scene holds a work item whose pull request is open, whose inspection is cleared at its head and whose chain stopped where its pull request stage failed, and its view shows "Retry pull request" above "Merge" disabled with S1's sentence. | `apps/desktop/test/screenshots.test.ts` and the screenshot run |

## User flow

The person who merges a work item's pull request from its view follows a changed flow. Where the work item's chain stopped at its pull request stage, the person now presses "Retry pull request", waits for the chain to rest, and only then presses "Merge". Where GitHub's head is not the commit Owlery sent with the body, the person waits for Owlery's rewrite of the body before the merge. So the work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `mergeOffer` of `apps/desktop/src/shared/merge-offer.ts` reads the work item's `chain` beside the fields it reads today, and keeps its arms in their order with two added after the draft's arm. Where the inspection is cleared at the head, it gives `{ is: "refused", why }` where `pullRequestRetry` of `apps/desktop/src/shared/pull-request-retry.ts` (#1374's H2) answers with a `commit`, `why` being the sentence of S1. Otherwise, where the pull request's `head` is not its `pushed`, it gives `{ is: "refused", why }`, `why` being the sentence of S5. Otherwise it gives `cleared`, as today. The arms that follow, the hotfix's among them, are reached only where the inspection is not cleared, as today. | the window's merge button (`apps/desktop/src/renderer/view/merge-pull-request.ts`); the daemon's press (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`); phase 2's scene |

## Rule changes

- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: and merges only where the pull request is open and no draft, its head on GitHub is the branch's head, and the inspection is cleared at that head or the branch is a hotfix branch
  to: and merges only where the pull request is open and no draft, its head on GitHub is the branch's head, and either the inspection is cleared at that head, the work item's chain does not stand stopped where its pull request stage failed, and that head is the commit the pull request stores as sent: the commit Owlery last sent with the pull request's body, or, for a pull request a person or a pane's session opened and Owlery found open, the head it was found at, whose body Owlery did not write and rewrites only once that head moves (issue #1463), or no inspection is cleared at that head and the branch is a hotfix branch
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 그 head에서 검수가 합격이거나 브랜치가 hotfix 브랜치일 때만 머지합니다
  to: 그 head에서 검수가 합격이고 작업의 체인이 PR 단계가 실패한 곳에서 멈춰 있지 않으며 그 head가 PR이 보냈다고 저장한 커밋, 곧 Owlery가 PR 본문과 함께 마지막으로 보낸 커밋이거나, 사람이나 pane의 세션이 열어서 Owlery가 열려 있는 것을 찾은 PR이면 찾았을 때의 head이고, 그 본문은 Owlery가 쓰지 않았으며 그 head가 움직인 뒤에야 Owlery가 다시 쓰는 것(이슈 #1463)이거나, 그 head에 합격한 검수가 없고 브랜치가 hotfix 브랜치일 때만 머지합니다
- change
  file: docs/product.md
  section: The inspection
  from: It stands disabled, with the reason under it, where the pull request is a draft or its head holds no cleared inspection, naming the commit that lapsed one where one did, and the way back to a cleared inspection stands beside it.
  to: It stands disabled, with the reason under it, where the pull request is a draft or its head holds no cleared inspection, naming the commit that lapsed one where one did, and the way back to a cleared inspection stands beside it. At a cleared head it stands disabled too, with the reason under it, where a press would be refused by the conditions [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives on the work item's chain or on the commit the pull request stores as sent, and "Retry pull request" stands above it where the work item's pull request stage stopped, which runs that stage again. The button does not read the branch's head, so where GitHub's head is not that head it stays pressable, and the press refuses.
- change
  file: docs/product.ko.md
  section: 검수
  from: PR이 draft이거나 head에 합격한 검수가 없으면 단추는 눌리지 않고 그 밑에 까닭이 서며, 검수가 효력을 잃었으면 그 효력을 잃게 한 커밋을 밝히고, 합격한 검수로 돌아가는 길이 그 옆에 섭니다.
  to: PR이 draft이거나 head에 합격한 검수가 없으면 단추는 눌리지 않고 그 밑에 까닭이 서며, 검수가 효력을 잃었으면 그 효력을 잃게 한 커밋을 밝히고, 합격한 검수로 돌아가는 길이 그 옆에 섭니다. 합격한 head에서도 [docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7가 말하는 조건 가운데 작업의 체인에 대한 조건이나 PR이 보냈다고 저장한 커밋에 대한 조건에 누름이 거절당할 때는 단추가 눌리지 않고 그 밑에 까닭이 서며, 작업의 PR 단계가 멈춘 곳에서는 그 위의 "Retry pull request"가 그 단계를 다시 돌립니다. 단추는 브랜치의 head를 읽지 않으므로, GitHub의 PR head가 그 head가 아닐 때 단추는 그대로 눌리고 누름이 거절됩니다.
- change
  file: docs/design.md
  section: Components and their states
  from: Where the pull request is open and no draft and the inspection is cleared at the head, the button says "Merge"
  to: Where the pull request is open and no draft, the inspection is cleared at the head, and neither of the conditions [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives on the work item's chain and on the commit the pull request stores as sent refuses a press, the button says "Merge"
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: PR이 열려 있고 draft가 아니며 head에서 검수가 합격이면, 단추는 "Merge"라고 말하고
  to: PR이 열려 있고 draft가 아니며 head에서 검수가 합격이고, [docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7가 말하는 조건 가운데 작업의 체인에 대한 조건과 PR이 보냈다고 저장한 커밋에 대한 조건이 누름을 거절하지 않으면, 단추는 "Merge"라고 말하고
- change
  file: docs/design.md
  section: Components and their states
  from: Where the pull request is a draft, or, on a branch that is no hotfix branch, the inspection lapsed, the route took no inspection or the head holds no inspection: 45% of its strength, and the sentence says why,
  to: Where the pull request is a draft, or, on a branch that is no hotfix branch, the inspection lapsed, the route took no inspection or the head holds no inspection, or, at a cleared head on any branch, one of those two conditions would refuse a press, with the control that retries a stopped pull request stage standing above it where that stage stopped: 45% of its strength, and the sentence says why,
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: PR이 draft이거나, hotfix 브랜치가 아닌 브랜치에서 검수가 실효되었거나 경로가 검수를 거치지 않았거나 head에 검수가 없으면:
  to: PR이 draft이거나, hotfix 브랜치가 아닌 브랜치에서 검수가 실효되었거나 경로가 검수를 거치지 않았거나 head에 검수가 없거나, 어느 브랜치든 합격한 head에서 그 두 조건 가운데 하나가 누름을 거절하게 되면, 그 단계가 멈춘 곳에서는 멈춘 PR 단계를 다시 돌리는 조작이 그 위에 서고:
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: the view of a work item whose pull request stage stopped with no pull request stored, which offers "Retry pull request" in its place, and the view of a work item on a hotfix branch
  to: the view of a work item whose pull request stage stopped with no pull request stored, which offers "Retry pull request" in its place, the view of a work item whose pull request stage stopped after its pull request opened, which offers "Retry pull request" above "Merge" standing disabled, and the view of a work item on a hotfix branch
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 저장된 PR 없이 PR 단계가 멈춰 그 자리에 "Retry pull request"를 내놓는 작업의 화면,
  to: 저장된 PR 없이 PR 단계가 멈춰 그 자리에 "Retry pull request"를 내놓는 작업의 화면, PR이 열린 뒤 PR 단계가 멈춰 "Retry pull request" 아래에 "Merge"가 눌리지 않고 서는 작업의 화면,
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The app opens on a temporary repository with twenty-four invented work items:
  to: The app opens on a temporary repository with twenty-five invented work items:
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 앱은 지어낸 작업 스물네 개가 있는 임시 저장소에서 열립니다.
  to: 앱은 지어낸 작업 스물다섯 개가 있는 임시 저장소에서 열립니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: one holds a cleared inspection at its head, no pull request, and a chain that stopped where its pull request stage failed, so its view offers "Retry pull request" where "Open pull request" would stand,
  to: one holds a cleared inspection at its head, no pull request, and a chain that stopped where its pull request stage failed, so its view offers "Retry pull request" where "Open pull request" would stand, one holds a cleared inspection at its head, an open pull request, and a chain that stopped where its pull request stage failed, so its view offers "Retry pull request" above "Merge" standing disabled,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 하나는 머리에 통과한 검수가 있고 풀 리퀘스트는 없으며 PR 단계가 실패한 곳에서 멈춘 체인으로 저장되어 있어 화면이 "Open pull request" 자리에 "Retry pull request"를 내놓고,
  to: 하나는 머리에 통과한 검수가 있고 풀 리퀘스트는 없으며 PR 단계가 실패한 곳에서 멈춘 체인으로 저장되어 있어 화면이 "Open pull request" 자리에 "Retry pull request"를 내놓고, 하나는 머리에 통과한 검수와 열린 풀 리퀘스트가 있고 PR 단계가 실패한 곳에서 멈춘 체인으로 저장되어 있어 화면이 "Retry pull request" 아래에 눌리지 않는 "Merge"를 내놓고,

## Removes

- nothing
  why: The work adds two refusals of the merge offer and a work item of the screenshot run's scene, and takes nothing out of the tree. Each existing case of the merge offer, the view and the press keeps what it asserts (S6, G10), but the built-app case of the way back, `apps/desktop/test/merge-pull-request-way-back-view.test.ts`, which now asserts that the press of "Merge" after the way back with `Destination: stop` is refused with S5's sentence and calls no `gh pr merge`.

## What the daemon could do beyond the issue

The daemon sees every work item's chain, every pull request it follows and every call of the person's `gh` it makes, so it knows more of a pull request's body than the view says.

- **Taken here, inside the scope, cheap: the press refuses by the same rule the view draws by** (G4). The daemon's press already judges the merge offer at the press, so a window of an earlier build cannot merge in the state either.
- **Taken here, inside the scope, cheap: a head the daemon did not send with the body** (S5). The same cause gives the issue's state and the state after a person's own push whose body the watch has not rewritten (G3), and the daemon already stores the fact both turn on.
- **Beyond the scope: a failed rewrite of a body says nothing to the person.** The watch only logs it (G3), so a body that stays stale at every try shows only as the disabled button of S5. The daemon could store the failure with the pull request and the view say it, as it says a failed read. Its draft stands in the follow-ups.

Framed 2026-12-17 by framer, before the build.
