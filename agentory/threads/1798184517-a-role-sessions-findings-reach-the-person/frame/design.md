# Design: a role session's findings reach the person

The tree as read at `f060903624086e7a3c37e12075b8af1c24961e8f`.

## Scope

The work has two parts. Items 1 to 6 and item 9 are the first part, which stands alone and merges as a pull request of its own: what a role met outside its work item reaches the person, sorted. Items 7 and 8 are the second part: a `should` of a review round that is put off is sorted the same way. `frame/plan.md` *Phases* gives each part its phases.

In, the first part:

1. **A stage's answer hands over what the stage met outside its work item, in the block H1 gives** (S1, S4). Reading those blocks out of an answer, sorting each by H2 and making its step by H3 are one new subject, in a module of its own, `apps/desktop/src/daemon/chain/met-findings.ts`.
2. **Which step of the record holds a finding, and of which kind, is told by H4**, a new subject in a module of its own, `apps/desktop/src/shared/finding-step.ts`, which the daemon and the window both read. `apps/desktop/src/shared/filing-step.ts` stays as it is.
3. **The stage's commit carries each finding's step** (S1 to S6), through the change of the record that `apps/desktop/src/daemon/stage-outcome.ts` makes and `apps/desktop/src/daemon/daemon-chain-stage.ts` hands the stage's commit. It holds for every stage that the daemon's chain runs as a role session.
4. **A finding's step holds no merge the person delegated, and the line counts a kept one nowhere** (S7, S8), in `apps/desktop/src/daemon/pull-request-watch.ts`, `apps/desktop/src/daemon/chain/says.ts` and `apps/desktop/src/renderer/view/decisions.ts`.
5. **The work item's view lists the kept findings under a head of their own, closed, and offers "Copy issue" on a step that holds one finding** (S9, S10). What the list's lines say, and the title and the body "Copy issue" puts on the clipboard, are a new subject in a module of its own, `apps/desktop/src/renderer/view/kept-findings.ts`. The drawing joins the view's other lists in `apps/desktop/src/renderer/shared.ts`.
6. **One rule of the agent contract tells every role the form, and one sentence tells a pane's session what to do with it** (S11 to S13): rule 25 of `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, and a sentence of `apps/desktop/role-bundle/skills/inspection/SKILL.md` *A role is a subagent of the bundle*. In the first part one definition changes, by one sentence: where step 3 of `apps/desktop/role-bundle/agents/inspector.md` *Order of work* has the inspector read each step that stands `left`, a step that holds a finding says what a stage read at an earlier commit, so a path or a command of it that the audited commit no longer holds gives no reason where a commit the branch holds held it (S22).

In, the second part:

7. **The orchestrator says what each `should` it puts off costs, and Owlery leaves the step that files an issue for those that cost more than a convenience and one step that keeps the others** (S14 to S19), in `apps/desktop/src/daemon/chain/should-weighing.ts`, `apps/desktop/src/daemon/chain/settlement.ts` and `apps/desktop/src/daemon/judgment-records.ts`. Where Owlery puts a `should` off with no judgment asked, it asks the judgment for the cost alone (S16).
8. **The orchestrator's and the inspector's definitions say so** (S20): the rules of `apps/desktop/role-bundle/agents/orchestrator.md` that open "An open `should` is fixed where its fix is small" and "A round's open findings are settled from the code and the policy", its *The seven forms of an answer*, and the rule of `apps/desktop/role-bundle/agents/inspector.md` that opens "A finding the orchestrator carried to the person is no ground for".

In, the first part, after the items above:

9. **A step that files an issue keeps its work item's directory at a settle while it stands `left`** (S23 to S25), in `apps/desktop/src/daemon/settle.ts`, by H4: a step for a finding met outside the work and the step that files follow-up issues, and no kept step. The settle's plan names the step by its id and its `does:` among the rows that keep the directory. The orchestrator decided it on 2026-12-25 under the owner's delegation (`frame/questions.md` Q2).

Out:

- **A new kind of block in `decisions.md`, and any change of the pull request check.** `frame/plan.md` *Alternatives considered* row 1 says why a finding is a step.
- **This work has the chain command in a pane record no finding.** #2100 has it write each `leaves:` and `met:` block of an answer as a step, as the daemon does. Item 6 has the pane's session show the person each `met:` block.
- **Owlery files no issue and writes no issue's number into the record.** The issue says nothing is filed without the person, as today. "Copy issue" is the surface the inbox's group "Failing on this machine" already has.
- **This work keeps nothing of a stage that failed.** #2100 has the failed stage's commit hold the steps of its answer, findings among them, each signed.
- **A kept finding at a settle.** It leaves the tree with its work item's directory, as every step does today.
- **A press in the settle's plan that marks a step taken.** The person's mark is written in the work item's worktree, so a mark made after the merge is not in the record the settle reads. S25 says what the person does then; *What the daemon could do beyond the issue* names the press.
- **A finding in the pull request's body.** A new body lists each step that stands `left` but those that hold a finding, of either kind and the step that files follow-up issues among them. A finding holds no merge, so it is nothing to read before one, and one that costs `exposes` would tell a public repository of a hole nobody has mended. The check that reads the body (`pr-check/skills/code-review/scripts/chain_check.py`) asks for no step in it. The body of a settle's pull request names a step that keeps a directory by its id, its line and its record, and gives none of its words. The findings of a review round stand in a work item's body by their titles, as before.
- **The names, the milestones and the issue of ideas of this repository's own process.** `docs/roadmap.md` *How a finding becomes an issue* stays the rule of this repository's sessions, and nothing of it goes into the app.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 each role hands a finding over | Given a stage of the daemon's chain run as the framer, as the crafter at a build, as the crafter at a fix pass, as the proofer or as the inspector, whose answer holds one block of H1. Then the stage's commit holds in `decisions.md` one step that stands `left`, by that role, as H3 gives it, and the stage's own record is what it would have been without the block. A proofer's block stands before its record's heading and an inspector's before the heading of its run's section. | a case for each of those stages, with the stand-in agent, in the suite of the layer `daemon`; cases of the new module's test file |
| S2 the sorting | A block whose `costs:` reads `loses`, `stops`, `misstates`, `exposes` or `unsettled` gives a step that files an issue. One that reads `convenience` gives a kept step. The step's `grounds:` names Owlery as the sorter, the role whose word it sorted on, and the word. | cases of the new module's test file |
| S3 a block the reader refuses | Given an answer with a block that opens with `met:` and that the reader refuses, a `costs:` word outside H2 among the causes. Then the stage does not fail for it, and the commit holds one step that files an issue, by the role, whose `how:` holds the block's lines and whose `grounds:` holds the reader's reason. | cases of the new module's test file and of `apps/desktop/test/stage-outcome.test.ts` |
| S4 an answer with no block | An answer that holds no block of H1, as every answer of a role under an earlier bundle does, changes nothing of `decisions.md` for it. | a case of `apps/desktop/test/stage-outcome.test.ts` |
| S5 the same finding again | A stage that runs again and hands back a finding whose step already stands `left` with the same `does:` and `how:` leaves no second step. A finding whose step the person marked `taken` is left anew, as a `leaves:` step is. | a case of `apps/desktop/test/stage-outcome.test.ts` |
| S6 an inspector's finding beside its verdict | Given an inspector's answer with a `cleared` verdict and a block of H1. Then the verdict's commit adds the step by `inspector`, and the inspection stands at the branch's head for the daemon and for the pull request check. | a case of `apps/desktop/test/left-steps.test.ts`, which gives one history to both readers |
| S7 the delegated merge | A finding's step of either kind, left or marked taken with no commit yet, holds no merge the person delegated. The sentence of the hold says that Owlery does not wait for a step that files an issue or for a kept finding. | cases of `apps/desktop/test/pull-request-watch.test.ts` and `apps/desktop/test/chain-store.test.ts` |
| S8 the line | A work item's line counts a step that files an issue among "steps for you", before the merge and after it, and counts a kept finding nowhere. | cases of `apps/desktop/test/view-line.test.ts` |
| S9 the view | The view lists a step that files an issue under "Steps for you" with the other steps. Below that list it shows the head "Kept findings" with their count, closed. Opened, it lists each kept finding on one line that starts with what happens, with "Mark taken" as a step has. A work item with no kept finding shows no such head. | cases of the new module's test file; one shot of the view with the list closed and one with it open |
| S10 copy an issue | On a step that holds one finding met outside the work, of either kind, "Copy issue" puts on the clipboard a title, what happens, and a body that holds how a person comes to it, where it stands, whether it was run or read, and the work item's branch. Owlery files nothing. The person files it and marks the step taken. So the person files a kept finding, or leaves one sorted to an issue unfiled, and the record holds their mark. | cases of the new module's test file |
| S11 the rule reaches every role | `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` holds rule 25, and the reader of item 1 takes the block the rule shows as its example. | a case of `apps/desktop/test/role-bundle-texts.test.ts` that reads the file in the tree |
| S12 a role hands a planted defect over | Given a repository with a defect planted in code that a small change calls and does not touch. When a proofer of the built bundle reviews the change. Then its answer holds, before the record's heading, a block of H1 that names the planted file, and the round record below it reads whole. | the run `frame/plan.md` *Phases* gives the orchestrator in phase 3 |
| S13 a pane | The sentence of `apps/desktop/role-bundle/skills/inspection/SKILL.md` has the pane's session show the person each `met:` block of a role's answer, and since #2100 the chain command writes its step. | a case that reads the file in the tree |
| S14 a put-off `should` is sorted | Given a weighing or a settlement whose answer sends `should` findings on as `follow-up`, each with the `costs:` line of H5. Then the step that files follow-up issues names those whose word is not `convenience`, and one kept step by `owlery` names the others, as H3 gives it. The decision's `decided:` line and each close block are what they are today. | cases of `apps/desktop/test/judgment-records.test.ts`, `apps/desktop/test/should-weighing.test.ts` and `apps/desktop/test/chain-settlement.test.ts` |
| S15 none of a kind | Where no finding sent on costs more than a convenience, no step that files follow-up issues is written. Where each does, no kept step is written. | cases of `apps/desktop/test/judgment-records.test.ts` |
| S16 Owlery puts a `should` off alone | Where Owlery sends a `should` on with no judgment of the orchestrator's asked, a round that leaves `should` findings alone open on a route with no inspection and a settlement that leaves no other finding open among the cases, it asks the orchestrator for the cost of each, in a judgment whose prompt offers `follow-up` alone. Where that session fails by itself, it is read as one that said no cost, so each finding goes to the step that files follow-up issues. Where a person, its time limit or its budget stops it, or it ends at the usage limit, the chain ends as it does for any judgment. | cases of the suite of the layer `daemon` |
| S17 no cost said | A `follow-up` whose cost Owlery cannot read goes to the step that files follow-up issues: its block holds no `costs:` line, an empty one, more than one or another word, or, where Owlery put the finding off itself, two blocks say what it costs or the block does not read. So does one whose cost is `unsettled`. No chain stops over the cost of a finding Owlery put off itself, nor over the word on a `costs:` line. A weighing's block that does not read, or a finding it names twice, is refused, since the block holds the word on the fix too. An answer of an orchestrator under an earlier bundle holds no `costs:` line, so each finding it sends on is filed as today. | cases of `apps/desktop/test/should-weighing.test.ts`, `apps/desktop/test/put-off-costs.test.ts` and `apps/desktop/test/chain-settlement.test.ts` |
| S18 a daemon that ended between the write and the commit | The chain's next run finds the decision, the step that files and the kept step in the worktree, writes the one that is owed and not there, and asks the orchestrator nothing again. | cases of `apps/desktop/test/chain-judgment-cut.test.ts` and `apps/desktop/test/judgment-left.test.ts` |
| S19 a record of an earlier build | A step that files follow-up issues written before this work, naming each finding sent on, reads as it does today, and no kept step is owed for it. | a case of `apps/desktop/test/filing-step.test.ts` |
| S20 the definitions | The orchestrator's definition gives the `costs:` line and the words of H2 in its weighing and its settlement. The inspector's rule says that a finding sent on is the person's by the step that files it or by the work item's list. | cases of `apps/desktop/test/role-bundle-texts.test.ts` that read the files in the tree; the run `frame/plan.md` *Phases* gives the orchestrator in phase 6 |
| S22 a finding whose file the work removed | Given a finding's step that names a path a later stage of the same work removed. Then the inspector's rule gives no reason over it. A path that no commit the branch holds ever held still gives one. | a case of `apps/desktop/test/role-bundle-texts.test.ts` that reads `apps/desktop/role-bundle/agents/inspector.md` in the tree |
| S23 the settle keeps a finding nobody filed | Given a commit whose work item's `decisions.md` holds a step that files an issue, by H4, that stands `left`. Then the settle keeps the directory and its plan names the step's id and its `does:` on a row. A kept step, and a step of either kind that stands `taken`, keeps none. | cases of `apps/desktop/test/settle.test.ts`, on a repository git made |
| S24 the release's close | A directory kept for such a step leaves the release settled, as a directory kept for a reversed decision does, so the close goes on. | a case of `apps/desktop/test/settle.test.ts` on the reading of a settled commit |
| S25 what ends the keeping | The step marked `taken` in the record the settle reads. A mark the person made before the merge is there. One made after it is in the work item's worktree alone, so the person who has filed the issue removes the directory in a commit of their own, as for a stage's question with no ruling. | the cases of S23; read in `apps/desktop/src/daemon/daemon-word.ts` at the commit this file names |
| S21 an earlier build reads the record | A build before this work reads each finding's step as a step: it draws a kept one under "Steps for you" and holds a delegated merge for it until it is marked taken. Nothing of the record is refused, and its settle keeps no directory for one, where a build with this work keeps it for a step that files an issue. | read in `apps/desktop/src/renderer/view/decisions.ts`, `apps/desktop/src/daemon/pull-request-watch.ts` and `apps/desktop/src/daemon/settle.ts` at the commit this file names; no case, since no code of this work runs there |

