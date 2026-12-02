# Review round 1: 1796195987-a-review-that-does-not-converge-stops-the-work-item

```iadd
target: 80b6c7e9 against origin/release/v0.3.3
```

This is the first round, so no earlier record's coordinate or verdict is carried. The scope is the owner's of 2026-11-30, as the spawn prompt names it. The round asks whether the code keeps each promise of `frame/design.md` *User scenarios & acceptance* with a case that can fail, and it looks for defects the plan did not foresee. Code is not compared with frame sentences line by line, and the wording of the records is not reviewed. The base `origin/release/v0.3.3` stands at `5f460565`, which `80b6c7e9` merges in. The code reviewed is this work item's diff `5f460565..80b6c7e9`, held against the merged tree.

## Findings

### 1. A settlement or an inspector's ruling whose commit fails leaves its decision in the worktree, and the next start commits a second decision beside it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-run.ts:592-611`, `apps/desktop/src/daemon/daemon-chain-run.ts:676-692`, `apps/desktop/src/daemon/daemon-chain-run.ts:753-756`, `apps/desktop/src/daemon/chain/standing.ts:262-268`, `apps/desktop/src/daemon/chain/standing.ts:298`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_538_round1.test.ts` in `apps/desktop` at `80b6c7e9`, cases A and B (see `## Probes`); read `apps/desktop/src/daemon/stage-commit.ts:61-90`, `apps/desktop/src/daemon/daemon-record.ts:80-91`, `apps/desktop/src/daemon/github.ts:506`, `apps/desktop/src/daemon/github.ts:593-596`; executed `grep -n "this.decided(\|leftStep(" apps/desktop/src/daemon/daemon-chain-run.ts`
```

Why it matters: the pull request's *Read before merging* can tell the person that a finding stands open when the head's record closes it `rejected`. A delegated merge then waits on that entry. Each heavy question can also show twice.

`runSettlement` writes its decision into the worktree's `decisions.md` (`daemon-chain-run.ts:605`) before `chainCommit` writes the round record and commits both (`:609`). `stage-commit.ts#commitRecords` says that where the commit fails, a hook's refusal among the causes, "the files then stand written and not committed". The order then reads the settlement as standing only where the head's round record holds its closes (`standing.ts:298`). So the next start asks the settlement again, which is what row 9 promises. But `Daemon#decided` appends the new decision to a record that still holds the first one, and the commit carries both.

Probe case A shows this end to end. A `commit-msg` hook refused the settlement's commit once, at the ceiling, after the orchestrator answered `defer`. At the next start the orchestrator answered `reject`. The record of decisions at the head then held decision 1, "Round 2's open findings are settled: round-2#1 defer.", with the heavy line "Finding round-2#1 stands open in the merged code unless the person acts on it". It also held decision 2, "round-2#1 reject.", with no heavy line, while the round record's close read `verdict: rejected`. `github.ts:506` lists every decided decision that has a heavy line, and `readFirstSection` (`:593-596`) shows it under `### Heavy decisions`. So the stale decision reaches the body and the delegated merge's count.

Phase 2's row 12e builds the same path into the inspection. `Standing.unruled` reads from the branch's commit subjects whether a verdict was ruled on (`standing.ts:262-268`). A ruling whose decision was written and whose commit failed therefore counts as no ruling, and it is asked again. Probe case B: a hook refused the first ruling's commit once, below the ceiling. The head's record then held two decisions for that one question (ids 1 and 2, "The frame answers question 1."), and then the third question's carried decision as id 4. A `defer` ruling on that path would leave two carried decisions with heavy lines for one question. `carriedOf` would list both, and the next inspection's prompt would name both. Before row 12e, the next start ran another inspection and asked no second ruling. The uncommitted decision then went into the next commit, since `commitRecords` adds the record of decisions to every commit of the chain. So no duplicate was written then.

This is the change below the ceiling that `trail/phases/phase-2.md` names under row 12e. It also changes which recorded decisions stand. The ruling is the stage that row 12e built and that phase 2 names under row 12e. The phase records do not name this consequence.

