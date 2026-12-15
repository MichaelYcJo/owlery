# Phase 1: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

## What this phase found

**The frame holds.** It was read against HEAD `d546b84db` before the build, with no correction row in `frame/plan.md` *Judgments of the run*. Every file of *Technical context* stood. `apps/desktop/src/daemon/daemon-chain-run.ts` held 858 lines and `apps/desktop/test/chain.test.ts` 820, as *Grounding* says. `ROUNDS_CEILING` read 6 in `apps/desktop/src/daemon/chain/step.ts`. The phase adds no line to `apps/desktop/src/daemon/daemon.ts`, which stood at 998 lines, and no line to `chain-turn.ts` or `daemon-chain-run.ts`.

**What phase 2 and phase 3 build on.** These are the names and arguments the `left to the build` row on the units of *Scope* items 1, 2 and 5 leaves to this phase. Who reads it: the builders of phases 2 and 3, and the round.

- `apps/desktop/src/daemon/gate-failure-record.ts` holds the record's text (H1, H2). `failureRecordText({ workItem, number, check, head, exit })` gives an open record, and throws where the reader would refuse it: an exit code of 0, a check's name the inspector module does not spell, a `head:` that is not 40 hex digits. `withFailureClose(text, close)` gives the record with its close block under it, and throws where the record already holds a close. `readFailureRecord(text)` gives `{ failure, close, refusals, notices }`, the shape `chain/says.ts#firstRefusal` reads. `FailureClose` is `{ verdict: "fixed"; commit; cases; answer }` or `{ verdict: "rejected"; answer }`. A `deferred` close is no `FailureClose`, and the reader refuses `verdict: deferred …`.
- `apps/desktop/src/daemon/record-blocks.ts` holds the block kinds `FAILURE_BLOCK` and `FAILURE_CLOSE_BLOCK`.
- `apps/desktop/src/daemon/chain/record-names.ts` holds `GATE_FAILURES_FOLDER` (`trail/gate-failures`), `failureFile(n)` and `failureNumber(name)`.
- `Standing.failures` (`chain/step.ts#FailureStanding`) holds each record the head holds, the lowest number first: the failure, `path` from the worktree's top, `close`, `holds` and `passedSince`. `Standing.failuresAfter` holds the paths of the records closed `fixed` whose close the last round record's target does not hold. Phase 2's round prompt names those paths, as `Standing.batchesAfter` is named for a batch. `chain/standing.ts` also exports `failuresAt(worktree, head, item)` and `failuresSince(worktree, failures, since)`.
- `apps/desktop/src/daemon/chain/failed-gate.ts` holds the judgments, from values alone. `gateAt(check, standing, { settles, skeleton, kept })` gives `{ is: "pass", failure }` or `{ is: "run" }` for the check the gate's step owes. `kept` says whether the daemon keeps what the run named by the newest record printed. How a kept output is tied to a record is phase 3's, by the `left to the build` row on it. `afterFailure({ check, end, stop, texts }, standing, { settles, skeleton, round, ceiling })` reads the run the gate's stage read last. `texts` is what the run printed and the notes it left. It gives one of three answers. `{ is: "hands over", failure: <number to write> }` comes from `nextFailure`. `{ is: "pass", failure }` is S7's run, which writes no record. `{ is: "stops", why }` carries a `FailedStop`: `as before` (S9), `repeat` with the record and the cases (S3), `rejected`, `moved` (S5's open record that no longer holds) and `ceiling`. The function writes no sentence. Phase 3 writes the words of each stop, and `as before` keeps the sentence the gate's stage says now (`gate-stage.ts#gateAfterFirst`, `#gateAfterSecond`). `handsOver`, `failedAlone`, `newestFailureOf`, `nextFailure` and `heldCases` are exported beside them. Phase 2 can refuse a `case:` text with `heldCases(cases, [printed, notes])` for S6: a case the result leaves out is one neither text holds.

**Gap filled: what a repeat is read against.** S3 has the repeat read from what the check printed. S6 has the pass's `case:` text accepted where the output or the notes hold it. A case taken from the notes alone would then never be found again by S3. The build took both texts for both reads: `afterFailure`'s `texts` holds the output and the notes. This follows `frame/plan.md` *Alternatives considered* A4, which reads the text "on both failures". Who reads it: phase 3's builder, and the round.

**Gap filled: what moves a failure record.** H1 says a record holds at a commit "as a passed run holds". A passed run is not moved by a closing record. Under an input of `Check inputs` that names the work item's records, the record's own commit and its close's commit would move the record as soon as they were written. The build took this rule: a change under the work item's `trail/gate-failures/`, or of a closing record, does not move a failure record. Any other path of the check's input does, and so does a merge of the base that dropped one (`chain/standing.ts#failureStandings`). Who reads it: phase 3's builder, and the round. Judged against H1.

**Gap filled: when a passed run is newer than a record.** The frame says "no passed run of the check is newer than it" and does not say how the two are ordered. The daemon keeps no position of a chain (`docs/architecture.md` *Code runs the order, the orchestrator judges*), so the order is read from git. A passed run is newer where the commit it names is not the record's `head:` and holds that commit. Who reads it: phase 3's builder, and the round.

**Gap filled: the order of `afterFailure`'s reasons.** The frame gives S3's and S5's stops without saying which wins where both hold. The build reads the repeat first, so a repeat at the ceiling still names its cases. It then reads the rejection, then the open record, and the ceiling last. The pass that S7 owes on an open record that holds at the head is owed below the ceiling and above it alike, because the record was handed over below the ceiling. `gateAt` also asks `handsOver`, so a route changed after a record was written owes a run and no pass. Who reads it: phase 3's builder, and the round. Judged against S3, S5, S7 and A8.

**Gap filled: a `fixed` close may carry an `answer:` line.** H2 gives a `fixed` close its `case:` lines and does not say whether it may hold an answer. The block takes at most one `answer:` after its cases, as a round's close block does. Who reads it: phase 2's builder, who sets the pass's answer form.

**Decision: `failedAlone` reads the exit code and the stop alone.** `gate.ts#GateEnd.exitCode` is null where a signal ended the command or no process started. The checks of the signal and of the start were redundant with it, and their mutants survived, so the build took them out. Judged against `apps/desktop/src/daemon/gate.ts`.

**Each new case was seen red through `agentic mutate`.** Each unit is new, so each break of a unit stands in for the code before it. The guard that `step.ts` adds, `failures`, was set to `false`. `<scratch>` below is this phase's scratch folder outside the repository, and `<cases>` the command `env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/<file> --bail=1`, typed in `apps/desktop`. The first run of `failed-gate.ts` left the signal and start checks of `failedAlone` alive, which the decision above took out. The first run of `gate-failure-record.ts` left the sort of the refusals and both read-backs alive. The run of `record-blocks.ts` left the rule that a `rejected` close holds an answer alive, and the run of `record-names.ts` left the anchors of `failureNumber`'s pattern alive. Cases were added for each, and the read-back in `withFailureClose`, which `assemble` and the read of the record before it already held, was taken out.

```
agentic mutate src/daemon/chain/failed-gate.ts --replace … (22 pairs) --tests "<cases chain-failed-gate.test.ts>"
agentic mutate: 22 mutants, 20 red, 2 SURVIVED, 0 with no verdict (23.6s)
```

```
agentic mutate src/daemon/chain/failed-gate.ts --replace … (2 pairs) --tests "<cases chain-failed-gate.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.2s)
```

```
agentic mutate src/daemon/gate-failure-record.ts --replace … (12 pairs) --tests "<cases gate-failure-record.test.ts>"
agentic mutate: 12 mutants, 9 red, 3 SURVIVED, 0 with no verdict (11.6s)
```

```
agentic mutate src/daemon/gate-failure-record.ts --replace … (2 pairs) --tests "<cases gate-failure-record.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.4s)
```

```
agentic mutate src/daemon/record-blocks.ts --replace … (6 pairs) --tests "<cases gate-failure-record.test.ts>"
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (6.1s)
```

```
agentic mutate src/daemon/record-blocks.ts --replace 'if (rejected && !block.fields.has("answer:")) return' 'if (false) return' --tests "<cases gate-failure-record.test.ts>"
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate src/daemon/chain/record-names.ts --replace '/^failure-([1-9][0-9]*)\.md$/u' '/failure-([1-9][0-9]*)\.md/u' --tests "<cases gate-failure-record.test.ts>"
red: the cases failed against the mutation (exit 1) (1.7s)
```

```
agentic mutate src/daemon/chain/step.ts --replace 'const failures = standing.failuresAfter.length > 0;' 'const failures = false;' --tests "<cases chain-failed-gate.test.ts>"
red: the cases failed against the mutation (exit 1) (2.0s)
```

```
agentic mutate src/daemon/chain/standing.ts --replace … (13 pairs) --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-standing.test.ts -t failure --bail=1"
agentic mutate: 13 mutants, 12 red, 1 SURVIVED, 0 with no verdict (43.2s)
```

The survivor of the last run was the sort of the records by number. A case now writes failure 10 beside failure 2:

```
agentic mutate src/daemon/chain/standing.ts --replace 'numbered.sort((a, b) => a.number - b.number);\n  const held' 'const held' --tests "env TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-standing.test.ts -t failure --bail=1"
red: the cases failed against the mutation (exit 1) (8.8s)
```

**Suite commands at the phase boundary**, run in `apps/desktop` at `77da09d6c`:

- `pnpm run typecheck`: exit 0.
- `TMPDIR='<scratch>' node scripts/test-in-electron.mjs <files>`: exit 0, 142 files and 2008 cases passed. `<files>` are the 142 files of the layers `logic` and `process` among those `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed. It printed 286 files: 76 of `logic`, 66 of `process`, 61 of `daemon`, 34 of `pty` and 49 of `app`. `test/file-sizes.test.ts` and `test/citations.test.ts` are among the 142.
- `OWLERY_TEST_SLOW=1 TMPDIR='<scratch>' node scripts/test-in-electron.mjs test/chain-standing.test.ts`: exit 0, 23 cases. It is the one `process` file whose cases the phase adds.
- The 144 files of the layers `daemon`, `pty` and `app` that read the change are the broad gate's, as the phase's *Verified by* cell gives them, and stand in `gaps.md` *Not verified*.
