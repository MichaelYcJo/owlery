# Phase 2: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

## What this phase found

**The frame holds.** It was read against HEAD `056b041be` before the build, with no correction row in `frame/plan.md` *Judgments of the run*. Each file of *Technical context* stood, and phase 1's units stood as `trail/phases/phase-1.md` names them. The phase adds no line to `apps/desktop/src/daemon/daemon.ts`, which stood at 998 lines, and none to `chain-turn.ts`, `daemon-chain-run.ts` or `daemon-gate.ts`. Nothing starts the pass yet.

**What phase 3 builds on.** These are the names and arguments the `left to the build` row on the units of *Scope* items 1, 2 and 5 leaves to this phase. Who reads it: phase 3's builder, and the round.

- `apps/desktop/src/daemon/gate-failure-stages.ts` holds the pass, its prompt and the commit of its close, as *Scope* item 5 places them.
- `FailedRunText` is `{ output, cut, notes }`. `output` is what the failed run printed, as the daemon keeps it. `cut` says whether the command printed more than that, as `gate.ts#outputCut` reads it with the daemon's bound. `notes` is the text the run left in its notes file, or null where it left none.
- `failurePassRound(standing)` gives the round the pass is entered under as a stage of the kind `fix-pass` (H3): the newest round record's number, or 0.
- `failureStage(place, standing, failure, ran, base, lists, stopped)` gives `{ prompt, committed }`, as `comment-stages.ts#commentsStage` does. `failure` is the `FailureStanding` that `chain/failed-gate.ts#gateAt` names, `ran` the `FailedRunText` of the run its record names, and `stopped` the sentence `chain/step.ts#failedPass` gives for that round. Before it builds the prompt, it writes the record over the worktree's where the worktree or its index holds it otherwise, as the comments pass does.
- `recordFailure(place, standing, failure, { committed, answer, ran, builtBy, refused }, inTurn)` commits the close and gives `{ asks, close }`. `ran` must be the same text the prompt carried, since the `case:` lines are checked against it. Each refusal is a `ChainStop` and commits nothing.
- `failureCloseOf(answer, failure, ran)` reads the answer alone. It checks each `case:` line with `chain/failed-gate.ts#heldCases(cases, [output, notes ?? ""])`. So phase 3's `afterFailure` reads a repeat against the same two texts, as phase 1's gap on what a repeat is read against already took.
- `chain/record-names.ts#failurePassSubject(n)` is the subject of the close's commit, `chore: record the fix pass of failure <n> of a check`.
- `chain/prompts.ts#roundPrompt` takes `failures`, and `build-stages.ts#roundStage` gives it `Standing.failuresAfter`. The line opens with `FAILURES_LINE` and ends with `FAILURES_READ`. The chain command of a pane shares `roundStage`, so a pane's round names the records too. That follows *Scope*'s first item out of scope: the pane's order reads a branch the daemon left through item 3.

**What phase 3 has to supply, read from the tree at `056b041be`.** `daemon-gate.ts#gateRun` removes each run's notes file once the run ends, and reads it only for a run that passed. It keeps only the newest run's output of a work item, and drops it before the next run starts (`dropGateOutput`). So no notes of a failed run survive today, and an output is tied to no failure record. Phase 3 keeps the notes of a failed run beside its output, and ties both to the record it writes, under the `left to the build` row on how a kept output is tied to a record. The commit that writes a failure record at the hand-over needs a subject that `chain/record-names.ts#isRecordSubject` lists. This phase added only the pass's subject.

**Choice taken from the `left to the build` row on how the pass reads the output.** The prompt carries the output and the notes. It does not write them to a file. Each stands in a fence of its own (`issue-record.ts#fenced`, with the info string `text`), in the part the agent is given after what a window shows (`chain/prompts.ts#StagePrompt.diff`). The window and the session's listed prompt then hold none of it. The output is carried whole as kept, so the `case:` check reads exactly the text the crafter read. Where `cut` holds, a sentence says the command printed more before it. A file would have needed a folder outside the worktree, kept across a cut of the daemon and removed after the pass, which no stage keeps today. Who reads it: phase 3's builder. Judged against A7, which keeps the output off every commit.

**Choice taken from the `left to the build` row on the form of the answer.** The pass hands back one `iadd` block opened by `verdict:`, written in the grammar of the failure record's close block (`record-blocks.ts#FAILURE_CLOSE_BLOCK`). It is not a `closes: <N>` block, because a pass answers one failure and no number is needed. `blocksOf` reads only blocks that open with `verdict:`, so the reader's refusal of `verdict: deferred …` and of a `fixed` close with no case names the answer's line (S6). Owlery writes the close it read under the record with `withFailureClose`, and never the crafter's text. Who reads it: the crafter, through the prompt and `role-bundle/agents/crafter.md`. Judged against H2 and S6.

