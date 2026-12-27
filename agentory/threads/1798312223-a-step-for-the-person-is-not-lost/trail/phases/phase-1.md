# Phase 1: 1798312223-a-step-for-the-person-is-not-lost

## What this phase found

**What phase 2 calls.** `apps/desktop/src/daemon/chain/answer-steps.ts` exports two functions and one type.

- `answerStepsOf(answer, role)` gives `AnswerSteps`: `rest`, the answer without its `met:` blocks, for every other reader of it; `steps`, an array of `{ does, how, grounds }`, the acts first and the findings after; and `refused`, a `ChainStop` that names each refused `leaves:` block by its line, or null. It throws nothing, so a caller that refuses the answer throws `refused` itself.
- `signedGrounds(grounds, stage)` gives the grounds with H1 at their end, and as they stand where they end with it already. `stage` is `stageName(kind, round)` of `apps/desktop/src/daemon/chain/says.ts`.

A record's commit takes the steps by `stageChange(steps, asks, { role, stage }, locals, taken)` of `apps/desktop/src/daemon/stage-outcome.ts`, given as `Place.left` of `apps/desktop/src/daemon/stage-commit.ts`. The change signs its steps where the commit's `StageRecords.owed` is true. `recordFixPass` of `apps/desktop/src/daemon/build-stages.ts` sets `owed` itself where the pass left a finding open, in a pane too, so S12 needs no signing of its own. `stepsOwed(committed, steps)` of `stage-outcome.ts` gives the steps the head's record does not hold, which S14 names. A step that stands `left` in the same words is not written again, so the same call after a refusal leaves one step.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- The names and arguments above.
- A step the stage's own refused commit left written is signed where it stands. It is told by the answer's words, its grounds and its role, so a step that stood before the run keeps its words.
- S5's words: "the steps its answer left for the person stand in no record, so read them in the session's answer". S6's: "that step stands in no record", or "those steps stand in no record" for more than one. Where a `leaves:` and an `asks:` block are both refused, the failure names both lines.
- Beyond R1's search, these statements were rewritten: the subject's account in `stage-outcome.ts`, the account of `KEPT_KINDS` in `apps/desktop/src/daemon/stage-commit-kept.ts`, the head comments of `apps/desktop/test/chain-merge-cut.test.ts` and `apps/desktop/test/stage-outcome.test.ts`, and the sentence of `docs/architecture.md` on a step already `left`, which moved from the rule on the kept commit to the new rule.

**Gaps of the frame filled.**

- A pass on a merge of the base whose merge stands keeps its steps with no sign when its commit is taken back. S7 keeps the steps, and S8 signs those of a run whose stage is still owed, which this one's is not: a round reads the merge next. Judged against S8 and `docs/architecture.md` *Code runs the order, the orchestrator judges*.
- A failed judgment or ruling can now owe a commit of steps, which the daemon keeps while it is made. So `KEPT_KINDS` names every kind of stage a session answers, and a kept file that does not read says so for these too. Judged against S4.
- An end of the daemon between a take-back's write and its commit leaves H1 on a step whose commit may still be made. The next start takes the sign off before it goes on, as it took off the decision of that take-back. Judged against S8.
- Where a build's session changed `decisions.md` itself, the steps stand written beside that change with no commit. The failure does not call them lost, since S5 speaks of steps that stand nowhere. Judged against S4 and S5.

**Departures from the frame.** The frame's *Removes* names two cases of `apps/desktop/test/cut-commit.test.ts` whose expectation of a removed step goes. These cases held the same expectation and now expect the step: "is taken back where another text stands at its record", "writes the mark of an edited `.env` file into the record", "is owed still where the branch's text closes no finding the pass closed", "counts as recorded what the chain's order reads of", "is made with the record as a hook or the person left it" and "is taken back at the second refusal, with both refusals". The case "is said to be unread where the file does not read" took a judgment as a stage that keeps no commit, and now takes the gate. The case "stops the chain once more where the commit a daemon's end cut is refused" of `apps/desktop/test/chain-stage-refused.test.ts` expected the second run's commit to hold `decisions.md`, and now expects the round's record alone, since the first run's step stands in the commit before it.

**Red at the base.** The cases of S1 and S4 to S9, and those of S7 in the two files that hold a take-back, were seen red:

```
agentic red --timeout 1500 --from 7acd84ecb --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-failed-steps.test.ts test/cut-commit.test.ts test/chain-merge-cut.test.ts'" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as 7acd84ecb holds them, exit 0 at HEAD eae6eacd6; 0 of 1 paths did not stand at 7acd84ecb, and 1 files of HEAD's were taken out; 174.7s): a file HEAD holds under the paths did not stand at 7acd84ecb, so a case that loads one fails at its import whatever the change
```

No case of those three files loads the new module, so none failed at its import.

**Mutation claims.** `<scratch>` is a directory outside the repository, and each `<runner> <file>` stands for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/<file>.test.ts --bail 1'`.

```
agentic mutate apps/desktop/src/daemon/chain/answer-steps.ts --replace '[...steps, ...met.steps]' '[...met.steps, ...steps]' --replace 'said.endsWith(signOf(stage)) ? said : ' '' --replace 'met.steps], refused }' 'met.steps], refused: null }' --tests "<runner> answer-steps" --out <scratch>/m-answer-steps
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (39.6s)
```

```
agentic mutate apps/desktop/src/daemon/chain/answers.ts --replace '`${refused.join("; ")}; ' '`${refused[0] ?? ""}; ' --replace 'refused.length === 1 ? "that step stands" : "those steps stand"' '"that step stands"' --tests "<runner> chain-answers" --out <scratch>/m-answers
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (31.0s)
```

```
agentic mutate apps/desktop/src/daemon/chain/record-names.ts --replace 'STAGE_QUESTIONS_SUBJECT, STAGE_STEPS_SUBJECT].includes' 'STAGE_QUESTIONS_SUBJECT].includes' --tests "<runner> chain-prompts" --out <scratch>/m-names
red: the cases failed against the mutation (exit 1) (14.3s)
```

```
agentic mutate apps/desktop/src/daemon/stage-outcome.ts --replace 'grounds: owed ? signedGrounds(step.grounds, stage) : step.grounds' 'grounds: step.grounds' --replace 'own === undefined ? written : withStepGrounds(written, own.id, signedGrounds(own.grounds, stage))' 'written' --replace 'each.by === role && ' '' --replace ' && each.grounds === oneLine(step.grounds)' '' --replace ': STAGE_STEPS_SUBJECT, marks' ': STAGE_QUESTIONS_SUBJECT, marks' --replace 'steps.filter((step) => !standsLeft(committed, step))' '[...steps]' --tests "<runner> stage-outcome" --out <scratch>/m-outcome
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (45.0s)
```

```
agentic mutate apps/desktop/src/daemon/cut-commit.ts --timeout 3600 --replace 'merges || block.is === "step" || block.is === "ask"' 'merges || block.is === "ask"' --replace 'withGroundsOf(next, signedBlock(block, kept.stage), block)' 'next' --replace '[STAGE_QUESTIONS_SUBJECT, STAGE_STEPS_SUBJECT, FAILED_STAGE_SUBJECT]' '[STAGE_QUESTIONS_SUBJECT, FAILED_STAGE_SUBJECT]' --replace '=== "as added" ?' '!== null ?' --tests "<runner> cut-commit" --out <scratch>/n-cut
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (604.8s)
```

```
agentic mutate apps/desktop/src/daemon/cut-commit.ts --timeout 3600 --replace 'const signed = merges ? added.text : ' 'const signed = ' --tests "<runner> chain-merge-cut" --out <scratch>/n-merge
red: the cases failed against the mutation (exit 1) (651.3s)
```

```
agentic mutate apps/desktop/src/daemon/stage-commit-kept.ts --timeout 3600 --replace '"fix-pass", "judgment", "ruling"' '"fix-pass", "ruling"' --replace '"judgment", "ruling", ' '"judgment", ' --replace '["route", "frame"' '["frame"' --tests "<runner> cut-commit" --out <scratch>/p-kept
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (77.8s)
```

