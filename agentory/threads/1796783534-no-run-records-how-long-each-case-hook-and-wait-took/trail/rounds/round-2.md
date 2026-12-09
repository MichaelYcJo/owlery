# Review round 2: 1796783534-no-run-records-how-long-each-case-hook-and-wait-took

```iadd
target: 06512e6f, fixes aa370656..054a2ae9
```

The round read the frame fold at `85959e9c` and the fix pass from `fad61801` to `054a2ae9`, with the five closes of `trail/rounds/round-1.md` committed at `06512e6f`. The range holds no merge of the base. The round reads `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md` and `gaps.md` at the target, and the work item still holds no `changelog.md`. Carried from round 1 rather than established again: G6's counts, phase 1's sample of the text places, and phase 2's account that each test file runs in a process of its own. Carried from the fix pass: its run under Electron, which timed the blocking `beforeAll`s of `waits.test.ts` at 2248 ms and of `layers.test.ts` at 1414 ms. The round ran its own probes in plain Node.

## Findings

### 1. A hook of a file that fakes the clock is timed on the faked clock, and an `afterEach` that puts the clock back reads a negative time

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/hook-times.ts:40-48`
evidence: executed `OWLERY_CASE_TIMES=<scratch>/probe-hooks/fake-record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-hooks test_tmp_fake` and `node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-hooks test_tmp_captured` (the second and third rows of `## Probes`); executed `grep -rln 'useFakeTimers\|setSystemTime' apps/desktop/test --include=*.ts`
regression: round-1#1
```

Why it matters: the unit is `timed` of `hook-times.ts`, which the fix pass added at `fad61801`. G12 and H1 say a hook is timed in its own test file's process, from its call to its settle. The fix reads both ends with the process's global `Date.now`. A case can replace that clock with `vi.useFakeTimers()`, so the defect comes from the process's clock and not from the frame. The replaced mechanism was the reporter's clock in vitest's main process, which no case's fake timers reach. So the close's list of what the replaced code handled lacks one input: a hook that runs while the file fakes `Date`.

The probe faked the clock in a `beforeEach`, moved the timers by 60 s in the body, and put the real clock back in an `afterEach`, a common form of a case that moves time. The `afterEach` was recorded `{"kind": "afterEach", "ms": -59999, "state": "passed"}`: it began on the faked clock and ended on the real one. #1142 reads `hooks[].ms` to set each hook's limit.

`grep` names six test files that fake the clock. Each fakes it inside a case's body and puts it back in a `finally` before the body ends, so no hook of the tree runs on a faked clock today. The defect ships with the record, and the next file that fakes the clock in its hooks meets it.

A function taken from `Date` before any case can fake it still reads the real clock. The third probe read `Date.now`, and `performance.now` bound to `performance`, both taken at module load, at under 1 s after the faked clock had moved 60 s:

```ts
/** The real clock, taken as the module loads, before any case can fake `Date` (`vi.useFakeTimers`). */
const realNow = Date.now;
```

`timed` then reads `const began = realNow();`, and `run.ms = realNow() - began;` in both of its ends. The precondition is that this module loads before the test file can install fake timers. It does, since the configuration names it first among the setup files. A case of `hook-times.test.ts` whose fixture fakes the clock in a `beforeEach`, moves it, and puts it back in an `afterEach` would read both hooks' times as under the moved span.

```iadd
verdict: fixed 71686ae1
answer: The input the close of round-1#1 left out is a case's fake clock: a hook that runs while its file has replaced `Date` (and the global `performance`) with `vi.useFakeTimers`. The reporter's clock in vitest's main process never met it, and the timer that replaced it reads the test process's clock, which a case can fake. `hook-times.ts` now times each run on `performance` of `node:perf_hooks`, rounded to a whole millisecond. I chose that over the round's `Date.now` taken at module load, and over the global `performance.now` taken at module load. Vitest 4.1.12's fake timers put a fake object of their own in place of the global `performance` (`hijackMethod(_global, "performance", clock)`, `vitest/dist/chunks/test.DNmyFkvJ.js` near line 2930, read), and they touch neither `node:perf_hooks` nor the object it exports (`grep -n perf_hooks` of that file names nothing). So the import reads the real clock whenever the module loads, with no precondition on load order. It is also monotonic, where `Date.now` follows changes to the wall clock. And it adds no name to the tree, where a module-level `realNow` would be a unit the frame does not hold (`skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold*). `hook-times.test.ts` "times a hook on the process's own clock …" runs a fixture suite whose `beforeEach` calls `vi.useFakeTimers()`, whose case moves the clock 60 s, and whose `afterEach` calls `vi.useRealTimers()`. It read the `afterEach` as -59998 at d4159eb8 and passes at 71686ae1. Mutation: 4 one-change mutants of `hook-times.ts` under `hook-times.test.ts` at 3f89c012, each run alone, all red: the import removed so the global `performance` is read, `began` read on `Date.now`, and the rounding removed at the settle and at the cut. The case lines that turn the two rounding mutants red are the whole-number assertions on the blocking hook and on the cut hook (3f89c012).
location: `apps/desktop/test/hook-times.ts`, `apps/desktop/test/hook-times.test.ts`
```

### 2. A case's `ms` is the faked clock's span where the case moves fake timers, 60000 ms for a body of 2 ms

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/running-case.ts:77`, `apps/desktop/test/running-case.ts:92`, `apps/desktop/test/running-case.ts:82`, `apps/desktop/test/waits.ts:100`, `apps/desktop/test/waits.ts:111`
evidence: executed `OWLERY_CASE_TIMES=<scratch>/probe-hooks/fake-record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-hooks test_tmp_fake` (the second row of `## Probes`); read `apps/desktop/test/waits-calls.test.ts:27-40`, `apps/desktop/test/chain-run-bounds.test.ts:41-56`
regression: round-1#2
recurs: round-1#3
```

Why it matters: the unit is `marked` of `running-case.ts`, the function round-1#3 also named. The fix pass's `fad61801` made it time each try of the body for `bodyMs`. H1 says a case's `ms` is the longest try of its body, timed in the case's process, and so the time `limitMs` bounds. The fix reads `began` and the end with the global `Date.now`, which the body itself can fake. The replaced reading, Vitest's duration, takes its time from the runner's own clock, which fake timers do not reach. So the close's list of the three inputs the replaced reading handled lacks a body that runs on a faked clock.

The probe's case moved fake timers by 60 s in a body that Vitest timed at 2 ms. The record held `"ms": 60000`. A case limit set from this record would treat such a case as one that takes a minute.

The same class stands in code the fix diff did not touch. `waitedMs` of a cut case's `awaiting` is `now - since`, with `now` read at `running-case.ts:82` and `since` at `waits.ts:100`. A wait's `longestMs` is `Date.now() - began` at `waits.ts:111`. All three read the global `Date`. A wait's deadline must keep following the global `Date`: the `boundOf` helpers of `waits-calls.test.ts:27-40` and `chain-run-bounds.test.ts:41-56` fake `Date` to hold a wait at its bound. So the record's times there need a second reading from a real clock, beside the deadline's, and this snippet does not cover them:

```ts
/** The real clock, taken as the module loads, before any case can fake `Date` (`vi.useFakeTimers`). */
const realNow = Date.now;
```

In `marked`, `const began = realNow();`, and `Date.now() - began` at line 92 becomes `realNow() - began`. In `polled`, a `const since = realNow();` beside `began` gives the mark's `since` and `recorded.came(realNow() - since)`, while `deadline` stays `began + ms`. `running-case.ts:82` reads `realNow()` for `waitedMs`. The precondition is the same as finding 1's: `running-case.ts` and `waits.ts` load before a case can fake the clock, as a setup file and as a module a case imports at its top.

```iadd
verdict: fixed fd2e8902
answer: The search for every time the record writes covered two places. `grep -nE 'Date\.now|performance\.now|new Date|Date\(' test/hook-times.ts test/running-case.ts test/waits.ts test/recorded-times.ts scripts/case-times.mjs` in `apps/desktop` named `hook-times.ts:40,42,48`, `running-case.ts:77,82,92` and `waits.ts:100,111,115`. `grep -rlnE "recorded-times" test scripts src vitest.config.mts` named every writer of the record: `hook-times.ts`, `running-case.ts`, `waits.ts`, `slowed-page.test.ts` and `case-times.mjs`, besides the two test files. `case-times.mjs` reads no clock, and its `limitMs` is the case's option. The readings of `slowed-page.test.ts` are the built app's page's own `performance.now` in another process, handed in as values. So the class is `hooks[].ms`, `cases[].ms` (`bodyMs`), `awaiting[].waitedMs` and `waits[].longestMs`, the last three this finding's. `running-case.ts` reads the start and end of a body, and the `now` of a cut case, on `performance` of `node:perf_hooks`. `polled` of `waits.ts` holds `since` on that clock beside `began`, and gives it to the mark's `since` and to `came`. `awaitedLines` prints the rounded difference. `deadline` stays `began + ms` on `Date`, as the constraint asks. The cases written first, each failing at d4159eb8, are these: `running-case-mark.test.ts` "holds the time the body took, and not the span it moved the faked clock": was 60000. `waits-calls.test.ts` "records the time a state took on the process's own clock …", whose find moves fake `Date` and `performance` 60 s: was 60000. `waits.test.ts`'s fixture case "is ended at its limit while its wait polls and moves the clock": `waitedMs` was 840000, and the printed time is now 3 or 4 digits. All pass at 3f89c012. `waits-calls.test.ts`'s and `chain-run-bounds.test.ts`'s `boundOf` still hold a wait at its bound by a fake `Date`, which shows the deadline unchanged. Mutation: one-change mutants at 3f89c012, each run alone, all red. `running-case.ts`, 5 of 5 under `running-case-mark.test.ts` and `waits.test.ts`: the import removed, `began` on `Date.now`, `now` on `Date.now`, and the rounding of `waitedMs` and of `bodyMs` removed. `waits.ts`, 7 of 7 under `waits-calls.test.ts`, `waits.test.ts` and `chain-run-bounds.test.ts`: the import removed, `since` on `Date.now`, the mark's `since` given `began`, the rounding of `came` removed, `came` read as `Date.now() - began`, the rounding of `awaitedLines` removed, and `deadline` from `since`. Two cases at fd2e8902 faked `Date` alone, so the mutant that reads the global `performance` would have passed them. 3f89c012 fakes `performance` too in both, and moves the clock by `vi.advanceTimersByTime`.
location: `apps/desktop/test/running-case.ts`, `apps/desktop/test/waits.ts`, `apps/desktop/test/case-mark.ts`, `apps/desktop/test/running-case-mark.test.ts`, `apps/desktop/test/waits-calls.test.ts`, `apps/desktop/test/waits.test.ts`
```

## Confirmations

```iadd
confirms: round-1#3
```
What holds: the guard stands inside `shown` (`apps/desktop/test/waits.ts:50-59`), which now takes the reader. Both the naming of a cut case and the ran-out message of `until` (`:74`) call it, so the class the finding named is covered: a `read` that throws, and a value `JSON.stringify` throws on, a `BigInt` among them. Round 1's probe, run again at the target, printed `Test timed out in 400ms.` and the naming for all three cut cases: `the last value read was not readable: the read's own error` and `not readable: Converting circular structure to JSON`. The record held all three `cut` with their `awaiting` (executed, the fourth row of `## Probes`). Putting the guard in the existing `shown` and not in a new helper adds no unit, so no fold is owed for it. A1's words "or that the value could not be read" are the fold's.

