# Phase 3: 1798136117-a-stages-questions-outlive-the-daemon

## What this phase found

**Left as it is, by the orchestrator's order in the spawn: the prose a new record of decisions opens with.** `decision-record.ts#head` does not name a stage's question yet. The pull request check compares that prose with a list of its wordings that comes with #1977, whose pull request has not merged. The orchestrator has both changed together after it merges. `gaps.md` *Not done* holds the item. The paragraph of `docs/architecture.md` is taken here, in both editions, with four `change` items in `## Rule changes`.

**Departures from the frame:**

- **Q12's case stands in `apps/desktop/test/chain-command-ruling.test.ts`**, for the reason phase 2 gave for Q19's. Of a pane's stages, only `round` hands its questions over in its output, as before. The output of `fix-pass` names the open findings and no question, so the case asserts none there.
- **The Korean `add` item of `## Rule changes` is written otherwise**, reworded where it read as a translation. Its content is the frame's.
- **`docs/architecture.md` *Records are committed to the repository* also says what a stage's question holds in place of a state**, since the next sentence there said that every question holds one.
- **`apps/desktop/role-bundle/agents/orchestrator.md` is changed, which no row of the frame names.** Its rule on the `decided:` line said that "the question is not written beside it". It now says where a stage's question and an inspector's stand.

**What the row `left to the build` on a kept commit of `form` 1 took (Q13):**

- The reader of the kept file gives each question of `then.asks` as one more block of the commit, under ids above the others'. The finishing then treats them as it treats a block of this build. An earlier build's commit can stand already, or its take-back of a merge pass can, and neither holds the questions. The finishing then commits the questions alone, under H3's subject.

**Gaps of the frame, filled. The round reads each:**

- **The commit of a build's questions alone holds what else the answer left (Q2):** each step for the person, and the decision on an edit of a `.env` file. Before, a build that asked and left no phase record committed neither, and a step it left was lost. Judged against H3, whose file is `decisions.md` alone, which holds all three.
- **A question asked twice in the same words at the same stage is one question, whatever its grounds and its options (Q9).** The first block stays. Judged against Q9, which compares the words alone.
- **A stage whose answer Owlery refuses keeps no question.** A pass on line comments that leaves a comment open, a pass on a failed check that hands back no close and a merge pass whose merge does not stand each fail with nothing committed, as before, and the stage runs again and asks again. Judged against *Scope* item 1, which speaks of the commit of the stage's record.
- **A fix pass that asks and closes nothing now has a commit,** which holds its questions. Before, nothing changed and no commit was made. The order reads the record as before and owes the same pass after the ruling. `chain-judgments.test.ts` holds it.

**R1 was searched by its own command at this phase's code.** It prints the two statements its table marks `stands`, both true. The search for the other facts the phase removed or changed, the hand of the questions inside one run, the hold's exception, the kept commit's form and the kinds of question a record holds:

```
git grep -n -E "keptThen|KeptThen|then\.asks|CutActs|MergePassUses" -- apps docs README.md scripts
git grep -n -E "past the hold|reads no hold|read past" -- apps/desktop/src apps/desktop/test apps/desktop/role-bundle docs README.md
git grep -n -i -E "form.? (1|of another build)|\bform: 1\b" -- apps/desktop/src/daemon apps/desktop/test docs/architecture.md
git grep -n -E "runRuling|rule[sd]? on (its|the|a stage)|ruling on (its|the|a) question|ruled on" -- apps/desktop/src apps/desktop/role-bundle docs README.md
git grep -n -E "without asking, of the questions|A question holds an id|질문이 있는 단 하나의 자리|질문에는 번호" -- . ':!agentory'
git grep -n -E "asks:|leaves no phase record|left no phase record|without a phase record" -- apps/desktop/role-bundle docs/*.md apps/desktop/src
git grep -n -E "stands without its question|not written beside" -- apps/desktop docs
```

Each place they print that stays:

- `cut-commit.ts`, `daemon-merge-pass.ts`, `daemon-chain-run.ts`, `stage-commit-kept.ts` and their test files: they name types that stand, or the form of the build before, which is still read.
- `usage-hold.ts`, `daemon-usage-hold.ts`, `daemon-chain-stage.ts`, `protocol.ts`, `usage-hold-view.test.ts` and `docs/architecture.md`'s rule on the hold: they speak of a person's "Start now", which still reads no hold.
- `accepted-inspectors.ts`, `copy-source.ts`, `env-files.ts`, `hotfix-prefix.ts`, `records-place.ts`, `test-runner.ts`, `version-files.ts`, `json-places.ts`, `record-blocks.ts`, `release-hold.ts`, `request-hold.ts` and the test files beside them: a byte order mark, a blank line of a block, or another hold.
- `chain-stage-cut.test.ts` and `stage-commit-kept.test.ts`: they write a kept file of `form` 1 as an earlier build did (Q13).
- `carried.ts`, `inspector-ruling.ts`, `record-judgment.ts`, `record-names.ts`, `step.ts`, `judgment-records.ts`, `role-bundle/docs/forms/the-inspection.md`: the inspector's question, or a ruling in words that hold for both.
- `README.md`, `docs/aicd.md`, `answers.ts`, `merge-method.ts`, `daemon-merge-pull-request.ts` and `daemon-pull-request.ts`: rules of a branch or a verdict, and no question of a stage.
- `crafter.md` and `proofer.md` of the role bundle: they say how a stage asks, which is as it was.
- The lines that spell `asks:` as a field of a type or a value: no statement of the fact.

