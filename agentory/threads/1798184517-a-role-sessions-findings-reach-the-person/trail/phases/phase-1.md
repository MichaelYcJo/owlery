# Phase 1: 1798184517-a-role-sessions-findings-reach-the-person

## What this phase found

### Departures and gaps filled

- **A block is taken out of the answer wherever it stands, the record a proofer or an inspector hands back among the places.** H1 says that it does not stand inside that record. The record's reader refuses a block of a kind it does not know, so a role that put one there would fail its stage and lose its round. Judged against S1, which has the stage's own record be what it would have been, and against the order of this phase that no such block fails a stage.
- **The blocks are looked for with more give than a record's are.** `record-blocks.ts#read` decides nothing about a line under a tag of HTML, and passes a fence in a list item by. For a finding that would be a block dropped without a word. `chain/met-findings.ts` reads one there, behind a quote mark, under another word after the fence where the block holds both `met:` and `costs:`, and in a fence that never closes, whose lines are then those up to the first blank one. What stands below such a fence stays in the answer, so a question or a round's record under it is read.
- **A quotation is no finding.** A block inside a longer fence or a comment stays in the answer and leaves no step.
- **A block that closes before its lines end is one Owlery could not read.** A break of the reader that survived showed the lines past the inner fence dropped. They stand in the step's `how:` now.

- **A sentence of the merge rule was missing from the frame's rows.** The search of R1 does not print `docs/architecture.md`, "A delegated merge waits until the person has read every heavy decision", which named the step that files follow-up issues as the one exception. It is rewritten in both languages with *Scope* item 4, and `## Rule changes` holds the pair.
- **A step at the head whose number the worktree gives a finding holds the merge.** #548 judges the record at the head and in the worktree. A finding's step holds by neither, whether it stands left, taken or gone in the worktree. Where the step at the head is of another kind and the worktree holds a finding under the same number, the head's step is one the view cannot show, so the hold names it as #548 names a step that is lost.

### Choices taken from `left to the build` rows

- The kind of H1's block is defined in `record-blocks.ts` beside the other kinds, with the words of H2. The file is at 859 lines, past the guide of 800 and under the limit of 1000, and holds one subject still, the kinds of block.
- The words of a step's `how:` and `grounds:` are those `chain/met-findings.ts#stepOf` writes. Where the block does not read, `how:` holds its lines and `grounds:` the reader's reason.

### Decisions a later reader needs

- A finding's step goes through `stage-outcome.ts#stageChange` with no change of that function. So the same finding, in the same words, is not written again while its step stands `left`, and is written anew where the person has marked that step taken.
- Phase 3 tells the roles the form.

### The cases shown able to fail

`chain-met-findings.test.ts` runs a chain whose framer, crafter, proofer, orchestrator and inspector each hand a finding over, a fix pass among the stages. Its breaks are the seam of `daemon-chain-stage.ts`: the steps not handed on, the answer handed on with its blocks, and the role misnamed. The first run of the breaks let three survive. One was the block that closes early, above. The second named the role `crafter` for every stage, which the chain's case did not assert and does now. The third let `costs:` alone out of its place, which `how:` still refuses, so the second run lets both go. Each `--replace` stands for the change its words name.

```
agentic mutate apps/desktop/src/daemon/chain/met-findings.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/met-findings.test.ts" <11 --replace pairs>
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (24.5s)
```

```
agentic mutate apps/desktop/src/shared/finding-step.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/finding-step.test.ts" <3 --replace pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (8.6s)
```

```
agentic mutate apps/desktop/src/daemon/record-blocks.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/record-blocks-text.test.ts" <3 --replace pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-met-findings.test.ts" <3 --replace pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (49.9s)
```

The case of `stage-outcome.test.ts` (S3 to S5) and the row of `left-steps.test.ts` (S6) hold how code that stood takes the new steps. Each fails where the reader gives no step:

```
agentic mutate apps/desktop/src/daemon/chain/met-findings.ts --replace 'steps.push(stepOf(content, role));' '' --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/stage-outcome.test.ts"
red: the cases failed against the mutation (exit 1) (4.1s)
```

```
agentic mutate apps/desktop/src/daemon/chain/met-findings.ts --replace 'steps.push(stepOf(content, role));' '' --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/left-steps.test.ts -t 2015"
red: the cases failed against the mutation (exit 1) (7.9s)
```

*Scope* item 4 has its cases in `pull-request-watch.test.ts`, `heavy-reads.test.ts`, `finding-step.test.ts`, `chain-store.test.ts` and `finding-step-merge.test.ts`, whose four cases run the daemon over a repository with a record at the head and one in the worktree. The breaks at `831c70062`: 4 of 4 of `unreadBeforeMerge` in `pull-request-watch.ts` red, the guard of `heavy-reads.ts#holdShown` red, 2 of 2 of `isFindingStep` red, and the sentence of `chain/says.ts` red.

### What was run

`tests-reading.mjs` prints 545 files for these paths, nearly the whole suite, so the files are those that name a changed file, its exported units or the two documents, with the chain's cases of a cut stage: 51 files, 961 cases, exit 0 at `bdbcc5cbc`. After the last change of `chain/met-findings.ts` the 7 files that read it or the seam passed again at `05a495292`, 128 cases. `citations.test.ts`, `layers.test.ts` and `file-sizes.test.ts` are among the 51.

*Scope* item 4 was run in phase 2's list, which holds each file that names one of its units (`phase-2.md`).
