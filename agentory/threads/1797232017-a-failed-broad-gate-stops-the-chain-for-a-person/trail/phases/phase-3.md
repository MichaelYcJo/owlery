# Phase 3: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

## What this phase found

**The frame holds, and two places it does not reach are named below.** It was read against HEAD `94996fe87` before the build, with no correction row in `frame/plan.md` *Judgments of the run*. Each file of *Technical context* stood, and phases 1 and 2 left the units their records name. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Where the build stands in the files the release's other work items meet.** Who reads it: the builders of #917 and #70, and the round.

- `apps/desktop/src/daemon/daemon.ts` gains no line. Three lines change in place: the doc line of the run folder names the kept failed run, and the arrows of `runStage` and `runGate` pass one argument more. A merge of #811 meets these three lines.
- `apps/desktop/src/daemon/daemon-chain-run.ts` grows from 858 to 884 lines. The seams are in that file. `runChain` reads the skeleton once into `skeleton` and hands it with the ceiling to `runGate` at the step `gate`. Where `runGate` gives a `GatePass`, the new private method `runFailurePass` runs the pass and then the orchestrator's ruling on its questions. A later pass on a failed check of an open pull request (#70's later issue) can hand `runFailurePass` a `GatePass` of its own.
- `apps/desktop/src/daemon/chain-turn.ts` and the pull request watch are unchanged. The pass is decided inside the gate's stage (`daemon-gate.ts#GateSubject.runGate`), and no step of the order is added, as `frame/plan.md` *Alternatives considered* A3 chose.
- `apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.runStage` takes a last argument, `says`, the chain's sentence while the stage works, `chain/says.ts#runningSays` where none is given.
- `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` takes `GateChain` (`{ skeleton, ceiling }`) and gives `GatePass | null`.

**Choice taken from the `left to the build` row on how a kept output is tied to its record.** The daemon keeps what the failed run printed and the notes it left in `gate-output/<work item id>-failure.json` of its run folder, written whole and readable by the user alone, or in memory where it has no run folder. The file holds the record's number, check and `head:`, and `gate-failure-stages.ts#keptRunOf` gives the text only to a record that matches all three. So a record that a reset or another machine wrote under the same number reads as one whose output is gone (S7). The file is written before the record's commit, so a daemon that closes after the commit still owes the pass. It is removed where the next run of a check of the work item starts, as the newest output is (`dropGateOutput`). Who reads it: the round. Judged against A7 and S7.

**Decision: the pass is owed by the next turn, never by the turn that wrote the record.** After the hand-over the gate's stage returns. The next turn reads the record from the head, and `chain/failed-gate.ts#gateAt` owes the pass where the daemon keeps the record's run. So a fresh failure, a restart after the daemon's end and a pass that failed take one path. Judged against `docs/architecture.md` *Code runs the order, the orchestrator judges*, which keeps no position of a chain in the daemon.

**Choice taken from the `left to the build` row on the words.** The stops read "`<check>` failed: `<how>`, and" followed by the reason, as `gate-stage.ts#gateFailedSays` writes them and `test/gate-stage.test.ts` pins them. The repeat names each case and says that what the run printed or its notes hold it again. The rejection, the moved record and the ceiling each have a sentence too, and each names the record by its path from the work item's directory. The pass's sentence is "The fix pass of failure `<N>` of the broad gate is running." (`gate-failure-stages.ts#failurePassSays`). The note of H4 is `gate-stage.ts#rejectedNoteSays`. These sentences stand outside `chain/says.ts`, beside the gate's other sentences in `gate-stage.ts`. `chain/says.ts` is a path of the `screenshots` entry of `Check inputs`, and no committed shot draws a chain at one of these states. Who reads it: the round.

**Departure: a failure record that is not committed stops the chain with the reason added.** S9 lists "a record that was not committed" among the runs that stop as before, with the same sentence. The build adds why the record was not committed after the old sentence: "…, and its failure record was not committed: `<git's words>`". A person reading only the old sentence would not know a commit was refused. `test/chain-gate-failures.test.ts` pins it. Who reads it: the orchestrator, for a correction row, and the round.