```iadd
confirms: round-1#4
```
What holds: `node apps/desktop/scripts/limits.mjs` from the repository's top exited 0 and printed 648 lines. Against round 1's output, the `wait` lines added are exactly the bounds the finding named: `built-app.test.ts:38`, `:41`, `:42`, `built-app.ts:687` and `memory.ts:625` and `:672`. Apart from these, the diff shows only the fix pass's own new files and moved lines (executed, `diff` of the two outputs). `deadlineSeeds` (`apps/desktop/scripts/limits.mjs:463-482`) follows a parameter added to `Date.now()` or `performance.now()` on either side of `+`, and the close's `answer:` names where it stops. Two searches looked for a deadline the method escapes: one for a clock reading held in a variable and added later, and one for a loop bounded by the time passed since a reading. Neither found a function outside `waits.ts#polled`, whose bound `until` and `within` already root (executed, `git grep -nE` over `apps/desktop/test` and `apps/desktop/scripts`). These were searches for spellings, so they are a sample.

```iadd
confirms: round-1#5
```
What holds: `frame/design.md` G3 (line 27), A2 (line 83), H1's `ended` (line 92), the third rule operation (line 111) and its Korean twin (line 116) now say that a run ended by a signal writes no record, and that `interrupted` is a run Vitest cancels itself, as `--bail` does (read). The reporter's comment says the same (`apps/desktop/scripts/case-times.mjs:25-27`, read).

