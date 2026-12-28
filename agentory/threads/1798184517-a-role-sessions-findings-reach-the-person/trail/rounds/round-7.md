# Review round 7: 1798184517-a-role-sessions-findings-reach-the-person

```aicd
target: 486608a25, fixes 1e9941550..486608a25
```

The verifying round over the merge `486608a25`, which took pull request #2100 in with four conflicts resolved by hand, and over the two commits of this work item's records before it. Round 6 closed no finding, so none is answered here. `<clone>` is the round's own clone at the target, `<scratch>` is the round's scratch directory, and `<probe>` is the file `test/test_tmp_round7.test.ts` of `<clone>`, kept in `<scratch>`. The round leaves nothing open.

## Findings

## Confirmations

What matched: the resolution of `apps/desktop/src/daemon/chain/answers.ts`. `blocksRead` leaves a block whose first line `passes` takes out of the refusals, and the reader gives such a block to nobody, so it stands in neither list, as the comment says. `blocksOf` hands `passes` on, and `leftStepsOf`, which gives none, refuses as #2100 has it. Each of the two breaks fails a case.

What matched: the resolution of `apps/desktop/src/daemon/daemon-chain-stage.ts#runStage`. A session asked for the costs alone that failed by itself is read as an empty answer, so it gives no step and no question, fails on no block of its draft, and the chain goes on. That agrees with the new rule of `docs/architecture.md` that a session which failed leaves no step, since its text is a draft. A stage that a person, a time limit, a budget or the usage limit ended still fails.

What matched: a weighing, a settlement and a question of the costs that fail after #2100. Before it, a failed judgment made no commit of its own. Now the steps its answer left are committed, and that commit carries the decision and the put-off steps which a refused commit left loose in `decisions.md`, while the round's record stays open. The next start finds the decision at the head, writes no second decision and no second step, closes the findings and asks the orchestrator nothing again. The probe ran this for a question of the costs, once at a round below the ceiling and once with the ceiling at 1. It did not print which of the two forms of the decision the second one wrote.

What matched: Owlery's sign beside the steps of `putOffSteps`. The sign goes on a step of the role's answer alone, and the put-off steps are `owlery`'s, so they stay as written. `judgment-left.ts#stepLeft` compares what a step does and how, and the sign stands in neither. The two rows of `apps/desktop/test/answer-steps.test.ts` that replace the row on `followUpStep` hold both kinds, and each fails with its opener broken.

What matched: the chain command in a pane. It runs no weighing and no settlement, so it writes no put-off step. No sentence of the role bundle, of `docs/architecture.md`, of `docs/aicd.md` or of their Korean editions still says that a pane records no finding or that a failed stage leaves no step.

What matched: the bullet *A step left for the person* in both editions of `docs/aicd.md`. It holds the sentence of each side, and the two editions say one thing. The sign is said of a step an answer left, which a put-off step is not.

What matched: the files that merged with no conflict. Each line either side added or removed against the merge base stands so at the target, but for the lines of the four resolved files, and the import and the row of `apps/desktop/test/answer-steps.test.ts`.

What matched: `changelog.md` and `user-flow.md` against the merged tree. No sentence of either became false.

Cases that drive another program: none in `apps/desktop/test/answer-steps.test.ts`: steps and texts that functions give

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` The merge changes nothing of it, and it holds the run of a chain's judgments, as round 5 says.

One subject: `apps/desktop/src/daemon/github.ts` The merge changes nothing of it, and it composes the body the costs are taken off.

One subject: `apps/desktop/src/daemon/record-blocks.ts` The merge changes nothing of it, and it holds the kinds of block and their reader.

One subject: `apps/desktop/test/chain-judgments.test.ts` The merge changes nothing of it, and its cases run a chain's judgments through the daemon.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` The merge brought in #2100's lines alone, and it holds the sentences of the bundle's texts.

`case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|
| The limit "A stage that fails leaves no step for what it met outside its work" no longer holds: #2100 commits the steps of a failed stage's answer, a finding among them. The item goes, or says what is left: a session that failed or was stopped before it finished leaves nothing of its text | `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/gaps.md` *Not done* |
| "The chain command in a pane records no finding" and "A stage that failed leaves no finding" no longer hold, each by #2100. The same two facts stand in S13, in the row of R2 that says a failed stage's commit carries its mark alone, and at the end of the rule that opens "A stage hands over what it met outside its work item" in both languages | `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite whole and the lint at the merged tree | `gaps.md` row 1 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round7.test.ts` in `<clone>/apps/desktop` | 5 passed. A question of the costs whose commit a hook refused, beside a `met:` block, in a route with no inspection and again with the ceiling at 1: the head then holds the decision, both put-off steps with no sign and the met finding with it, and the next start closes both findings with one decision, the same three steps and no second session. A weighing Owlery refused: the met finding is kept with the sign, and the next answer adds the put-off steps and no second one of it. A costs session that failed by itself with a `met:` block and a broken `leaves:` block in its draft: neither is kept nor refused, and a refused commit is made at the next start with no question. A costs answer with a broken `leaves:` block: the chain stops with the line, the met finding is kept, and the next start asks again |
| `agentic mutate` on `apps/desktop/src/daemon/chain/answers.ts` with `chain-settlement.test.ts`, `put-off-costs.test.ts` and `answer-steps.test.ts` | 2 breaks, both red: `blocksOf` hands no `passes` on, and `blocksRead` filters by none. The case that fails is of `chain-settlement.test.ts`, "takes from the same answer what each `should` Owlery settled costs and why" |
| `agentic mutate` on `apps/desktop/src/daemon/chain/settlement.ts` with `answer-steps.test.ts` | 2 breaks, both red: the opening of the keeping step fails the row `keeps`, and the opening of the filing step fails the row `files` |
| `agentic mutate` on `apps/desktop/src/daemon/daemon-chain-stage.ts` with `chain-judgments.test.ts` and `chain-failed-steps.test.ts`, their cases on a cost or a failed stage | 6 breaks: 4 red, 2 with no verdict, since each waited 900 s for its turn on the machine. Red: a failed costs session fails its stage; the usage limit and a stop count as silence; a failed stage keeps no step; a refused block fails no stage. No verdict: the draft is read in place of the empty answer, and `silent` is left out of the condition |
| The first of those two again, with no time limit and the cases "it puts off itself where" alone | red: "fails after it said a cost" finds the step that keeps a finding, which the draft's cost made. The break of `silent` was not run again, and the merge did not write that word of the condition |