The class was listed with `grep -n "this.decided(\|leftStep(" apps/desktop/src/daemon/daemon-chain-run.ts`, which prints each decision the chain run writes, and then by reading how the order decides that each one is owed again. The convergence (`:567`) and the fold (`:631`) are read back from the worktree's record (`convergedOf`, `foldsOf`), so a failed commit does not ask them again. The rulings after a build and after a round run inline after their stage, and the order does not ask them again either. The two members are the settlement and the ruling on an inspector's question.

A related point from the same reading: a settlement that settles every finding `fix` writes no close block, so `settlementStands` holds it at once from the worktree. A cut before its commit then does not ask it again. Row 9 says it is asked again. No reader acts wrongly on that, since the fix pass's commit carries the decision. A fix that reads the settlement from the head's record changes that case too.

The fix, described in sentences, since the tree holds no writer that takes a decision out:

```text
1. In `runSettlement` and in `runRuling` where `asked` is "inspection", keep the text of the
   record of decisions as it stood before the stage's first `this.decided` / `leftStep`.
   Where `this.chainCommit` throws, write that text back with `record-writer.ts#writeRecordFile`
   before the error goes on. For the settlement, also write back the round record as
   `standing.head` holds it (the `committed` text the stage already read). A failed commit
   then leaves no decision of the stage behind.
2. A daemon that ends between the write and the commit is not reached by (1). Before
   `this.decided`, take out of the worktree's record each decision that the head's record
   (`fileAt(item.worktree, standing.head, <the record's path>)`) does not hold and that
   is a decision of the same stage: for the settlement, a decision `settlementsOf` reads as
   a settlement of `step.round`; for the ruling, a decision by `orchestrator` written after
   the verdict's commit.
   withoutDecision(text, id)   // NAME NOT IN TREE: decision-record-text.ts has no writer that removes a block
3. Add one daemon case in `apps/desktop/test/chain-judgments.test.ts` and one in
   `apps/desktop/test/chain-inspection.test.ts` that refuses the stage's commit once with a
   `commit-msg` hook, starts the chain again, and holds that the head's record has one
   decision of that settlement or ruling.
```

```iadd
verdict: fixed 45737a46
answer: A settlement's or an inspector's ruling's commit that fails now takes the stage's own decisions back out of `decisions.md` (`daemon-record.ts#withdrawn`, `decision-record-text.ts#withoutBlock`, called from `runSettlement` and from `runRuling` where the asker is the inspection), so the stage asked again writes them once; the new daemon cases hold one decision at the head after a `commit-msg` hook refuses the commit once, for the settlement and for the ruling, and a third holds that a proofer's ruling, which the order asks no more, keeps its decision for the next commit. The writer the finding names as absent, `withoutBlock`, is added. Not done: a daemon that ends between the write and the commit still leaves the decision, since nothing removes it at the next start; and a settlement that settles every finding `fix` is still read as standing from the worktree, as the finding says no reader acts wrongly on.
```

### 2. The settlement's grounds line is cut at 2,000 characters, so a later finding left to fix reaches the fix pass with its grounds cut or empty

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/chain/settlement.ts:150-152`, `apps/desktop/src/daemon/chain/settlement.ts:176-188`, `apps/desktop/src/daemon/daemon-record.ts:84`, `apps/desktop/src/daemon/build-stages.ts:364`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_538_round1.test.ts` in `apps/desktop` at `80b6c7e9`, case C (see `## Probes`); read `apps/desktop/src/daemon/daemon-text.ts:7-15`, `apps/desktop/src/daemon/chain/prompts.ts:111-117`
```

Why it matters: H2 says that the decision's `grounds:` holds "each finding's grounds under its number". Row 6 says that the fix pass's prompt names each finding left to fix "with the settlement's grounds". A finding left `fix` gains no close block. So the decision's `grounds:` line is the one place its grounds are kept, and the fix pass reads them back from there through `Standing.settlements` (`build-stages.ts:364`).

`settlementGrounds` joins every finding's grounds into that one line (`settlement.ts:151`). `Daemon#decided` cuts the line to `STATE_TEXT_CHARS`, 2,000 characters (`daemon-record.ts:84`, `daemon-text.ts:7`). `groundsOf` gives an empty text for a finding whose name the cut line no longer holds (`settlement.ts:183`). Probe case C joined six findings of about 400 characters each, 2,458 characters in all. After the cut, findings 1 to 4 kept their grounds, finding 5 ended mid-path, and finding 6 read back as an empty text. The fix pass would then get "finding 6: " with nothing after it.