What matched: the timed hooks run, fail, clean up and read their arguments as Vitest's own do. The probe ran `hook-times.ts` and `running-case.ts` as setup files over a file with a blocking `beforeAll`, an awaiting `beforeEach` that returns a cleanup, a suite whose `beforeAll` reads the suite from its second argument, a hook cut at 300 ms, a hook of limit 0 that throws at its call, and a blocking `afterAll` (executed, the first row of `## Probes`). The cleanup ran, as the nested case's `expect(cleaned).toBe(1)` held. The suite's name and the case's name reached their hooks. Vitest printed `Hook timed out in 300ms.` and the throw as before. The record held the 1500 ms `beforeAll` whole, the 800 ms `beforeEach` at 801 ms for each case, the suite's `beforeEach` as an entry of its own, the cut hook `cut` at 303 ms, the throw `failed`, the `afterAll` at 200 ms, and each case's `ms` at its body's 5 ms. `Object.assign` copies Vitest's cleanup limit, an own symbol property (`chunk-artifact.js:668-675`, read). `hook.apply(this, args)` keeps the hook's `this` and arguments, and its value goes back to Vitest unchanged.

What matched: where Vitest reads a hook. The round read `callSuiteHook` in `node_modules/.pnpm/@vitest+runner@4.1.12/node_modules/@vitest/runner/dist/chunk-artifact.js`. Under `sequence.hooks` `stack`, Vitest's default, which the configuration does not change, the file's `beforeAll`s run from the same array as it is iterated. So the hooks the setup file puts in place after its own turn run as put, and `afterAll`'s reversed copy is taken at its turn. Under `parallel`, the file's `beforeAll`s would be mapped before the setup file ran and would go untimed. No configuration of the tree sets it. A hook registered after the file's first `beforeAll` is not put in place and stands in no entry, and the tree uses no `aroundEach`, `aroundAll`, `onTestFinished` or `onTestFailed` (`grep -rlnE`, executed). A hook that `withTimeout` leaves unwrapped, one of limit 0 or `Infinity`, can throw at its call before `Promise.resolve`, and would stand `failed` with `ms` null. The tree gives no hook such a limit (`grep` of the lister's `limit` lines, executed).

