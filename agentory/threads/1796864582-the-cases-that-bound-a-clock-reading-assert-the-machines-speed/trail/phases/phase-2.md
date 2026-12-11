# Phase 2: 1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed

## What this phase found

The phase was built on the frame as `bcfe66c6` leaves it, with the correction row of `frame/plan.md` *Judgments of the run* committed at `89b7c6d2`. That row says the clock a `bound` member's bound is read against starts no later than the other side's interval, before the call that starts the other side. The phase's members' code is at `34c5abd4`, and `ff82a310` corrects one comment of M27's case. The commands below were run from the top of the repository or, where `--cwd apps/desktop` or `node scripts/…` stands, in `apps/desktop`. `<scratch>` stands for the phase's scratch folder, which no record names.

### Where the frame holds

The frame holds for each member of the phase as its row and the correction row state it. Each `bound` member's clock starts before the call that starts its other side's interval:

- M17's clock is read before `gate.stop()`, which sends the signal and starts the kill's timer.
- M20's clock is read before `loginPath`, which starts the shell.
- M28's and M29's clocks are read before `calling`, which starts the stand-in `gh` and the call's limit.
- M30's reading started after the opener's sleep had begun, since the opener is started before the read. The case now reads a second clock, `began`, before the opener starts, and bounds the span from `began` to the read's end under the opener's sleep. The reading and its words stay on the read's own span, as H2 keeps them.

M30's bound reads a span that no run's record holds, as phase 1's M5 and M10 do. The span adds the opener's start to the reading. Phase 1's record takes 56 ms as the estimate of a process's start, and this record takes the same. By the test of G4 the estimate gives M30 `0 + 8.57 × (2 + 56) = 497 ms` under the opener's sleep of 2000 ms, 2 ms being M30's largest reading on either machine.

By the same test, each other `bound` member's bound holds, with the interval waited on purpose and the largest reading of *Scope* item 1 on either machine:

| Member | Waited on purpose | Largest reading | Interval + 8.57 × the excess | Bound |
|---|---|---|---|---|
| M17 | 200 ms, the caller's wait | 205 ms | 243 ms | `GATE_KILL_AFTER_MS`, 2000 ms |
| M20 | 200 ms, the lookup's limit | 208 ms | 269 ms | the shell's sleep, 5000 ms |
| M28 | 1500 ms, the call's limit | 1508 ms | 1569 ms | the limit and `GATE_KILL_AFTER_MS`, 3500 ms |
| M29 | 3500 ms, the limit and the kill's timer | 3511 ms | 3594 ms | the stand-in's sleep, 30 000 ms |

### A statement of the frame that the tree does not hold

`frame/design.md` G1 (c) says that the read of a head of ten round records starts about twenty git processes, as #174's frame measured. M26's case, run at `34c5abd4` with no file under `apps/desktop/src` changed since `7c545e1c`, counted 40 starts of git for a head of one round record and 49 for a head of ten. The per-record part is one start, as G1 (c) says. The fixed part is larger than G1 (c) gives. No decision of the frame stands on the fixed part, since *Scope* item 4 leaves it free to change. The count was read with the constant set to 0 for one run, whose failing line was `AssertionError: git started 40 times for a head of 1 round record and 49 times for a head of 10: expected 9 to be less than or equal to 0`, and the constant was then set back.

### The choices taken from `left to the build` rows