## User flow

The work changes a flow a user follows, and owes `user-flow.md`. The user is the person whose work items the daemon runs. Today they read a stage's finding outside its work only where they open the session's answer, and they file one issue for each `should` a round put off. After the work they open the work item's view, read under "Steps for you" each finding that costs more than a convenience, copy its issue and file it, and mark the step taken. Under "Kept findings" they open the list where they want it, and file from it the same way or leave it.

## What the daemon could do beyond the issue

- **Read the kept findings of a release once more at its close.** The orchestrator's agent reads each kept step of the release's work items against the code, in one session for the release, and names each that costs more than a convenience. It costs a judgment of its own, its prompt and its place in the release's close. This repository's own second reading found nine of sixty-two lines sorted too low (`docs/roadmap.md` *How a finding becomes an issue*).
- **Keep one list for the repository.** The daemon reads every work item's record, so it can show the kept findings of all of them in one group of the inbox and carry them past a settle. It costs a store outside the work items' directories and a rule for what the settle removes.
- **Open the issue at the person's press and write its number on the step.** The carry of a reversed decision already opens an issue through the person's `gh`. Here it costs a dialog, and a change of the pull request check so that the number written after a verdict lapses no inspection.
- **Say where two work items met the same defect.** The daemon can match findings by the place they name. It costs a reading across records and a rule for which step stays.
- **Mark a finding whose place the branch changes.** Such a finding may be a defect of the work's own. It costs one read of the branch's changed paths at a stage's commit.
- **Offer "Mark taken" on the row of the settle's plan.** A mark made after the merge does not reach the record the settle reads (S25). The press writes it in the checkout, in a commit, as the carry of a reversed decision writes its state. It costs a handler and a press in the settle's dialog.
- **Give the count of the kept findings as one line of the pull request's body**, with none of their words. The body names none of them today (*Out*).

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The block a stage's answer hands a finding over in.** An `aicd` block whose lines are these keys, each once, in this order: `met:` what happens and to whom; `costs:` one word of H2; `how:` how a person comes to it; `where:` one place or more in the shape a finding's `location:` line of a round record takes; `shown:` the word `read`, or `run ` and the command that showed it. Each value is one line. The block stands anywhere in an answer except inside a proofer's round record and an inspector's section: a proofer writes it before the record's heading and an inspector before the heading of its run's section. No pull request check reads the block, and no record holds it. | the reader of *Scope* item 1 (phase 1); rule 25 of the contract and each role under it (phase 3); the pane's session |
| H2 | **The words of `costs:` and what each sorts to.** `loses`: work, data or an answer a person gave is lost. `stops`: a run or a flow a person started stops and does not go on by itself. `misstates`: something shown or recorded says what is not so. `exposes`: a secret is exposed, or a permission or an approval is passed by. `convenience`: none of those four, and the cost is time or effort. `unsettled`: the stage could not tell which. `convenience` sorts to a kept step, and each other word to a step that files an issue. The person is whoever uses the repository's software or works in the repository. | the reader and the sorter (phase 1); rule 25 (phase 3); the orchestrator's `costs:` line of H5 (phase 5) |
| H3 | **The step a finding is kept as**, a step block of `decisions.md` in the form the record has today, written `left`. For a finding met outside the work: `does:` is the opener and the block's `met:` text, the opener being `File an issue for a finding outside this work: ` or `Kept in the list, a finding outside this work: `; `how:` holds the block's `how:` text, its places and its `shown:` value; `grounds:` names Owlery as the sorter, the role and the word of H2 between backticks; `by:` is the role. For the `should` findings of a round that a judgment sent on and that cost a convenience: one step by `owlery` whose `does:` opens with ``Kept in the list, each open `should` of round `` and names the round and each finding as `round-<N>#<n>`, and whose `how:` names the round's record and each finding's heading, as the step that files follow-up issues does. | the stage's commit and the judgment's commit; the predicates of H4; the window; the inspector, which reads each step that stands `left`; a build before this work, as S21 says |
| H4 | **Which step holds a finding.** A step *files an issue* where `shared/filing-step.ts` says it is a filing step, or where its `does:` opens with `File an issue for a finding outside this work: `, whoever left it. A step is *kept* where its `does:` opens with `Kept in the list, `, whoever left it. A step that is either holds no delegated merge. | `apps/desktop/src/daemon/pull-request-watch.ts`, `apps/desktop/src/renderer/view/decisions.ts` and the view's list (phases 1 and 2); the settle's reader (phase 4); the judgment's steps (phase 5) |
| H5 | **The orchestrator's word on a `should` it sends on.** The block that weighs or settles a finding as `follow-up` holds at most one `costs:` line after its `grounds:` line, with one word of H2. A judgment whose prompt offers `follow-up` alone answers one such block for each finding it names. Owlery refuses nothing for the word on a `costs:` line: one it cannot read is one nobody said (S17). | `apps/desktop/src/daemon/chain/should-weighing.ts`, `apps/desktop/src/daemon/chain/settlement.ts` and the orchestrator under its definition (phases 5 and 6) |
| H6 | **The test files the new rule's `check:` line names**: `apps/desktop/test/met-findings.test.ts` and `apps/desktop/test/finding-step.test.ts`. | the phase that writes the rule into the documents, and the check of the documents |

