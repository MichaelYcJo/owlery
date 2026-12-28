# Review round 5: 1798184517-a-role-sessions-findings-reach-the-person

```aicd
target: d8b46e5de, fixes 9cbe96b0e..d8b46e5de
```

The verifying round over the pass that closed round 4. `<clone>` is the round's own clone at the target, and `<scratch>` is the round's scratch directory. The four closes hold. The finding below follows no earlier one: round 4's first finding is about an empty `costs:` line, which is read now, and this one is about what the texts say of the lines beside it.

## Findings

### 1. The orchestrator is told that no cost refuses its answer, and a weighing is still refused over a cost on two lines or a finding named twice

```aicd
severity: should
kind: acted-on record
location: `apps/desktop/role-bundle/agents/orchestrator.md:524-526`, `apps/desktop/src/daemon/chain/put-off-costs.ts:9-10`, `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/design.md:58`, `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/design.md:90`, `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/plan.md`
evidence: executed `<scratch>/clone/apps/desktop/test/test_tmp_round5.test.ts`, the rows `weighTwoLines`, `weighBlank` and `weighColonNoSpace`
```

Why it matters: the pass made the cost safe to misspell where Owlery put the finding off itself. In a weighing the same block holds the orchestrator's word on the fix too, so `weighingOf` still refuses it whole. A `costs:` value that runs on to a second line, a blank line above `costs:` and `costs:loses` with no space each fail the judgment, and so does a finding two blocks name. The code is right to refuse those: nobody else said whether the finding is fixed. The texts drop that difference. The orchestrator's definition says of every finding that one with two blocks "is filed too, and your answer is not refused for it", while its line 161 says that a weighing refuses "a finding named twice". The module's head says that "no answer fails a stage over a cost", and S17 that "No chain stops over a cost".

What it costs: the chain stops, "The judgment after round N failed", and the person starts it again, which asks the weighing once more. Nothing is lost. One comes to it where an orchestrator that weighs a `should` explains its cost word on a line of its own, which the definition now tells it is free. It is a wording fix with no code, and it can be put off without a loss.

In place of the last sentence of the paragraph in `orchestrator.md`, and of the line of `apps/desktop/test/role-bundle-findings.test.ts:81` that holds it:

```md
A finding whose block holds no `costs:` line, an empty one or another word is
filed too, and your answer is not refused for it. Nor is it for a finding
Owlery put off itself that two blocks name or whose block does not read. In a
weighing the block also holds your word on the fix, so Owlery refuses the
answer where such a block does not read, as where the cost runs on to a second
line.
```

In the head of `put-off-costs.ts`, in place of "so no answer fails a stage over a cost":

```ts
// so no answer fails a stage over the cost of a finding Owlery put off. A
// weighing's block holds the word on the fix too, so one the reader refuses
// fails its stage (`should-weighing.ts#weighingOf`).
```

In S17, in place of "No chain stops over a cost.": "No chain stops over the cost of a finding Owlery put off itself, nor over the word on a `costs:` line. A weighing's block that does not read, or a finding it names twice, is refused, since the block holds the word on the fix too." In H5, in place of "Owlery refuses nothing for a cost:": "Owlery refuses nothing for the word on a `costs:` line:". In the row of 2026-12-27 of `frame/plan.md` *Judgments of the run* that opens "A cost Owlery cannot read", in place of "no chain stops over a cost": "no chain stops over the cost of a finding Owlery put off itself".

```aicd
verdict: fixed 1fe6663b9
answer: The round's sentences stand in the orchestrator's definition, in S17 and H5 and in the row of the frame's judgments, whose last cell now names this round too, and the case that holds the definition's sentence has the new one, at a path the finding's `location:` does not name. The head of `put-off-costs.ts` said that no answer fails a stage over a cost, which a weighing's cost on two lines shows false, so it is corrected with the round's sentence as well. No code changed. The policy speaks of a cost the daemon cannot read and says nothing of a refused block, so it stands. Cases that drive another program: none in `apps/desktop/test/role-bundle-findings.test.ts`: a text of the bundle, read from the file
location: `apps/desktop/test/role-bundle-findings.test.ts`
```

## Confirmations

```aicd
confirms: round-4#1
```
What holds: `apps/desktop/src/daemon/record-blocks.ts:544` takes an empty value and any number of `costs:` lines, and `put-off-costs.ts#costOf` reads two of them as no word. Round 4's probe with an empty line now rests, with one step that files both findings. No other block of the reader takes the key, and a second `grounds:` or `settles:` line is refused as before.

```aicd
confirms: round-4#2
```
What holds: round 4's probe with a session that does not start rests with one step that files both findings, and so does the one with a finding named twice. `daemon-chain-stage.ts:412-413` reads a failed session as silent only where the stage is `silent`, no usage limit ended it and nothing stopped it, and `runCosts` alone passes `silent`. An empty answer is what the record is written from, so a cost said before the failure is not taken.

```aicd
confirms: round-4#3
```
What holds: `node <clone>/apps/desktop/scripts/settle.mjs --list` prints the grounds without the costs and loads no native module. `costsTaken` moved into `apps/desktop/src/daemon/chain/costs-told.ts` with its code unchanged.

