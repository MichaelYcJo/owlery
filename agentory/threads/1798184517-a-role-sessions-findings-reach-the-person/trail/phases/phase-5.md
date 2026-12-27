# Phase 5: 1798184517-a-role-sessions-findings-reach-the-person

## What this phase found

### Departures and gaps filled

- **`apps/desktop/test/role-bundle-texts.test.ts` changes in this phase by one line.** The plan's cell leaves that file to phase 6. One of its cases lists the keys of the settlement's block, which gains `costs:` here (H5), so the case would fail between the two phases.
- **The costs stand at the end of the decision's `grounds:` line**, as ``What each finding put off costs a person: round-1#1 `loses`, round-1#2 `convenience`.`` S18 has a later run write the steps that are owed and ask nothing again, and the decision's sentence and the close blocks stay as they are (S14), so the cost needs a place in the record that a cut leaves. The line is cut to the record's length before that end, never through it. A line without the end, as an earlier build wrote it, gives no cost, so its findings go to the step that files (S19).
- **A pull request's body leaves that end out**, under "Decided without asking" and under a heavy decision (`github.ts#bodyRecords`). `frame/design.md` *Out* keeps a finding that `exposes` something out of a body, and the new end would have named one. Why a finding costs what it does stands in the steps alone, which no body lists.
- **`## Rule changes` holds rows the frame did not have.** They are the sentences of `docs/architecture.md`, `docs/aicd.md` and their Korean twins that said that each `should` goes to an issue, that no session of the orchestrator starts, or that one step is written.
- **`settlement.ts#followUpStep` is replaced by `#putOffSteps`**, which gives both steps, since the two part one list.

### Choices taken where the frame leaves one

- A finding whose block is missing, says no cost or says another word goes to the step that files, and no stage fails (S17). A block that names a finding twice, and in the answer to the cost alone a block of another finding or of another value, fails the stage as every judgment's answer does.
- Where Owlery puts the findings off alone, the decision stays made by `owlery`, whose sentence and reason it is. The orchestrator's word is named in the steps.
- `costs:` under a `fix` is read as nothing.
- The new prompt opens with a line of its own, so no reader of the prompts takes it for a weighing or a settlement.

### What phase 6 needs

- The orchestrator's definition says that it is asked one of seven judgments, and which form answers each. The question of the cost alone (`put-off-costs.ts#costsPrompt`) answers in the settlement's form with `follow-up` as its one value, and the definition says nothing of it yet.
- These say that a `should` goes to a follow-up issue: `agents/orchestrator.md`, `agents/inspector.md`, `agents/proofer.md`, `docs/forms/the-round-record.md` and `README.md` of `apps/desktop/role-bundle/`, with what `role-bundle-texts.test.ts` and `role-bundle-review.test.ts` pin of them. `docs/architecture.md` and `docs/aicd.md` now say that it is put off to the person.
- `changelog.md` says that a `should` a round puts off is still filed in one step for each round, as before.

### The cases shown able to fail

The breaks of `put-off-costs.ts` are, in order: an unread cost is a convenience, two blocks for one finding pass, a block of another value is read, a block of another finding passes, one of another value passes, the reason in the prompt is the other one, and a finding with no cost gains a reason.

```
agentic mutate apps/desktop/src/daemon/chain/put-off-costs.ts --cwd apps/desktop --timeout 3600 --tests "node scripts/test-in-electron.mjs --bail 1 test/put-off-costs.test.ts test/chain-settlement.test.ts test/should-weighing.test.ts" <7 --replace pairs>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (20.4s)
```

Those of `settlement.ts`: a cost beside a settlement is refused, the end takes no room, a broken end gives the costs it can, a finding left to fix takes a cost, a finding with no cost has no step, no finding is kept, an end with no full stop gives costs, the settlement's prompt asks no cost, and the end is not written. The seventh survived the first run, and the case "says in the decision's grounds what each finding put off costs" gained a line that ends otherwise.

```
agentic mutate apps/desktop/src/daemon/chain/settlement.ts --cwd apps/desktop --timeout 3600 --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-settlement.test.ts test/judgment-left.test.ts test/judgment-records.test.ts test/finding-step.test.ts test/filing-step.test.ts" <9 --replace pairs>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (69.0s)
```