## Rule changes

- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A stage hands over what it met outside its work item in a `met:` block of its answer, and the daemon keeps each as a step of `decisions.md`, sorted by what the stage says it costs a person.** The block says what happens, which of `loses`, `stops`, `misstates`, `exposes`, `convenience` and `unsettled` it costs, how a person comes to it, where in the tree it stands and whether the stage ran it or read it. A `convenience` is kept in the work item's list, and each other one is a step that files an issue, as is a block the daemon cannot read. The step names the role, and its grounds say that Owlery sorted it and on whose word, or that it could not read the block. No such step holds a merge the person delegated, and Owlery files nothing: the person copies the issue from the work item's view, files it and marks the step taken, whichever way it was sorted. In a pane the chain command writes the same step from the answer it is handed, and the session tells the person of it.
    check: apps/desktop/test/met-findings.test.ts apps/desktop/test/finding-step.test.ts apps/desktop/test/finding-step-merge.test.ts apps/desktop/test/kept-findings.test.ts apps/desktop/test/kept-findings-view.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **단계는 자기 작업 밖에서 만난 것을 답의 `met:` 블록으로 넘기고, 데몬은 그것을 하나하나 `decisions.md`의 단계로 남기되 단계가 말한 사람의 손해에 따라 가릅니다.** 블록은 무슨 일이 생기는지, 그 손해가 `loses`, `stops`, `misstates`, `exposes`, `convenience`, `unsettled` 가운데 무엇인지, 사람이 어떻게 거기에 이르는지, 트리의 어디에 있는지, 단계가 돌려 보았는지 읽기만 했는지를 말합니다. `convenience`는 작업의 목록에 두고, 나머지는 이슈를 올리는 단계가 됩니다. 데몬이 읽지 못한 블록도 이슈를 올리는 단계가 됩니다. 단계는 역할의 이름을 적고, 근거는 Owlery가 누구의 말에 따라 갈랐는지, 읽지 못했다면 그 사실을 말합니다. 이런 단계는 맡긴 머지를 붙잡지 않고, Owlery는 아무것도 올리지 않습니다. 어느 쪽으로 갈렸든 사람이 작업 화면에서 이슈를 복사해 올리고 단계를 끝냈다고 표시합니다. 칸에서는 체인 명령이 건네받은 답에서 같은 단계를 쓰고, 세션이 사람에게 알립니다.
    check: apps/desktop/test/met-findings.test.ts apps/desktop/test/finding-step.test.ts apps/desktop/test/finding-step-merge.test.ts apps/desktop/test/kept-findings.test.ts apps/desktop/test/kept-findings-view.test.ts
- change
  file: docs/aicd.md
  section: The record blocks
  from: so does the orchestrator's ruling `step`, and so does a weighing or a settlement that sends a finding to a `follow-up`, whose one step files a follow-up issue for each such finding
  to: so does the orchestrator's ruling `step`, so does a stage's answer for each finding it met outside its work, given as a block opened by `met:`, and so does a weighing or a settlement that sends a finding to a `follow-up`, whose one step files a follow-up issue for each such finding
- change
  file: docs/aicd.ko.md
  section: 기록의 블록
  from: orchestrator의 `step` 판단도 하나를 쓰며, 지적을 `follow-up`으로 보낸 저울질이나 정리도 하나를 씁니다.
  to: orchestrator의 `step` 판단도 하나를 쓰고, 단계의 답이 작업 밖에서 만난 것마다 `met:`로 여는 블록을 주면 하나씩 쓰며, 지적을 `follow-up`으로 보낸 저울질이나 정리도 하나를 씁니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A delegated merge waits until the person has read every heavy decision and no step is left but one that files follow-up issues.
  to: A delegated merge waits until the person has read every heavy decision and no step is left but one that files an issue or keeps a finding in the work item's list.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 맡긴 머지는 사람이 무거운 결정을 모두 읽고, 후속 이슈를 올리는 단계 말고는 남은 단계가 없을 때까지 기다립니다.
  to: 맡긴 머지는 사람이 무거운 결정을 모두 읽고, 이슈를 올리는 단계와 발견한 것을 작업의 목록에 두는 단계 말고는 남은 단계가 없을 때까지 기다립니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: A step that files follow-up issues stays on the line until the person marks it taken, since a delegated merge does not wait for it.
  to: A step that files an issue stays on the line until the person marks it taken, since a delegated merge does not wait for it. A kept finding is on no line, and the work item's view lists it.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 후속 이슈를 올리는 단계는 사람이 끝냈다고 표시할 때까지 줄에 남습니다. 맡긴 머지가 그 단계를 기다리지 않기 때문입니다.
  to: 이슈를 올리는 단계는 사람이 끝냈다고 표시할 때까지 줄에 남습니다. 맡긴 머지가 그 단계를 기다리지 않기 때문입니다. 목록에 둔 것은 줄에 나오지 않고 작업 화면이 보입니다.
- change
  file: docs/design.md
  section: Components and their states
  from: and a step taken is in no count.
  to: and a step taken is in no count, nor is a kept finding, which the work item's view lists.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 마친 단계는 어느 수에도 들지 않습니다.
  to: 마친 단계는 어느 수에도 들지 않습니다. 목록에 둔 것도 어느 수에도 들지 않고, 작업 화면이 보입니다.
