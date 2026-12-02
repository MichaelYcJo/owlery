# Design: a review that does not converge stops the work item (#538)

## Grounding

The tree as read at `088aed6d`, which is `e57c5483`, the release branch's head on 2026-12-02, with this work item's `routing.md` after it.

| Policy clause | What it fixes for this work |
|---|---|
| Issue #538 *Asked* and *Done when*, the owner's order of 2026-12-01 (read with `gh issue view 538 --json body,comments`; it has no comment) | The order every arm keeps: the agents judge first, only what they cannot settle is carried, the person reads it before the merge. The three stops end the rounds or the rulings and never the work item; a failed stage stays a stop. *Scope* items 1 to 7. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | The order is the daemon's code and the judgment the orchestrator agent's, so the settlement is a judgment the daemon asks and records, and no agent orders a stage. Its paragraphs on the rounds, on the gate and the inspection, on a pane, and on a route change state the three stops today; `## Rule changes` rewrites each. |
| `docs/iadd.md` *How Owlery runs IADD* and *What Owlery takes from each principle*, principle 1 | A question never holds the work past the batch. The row *Who answers an `undecided` verdict first* states the third stop; `## Rule changes` rewrites it. |
| `docs/iadd.md` *What holds for every workflow*, invariant 7 | Owlery opens a pull request only at a cleared inspection, so an inspector's question past the ceiling cannot reach the pull request while the verdict stays `undecided`: the inspector's later runs clear or withhold (*Scope* item 7). |
| `docs/iadd.md` *The record blocks*, and `apps/desktop/role-bundle/docs/forms/the-round-record.md` *A finding's `verdict:` decides it, and severity is for people* and *Each round answers to the next by reference* | A close block reads `fixed <commit>`, `rejected` or `deferred <home>`; a `fixed` or `rejected` finding is named by the next round, and a `deferred <home>` finding owes nothing. `decisions.md` is read by the daemon alone, and a decision holds at most one `heavy:` line. These fix H2. |
| `CLAUDE.md` *Framing and research*, and the brief of release 0.3.3, items 1 to 4 | The section *What the daemon could do beyond the issue*, the module of *Scope* item 6, the files past 700 lines `frame/plan.md` names, and the size judgment under *Scope*. |
| `docs/testing.md` *The layers*, *A case that only reads an input is a call* and *The runs of a work item* | A reading of the orchestrator's answer is held by a call in a `logic` file, and each arm keeps one whole chain on the fake adapter; the runs each phase owes. |

Facts a *Scope* edge, a decision or a phase's order stands on:

