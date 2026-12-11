# Phase 4: 1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed

## What this phase found

The phase was built on the frame as `bcfe66c6` leaves it, with the correction rows of `frame/plan.md` *Judgments of the run* committed at `89b7c6d2` and `45062b68`. The first says the clock a `bound` member's bound is read against starts no later than the other side's interval, before the call that starts the other side. The members' code is at `76f821f7` and the version move at `8bef3943`. The commands below were run from the top of the repository or, where `--cwd apps/desktop`, `cd apps/desktop` or `node scripts/…` stands, in `apps/desktop`. `<scratch>` stands for the phase's scratch folder, which no record names.

### Where the frame holds, and where it does not

The frame holds for M13 to M16 and M31 as their rows state them. **M2 is a departure.** Its row is a `state`: the time goes and the ledger's entry `failed` with `stopped: "daemon"` holds the fact. The build removed the time first, committed that as `ba34a357`, and ran the change of the code under test that waits the other side's interval. The change made the gate's signal one that ends nothing, so the close waited for the command's own end after its sleep of 30 s. The case's body passed, with the entry unchanged, since `stopGate` records the daemon as the stopper before any signal is sent. Only the file's `afterEach` failed, at its hook limit of 10 s, which names no state of the case:

```
agentic mutate apps/desktop/src/daemon/gate.ts --replace 'process.kill(-child.pid, name);' 'process.kill(-child.pid, "SIGCONT");' --timeout 400 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-gate.test.ts \"--testNamePattern=ends a running command where the daemon closes\" >> <scratch>/runs-gate.txt 2>&1'"
red: the cases failed against the mutation (exit 1) (47.0s)
```

The failing line was `Error: Hook timed out in 10000ms.` at `chain-gate.test.ts:25`, the `afterEach`. Scenario A2 asks the case to fail where the code waits its other side's interval, by a failure that names what it read, and `frame/plan.md` *Alternatives considered* has such a member keep its time as a `bound` of *Scope* item 2. So M2 is a `bound`: the case names the child's sleep once, `SLEEP_MS`, and `SLEEPS` reads it. The span from before the chain starts to the close's end stands under `SLEEP_MS`. The gate's command starts with the chain, so the clock starts before `startChain`. The reading keeps its words and its own span, the close alone, as H2 keeps them. The ledger's entry stays asserted, as it stood. The orchestrator writes this as a correction row of M2's outcome cell and of *Removes*, which holds M2's row.

**M14's and M2's clocks start before the call that starts the other side**, as the correction row of `89b7c6d2` asks. M14's hanging `gh` sleeps from the press, so its clock `pressed` is read before the case sends `openPullRequest`. M2's clock is read before `startChain`. M15's clock `sent` stood before the send of the removal, which starts `END_WAIT_MS`'s timer. M16's `from` stood before `d.close()`, which starts the close's wait. M31's `sentAt` stood before the send that starts the hook's wait. M13's `before` stood before `d.close()`. M13's other side is `gh`'s own sleep of 60 s, which starts at the send and so before the clock, and the bound of 5000 ms the case keeps is the wait the app gives a daemon to stop, which is under 60 s by more than any start's cost. So the clock for M13 needs no move.

By the test of G4, each `bound` member's bound holds. For M2 and M14 the span adds the part before the call to the reading. M14's start is the 56 ms of phase 1's estimate of a process's start. M2's span before the close is the case's own time up to it, 919 ms for the whole case in the phase's run and 4204 ms in the slowed run, which the room multiplies below:

| Member | Waited on purpose | Largest reading | Interval + 8.57 × the excess | Bound |
|---|---|---|---|---|
| M2 | none | 7 ms, and 919 ms for the case's span before it | 8 s | `SLEEP_MS`, 30 000 ms |
| M13 | none | 2 ms | 17 ms | 5000 ms, the app's wait for a daemon to stop |
| M14 | none | 4 ms, and 56 ms for the start | 514 ms | `HANG_MS`, 30 000 ms |
| M15 | none | 30 ms | 257 ms | `END_WAIT_MS`, 3000 ms |
| M16 | 500 ms, the close's wait | 591 ms | 1280 ms | `WAIT_MS + COMMIT_END_GRACE_MS`, 2500 ms |
| M31 | 500 ms, the snapshot's bound | 543 ms | 868 ms | `HOOK_WAIT_MS`, 2000 ms |