- change
  file: docs/design.md
  section: Components and their states
  from: and what it asks turns `--ink-muted`. A refusal is said in the status line.
  to: and what it asks turns `--ink-muted`. A refusal is said in the status line. A finding a stage met outside the work item that Owlery sorted to the list is no step of this section: a view's right column holds it in a section headed "Kept findings", after the decisions, with the count of them after the heading in `--ink-faint` and "Show" at the heading's end in the form of a button. The section opens closed, the press shows its rows and turns to "Hide", and the window keeps it as the person left it. Its rows are those of a step, and each starts with what happens. The preview draws no such section. In a view, a step or a kept finding that holds one finding met outside the work item has "Copy issue" under its texts, in the form of a button, whose press puts an issue for it on the clipboard, with the paths of the work item's folders written from the repository's top, the home folder as `~` and the temporary folders left out, and the status line says so.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: the step a build left for the person and a heavy decision first under the decisions
  to: the step a build left for the person and a heavy decision first under the decisions, that view with the list of its kept findings open
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: its first phase's build and that phase's record with a step that build left for the person
  to: its first phase's build and that phase's record with a step that build left for the person and two findings it met outside its work, kept in the list
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 요구하는 일도 `--ink-muted`가 됩니다. 거절은 상태 줄이 말합니다.
  to: 요구하는 일도 `--ink-muted`가 됩니다. 거절은 상태 줄이 말합니다. 단계가 작업 밖에서 만난 것 가운데 Owlery가 목록에 둔 것은 이 구역의 단계가 아닙니다. 작업 화면의 오른쪽 단이 결정 다음에 오는 "Kept findings"라는 머리의 구역에 그것을 담고, 머리 뒤에는 `--ink-faint`로 그 수가, 머리 끝에는 버튼의 형태로 "Show"가 옵니다. 구역은 닫힌 채로 열리고, 누르면 행을 보이면서 "Hide"로 바뀌며, 창은 사람이 둔 대로 둡니다. 행은 단계의 행과 같고 저마다 무슨 일이 생기는지로 시작합니다. 미리보기는 이 구역을 그리지 않습니다. 작업 화면에서 작업 밖에서 만난 것 하나를 담은 단계나 목록에 둔 것은 글 아래에 버튼의 형태로 "Copy issue"를 두고, 누르면 이슈를 클립보드에 놓으며 상태 줄이 그렇게 말합니다. 그 이슈는 작업 폴더의 경로를 저장소 맨 위에서부터 적고, 홈 폴더를 `~`로 적으며, 임시 폴더의 경로를 뺍니다.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 한 페이즈의 구현이 실패해 그 까닭을 승인 줄 아래에 보이고 구현이 사람에게 남긴 단계와 결정 맨 앞의 무거운 결정을 보이는 작업의 화면,
  to: 한 페이즈의 구현이 실패해 그 까닭을 승인 줄 아래에 보이고 구현이 사람에게 남긴 단계와 결정 맨 앞의 무거운 결정을 보이는 작업의 화면, 목록에 둔 것의 구역을 편 그 화면,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 첫 페이즈의 구현과 그 구현이 사람에게 남긴 단계를
  to: 첫 페이즈의 구현과 그 구현이 사람에게 남긴 단계와 작업 밖에서 만나 목록에 둔 것 둘을
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The pull request's body lists the step, and the work item's line shows it after the merge until the person marks it taken.
  to: The pull request's body lists no step that holds a finding, since such a step holds no merge and its text may tell of a defect nobody has mended, and the work item's line shows the one that files after the merge until the person marks it taken, and the work item's view lists the one that keeps.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: PR의 본문이 그 단계를 보이고, 작업의 줄은 머지 뒤에도 사람이 끝냈다고 표시할 때까지 그것을 보입니다.
  to: PR의 본문은 발견한 것을 담은 단계를 보이지 않습니다. 그런 단계는 머지를 붙들지 않고, 그 글이 아무도 고치지 않은 결함을 말할 수 있기 때문입니다. 작업의 줄은 머지 뒤에도 사람이 끝냈다고 표시할 때까지 이슈를 올리는 단계를 보이고, 목록에 두는 단계는 작업 화면이 보입니다.
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: The third is what the pull request's body carries to the person:
  to: The third is what the pull request's body or the work item's view carries to the person:
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: 셋째는 PR 본문이 사람에게 실어 가는 것입니다.
  to: 셋째는 PR 본문이나 작업 화면이 사람에게 실어 가는 것입니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: whose body names each directory removed, each kept with the rows that keep it, and why the settle started.
  to: whose body names each directory removed, each kept with the rows that keep it, and why the settle started. Of the row of a step that files an issue, and of one of a line the reader refuses, the body gives the line, with the step's number, and not the record's words, since they may tell of a defect nobody has mended.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: PR의 본문은 지운 디렉터리와, 남긴 디렉터리를 그것을 남긴 줄과 함께 밝히고, settle이 시작된 까닭을 말합니다.
  to: PR의 본문은 지운 디렉터리와, 남긴 디렉터리를 그것을 남긴 줄과 함께 밝히고, settle이 시작된 까닭을 말합니다. 이슈를 올리는 단계의 줄과 리더가 거부한 줄은, 아무도 고치지 않은 결함을 말할 수 있으므로 본문이 줄의 자리와 단계의 번호만 밝히고 기록의 글은 옮기지 않습니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A `reversed` decision, an `open` question and a stage's question with no ruling are open rows of the record, and so is a block the daemon cannot read
  to: A `reversed` decision, an `open` question, a stage's question with no ruling and a step that files an issue and stands `left` are open rows of the record, and so is a block the daemon cannot read
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: `reversed`인 결정과 `open`인 질문, 판단을 받지 못한 단계의 질문, 데몬이 읽지 못한 블록은 기록의 열린 줄입니다.
  to: `reversed`인 결정과 `open`인 질문, 판단을 받지 못한 단계의 질문, `left`로 남은 이슈를 올리는 단계, 데몬이 읽지 못한 블록은 기록의 열린 줄입니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A directory is kept while its `decisions.md` holds a `reversed` decision, an `open` question, a stage's question with no ruling or a block the reader refuses,
  to: A directory is kept while its `decisions.md` holds a `reversed` decision, an `open` question, a stage's question with no ruling, a step that files an issue and stands `left`, or a block the reader refuses,
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 작업 폴더는 그 `decisions.md`에 `reversed`인 결정이나 `open`인 질문, 판단을 받지 못한 단계의 질문, 리더가 읽지 못한 블록이 있는 동안 남고,
  to: 작업 폴더는 그 `decisions.md`에 `reversed`인 결정이나 `open`인 질문, 판단을 받지 못한 단계의 질문, `left`로 남은 이슈를 올리는 단계, 리더가 읽지 못한 블록이 있는 동안 남고,
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: No chain rules on a stage's question once the work item has merged, so a person who has read it removes the directory in a commit of their own.
  to: No chain rules on a stage's question once the work item has merged, and a step the person marks taken after the merge is marked in the work item's worktree alone, so a person who has read the question or filed the issue removes the directory in a commit of their own.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 작업이 머지된 뒤에는 단계의 질문을 판단하는 체인이 없으므로, 질문을 읽은 사람이 그 폴더를 자신의 커밋으로 지웁니다.
  to: 작업이 머지된 뒤에는 단계의 질문을 판단하는 체인이 없고, 머지된 뒤에 끝냈다고 표시한 단계는 그 작업의 워크트리에만 표시되므로, 질문을 읽었거나 이슈를 올린 사람이 그 폴더를 자신의 커밋으로 지웁니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon records the weighing as one decision, closes each finding sent on `deferred decision <id>`, and leaves the person one step that files the issues.
  to: The daemon records the weighing as one decision and closes each finding sent on `deferred decision <id>`. The orchestrator says what each finding sent on costs a person, in the words a stage's `met:` block takes: the daemon leaves the person one step that files an issue for each that costs more than a convenience or whose cost nobody said, and one step that keeps the others in the work item's list.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬은 저울질을 결정 하나로 기록하고, 보낸 지적을 `deferred decision <id>`로 닫고, 이슈를 올리는 단계 하나를 사람에게 남깁니다.
  to: 데몬은 저울질을 결정 하나로 기록하고, 보낸 지적을 `deferred decision <id>`로 닫습니다. orchestrator는 보낸 지적마다 사람의 손해를 단계의 `met:` 블록이 쓰는 낱말로 말합니다. 데몬은 손해가 불편보다 크거나 아무도 손해를 말하지 않은 지적마다 이슈를 올리는 단계 하나를 사람에게 남기고, 나머지를 작업의 목록에 두는 단계 하나를 남깁니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: It leaves one step for the person that files a follow-up issue for each `follow-up` finding, since an action that leaves the machine is the person's, and it commits the three together.
  to: It leaves the person the steps of a weighing for the `follow-up` findings, one that files an issue and one that keeps the others, since an action that leaves the machine is the person's, and it commits them with the decision and the record.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 컴퓨터 밖으로 나가는 행동은 사람의 몫이므로, `follow-up` 지적마다 후속 이슈를 하나씩 올리는 단계 하나를 사람에게 남기고, 셋을 한 커밋에 담습니다.
  to: 컴퓨터 밖으로 나가는 행동은 사람의 몫이므로, `follow-up` 지적에는 저울질과 같은 단계를 사람에게 남깁니다. 이슈를 올리는 단계 하나와 나머지를 목록에 두는 단계 하나이고, 결정과 기록과 함께 한 커밋에 담습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: For a settlement or a weighing it writes the step that files the follow-up issues where one is owed and the record holds none
  to: For a settlement or a weighing it writes the step that files the follow-up issues and the step that keeps the others, each where it is owed and the record holds none
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 정리와 저울질이면, 후속 이슈를 올리는 단계가 필요한데 기록에 없을 때 그 단계를 쓰고
  to: 정리와 저울질이면, 후속 이슈를 올리는 단계와 나머지를 목록에 두는 단계를 저마다 필요한데 기록에 없을 때 쓰고
