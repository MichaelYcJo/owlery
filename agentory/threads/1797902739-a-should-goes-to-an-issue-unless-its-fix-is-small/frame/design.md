# Design: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

The tree as read at `6ec1da435`.

## Scope

In the daemon's Owl Chain, every open finding of a review round goes to a fix pass, whatever its severity, until the rounds stop. A `should` finding whose fix is more than a small change therefore buys a verifying round that reads that fix alone. The work puts one judgment before the fix pass, *the weighing*: which open `should` findings the pass fixes, and which go to a follow-up issue. A round is then owed only by a fix that was made and is not small.

In scope:

1. **What `must` and `should` say.** A finding that leaves a *Done when* item or a decision of the issue unmet is a `must`, in `apps/desktop/role-bundle/agents/proofer.md`, `apps/desktop/role-bundle/skills/code-review/SKILL.md` *The record* and `apps/desktop/role-bundle/docs/forms/the-round-record.md` *The round record*, as H1 states it. The form's sentence that no script decides on the word goes, since the daemon does.
2. **No party runs the build's green cases again.** `apps/desktop/role-bundle/agents/proofer.md` and `apps/desktop/role-bundle/agents/inspector.md` say so (S8). The two prompts are held to order no such run.
3. **The weighing** is a new subject, in a module of its own: `apps/desktop/src/daemon/chain/should-weighing.ts`. It answers which open `should` findings of a round are weighed, which of them Owlery decides itself, what the orchestrator is asked, how its answer reads, and how the decision reads back from the record. It reads text and starts no session.
4. **The order.** `apps/desktop/src/daemon/chain/step.ts` owes the weighing before the judgment of convergence, the fold and the fix pass, where the daemon runs the chain and none of today's reasons for a settlement holds. It asks no judgment of convergence where every finding left open is a `should`. `apps/desktop/src/daemon/chain-turn.ts` and `apps/desktop/src/daemon/daemon-chain-run.ts` run it, and `apps/desktop/src/daemon/judgment-records.ts` records it.
5. **The fix pass is told what was weighed.** Its prompt gives each `should` weighed `fix` with its grounds, as it gives a settlement's.
6. **The orchestrator's definition**, `apps/desktop/role-bundle/agents/orchestrator.md`, gains the judgment, its form (H2) and its rule. The headings that `CLAUDE.md` *Review* cites keep their words. `apps/desktop/role-bundle/README.md` and the sentences of `apps/desktop/role-bundle/skills/implement/fix-pass.md` that a weighed finding makes untrue follow.
7. **The filing step** is worded for a finding sent on at any round (H4), and `apps/desktop/role-bundle/agents/inspector.md` says the same of such a finding.
8. **A delegated merge does not wait for the filing step**, and a merged work item's line keeps showing that step until the person marks it taken (S9, S10). Which step is a filing step is read in one place, `apps/desktop/src/shared/filing-step.ts`, a module of its own, since the daemon and the window both ask it.
9. **The policy documents**, in both editions, as `## Rule changes` states.

Out of scope:

- **A pane's chain.** Its session settles no finding through Owlery today and stops for the person's word. The weighing there is a part of #1284, and its text is drafted for the orchestrator to post.
- **Owlery filing the issues itself.** An action that leaves the machine is the person's (`docs/architecture.md` *Code runs the order, the orchestrator judges*). #805 holds that proposal.
- **What happens from a chain's third finding, a `no` or the ceiling on.** Owlery goes on sending every open `should` to a follow-up there, and `CLAUDE.md` *Review*'s rule on the third finding stays as written.
- **The bound of a small change.** `Small change` of `agentory/config.json` and its default stay. The work sets no new number.
- **The count of three** of a chain of findings, which #807 measures.
- **`apps/desktop/role-bundle/templates/records/sdd-plan.md` and `sdd-round.md`.** The issue lists both. `frame/grounding.md` says why neither changes.
- **The releases in `apps/desktop/role-bundle/taken.json`.** None moves, for the reason in `frame/grounding.md` *Facts*.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A large `should` buys no round | Given a first round that leaves one `should` open outside the records, when the orchestrator weighs it `follow-up`, then the round's record closes it `deferred decision <id>`, the record of decisions holds H3 and H4, one commit carries both files, no fix pass starts, and the chain's next step is the broad gate. | a case of the daemon's layer with the suite's stand-in agent |
| S2. A small `should` is fixed | Given a `should` weighed `fix`, when the fix pass closes it `fixed` and the pass is small by count, then no verifying round is owed and the inspection confirms the close, as today. | a case of the order |
| S3. A misjudged fix | Given a `should` weighed `fix`, when its pass is not small by count, then the verifying round is owed, as today. | a case of the order |
| S4. A `should` beside a `must` | Given a round with an open `must` and an open `should`, when the weighing answers, then the fix pass takes the `must` and each `should` weighed `fix`, and a `should` weighed `follow-up` is closed before the pass starts. | a case of the daemon's layer |
| S5. What Owlery decides with no session | Given an open `should` every `location:` path of which stands in the work item's directory, on a route with an inspection, then it goes to the fix pass and the orchestrator is not asked about it. Given a route with no inspection where every open finding is a `should`, then Owlery sends each to a follow-up itself, since any fix there owes a round. | cases of the weighing's module and of the daemon's layer |
| S6. The rounds that stop | Given a chain's third finding, a judgment of `no`, a round after a settlement or a round at the ceiling, then the settlement runs as today and no weighing does. A weighing is no settlement, so a later round below the ceiling is weighed again and not settled. | cases of the order |
| S7. An answer, a commit or a run that fails | Given an answer H2 refuses, then the stage fails, nothing is recorded and the chain stops with the sentence, as for a settlement. Given a commit that fails, then the decision and the step are taken back out. Given a daemon that ended before the commit, then the weighing is owed again; one that ended after it finds the weighing standing. Given a round record at the head that lacks a close the decision names, then the weighing does not stand. | cases of the module and of the daemon's layer |
| S8. The build's green cases | Given a round or an inspection at code the broad run or the build's run passed, then the role reads that run and takes none whose only question is whether those cases pass. A probe of its own question, such as a break it makes, stays its to run. | a case that reads the two definitions in the tree, and a case that reads both prompts |
| S9. A delegated merge | Given a work item whose merge the person delegated and whose only step left is a filing step, then the merge is not held for it. Any other step left and any heavy decision unread still hold it. | cases of the merge's hold |
| S10. A merged work item | Given a work item whose pull request merged while its filing step stands `left`, then its line shows the step's count. It shows no decision, as today, and no count once the step is marked taken. | a case of the line's words |
| S11. An older build | Given records a newer daemon wrote, when an older daemon reads them, then a weighed-away finding reads as closed and the decision as a `route` decision; the older daemon weighs nothing. Given a filing step an earlier build wrote, then S9 and S10 read it as one. | a case over a step in the earlier wording |
| S12. The person reverses a weighing | Given a weighing decision, when the person reverses it with a message, then the reversal is carried as one of a settlement is. | a case of the order |

## User flow

The work changes the flow of the person who reads a work item before its merge: they meet a filing step on more work items, and a merge they delegated goes out without it. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `severity: must` is a finding that breaks a policy clause, leaves a *Done when* item or a decision of the issue unmet, or is otherwise a defect to fix before merge. `severity: should` is any other defect the release would ship. A `should` goes to a follow-up issue unless its fix is small, so a round that doubts whether the issue is met without the fix writes `must`. Another word is read as a `must` is. The grammar of the finding's block does not change. | The daemon's order and the weighing (phase 2), the proofer, the crafter, the inspector, the person |
| H2 | The answer of the weighing: for each finding the prompt names, in any order, one `aicd` block of `settles: <n> <value>` and `grounds: <text>`, with `<value>` one of `fix` and `follow-up`. Owlery refuses another value, a finding the prompt does not name, a finding named twice, and a named finding with no block. | The daemon, from the orchestrator's answer |
| H3 | The weighing's record: one decision of the kind `route`, by `orchestrator`, or by `owlery` where Owlery decided alone. It says ``Round <N>'s open `should` findings are weighed: round-<N>#<a> fix and round-<N>#<b> follow-up.``, joined as a settlement's sentence joins them. Its grounds give each finding's as `round-<N>#<n>: <grounds>`. It holds no `heavy:` line. Each `follow-up` finding gets a close block in the round's record with the verdict `deferred decision <id>` and the grounds as its answer. The decision stands only where the round's record at the head holds every such close. | The daemon at each later turn, the fix pass's prompt, the inspector, the person |
| H4 | The filing step: one step of the decision's commit, by `owlery`, whose `does:` opens ``File one follow-up issue for each open `should` `` and names each finding. Its `how:` names the round's record and the branch, says that the record stands on the base once the pull request merged, and gives each finding's heading as its issue's title. A step by `owlery` with that opening is a filing step, in the wording of any build. | The person, the pull request's body, the inspector, the merge's hold and the line (phase 3) |

## What the daemon could do beyond the issue