- **The count one further round record adds to git's starts, and how the stand-in notes a start (M26).** The count is `GIT_STARTS_PER_RECORD`, 1, at the file's top: the one `git show` of the record that `chain/standing.ts#standingOf` runs for each round record. The case builds two branches with `roundsBranch`, one with a head of one round record and one with a head of ten. It reads each through `countedRead`, which puts a stand-in `git` first on `process.env.PATH` for the read alone. The stand-in appends a line to a file for each start, then runs the real git with the path as it was. `worktree-bases.test.ts` notes a fetch's start the same way. The case asserts that both reads are cleared and that the ten-record read starts git no more than `9 * GIT_STARTS_PER_RECORD` times more than the one-record read. Its failure names both counts. The case's title no longer names an interval.
- **The name of a stand-in's sleep, and of a limit the case hands the product.** In `pull-request.test.ts` the describe of a call of gh past its limit names the call's limit `LIMIT_MS`, 1500 ms, and the sleep that only the kill ends `HANG_MS`, 30 000 ms. M28's bound reads `LIMIT_MS + GATE_KILL_AFTER_MS`, and M29's stand-in and bound read `HANG_MS`. M28's child keeps its own `sleep 30`, since no bound reads it. M29's lower bound stands as it was, `leastSpan(1500, 2000)`. M20's case names the shell's sleep `sleepMs` inside the case, and M30's case names the opener's sleep `sleepMs` inside the case.
- **The change of the code under test that showed each `state` member red** stands in each member's `Grounds` cell of the table below, with the failing line its run printed. Each run went through `agentic mutate`, which wrote the change, ran the cases and put the file back from its own copy. No member's state failed to turn red.
- **The further places that stated a member's bound or cited its reading.** The comments beside M18, M19, M20, M27 and M30 now name what a wrong side would show, in place of the time that went. The docstring of the gh stand-in in `pull-request.test.ts` names `LIMIT_MS` in place of 1.5 seconds. M26's title changed, as *Scope* item 4 asks. After the edits, `git grep -n -F` outside the work item's directory, for the words of each reading that went, for M26's old title and for `3200`, printed no line. The search is a sample of the places that state a bound in other words.

### The members' rows (H1)

| Member | Outcome | Before | After | Grounds |
|---|---|---|---|---|
| M17 `gate.test.ts` | `bound` | at least 190 ms, under 1500 ms | at least 190 ms, under `GATE_KILL_AFTER_MS` | `GATE_KILL_AFTER_MS`, the wait of a stop that names none. With the caller's `killAfterMs` ignored, the case failed `AssertionError: expected 2005 to be less than 2000` at `gate.test.ts:98`, the bound. Slowed reading 200 ms |
| M18 `gate.test.ts` | `state` | the output is `done` alone; the time to the end under 1500 ms | the output is `done` alone; no clock | An end that waited for the streams holds the line the left process prints after its sleep of 2 s. With the gate's grace for the streams removed, the case failed at `gate.test.ts:108`, the assertion on the end, with `"output": "done` and `+ late` |
| M19 `gate.test.ts` | `state` | each answer holds `exitCode: null`; the two listings' time under 15 000 ms | each answer holds `exitCode: null`; no clock | A command that was not ended ends after its sleep of 20 s with a code of 0. With the listing's limit made a timer that ends nothing, the case failed `AssertionError: expected { exitCode: +0, output: 'begun\n' } to deeply equal { exitCode: null, output: 'begun\n' }` at `gate.test.ts:133`. With the listing's handler of the caller's signal removed, it failed `AssertionError: expected { exitCode: +0, output: '' } to deeply equal { exitCode: null, output: '' }` at `gate.test.ts:137` |
| M20 `gate.test.ts` | `bound` | under 3000 ms | under `sleepMs`, the shell's sleep of 5000 ms | The shell's sleep, which starts after the case's clock. With `loginPath`'s limit removed, the case failed `AssertionError: expected 5024 to be less than 5000` at `gate.test.ts:172`, the bound. Slowed reading 202 ms |
| M26 `inspection-state.test.ts` | `state` | the read is cleared; its time under 3000 ms | both reads are cleared; the read of a head of ten round records starts git no more than `9 * GIT_STARTS_PER_RECORD` times more than the read of a head of one; no clock | The count of git's starts, which the read decides (A5, the choice above). The red run is A5's, below |
| M27 `issues.test.ts` | `state` | the refusal says the signal SIGTERM ended the read; the time after the signal under 5000 ms | the refusal says the signal SIGTERM ended the read; no clock | A read the signal did not end runs on. With the handler of the caller's signal removed from `github.ts#runProcess`, the read ran to the call's own limit of 20 s, before gh's sleep of 30 s ended, and the case failed `AssertionError: expected 'gh issue view did not end within 20 s…' to be 'the signal SIGTERM ended gh issue view'` at `issues.test.ts:123`, the refusal. The comment beside it said the read would end after gh's sleep, and `ff82a310` makes it name the limit |
| M28 `pull-request.test.ts` | `bound` | under 3200 ms | under `LIMIT_MS + GATE_KILL_AFTER_MS` | The kill, `GATE_KILL_AFTER_MS` after the signal at the call's limit. With the signal made one that ends nothing, the case failed `AssertionError: expected 3510 to be less than 3500` at `pull-request.test.ts:146`, the bound. Slowed reading 1511 ms |
| M29 `pull-request.test.ts` | `bound` | at least `leastSpan(1500, 2000)`, under 10 000 ms | at least `leastSpan(1500, 2000)`, under `HANG_MS` | `HANG_MS`, the stand-in's sleep. With the kill made a signal that ends nothing, the case failed `AssertionError: expected 30065 to be less than 30000` at `pull-request.test.ts:156`, the bound. Slowed reading 3513 ms |
| M30 `repository-file.test.ts` | `bound` | the read's time under 1000 ms | the time from before the opener's start to the read's end under `sleepMs`, the opener's sleep of 2000 ms; the reading stays the read's own time | The opener's sleep, read from a clock before the opener starts (the correction row). With the open made one that waits for a writer, the case failed `AssertionError: expected 2015 to be less than 2000` at `repository-file.test.ts:64`, the bound. Slowed reading 0 ms |