- change
  file: docs/aicd.md
  section: The record blocks
  from: and so does a weighing or a settlement that sends a finding to a `follow-up`, whose one step files a follow-up issue for each such finding
  to: and so does a weighing or a settlement that sends a finding to a `follow-up`: one step files an issue for each such finding but those the orchestrator said cost a `convenience`, and one keeps those in the work item's list
- change
  file: docs/aicd.ko.md
  section: 기록의 블록
  from: 그 단계는 그런 지적마다 후속 이슈를 하나씩 올립니다
  to: 단계 하나는 orchestrator가 손해를 `convenience`라고 말한 것을 뺀 그런 지적마다 이슈를 올리고, 다른 하나는 뺀 것들을 작업의 목록에 둡니다
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: an open `should` of a round goes to a follow-up issue unless its fix is small, so
  to: an open `should` of a round is put off to the person unless its fix is small, so
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 회차의 열린 `should` 지적은 고치는 일이 작은 변경이 아니면 후속 이슈로 갑니다.
  to: 회차의 열린 `should` 지적은 고치는 일이 작은 변경이 아니면 사람에게 넘어갑니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: so where such a round leaves only `should` findings open, Owlery sends each to a follow-up itself.
  to: so where such a round leaves only `should` findings open, Owlery puts each off as a `follow-up` itself and asks the orchestrator only what each costs.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 회차에 `should`만 열려 있으면 Owlery가 모두 직접 후속 이슈로 보냅니다.
  to: 그 회차에 `should`만 열려 있으면 Owlery가 모두 직접 `follow-up`으로 정하고, orchestrator에게는 저마다의 손해만 묻습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 후속 이슈로 보낸 지적은 수렴 판단이
  to: `follow-up`으로 보낸 지적은 수렴 판단이
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where the round leaves no other finding open, no orchestrator session starts.
  to: The same answer says what each `follow-up` finding costs a person, and where the round leaves no other finding open, that is all the orchestrator is asked. A cost the daemon cannot read is one nobody said, and so is each cost where a session asked for the costs alone fails by itself.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 회차에 다른 열린 지적이 없으면 orchestrator 세션은 뜨지 않습니다.
  to: 같은 답이 `follow-up` 지적마다 사람의 손해를 말하고, 그 회차에 다른 열린 지적이 없으면 orchestrator에게는 그것만 묻습니다. 데몬이 읽지 못한 손해는 아무도 말하지 않은 것으로 읽고, 손해만 묻는 세션이 스스로 실패하면 모든 손해를 그렇게 읽습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon records the settlement as one decision with each finding's grounds.
  to: The daemon records the settlement as one decision with each finding's grounds, whose end says what each `follow-up` finding costs, as a weighing's does, and which the pull request's body and a release's list of decisions give without that end.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬은 정리를 지적마다 근거를 단 결정 하나로 기록합니다.
  to: 데몬은 정리를 지적마다 근거를 단 결정 하나로 기록합니다. 근거의 끝은 저울질의 결정에서처럼 `follow-up` 지적마다의 손해를 말하고, PR의 본문과 릴리스의 결정 목록은 그 끝을 빼고 근거를 옮깁니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A stage that fails, an answer the daemon refuses and a `withheld` verdict still stop the chain, since none of them is a question.
  to: A stage that fails, an answer the daemon refuses and a `withheld` verdict still stop the chain, since none of them is a question. A session asked for the costs alone that fails by itself is no such stage.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 실패한 단계, 데몬이 받지 않은 답, `withheld` 판정은 질문이 아니므로 여전히 체인을 멈춥니다.
  to: 실패한 단계, 데몬이 받지 않은 답, `withheld` 판정은 질문이 아니므로 여전히 체인을 멈춥니다. 손해만 묻는 세션이 스스로 실패한 것은 그런 단계가 아닙니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: No `heavy:` line names a `follow-up` finding, and its step holds no delegated merge: the issue it files changes nothing of the pull request.
  to: No `heavy:` line names a `follow-up` finding, and neither of its steps holds a delegated merge, since what becomes of the finding changes nothing of the pull request.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 어떤 `heavy:` 줄도 `follow-up` 지적을 이름 대지 않고, 그 단계는 맡긴 머지를 붙들지 않습니다. 그 단계가 올리는 이슈는 PR을 바꾸지 않기 때문입니다.
  to: 어떤 `heavy:` 줄도 `follow-up` 지적을 이름 대지 않고, 그 두 단계는 맡긴 머지를 붙들지 않습니다. 그 지적을 어떻게 하든 PR은 바뀌지 않기 때문입니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon writes the decision and its step into `decisions.md` before the commit that carries them, so a daemon that ends between the two leaves them in the worktree.
  to: The daemon writes the decision and its steps into `decisions.md` before the commit that carries them, so a daemon that ends before that commit leaves what it wrote in the worktree.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬은 결정과 그 단계를 `decisions.md`에 쓴 다음 커밋하므로, 그 사이에 끝난 데몬은 둘을 워크트리에 남깁니다.
  to: 데몬은 결정과 그 단계들을 `decisions.md`에 쓴 다음 커밋하므로, 커밋 전에 끝난 데몬은 쓴 것을 워크트리에 남깁니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: with what the person wrote on either block.
  to: with what the person wrote on each block.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 사람이 두 블록에 남긴 말과
  to: 사람이 그 블록들에 남긴 말과
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: its decision and its step stay in `decisions.md`
  to: its decision and its steps stay in `decisions.md`
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 판단의 커밋이 실패하면 그 결정과 단계는
  to: 판단의 커밋이 실패하면 그 결정과 단계들은
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: the fix pass fixes, and which go to a follow-up issue (the weighing)
  to: the fix pass fixes, which are put off to the person, and what each of those costs (the weighing)
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 수정 단계가 고치고 무엇을 후속 이슈로 보낼지(저울질)
  to: 수정 단계가 고치고 무엇을 사람에게 넘길지, 넘긴 것마다 사람의 손해가 무엇인지(저울질)
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: the fix pass fixes and which go to a follow-up issue, whether
  to: the fix pass fixes and which are put off to the person, whether
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 수정 단계가 고치고 무엇을 후속 이슈로 보낼지, 리뷰
  to: 수정 단계가 고치고 무엇을 사람에게 넘길지, 리뷰
