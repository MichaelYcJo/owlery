# Review round 2: 1797232020-no-persons-run-of-the-editors-typed-run-has-finished

```iadd
target: 804c80473, fixes 654345adb..804c80473
```

This is a verifying round. It read round 1's record first. Stage 1 then read issue #1230, the fix diff `654345adb..804c80473` with the code it calls in `apps/desktop/test/memory.ts` *launch* and `apps/desktop/test/editor-korean.ts` *noteIn* and *FRESH*, and the whole diff against `origin/release/v0.8.0` at its merge base `7914d165`. Stage 2 then read the frame as its five correction rows correct it, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and `trail/rounds/round-1.md`. The fix pass's driven runs were read from their logs and their driver in the scratch folder of the fix pass, and not run again.

Carried from round 1 as coordinates: where the typed runs, the record module and the pane's line stand, and round 1's evidence `git grep`, which this round ran again. Every verdict below was reached at `804c80473`.

## Findings

### 1. The run never prints the pane's line that H5 gives for a run with no reading, and only its own case reaches that branch of `paneLine`

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/test/editor-typed.test.ts:149`, `apps/desktop/test/editor-typed.test.ts:150`, `apps/desktop/test/editor-korean.ts:427`
evidence: read `apps/desktop/test/editor-typed.test.ts:99-150`, `apps/desktop/test/editor-korean.ts:419-437`, `apps/desktop/test/memory.ts:665-691`, `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/frame/design.md:75`; executed `git grep -n "paneLine(" -- apps`
recurs: round-1#1
```

Why it matters: H5 of `frame/design.md` states "Where it has no reading, the line says the pane was not read." The function `paneLine` builds that line at `apps/desktop/test/editor-korean.ts:427`: "The pane was not read: no item ended, and the typing's end was not read." Its one caller in the run is the `finally` of the typed case, and that `finally` prints the lines only where `record.results.length > 0 || record.typingEnd !== null` (`apps/desktop/test/editor-typed.test.ts:150`). That guard is false in exactly the case the branch serves, where the run has no result and no reading at the typing's end. So the run never prints H5's line. A run reaches that case where `launch` throws before it calls `after`, for example at the start of the app, the scene's steps or a sample (`apps/desktop/test/memory.ts:665-688`). It also reaches it where the typing ended and the page could not be read at its end. In those runs the person gets the error and no line of the pane. The `git grep` on the `evidence:` line printed one caller of `paneLine` in the run, `editor-typed.test.ts:150`, and the cases of `editor-korean.test.ts`. So the branch at `:427` is reached by its case at `apps/desktop/test/editor-korean.test.ts:248-250` alone. That case tells its next reader that the run prints a line it never prints.

The finding shares the function `paneLine` with round 1's findings 1 and 2. The guard and the branch were made by phase 1, where the guard read `record.results.length > 0` and the branch, "the run ended before its first item", was equally out of the run's reach. The fix pass widened the guard by `typingEnd` alone and rewrote the branch to H5's words. So the defect is phase 1's and takes no `regression:` line.

The fix that holds H5 drops the guard, so the lines print whatever ended the case. The record is made before `keeping` runs (`:99`), so `record.path` stands in every `finally`. A Ctrl-C ends the process from `launch`'s handler before the `finally`, as before. The comment at `:149` changes with the guard. The other way keeps the guard, removes the branch at `editor-korean.ts:427` and its case, and has the orchestrator correct H5's sentence with a correction row. The statements of the fact were listed with `git grep -n -F -e "whatever ended" -e "pane was not read" -- apps` and the work item's frame, `changelog.md` and `gaps.md`. That search is a sample under contract rules 12 and 19. It printed H5, *Scope* item 2 and `changelog.md:6`, which speak of the verdicts and stay true either way, besides the lines this finding names.

