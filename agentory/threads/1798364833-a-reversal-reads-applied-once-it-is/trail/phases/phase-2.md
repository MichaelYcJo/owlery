# Phase 2: 1798364833-a-reversal-reads-applied-once-it-is

## What this phase found

**The frame holds.** S6, H7 and the statements of R1 on a kept commit were read against HEAD, and none was false.

**Gaps of the frame this phase filled.**

- *The commits that tell what a cut stage left.* While a kept commit waits, `cut-stage-files.ts` commits its decisions and steps before a merge is asked and after the work merged. It would have written the step of a returned reversal beside a decision that still stands `reversed`, and "Mark taken" on that step would then have read as a second reversal. It now writes what the pass said together with the step. A reversal the pass took in leaves no step, and after a merge no chain would come to write it, so it is written there too, and the file stays until a commit of the branch holds it. Judged against S6 and against `docs/architecture.md`, the rule that opens "The daemon keeps the commit of a finished stage's record".
- *A commit git refuses where nothing keeps it*, as in a pane, whose command has no run folder's kept commit, or in a daemon whose run folder took no file. `build-stages.ts#recordFixPass` put the round's record back and left the word on each reversal in `decisions.md`, so the next call was refused with "only a reversed decision". It now takes that word out again too, and the same call works once git takes the commit. Judged against S6.

**Choices from the `left to the build` rows.** The kept commit's field is `reversals`, and its form is 3. The units are `chain/reversal-answers.ts#reversalsSaid`, `#stepBeside`, `#withKeptRecord`, `#withReversalsBack` and `#reversalsStand`, `shared/returned-step.ts#returnedOf` and `decision-record-text.ts#withReversedAgain`.

**What tells the person's answer.** H1's step is how each act knows whether the person answered: where the step a pass left no longer stands `left`, the decision and the step stay as they are. A decision that stands `carried` stays too. Judged against H7.

**What phase 3 needs.**

- "Reverse" on a returned decision has to mark the step beside it taken in the same write. A decision that stands `reversed` beside a step that stands `left` reads as one whose word the daemon's end left unwritten, and the finishing of the kept commit then writes `returned` over the person's reversal.
- The step beside a decision is found in a pass's own blocks by `shared/returned-step.ts#returnedOf`. The window has to find the newest one in the whole record, and no unit does that yet.

**The rule in `docs/architecture.md`** that opens "The daemon keeps the commit of a finished stage's record", and its Korean edition, say what becomes of a pass's word on a reversal. `frame/design.md` *Rule changes* names no row for it, and the rule named what a take-back leaves without it.

**The refusals of the cases on a reversal** come from git's signing (`apps/desktop/test/chain-work-item.ts#refusesToSign`), as `frame/plan.md` *Overlap with the release* asks for #314.

**`seen red` against the code before the phase.** `apps/desktop/test/cut-reversals.test.ts` fails there as it loads, since it calls a unit the phase added, so the breaks below stand for its cases. The two of `apps/desktop/test/chain-stage-cut-worktree.test.ts` and the one of `apps/desktop/test/chain-command-reversals.test.ts` fail on what they expect. One of the two of `apps/desktop/test/cut-stage-files.test.ts` does, and the other calls such a unit.

```
agentic red --timeout 0 --from a00bec2b6 --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-stage-cut-worktree.test.ts -t "#2048"'"'"'' apps/desktop/src/daemon apps/desktop/src/shared
agentic red: red (exit 1 with the paths as a00bec2b6 holds them, exit 0 at HEAD 39f7920d4; 0 of 2 paths did not stand at a00bec2b6, and 0 files of HEAD's were taken out; 30.4s)
```

```
agentic red --timeout 0 --from a00bec2b6 --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-command-reversals.test.ts -t "said again"'"'"'' apps/desktop/src/daemon apps/desktop/src/shared
agentic red: red (exit 1 with the paths as a00bec2b6 holds them, exit 0 at HEAD 39f7920d4; 0 of 2 paths did not stand at a00bec2b6, and 0 files of HEAD's were taken out; 7.9s)
```

```
agentic red --timeout 0 --from a00bec2b6 --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/cut-stage-files.test.ts -t "#2048"'"'"'' apps/desktop/src/daemon apps/desktop/src/shared
agentic red: red (exit 1 with the paths as a00bec2b6 holds them, exit 0 at HEAD 39f7920d4; 0 of 2 paths did not stand at a00bec2b6, and 0 files of HEAD's were taken out; 5.9s)
```