**Gap filled: the inspector's definition names the note of H4.** H4 says the inspector reads the note through the inspection's prompt, and *Scope* item 9 names only the crafter's and the proofer's definitions. `role-bundle/agents/inspector.md`, the rule that opens "A note above a run block of `trail/gate.md` is read against the diff.", said text stands above a passing block "in two cases". The build made it three. It added that the inspector reads the `answer:` of the rejected record against the diff. The note is a `withheld` reason where the diff changes what that answer says the failure stands on, and a row otherwise. `chain/prompts.ts#NOTES_ABOVE_LINE` names the note too. The rule follows the one beside it for a note that names a file the gate passed over. `test/role-bundle-review.test.ts` pins the three sentences. Who reads it: the round, and the orchestrator, who may send it to a framer as a design choice. Judged against H4, S8 and A10.

**Decision: `gateAfterFirst` and `gateAfterSecond` are gone.** `gate-stage.ts#lastFailedWhy` gives how the run read last failed, and `#gateFailedSays` gives every stop's sentence from it, the old sentence among them. The case of `test/gate-stage.test.ts` that pinned the two functions was rewritten for the new ones.

**The further places of the `left to the build` row on what the work changes.** The class is each case whose world stops a chain at a check that fails alone. `test/chain-gate.test.ts` and `test/daemon-gate.test.ts` were run after the change, and six cases failed. Each is changed:

- `test/chain-gate.test.ts`'s case that opened "stops the chain where the command exits with another code" becomes the S9 case of a route with no review round, keeping each pin of the output.
- The case that opened "stops the chain as before where the gate failed with the machine calm" now holds the hand-over after one calm run. Its second run stops at the time limit, so it holds the sentence of both runs as before.
- `test/chain-gate.test.ts#starts no command where the head moved, …` and `#keeps what the newest run printed …` run at a ceiling of one round, where no failure is handed over. The second also holds the daemon's stop at the ceiling (S5).
- `test/chain-gate.test.ts#runs \`lint\` and then the broad gate …` hands `lint`'s failure to a pass whose record and sentence name `lint` (A9).
- `test/daemon-gate.test.ts#keeps what the command printed in memory …` holds the pass handed the run's text from memory.

The 34 `pty` files and 49 built-app files are not run, and the class among them was searched for: `grep` over them for a gate command that exits other than 0 named `test/gate-line-view.test.ts` alone. That file's world now takes the route of the inspection alone, and it ran alone. That search is a sample. The broad gate runs those files. `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens "After the rounds settle, the daemon runs the repository's broad gate", says "A run that fails stops the chain and commits nothing" and "only the second run's failure stops the chain". HEAD contradicts both, and `frame/design.md` `## Rule changes` holds no operation on that paragraph. It is the policy root's, so the build does not write it.

**The test files that hold the rule of the last pair of operations of `## Rule changes`**, for the `check:` line the orchestrator adds by a correction row: `apps/desktop/test/chain-gate-failures.test.ts apps/desktop/test/chain-failed-gate.test.ts apps/desktop/test/chain-gate.test.ts`.

**S11's cut of a stage is held by a restart, not by a cut mid-pass.** `test/chain-gate-failures.test.ts#owes the pass again …` stops the daemon after a pass that handed back no close. A daemon started again on the same run folder then owes the pass with the same output and runs no check. A cut while the pass's session works is the generic resume of a cut stage (`daemon-chain-start.ts#ChainStartSubject.resumeCuts`), which no case of this phase extends.

**Each new case was seen red through `agentic mutate`.** Each unit is new or changed, so each break stands in for the code before it. `<scratch>` below is this phase's scratch folder outside the repository, and `<cases F>` is `env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/F --bail=1`, typed in `apps/desktop`.

```
agentic mutate src/daemon/chain/failed-gate.ts --replace … (4 pairs) --tests "<cases chain-failed-gate.test.ts>"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (5.6s)
```

```
agentic mutate src/daemon/gate-stage.ts --replace … (8 pairs) --tests "<cases gate-stage.test.ts>"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (7.9s)
```

```
agentic mutate src/daemon/chain/record-names.ts --replace … (2 pairs) --tests "<cases chain-prompts.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.7s)
```

```
agentic mutate src/daemon/gate-failure-stages.ts --replace … (2 pairs) --tests "<cases gate-failure-pass.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.0s)
```

