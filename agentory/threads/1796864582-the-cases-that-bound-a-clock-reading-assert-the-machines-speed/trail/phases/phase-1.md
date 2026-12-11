# Phase 1: 1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed

## What this phase found

The phase was built at `69711740` on the frame as `bcfe66c6` and `c5c87df1` leave it. `frame/plan.md` *Judgments of the run* holds no correction row. The commands below were run from the top of the repository or, where `--cwd apps/desktop` or `node scripts/…` stands, in `apps/desktop`. `<scratch>` stands for the phase's scratch folder, which no record names.

### Where the frame holds, and where it does not

The frame holds for each member of the phase as its row states it, except M5 and M10, where the build departs from it. Each departure is judged against `frame/design.md` *Scope* item 2, which says a `bound` stands at the least interval the member's other side waits, and against the scenario A2, which says the case fails where the code waits that interval.

- **M10 is `bound, as it stands` in its row, and the bound as it stood did not tell its two sides apart.** The adapter's own stop at the run's failure starts the kill's timer, and the case's clock started later, after the wait for the run's first event. A CLI that the signal did not end was killed sooner than `KILL_AFTER_MS` after that clock, and the case passed. This was shown against the case as `c5c87df1` holds it, with the adapter's signal made one that ends nothing:

  ```
  agentic mutate apps/desktop/src/daemon/adapters/claude.ts --replace 'signal("SIGTERM");' 'signal("SIGCONT");' --tests 'node scripts/test-in-electron.mjs test/claude-role-launch.test.ts "--testNamePattern=same stop as a caller"' --cwd apps/desktop
  SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (6.8s)
  ```

  The run's output showed the case taking 2036 ms. The build now reads a second clock before the run starts and bounds the time from there to the stop's end under `KILL_AFTER_MS`. The reading and its words stay as H2 keeps them: the time of the caller's stop alone. The orchestrator writes this as a correction row of M10's outcome cell.

- **M5's row bounds the reading under the stand-in's sleep, and the reading starts after the sleep has begun.** The CLI's `exec sleep` starts with the run, before the case reads which processes it started. So a stop that waited for the CLI's own end settles sooner than the sleep after the reading's start, and a bound on the reading at the sleep passes that stop. This is a gap of the frame: the row does not say where the bound's clock starts. The build fills it as for M10. A clock read before the run's start bounds the time to the stop's end under `HANG_MS`, and the reading and its lower bound stay on the stop's own time. The orchestrator reads it as a gap. The proofer reads the result.

- **M4, `bound, as it stands`, does tell its sides apart**, since its clock starts within a millisecond of the signal. The same break of the signal turned it red at its bound, so it takes no edit:

  ```
  agentic mutate apps/desktop/src/daemon/adapters/claude.ts --replace 'signal("SIGTERM");' 'signal("SIGCONT");' --tests 'node scripts/test-in-electron.mjs test/claude-adapter.test.ts "--testNamePattern=stops a run: the stop settles"' --cwd apps/desktop
    process: 2.2 s across, 2.2 s of files 8 at once, a bound of 0.3 s and 1.9 s above it; the last to start test/claude-adapter.test.ts at 0.1 s, the longest test/claude-adapter.test.ts, 2.2 s
  ```

  Its failing line was `AssertionError: expected 2004 to be less than 2000` at `claude-adapter.test.ts:363`, the bound.

- **M11 is a `bound` in its row, and its case's message already holds the same fact.** A call that did not see the daemon's exit rejects at the end of its wait with the message `the daemon did not start; see <log>`, which the case's first assertion refuses before the bound is read. The red run below failed there and not at the bound. The build keeps the bound as the row gives it. The proofer reads whether M11 is a `state`, and #1156's framer reads it as a case whose bound is not its only hold on its fact.

M5's and M10's bounds read a span that no run's record holds, since H2 keeps each reading's words and the span it names. The span adds the run's start to the reading. No record holds the start alone. M8's and M9's readings of 2026-12-09 run from a stopped run's start to its exit, and their largest on either machine is 56 ms, so this record takes 56 ms as the start's estimate. By the test of G4 the estimate gives M10 `0 + 8.57 × 56 = 480 ms` under `KILL_AFTER_MS`, 2000 ms, and M5 `2000 + 8.57 × (4 + 56) = 2514 ms` under `HANG_MS`, 30 000 ms, 4 ms being M5's largest reading beyond `KILL_AFTER_MS`.