```
agentic red --timeout 0 --from a00bec2b6 --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/cut-reversals.test.ts -t "reversal"'"'"'' apps/desktop/src/daemon apps/desktop/src/shared
agentic red: red (exit 1 with the paths as a00bec2b6 holds them, exit 0 at HEAD 39f7920d4; 0 of 2 paths did not stand at a00bec2b6, and 0 files of HEAD's were taken out; 10.1s)
```

```
agentic red --timeout 0 --from a00bec2b6 --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/stage-commit-kept.test.ts -t "form"'"'"'' apps/desktop/src/daemon apps/desktop/src/shared
agentic red: red (exit 1 with the paths as a00bec2b6 holds them, exit 0 at HEAD 39f7920d4; 0 of 2 paths did not stand at a00bec2b6, and 0 files of HEAD's were taken out; 3.6s)
```

```
agentic red --timeout 0 --from a00bec2b6 --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/reversal-answers.test.ts'"'"'' apps/desktop/src/daemon apps/desktop/src/shared
agentic red: red (exit 1 with the paths as a00bec2b6 holds them, exit 0 at HEAD 39f7920d4; 0 of 2 paths did not stand at a00bec2b6, and 0 files of HEAD's were taken out; 3.8s)
```

**Breaks of the new units and of each seam**, run in `apps/desktop` of a clone at `39f7920d4`.

```
agentic mutate src/daemon/chain/reversal-answers.ts --timeout 0 --replace 'if (!reversed.has(id)) return [];' '' --replace 'id === said.id && state.is === "reversed"' 'id === said.id' --replace 'state?.is === "applied" && state.commit === said.commit ?' 'state?.is === "applied" ?' --replace 'state?.is === "carried" || (step' '(step' --replace 'const without = step === undefined ? next : withoutAddedBlock(next, step);' 'const without = next;' --replace 'each.state.is === "applied" || each.state.is === "returned")' 'each.state.is === "applied")' --replace '|| (step !== undefined && addedBlockIn(text, step) !== null)' '' --replace 'grounds ?? "") === id)' 'grounds ?? "") !== null)' --tests 'node scripts/test-in-electron.mjs --bail 1 test/reversal-answers.test.ts' --out <scratch>
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (17.1s)
```

```
agentic mutate src/daemon/chain/reversal-answers.ts --timeout 0 --replace 'step !== undefined && addedBlockIn(next, step) === "as added" ? withReturned' 'true ? withReturned' --replace '(step !== undefined && addedBlockIn(next, step) === "worded")) return next;' 'false) return next;' --tests 'node scripts/test-in-electron.mjs --bail 1 test/cut-reversals.test.ts' --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.4s)
```

```
agentic mutate src/daemon/cut-commit.ts --timeout 0 --replace 'const written = withKeptRecord(withoutAgain(text, kept), kept);' 'const written = withKeptRecord(withoutAgain(text, kept), { ...kept, reversals: [] });' --replace 'const text = withReversalsBack(stands, reversals, kept.blocks);' 'const text = stands;' --replace 'kept.blocks.filter((block) => !beside.includes(block))' kept.blocks --replace 'return reversals.length > 0 && reversalsStand(' 'return false && reversalsStand(' --tests 'node scripts/test-in-electron.mjs --bail 1 test/cut-reversals.test.ts' --out <scratch>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (30.0s)
```

```
agentic mutate src/daemon/cut-commit.ts --timeout 0 --replace 'reversals, blocks) ? "record" : null;' '[], blocks) ? "record" : null;' --replace 'withKeptRecord(committed, { blocks, reversals: kept.reversals }).text' 'withKeptRecord(committed, { blocks, reversals: [] }).text' --replace 'if (kept.reversals.length > 0) acts.readsRecord();' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/cut-reversals.test.ts' --out <scratch>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (21.3s)
```