The same cut also trims the heavy decision's grounds in the pull request body. Six findings of a few sentences each is a round this chain can produce: the orchestrator's definition asks under `fix` for "what the source says and how the finding is fixed". The case of `apps/desktop/test/chain-settlement.test.ts:144` reads the grounds back "whole" only for short grounds.

The fix keeps every finding's name and its share of the grounds in the line, so a cut can no longer drop a finding. The fix pass owes the same change wherever a test pins the joined line:

```ts
// apps/desktop/src/daemon/chain/settlement.ts
import { STATE_TEXT_CHARS } from "../daemon-text";

/** The decision's `grounds:` line: each finding's grounds under its name, joined by `; `, each cut to an even share of what the record of decisions keeps of a line, so the cut of `Daemon#decided` takes no finding's name off the line. */
export function settlementGrounds(round: number, settled: readonly Settled[]): string {
  const names = settled.map(({ finding }) => `${named(round, finding)}: `);
  const room = STATE_TEXT_CHARS - names.reduce((sum, name) => sum + name.length, 0) - "; ".length * Math.max(0, settled.length - 1);
  const share = Math.max(0, Math.floor(room / Math.max(1, settled.length)));
  return settled.map(({ grounds }, at) => `${names[at] ?? ""}${grounds.length > share ? `${grounds.slice(0, Math.max(0, share - 1))}…` : grounds}`).join("; ");
}
```

Add a case to `apps/desktop/test/chain-settlement.test.ts` that writes a settlement of six findings with grounds longer than the line holds. It should cut the line as `daemon-text.ts#cutText` does, and hold that `settlementsOf` gives each finding a non-empty text of its grounds. A grounds text that holds `; round-<N>#<k>: ` of its own still misplaces the split in `groundsOf`. The fix does not reach that case.

```iadd
verdict: fixed 45737a46
answer: `chain/settlement.ts#settlementGrounds` cuts each finding's grounds to an even share of what `STATE_TEXT_CHARS` leaves after the names and separators, ending a cut text with `…`, so the record's cut takes no finding's name off the line. The case in `test/chain-settlement.test.ts` joins six findings of about 400 characters each, holds the line within the limit, and holds that each finding reads back with its grounds after `cutText`. A grounds text that holds `; round-<N>#<k>: ` of its own still misplaces the split in `groundsOf`, as the finding says the fix does not reach.
```

### 3. Two operations of `## Rule changes` write one sentence into both `docs/architecture.md` and `docs/iadd.md`

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796195987-a-review-that-does-not-converge-stops-the-work-item/frame/design.md:175`, `agentory/threads/1796195987-a-review-that-does-not-converge-stops-the-work-item/frame/design.md:186`, `agentory/threads/1796195987-a-review-that-does-not-converge-stops-the-work-item/frame/design.md:191`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.3 --root . --worktree` from the branch worktree's top (the plugin's script, AgenticSeal 0.47.1); read `docs/iadd.md:14-17`
```

Why it matters: the settle writes each `to` as it stands. After the settle, two policy documents would each state what follows the ceiling of rulings. A later change to that order then has two places to edit, and a reader of one of them cannot tell which is the source.

The check printed two notices for this pair:

> frame/design.md:175  this `to` repeats a passage of `docs/iadd.md`: 2 of its runs of 15 words stand there, one of them "to the person under a heavy decision, and the inspector's later runs answer cleared or"

> frame/design.md:186  this `to` repeats a passage of `docs/architecture.md`: 2 of its runs of 15 words stand there, one of them "to the person under a heavy decision, and the inspector's later runs answer cleared or"

The `add` at line 175 is the new rule paragraph of `docs/architecture.md`, which owns the order. The `change` at line 186 rewrites the row "Who answers an `undecided` verdict first" of `docs/iadd.md` *How Owlery runs IADD*. That row then restates the same order. The table's own line 14 already links to `docs/architecture.md` *Code runs the order, the orchestrator judges* by name, so the row can name the source and leave the restatement there. The Korean row at line 191 says the same in Korean, which is why the check printed no notice for it, and it is owed the same change.

```text
- change
  file: docs/iadd.md
  section: How Owlery runs IADD
  from: | Who answers an `undecided` verdict first | the orchestrator agent, whose ruling is committed to `decisions.md`. It rules on the first two, and at the third the chain stops, as it stops at the ceiling of rounds |
  to: | Who answers an `undecided` verdict first | the orchestrator agent, whose ruling is committed to `decisions.md`. What follows the ceiling of rulings is [Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges)'s |