What matched: the two choices the fix made where the frame was silent. Neither needs a fold.

- A hook run stands `failed` with `ms` null from its call until it settles. Such an entry reaches the record only where the process ended before its next report of the file's meta. H1 says `ms` is null "where its process ended first", and no reader acts otherwise on the word `failed` beside a null time in a file that failed. The choice is the builder's, judged as code.
- `wait` stops at a clock reading held in a variable, at a difference, and at any clock but `Date.now` and `performance.now`. The `chosen` row of `frame/plan.md` names this risk as its failure scenario: "A deadline written in another form than a clock reading plus a parameter escapes the method". The `left to the build` row on how the lister follows a bound leaves the method to the build, and the fold has the close's `answer:` record it, which it does. The sample under round-1#4 above found no member of the tree that escapes.

What matched: the hosted failure fixed at `71c890f9`. The fixture's `afterEach` writes each case's failure messages, and the case counts the naming in them, where the `github-actions` reporter printed it twice. `GITHUB_ACTIONS=true node scripts/test-in-electron.mjs test/waits.test.ts` in `apps/desktop` passed 3 cases (executed).

What matched: the narrow runs. `node scripts/test-in-electron.mjs test/hook-times.test.ts test/case-times.test.ts test/waits-calls.test.ts test/running-case-mark.test.ts test/limits.test.ts test/running-case-projects.test.ts` in `apps/desktop` passed 6 files and 43 cases (executed). The `process` files this fix pass added or changed, run once slowed as `docs/testing.md` asks of a changed file of that layer, passed 2 files and 7 cases (`OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/hook-times.test.ts test/waits.test.ts`, executed). No record of the fix pass names that slowed run.