```
agentic mutate apps/desktop/src/daemon/build-stages.ts --timeout 3600 --replace '{ stops, owed: true }' '{ stops }' --replace 'owed: open.length > 0, ' '' --tests "<runner> chain-failed-steps" --out <scratch>/n-build
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (230.2s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --timeout 3600 --replace 'if (answer.refused !== null) throw answer.refused;' '' --replace '!kept && steps.length > 0' 'steps.length > 0' --replace 'if (recorded.lost) failure' 'if (Number.isNaN(1)) failure' --replace 'throw answer.refused === null ? error : new ChainStop(`${answer.refused.message}; ${afterFailure(error)}`);' 'throw error;' --replace '({ steps } = answer);' '' --tests "<runner> chain-failed-steps" --out <scratch>/n-stage
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (269.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --timeout 3600 --replace '[asks, steps] = [[], []];' 'asks = [];' --tests "<runner> chain-stage-refused" --out <scratch>/p-stage2
red: the cases failed against the mutation (exit 1) (69.4s)
```

Cases that drive another program:

- `apps/desktop/test/chain-failed-steps.test.ts` "stand in one commit of the record alone before": the reads of the branch at lines 78 and 79 stand on the stage listed as failed, shown reached by `c.chain(1, "stopped")` at line 77
- `apps/desktop/test/chain-failed-steps.test.ts` "get no second step where the next run leaves the act": the removal of the loose file at line 87 and the start at line 88 stand on the chain stopped, shown reached by `c.chain(1, "stopped")` at line 86; the read of the record at line 91 stands on the second run's chain ended, shown reached by the wait for a further stage at line 89 and `ended(c)` at line 90
- `apps/desktop/test/chain-failed-steps.test.ts` "stand written in the worktree's record where a hook refuses their commit": the reads at line 100 stand on the stage listed as failed, shown reached by `c.chain(1, "stopped")` at line 99
- `apps/desktop/test/chain-failed-steps.test.ts` "are committed once by the next daemon, with no second session": the close at line 112 stands on git held in the commit, shown reached by the wait for the hook at line 111; the reads at line 114 stand on git's end, shown reached by `hook.over()` at line 113; the reads at line 118 stand on the second daemon's chain stopped with the stage's failure, shown reached by the wait at line 117
- `apps/desktop/test/chain-failed-steps.test.ts` "are said to stand in no record where they can be neither": the reads at lines 128 and 134 stand on each stage listed as failed, shown reached by `c.chain(1, "stopped")` at lines 127 and 133
- `apps/desktop/test/chain-failed-steps.test.ts` "stand in its commit where Owlery refuses a": the reads at line 145 stand on the stage listed as failed, shown reached by `c.chain(1, "stopped")` at line 144
- `apps/desktop/test/chain-failed-steps.test.ts` "say so where a fix pass left a finding open": the reads at line 156 and the start at line 157 stand on the chain stopped, shown reached by `c.chain(1, "stopped")` at line 153; the read at line 160 stands on the second run's chain ended, shown reached by the wait for a further stage at line 158 and `ended(c)` at line 159
- `apps/desktop/test/chain-failed-steps.test.ts` "say so where a build asked and left no phase record": the read at line 170 stands on the chain ended, shown reached by `ended(c)` at line 169 after the start answered at line 168
- `apps/desktop/test/chain-merge-cut.test.ts` "is taken back at a second refusal, with the merge left on the branch": the read of the step's grounds at line 102 stands on the chain rested, shown reached by `ended(c)` at line 99
- `apps/desktop/test/chain-merge-cut.test.ts` "is taken back, and leaves its question and its step in the record": the read of the take-back's commit at line 120 stands on that commit and the chain ended, shown reached by the wait at line 118
- `apps/desktop/test/chain-stage-refused.test.ts` "stops the chain once more where the commit a daemon's end cut is refused": the read of the two commits at line 116 stands on the chain rested, shown reached by the wait at line 112
- `apps/desktop/test/chain-failed-questions.test.ts` "stand in the worktree's record where a hook refuses their commit": the read of the log's line at line 137 stands on the stage listed as failed, shown reached by `c.chain(1, "stopped")` at line 134
- none in `apps/desktop/test/cut-commit.test.ts`: git in a repository of the case, each act awaited in the case's own process; `apps/desktop/test/answer-steps.test.ts`, `apps/desktop/test/stage-outcome.test.ts`, `apps/desktop/test/chain-answers.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/finding-step.test.ts`, `apps/desktop/test/met-findings.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: no program, functions called with values
