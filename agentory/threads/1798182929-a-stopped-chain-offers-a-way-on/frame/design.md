# Design: a stopped chain offers a way on (#927)

The tree as read at `4a369364f2e7513a3476e58190aec08801206fec`.

Words used below. A work item's **chain** is the run of stages the daemon makes for it. The **way-on control** is the button the window draws at the inspection's place of a work item's view, in the commit bar and in the pull request section, which reads "New inspection" or "First inspection" today. The **offer** is what `apps/desktop/src/shared/new-inspection.ts` answers for a work item: the start the control stands for, or the sentence a press is refused with. A chain **waits for something named** where it is `parked`, or `rested` with the field `waits`.

## Scope

1. **One rule says what a work item offers, and it gains the stopped chain and the built head with no verdict** (W1 to W8). The rule stays in `apps/desktop/src/shared/new-inspection.ts`, the one function the daemon judges a press by and the window draws the control by, as H1 states it. It offers nothing on a branch whose head holds no records root, which the daemon tells it (H3, W17).
2. **The control says a third start, "Continue chain"** (W1, W4), in `apps/desktop/src/renderer/view/new-inspection.ts`, with the offer's third value on the protocol as H2 states it. The places that draw the control draw it from that one module, so each follows: the view's foot, the commit bar, the head of a file edited in the Files tab and the pull request section.
3. **The policy says once which state has which way on** (W14): the items of `## Rule changes`, in both editions.
4. **The views of the screenshot run whose drawing the rule changes carry their new shots**, and the work owes `user-flow.md`.

Out, with why:

- **The chains that wait for something named.** A parked chain goes on by its answers, and a chain that rests on a hold by what ends the hold. The hold of the work a build is built after is #1248's, the control it adds among it. A chain whose start its request refuses is #1987's, which stores it as resting on the request's hold. This work offers nothing on either, and W6 holds the edge between the three.
- **A start the daemon makes by itself of a chain that stopped.** A retry answers the stop and not what stopped the chain, and it spends sessions nobody asked for. The person's press is the start.
- **"Retry pull request".** It stays as it is, and the way-on control does not stand where it stands (W7). `frame/plan.md` *Alternatives considered* weighs replacing it.
- **Naming the stage a press runs first** (#1033, closed by the owner on 2026-12-24). It needs a read of the order at each read of a branch, which this rule does not need.
- **A hotfix that merged with no inspection (#936) and the broad gate after a hand commit (#946)**, the other parts of #1298. Neither is a chain at rest.
- **A stop of a chain that waits** (the comment of 2026-12-15 on #1248). It is #1248's.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| W1 A stopped chain goes on | Given a work item whose chain is `stopped` and that offers no retry of its pull request stage, whatever stopped it: a stage that failed, a person's stop of a session or of a gate, a start the daemon refused, a read between two stages that failed. Then the control reads "Continue chain", or "New inspection" where W5 holds. When the person presses it, the chain is stored `running` and its run takes the step the records owe: a stage whose record is committed does not run again, and the stage that left none runs again | a case of `logic` on the offer; a case of `daemon` that starts a stopped chain whose round 1 is committed and reads a fix pass, and no round 1, as the next stage; the built-app case of phase 1 |
| W2 A failed check's pass is owed again | Given a chain that stopped after its broad gate failed and the pass on the failure handed back no close. When the person presses "Continue chain". Then the run's first act is the one the open failure record owes at any start: the pass on that failure, with no run of the check before it where the daemon keeps what the failed run left | a case of `daemon` |
| W3 A built head with no verdict | Given a work item whose chain neither runs, nor stopped, nor waits for something named, whose records hold no verdict, whose branch holds a build (`built`, H4) and whose route takes an inspection. Then the control reads "First inspection" with no pull request open, and the pull request section's refusal no longer ends by naming the pane's chain. A press starts the chain at the step the records owe. A branch that holds no build, or whose route is direct, offers this no more than today, and W19 says what it offers where its chain rested for the person's commit | a case of `logic`; a case of `daemon` on the press |
| W4 The review alone | Given a route that is the review alone, a branch that holds a build, rounds that do not hold at the head (`reviewed` null), and a chain as in W3. Then the control reads "Continue chain" | a case of `logic` |
| W5 A lapsed inspection and a verdict that clears nothing | Given an inspection that lapsed, or no inspection at the head and a newest verdict `withheld` or `undecided`. Then the control reads "New inspection", whether or not the chain stopped, as today | the cases that stand in `apps/desktop/test/new-inspection.test.ts` |
| W6 A chain that waits for something named | Given a chain that is `parked`, or `rested` with `waits` of any value. Then the control does not stand, and a press a window still sends is refused with a sentence that says the chain waits and that what it waits for starts it. Nothing is started and nothing written | a case of `logic` for each value of `waits`; a case of `daemon` on the refused press |
| W7 The pull request stage alone | Given a chain that stopped where its pull request stage failed at a cleared head. Then "Retry pull request" stands as today and the way-on control does not | a case of `logic` |
| W8 Nothing left to run | Given a work item that is archived, whose pull request merged, whose chain runs, or whose branch the daemon has not read. Then the control does not stand, as today | the cases that stand |
| W9 A press the start refuses | Given an offer, and a start the daemon refuses, as where the worktree holds a change no commit holds. Then the refusal's sentence stands under the button, the chain is stored as it was, and the next press after the cause is gone starts it | the built-app case of phase 1 |
| W10 Two presses, two windows | A second press of one work item, from the same window or another, takes its turn after the first and is refused because the chain runs | the case that stands in `apps/desktop/test/daemon-new-inspection.test.ts`, run for the new offer |
| W11 The daemon ends after a press | The chain is stored `running`, so the next daemon reads it as cut and starts it again, as it does for every chain | no new case: `apps/desktop/test/chain-stage-cut.test.ts` holds it |
| W12 Two builds | A window of this build on a daemon of an earlier one, which sends no `built`, offers only what that daemon takes: "New inspection", and "First inspection" where the pull request is open. Neither "Continue chain" nor a first inspection with no pull request stands there. A window of an earlier build on a daemon of this one draws no control in the states this work adds | a case of `logic` on a work item with no `built` and no `reviewed`, as an earlier daemon sends it |
| W13 One control in each place | The commit bar's place, the file's head's and the pull request section's place of the way back hold the same control with the same words as the view's foot | the cases of `apps/desktop/test/view-new-inspection.test.ts` and of the pull request offer |
| W14 The policy | `docs/architecture.md` states the rule once, `docs/product.md` cites it, and `docs/design.md` names the control's three wordings, in both editions | the items of `## Rule changes` against the diff; `node scripts/documents-check.mjs` |
| W15 A merge GitHub refused (#1641) | Given a cleared head whose open pull request GitHub did not merge, or whose base git cannot merge alone, and a chain that rested at the end of its route. Then the way-on control does not stand, and "Merge" in the pull request section is the way on. Where the chain stopped there at another stage than its pull request stage, "Continue chain" stands at the view's foot and in the Changes and Files tabs, and not beside a "Merge" that takes a press | a case of `logic` for each of the two refusals |
| W16 A pane's own chain | Given a work item the control offers a start on, and a pane whose session runs a stage of that work item's chain, or whose broad gate runs or waits. Then a press is refused with a sentence that says so, nothing is started, and the next press after the stage ended starts the chain | a case of `logic`, and one of `pty` in a file of its own, `apps/desktop/test/daemon-new-inspection-pane.test.ts` |
| W17 A branch with no records | Given a branch whose head holds no records root, as in a repository off the Owl Chain, and a build on it, an open pull request or a chain that stopped. A root in the earlier form is none. Then the control stands nowhere, a press an earlier window sends is refused with a sentence that says to set up the records or to move the ones in the earlier form, and the pull request section's refusal, of "Open pull request" or of "Merge", ends with that sentence, but on the direct route, which takes no inspection. Once a commit of the branch brings the root, the control stands as W1 to W5 say | cases of `logic`; a case of `daemon` that takes the root away and brings it back |
| W18 What the refusal of "Open pull request" ends with | Given a refusal with no way back beside it. Under the direct route or the review alone it names no chain, since none gives an inspection there, and on the direct route it says nothing of records either. While the daemon's chain runs, is parked or rests on a hold, it ends with the offer's own sentence of that state, since that chain is the way to the inspection. Where the routing names a crafter and the branch holds no build it names no chain, since a pane hands no build. Otherwise it names the pane's chain | cases of `logic`, one for each of the three states and one for the crafter |
| W19 A chain that rested for the person's commit | Given a chain that rested because the orchestrator judged the route direct with nothing built, and then a build on the branch. Or one that rested because the routing names a crafter and the branch held no plan, and then a committed frame whose plan has a phase still to build. No verdict stands. Then the control reads "Continue chain", and a press judges the route again on the build, or builds to the frame. Before that commit it stands nowhere, and neither does it where every phase of the plan is built. The two sentences the chain rests with say to start the chain again | a case of `logic`; a case of `daemon` that presses in both states |
| W20 A merge of the base is no build | Given a branch with nothing built, once a base that moved is merged in. Then it offers no first inspection, a direct route judged with nothing built offers nothing, a press starts nothing, and the frame of a named crafter still offers "Continue chain". The same holds of the first inspection and of a press once the base branch is gone, and where the base branch's name is one that `record-blocks.ts#ROUND_BASE` does not take. A build beside the merged base offers what its route gives, and once the base took that build, nothing | a case of `logic`; a case of `daemon` over the five states, one with the base branch gone, and one with such a name |

## User flow

The work changes a flow of the person whose work item's chain stopped, and of the person who built a branch in a pane: the view now offers a start of the daemon's chain there. The work owes `user-flow.md`.

## What the daemon could do beyond the issue

None of these is in the work. Each names its cost and whether it meets a condition of `docs/roadmap.md` *Releases and the tracker*.

- **Say beside the button which stage a press runs first.** The daemon reads the order from the records at a start, and would read it at each read of a branch. Cost: that read for every work item with records, and a field on the protocol. #1033 holds it, closed by the owner on 2026-12-24 until it is met in use. Condition: none new.
- **Start a stopped chain again once what refused its start is gone**, as after the person committed the change that refused it. Cost: a rule for which refusals pass by themselves, and sessions spent with no press. Condition: none.
- **Offer the start on the work item's line in the inbox**, so a person sets several stopped chains going without opening each view. Cost: a control on the line and its place in the keyboard's order. Condition: none.
- **Say what the stopped stage had cost before the press**, from the ledger. Cost: small, a sentence at the view's foot. Condition: none.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The offer.** `inspectionOffer` answers `{ offers: "new" \| "first" \| "chain" }` or `{ refused: <sentence> }` from the work item's values alone, by the first of these that holds. (1) Refused: no reading of the branch, an archived work item, a chain `running`, a chain `parked`, a merged pull request, and a branch whose head holds no records root (H3). (2) Refused: the chain is `rested` and holds `waits`; and `pullRequestRetry` offers the pull request stage, whatever the route. (3) Under a route that takes no inspection (`reviewed` holds a commit, or the route is the review alone): `chain` where the chain is `stopped`, or where the route is the review alone, `reviewed` is null and either a build stands or the frame of W19 stands; refused otherwise, as today. (4) `new` where the inspection lapsed. (5) Where the inspection is cleared: `chain` where the chain is `stopped`; refused otherwise. (6) `new` where the newest verdict reads `withheld` or `undecided`. (7) `chain` where the chain is `stopped`. (8) `first` where the records hold no verdict and either the pull request is open, or a build stands and the route is not direct. (9) `chain` where the records hold no verdict and either a build stands and the route is direct by a judgment that read nothing built (`route.left.judged.read` null), or none stands, `buildOwed` holds (H4) and `roles.implementation` is `crafter` (W19). (10) Refused. A build stands where `built` is true, and none where it is false (H4): null is neither. Where `built` is absent, a chain that is `stopped` is read as one that is not. An absent `reviewed`, `waits`, `noRecords`, `roles`, `buildOwed` or `route.left` is read as none. The daemon's `startInspection` judges a press by this function and starts the chain where it offers, whichever value it offers | the daemon at a press; the window's places of the control; the pull request offer, which carries the value as `wayBack` |
| H2 | **The protocol.** `InspectionOffer` gains the value `"chain"`, so `inspectionStarted.offered` can carry it. `startInspection` stays the one request of the control, for the three values, and no request is added. The button of `chain` reads "Continue chain" | a window and a daemon of two builds; phase 2, whose shots show the words |
| H3 | **A branch with no records root.** `WorkItem.noRecords`, optional, `true` where the head of the last reading of the branch holds no `agentory/README.md` that opens with a marker, and absent otherwise. `apps/desktop/src/daemon/records-place.ts#rootlessAt` reads it from git at a head that moved and at a creation, and a read git fails sends nothing. The refusal of the offer there is `NO_RECORDS` of `apps/desktop/src/shared/new-inspection.ts`, which the refusals of "Open pull request" and of "Merge" end with too, but on the direct route | the offer, the pull request offer and the merge offer, in a window and in the daemon. A window of an earlier build reads nothing of it and shows "First inspection" there, whose press this daemon refuses with `NO_RECORDS`; a daemon of an earlier build sends none, so this window offers there what it did |
| H4 | **Whether a build stands, and whether a crafter's is owed.** `WorkItem.built`, `true` where the head differs from what it last shared with the base at a path outside the work item's directory. `apps/desktop/src/daemon/chain/standing.ts#buildAt` gives it by the function `standingOf` reads `Standing.built` by, at the base round 1's record names, or else the stored base branch, or else the commit the work started from, each only where the one before names no commit, so the offer and the chain's order read one build and a base branch that is gone makes none. The daemon reads it where the head moved or its distance from the stored base changed, stores none of it, and sends null where git could not say. `WorkItem.buildOwed`, `true` where the head holds no round record and a `frame/plan.md` with an open phase, or with one the reader refuses. `buildOwedAt` of the same file gives it by the functions `standingOf` reads the rounds and the phases by. The daemon reads it where the head moved, and sends false where git could not say. `buildCommits` stays the count the approval line shows, and no offer reads it | the offer and the refusal of "Open pull request", in a window and in the daemon |

## Rule changes

- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A work item whose chain does not run has one way on for that chain, or none.** A chain that waits for something named goes on by that thing: a parked chain by the answers to its questions, and a chain that rests on a hold by what ends that hold. A chain that stopped where its pull request stage failed at a cleared head offers that stage alone, "Retry pull request". For every other work item, the inspection's place of its view offers a start of the daemon's chain in the cases below, under the words that say which. Where the route is the review alone, it offers "Continue chain" where its chain stopped, where its branch holds a build the rounds do not hold, or where it holds a committed plan with a phase still to build and nothing built and the routing names a crafter, and nothing otherwise. Where the route is direct and the work item's records owe nothing more, it offers "Continue chain" where its chain stopped, and nothing otherwise. In every other case it offers "New inspection" where the inspection at its head lapsed or the newest verdict reads `withheld` or `undecided`. Otherwise it offers "Continue chain" where its chain stopped. Otherwise it offers "First inspection" where the branch holds no verdict, and either its pull request is open or it holds a build and its route is not direct. Otherwise it offers "Continue chain" where the branch holds no verdict and holds what a chain rests for that nothing starts by itself: a build, after the orchestrator judged the route direct with nothing built, or a frame whose committed plan has a phase still to build, where the routing names a crafter and nothing is built. A plan that Owlery cannot read counts as such a plan, so the start says what is wrong with it. A branch holds a build where its head differs, outside the work item's directory, from what it last shared with the base, so a merge of the base is none. The commit the work started from stands in for the base branch where that branch is gone, and where round 1's record names the base by that commit, as it does for a branch whose name the record's `target:` line does not take. What the branch merged from the base then counts as a build. In these cases a cleared head whose chain did not stop offers none: the way on stands in the view's pull request section, "Merge" after a merge GitHub refused among it. A start runs the step the records owe, whatever stopped the chain, so what the records hold as done does not run again, and no round, check or inspection the order owes is passed by. Where the records owe no stage, the chain rests with a sentence that says so. The daemon judges a press by the rule the window draws the button by, and refuses it with the start's own sentence where the chain cannot start, and while a pane of the work item runs a stage of its own chain. A work item that is archived, whose pull request merged, whose branch's head holds no records root, or whose branch Owlery has not read, offers none. Neither does one that none of these cases names, such as one whose branch holds its routing alone and whose chain did not stop.
    check: apps/desktop/test/new-inspection.test.ts apps/desktop/test/daemon-new-inspection.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A branch a person drives takes its inspection from its pane's chain, or from a press of "New inspection" or "First inspection" in the work item's view, which starts the daemon's chain where the inspection lapsed, where the newest verdict reads `withheld` or `undecided`, or where the branch holds no verdict and its pull request is open.
  to: A branch a person drives takes its inspection from its pane's chain, or from a press in the work item's view that starts the daemon's chain, which the paragraph opening **A work item whose chain does not run has one way on** says when the view offers.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The press is refused with the start's own sentence where the chain cannot start, and where none of those holds.
  to: The press is refused with the start's own sentence where the chain cannot start, and where the work item offers none.
- change
  file: docs/product.md
  section: The inspection
  from: It offers "New inspection" where the inspection lapsed, or where the newest verdict on the branch reads `withheld` or `undecided`, and "First inspection" where the branch holds no verdict and its pull request is open, as for a hotfix branch. Once the pull request merged it offers neither.
  to: It offers a start of the daemon's chain, as "New inspection", "First inspection" or "Continue chain", where [docs/architecture.md *Code runs the order, the orchestrator judges*](architecture.md#code-runs-the-order-the-orchestrator-judges) says a work item whose chain does not run offers one. Once the pull request merged it offers none.
- change
  file: docs/product.md
  section: The inspection
  from: A press starts the daemon's chain on the work item, and the chain of the pane's session owes the same steps from the same records: one review round over the commits after the last round,
  to: A press starts the daemon's chain on the work item at the step its records owe. After a lapse that is the way back, and the chain of the pane's session owes the same steps from the same records: one review round over the commits after the last round,
- change
  file: docs/design.md
  section: Components and their states
  from: which holds the control that brings an inspection back, "New inspection" or "First inspection", where the work item offers one and the merge is refused or offered on a hotfix branch
  to: which holds the control that starts the work item's chain, "New inspection", "First inspection" or "Continue chain", where the work item offers one and the merge is refused or offered on a hotfix branch
- change
  file: docs/design.md
  section: Components and their states
  from: At a view's foot, where the work item offers a new inspection or a first one, the place holds after its words a button, "New inspection" or "First inspection", in the form of a button
  to: At a view's foot, where the work item offers a start of its chain, the place holds after its words a button that says which, "New inspection", "First inspection" or "Continue chain", in the form of a button
- change
  file: docs/design.md
  section: Components and their states
  from: while the work item's inspection is lapsed or the work item offers a new inspection or a first one, and nothing while neither holds
  to: while the work item's inspection is lapsed or the work item offers a start of its chain, and nothing while neither holds
- change
  file: docs/design.md
  section: Components and their states
  from: Where the work item offers an inspection, the button "New inspection" or "First inspection" follows that sentence on the same line
  to: Where the work item offers a start of its chain, the button the view's foot holds for it follows that sentence on the same line
- change
  file: docs/design.md
  section: Components and their states
  from: which holds the control that brings an inspection back, "New inspection" or "First inspection", where the work item offers one, and is hidden otherwise, then the main button "Open pull request"
  to: which holds the control that starts the work item's chain, "New inspection", "First inspection" or "Continue chain", where the work item offers one, and is hidden otherwise, then the main button "Open pull request"
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **체인이 돌지 않는 작업에는 그 체인이 나아갈 길이 하나 있거나 없습니다.** 이름이 있는 무언가를 기다리는 체인은 그것으로 이어집니다. 질문 때문에 멈춰 둔 체인은 그 질문의 답으로, 붙잡기에서 쉬는 체인은 그 붙잡기를 끝내는 것으로 이어집니다. PR 단계가 실패한 곳에서 멈춘 체인은 head의 검수가 합격이면 그 단계만을 "Retry pull request"로 내놓습니다. 그 밖의 작업에서는 작업 화면의 검수의 자리가 아래의 경우에 데몬의 체인을 시작하는 단추를 내놓고, 단추의 말이 어느 것인지 말합니다. 리뷰만 받는 경로에서는 체인이 멈췄거나, 브랜치에 회차가 아직 성립하지 않은 구현이 있거나, routing이 crafter를 밝혔고 구현 없이 아직 만들 단계가 남은 계획이 커밋되어 있으면 "Continue chain"을 내놓고, 그 밖에는 아무것도 내놓지 않습니다. 직접 하는 경로이고 작업의 기록이 더 빚진 것이 없으면, 체인이 멈췄을 때 "Continue chain"을 내놓고 그 밖에는 아무것도 내놓지 않습니다. 나머지 경우에는 head의 검수가 효력을 잃었거나 가장 새 판정이 `withheld`나 `undecided`이면 "New inspection"을 내놓습니다. 그렇지 않고 체인이 멈췄으면 "Continue chain"을 내놓습니다. 그것도 아니고 브랜치에 판정이 없으며, PR이 열려 있거나, 브랜치에 구현이 있고 경로가 직접 하는 경로가 아니면 "First inspection"을 내놓습니다. 그것도 아니고 브랜치에 판정이 없으며, 체인이 쉬면서 기다리지만 그것이 생겨도 저절로 시작하지 않는 것이 브랜치에 있으면 "Continue chain"을 내놓습니다. 아무것도 만들지 않았을 때 orchestrator가 경로를 직접 하는 경로로 판단한 뒤에 생긴 구현과, routing이 crafter를 밝혔고 구현이 없을 때, 커밋된 계획에 아직 만들 단계가 남은 프레임이 그것입니다. Owlery가 읽지 못하는 계획도 그런 계획으로 치므로, 무엇이 잘못됐는지는 시작이 말합니다. 브랜치의 head가 베이스와 마지막으로 함께한 상태와 작업 디렉터리 밖에서 다르면 브랜치에 구현이 있는 것이므로, 베이스를 병합한 것은 구현이 아닙니다. 베이스 브랜치가 없어졌거나, 브랜치 이름이 기록의 `target:` 줄에 들어가지 못해 1회차의 기록이 작업을 시작한 커밋으로 베이스를 밝혔으면, 그 커밋이 베이스 브랜치를 대신합니다. 그때는 베이스에서 병합한 것도 구현으로 셉니다. 이 나머지 경우에 head의 검수가 합격이고 체인이 멈추지 않았으면 아무것도 내놓지 않습니다. 그때 나아갈 길은 작업 화면의 PR 부분에 있고, GitHub이 거절한 머지 뒤의 "Merge"도 그 가운데 하나입니다. 시작한 체인은 무엇 때문에 멈췄든 기록이 빚진 단계를 돌립니다. 그래서 기록이 끝났다고 담은 것은 다시 돌지 않고, 순서가 빚진 회차와 검사와 검수는 하나도 건너뛰지 않습니다. 기록이 빚진 단계가 없으면 체인은 그렇다고 말하는 문장과 함께 쉽니다. 데몬은 창이 단추를 그리는 그 규칙으로 누름을 판단하고, 체인이 시작할 수 없으면 시작이 내는 문장 그대로 거절하며, 작업의 칸이 제 체인의 단계를 돌리는 동안에도 거절합니다. 보관된 작업, PR이 머지된 작업, 브랜치의 head에 기록 루트가 없는 작업, Owlery가 브랜치를 아직 읽지 않은 작업은 아무것도 내놓지 않습니다. 위의 어느 경우에도 들지 않는 작업도 그렇습니다. 브랜치에 routing만 있고 체인이 멈추지 않은 작업이 그런 예입니다.
    check: apps/desktop/test/new-inspection.test.ts apps/desktop/test/daemon-new-inspection.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 사람이 직접 모는 브랜치는 그 칸의 체인에서 검수를 받거나, 작업 화면에서 "New inspection"이나 "First inspection"을 눌러 받습니다. 누르면 검수가 효력을 잃었거나, 가장 새 판정이 `withheld`나 `undecided`이거나, 브랜치에 판정이 없고 그 PR이 열려 있을 때 데몬이 체인을 시작합니다.
  to: 사람이 직접 모는 브랜치는 그 칸의 체인에서 검수를 받거나, 작업 화면에서 데몬의 체인을 시작하는 단추를 눌러 받습니다. 작업 화면이 그 단추를 언제 내놓는지는 **체인이 돌지 않는 작업에는 그 체인이 나아갈 길이 하나 있거나**로 시작하는 문단이 말합니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 체인이 시작할 수 없으면 시작이 내는 문장 그대로, 그 어느 것도 아니면 그렇다는 문장으로 누름을 거절합니다.
  to: 체인이 시작할 수 없으면 시작이 내는 문장 그대로, 작업이 아무것도 내놓지 않으면 그렇다는 문장으로 누름을 거절합니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: 검수가 효력을 잃었거나 브랜치의 가장 새 판정이 `withheld`나 `undecided`이면 "New inspection"을 내놓고, 브랜치에 판정이 하나도 없고 그 PR이 열려 있으면, 이를테면 hotfix 브랜치에서는, "First inspection"을 내놓습니다. PR이 머지된 뒤에는 어느 것도 내놓지 않습니다.
  to: 그 자리는 데몬의 체인을 시작하는 단추를 "New inspection", "First inspection", "Continue chain" 가운데 하나로 내놓고, 언제 내놓는지는 [docs/architecture.ko.md 「순서는 코드가, 판단은 orchestrator가」](architecture.ko.md#순서는-코드가-판단은-orchestrator가)에서 체인이 돌지 않는 작업이 무엇을 내놓는지 말하는 문단이 말합니다. PR이 머지된 뒤에는 아무것도 내놓지 않습니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: 누르면 데몬이 그 작업의 체인을 시작하고, 칸의 세션이 돌리는 체인도 같은 기록에서 같은 단계를 빚집니다. 곧 마지막 회차 뒤의 커밋을 놓고 리뷰 한 회차,
  to: 누르면 데몬이 그 작업의 체인을 기록이 빚진 단계에서 시작합니다. 검수가 효력을 잃은 뒤라면 그것이 돌아가는 길이고, 칸의 세션이 돌리는 체인도 같은 기록에서 같은 단계를 빚집니다. 곧 마지막 회차 뒤의 커밋을 놓고 리뷰 한 회차,
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 검수를 되돌리는 컨트롤 "New inspection" 또는 "First inspection"을 담고
  to: 작업의 체인을 시작하는 컨트롤 "New inspection", "First inspection" 또는 "Continue chain"을 담고
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 작업이 새 검수나 첫 검수를 내놓으면, 작업 화면 아래쪽의 검수의 자리는 그 말 뒤에 단추 형태의 단추 "New inspection"이나 "First inspection"을 둡니다.
  to: 작업이 체인의 시작을 내놓으면, 작업 화면 아래쪽의 검수의 자리는 그 말 뒤에 어느 시작인지 말하는 단추 형태의 단추 "New inspection", "First inspection" 또는 "Continue chain"을 둡니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 작업의 검수가 효력을 잃었거나 작업이 새 검수나 첫 검수를 내놓는 동안
  to: 작업의 검수가 효력을 잃었거나 작업이 체인의 시작을 내놓는 동안
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 작업이 검수를 내놓으면 줄에 자리가 있는 한 그 문장 뒤 같은 줄에, 효력을 잃었다는 말이 없으면 홀로 "New inspection"이나 "First inspection" 단추가 서고
  to: 작업이 체인의 시작을 내놓으면 줄에 자리가 있는 한 그 문장 뒤 같은 줄에, 효력을 잃었다는 말이 없으면 홀로 작업 화면 아래쪽이 그 시작에 두는 단추가 서고
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 작업이 검수를 내놓을 때는 검수를 되돌리는 조작 "New inspection"이나 "First inspection"이 서고
  to: 작업이 체인의 시작을 내놓을 때는 작업의 체인을 시작하는 조작 "New inspection", "First inspection" 또는 "Continue chain"이 서고
- change
  file: docs/product.md
  section: The inspection
  from: offers the way back to a cleared inspection beside it.
  to: offers beside it the way back to a cleared inspection where the work item has one.
- change
  file: docs/product.md
  section: The inspection
  from: and the way back to a cleared inspection stands beside it.
  to: and the way back to a cleared inspection stands beside it where the work item has one.
- change
  file: docs/product.ko.md
  section: 검수
  from: 합격한 검수로 돌아가는 길을 그 옆에 내놓습니다.
  to: 작업에 합격한 검수로 돌아가는 길이 있으면 그 옆에 내놓습니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: 합격한 검수로 돌아가는 길이 그 옆에 섭니다.
  to: 작업에 합격한 검수로 돌아가는 길이 있으면 그 옆에 섭니다.
- change
  file: docs/design.md
  section: Components and their states
  from: where no control that brings an inspection back stands beside it, that the work item's pane takes the inspection through its chain
  to: where no control that starts the chain stands beside it, what the way to an inspection is: nothing on the direct route, that the records have to be set up where the branch's head holds no records root, nothing where the route is the review alone, what the daemon's chain does where it runs, is parked or rests on a hold, nothing where the routing names a crafter and the branch holds no build, which a pane does not hand to one, and otherwise that the work item's pane takes the inspection through its chain
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 검수를 되돌리는 조작이 옆에 서지 않을 때는 작업의 패인이 그 체인으로 검수를 받는다고 말합니다.
  to: 체인을 시작하는 조작이 옆에 서지 않을 때는 검수로 가는 길을 말합니다. 직접 하는 경로이면 아무것도 덧붙이지 않습니다. 브랜치의 head에 기록 루트가 없으면 기록을 먼저 설정해야 한다고 말하고, 리뷰만 받는 경로이면 아무것도 덧붙이지 않습니다. 데몬의 체인이 돌거나 답을 기다리며 멈춰 있거나 붙잡기에서 쉬면 그 체인이 어떤 상태인지 말합니다. routing이 crafter를 밝혔고 브랜치에 구현이 없으면 패인이 그 구현을 crafter에게 맡기지 않으므로 아무것도 덧붙이지 않으며, 그 밖에는 작업의 패인이 그 체인으로 검수를 받는다고 말합니다.
- change
  file: docs/design.md
  section: Components and their states
  from: so the pull request does not merge." with the daemon's sentence of the lapse after it.
  to: so the pull request does not merge." with the daemon's sentence of the lapse after it. Where the head holds no inspection and no records root and the route is not direct, the sentence goes on with that the records have to be set up.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: so the pull request does not merge."처럼 말하고 그 뒤에 실효에 대한 데몬의 문장이 섭니다.
  to: so the pull request does not merge."처럼 말하고 그 뒤에 실효에 대한 데몬의 문장이 섭니다. head에 검수도 기록 루트도 없고 경로가 직접 하는 경로가 아니면, 문장은 이어서 기록을 먼저 설정해야 한다고 말합니다.

## Statements of a rewritten fact

### R1 What a work item offers at the way-on control, and under which words

*Scope* items 1 and 2, H1, H2, and the items of `## Rule changes`.

```
git grep -n -E 'New inspection|First inspection|offers no inspection|new inspection or a first|새 검수나 첫 검수|검수를 내놓' -- . ':(exclude)agentory/threads'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/new-inspection.ts`, "The branch holds no lapsed inspection, no verdict that withholds or stays undecided, and no open pull request" and the comments of the file | rewritten |
| `apps/desktop/src/shared/new-inspection.ts`, "Owlery has not read the work item's branch yet, so it offers no inspection." | stands: W8 keeps the refusal |
| `apps/desktop/src/renderer/view/new-inspection.ts`, the two labels and the comments of the file | rewritten |
| `apps/desktop/src/renderer/new-inspection.ts`, "inspection\" or \"First inspection\", where the work item offers one" | rewritten |
| `apps/desktop/src/renderer/column.ts`, "those words, \"New inspection\" or \"First inspection\" where the work item" | rewritten |
| `apps/desktop/src/renderer/index.html`, the two comments that name the two labels | rewritten |
| `apps/desktop/src/renderer/renderer.ts`, the two comments that name a press of the two labels | rewritten |
| `apps/desktop/src/renderer/open-pull-request.ts`, "which hides it where the work item offers no inspection" | rewritten |
| `apps/desktop/src/shared/protocol.ts`, "Asks for the way back to a cleared inspection, a press of \"New inspection\" or \"First inspection\"" | rewritten |
| `apps/desktop/test/new-inspection.test.ts`, its three cases and the sentence "The branch holds no lapsed inspection" | rewritten |
| `apps/desktop/test/view-new-inspection.test.ts`, the case of the labels and the titles | rewritten |
| `apps/desktop/test/approval-line.test.ts`, `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts`, `apps/desktop/test/new-inspection-view.test.ts`, `apps/desktop/test/open-pull-request-way-back-view.test.ts`, `apps/desktop/test/usage-hold-view.test.ts`, `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/screenshots.ts`, each line that names a label | stands: each names the label a lapsed inspection or an open pull request with no verdict offers, which W5 and H1 keep |
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "A branch a person drives takes its inspection from its pane's chain" | rewritten |
| `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가*, "사람이 직접 모는 브랜치는 그 칸의 체인에서 검수를 받거나" | rewritten |
| `docs/product.md`, *The inspection*, "It offers \"New inspection\" where the inspection lapsed" | rewritten |
| `docs/product.ko.md`, *검수*, "검수가 효력을 잃었거나 브랜치의 가장 새 판정이" | rewritten |
| `docs/product.ko.md`, *파일 탐색기와 편집기*, the two sentences that end "새 검수를 내놓습니다" | stands: each says what a hand commit's lapse offers |
| `docs/design.md`, *Components and their states*, each fragment the items of `## Rule changes` name | rewritten |
| `docs/design.ko.md`, *부분과 그 상태*, each fragment the items of `## Rule changes` name | rewritten |
| `docs/design.md` and `docs/design.ko.md`, *A pull request that changes the window carries its screenshots* and *창을 바꾸는 PR은 스크린샷을 싣습니다*, the sentences on the lapsed work item's view, and in the Korean edition the one on a merged pull request's view | stands: the lapsed view offers "New inspection", and a merged pull request offers none |
| `docs/roadmap.md` and `docs/roadmap.ko.md`, *Releases and the tracker*, the row of release 0.5.0 | stands: it says what that release gave |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the expectation that a built branch with no verdict and no open pull request offers nothing | `apps/desktop/test/new-inspection.test.ts`, the case "offers nothing, with a sentence that says why", its rows on no verdict and no pull request | W3 in its place; the rows stay for a branch that holds no build |
| the expectation that a lapsed inspection offers a new one whatever a rested chain says | `apps/desktop/test/new-inspection.test.ts`, the case "offers a new inspection where the inspection lapsed" | W6 in its place for a chain that rests on a hold; the case keeps a rested chain with no `waits` |
| the expectation that the refusal of "Open pull request" on a built head with no verdict ends by naming the pane's chain | `apps/desktop/test/pull-request-offer.test.ts`, the case whose rows end with "The work item's pane takes the inspection through its chain." | W3 in its place: the way-on control stands beside the refusal there; the rows stay for a head that offers nothing |

Framed 2026-12-25 by framer, before the build.