| Fact | Label and source |
|---|---|
| The three stops stand in the daemon's chain at three places: the order owes a stop before the fix pass on the record of a round at the ceiling or after it, unless the step is the first of a start a person made; the run rests `stopped` where the orchestrator's judgment of convergence answers `no`; and the inspection's run returns the stop's sentence for an `undecided` verdict once the inspection already holds as many `undecided` verdicts as the ceiling of rulings. The ceiling of rounds is 6 and the ceiling of rulings 2, where the daemon's options name no other. | read, `apps/desktop/src/daemon/chain/step.ts` and `apps/desktop/src/daemon/daemon-chain-run.ts` |
| The order owes a verifying round after a record where a finding is closed `fixed` or `rejected`, and none after a record whose findings are all closed and none of them `fixed` or `rejected`. A finding with a close block is not open, so a record whose findings are all closed `deferred` owes no fix pass and no round, and the gate follows. | read, `apps/desktop/src/daemon/chain/step.ts` |
| The pull request check refuses a `rejected` finding in the last record ("a verifying round is owed") and passes one closed `deferred decision 4` there. | executed: `python3 -I test_tmp_channel.py <clone>/pr-check/skills/code-review/scripts`, a probe under the framer's scratch directory that reads a one-finding record through the check's own record reader and its channel arm, in a `git clone --no-local` of `088aed6d`, 2026-12-02 |
| A decision with a `heavy:` line stands at the top of a new pull request's body under `## Read before merging`, `### Heavy decisions`, and a delegated merge is held, with the sentence that Owlery holds it until the person has read the heavy decisions, while one stands decided that the person's look does not hold. | read, `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/daemon/chain/pull-request.ts` |
| A decision's id is a whole number, and a close block's home is any text that opens and ends with a character that is no space, in the daemon's reader and in the pull request check's. | read, `apps/desktop/src/daemon/decision-record-text.ts`, `apps/desktop/src/daemon/record-blocks.ts`, `pr-check/lib/fields.py` |
| The daemon's ledger holds each stage's cost with its work item's id, and reads the entries of one work item as well as those of a repository; the judgment of a route is already given the repository's earlier work items' costs from it. | read, `apps/desktop/src/daemon/ledger.ts` and `apps/desktop/src/daemon/chain/judgments.ts` |
| The chain command of a pane reads the same function of the order as the daemon to decide its own step `ceiling`, and refuses `fix-pass` there until `--persons-word` names the round. | read, `apps/desktop/src/daemon/chain-command-stages.ts` |
| The orchestrator agent's definition says that a `no` on convergence stops the chain for the person, and argues the stop; the inspector's says that a question for the person is the verdict `undecided`. | read, `apps/desktop/role-bundle/agents/orchestrator.md` *Rules*, `apps/desktop/role-bundle/agents/inspector.md` *Rules* |
| #55's frame left these stops in place as its Q3 default (a), and the owner answered on 2026-12-01 that #538 replaces them. | read, `git show 28562dc2e:agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/frame/questions.md` |
| The places outside the policy root that state, cite or pin the stops are the files *Scope* item 8 and `## Removes` name. The search is a sample, as contract rule 12 calls it. | executed at `088aed6d`: `git grep -n -E 'notConvergingSays\|undecidedCeilingSays\|ceilingSays\|UNDECIDED_CEILING\|undecidedCeiling\|ROUNDS_CEILING\|roundsCeiling\|convergenceDecided'`, and `git grep -n -i -E 'ceiling\|not converging\|are converging\|stops for the person'` over `docs`, `README.md`, `apps/desktop/role-bundle`, `apps/desktop/src/renderer` and `apps/desktop/src/shared` |
| `apps/desktop/role-bundle/skills/inspection/SKILL.md` states the pane's stops at `ceiling` and at a `no`, which *Scope* keeps, so its sentences hold as they stand; `docs/roadmap.md`'s row of 0.0.5 states the history of the pane's ceiling and holds; `docs/design.md` names no stop. | read, the files the same search printed |
| The two searches of `frame/plan.md` *Phases* print, at the read commit, lines of `chain/says.ts` and `daemon-chain-run.ts` (phase 1's), and of `chain/says.ts`, `chain/step.ts`, `daemon-chain-run.ts`, `test/chain-inspection.test.ts` and `test/chain-store.test.ts` (phase 2's), each a line `## Removes` or *Scope* item 8 changes, so neither keeps a line and neither has a keep file. | executed from the repository's top at `088aed6d`: `git grep -n -w -P 'notConvergingSays\|ceilingSays'` and `git grep -n -w -P 'undecidedCeilingSays'`, each over `.` without this work item's directory |
| The window draws no text of these stops: no file under `apps/desktop/src/renderer` names them. | executed, the same search |
| The policy root `docs/` holds no index `README.md`, so each `file:` of `## Rule changes` is picked from `docs/` itself. `docs/architecture.md` and `docs/iadd.md` each have a `.ko.md` edition, which `scripts/documents-check.mjs` holds to the same count of lines opening with `#` and with `\|`. | executed, `ls docs`; read, `scripts/documents-check.mjs` |
| This design's `## Rule changes` reads with no refusal and each of its 18 operations is placed in the documents at `088aed6d`. | executed: the reader and the placement of the plugin's `skills/settle/scripts/rule_changes.py` (AgenticSeal 0.47.1) on this file and the clone's documents, through a probe under the framer's scratch directory, 2026-12-02 |
| `node apps/desktop/scripts/citations.mjs` fails where a citation `path#unit` in a text file it reads names a unit its file no longer declares. | read, `apps/desktop/scripts/citations.mjs` |
| Line counts: `apps/desktop/src/daemon/daemon-chain-run.ts` 703, `apps/desktop/src/daemon/daemon.ts` 840, `apps/desktop/test/role-bundle.test.ts` 802, `apps/desktop/test/chain-pull-request.test.ts` 796, `apps/desktop/src/daemon/chain/judgments.ts` 451, `apps/desktop/test/chain-judgments.test.ts` 574, `apps/desktop/test/chain-inspection.test.ts` 532. The file-size check notices a file past 800 lines and fails one past 1,000. | executed, `wc -l` at `088aed6d`; read, `scripts/file-sizes.mjs` |

## Scope