```
agentic mutate src/daemon/cut-stage-files.ts --timeout 0 --replace 'commit.blocks.length + reversals.length === 0' 'commit.blocks.length === 0' --replace ' : withKeptRecord(text, commit).text;' ' : withKeptRecord(text, { ...commit, reversals: [] }).text;' --replace 'const added = withKeptRecord(text, commit);' 'const added = withKeptRecord(text, { ...commit, reversals: [] });' --replace '=> !lacks(committed, { blocks, reversals })' '=> !lacks(committed, { blocks, reversals: [] })' --replace '.length === 0 && !lacks(text, { blocks, reversals })' '.length === 0 && !lacks(text, { blocks, reversals: [] })' --tests 'node scripts/test-in-electron.mjs --bail 1 test/cut-stage-files.test.ts' --out <scratch>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (82.8s)
```

```
agentic mutate src/daemon/cut-stage-files.ts --timeout 0 --replace ' || (commit.reversals.length > 0 && withKeptRecord(text, commit).text !== text)' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/cut-stage-files.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (31.5s)
```

```
agentic mutate src/daemon/stage-commit-kept.ts --timeout 0 --replace 'const FORM = 3;' 'const FORM = 4;' --replace 'value.form !== FORM_APPLIED && ' '' --replace ' && value.form !== FORM_ASKS)' ')' --replace 'value.became === "returned" && isText(value.why)' 'value.became === "returned"' --replace 'value.became === "applied" ? isText(value.commit) :' 'value.became === "applied" ? true :' --replace 'value.form !== FORM_ASKS && then.asks !== null' false --tests 'node scripts/test-in-electron.mjs --bail 1 test/stage-commit-kept.test.ts' --out <scratch>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (12.6s)
```

```
agentic mutate src/daemon/build-stages.ts --timeout 0 --replace 'if (wrote.reversals.length > 0) {' 'if (false) {' --replace 'return back.trimEnd() === wrote.stood.trimEnd() ? wrote.stood : back;' 'return back;' --tests 'node scripts/test-in-electron.mjs --bail 1 test/chain-command-reversals.test.ts' --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.0s)
```

```
agentic mutate src/daemon/stage-commit.ts --timeout 0 --replace 'reversals: reversalsSaid(changed.before ?? "", changed.after),' 'reversals: [],' --tests 'node scripts/test-in-electron.mjs --bail 1 test/chain-stage-cut-worktree.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (64.8s)
```

```
agentic mutate src/daemon/decision-record-text.ts --timeout 0 --replace 'moved(block, "reversed").filter(([key]) => key !== "answer:")' 'moved(block, "reversed")' --tests 'node scripts/test-in-electron.mjs --bail 1 test/cut-reversals.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (16.1s)
```

**The test files run** are those the phase changed and those `git grep -l` finds for the units it changed whose cases reach a fix pass's record or a kept commit, with `apps/desktop/test/citations.test.ts`, `apps/desktop/test/file-sizes.test.ts`, `apps/desktop/test/layers.test.ts` and `apps/desktop/test/tests-reading.test.ts`. The files with a new case ran slowed once. The other readers of `decision-record-text.ts` and `build-stages.ts` are left to the suite, the files of the built app among them.

Cases that drive another program:

- `apps/desktop/test/chain-stage-cut-worktree.test.ts` "says once that the pass did not carry a reversal out": the start of the second daemon's chain at line 72 stands on the first daemon's end with its commit cut, shown reached by `cutAt` at line 70; the reads of the record, the list and the branch at lines 74 to 77 stand on the chain's end, shown reached by `ended` at line 73
- `apps/desktop/test/chain-stage-cut-worktree.test.ts` "gives the reversal to the pass that runs again": the start of the second daemon's chain at line 84 stands on the first daemon's end with its commit cut, shown reached by `cutAt` at line 82; the reads of the prompts, the commits and the record at lines 86 to 90 stand on the chain's end, shown reached by `ended` at line 85
- none in `apps/desktop/test/cut-reversals.test.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/cut-pass.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/chain-command-reversals.test.ts`, `apps/desktop/test/chain-work-item.ts` and `apps/desktop/test/reversal-answers.test.ts`: git and the units in the case's own process, each call awaited; `apps/desktop/test/stage-commit-kept.test.ts`: a file in a folder of the case's own; `apps/desktop/test/chain-build-cut.test.ts`, `apps/desktop/test/chain-stage-cut.test.ts`, `apps/desktop/test/cut-stages.ts`, `apps/desktop/test/daemon-unruled-questions.test.ts`, `apps/desktop/test/loose-records.test.ts`, `apps/desktop/test/pull-request-left.test.ts` and `apps/desktop/test/unruled-questions.test.ts`: the name or the form of a kept commit's field in a value, and no act or wait