### The choices taken from `left to the build` rows

- **The name of a stand-in's sleep, and of a wait a case hands the product.** `claude-adapter.test.ts` gives the hanging CLI's sleep one name at the file's top, `HANG_MS`, 30 000 ms. M5's and M7's stand-ins sleep `HANG_MS / 1000` seconds, and each bound reads `HANG_MS`. The child that M5's CLI starts keeps its own `sleep 30`, since no bound reads it. M11's case names its wait `waitMs` inside the case, and the call and the bound read it.
- **The wait M11 hands `ensureDaemon`: 5000 ms.** The test of G4 over the row's readings gives `8.57 × 227 = 1945 ms`, the hosted largest. The slowed run of this phase read 132 ms. 5000 ms is under the default of 10 s that the row names as the other side, so a red run costs half of it.
- **The change of the code under test that showed each `state` and `order` member red** stands in each member's `Grounds` cell of the table below, with the failing line its run printed. Each run went through `agentic mutate`, which wrote the change, ran the cases and put the file back from its own copy. No member's state failed to turn red.
- **The further places that stated a member's bound or cited its reading.** The comments beside M1, M3, M6, M7, M8, M9, M12, M22, M23, M24 and M25 now name the state or the interval the case reads, in place of the number that went. In `claude-role-launch.test.ts` the helper `run` no longer returns the run's time, since M8 and M9 were its only readers. No case's title changed. Before the edits, `grep -rn -F` over the repository for the words of each reading that went printed no line outside `apps/desktop/test/` and the work item's directory, and printed the rows of `frame/design.md` inside that directory, so the search finds a line that holds the words. The search is a sample of the places that state a bound in other words.

### The members' rows (H1)