- **File the issues itself, or offer one press that files them.** The weighing makes the step more frequent, so #805 is worth more after this work. The text for it is drafted.
- **Search the open issues first**, and name in the step each one that already holds the finding. #872 holds the search.
- **List the filing steps still left across work items** when a release is cut. The daemon reads every record on the machine, and no view lists them together. The text is drafted beside #1292.
- **Say in the ledger what a weighing saved.** `frame/plan.md` *The reading that shows the change acted* takes the reading by hand from what the ledger already holds, so the work builds nothing for it.
- **Offer the weighing in a pane** through the chain command, a part of #1284.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: | | Whether the rounds are converging, where no chain of findings has reached its third finding,
  to: | | Which open `should` findings of a round the fix pass fixes, and which go to a follow-up issue (the weighing) |
    | | Whether the rounds are converging, where no chain of findings has reached its third finding,
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: | | 세 번째 지적에 이른 지적의 사슬이 없을 때 회차가 수렴하고 있는지,
  to: | | 회차의 열린 `should` 지적 가운데 무엇을 수정 단계가 고치고 무엇을 후속 이슈로 보낼지(저울질) |
    | | 세 번째 지적에 이른 지적의 사슬이 없을 때 회차가 수렴하고 있는지,
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **In the daemon's chain, an open `should` of a round goes to a follow-up issue unless its fix is small, so a round is owed only by a fix that was made.** Before the fix pass, the orchestrator weighs each open `should`: `fix`, where its fix is a small change and buys no round of its own, and `follow-up` otherwise. A `should` located in the work item's records alone is fixed with no judgment, because its fix owes no round where the route holds an inspection. On a route with no inspection every fix owes a round, so where such a round leaves only `should` findings open, Owlery sends each to a follow-up itself. A finding that leaves the issue unmet is a `must`, which the fix pass always takes until the rounds stop. The daemon records the weighing as one decision, closes each finding sent on `deferred decision <id>`, and leaves the person one step that files the issues. A fix judged small that turns out not to be owes its verifying round. Where a chain of findings, a judgment or the ceiling ends the rounds, the settlement decides in place of the weighing. In a pane the session's fix pass takes the open findings as before. A finding sent on counts in neither round that the judgment of convergence compares. In this repository's own work items of 2026-12-15 to 2026-12-21, 93 of the 184 rounds after a work item's first stood only to read the fix of a `should` (issue #1790).
    check: apps/desktop/test/should-weighing.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **데몬의 체인에서 회차의 열린 `should` 지적은 고치는 일이 작은 변경이 아니면 후속 이슈로 갑니다. 그래서 회차는 실제로 고친 것이 있을 때만 필요합니다.** orchestrator는 수정 단계 앞에서 열린 `should`를 하나하나 저울질합니다. 고치는 일이 작은 변경이고 그 때문에 회차가 더 필요하지 않으면 `fix`, 아니면 `follow-up`입니다. 작업의 기록에만 있는 `should`는 판단 없이 고칩니다. 경로에 검수가 있으면 그런 수정은 회차를 요구하지 않기 때문입니다. 검수가 없는 경로에서는 모든 수정이 회차를 요구하므로, 그 회차에 `should`만 열려 있으면 Owlery가 모두 직접 후속 이슈로 보냅니다. 이슈를 충족하지 못하게 하는 지적은 `must`이고, 회차가 멈출 때까지 수정 단계가 언제나 고칩니다. 데몬은 저울질을 결정 하나로 기록하고, 보낸 지적을 `deferred decision <id>`로 닫고, 이슈를 올리는 단계 하나를 사람에게 남깁니다. 작다고 판단했지만 작지 않은 수정은 검증 회차를 거칩니다. 지적의 사슬이나 판단이나 상한이 회차를 끝내면 저울질 대신 정리가 정합니다. 칸에서는 세션의 수정 단계가 전처럼 열린 지적을 받습니다. 후속 이슈로 보낸 지적은 수렴 판단이 견주는 두 회차 어디에도 세지 않습니다. 2026-12-15부터 2026-12-21까지 이 저장소의 작업에서 첫 회차 뒤의 회차 184개 가운데 93개가 `should`를 고친 것을 읽으려고만 있었습니다(이슈 #1790).
    check: apps/desktop/test/should-weighing.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A round that leaves a finding is followed by a crafter's fix pass, and a later round reads every commit of the pass
  to: A round that leaves a finding open is followed by a crafter's fix pass, on what the weighing of the open `should` findings leaves open, and a later round reads every commit of the pass
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 지적을 남긴 회차 뒤에는 crafter의 수정 단계가 오고, 그 단계의 모든 커밋은 뒤의 회차가 읽습니
  to: 지적을 열어 둔 회차 뒤에는 crafter의 수정 단계가 와서 열린 `should` 지적을 저울질한 뒤에도 열려 있는 지적을 맡고, 그 단계의 모든 커밋은 뒤의 회차가 읽습니
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Otherwise it asks the orchestrator agent whether the rounds are converging
  to: Otherwise, once the round's open `should` findings are weighed and a finding other than a `should` is still open, it asks the orchestrator agent whether the rounds are converging
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그렇지 않으면 그 회차 기록의 수정 단계 앞에서 orchestrator 에이전트에게
  to: 그렇지 않으면 그 회차의 열린 `should` 지적을 저울질한 뒤에도 `should`가 아닌 지적이 열려 있을 때, 그 회차 기록의 수정 단계 앞에서 orchestrator 에이전트에게
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A delegated merge waits until the person's look holds every heavy decision and no step is left.
  to: A delegated merge waits until the person's look holds every heavy decision and no step is left but one that files follow-up issues.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 맡긴 머지는 사람이 본 것에 무거운 결정이 모두 들고 남은 단계가 없을 때까지 기다립니다.
  to: 맡긴 머지는 사람이 본 것에 무거운 결정이 모두 들고, 후속 이슈를 올리는 단계 말고는 남은 단계가 없을 때까지 기다립니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: No `heavy:` line names a `follow-up` finding: its step holds a delegated merge until the person marks it taken.
  to: No `heavy:` line names a `follow-up` finding, and its step holds no delegated merge: the issue it files changes nothing of the pull request, and marking the step taken commits to the branch, which lapses the inspection. The pull request's body lists the step, and the work item's line shows it after the merge until the person marks it taken.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 어떤 `heavy:` 줄도 `follow-up` 지적을 이름 대지 않습니다. 그 단계가 사람이 끝냈다고 표시할 때까지 맡긴 머지를 붙듭니다.
  to: 어떤 `heavy:` 줄도 `follow-up` 지적을 이름 대지 않고, 그 단계는 맡긴 머지를 붙들지 않습니다. 그 단계가 올리는 이슈는 PR을 바꾸지 않고, 단계를 끝냈다고 표시하면 브랜치에 커밋이 생겨 검수가 무효가 되기 때문입니다. PR의 본문이 그 단계를 보이고, 작업의 줄은 머지 뒤에도 사람이 끝냈다고 표시할 때까지 그것을 보입니다.
- change
  file: docs/aicd.md
  section: The record blocks
  from: and so does a settlement that settles a finding `follow-up`, whose one step files a follow-up issue for each such finding
  to: and so does a weighing or a settlement that sends a finding to a `follow-up`, whose one step files a follow-up issue for each such finding
- change
  file: docs/aicd.ko.md
  section: 기록의 블록
  from: 지적을 `follow-up`으로 정리한 정리도 하나를 씁니다.
  to: 지적을 `follow-up`으로 보낸 저울질이나 정리도 하나를 씁니다.
- change
  file: docs/aicd.md
  section: What is the Owl Chain's alone
  from: Where Owlery's daemon runs the chain, from that round on the orchestrator settles each open `must`, and each open `should` goes to a follow-up issue.
  to: Where Owlery's daemon runs the chain, from that round on the orchestrator settles each open `must`, and each open `should` goes to a follow-up issue. Before that round, an open `should` goes to one too unless its fix is small.
- change
  file: docs/aicd.ko.md
  section: Owl Chain에만 있는 것
  from: Owlery의 데몬이 체인을 돌리면 그 회차부터 열린 `must`는 orchestrator가 정리하고, 열린 `should`는 저마다 후속 이슈로 갑니다.
  to: Owlery의 데몬이 체인을 돌리면 그 회차부터 열린 `must`는 orchestrator가 정리하고, 열린 `should`는 저마다 후속 이슈로 갑니다. 그 앞의 회차에서도 고치는 일이 작지 않으면 열린 `should`는 후속 이슈로 갑니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: The merge takes the work item's decisions off the inbox, the summary and the filter of the decisions, as an archive does.
  to: The merge takes the work item's decisions off the inbox, the summary and the filter of the decisions, as an archive does. A step that files follow-up issues stays on the line until the person marks it taken, since a delegated merge does not wait for it.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 머지는 보관과 마찬가지로 그 작업의 결정을 작업함, 요약, 결정 필터에서 내립니다.
  to: 머지는 보관과 마찬가지로 그 작업의 결정을 작업함, 요약, 결정 필터에서 내립니다. 후속 이슈를 올리는 단계는 사람이 끝냈다고 표시할 때까지 줄에 남습니다. 맡긴 머지가 그 단계를 기다리지 않기 때문입니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence that no script decides on a finding's severity | `apps/desktop/role-bundle/docs/forms/the-round-record.md`, *The round record* | H1 takes its place. The daemon already decides on the word where the rounds stop. |
| The rule that a filing step holds a delegated merge | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* and its Korean twin; `apps/desktop/role-bundle/agents/inspector.md`, the rule on a finding the orchestrator carried to the person | S9 takes its place. |

Framed 2026-12-22 by framer, before the build.