- change
  file: docs/iadd.ko.md
  section: Owlery가 IADD를 돌리는 방식
  from: | `undecided` 판정에 누가 먼저 답하는지 | orchestrator 에이전트이고, 그 판단은 `decisions.md`에 커밋됩니다. 처음 두 번은 orchestrator가 판단하고, 세 번째에는 회차의 상한에서처럼 체인이 멈춥니다 |
  to: | `undecided` 판정에 누가 먼저 답하는지 | orchestrator 에이전트이고, 그 판단은 `decisions.md`에 커밋됩니다. 판정의 상한 뒤에 일어나는 일은 [순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)에 있습니다 |
```

```iadd
verdict: fixed 6f6876a5
answer: The framer's fold: what follows the ceiling of rulings now stands in the add paragraph of `docs/architecture.md` Code runs the order, the orchestrator judges alone; the iadd rows, English and Korean, link that section in its place, and the architecture's own sentence on an undecided verdict cites the rule below as the sentence on the rounds does.
```

## Confirmations

What matched: each subject stands where *Scope* item 6 and `chosen` row 9a place it. Read in `apps/desktop/src/daemon/chain/settlement.ts:1-287` and the diff of `apps/desktop/src/daemon/daemon-chain-run.ts`. The settlement's prompt, its offers, the reading of its answer, the text of its decision and the writer of its close blocks stand in `chain/settlement.ts`. `daemon-chain-run.ts#ChainRunSubject.runSettlement` (`:592-611`) only runs the stage and commits it. `SETTLEMENT_BLOCK` stands in `record-blocks.ts:391-394`, beside the grammar of every other answer block such as `CONVERGENCE_BLOCK` and `FOLD_BLOCK`. `findingSections` stands in `round-record.ts:164-178`, the round record's reader. Phase 2's carried decision stands in a module of its own, `chain/carried.ts`. No subject's logic was found in another subject's file.

What matched: H2's refusal of a record that cannot take the closes comes before the decision is written, which the `gaps.md` row gives the proofer to read. Read at `daemon-chain-run.ts:599-605`: `withSettlementCloses(committed, settled)` runs before `this.decided`. It throws on a missing section, on a finding already closed and on a read-back refusal (`chain/settlement.ts:244-259`, `:282-286`). Its writer reads only the head's text, so a draft in the worktree gets no second close block.

What matched: a chain that an older build stopped starts again as `frame/plan.md` row 10a says, which the `gaps.md` row gives the proofer to read. Read in `chain/step.ts#gateBefore`: under `settles`, a round at or past the ceiling with no settlement that stands owes `"settlement"`. Read in `chain/judgments.ts#convergedOf`: it takes a `no` only in the new sentence, so the older sentence "so the chain stops for the person" counts as no answer, and the judgment is asked again. The order cases "takes no person's start as the answer …" and "settles the round at the ceiling …" of `apps/desktop/test/chain.test.ts` hold both arms.

What matched: row 12e read on its own. A verdict whose ruling a cut kept now gets its ruling at the next start instead of another inspection, below the ceiling as well. No other program reads this order. The inspector's question is no longer lost to the next inspection, and no stage is added, so on its own this is no finding. Its one defect is the case where a decision was written and its commit failed, which finding 1 holds. Read in `chain/standing.ts:262-268` and `chain/step.ts#inspectionBefore`. Held by the standing case "owes the newest `undecided` verdict its ruling …" of `apps/desktop/test/chain-judgments.test.ts` and the scenario 16 case of `apps/desktop/test/chain-inspection.test.ts`.