### The choices taken from `left to the build` rows

- **The name of a stand-in's sleep, and of a wait a case hands the product.** `chain-run.ts` exports `HANG_MS`, 30 000 ms, which holds the sleep of the stand-in `gh`'s call that `hangs`, and M14's bound reads it. The file-local `HANG_MS` of `claude-adapter.test.ts` is another name of another stand-in. The call that is `stubborn` keeps its own sleep, since no bound reads it. `chain-gate.test.ts` names the child's sleep of `SLEEPS` as `SLEEP_MS`, inside the `describe`, and the command is built from it. No case hands the product a wait of its own in this phase.
- **The change of the code under test that showed each `bound` member red, and the state of M2 that stayed green.** Each stands in the `Grounds` cell below, with the failing line its run printed. Each run went through `agentic mutate`, which wrote the change, ran the cases and put the file back from its own copy.
- **The further places that stated a member's bound or cited its reading.** The comments beside M2, M14 and M15 now name the interval each bound reads. The sentence "does not wait the thirty seconds it would sleep" of M14 and "does not wait out the three seconds a process is given" of M15 no longer give a number. After the edits, `git grep -n -i` for `thirty seconds`, `three seconds`, `5_000` and `10_000` in the phase's files printed no line. The search is a sample of the places that state a bound in other words.
- **The version moved in a commit before `changelog.md`'s.** `8bef3943` holds the move and the last member's code, and `d4dd8702` adds `changelog.md`. The rule that the commit adding the fragment carries the move is `frame/plan.md` *Operational impact*'s, and no commit may be amended (`skills/implement/SKILL.md` *A work item's branch is never rewritten, and a correction is a new commit*), so the move stands one commit before the fragment's.

### The members' rows (H1)

| Member | Outcome | Before | After | Grounds |
|---|---|---|---|---|
| M2 `chain-gate.test.ts` | `bound` | under 5000 ms from a clock read before `d.close()`; the ledger's entry `failed` with `stopped: "daemon"` | under `SLEEP_MS` from a clock read before `startChain`; the same entry | `SLEEP_MS`, the child's sleep, which the command waits on. The gate's signal was made one that ends nothing. The case then failed `AssertionError: expected 30272 to be less than 30000` at `chain-gate.test.ts:518`, the bound. The state did not turn red (the departure above). Slowed reading 1 ms |
| M13 `daemon-creation-issues.test.ts` | `bound` | under 5000 ms | as it stands | The wait of 5000 ms the app gives a daemon to stop, which the case's comment names. The close's signal was delayed by 6000 ms. The case then failed `AssertionError: expected 6006 to be less than 5000` at `daemon-creation-issues.test.ts:75`, the bound. A delay of 31 000 ms failed it the same, `expected 31006 to be less than 5000`. Slowed reading 0 ms |
| M14 `daemon-open-pull-request.test.ts` | `bound` | under 10 000 ms from a clock read after the press | under `HANG_MS` from a clock read before the press | `HANG_MS`, the hanging `gh`'s sleep. The close's signal was delayed by 31 000 ms. The case then failed `AssertionError: expected 30471 to be less than 30000` at `daemon-open-pull-request.test.ts:229`, the bound. The delay of 6000 ms left it green, as a close under the sleep should. Slowed reading 0 ms |
| M15 `daemon-repositories-panes.test.ts` | `bound` | under 2000 ms | under `END_WAIT_MS` | `END_WAIT_MS`, which `src/daemon/daemon-panes.ts` exports and the removal waits where the case names no `endWaitMs`. The removal's wait for the pane's exit was made the wait's timer alone. The case then failed `AssertionError: expected 3013 to be less than 3000` at `daemon-repositories-panes.test.ts:59`, the bound. Slowed reading 44 ms |
| M16 `daemon-word.test.ts` | `bound` | at least the wait, under the wait and `COMMIT_END_GRACE_MS` | as it stands | `WAIT_MS + COMMIT_END_GRACE_MS`, the SIGKILL after the grace. The commit's SIGTERM was made one that ends nothing. The case then failed `AssertionError: expected 2527 to be less than 2500` at `daemon-word.test.ts:488`, the bound. Slowed reading 547 ms |
| M31 `turn-bounds-path.test.ts` | `bound` | under `HOOK_WAIT_MS` | as it stands | `HOOK_WAIT_MS`, the relay's own wait. The snapshot's bound was made a timer that never fires. The case then failed `AssertionError: expected 2036 to be less than 2000` at `turn-bounds-path.test.ts:249`, the bound. Slowed reading 574 ms |