| Member | Outcome | Before | After | Grounds |
|---|---|---|---|---|
| M1 `built-app.test.ts` | `state` | `endNow` answers `[]`; the time of the call under 2000 ms | `endNow` answers `[]`; no clock | A call that read the ended process as running would wait its 5000 ms and answer with it. With `running` of `apps/desktop/test/built-app.ts` reading a zombie as running, the case failed `AssertionError: expected [ 3214 ] to deeply equal []` at `built-app.test.ts:38`, the assertion on the answer |
| M3 `chain-run.test.ts` | `bound` | at least `SHORT_MS`, under `DEFAULT_MS / 2` | at least `SHORT_MS`, under `DEFAULT_MS` | `DEFAULT_MS`, `STATE_MS`, which a `standing` that drops the bound it is given waits for `ready`. Slowed reading 572.6 ms |
| M4 `claude-adapter.test.ts` | `bound` | under `KILL_AFTER_MS` | as it stands | `KILL_AFTER_MS`, the kill after the signal. Slowed reading 0 ms. Shown red at its bound with the signal broken, above |
| M5 `claude-adapter.test.ts` | `bound` | the stop's time at least `KILL_AFTER_MS` less 50, under `KILL_AFTER_MS` and 1500 | the stop's time at least `KILL_AFTER_MS` less 50; the time from before the run's start to the stop's end under `HANG_MS` | `HANG_MS`, the stand-in's sleep, read from a clock before the CLI starts (the gap above). With the kill set 60 s after the signal, the case failed `AssertionError: expected 30024 to be less than 30000` at `claude-adapter.test.ts:405`, the bound. Slowed reading 2023 ms |
| M6 `claude-adapter.test.ts` | `state` | the exit reported; the time from the run's start under 10 000 ms; the child still runs after the stop | the exit reported; the child still runs after the stop; no clock | An exit reported only once the child's sleep closed the streams comes after the child has ended. With the adapter's grace for the streams set to 60 s, the case failed `AssertionError: expected false to be true` at `claude-adapter.test.ts:428`, the assertion that the child still runs |
| M7 `claude-adapter.test.ts` | `bound` | under 10 000 ms | under `HANG_MS` | `HANG_MS`, the hanging CLI's sleep, which starts after the case's clock. With the notice's limit on `--version` removed, the case failed `AssertionError: expected 30026 to be less than 30000` at `claude-adapter.test.ts:493`, the bound. Slowed reading 1051 ms |
| M8 `claude-role-launch.test.ts` (each row of its `it.each`) | `state` | the events, the exit with `exitCode: 1`; the run's time under 10 000 ms | the events, the exit with `exitCode: 1`; no clock | A CLI the adapter did not stop ends its sleep with 0. With the adapter's stop at a failed check removed, each of the four rows failed at `claude-role-launch.test.ts:354`, the assertion on the events, with `-     "exitCode": 1,` and `+     "exitCode": 0,` |
| M9 `claude-role-launch.test.ts` | `state` | the events, the exit with `exitCode: 1`; the run's time under 10 000 ms | the events, the exit with `exitCode: 1`; no clock | As M8, in the same run: the case failed at `claude-role-launch.test.ts:364`, the assertion on the events, with `"exitCode": 0` |
| M10 `claude-role-launch.test.ts` | `bound` | the caller's stop under `KILL_AFTER_MS` | the time from before the run's start to the stop's end under `KILL_AFTER_MS`; the reading stays the caller's stop | `KILL_AFTER_MS`, read from a clock before the adapter's own stop (the departure above). With the signal broken, the case failed `AssertionError: expected 2078 to be less than 2000` at `claude-role-launch.test.ts:406`, the bound, where the case as it stood passed. Slowed reading 0 ms |
| M11 `daemon-client.test.ts` | `bound` | under 3000 ms, with no wait handed | under `waitMs`, 5000 ms, the wait the case hands | The wait the case hands, at whose end a call that did not see the exit rejects. With the exit read only after the wait, the case failed at `daemon-client.test.ts:85`, the message, `expected 'the daemon did not start; see …' to be 'the daemon did not start: listen EINV…'` with the log's path left out here, before the bound was read (above). Slowed reading 132 ms |
| M12 `daemon-client.test.ts` | `state` | the message names no exit; at least 600 ms, under 3000 ms | the message names no exit; at least 600 ms | A call that waited past its limit for the daemon's own end names that end. With the deadline 40 s later, the case failed at `daemon-client.test.ts:114`, the message, `expected 'the daemon did not start: still start…' to be 'the daemon did not start; see …'`, the log's path left out here |
| M21 `heavy-run-command.test.ts` | `order` | the tell settles before a pause of 5 s; its time under 1500 ms | the tell settles before a pause of 5 s; no clock | Only the tell's own wait settles it. With that wait a hundred times longer, the case failed `AssertionError: expected false to be true` at `heavy-run-command.test.ts:158`, the result of the race |
| M22 `hooks.test.ts` | `bound` | under 1000 ms | under `HOOK_WAIT_MS` | `HOOK_WAIT_MS`, the relay's wait, at which a connection the server held would end. With the server holding every connection, the case failed `AssertionError: expected 2022 to be less than 2000` at `hooks.test.ts:75`, the bound. Slowed reading 45 ms |
| M23 `hooks.test.ts` | `bound` | under 1000 ms | under `HOOK_WAIT_MS` | As M22, in the same run: `AssertionError: expected 2038 to be less than 2000` at `hooks.test.ts:134`, the bound. Slowed reading 42 ms |
| M24 `hooks.test.ts` | `state` | at least `HOOK_WAIT_MS` less 100, under `HOOK_WAIT_MS` and 1500 | each hook's command holds ` -w <HOOK_WAIT_MS / 1000> `; at least `HOOK_WAIT_MS` less 100 | Only the relay's own wait ends the command, and the command's text is where the wait is decided (A6). With the relay's wait one second longer, the case failed `AssertionError: SessionStart: expected '{ printf \'%s\n\' "$OWLERY_PANE_ID"; …' to contain ' -w 2 '` at `hooks.test.ts:152`, the new assertion |
| M25 `hooks.test.ts` | `state` | no event came; the command's time under 2000 ms | the command ends; no event came; no clock | The command names no wait, so a server that held the connection leaves it running. With the server holding every connection, the case was cut at its layer's limit, `Error: Test timed out in 60000ms.`, at the case's line `hooks.test.ts:157` (A9) |

The red runs, each as typed, then the last line it printed. Each one's test output went to a file of `<scratch>`, from which the failing lines above are quoted.