What matched: each row of *User scenarios & acceptance* has a case that holds it, read at the files its *Verifiable how* cell names. Row 1, the daemon case "follows the orchestrator's no with its settlement …" of `chain-judgments.test.ts`. The fold after a settlement on a framed work item is held by the order cases of `chain.test.ts` in the framed `describe`. Rows 2 to 4 and 8, the order cases of `chain.test.ts` and the ceiling case of `chain-judgments.test.ts`. Rows 5 to 7, `chain-settlement.test.ts`, the fix pass's case of `chain-prompts.test.ts`, and the case of `chain-pull-request.test.ts` that opens the pull request of a deferred settlement. Row 9, the standing case of `chain-judgments.test.ts`. Row 10, the refusal cases of `chain-settlement.test.ts` and the daemon case "fails the settlement whose answer the reader refuses …". Row 11, `role-bundle.test.ts`. Rows 12 to 16, the cases of `chain-inspection.test.ts`. Row 17, `chain-command-stages.test.ts` and the pane's arm in `chain.test.ts`. Row 18, the cost cases of `chain-settlement.test.ts`. Whether each case can fail is the build's `seen red` and `agentic mutate` account in `trail/phases/phase-1.md` and `phase-2.md`. That account was read as a claim and not run again. Probe A ran the ceiling's settlement on the fake adapter again with a `reject` answer, and the chain rested at the pull request.

What matched: the merge of the base, held against the merged tree. #579 changed `apps/desktop/src/daemon/record-blocks.ts`, which this work also changes (`RULING_BLOCK`'s `defer`, `SETTLEMENT_BLOCK`). At `80b6c7e9`, the files that read it and the work's other logic files pass: `test/record-blocks.test.ts`, `test/chain-settlement.test.ts`, `test/chain.test.ts`, `test/chain-prompts.test.ts` and `test/chain-orchestrator.test.ts`, 118 cases (executed). The pull request check's arm that reads what one round owes the next still reads that "A `deferred` finding owes nothing" (`pr-check/skills/code-review/scripts/chain_check.py:987`, read). So the frame's statement that the check needs no change still holds after #579.

One gap in a case's name, which is no finding: the case of `apps/desktop/test/chain-settlement.test.ts:144` is named "reads it back with each finding's grounds whole". It holds this only for grounds short enough to escape the cut that finding 2 describes.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The run of each phase on the real path, with a real orchestrator and a real inspector on the built app's daemon | `gaps.md` *Not verified*, phases 1 and 2 | The orchestrator, which takes the runs after the last round (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| The desktop suite as a whole at `80b6c7e9`, `unverified`. This round ran the five logic and process files named above and its own probe file, and no `pty` or built-app file of the work item's | the work item's diff | The orchestrator's broad gate |
| Whether the screenshot run is owed for the comment-only change of `apps/desktop/src/shared/protocol-chain.ts` | `gaps.md` *Not verified* | The orchestrator |
| The file budget of `apps/desktop/test/chain-inspection.test.ts`, which ran past 60 s in the build | `gaps.md` *Not verified* | The orchestrator's broad gate |
| Whether a work item that a pane's chain command inspected, where the pane's session ruled on an `undecided` question under a subject other than the ruling's, is asked that ruling again when the daemon's chain takes it over (`Standing.unruled` reads the subjects alone) | `apps/desktop/src/daemon/chain/standing.ts:262-268` | The framer of the item that carries the settlement to a pane (`frame/design.md` *What the daemon could do beyond the issue*, item 1) |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_538_round1.test.ts` in `apps/desktop` at `80b6c7e9`. The probe file is kept under the round's scratch directory and was removed from the worktree. The first run's hook quoted a subject that holds an apostrophe and refused every commit, so it showed nothing. The run here is the second, with the subject read from a file | 3 cases passed (they print and assert nothing of the findings). A: after the hook refused the ceiling's settlement commit once, the second start rested at "Pull request #1 is open." The head's `decisions.md` held decision 1, `defer` with its heavy line, and decision 2, `reject` with none, and the round record's close read `verdict: rejected`. B: after the hook refused the first inspection ruling's commit once, the second start rested at the pull request. The head's record held decisions 1 and 2 for the one question, and decision 4 carried the third question. C: 2458 characters of joined grounds were cut to 2000, and the grounds read back were 397 characters each for findings 1 to 4, 349 for finding 5, which ends mid-path, and 0 for finding 6 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/record-blocks.test.ts test/chain-settlement.test.ts test/chain.test.ts test/chain-prompts.test.ts test/chain-orchestrator.test.ts` in `apps/desktop` at `80b6c7e9` | 5 files and 118 cases passed |