The red runs, each as typed, then the last line it printed. Each run's test output went to a file of `<scratch>`, from which the failing lines above are quoted.

```
agentic mutate apps/desktop/src/daemon/gate.ts --replace 'options.killAfterMs ?? GATE_KILL_AFTER_MS' 'GATE_KILL_AFTER_MS' --replace 'grace = setTimeout(() => finish({ exitCode: code, signal, error: null }), STREAMS_GRACE_MS);' 'grace = undefined;' --replace 'const limit = setTimeout(stop, options.limitMs ?? LISTING_LIMIT_MS);' 'const limit = setTimeout(() => {}, options.limitMs ?? LISTING_LIMIT_MS);' --replace 'options.ended?.addEventListener("abort", stop, { once: true });' 'void 0;' --replace 'timeout: timeoutMs }' 'timeout: 0 }' --tests "sh -c 'node scripts/test-in-electron.mjs test/gate.test.ts \"--testNamePattern=kills the group where|ends once the shell has exited|ends the command once its limit|gives no path where the shell\" >> <scratch>/runs-gate.txt 2>&1'" --cwd apps/desktop
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (69.3s)
```

```
agentic mutate apps/desktop/src/daemon/github.ts --replace 'ended?.addEventListener("abort", endGroup, { once: true });' 'void 0;' --replace 'signal("SIGTERM");' 'signal("SIGCONT");' --replace 'kill = setTimeout(() => signal("SIGKILL"), GATE_KILL_AFTER_MS);' 'kill = setTimeout(() => signal("SIGCONT"), GATE_KILL_AFTER_MS);' --tests "sh -c 'node scripts/test-in-electron.mjs test/issues.test.ts test/pull-request.test.ts \"--testNamePattern=ends a read under way where the caller|is ended by a signal to its process group\" >> <scratch>/runs-github.txt 2>&1'" --cwd apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (69.0s)
```

The second mutant of this call, the signal made one that ends nothing, also turned M27 red at the same line, with `the signal SIGKILL ended gh issue view`.

```
agentic mutate apps/desktop/src/daemon/repository-file.ts --replace 'constants.O_RDONLY | constants.O_NONBLOCK |' 'constants.O_RDONLY |' --tests "sh -c 'node scripts/test-in-electron.mjs test/repository-file.test.ts \"--testNamePattern=does not wait on a pipe\" >> <scratch>/runs-repository-file.txt 2>&1'" --cwd apps/desktop
red: the cases failed against the mutation (exit 1) (3.7s)
```

A5's red run, seen red with one further read of each round record added to the code under test. Its failing line was `AssertionError: git started 41 times for a head of 1 round record and 59 times for a head of 10: expected 18 to be less than or equal to 9` at `inspection-state.test.ts:415`, which names both counts:

```
agentic mutate apps/desktop/src/daemon/chain/standing.ts --replace 'const record = readRoundRecord((await fileAt(worktree, head, path)) ?? "");' 'await fileAt(worktree, head, path); const record = readRoundRecord((await fileAt(worktree, head, path)) ?? "");' --tests "sh -c 'node scripts/test-in-electron.mjs test/inspection-state.test.ts \"--testNamePattern=reads a head of 10 round records\" >> <scratch>/runs-inspection-state.txt 2>&1'" --cwd apps/desktop
red: the cases failed against the mutation (exit 1) (4.4s)
```

The other half of *Scope* item 4, that a read that gains one start whatever its records passes, was shown by a read of the rounds' folder added once to the same function. The case passed against it, which is the result *Scope* item 4 asks for:

```
agentic mutate apps/desktop/src/daemon/chain/standing.ts --replace 'numbered.sort((a, b) => a.round - b.round);' 'numbered.sort((a, b) => a.round - b.round); await filesAt(worktree, head, folder);' --tests "sh -c 'node scripts/test-in-electron.mjs test/inspection-state.test.ts \"--testNamePattern=reads a head of 10 round records\" >> <scratch>/runs-inspection-state-fixed.txt 2>&1'" --cwd apps/desktop
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (4.2s)
```

### The phase's runs

The files the listing names for the phase's paths, the case of the citations and the case of a file's size among them:

```
node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/gate.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/repository-file.test.ts apps/desktop/test/inspection-state.test.ts
apps/desktop/test/repository-file.test.ts
```

It printed `citations.test.ts`, `file-sizes.test.ts`, `gate.test.ts`, `inspection-state.test.ts`, `issues.test.ts`, `pull-request.test.ts` and `repository-file.test.ts`, each under `apps/desktop/test`.

The run below ran on the tree `34c5abd4` holds, before that commit was made and with no edit between:

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/gate.test.ts test/inspection-state.test.ts test/issues.test.ts test/pull-request.test.ts test/repository-file.test.ts
  logic, process: 13.0 s across, 27.2 s of files 8 at once, a bound of 3.4 s and 9.6 s above it; the last to start test/pull-request.test.ts at 0.1 s, the longest test/inspection-state.test.ts, 13.0 s
```

It exited 0 with `Test Files  7 passed (7)` and `Tests  93 passed (93)`. After `ff82a310` changed a comment of `issues.test.ts`, that file ran once more as `node scripts/test-in-electron.mjs test/issues.test.ts`, and exited 0 with `Tests  9 passed (9)`.

```
OWLERY_TEST_SLOW=1 OWLERY_CASE_TIMES=<scratch>/slowed-case-times.json node scripts/test-in-electron.mjs test/gate.test.ts test/inspection-state.test.ts test/issues.test.ts test/pull-request.test.ts test/repository-file.test.ts
  process: 48.3 s across, 67.9 s of files 8 at once, a bound of 8.5 s and 39.8 s above it; the last to start test/pull-request.test.ts at 0.1 s, the longest test/inspection-state.test.ts, 48.3 s
```

It ran at `34c5abd4` and exited 0 with `Test Files  5 passed (5)` and `Tests  69 passed (69)`, at a 1-minute load of 8.82 at its start. Its `readings` hold one entry for each `bound` member of the phase, M17, M20, M28, M29 and M30, each under the words it had at `7c545e1c`, and none for M18, M19, M26 and M27. Each value stands beside its bound in the table above (A1).

```
pnpm run typecheck
> tsc --noEmit
```

It ran on the tree `34c5abd4` holds, before that commit, and exited 0.

```
node apps/desktop/scripts/limits.mjs
```

It exited 0 at `ff82a310` with 215 `clock` lines, against 222 after phase 1. Its `clock` lines in the phase's files are these, and none stands in the case of M18, M19, M26 or M27 (A3):

```
clock	apps/desktop/test/gate.test.ts:92	const before = Date.now();
clock	apps/desktop/test/gate.test.ts:95	const took = Date.now() - before;
clock	apps/desktop/test/gate.test.ts:168	const before = Date.now();
clock	apps/desktop/test/gate.test.ts:170	const took = Date.now() - before;
clock	apps/desktop/test/pull-request.test.ts:141	let began = Date.now();
clock	apps/desktop/test/pull-request.test.ts:144	const took = Date.now() - began;
clock	apps/desktop/test/pull-request.test.ts:150	began = Date.now();
clock	apps/desktop/test/pull-request.test.ts:153	const killed = Date.now() - began;
clock	apps/desktop/test/repository-file.test.ts:57	const began = Date.now();
clock	apps/desktop/test/repository-file.test.ts:60	const before = Date.now();
clock	apps/desktop/test/repository-file.test.ts:62	const ended = Date.now();
```

`34c5abd4` carries no `IADD-Routing:` trailer, which the other commits of the work item carry. A commit with no such trailer is not judged by the pull request's check of the routing, and no commit of the branch is rewritten to add it. The phase keeps no keep file, since `frame/plan.md` names no search of the phase's that keeps lines.