- change
  file: docs/aicd.md
  section: What is the Owl Chain's alone
  from: and each open `should` goes to a follow-up issue. Before that round, the daemon's chain weighs each open `should`, and one whose fix is not small goes to a follow-up issue too,
  to: and each open `should` is put off to the person, as an issue to file or a line of the work item's list. Before that round, the daemon's chain weighs each open `should`, and one whose fix is not small is put off so too,
- change
  file: docs/aicd.ko.md
  section: Owl Chain에만 있는 것
  from: 열린 `should`는 저마다 후속 이슈로 갑니다. 그 앞의 회차에서는 데몬의 체인이 열린 `should`를 하나하나 따져, 고치는 일이 작지 않은 것을 역시 후속 이슈로 보냅니다.
  to: 열린 `should`는 저마다 올릴 이슈나 작업의 목록에 있는 한 줄로 사람에게 넘어갑니다. 그 앞의 회차에서는 데몬의 체인이 열린 `should`를 하나하나 따져, 고치는 일이 작지 않은 것을 역시 그렇게 넘깁니다.

## Statements of a rewritten fact

### R1 Which steps hold no delegated merge, and which a line counts

*Scope* item 4 and H4 change it: a finding's step joins the step that files follow-up issues.

```
git grep -n -i -E 'filing step|isFilingStep|FILING_STEP_OPENS|does not wait for a step|holds no merge the person delegated' -- apps/desktop/src apps/desktop/role-bundle docs apps/desktop/test pr-check
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/pull-request-watch.ts`, "What of a work item's record the person has still to read or take before a merge Owlery makes", with the function under it and its import | rewritten |
| `apps/desktop/src/daemon/chain/says.ts`, "Why Owlery holds a merge the person delegated while a heavy decision", with the sentence under it | rewritten |
| `apps/desktop/src/renderer/view/decisions.ts`, "The mark a work item's line carries for the steps left for the person", with the function under it and its import | rewritten |
| `apps/desktop/test/chain-store.test.ts`, the expectation of `heavyUnreadSays` | rewritten |
| `apps/desktop/src/shared/filing-step.ts`, each line the search printed | stands: the module still tells the step that files follow-up issues, and H4 reads it |
| `apps/desktop/src/daemon/chain/settlement.ts`, the import and "by which `isFilingStep` tells it", with the line that writes the step's `does:` | stands in the first part; the second part's change of it is R3's |
| `apps/desktop/role-bundle/agents/inspector.md`, "That step holds no merge the person delegated," | stands in the first part: it speaks of the step that files follow-up issues; the second part's change of it is R3's |
| `apps/desktop/test/role-bundle-texts.test.ts`, "So is a finding closed `deferred decision <id>` whose decision weighs" | stands in the first part; the second part's change of it is R3's |
| `apps/desktop/test/filing-step.test.ts`, each line the search printed | stands: the predicate it holds does not change |
| `apps/desktop/test/chain-judgment-cut.test.ts`, `apps/desktop/test/chain-judgments.test.ts` and `apps/desktop/test/judgment-left.test.ts`, the names of cases and the comments that say "filing step" | stands: each names the step that files follow-up issues |

### R2 What a stage's commit carries of the record of decisions

*Scope* item 3 changes it: the change carries a step for each finding.

