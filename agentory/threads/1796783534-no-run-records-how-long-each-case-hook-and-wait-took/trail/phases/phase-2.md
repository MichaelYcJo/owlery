# Phase 2: 1796783534-no-run-records-how-long-each-case-hook-and-wait-took

## What this phase found

### The frame, read before the build

The frame after the fold at `5072e5ff` was read whole against the tree at `9b013dd7`. The statements phase 2 stands on held (read): `runUnderProjects` takes `{ timeout, env }` and `fixture-projects.ts` exports `MARGIN_MS` and `VITEST_HOOK_MS` (G7), and a fixture run's environment drops only the names G8 lists. G3 was also run (executed, in a probe in the builder's scratch folder, vitest 4.1.12 in plain Node). A `beforeAll` of 1000 ms read 901 ms on the reporter's clock, and a `beforeEach` of 250 ms read 151 ms. A hook of 150 ms read 0 ms, its start and end arriving together. So "to within about 100 ms" holds, and a short hook reads near 0.

The build departs from H1 in one place, and fills two gaps of it:

- **A case's `name` has no file in front.** H1 calls it "the case's full name as Vitest prints it". The reporter reads Vitest's `TestCase.fullName`, which leaves the file out. Vitest's own failure headers print it with the file in front. The record's `file` holds the file, so a `name` that repeated it would hold one value twice. A reading names its case the same way: the case's mark carries the full name with the file, and the reporter strips the file (a case of `case-times.test.ts`). The framer reads this departure.
- **A case with no result is `skipped`, with no time (gap).** H1 names four states, and a case an interrupted run never ended has none of them: Vitest reports it as `pending`. The build takes `skipped`, since the case did not run to an end. #1142 reads the record.
- **A call whose find threw counts in `calls` and nowhere else (gap).** H1's `pending` is a call that neither came nor ran out because its case or the run ended first. A find that throws ends the call, which is none of those. #1142 reads the record.

### How a wait and a reading reach the reporter (the `left to the build` row of *Alternatives considered*; reader: H1's reader)

A test file's process keeps its record in `apps/desktop/test/recorded-times.ts`: each call of `until` and `within`, joined by site, kind and bound, and each reading. The setup file `running-case.ts` puts that one object on the test file's task meta, in a `beforeAll` that runs before the file's own hooks. Vitest sends the meta to the reporter as the file runs and once it has ended, and the reporter reads it as `TestModule.meta()` at the run's end. A cut case's awaited waits go on the case's own meta, which the reporter reads as `TestCase.meta()`. A probe in the builder's scratch folder ran these facts before the build (executed, vitest 4.1.12, plain Node):

- A meta object put on the file in a setup file's `beforeAll`, and changed later, reached the reporter whole, with what a cut `afterAll` added to it.
- A setup file's `afterAll` did not run where the file's own `afterAll` was cut, so the record is put on the meta first, not written last.
- Vitest 4 hands a setup file's hook the suite as its second argument, after an object pattern.
- Two files under one worker slot ran in two processes, so one process's record is one file's.

The paths that were weighed and not taken:

- A file a worker writes, named by a variable: the variable would reach a vitest run a case starts.
- Vitest's `provide` and `inject`: these carry data from the main process to a worker, the other way.
- A wrapper of the hook functions: `frame/plan.md` rejects it.

A site is the caller's frame of the stack an `Error` made at the start of `until` or `within`, named from the process's working folder. That folder is the run's root, which the reporter names a test file from. The run on the real path shows the path is the source's (`test/built-app.ts:182`, `:565`, `:770`), as G4 says.

### How the reporter tells a cut case or hook from a failed one (the same row; reader: H1's reader)

By Vitest's own sentence. A failed case is `cut` where one of its errors opens `Test timed out in `, the message Vitest ends a case with at its limit, and `failed` otherwise. A wait of `until` that runs out fails its case with `timed out after <n> ms waiting for …`, which is no cut, and a case of `case-times.test.ts` holds that apart. Vitest reports no end for a hook kind where one of its hooks failed (G3). Such a hook is `cut` where its case's, suite's or file's errors hold a message that opens `Hook timed out in `, and `failed` otherwise. Where two kinds of hook failed on one entity, both read the same errors, and the record cannot tell which of them Vitest cut. The setup file reads a cut the same way, by the case's error, and appends the naming of A1 to that error's message.

### What the run on the real path showed

`OWLERY_CASE_TIMES=<scratch>/final-cases.json OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/waits.test.ts test/slowed-page.test.ts` in `apps/desktop` at `6f361c02` passed 6 cases and wrote the record (executed). It holds `ended: "passed"`, `loadAtStart` 15.05 and `loadAtEnd` 18.36, and no field of the record `OWLERY_TEST_TIMES` names.

- **cases:** 6, the cases of those two files alone. None of the fixture run that `waits.test.ts` starts stands in it, which A3 asks.
- **hooks:** 20. The hooks of `slowed-page.test.ts` that start and stop the app read 874 ms to 941 ms, and the setup file's short hooks read 0 to 156 ms.
- **waits:** 4, at `test/built-app.ts:770`, `:565` (bound 29972, computed from a deadline) and `:182` under two bounds.
- **readings:** 9, three for each case of `slowed-page.test.ts`: its two loops and their ratio. Each names its case as the case's entry does.

That the inner run wrote nothing over the outer file stands on two reads (read):