```
agentic mutate src/daemon/stage-records.ts --replace … (6 pairs) --tests "<cases stage-records.test.ts>"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (19.5s)
```

The first run over `daemon-gate.ts` left three mutants alive: the run's notes taken out of what a repeat is read against, and two guards of the types of the kept file, which the match on the record's number, check and head already held. A case now names a case its notes alone hold. The reader of the kept file moved to `gate-failure-stages.ts#keptRunOf`, with a case for each field it reads.

```
agentic mutate src/daemon/daemon-gate.ts --replace … (12 pairs) --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts test/chain-gate.test.ts test/daemon-gate.test.ts --bail=1"
agentic mutate: 12 mutants, 9 red, 3 SURVIVED, 0 with no verdict (557.5s)
```

```
agentic mutate src/daemon/gate-failure-stages.ts --replace … (8 pairs) --tests "<cases gate-failure-pass.test.ts>"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (12.4s)
```

```
agentic mutate src/daemon/daemon-gate.ts --replace … (3 pairs) --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts test/daemon-gate.test.ts --bail=1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (112.2s)
```

The first run over `daemon-chain-run.ts` left the orchestrator's ruling after the pass alive, and a case now has the pass ask a question.

```
agentic mutate src/daemon/daemon-chain-run.ts --replace … (4 pairs) --tests "<cases chain-gate-failures.test.ts>"
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (104.7s)
```

```
agentic mutate src/daemon/daemon-chain-run.ts --replace 'if (asks.length > 0) await this.runRuling(held, directory, standing.directory, "fix-pass", round, asks);\n  }' '  }' --tests "<cases chain-gate-failures.test.ts>"
red: the cases failed against the mutation (exit 1) (37.0s)
```

```
agentic mutate src/daemon/daemon-chain-stage.ts --replace '{ ...before, says, stages: withNewestStage' '{ ...before, says: runningSays(kind, round), stages: withNewestStage' --tests "<cases chain-gate-failures.test.ts>"
red: the cases failed against the mutation (exit 1) (26.6s)
```

The sentences of `role-bundle/agents/inspector.md` that `test/role-bundle-review.test.ts` pins were not mutated, and the case was not seen red. It reads the definition's text, and each sentence it pins was written in this phase.

**Suite commands**, run in `apps/desktop`:

- The 62 `daemon` files that `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's paths, as `TMPDIR='<scratch>' node scripts/test-in-electron.mjs <files>` after the six cases above were changed and before `c529f57df`: 61 files passed and 1 failed. No other case of the class failed. The run failed one case of `test/daemon-role-sessions.test.ts`, which reads whether the system's temporary folder is reached through a link. `<scratch>` is no link. The file passed whole, 24 cases, under `node scripts/test-in-electron.mjs test/daemon-role-sessions.test.ts` with the system's own temporary folder. It was run to search the class above in the files the phase did not change. The 62 files are the broad run's for the plan's last phase.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gate-line-view.test.ts`: exit 0, 1 case.
- `pnpm run typecheck`: exit 0 at `a66620f06`.
- At `a66620f06`, `TMPDIR='<scratch>' node scripts/test-in-electron.mjs` over the nine files the phase changed in the layers `logic`, `process` and `daemon`, with `test/file-sizes.test.ts` and `test/citations.test.ts`: 10 files passed and `test/role-bundle-review.test.ts` failed. Its older case pinned the inspector's sentence of two cases, which the phase made three. The case now pins the new words. After that fix, the seven role bundle files (`test/role-bundle-review.test.ts`, `test/role-bundle-texts.test.ts`, `test/role-bundle-taken.test.ts`, `test/role-bundle-frame.test.ts`, `test/role-bundle-shared-skills.test.ts`, `test/role-bundle.test.ts` and `test/agent-definition.test.ts`) ran and all 90 cases passed.
- At `a66620f06`, `OWLERY_TEST_SLOW=1 TMPDIR='<scratch>' node scripts/test-in-electron.mjs test/stage-records.test.ts test/chain-gate.test.ts test/chain-gate-failures.test.ts test/daemon-gate.test.ts`: exit 0, 4 files, 49 cases. `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gate-line-view.test.ts`: exit 0, 1 case. These are the files of the layers `process`, `daemon` and `app` whose cases the phase added or changed (`docs/testing.md`).