1. **A `no` on convergence is followed by the settlement, and stops nothing.** Where round 2 or a later round below the ceiling leaves a finding open and no settlement stands after an earlier round, the orchestrator's judgment of convergence is asked as today, and a `yes` goes on as today. A `no` is followed by the orchestrator's settlement of that round's open findings (H1, H2), then, on a framed work item, by the fold and the reframe as today, then by the fix pass on the findings the settlement left to fix. Rows 1 and 6 of *User scenarios & acceptance*.
2. **After a settlement, each later round below the ceiling that leaves a finding open is settled, and convergence is not asked again.** Row 2.
3. **The ceiling of rounds ends the rounds, not the work item.** The round at the ceiling that leaves a finding open is settled with every value of H1 offered. A round after the ceiling that leaves a finding open is settled with `defer` alone offered, since no round after it would read a fix or a rejection, and the chain then goes on to the broad gate with no fix pass and no round. The ceiling's value is unchanged. Rows 3, 4 and 8.
4. **The settlement's records and what follows them**, as H2 states: the decision, the close blocks of the rejected and deferred findings in one commit with it, and the fix pass's prompt naming each finding left to fix with its grounds. Rows 5 to 10.
5. **The role bundle's texts.** `apps/desktop/role-bundle/agents/orchestrator.md` gains the settlement as one more judgment, with its rule and the form of H1; its paragraph that a `no` stops the chain becomes that, in the daemon's chain, a `no` is followed by the settlement; its description and *Job* name the judgment; in phase 2, its ruling rule gains the `defer` of H3. `apps/desktop/role-bundle/agents/inspector.md` says that a finding closed `deferred` to a heavy decision, and in phase 2 a question a heavy decision carries to the person, is the person's to read before the merge and is no ground for `undecided`; whether such a finding leaves a promise of the issue unkept, and so a `withheld` reason, stays the inspector's judgment. Rows 11 and 15.
6. **Where the new subject lives.** The settlement is a subject of its own: its prompt, which values it offers after which round, the reading of its answer (H1), and the text of its decision and close blocks (H2) stand in a module of their own, `apps/desktop/src/daemon/chain/settlement.ts`, which starts no process. Its reading cases stand in a test file of their own, `apps/desktop/test/chain-settlement.test.ts`. The stage's run and its commit stand beside the other judgments' in `apps/desktop/src/daemon/daemon-chain-run.ts` (`frame/plan.md` *Alternatives considered*, row 9a).
7. **The inspector's ceiling of rulings ends the rulings, not the work item** (phase 2). The first `undecided` verdicts, as many as the ceiling, are ruled on as today. The ruling on the next one's question may also carry it to the person (H3). From then on each inspection's prompt names what the record carries and offers `cleared` and `withheld` alone, and an `undecided` verdict in such a run fails the stage (`frame/questions.md` Q1). A chain cut between that verdict's commit and its ruling runs the ruling at its next start, before another inspection. Rows 12 to 16.
8. **Every other place outside the policy root that states, cites or pins the stops** says what holds after the change, in the commit that changes the behaviour: the docstrings of `apps/desktop/src/daemon/chain/step.ts` (its opening paragraphs, the two ceilings, what a chain does before a fix pass), of `apps/desktop/src/daemon/daemon-chain-run.ts`, and of `apps/desktop/src/daemon/daemon-chain-start.ts` (a person's start as the answer to a stop); the two options of `apps/desktop/src/daemon/daemon.ts`; the option of `apps/desktop/src/daemon/chain-command-here.ts` that says the command stops "as the daemon's chain does"; the stage kinds and the chain's states in `apps/desktop/src/shared/protocol-chain.ts`; and the convergence prompt's and decision's sentences in `apps/desktop/src/daemon/chain/judgments.ts`. The cases `## Removes` names are rewritten to the new arms. Each further place a build finds is left by `frame/plan.md` row 12c.
9. **The policy documents** take the order by the operations of `## Rule changes`, which the settle writes, since this work item's subject is the code (the plugin's `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes*). *Done when*'s last item is read against them.
10. **The settlement weighs what the work item's stages have cost so far.** Its prompt gives what the daemon's ledger holds of the work item's own stages, its rounds, fix passes and judgments, as one line of their cost, read as the judgment of a route reads earlier work items' costs, or says that the ledger holds none for the work item. The orchestrator's rule of the settlement in `orchestrator.md` weighs that cost against one more fix pass, so a finding whose fix costs more rounds than the work item has left may be carried rather than fixed. The ledger is read and never written here. Row 18.

**Out of scope, and why.**
- A pane's chain: the chain command keeps its step `ceiling` and its refusal of `fix-pass` until `--persons-word` names the round, and the pane's session keeps its stop at a `no` (`apps/desktop/role-bundle/skills/inspection/SKILL.md`). The issue names the work items the daemon runs, a person drives a pane, and carrying the settlement there changes a second surface: the command's steps, its output and the session's skill. *What the daemon could do beyond the issue*, item 1. Row 17.
- The pull request check: nothing it reads changes, since the settlement writes close blocks its grammar holds and a `deferred` finding owes nothing there (*Grounding*, the probe's row).
- The window: the settlement's decision takes one of the decision kinds `decisions.md` holds today and its stage one of the stage kinds the chain stores today, so the view, the inbox line and the inspection sheet draw them as they draw those kinds, and no screenshot is owed.
- The pull request's body and the delegated merge's hold: both read a heavy decision as they stand (*Grounding*), and this work changes neither.
- The values of the ceiling of rounds and of the ceiling of rulings, and the daemon's options that set them for a case.
- What a small fix pass owes (#544), and what a merge of the base owes (#536).

**Size.** The brief's item 4 splits an item that spans the daemon's chain end to end, or several phases across large files. This one changes two steps of the chain, the step before a fix pass and the step after an `undecided` verdict, in two phases. The frame, the build, the gate, the pull request stage and the merge are untouched, and the one source file past 700 lines it grows, `daemon-chain-run.ts`, gains only the stage's call sites, since the subject stands in a module of its own. So it stays one work item. Where the orchestrator weighs it otherwise, the cut is between the phases: phase 2 becomes a work item of its own that stands on this one's H2, and nothing of phase 1 waits for it.

## What the daemon could do beyond the issue

1. Carry the settlement to a pane's chain: the chain command's `owed` would print a settlement step at `ceiling` and record the session's answer by H1, so a pane under `Automation` `yes` does not stop there either. Outside this issue, which names the daemon's chain; an issue to file.
2. Count, across the repository's work items, which kinds of findings (`kind:`) the agents carried to the person, beside the cost of the rounds, so the settle reads which guidance keeps failing to settle a kind. An issue to file.
3. Tell the person, by a notification of the system, when a work item whose merge is delegated gains a heavy decision, since the person walked away and the merge now waits for their read. An issue to file.
4. Name a carried finding to the framer and the proofer of another open work item whose change touches the finding's `location:`. An issue to file.

## User scenarios & acceptance *(mandatory)*

| # | Scenario | Given / When / Then | Verifiable how |
|---|---|---|---|
| 1 | Not converging | Given round 2 or a later round below the ceiling leaves findings open and no settlement stands, when the orchestrator answers `no`, then the settlement runs on that round's open findings, the fold and the reframe follow on a framed work item, the fix pass takes the findings left to fix, and the chain is never `stopped` on the way. A `yes` goes on as today. | a case of the daemon's chain on the fake adapter, in `apps/desktop/test/chain-judgments.test.ts` |
| 2 | Later rounds | Given a settlement stands after round N below the ceiling, when a later round below the ceiling leaves a finding open, then the settlement runs on it and no judgment of convergence is asked. | the order's cases in `apps/desktop/test/chain.test.ts`, and one daemon case |
| 3 | The ceiling | Given the round at the ceiling leaves findings open, when the chain reaches the fix pass owed on its record, then the settlement runs with `fix`, `reject` and `defer` offered, and no person's start is needed. A chain an older build stopped there runs the settlement at its next start. | `apps/desktop/test/chain.test.ts`, and one daemon case |
| 4 | Past the ceiling | Given a round after the ceiling leaves findings open, then the settlement offers `defer` alone, an answer that names `fix` or `reject` fails the stage, and after the settlement's commit the step owed is the broad gate: no fix pass and no round. | `apps/desktop/test/chain-settlement.test.ts` for the reading; one daemon case for the order |
| 5 | A finding the settlement rejects | It is closed `rejected` with the settlement's grounds as its answer, no `heavy:` line names it, and the next round is owed and names it on a `confirms:`, `reopens:` or `regression:` line. | `apps/desktop/test/chain-settlement.test.ts`, and one daemon case reading the committed record |
| 6 | A finding the settlement leaves to fix | It stays open, no `heavy:` line names it, and the fix pass's prompt names it with the settlement's grounds. | `apps/desktop/test/chain-settlement.test.ts` and `apps/desktop/test/chain-prompts.test.ts` |
| 7 | A finding the settlement defers | It is closed `deferred decision <id>`, where `<id>` is the settlement's decision, which holds one `heavy:` line naming each finding it defers. A new pull request's body shows that decision under `## Read before merging`, and a delegated merge is held with the heavy decisions' sentence until the person's look holds it. | `apps/desktop/test/chain-settlement.test.ts`; one daemon case through the pull request stage with the stand-in `gh`, in `apps/desktop/test/chain-pull-request.test.ts` |
| 8 | Every finding deferred | No fix pass and no round follow; the gate and the inspection do, and the pull request check passes the records. | one daemon case; *Grounding*, the probe's row |
| 9 | Cut | A chain cut before the settlement's commit asks the settlement again at its next start; one cut after it never asks it again and runs what the records owe next. | `apps/desktop/test/chain.test.ts` for the order from the records |
| 10 | A refused settlement | An answer that names a finding the prompt does not name, names one twice, leaves an open finding unnamed, gives another value, or gives a value the prompt did not offer, fails the stage: nothing is recorded or committed, and the chain stops with a sentence that says which, as every failed stage does. A round record that cannot take the settlement's close blocks, in each case H2 names, fails the stage the same way. | `apps/desktop/test/chain-settlement.test.ts`, a call for each, each of H2's cases of the record refused at the call that gives the writer of the close blocks; one daemon case for the stop on a refused answer. No daemon case holds a record that cannot take the close blocks, since the round stage commits none (H2); the proofer reads in the daemon's run of the settlement that this call precedes the write of the decision. |
| 11 | The role texts | `orchestrator.md` states the settlement's rule and its form, and no longer says that a `no` stops the chain; `inspector.md` states that a carried finding is no ground for `undecided`. | `apps/desktop/test/role-bundle.test.ts`, reading the files in the tree |
| 12 | Rulings below the ceiling | The first `undecided` verdicts, as many as the ceiling, are ruled on as today, with no `defer` offered. | `apps/desktop/test/chain-inspection.test.ts` |
| 13 | The verdict past the ceiling | Its question's ruling offers `defer` besides the kinds of today; a `defer` records the decision of H3, with its `heavy:` line, and the inspection is owed again. | `apps/desktop/test/chain-inspection.test.ts` |
| 14 | The inspections after it | Their prompt names each decision that carries a question to the person and offers `cleared` and `withheld` alone; a `cleared` verdict leads to the pull request stage as today, and its body shows the carried question under `## Read before merging`. | `apps/desktop/test/chain-inspection.test.ts`, `apps/desktop/test/chain-prompts.test.ts` |
| 15 | An `undecided` verdict where none was offered | The stage fails: nothing is written to `inspection.md`, and the chain stops with a sentence that says the inspector answered outside what its prompt offered (Q1's default). | `apps/desktop/test/chain-inspection.test.ts` |
| 16 | Cut between the verdict and its ruling | The next start runs the ruling on that verdict's question before another inspection. | `apps/desktop/test/chain-inspection.test.ts` |
| 17 | A pane | The chain command prints `ceiling` and refuses `fix-pass` at the ceiling until `--persons-word` names the round, as today. | `apps/desktop/test/chain-command-stages.test.ts` as it stands |
| 18 | The cost in the settlement's prompt | Given the ledger holds entries of the work item's rounds, fix passes and judgments, the settlement's prompt gives their cost; given it holds none, the prompt says so. Another work item's entries are not counted. | `apps/desktop/test/chain-settlement.test.ts`, a call of the prompt with given entries and with none |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The settlement's answer.** One `iadd` block for each open finding the prompt names, in any order: a first line `settles: <the finding's number> <fix, reject or defer>`, then `grounds: <one line>`, which says under `fix` what the code or a policy says and how the finding is fixed, under `reject` why the finding does not hold, and under `defer` why neither the code nor a policy settles it. A block holds no other key, no key twice and no blank line; text outside the blocks is prose and decides nothing. The prompt names the round, its open findings and the values it offers: all three after the round of a `no` on convergence, after a round below the ceiling that follows a settlement, and after the round at the ceiling; `defer` alone after a round past the ceiling. The reader refuses a finding the prompt does not name, a finding named twice, an open finding left unnamed, another value, and a value the prompt did not offer. | the daemon's reader of the answer (phase 1); the orchestrator agent, by its definition (phase 1) |
| H2 | **The settlement's records**, in one commit that changes the work item's records alone. One decision in `decisions.md`, `by: orchestrator`, whose `decided:` names the round and each open finding as `round-<N>#<n>` with its value, and whose `grounds:` holds each finding's grounds under its number; where the settlement defers a finding, the decision holds one `heavy:` line naming each finding it defers and saying that the finding stands open in the merged code unless the person acts on it, and none where it defers none. In the round's record, each rejected finding gains the close block `verdict: rejected` with `answer:` its grounds, and each deferred one `verdict: deferred decision <id>`, where `<id>` is that decision's id, with `answer:` its grounds. A finding left to fix gains no close block: the fix pass answers it, as every pass does. The close blocks are written into the round's record as the head holds it. Where that record holds no section for a finding the settlement rejects or defers, holds the finding's number in two sections, or already holds a close block under it, and where the record with the close blocks does not read back whole by the round record's reader, the stage fails before anything is written: no decision of the settlement stands in `decisions.md`, no close block stands in the record, nothing is committed, and the chain stops with a sentence that says which, as every failed stage does. The round stage commits no record that meets one of these cases, since it refuses a record that the round record's reader refuses and one that holds a close block (`apps/desktop/src/daemon/chain/answers.ts`), so this refusal guards a record that reached the head by another commit. | the order, which reads that a settlement stands after round N; the proofer of the next round; the pull request check; the inspector; the pull request body's *Read before merging* and *Decided without asking*; the delegated merge's count of unread heavy decisions; the inspection sheet; the person in the work item's view (phase 1) |
| H3 | **The ruling that carries an inspector's question** (phase 2). Past the ceiling of rulings, the ruling prompt on the newest verdict's question offers, besides the kinds of today, the block `rules: 1 defer` with one `grounds:` line saying why neither the code nor a policy settles the question, and no `decided:`, `heavy:`, `does:` or `how:` line; the reader refuses `defer` in any other ruling. The daemon records it as one decision, `by: orchestrator`, whose `decided:` quotes the question as carried to the person and whose `heavy:` line says that the question stands unanswered in the merged code unless the person acts, in the ruling's commit. Every later inspection prompt names each such decision by its id and offers `Verdict: cleared` and `Verdict: withheld reason: <reason>` alone. | the daemon's readers; the orchestrator agent and the inspector, by their definitions; the pull request body and the delegated merge, as for H2 (phase 2) |

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: | | Whether the rounds are converging |
  to: | | Whether the rounds are converging, and how the open findings of rounds that do not converge or reach the ceiling, and the question of an inspector undecided past its ceiling, are settled or carried to the person |
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: | | 회차가 수렴하고 있는지 |
  to: | | 회차가 수렴하고 있는지, 그리고 수렴하지 않거나 상한에 이른 회차의 열린 지적과 판정의 상한을 넘긴 검수자의 질문을 어떻게 정리하거나 사람에게 넘길지 |
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon asks the orchestrator agent for four judgments: the route of a work item the person left to it, whether the review rounds are converging, whether a round's open findings on a framed work item change its design, and what a stage's question is decided as.
  to: The daemon asks the orchestrator agent for five judgments: the route of a work item the person left to it, whether the review rounds are converging, how the open findings of rounds that end are settled, whether a round's open findings on a framed work item change its design, and what a stage's question is decided as.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬이 orchestrator 에이전트에게 묻는 판단은 네 가지입니다. 사람이 맡긴 작업의 경로, 리뷰 회차가 수렴하는지, 설계가 있는 작업에서 회차의 열린 지적이 설계를 바꾸는지, 그리고 단계가 낸 질문을 무엇으로 정할지입니다.
  to: 데몬이 orchestrator 에이전트에게 묻는 판단은 다섯 가지입니다. 사람이 맡긴 작업의 경로, 리뷰 회차가 수렴하는지, 끝난 회차의 열린 지적을 어떻게 정리할지, 설계가 있는 작업에서 회차의 열린 지적이 설계를 바꾸는지, 그리고 단계가 낸 질문을 무엇으로 정할지입니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where a round at the ceiling of rounds or after it leaves a finding open, `owed` prints the step `ceiling` and hands no fix pass, and `fix-pass` records none, as the daemon's chain stops there with no judgment.
  to: Where a round at the ceiling of rounds or after it leaves a finding open, `owed` prints the step `ceiling` and hands no fix pass, and `fix-pass` records none, where the daemon's chain settles the round's open findings instead and goes on.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬의 체인이 그 자리에서 판단을 묻지 않고 멈추는 것과 같습니다.
  to: 데몬의 체인은 그 자리에서 멈추지 않고 그 회차의 열린 지적을 정리한 뒤 계속 갑니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where round 2 or a later round leaves a finding open, the daemon asks the orchestrator agent whether the rounds are converging before the fix pass on that round's record, and records the answer as a decision made without asking.
  to: Where round 2 or a later round below the ceiling leaves a finding open and no settlement stands after an earlier round, the daemon asks the orchestrator agent whether the rounds are converging before the fix pass on that round's record, and records the answer as a decision made without asking.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 두 번째 회차나 그 뒤의 회차가 지적을 열어 둔 채 끝나면, 데몬은 그 회차 기록의 수정 단계 앞에서 orchestrator 에이전트에게 회차가 수렴하고 있는지 묻고, 그 답을 묻지 않고 내린 결정으로 기록합니다.
  to: 상한 아래의 두 번째 회차나 그 뒤의 회차가 지적을 열어 둔 채 끝나고 앞선 회차 뒤의 정리가 없으면, 데몬은 그 회차 기록의 수정 단계 앞에서 orchestrator 에이전트에게 회차가 수렴하고 있는지 묻고, 그 답을 묻지 않고 내린 결정으로 기록합니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Once a chain reaches its ceiling of rounds, a round that leaves a finding open stops the chain with no judgment, and the next start runs the fix pass on that record and one more round.
  to: Where the orchestrator answers that the rounds are not converging, and where a round at the ceiling of rounds or after it leaves a finding open, the orchestrator settles that round's open findings before any fix pass and the chain does not stop, as the rule on settling below states.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 체인이 회차의 상한에 이르면, 지적을 열어 둔 회차는 판단을 묻지 않고 체인을 멈추며, 다음에 시작할 때 그 기록의 수정 단계와 회차 하나를 더 돌립니다.
  to: orchestrator가 회차가 수렴하지 않는다고 답하거나, 회차의 상한이거나 그 뒤인 회차가 지적을 열어 둔 채 끝나면, 수정 단계 앞에서 orchestrator가 그 회차의 열린 지적을 정리하고 체인은 멈추지 않습니다. 방식은 아래의 정리에 관한 규칙에 있습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The question of an `undecided` verdict is decided by the orchestrator agent, and where the inspector stays undecided past the ceiling the chain stops, as at the ceiling of rounds.
  to: The question of an `undecided` verdict is decided by the orchestrator agent, which past the ceiling of rulings may also carry it to the person under a heavy decision, and from then on the inspector answers `cleared` or `withheld` alone.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: `undecided` 판정의 질문은 orchestrator 에이전트가 정하고, 검수자가 상한을 넘어서도 판정을 내리지 못하면 회차의 상한에서처럼 체인이 멈춥니다.
  to: `undecided` 판정의 질문은 orchestrator 에이전트가 정하고, 판정의 상한을 넘긴 질문은 무거운 결정으로 사람에게 넘길 수도 있으며, 그 뒤로 검수자는 `cleared`나 `withheld`로만 답합니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A chain that a failure, the ceiling of rounds, the judgment of convergence or a withheld verdict stopped is not.
  to: A chain that a failure or a withheld verdict stopped is not.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 실패나 회차의 상한, 수렴 판단, 보류된 판정으로 멈춘 체인은 다시 시작하지 않습니다.
  to: 실패나 보류된 판정으로 멈춘 체인은 다시 시작하지 않습니다.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A review that does not converge, the ceiling of rounds and an inspector undecided past the ceiling of rulings end the rounds or the rulings, and never the work item: the orchestrator settles what stands open from the code and the policies, and only what it cannot settle reaches the person, who reads it before the merge.** The owner set the order on 2026-12-01 (issue #538): the agents judge first, only what they cannot answer is left, and the person reads it before the merge. Where the orchestrator judges that the rounds are not converging, where a round below the ceiling leaves a finding open after an earlier settlement, and where the round at the ceiling leaves one open, the daemon asks the orchestrator agent to settle each open finding of that round, with the round records, the fix passes' answers, the frame, the decisions and what the work item's stages have cost so far by the daemon's ledger in hand: `fix`, where the code or a policy says that the finding holds and how it is fixed; `reject`, where they say that it does not hold; and `defer`, where neither settles it. The daemon records the settlement as one decision with each finding's grounds, and closes each rejected finding `rejected` and each deferred one `deferred decision <id>`, in one commit with it; the fix pass then takes the findings left to fix, with their grounds. A settlement that defers a finding holds one `heavy:` line naming each finding it defers, so the pull request's *Read before merging* shows it, and a delegated merge waits until the person's look holds it. A round after the ceiling that leaves a finding open is settled with `defer` alone, since no round after it reads a fix or a rejection, and the chain goes on to the broad gate. Past the ceiling of `undecided` verdicts the orchestrator's ruling on the next question may also carry it to the person under a heavy decision, and the inspector's later runs answer `cleared` or `withheld` alone, so an `undecided` verdict in such a run fails its stage. A stage that fails, an answer the daemon refuses and a `withheld` verdict still stop the chain, since none of them is a question. In a pane the chain command keeps its step `ceiling` and the session its stop at a `no`, which the person's word passes.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/role-bundle.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **수렴하지 않는 리뷰, 회차의 상한, 판정의 상한을 넘긴 검수자의 `undecided`는 회차나 판정을 끝낼 뿐 작업을 멈추지 않습니다. orchestrator가 코드와 정책으로 열린 것을 정리하고, 정리하지 못한 것만 사람에게 가며, 사람은 머지 전에 그것을 읽습니다.** 소유자가 2026-12-01에 순서를 정했습니다(이슈 #538). 에이전트가 먼저 판단하고, 답하지 못한 것만 남기며, 사람은 머지 전에 그것을 읽습니다. orchestrator가 회차가 수렴하지 않는다고 판단했을 때, 앞선 정리 뒤에 상한 아래의 회차가 지적을 열어 둔 채 끝났을 때, 그리고 상한인 회차가 지적을 열어 둔 채 끝났을 때, 데몬은 회차 기록, 수정 단계의 답, 설계, 결정, 그리고 데몬의 원장이 적은 그 작업의 단계들이 지금까지 든 비용을 손에 든 orchestrator 에이전트에게 그 회차의 열린 지적을 하나하나 정리하게 합니다. 코드나 정책이 지적이 맞고 어떻게 고칠지 말하면 `fix`, 지적이 맞지 않다고 말하면 `reject`, 어느 쪽도 정하지 못하면 `defer`입니다. 데몬은 정리를 지적마다 근거를 단 결정 하나로 기록하고, 거절한 지적은 `rejected`로, 넘긴 지적은 `deferred decision <id>`로 닫아 한 커밋에 담습니다. 그다음 수정 단계가 고칠 지적을 근거와 함께 받습니다. 지적을 넘긴 정리에는 넘긴 지적을 하나하나 이름 대는 `heavy:` 줄이 하나 있어서, PR의 *Read before merging*이 그것을 보이고, 맡긴 머지는 사람이 본 것에 그것이 들 때까지 기다립니다. 상한 뒤의 회차가 지적을 열어 둔 채 끝나면 `defer`로만 정리합니다. 그 뒤에는 고친 것이나 거절한 것을 읽을 회차가 없기 때문이며, 체인은 전체 검사로 갑니다. `undecided` 판정이 상한을 넘으면 다음 질문에 대한 orchestrator의 판단은 그 질문을 무거운 결정으로 사람에게 넘길 수도 있고, 그 뒤의 검수자는 `cleared`나 `withheld`로만 답하므로, 그런 실행의 `undecided` 판정은 그 단계를 실패시킵니다. 실패한 단계, 데몬이 받지 않은 답, `withheld` 판정은 질문이 아니므로 여전히 체인을 멈춥니다. 칸에서는 체인 명령이 `ceiling` 단계를, 세션이 `no`에서의 멈춤을 그대로 두고, 사람의 말이 그것을 넘깁니다.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/role-bundle.test.ts
- change
  file: docs/iadd.md
  section: How Owlery runs IADD
  from: | Who answers an `undecided` verdict first | the orchestrator agent, whose ruling is committed to `decisions.md`. It rules on the first two, and at the third the chain stops, as it stops at the ceiling of rounds |
  to: | Who answers an `undecided` verdict first | the orchestrator agent, whose ruling is committed to `decisions.md`. It rules on the first two; on the third it may also carry the question to the person under a heavy decision, and the inspector's later runs answer `cleared` or `withheld` alone |
- change
  file: docs/iadd.ko.md
  section: Owlery가 IADD를 돌리는 방식
  from: | `undecided` 판정에 누가 먼저 답하는지 | orchestrator 에이전트이고, 그 판단은 `decisions.md`에 커밋됩니다. 처음 두 번은 orchestrator가 판단하고, 세 번째에는 회차의 상한에서처럼 체인이 멈춥니다 |
  to: | `undecided` 판정에 누가 먼저 답하는지 | orchestrator 에이전트이고, 그 판단은 `decisions.md`에 커밋됩니다. 처음 두 번은 orchestrator가 판단하고, 세 번째에는 그 질문을 무거운 결정으로 사람에게 넘길 수도 있으며, 그 뒤의 검수자는 `cleared`나 `withheld`로만 답합니다 |

## Removes

The settlement is a judgment this work adds; it takes out in return the three stops it replaces, their sentences and the cases that pin them.

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence of a chain stopped by a `no` on convergence | `apps/desktop/src/daemon/chain/says.ts#notConvergingSays` | No chain stops there any longer (*Scope* item 1). |
| The sentence of a daemon's chain stopped at the ceiling of rounds | `apps/desktop/src/daemon/chain/says.ts#ceilingSays` | No daemon's chain stops there (*Scope* item 3); the chain command keeps its own refusal, `apps/desktop/src/daemon/chain-command-stages.ts#ceilingRefusesSays`. |
| The sentence of a chain stopped by an inspector undecided past the ceiling (phase 2) | `apps/desktop/src/daemon/chain/says.ts#undecidedCeilingSays` | The ruling of H3 replaces the stop; the failed stage of row 15 has a sentence of its own. |
| The cases that pin the stops, "stops the chain at the orchestrator's no …" and "stops at the ceiling of the rounds with no judgment asked …" | `apps/desktop/test/chain-judgments.test.ts` | Rewritten to rows 1 and 3. |
| The daemon's arm of the order's case "stops at the ceiling and at each round after it with no judgment …" | `apps/desktop/test/chain.test.ts` | Rewritten to rows 3 and 4; the chain command's arm stays (row 17). |
| The arms of the stops at the ceiling and at a `no` in "commits the change at once where the chain stopped $name …" | `apps/desktop/test/chain-route-change.test.ts` | No chain is stopped there; the arms of a failure and a withheld verdict stay. |
| The case "asks no ruling past the ceiling of undecided verdicts …", the pin of `undecidedCeilingSays` in "says that the inspector stayed undecided …", and the arms of an inspector undecided past the ceiling of rulings in "opens no pull request and pushes nothing …" and "pushes nothing more and calls gh no more …" (phase 2) | `apps/desktop/test/chain-inspection.test.ts`, `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/chain-pull-request.test.ts` | Rewritten to rows 13 to 15. |
| The paragraph "A `yes` starts the fix pass, and a `no` stops the chain for the person", with its argument for the stop | `apps/desktop/role-bundle/agents/orchestrator.md` *Rules* | The settlement's rule in the same file (*Scope* item 5). |

Framed 2026-12-02 by framer, before the build.