The weighing's prompt, its reading under `follow-up` alone and its reading at all; then the kept step not written, a step that takes nothing back and a step never found; then the key taken out of the block and the key made one that is owed; then each of the two grounds a body holds:

```
agentic mutate apps/desktop/src/daemon/chain/should-weighing.ts --cwd apps/desktop --timeout 3600 --tests "node scripts/test-in-electron.mjs --bail 1 test/should-weighing.test.ts" <3 --replace pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.6s)
agentic mutate apps/desktop/src/daemon/judgment-records.ts --cwd apps/desktop --timeout 3600 --tests "node scripts/test-in-electron.mjs --bail 1 test/judgment-records.test.ts test/filing-step.test.ts" <3 --replace pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (8.4s)
agentic mutate apps/desktop/src/daemon/record-blocks.ts --cwd apps/desktop --timeout 3600 --tests "node scripts/test-in-electron.mjs --bail 1 test/should-weighing.test.ts test/chain-settlement.test.ts test/role-bundle-texts.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (7.0s)
agentic mutate apps/desktop/src/daemon/github.ts --cwd apps/desktop --timeout 3600 --tests "node scripts/test-in-electron.mjs --bail 1 test/pull-request.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (57.2s)
```

The seams of `daemon-chain-run.ts`: the call of `#runCosts` for a weighing, its call for a settlement, the costs read beside a settlement, and the costs read of the answer to the cost alone. Each failed on an assertion of `chain-judgments.test.ts`, in the cases that open "puts every `should` off itself", "asks the orchestrator the cost alone" and "asks the judgment at a chain's second finding".

```
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --cwd apps/desktop --timeout 3600 --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-judgments.test.ts -t 'second finding|#2015|cost alone'" <4 --replace pairs>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (630.3s)
```

### What was run

`tests-reading.mjs` prints nearly the whole suite for these paths, since `chain-roles.ts` and the daemon's readers reach it. So the files are those that name a changed file, one of its exported units or a round's `should`, with `citations.test.ts`, `layers.test.ts` and `file-sizes.test.ts`, and none of the layer `app`: 108 files, 1,994 cases, exit 0 at `0655820a5`, the merge of the release branch. After it one case took another title. The two daemon files this phase changed passed there slowed too, 54 cases under `OWLERY_TEST_SLOW=1`. The type check of the desktop package and `node scripts/documents-check.mjs` exited 0.

R3's search was run again over `apps/desktop/src`, `apps/desktop/test`, `docs` and the scripts, with the words `follow-up issue` and `filing step` added, and each line it printed was read against the new fact. The lines that still state the old one are those *What phase 6 needs* lists, and the row of a released version in `docs/roadmap.md` and its Korean twin, which tells what that version did.

Cases that drive another program:

- `apps/desktop/test/chain-judgments.test.ts` "sorts the `should` findings sent on", "puts every `should` off itself", "asks the judgment at a chain's second finding" and "asks the orchestrator the cost alone": the start of the chain stands on the work item `standing` gives, shown reached by the client's first read of it there; the reads of the head, the closes and the status stand on the chain's end, shown reached by `c.chain(id, "rested")`, or by `rested`, which waits for a state other than `running`.
- `apps/desktop/test/chain-judgment-cut.test.ts` "is committed once where Owlery made it itself, with the cost" and "is committed once with the step that files and the step that keeps": the change of the worktree stands on the first daemon's end, shown reached by `cut`, which waits for the chain's state `stopped` and for the daemon's `close`; the second start stands on the next daemon's inbox, shown reached by `c.message("ready")`; the reads of the head stand on the chain's end, shown reached by `ended`.
- none in `apps/desktop/test/chain-roles.ts`, `apps/desktop/test/put-off-costs.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/should-weighing.test.ts`, `apps/desktop/test/judgment-records.test.ts`, `apps/desktop/test/judgment-left.test.ts`, `apps/desktop/test/filing-step.test.ts`, `apps/desktop/test/finding-step.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/chain-orchestrator.test.ts`, `apps/desktop/test/chain-command-stages.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`: texts and values that functions give; `apps/desktop/test/pull-request.test.ts`: git, which the case awaits.