```
git grep -n -w -E 'leftStepsOf|stageChange' -- apps/desktop/src docs apps/desktop/role-bundle apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/stage-outcome.ts`, "The change of the record of decisions a stage's commit carries", with the function under it | rewritten |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "Runs one stage of a chain: a headless session launched as the role", where it lists what the change carries, with the call under it | rewritten |
| `apps/desktop/src/daemon/stage-outcome.ts`, "the stage failed (`taken`, which `stageChange` notes)" | stands: at this work a failed stage's commit carried its mark alone; #2100 has it carry the steps too |
| `apps/desktop/src/daemon/stage-commit.ts`, "A change of the work item's record of decisions that the stage's commit carries", which the search does not print | rewritten |
| `apps/desktop/src/daemon/cut-commit.ts`, "same words (`stage-outcome.ts#stageChange`)" | stands: a finding's step is told from one that stands by the same words |
| `apps/desktop/src/daemon/chain/answers.ts`, the head comment and `leftStepsOf` | stands: the reading of a `leaves:` block does not change |
| `apps/desktop/test/stage-outcome.test.ts`, the cases that call `stageChange` | rewritten where the call's form changes; what each holds stands |
| `apps/desktop/test/chain-answers.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`, the cases that call `leftStepsOf` | stands |

### R3 What becomes of a `should` that a judgment sends on

*Scope* items 7 and 8 and H5 change it: the step that files follow-up issues names the findings that cost more than a convenience, and a kept step names the others.

```
git grep -n -i -E 'files (a|the|one) follow-up|files the issues?|file one follow-up|follow-up issues? for each|step that files' -- apps/desktop/src apps/desktop/role-bundle docs apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/agents/orchestrator.md`, *Rules*, "decision, leaves the person one step that files the issues" | rewritten |
| `apps/desktop/role-bundle/agents/orchestrator.md`, *Rules*, "that files the issue. Your prompt names those findings apart" | rewritten |
| `apps/desktop/role-bundle/agents/inspector.md`, *Rules*, "after any round, which the person files by the step" | rewritten |
| `apps/desktop/src/daemon/chain/settlement.ts`, the grounds of `followUpSettled`, the last paragraph of the settlement's prompt, and "The step a settlement or a weighing that names a `follow-up` finding leaves the person" with the function under it | rewritten |
| `apps/desktop/src/daemon/chain/should-weighing.ts`, the head comment, the grounds of `weighingSplit` and the last paragraph of the weighing's prompt | rewritten |
| `apps/desktop/src/daemon/judgment-records.ts`, "ones; then, where a finding is settled `follow-up`, the step that files" and "The record of a judgment that closes findings of the round's record", with the function under it | rewritten |
| `apps/desktop/src/daemon/judgment-left.ts`, the head comment and "The id of the last step by Owlery whose `does:` and `how:` lines are the ones it writes for `step`" | rewritten where the next run looks for the kept step too (S18) |
| `apps/desktop/src/daemon/record-judgment.ts`, "`heavy:` line that names each deferred finding; the step that files a" | rewritten |
| `apps/desktop/src/daemon/chain/says.ts`, `heavyUnreadSays` | stands: R1 rewrote it in the first part |
| `apps/desktop/src/shared/filing-step.ts`, `FILING_STEP_OPENS` | stands: the step that files keeps its opening |
| `docs/architecture.md` and `docs/architecture.ko.md`, the sentences `## Rule changes` quotes | rewritten in phase 5, from those rows |
| `docs/aicd.md`, *The record blocks*, "A step left for the person" | rewritten in phase 5, from its row |
| `docs/product.md`, "A step that files follow-up issues stays on the line" | rewritten in phase 2, from its row of the first part |
| `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/should-weighing.test.ts`, the expectations of the prompts' last paragraphs and of the grounds | rewritten |
| `apps/desktop/test/judgment-records.test.ts`, `apps/desktop/test/chain-judgments.test.ts`, `apps/desktop/test/chain-judgment-cut.test.ts`, the cases that expect the step that files | stands where the finding's cost is not said, as S17 gives it; a case beside each holds S14 |
| `apps/desktop/test/role-bundle-texts.test.ts`, "From that round on the rounds stop fixing every finding" | rewritten |
| `apps/desktop/test/filing-step.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`, `apps/desktop/test/chain-store.test.ts`, each line the search printed | stands: each holds the step that files, which keeps its opening |

### R4 Which rows of the record keep a directory at a settle

*Scope* item 9 changes it. Each `from` of its rows of `## Rule changes` quotes the documents as #2009 left them.

```
git grep -n -i -E '`open`$|`open` question|`open`인 질문|reversed decision(,| or) an open question' -- docs apps/desktop/src apps/desktop/role-bundle apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md` and `docs/architecture.ko.md` *Records are committed to the repository*, the sentences `## Rule changes` quotes | rewritten in phase 4, from those rows |
| `docs/roadmap.md`, "names each directory whose `decisions.md` holds an open row", and `docs/roadmap.ko.md`, the same, which the search does not print | stands: each links to the rule that says which rows are open |
| `apps/desktop/src/daemon/settle.ts`, "A directory is kept while its record holds a `reversed` decision, an `open`" | rewritten |
| `apps/desktop/src/daemon/settle.ts`, "One row of a record that keeps its directory: a reversed decision, an open question" | rewritten |
| `docs/roadmap.md`, the row 0.11.0 of the releases | stands: it says what that release shipped |
| `apps/desktop/test/settle.test.ts`, "lets a directory a settle keeps stand, a reversed decision, an open question or a stage's question with no ruling among them" | stands: it names three of the rows and claims no whole list |
| `apps/desktop/src/daemon/chain/step.ts`, the two lines on an `open` question, and `apps/desktop/src/daemon/decision-record-text.ts`, "The text with the person's answer to an `open` question" | stands: neither speaks of a settle |
| `apps/desktop/src/daemon/chain/finding-chains.ts`, `apps/desktop/src/daemon/daemon-release-milestones.ts`, `apps/desktop/src/daemon/release-number.ts` and `apps/desktop/src/renderer/view/form.ts`, each line the search printed | stands: each holds the word `open` of a finding, a release or a form |

## Removes

- nothing
  why: the work adds a block of an answer, two kinds of step and a list of the view, and takes no unit, case or copy out of the tree; the sentences it replaces are those of `## Statements of a rewritten fact`.

Framed 2026-12-25 by framer, before the build.