The file-size notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0`, named no file (executed), so no file is weighed for its subject.

The broad gate is not this round's: the suite stands `unverified`, and the orchestrator answers it. The fix pass changed the setup files of every project, so its first run runs every test file, as `gaps.md` `## Not verified` row 1 names. What comes next is the fix pass for this round's two findings, then the orchestrator's runs on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The hosted record on draft pull request #1147 at this range's head: the `case-times-*` artifacts of one attempt, their `hooks` entries and `cases[].ms` | `gaps.md` `## Not verified`, row 2 | the orchestrator, as the spawn prompt keeps it from the round |
| The full suite, the repository-wide lint and the typecheck at the target (contract rule 2) | `gaps.md` `## Not verified`, row 1 | the orchestrator, by the broad gate |
| The timed hooks under Electron in the `pty`, `daemon` and `app` layers. The round's probes ran in plain Node, and the round carried the fix pass's run under Electron of `waits.test.ts`, `slowed-page.test.ts` and `layers.test.ts` | `apps/desktop/test/hook-times.ts`, `apps/desktop/vitest.config.mts` | the orchestrator, by the broad gate's first run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_CASE_TIMES=<scratch>/probe-hooks/record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-hooks test_tmp_hooks`, over a configuration whose setup files are the target's `hook-times.ts` and `running-case.ts` and whose reporters are `default` and its `case-times.mjs`. The file: a file-level `beforeAll` that blocks for 1500 ms; a file-level `beforeEach` that reads `context.task.name`, awaits 800 ms and returns a cleanup that counts; a case; a suite `nested` whose `beforeAll` reads the suite from its second argument, with an empty `beforeEach` and a case that asserts the suite's name and one cleanup run; a suite whose `beforeAll` never settles under a limit of 300 ms; a suite whose `beforeAll` of limit 0 throws at its call; a file-level `afterAll` that blocks for 200 ms | exit 1, for the cut and thrown hooks alone; 2 passed, 2 skipped. `hooks`: `running-case.ts`'s `beforeAll` 0 ms, the file's `beforeAll` 1500 ms; at each case, `running-case.ts`'s `beforeEach` 0 ms and the file's 801 ms; the suite's `beforeAll` 0 ms and its `beforeEach` 0 ms; the cut hook `cut` 303 ms; the throw `failed` 0 ms; the `afterAll` 200 ms. `cases`: 5 ms each for the two that ran |
| `OWLERY_CASE_TIMES=<scratch>/probe-hooks/fake-record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-hooks test_tmp_fake`, the same configuration, over a file whose `beforeEach` calls `vi.useFakeTimers()`, whose `afterEach` calls `vi.useRealTimers()`, and whose case sets a timer of 60 s and calls `vi.advanceTimersByTime(60_000)` | exit 0, the case passed in 2 ms by Vitest's report. `hooks`: the `afterEach` `ms` -59999 `passed`. `cases`: `ms` 60000 |
| `node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-hooks test_tmp_captured`, over a file that takes `Date.now`, and `performance.now` bound to `performance`, at module load, then fakes the timers and moves them 60 s in its case | exit 0, 1 passed: the global `Date.now` moved 60 s or more, and both taken functions moved under 1 s |
| `OWLERY_CASE_TIMES=<scratch>/round-2/meta-record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/round-1/probe-meta`, round 1's probe of finding 3 run again at the target | exit 1 for its cut cases and the worker it kills. The three cut cases printed Vitest's line and the naming, two of them with `not readable: …`, and the record held all three `cut` with their `awaiting` |
| `node scripts/test-in-electron.mjs test/hook-times.test.ts test/case-times.test.ts test/waits-calls.test.ts test/running-case-mark.test.ts test/limits.test.ts test/running-case-projects.test.ts` in `apps/desktop` | exit 0, 6 files and 43 cases passed |
| `GITHUB_ACTIONS=true node scripts/test-in-electron.mjs test/waits.test.ts` in `apps/desktop` | exit 0, 3 cases passed |
| `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/hook-times.test.ts test/waits.test.ts` in `apps/desktop` | exit 0, 2 files and 7 cases passed |
| `node apps/desktop/scripts/limits.mjs` from the repository's top, and `diff` against round 1's output | exit 0, 648 lines; the added `wait` lines are the six bounds of `endNow`'s callers, and the rest of the difference is new files and moved lines |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | exit 0, no file named |