- The reporter deletes `OWLERY_CASE_TIMES` from the process's environment before Vitest starts the workers (a case of `case-times.test.ts`).
- The fixture's configuration names no reporter of the suite.

A run with `--reporter=default` and the variable set wrote no file (executed on `running-case-mark.test.ts`).

A1 was read on the failure the fixture prints. A probe in the builder's scratch folder ran the fixture file of `waits.test.ts`'s cut cases under the configuration's projects, as `runUnderProjects` runs it, with the code at `6f361c02` (executed). The probe's file holds those cases as `waits.test.ts` built them at `ed91ec71`, before the fixture's `afterEach` that writes each cut case's meta, so its `until` stands at line 12, where the file at `6f361c02` puts it at line 14. The case at `6f361c02` reads its site from the file it builds and passed.

```
Error: Test timed out in 300ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
The case still awaited these waits of waits.ts when Vitest ended it:
until at test/ended.test.ts:12, waiting for a state that never comes, for 300 ms; the last value read was undefined
```

The case that awaited none printed `The case awaited no wait of waits.ts when Vitest ended it.`, and the case that throws of its own printed its error alone.

### The runs of the phase, and the one not taken

- **The phase's listing:** `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths printed 434 files, every test file of the suite, 433 tracked and `case-times.test.ts` (executed). That is because `running-case.ts` is a setup file of every project, `waits.ts` is imported by nearly every file, and `vitest.config.mts` is the configuration. A run of every file is the full suite, which contract rule 2 leaves to the broad gate, so the phase did not run it, and `gaps.md` `## Not verified` names the orchestrator.
- **The non-app files:** 20 files, at `6f361c02`: `case-times`, `waits`, `waits-calls`, `running-case-mark`, `running-case-projects`, `test-failures-record`, `test-times`, `test-failures`, `layers`, `fixture-projects`, `reach-guard`, `reach-guard-judgment`, `tests-reading`, `citations`, `file-sizes`, `limits`, `slowed-process`, `chain-run-bounds`, `daemon-client` and `timer-bounds`. These are the changed files, the files that read the reporters, the configuration, the mark, the waits' bound and `scripts/suite-reads.mjs`, and two that lean on the waits. 134 cases passed (executed).
- **The built-app and slowed runs:** `running-case.test.ts`, `slowed-page.test.ts` and `built-app.test.ts` under `OWLERY_BACKGROUND=1` passed 6 cases (executed). `waits.test.ts`, `running-case-projects.test.ts` and `slowed-page.test.ts` under `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1`, the changed files of `process` and `app`, passed 7 (executed).
- **Typecheck and citations:** `pnpm run typecheck` exited 0, and `node apps/desktop/scripts/citations.mjs` from the repository's top exited 0 (executed).
- **The lister:** `node apps/desktop/scripts/limits.mjs` still lists the default bound of `until` and `within`, now at `waits.ts:61` and `:74`, where the options are bound in the body (executed).

The mark now holds a third field, so `running-case-projects.test.ts`, whose fixture writes each mark as JSON, failed at `1f456ea3`. Its expectation moved with the mark at `01324771`.

### Seen red, and the mutation runs

`case-times.test.ts` and `waits-calls.test.ts` were first run with no module to import, and `running-case-mark.test.ts` against the mark of two fields, and each failed (executed, before the code). The new case of `waits.test.ts` was shown red by the mutant below that removes the naming. Each guard was then shown red by `agentic mutate` with one change each, each mutant in a call of its own so its failing line could be read (executed), at `4e3defc0` and, for the reporter, at `6f361c02`:

- **`scripts/case-times.mjs`:** 22 mutants under `case-times.test.ts`, all red. A first run at `4e3defc0` left three alive: the join of the longest call, the join of the pending calls, and the opening of Vitest's sentence against a message that says "timed out" in other words. The cases at `6f361c02` tell each apart, and the run again was red for all 22.
- **`test/recorded-times.ts`:** 13 mutants under `waits-calls.test.ts`, all red.
- **`test/waits.ts`:** 14 mutants under `waits-calls.test.ts`, all red. One of them first broke the module's syntax, so its red named no guard. Its run again with a change that parses was red at the line that names a wait with no `what`.
- **`test/running-case.ts`:** 6 mutants under `waits-calls.test.ts` and `waits.test.ts`, all red. These include the naming removed, which shows A1's case red with the naming gone, the meta's `awaiting` removed, and the handing of the record on the file's meta removed.

Three guards were removed before these runs because no case could hold them and none changed a result:

- the reporter's skip of the load where no variable names a file;
- its `?? null` for a case's limit, since Vitest gives every case one;
- the last value a pending call without `read` read, which is always undefined, since a find gives undefined while it waits.

Guards no mutant took out:

- The key on `globalThis` of the process's record, which keeps one record where a process loads two copies of the module. No case loads two copies.
- The `?.` on the mark in `polled`, for a call no case's body made. The run on the real path made such calls in `slowed-page.test.ts`'s hooks (`built-app.ts:182`, `:770`) and recorded them, which is executed evidence and no mutant.
- The reporter's `?? []` for errors a hook's entity reports as undefined.
- The setup file's `error instanceof Error`.

### What the next phases need

Phase 3 sets `OWLERY_CASE_TIMES` in `check.yml`. A hosted record's sites are named from the run's root, `apps/desktop`, as here. A short hook reads near 0 ms on the reporter's clock (G3, measured above). #1142 reads hook times knowing that.