```
agentic mutate apps/desktop/test/built-app.ts --replace '.trim().startsWith("Z");' '.trim().startsWith("never");' --tests "sh -c 'node scripts/test-in-electron.mjs test/built-app.test.ts --testNamePattern=endNow >> <scratch>/runs-built-app.txt 2>&1'" --cwd apps/desktop
red: the cases failed against the mutation (exit 1) (6.9s)
```

```
agentic mutate apps/desktop/src/daemon/adapters/claude.ts --replace 'grace = setTimeout(() => report(code), STREAMS_GRACE_MS);' 'grace = setTimeout(() => report(code), 60_000);' --replace 'const kill = setTimeout(() => signal("SIGKILL"), KILL_AFTER_MS);' 'const kill = setTimeout(() => signal("SIGKILL"), 60_000);' --replace 'timeout: options.lookupTimeoutMs ?? 10_000 }, (_error, stdout) => resolve(stdout))' 'timeout: 0 }, (_error, stdout) => resolve(stdout))' --tests "sh -c 'node scripts/test-in-electron.mjs test/claude-adapter.test.ts \"--testNamePattern=kills a CLI that ignores|reports the exit of a CLI whose child|has no notice, and rejects nothing\" >> <scratch>/runs-claude-adapter.txt 2>&1'" --cwd apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (105.5s)
```

```
agentic mutate apps/desktop/src/daemon/adapters/claude.ts --replace 'signal("SIGTERM");' 'signal("SIGCONT");' --replace 'void stop();' 'void 0;' --timeout 400 --tests "sh -c 'node scripts/test-in-electron.mjs test/claude-role-launch.test.ts \"--testNamePattern=fails a role launch whose session|same stop as a caller\" >> <scratch>/runs-claude-role-launch.txt 2>&1'" --cwd apps/desktop
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (166.2s)
```

```
agentic mutate apps/desktop/src/main/daemon-client.ts --replace 'if (ended) {' 'if (ended && Date.now() > deadline) {' --replace $'const deadline = Date.now() + timeoutMs;\n  while (Date.now() < deadline) {\n    const found = readDiscovery(runDir);' $'const deadline = Date.now() + timeoutMs + 40_000;\n  while (Date.now() < deadline) {\n    const found = readDiscovery(runDir);' --tests "sh -c 'node scripts/test-in-electron.mjs test/daemon-client.test.ts \"--testNamePattern=rejects at once with the daemon|refuses a daemon that lives\" >> <scratch>/runs-daemon-client.txt 2>&1'" --cwd apps/desktop
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (39.1s)
```

```
agentic mutate apps/desktop/src/daemon/turn-socket.ts --replace 'limit = setTimeout(settle, waitMs);' 'limit = setTimeout(settle, waitMs * 100);' --tests "sh -c 'node scripts/test-in-electron.mjs test/heavy-run-command.test.ts \"--testNamePattern=settles a stage line\" >> <scratch>/runs-heavy-run-command.txt 2>&1'" --cwd apps/desktop
red: the cases failed against the mutation (exit 1) (7.6s)
```

A6's red run is the first mutant of this call, and the second is M22's, M23's and M25's.

```
agentic mutate apps/desktop/src/daemon/hooks.ts --replace '-w ${String(HOOK_WAIT_MS / 1000)}' '-w ${String(HOOK_WAIT_MS / 1000 + 1)}' --replace 'void Promise.allSettled(given).then(() => socket.end());' 'void Promise.allSettled([...given, new Promise(() => {})]).then(() => socket.end());' --tests "sh -c 'node scripts/test-in-electron.mjs test/hooks.test.ts \"--testNamePattern=receives an event through the hook command, with the pane|holds the connection of an event until|holds the hook.s command for the hook.s wait|ignores a payload that is not JSON\" >> <scratch>/runs-hooks.txt 2>&1'" --cwd apps/desktop
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (74.3s)
```

### The phase's runs

The files the listing names for the phase's paths, the case of the citations and the case of a file's size among them:

```
node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/built-app.test.ts apps/desktop/test/chain-run.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/daemon-client.test.ts apps/desktop/test/heavy-run-command.test.ts apps/desktop/test/hooks.test.ts
apps/desktop/test/hooks.test.ts
```