```ts
      // The lines of the items typed and of the scene's pane, whatever ended the case, the count of the scene's printers in `launch` among them. A case that ended before the typing's first reading prints the pane's line that says so.
      process.stdout.write(`\n${[...(record.results.length > 0 ? [...typedVerdicts(record.results), ""] : []), paneLine(record.results, record.typingEnd, scene), "", `Every event the typing produced is in ${record.path}.`].join("\n")}\n\n`);
```

```iadd
verdict: fixed 43f11c8b4
answer: Took the first fix, since H5 promises the line and it can be true: the record is made before `keeping` runs, so a case that ended before any reading still has the record's path and no reading to report. The `finally` of `editor-typed.test.ts` now prints its last lines unguarded, through `typedLines` of `editor-korean.ts`. That is a helper the typed run alone reads, which only tests read, so no unit of the frame. It holds the verdicts where an item ended, the pane's line and the record's path. The comment says "whatever ended the case". A Ctrl-C still ends the process from `launch`'s handler before the `finally`. The paste-ready line was read and applied in this shape, moved into the helper so that a case can hold it. The case "prints the pane's line and the record's path where the case ended before any reading, and the verdicts first where an item ended" in `editor-korean.test.ts` holds it. `agentic mutate test/editor-korean.ts` put the dropped guard back (`if (results.length === 0 && typingEnd === null) return [];`), dropped the verdicts and dropped the path: 3 mutants, 3 red, 0 survived. Paths into and out of the printing, read from the `finally`: the case passed (A1), failed at G1's count after the typing (A3), failed inside the typing (A9, whose path is the same print through `typedLines`), and ended before the typing's first reading (`launch` throwing before `after`, or no reading at the typing's end; held by the new case). A Ctrl-C prints nothing (A6, unchanged). The typecheck and the two `logic` files (27 cases) passed at `43f11c8b4`. Driven runs at `43f11c8b4`, under `OWLERY_BACKGROUND=1`: A1 exited 0 and printed the verdicts, "The pane's process ran through every item and to the typing's end…" and the path. A3, with Command-W at CodeMirror 6's item 2, exited 1 with G1's message, after the verdicts, the line naming item 2 and the path. No run on the real path reached the case with no reading. A run with `npm_config_registry` pointed at a closed port, meant to fail before `launch`, fetched anyway and waited for the click. It was stopped with SIGINT, and its record held no result, `typingEnd` `null` and `ended` `null`, as A6 states. That branch is held by its case alone.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the editors' typed run now keeps every event it takes. Each take goes through `take` into the run's list `held` (`apps/desktop/test/editor-typed.test.ts:31-33`), after a component is drawn (`:76`), as each typing begins (`:51`) and after a typing's document is read (`:64`). Each result splits `held` into `notedBefore`, `notedFirst` and `noted` (`:65`), and `held` is emptied only once a result is returned (`:68`). What is left goes into `typingEnd` (`:127-139`). The class was listed again from what produces it, with `grep -n "owleryNoted" apps/desktop/test/*.ts`. In the editors' run the one take left is `take` at `:32`, and the wait at `:27` reads without taking. The takes at `apps/desktop/test/korean-file-edit.ts:254` and `:264` are the window editor's run, which the `rejected` row of `frame/plan.md` *Alternatives considered* on that run keeps out. `paneLine` (`apps/desktop/test/editor-korean.ts:426-437`) points at the item's three parts and names an item before it only where one stands (`:431-432`), as H5 states. Round 1's evidence `git grep` was run again at the target. It printed G9 and H3, which the fifth correction row corrects, that row, run 2b's line in `trail/phases/phase-1.md:35` as of its commit, round 1's own lines, and the unrelated `apps/desktop/test/chain-judgments.test.ts:562`. The fix replaced the discarding takes. The close lists what they handled, and each item is kept or is the defect. The separation of one component's events from the next one's, which the removed comment named, now stands in the first item's `notedBefore` as H4 asks. The fix pass's `agentic mutate` logs read 12 of 12 and 4 of 4 mutants red, so no surviving mutant is handed on. The A8 claim was read in the driver's log: Monaco's item 1 held 7 events in `notedBefore` with the Command-W keydown, and the printed line named Monaco's item 1 and CodeMirror 6's item 19. Read, and the narrow run was executed (`## Probes`).

```iadd
confirms: round-1#2
```
What holds: the run reads the pane once more as the typing ends, after the closing bar on the success path (`apps/desktop/test/editor-typed.test.ts:139`). It also reads it before an error thrown inside the typing is thrown again, and a failed reading there is dropped so that the first error fails the case (`:134-137`). `launch` counts the printers right after `after` returns (`apps/desktop/test/memory.ts:689-691`), so the stretch G13 names is now one listing of processes long. `paneLine` names the reading at the typing's end where it is the first other than the count (`apps/desktop/test/editor-korean.ts:436`). It says "and to the typing's end" only where that reading held (`:435`), and says the end was not read where `typingEnd` is `null` (`:434`). Row Q2's option **not seen again** now asks that the run passed, and maps the pair of a held line and G1's failure to the events of the last item and of `typingEnd` (`frame/questions.md:13`). The A9 claim was read in the driver's log: `typingEnd` held 6 events with KeyG and KeyK and the pane at 1, true, true, and the run printed both CodeMirror 6 lines and the pane's line before the wait's error. Read.

```iadd
confirms: round-1#3
```
What holds: the row of `gaps.md` `## Not verified` at `:8` is round 1's paste-ready row, and it agrees with the second correction row of `frame/plan.md` *Judgments of the run* and with run 3g of `trail/phases/phase-1.md`. The A5 claim was read in the run's log and the driver's: the run failed on its own assertion, and the record held 19 results with `typingEnd` at `null`. Read.

What matched: whether the change does what the issue asks, for its first *What would close it* item. The record is still made before `launch` and written after each item (`apps/desktop/test/editor-typed.test.ts:99`, `apps/desktop/test/typed-record.ts:38-61`), and the verdicts and the pane's line still print from the `finally` before G1's failure (`apps/desktop/test/editor-typed.test.ts:146-151`). The fix pass's runs A1 to A3 printed them, as their logs show. The second item, a person's finished run, is row Q1 and the first row of `gaps.md`, both the owner's. Read.

What matched: whether what worked before still works. The window editor's typed run is unchanged by the fix diff. Its record now holds `typingEnd` at `null`, which the `left to the build` row of `frame/plan.md` *Alternatives considered* on that run allows, and no file outside the typed runs reads either record (`git grep -n -e "record.json" -e "typingEnd" -e "notedBefore" -e "notedFirst"` printed no other reader). `TypedRecord`'s second type parameter defaults to `never`, so the window editor's call at `apps/desktop/test/korean-file-edit.test.ts:87` is unchanged. The logic files that read the changed paths pass (`## Probes`). The app files `editor-measurement.test.ts` and `korean-file-edit.test.ts` read the changed modules too, and were not run: by their imports, neither reaches a unit the fix diff changed (`apps/desktop/test/editor-measurement.test.ts:13`, `apps/desktop/test/korean-file-edit.test.ts:14`, `:31`, the last reached only by the typed case). Executed and read.

What matched: whether the tests protect the change. The fix diff splits no module. The behaviours its changed cases held, the old pane line's texts, are changed on purpose by H5, and each branch of the new `paneLine` has a case of its own that compares the whole line (`apps/desktop/test/editor-korean.test.ts:213-250`). `typingEnded` has its case (`apps/desktop/test/typed-record.test.ts:46-52`). The fix pass's mutation runs were read as claims. A mutation score shows the cases are tested against those mutants, not that the code is safe. The wiring of `take`, `held` and `typingEnded` stands inside the typed case, which runs only under `OWLERY_EDITOR_TYPED` (`apps/desktop/test/editor-typed.test.ts:95`) and fetches both components from the registry, so no suite case can hold it. Its command is the driven runs of phase 1's *Verified by* cell, A1, A3, A8 and A9 among them, whose logs were read. Read.

What matched: how the typed case acts on the app it drives (`skills/code-review/when-a-case-acts.md`). The fix diff adds takes and one reading of the pane. Each take is one evaluation of the page's own array, and the reading at the typing's end follows the closing bar with no act of the case before it. The case adds no wait on a span and no act before the state it assumes. The wait for the act that ends an item and the pauses at `:58` and `:62` are phase 1's. Read.

What matched: where the diff put each subject the frame placed. `typingEnd` is written by the record's own module, `apps/desktop/test/typed-record.ts`, as *Scope* item 1 places the record. `TypingEnd` stands beside `TypedResult` in `apps/desktop/test/editor-korean.ts`. The takes stay in `apps/desktop/test/editor-typed.test.ts`, as the `chosen` row on reading the pane places the run's reading. Read.

What matched: whether the suite's label is honest. The fix pass's closes claim the narrow runs, the mutation runs and the driven runs they name, and no whole-suite pass. The broad gate is the orchestrator's. Read.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` named no file, so no file takes a line here.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line:

- `unreached`, `apps/desktop/test/typed-record.ts:17` (`TypedRecord`): the export stands. It is the type that the exported `typedRecord` returns and that the exported `keeping` takes, so it is no dead unit.

The new and changed cases were read against their groups. Each case of `paneLine` holds a branch no other case of the function holds, and the case of `typingEnded` holds the one write no other case of `typedRecord` makes. The run of `case-candidates.mjs` printed no `paired` line for them.

## Nits

| What differs | Location |
|---|---|
| "It prints one line that names the first reading after which the pane was gone." The line names the first reading other than the scene's count (`apps/desktop/test/editor-korean.ts:428`), as the fourth correction row has H3 say. No key of the window opens a second pane in the scene, so no reader meets the difference. | `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/changelog.md:6` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| A person's keys at a macOS Korean input source in either typed run, which no probe of this round can type (`frame/design.md` G8). | `apps/desktop/test/editor-typed.test.ts` | the owner, under row Q1 of `frame/questions.md` |
| The typecheck at the target. The fix pass's logs show `tsc --noEmit` printing nothing, and this round ran no typecheck, which belongs to the broad gate (contract rule 2). | `apps/desktop` | the orchestrator, at the broad run |

## Probes

`<root>` is the worktree of the branch under review. This round made no clone.

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0`, at `<root>` | Exit 0. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0`, at `<root>` | Exit 0. It printed one `unreached` line, judged under `## Confirmations`. |
| `node scripts/test-in-electron.mjs test/editor-korean.test.ts test/typed-record.test.ts`, in `apps/desktop` at `804c80473` | Exit 0. 2 files and 26 cases passed. |
| `node apps/desktop/scripts/tests-reading.mjs` over the five files of `apps/desktop/test` the fix diff changes, at `<root>` | Exit 0. It printed `citations.test.ts`, `editor-korean.test.ts`, `editor-measurement.test.ts`, `editor-typed.test.ts`, `file-sizes.test.ts`, `korean-file-edit-run.test.ts`, `korean-file-edit.test.ts` and `typed-record.test.ts`. |
| `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/korean-file-edit-run.test.ts`, in `apps/desktop` at `804c80473` | Exit 0. 3 files and 30 cases passed. |
| `git grep -n "paneLine(" -- apps`, at `804c80473` | It printed the definition, the caller at `apps/desktop/test/editor-typed.test.ts:150` and the eight calls of `apps/desktop/test/editor-korean.test.ts`, the one at `:249` among them. |
| `grep -n "owleryNoted" apps/desktop/test/*.ts`, at `<root>` | It printed `take` at `apps/desktop/test/editor-typed.test.ts:32` and the wait at `:27` in the editors' run, and the window editor's lines at `apps/desktop/test/korean-file-edit.ts:234`, `:254` and `:264`. |
| Round 1's evidence `git grep` of finding 1, run again at `804c80473` | It printed the statements named under `confirms: round-1#1`. |