**Each unit was seen to fail with the change taken out**, by `agentic mutate` at the commit of the code, each mutant against the named cases:

| File under `apps/desktop/src/daemon` | What was taken out | Cases | Result |
|---|---|---|---|
| `chain/stage-questions.ts` | the comparison by the words, by the stage's number, a fix pass as an asking stage, the role of a round | `stage-questions.test.ts` | `4 mutants, 4 red` |
| `stage-outcome.ts` | the questions in the stage's change of the record | `stage-outcome.test.ts` | red |
| `stage-commit-kept.ts` | the ids above the kept blocks', the questions of `form` 1, the read of `form` 1, the refusal of `then.asks` in `form` 2, the block kind `ask` | `stage-commit-kept.test.ts` | `5 mutants, 4 red, 1 SURVIVED`: the block kind. The case then took a block of each kind, and the mutant is red |
| `cut-commit.ts` | the commit of the questions a taken-back merge pass lacks, and both reads of a commit of questions alone | `cut-commit.test.ts` | `3 mutants, 3 red` |
| `cut-commit.ts` | the commit of the questions a commit that stands lacks | `chain-stage-cut.test.ts`, Q13's case | red |
| `daemon-chain-stage.ts` | the questions handed to the stage's commit | `chain-stage-questions.test.ts`, `chain-stage-cut.test.ts`, `chain-merge-cut.test.ts` | red |
| `daemon-chain-stage.ts` | the hold read for a ruling | `chain-usage-hold.test.ts` | red |
| `build-stages.ts` | the commit of a build's questions alone | `chain-stage-questions.test.ts`, Q2's case | red |
| `chain/record-names.ts` | H3's subject as one of a record | `chain-stage-questions.test.ts`, Q2's case | red |
| `build-stages.ts` | the pane's round writes to the record of decisions | `chain-command-ruling.test.ts` | red |

**The base was taken in `71b1fc3e3`, and `c332f5efc` adds a case for each state where the rules meet and no case stood.** Four files conflicted. `apps/desktop/src/daemon/build-stages.ts` keeps the base's `brought` and drops `keptThen`, which this phase removed. `apps/desktop/test/cut-commit.test.ts` keeps this phase's two cases and the base's text of the case on a record that does not read. `apps/desktop/test/cut-daemon-run.ts` and `apps/desktop/test/cut-judgment-daemon.ts` keep the base's shared start of the daemon's process with its role `answers`, and this phase's `stands` and its role `asks`.

- **With #1978:** a stage's question parks no chain and gives no work item a request. `request-hold.ts#takesRequest` and `batch.ts#holdsBatch` read the record's `questions`, which hold no question of a stage. Where the record also holds an open question of the batch, the work item takes a request for that one alone, its start waits for the answer as before, and the ruling is the first stage after it. `chain-no-request.test.ts` holds both states.
- **With #1982:** this phase adds no stop over a text that does not read. Where git refuses a commit of questions, the sentence says that the next start makes that commit again, and it does. Under the base's stop over a record at the head that does not read, a kept question stays kept, and is committed once a commit mends the record. `cut-commit.test.ts` holds it.
- **With #1824:** a question an earlier part asked and got ruled on is owed no ruling on the later part, since both stand in the one `decisions.md` the base holds. Asked again at the same stage in the same words, it is held once. One the earlier part merged without a ruling is owed its ruling first. `merged-rounds.test.ts` holds the three.

Each case was seen red by `agentic mutate`: with the step `ruling` taken out of `chain/step.ts`, with `takesRequest` true for any record, with the read of a ruling's opening or the comparison of the words broken in `chain/stage-questions.ts`, and with the kept questions dropped in `cut-commit.ts`.

Run at `c332f5efc`: `pnpm run typecheck` in `apps/desktop`, clean; and `node scripts/test-in-electron.mjs <files>` over the test files of the chain, its records and its requests, those this phase or the merge's conflicts changed, and each that starts `cut-daemon-run.ts`: `Tests  3399 passed (3399)`, exit 0. The other readers of the changed paths are the broad run's (`gaps.md`).