It printed `built-app.test.ts`, `chain-run.test.ts`, `citations.test.ts`, `claude-adapter.test.ts`, `claude-role-launch.test.ts`, `daemon-client.test.ts`, `file-sizes.test.ts`, `heavy-run-command.test.ts` and `hooks.test.ts`, each under `apps/desktop/test`.

```
node scripts/test-in-electron.mjs test/built-app.test.ts test/chain-run.test.ts test/citations.test.ts test/claude-adapter.test.ts test/claude-role-launch.test.ts test/daemon-client.test.ts test/file-sizes.test.ts test/heavy-run-command.test.ts test/hooks.test.ts
  logic, process: 5.8 s across, 19.5 s of files 8 at once, a bound of 2.4 s and 3.4 s above it; the last to start test/chain-run.test.ts at 0.4 s, the longest test/claude-adapter.test.ts, 5.8 s
```

It exited 0 with `Test Files  9 passed (9)` and `Tests  115 passed (115)`.

```
OWLERY_TEST_SLOW=1 OWLERY_CASE_TIMES=<scratch>/slowed-case-times.json node scripts/test-in-electron.mjs test/built-app.test.ts test/chain-run.test.ts test/claude-adapter.test.ts test/claude-role-launch.test.ts test/daemon-client.test.ts test/heavy-run-command.test.ts test/hooks.test.ts
  process: 8.3 s across, 27.3 s of files 8 at once, a bound of 3.4 s and 4.9 s above it; the last to start test/built-app.test.ts at 0.1 s, the longest test/claude-adapter.test.ts, 8.3 s
```

It exited 0 with `Test Files  7 passed (7)` and `Tests  91 passed (91)`, at a 1-minute load of 3.9 at its start. Its `readings` hold one entry for each `bound` member of the phase, M3, M4, M5, M7, M10, M11, M22 and M23, each under the words it had at `7c545e1c`, and none for M1, M6, M8, M9, M12, M21, M24 and M25. Each value stands beside its bound in the table above (A1).

```
pnpm run typecheck
> tsc --noEmit
```

It exited 0.

```
node apps/desktop/scripts/limits.mjs
```

It exited 0 with 222 `clock` lines, against 228 at `7c545e1c`. Its `clock` lines in the phase's files are these, and none stands in the case of M1, M6, M8, M9, M21 or M25 (A3). M12's and M24's readings stay for their lower bounds, through the helpers `refusal` and `runCommand`:

```
clock	apps/desktop/test/chain-run.test.ts:32	const from = performance.now();
clock	apps/desktop/test/chain-run.test.ts:34	const took = performance.now() - from;
clock	apps/desktop/test/claude-adapter.test.ts:361	const at = Date.now();
clock	apps/desktop/test/claude-adapter.test.ts:364	const took = Date.now() - at;
clock	apps/desktop/test/claude-adapter.test.ts:396	const began = Date.now();
clock	apps/desktop/test/claude-adapter.test.ts:399	const at = Date.now();
clock	apps/desktop/test/claude-adapter.test.ts:401	const ended = Date.now();
clock	apps/desktop/test/claude-adapter.test.ts:488	const started = Date.now();
clock	apps/desktop/test/claude-adapter.test.ts:490	const took = Date.now() - started;
clock	apps/desktop/test/claude-role-launch.test.ts:399	const began = Date.now();
clock	apps/desktop/test/claude-role-launch.test.ts:402	const at = Date.now();
clock	apps/desktop/test/claude-role-launch.test.ts:404	const ended = Date.now();
clock	apps/desktop/test/daemon-client.test.ts:47	const started = Date.now();
clock	apps/desktop/test/daemon-client.test.ts:51	return { message: (error as Error).message, ms: Date.now() - started };
clock	apps/desktop/test/daemon-client.test.ts:218	const started = Date.now();
clock	apps/desktop/test/daemon-client.test.ts:220	expect(Date.now() - started).toBeGreaterThanOrEqual(400);
clock	apps/desktop/test/hooks.test.ts:45	const started = Date.now();
clock	apps/desktop/test/hooks.test.ts:52	child.on("close", (status) => resolve({ status, ms: Date.now() - started, output }));
```

`daemon-client.test.ts:218` and `:220` belong to a case of `stopDaemon` that is no member. The phase keeps no keep file, since `frame/plan.md` names no search of the phase's that keeps lines.