**Gap filled: the subject of the pass's commit.** The frame names no subject. `build-stages.ts#phaseCommits` and `#runsSince` read Owlery's subjects, so another program breaks on the choice. The build took `failurePassSubject`, added it to `isRecordSubject`, and had `runsSince` read it as the end of a building stage, `{ failure: <n> }`, as it reads the comments pass. `chain/prompts.ts#heavyRunsLines` names that stage. Who reads it: phase 3's builder, and the round. Judged against H3, which runs the pass as a fix pass.

**Gap filled: what the pass's `fixed <commit>` must name.** S6 refuses three kinds of answer and names no check of the commit. The build took the comments pass's rule. The commit must be one the worktree's head holds and the failure's `head:` does not. Where the repository no longer holds the failure's `head:`, nothing is refused on that ground. Who reads it: the round. Judged against S6 and `comment-stages.ts#recordComments`.

**Decision: the pass refuses a head that does not descend from the one the order read.** `recordFixPass` refuses such a head and `recordComments` does not. A pass that rewrote the branch would otherwise leave a close committed on a line the order never read. Judged against `build-stages.ts#recordFixPass`, the other pass whose record a round reads.

**Decision: the prompt and the crafter's definition say that the output can hold a secret.** A file the pass commits quotes no more of the output than a case's name. Judged against A7.

**Decision: `issue-record.ts#fenced` takes an info string.** The rule for a fence that no line of its text closes stood there alone. The build reused it rather than write it a third time, since `comment-batch.ts` holds a private copy. The info string defaults to `markdown`, so the issue's record is unchanged.

**Decision: the crafter's paragraph names the pane.** `test/role-bundle-texts.test.ts` refuses a paragraph of a role's document that names the daemon and not the pane. The paragraph says the chain command of a pane hands no failure over, which *Scope* states.

**Each new case was seen red through `agentic mutate`.** Each unit of `gate-failure-stages.ts` is new, so each break stands in for the code before it. `<scratch>` below is this phase's scratch folder outside the repository. Each command was typed in `apps/desktop`. The first run left the empty text of `failureCommitted` alive, and a case now reads a commit that holds no record.

```
agentic mutate src/daemon/gate-failure-stages.ts --replace … (35 pairs) --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/gate-failure-pass.test.ts test/gate-failure-stages.test.ts --bail=1"
agentic mutate: 35 mutants, 34 red, 1 SURVIVED, 0 with no verdict (90.1s)
```

```
agentic mutate src/daemon/gate-failure-stages.ts --replace 'return (await fileAt(place.worktree, standing.head, failure.path)) ?? "";' 'return (await fileAt(place.worktree, standing.head, failure.path)) ?? "x";' --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (49.3s)
```

```
agentic mutate src/daemon/chain/record-names.ts --replace … (2 pairs) --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-prompts.test.ts test/gate-failure-stages.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.1s)
```

```
agentic mutate src/daemon/chain/prompts.ts --replace … (3 pairs) --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-prompts.test.ts --bail=1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (9.8s)
```

```
agentic mutate src/daemon/build-stages.ts --replace … (2 pairs) --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/build-stages.test.ts test/round-commits.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (26.5s)
```

```
agentic mutate src/daemon/issue-record.ts --replace 'return `${fence}${info}\n' 'return `${fence}markdown\n' --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/gate-failure-pass.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (3.0s)
```

The case of the two role definitions was seen red with the sentences it pins deleted, two from each definition:

```
agentic mutate role-bundle/agents/crafter.md --replace … (2 pairs) --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/role-bundle-review.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.0s)
```

```
agentic mutate role-bundle/agents/proofer.md --replace … (2 pairs) --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/role-bundle-review.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.2s)
```

**Suite commands at the phase boundary**, run in `apps/desktop` at `c17bda7c6`:

- `pnpm run typecheck`: exit 0.
- `TMPDIR='<scratch>' node scripts/test-in-electron.mjs <files>`: exit 0, 115 files and 1547 cases passed. `<files>` are the 115 files of the layers `logic` and `process` among those `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed. It printed 259 files: 61 of `logic`, 54 of `process`, 61 of `daemon`, 34 of `pty` and 49 of `app`. `test/file-sizes.test.ts` and `test/citations.test.ts` are among the 115.
- `OWLERY_TEST_SLOW=1 TMPDIR='<scratch>' node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/build-stages.test.ts test/round-commits.test.ts`: exit 0, 25 cases. These are the `process` files whose cases the phase adds or changes.
- The 144 files of the layers `daemon`, `pty` and `app` that read the change are the broad gate's, as the phase's *Verified by* cell gives them, and stand in `gaps.md` *Not verified*.