The red runs, each as typed, then the last line it printed. Each run's test output went to a file of `<scratch>`, from which the failing lines above are quoted. The line numbers are those of `76f821f7`, and `8bef3943` and `d4dd8702` move none of them. M2's run was typed at `76f821f7`, after the run above that had the case at `ba34a357`.

```
agentic mutate apps/desktop/src/daemon/gate.ts --replace 'process.kill(-child.pid, name);' 'process.kill(-child.pid, "SIGCONT");' --timeout 400 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-gate.test.ts \"--testNamePattern=ends a running command where the daemon closes\" >> <scratch>/runs-gate.txt 2>&1'"
red: the cases failed against the mutation (exit 1) (37.1s)
```

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace 'this.ending.abort();' 'setTimeout(() => this.ending.abort(), 6000);' --replace 'this.ending.abort();' 'setTimeout(() => this.ending.abort(), 31000);' --timeout 400 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-creation-issues.test.ts test/daemon-open-pull-request.test.ts \"--testNamePattern=ends at its close a creation|runs one press of a work item at a time\" >> <scratch>/runs-ending.txt 2>&1'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (48.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace 'await Promise.race([Promise.all([...panes.map((session) => session.exited), ...stops]), waited]);' 'await waited;' --timeout 400 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-repositories-panes.test.ts \"--testNamePattern=removes a repository whose work item has a running pane\" >> <scratch>/runs-panes.txt 2>&1'"
red: the cases failed against the mutation (exit 1) (6.5s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-stands.ts --replace 'signal("SIGTERM");' 'signal("SIGCONT");' --timeout 400 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-word.test.ts \"--testNamePattern=ends at its close a commit under way whose .pre-commit. hook never ends\" >> <scratch>/runs-word.txt 2>&1'"
red: the cases failed against the mutation (exit 1) (8.5s)
```

```
agentic mutate apps/desktop/src/daemon/turn-bounds.ts --replace 'timer = setTimeout(() => {' 'timer = setTimeout(() => { if (boundMs > 0) return;' --timeout 400 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/turn-bounds-path.test.ts \"--testNamePattern=lets the prompt.s relay go at the snapshot\" >> <scratch>/runs-turn.txt 2>&1'"
red: the cases failed against the mutation (exit 1) (5.5s)
```

M13's first mutant stopped the case at its bound alone and left M14, whose bound is 30 000 ms, green, and the second failed both.

### The phase's runs

The files the listing names for the phase's paths, with the helper `chain-run.ts` among the paths:

```
node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-run.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/daemon-repositories-panes.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/turn-bounds-path.test.ts
apps/desktop/test/turn-bounds-path.test.ts
```

It printed 57 files, from `build-stages.test.ts` to `turn-bounds-path.test.ts`, the six files of the phase and `citations.test.ts` and `file-sizes.test.ts` among them. The listing for `apps/desktop/package.json` and the workflow printed every test file that reads them, so the phase ran `records-place-workflow.test.ts` beside the 57 (A7):

```
node scripts/test-in-electron.mjs <the 57 files> test/records-place-workflow.test.ts
  logic, process, daemon, pty: 108.2 s across, 828.7 s of files 8 at once, a bound of 103.6 s and 4.6 s above it; the last to start test/daemon-merge-pull-request-pane.test.ts at 102.6 s, the longest test/chain-judgments.test.ts, 92.0 s
```

It ran on the tree `d4dd8702` holds and exited 0 with `Test Files  58 passed (58)` and `Tests  501 passed (501)`. The run printed `past its budget` for `chain-judgments.test.ts` and `chain-pull-request.test.ts`, which the phase did not change.

```
OWLERY_TEST_SLOW=1 OWLERY_CASE_TIMES=<scratch>/slowed-case-times.json node scripts/test-in-electron.mjs test/chain-gate.test.ts test/daemon-creation-issues.test.ts test/daemon-open-pull-request.test.ts test/daemon-repositories-panes.test.ts test/daemon-word.test.ts test/turn-bounds-path.test.ts
  daemon, pty: 168.8 s across, 299.8 s of files 8 at once, a bound of 37.5 s and 131.3 s above it; the last to start test/daemon-repositories-panes.test.ts at 0.1 s, the longest test/chain-gate.test.ts, 168.8 s
```

It ran on the tree `d4dd8702` holds and exited 0 with `Test Files  6 passed (6)` and `Tests  85 passed (85)`. The run printed `past its budget` for `chain-gate.test.ts`, 168.8 s of the daemon layer's 60 s, in a run that slows every case. Its `readings` hold one entry for each of the six members, each under the words it had at `7c545e1c`; each value stands beside its bound in the tables above (A1).

```
pnpm run typecheck
> tsc --noEmit
```

It ran on the tree `d4dd8702` holds and exited 0.

```
node apps/desktop/scripts/limits.mjs
```

It exited 0 at `d4dd8702` with 211 `clock` lines, against 209 after phase 3. The two more are M2's and M14's second clocks. Its `clock` lines in the phase's files are:

```
clock	apps/desktop/test/chain-gate.test.ts:510	const started = Date.now();
clock	apps/desktop/test/chain-gate.test.ts:514	const closing = Date.now();
clock	apps/desktop/test/chain-gate.test.ts:516	const ended = Date.now();
clock	apps/desktop/test/daemon-creation-issues.test.ts:70	const before = Date.now();
clock	apps/desktop/test/daemon-creation-issues.test.ts:73	const took = Date.now() - before;
clock	apps/desktop/test/daemon-open-pull-request.test.ts:221	const pressed = Date.now();
clock	apps/desktop/test/daemon-open-pull-request.test.ts:224	const closing = Date.now();
clock	apps/desktop/test/daemon-open-pull-request.test.ts:227	const ended = Date.now();
clock	apps/desktop/test/daemon-repositories-panes.test.ts:53	const sent = Date.now();
clock	apps/desktop/test/daemon-repositories-panes.test.ts:57	const took = Date.now() - sent;
clock	apps/desktop/test/daemon-word.test.ts:482	const from = Date.now();
clock	apps/desktop/test/daemon-word.test.ts:484	const took = Date.now() - from;
clock	apps/desktop/test/turn-bounds-path.test.ts:162	const sentAt = Date.now();
clock	apps/desktop/test/turn-bounds-path.test.ts:166	expect(Date.now() - sentAt).toBeGreaterThanOrEqual(HOOK_WAIT_MS - 200);
clock	apps/desktop/test/turn-bounds-path.test.ts:242	const sentAt = Date.now();
clock	apps/desktop/test/turn-bounds-path.test.ts:247	const took = Date.now() - sentAt;
```

`turn-bounds-path.test.ts:162` and `:166` belong to a case whose lower bound no row names. Each of the six members keeps a clock, since each is a `bound` in the end, and A3 asks it of no member of this phase.

```
OWLERY_BACKGROUND=1 pnpm run test:app
  app: 105.3 s across, 510.3 s of files 6 at once, a bound of 85.1 s and 20.3 s above it; the last to start test/memory.test.ts at 74.3 s, the longest test/built-app-navigation.test.ts, 35.1 s
```

It ran in `apps/desktop` on the tree `d4dd8702` holds, since the phase changes `apps/desktop/package.json`, and exited 0 with `Test Files  39 passed | 5 skipped (44)` and `Tests  274 passed | 11 skipped (285)`.

The phase keeps no keep file, since `frame/plan.md` names no search of the phase's that keeps lines.
