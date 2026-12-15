# Review round 3: 1797232020-no-persons-run-of-the-editors-typed-run-has-finished

```iadd
target: 2a6118fcd, fixes 804c80473..2a6118fcd
```

This is a verifying round. It read round 2's record first. Stage 1 then read issue #1230, the fix diff `804c80473..2a6118fcd` with the code it calls in `apps/desktop/test/editor-korean.ts` *paneLine* and *typedVerdicts*, `apps/desktop/test/typed-record.ts` and `apps/desktop/test/editor-candidates.ts` *removeBundles*, and the whole diff against `origin/release/v0.8.0` at its merge base. Stage 2 then read the frame as its five correction rows correct it, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and the records of rounds 1 and 2. The fix pass's driven runs A1 and A3 were read from their logs in the fix pass's scratch folder, and were not run again.

Carried from rounds 1 and 2 as coordinates: where the typed runs, the record module and the pane's line stand, and that the typed case runs only under `OWLERY_EDITOR_TYPED`. Round 2's evidence `git grep` on `paneLine(` was run again at the target. Every verdict below was reached at `2a6118fcd`.

## Findings

This round opens no finding. The chain of round-1#1 and round-2#1 takes no third finding from it.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the `finally` of the typed case now prints its last lines with no guard (`apps/desktop/test/editor-typed.test.ts:146-151`), through `typedLines` (`apps/desktop/test/editor-korean.ts:439-442`). Where no item ended and the typing's end was not read, `typedLines` gives H5's line "The pane was not read: no item ended, and the typing's end was not read." and the record's path, with no verdicts. The record is made at `:99`, before the `try`, and `typedRecord` writes the file at once (`apps/desktop/test/typed-record.ts:43-44`), so the path the line names stands on the disk in every `finally`. The one act before the print in the `finally` is `removeBundles`, an `rmSync` with `force` (`apps/desktop/test/editor-candidates.ts:383-385`), which phase 1 already ran there. The close's list of the paths into and out of the printing was read against the code. A run that passed, a run that failed at G1's count, a run that failed inside the typing and a run that ended before the typing's first reading each reach the same unguarded print. A Ctrl-C still ends the process from `launch`'s handler before the `finally`, as A6 states. No path is missing from that list. The new case at `apps/desktop/test/editor-korean.test.ts:248-255` compares the whole output where no reading stands, and the first two lines where an item ended. The fix pass's mutation log reads 3 of 3 mutants red, so no surviving mutant is handed on. The A1 and A3 claims were read in `run1.log` and `run2.log` of the fix pass. A1 exited 0 and printed the verdicts, the line that the pane ran through to the typing's end, and the path. A3 exited 1 with G1's message at `test/memory.ts:691`, after the verdicts, the line naming CodeMirror 6's item 2 with the tab gone and the daemon running, and the path. The run that reaches the branch with no reading has no log on the real path, as the close says, and the new case holds it. Round 2's evidence `git grep` printed `typedLines` as the one caller of `paneLine` outside the cases, and the typed case's `:150` as the one caller of `typedLines`. Read, and the narrow run was executed (`## Probes`).

What matched: whether the change does what the issue asks, for its first *What would close it* item. The record is still made before `launch` and written after each item (`apps/desktop/test/editor-typed.test.ts:99`, `apps/desktop/test/typed-record.ts:38-63`). The verdicts and the pane's line now print from the `finally` whatever ended the case, a Ctrl-C excepted (`apps/desktop/test/editor-typed.test.ts:146-151`). The second item, a person's finished run, is row Q1 and the first row of `gaps.md`, both the owner's. Read.

What matched: whether what worked before still works. The fix diff changes only the typed case's last print and adds a helper and its case. On a run that passed or that failed after an item, `typedLines` prints the same lines in the same order as the guarded expression it replaced. It adds output only where the guard held it back. No other file calls `typedLines` (round 2's `git grep`, run again). The window editor's typed run is unchanged by the fix diff. Read and executed.

What matched: whether the tests protect the change. The fix diff splits no module and removes, moves or narrows no case, so it owes no break. The expression it moved into `typedLines` is wired in at one call, `apps/desktop/test/editor-typed.test.ts:150`, inside a `describe.runIf(typedRunning(process.env))` that no suite run enters. That call is held by the driven runs A1 and A3, whose logs show the lines printed through it. The helper itself is held by its case. Read.

What matched: how the typed case acts on the app it drives (`skills/code-review/when-a-case-acts.md`). The fix diff changes the case's `finally` alone, which writes to the run's output after the app has stopped. It adds no act sent to the app, no read of it and no wait. Read.

What matched: where the diff put each subject the frame placed. `typedLines` stands in `apps/desktop/test/editor-korean.ts` beside `typedVerdicts` and `paneLine`, in the file whose header says it holds what the typed run prints. The record's writes stay in `apps/desktop/test/typed-record.ts`, as *Scope* item 1 places them. Read.

What matched: whether the suite's label is honest. The close claims the typecheck, the two `logic` files, the mutation run and the driven runs A1 and A3, and no whole-suite pass. Their logs in the fix pass's scratch folder show those runs. The broad gate is the orchestrator's. Read.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` named no file, so no file takes a line here.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line:

- `unreached`, `apps/desktop/test/typed-record.ts:17` (`TypedRecord`): the export stands. It is the type that the exported `typedRecord` returns and that the exported `keeping` takes, so it is no dead unit.

The new case was read against its group. It is the one case of `typedLines`. Its first comparison holds the text of the branch that the case of `paneLine` at `apps/desktop/test/editor-korean.test.ts:257-259` holds too. It also holds what that case does not: that no verdicts precede the line where no item ended, and the blank line and the record's path after it. Its second comparison holds that the verdicts come first where an item ended. So it covers what no other case of the group covers, and the run of `case-candidates.mjs` printed no `paired` line for it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| A person's keys at a macOS Korean input source in either typed run, which no probe of this round can type (`frame/design.md` G8). | `apps/desktop/test/editor-typed.test.ts` | the owner, under row Q1 of `frame/questions.md` |
| The typecheck at the target. The fix pass's log shows `tsc --noEmit` printing nothing at `43f11c8b4`, and this round ran no typecheck, which belongs to the broad gate (contract rule 2). | `apps/desktop` | the orchestrator, at the broad run |

## Probes

`<root>` is the worktree of the branch under review. This round made no clone.

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0`, at `<root>` | Exit 0. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0`, at `<root>` | Exit 0. It printed one `unreached` line, judged under `## Confirmations`. |
| `node scripts/test-in-electron.mjs test/editor-korean.test.ts test/typed-record.test.ts`, in `apps/desktop` at `2a6118fcd` | Exit 0. 2 files and 27 cases passed. |
| `git grep -n "paneLine(\|typedLines(" -- apps`, at `2a6118fcd` | It printed the two definitions, the call of `paneLine` inside `typedLines`, the call of `typedLines` at `apps/desktop/test/editor-typed.test.ts:150`, and the calls of the cases of `apps/desktop/test/editor-korean.test.ts`. |