```aicd
confirms: round-4#4
```
What holds: "puts every `should` off itself" answers with a `met:` block, and is red with `left` taken out of what `runCosts` records.

What matched: no case is owed for a time limit or a budget in the question of the cost alone. Both reach the condition as one value, `HeadlessInfo.stopped` at `limit`, which `daemon-role-sessions-end.test.ts` and `daemon-budgets.test.ts` hold for each. The condition asks only whether that value is null, and the case of a person's stop is red without it. A later edit that let `limit` through would file an issue for each finding and go on, which loses nothing.

What matched: beside a settlement no other refused answer slips through. Of the refused blocks, those that open `settles: <n> follow-up` for a finding Owlery put off are passed over, with spaces after the value or without. A block that opens otherwise, one of a finding the round does not have, one that gives such a finding `defer`, and the block of a finding the orchestrator settles are refused. Where the fence of a cost's block never closes and the settlement of another finding stands below it, that finding has no block, and the answer is refused for it.

What matched: `chain/costs-told.ts` holds the opening of the costs and their reading, and no subject of its own. The frame places the costs with the settlement, whose module the settle's command cannot load, and the head of the new file says so.

What matched: the prompt's new line on a `met:` block says what contract rule 25 says to every role, and `runStage` takes such a block out of the answer before the costs are read. The orchestrator's other prompts leave a `met:` block to that rule and to its definition, as before. A session is given one prompt, so none reads the line in one as its absence from another.

What matched: `docs/architecture.md` and its Korean edition say one thing on both new sentences and on the release's list, and the code does it. `changelog.md` speaks of the session that asks the costs alone, where its sentence holds. The step that keeps findings no longer says that the record stands on the base.

Cases that drive another program:

- `apps/desktop/test/chain-judgments.test.ts` "puts every `should` off itself": the start of the chain at line 724 stands on the work item the daemon holds, shown reached by `standing` at line 720; the reads of the stages, the prompts, the record, the closes and the status stand on the chain's end, shown reached by `c.chain(a.id, "rested")` at line 725
- `apps/desktop/test/chain-judgments.test.ts` "files an issue for each `should` it puts off itself": the start at line 755 stands on the work item the daemon holds, shown reached by `standing` at line 751; the reads of the stages and of the head stand on the chain's end, shown reached by `c.chain(a.id, "rested")` at line 756
- `apps/desktop/test/chain-judgments.test.ts` "puts nothing off where": the start at line 773 stands on the work item the daemon holds, shown reached by `standing` at line 769; the stop at line 776 stands on the orchestrator's session being listed, shown reached by `c.message("headless", ...)` at line 775, and the session cannot end before it, since its work waits on the case's own promise; the reads of the stages and of the worktree stand on the chain's end, shown reached by `c.chain(a.id, ...)` at line 778
- none in `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/put-off-costs.test.ts`, `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`, `apps/desktop/test/should-weighing.test.ts`: texts and values read in the test's own process; `apps/desktop/test/settle.test.ts`: the settle's command over a repository, each run awaited

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` The pass adds lines of comment and one argument to the question of the costs, a judgment beside the others of a chain's run.

One subject: `apps/desktop/src/daemon/github.ts` The pass changes where the reading of the costs is imported from, for the body the file composes.

One subject: `apps/desktop/src/daemon/record-blocks.ts` The pass changes the shape of one key of a block the file defines.

One subject: `apps/desktop/test/chain-judgments.test.ts` The two added cases run the question of the costs through the daemon, beside the case of the same question.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` The pass changes one sentence among those of the orchestrator's text the file holds.

`case-candidates.mjs --new origin/release/next` printed no line for the cases the pass added.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite whole and the lint at the target | `gaps.md` row 1 | the broad run |
| Whether an orchestrator of the built bundle sorts a loss and a convenience apart (S20) | `gaps.md` row 3 | the orchestrator, before the preflight |

## Probes

| Command | Result |
|---|---|
| round 4's probe at the target, `node scripts/test-in-electron.mjs test/test_tmp_costs.test.ts` in `<clone>` | the chain rests with one step that files both findings after an empty `costs:` line, a finding named twice, an answer with no block and a session that does not start |
| `node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts` in `<clone>`, odd blocks in a weighing and beside a settlement | finding 1's three rows are refused in a weighing; beside a settlement each refused block but a put-off finding's cost refuses the answer |
| `node <clone>/apps/desktop/scripts/settle.mjs --list` over round 4's temporary repository | the grounds stand without their costs |
| `agentic mutate` on `daemon-chain-stage.ts` in `<clone>`, with the `#2015` cases of `chain-judgments.test.ts`: the condition on a stop taken out, the one on the usage limit taken out, a stop at a limit let through, and the failed session's answer read | three red; the stop at a limit let through survives, which the confirmation on the time limit and the budget weighs |
| the same on `daemon-chain-run.ts`: `left` taken out of what `runCosts` records | red on "puts every `should` off itself" |
| `agentic mutate` on `chain/settlement.ts` with `chain-settlement.test.ts`: any value of a put-off finding passed over, and any refused block passed over | both red |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | five files, judged above; no line |
