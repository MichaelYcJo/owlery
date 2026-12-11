# Phase 3: 1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed

## What this phase found

The phase was built on the frame as `bcfe66c6` leaves it, with the correction row of `frame/plan.md` *Judgments of the run* committed at `89b7c6d2`. That row says the clock a `bound` member's bound is read against starts no later than the other side's interval, before the call that starts the other side. The members' code is at `b2c03ff0`, and `63401158` corrects one comment of M40's case. The commands below were run from the top of the repository or, where `--cwd apps/desktop` or `node scripts/…` stands, in `apps/desktop`. `<scratch>` stands for the phase's scratch folder, which no record names.

### Where the frame holds, and where it does not

The frame holds for each member of the phase as its row and the correction row state it, with one gap at M35. Each `bound` member's clock starts before the call that starts its other side's interval:

- M35's clock is read before `repositoryOfSync`, which starts the read's wait.
- M36's and M42's clocks are read before the abort, which sends SIGTERM and starts the grace's timer.
- M38's and M39's clock is read in the helper `timed` of `worktree-stands.test.ts`. At `8ec0860d`, `timed` was handed a promise, so `commitPaths` was called before the clock was read. The limit's timer starts later, in `commitRunner`, after `commitPaths` awaits `whyNoCommit`, so the clock still started before the interval. That order depends on the code under test. `timed` is now handed a function and reads the clock before it calls it, so the clock starts before the call. This holds the correction row by the case's own text. Each caller of `timed` changed with it. The reading keeps its words, as H2 keeps them.

**M35's row is a gap of the frame.** The row bounds the reading "under twice the wait". The wait is `START_READ_MS` of `src/daemon/worktree-repository.ts`, 2000 ms, which the module does not export. *Scope* item 2 has the case read a product's interval from its exported constant. *Scope* item 6 keeps every file under `apps/desktop/src` out of the change. The build filled the gap as the frame's *Out* fills it for M13: the case names the wait once, `READ_WAIT_MS`, 2000, beside a comment that names `START_READ_MS` and says the module does not export it. The upper bound reads `2 * READ_WAIT_MS`. The lower bound stood as 1900 and now reads `READ_WAIT_MS - 100`, the same value, so the two bounds cannot part. The stand-in git sleeps 6 s, past twice the wait, so a read that gave each of its two commands the whole wait ends at that wait's second end and not at the sleep. The proofer reads the result.

By the test of G4, each `bound` member's bound holds. Each row uses the interval waited on purpose and the largest reading of *Scope* item 1 on either machine. For M38 and M39, the span now also holds the part of `commitPaths` that runs before its first await. Phase 1's record takes 56 ms as the estimate of a process's start, and this record adds the same to their largest readings:

| Member | Waited on purpose | Largest reading | Interval + 8.57 × the excess | Bound |
|---|---|---|---|---|
| M35 | 2000 ms, the read's wait | 2008 ms | 2069 ms | `2 * READ_WAIT_MS`, 4000 ms |
| M36 | none | 2 ms | 17 ms | `SNAPSHOT_END_GRACE_MS`, 2000 ms |
| M38 | 2000 ms, the limit | 2062 ms, and 56 ms for the start | 3011 ms | `LIMIT_MS + COMMIT_END_GRACE_MS`, 4000 ms |
| M39 | 2000 ms, the limit | 2039 ms, and 56 ms for the start | 2814 ms | `LIMIT_MS + COMMIT_END_GRACE_MS`, 4000 ms |
| M42 | none | 47 ms | 403 ms | `COMMIT_END_GRACE_MS`, 2000 ms |

### The choices taken from `left to the build` rows

- **The name of a wait a case hands the product, or reads of it.** The phase's state members hand no wait that a bound reads. The waits of M32 to M34, `waitMs` and `5000`, stand as they were. M35's name is the gap above.
- **The change of the code under test that showed each `state` member red** stands in each member's `Grounds` cell of the table below, with the failing line its run printed. Each run went through `agentic mutate`, which wrote the change, ran the cases and put the file back from its own copy. No member's state failed to turn red. Where the other side is a sleep past the layer's case limit of 60 s, the case was cut at that limit, as A9 states. These are M32, M37 and M41.
- **M33 and M34 share a case, and no single change of `src/daemon/worktree-bases.ts` that waits the wait lets a fetch settle.** A fetch whose git has exited is not given up, and the give-up settles only at git's exit. Each of their red runs therefore replaced the end of a fetch that git exited with a settle at the wait, with the give-up's words. M33's change ends every such fetch at the wait. M34's change ends only a fetch whose git exited with an error at the wait, so the first fetch of the case passes and the second is the one that fails.
- **M41 no longer calls `timed`.** Its case reads the commit's words from the call's rejection directly, so no clock is read for it. M40 keeps `timed`, since its lower bound reads the time.
- **The further places that stated a member's bound or cited its reading.** The comment at the end of M32's case said the case limit is past "the time each attempt is allowed, twice its wait", and now says it is past the three waits. The comments beside M32, M33, M34, M35, M37, M40 and M41 now name what a wrong side would show, in place of the time that went. `63401158` corrects M40's comment after its red run. The comment first said a commit no SIGKILL reached would never settle. The run showed git exiting at SIGTERM and the hook still running, so the comment now says that. No case's title changed. After the edits, `git grep -n -F` outside the work item's directory printed no line. It searched for the words of each reading that went. `2500` and `3000` in the phase's files printed none either. The search is a sample of the places that state a bound in other words.

### The members' rows (H1)

| Member | Outcome | Before | After | Grounds |
|---|---|---|---|---|
| M32 `worktree-bases.test.ts` | `state` | each attempt's answer names the wait, no lock stands, the process git started has ended; each attempt's time under twice its wait | the same answers, locks and end; no clock | A fetch that went on to the transport's own end, after the stand-in's sleep of 60 s, does not answer within the case limit. The give-up's signal was made one that ends nothing. The case was cut at the limit, `Error: Test timed out in 60000ms.`, at the case's line `worktree-bases.test.ts:166` (A9) |
| M33 `worktree-bases.test.ts` | `state` | the answer is `fetched` with no failure; the process left behind still runs; the time under 2500 ms | the same answer and process; no clock | A fetch that waited for the pipe would be given up at the wait of 5000 ms. With a fetch whose git exited made to settle at the wait with the give-up's words, the case failed at `worktree-bases.test.ts:193`, the answer, with `-   "failure": null,` `-   "fetch": "fetched",` against `+   "failure": "origin did not answer in 5 seconds",` `+   "fetch": "kept",` |
| M34 `worktree-bases.test.ts` | `state` | the failure is git's own words; each process left behind still runs; the time under 2500 ms | the same failure and processes; no clock | As M33, for a git that exited with an error. With only such a fetch made to settle at the wait, the case failed at `worktree-bases.test.ts:199`, the answer, with git's `does not appear to be a git repository` expected and `+   "failure": "origin did not answer in 5 seconds",` received |
| M35 `worktree-repository.test.ts` | `bound` | at least 1900 ms, under 3000 ms | at least `READ_WAIT_MS - 100`, under `2 * READ_WAIT_MS` | Twice the product's wait, `START_READ_MS`, named in the case (the gap above). Each of the read's two commands was given the whole wait. The case then failed `AssertionError: expected 4006 to be less than 4000` at `worktree-repository.test.ts:110`, the bound. Slowed reading 2002 ms |
| M36 `worktree-snapshot.test.ts` | `bound` | under `SNAPSHOT_END_GRACE_MS` | as it stands | `SNAPSHOT_END_GRACE_MS`, the SIGKILL after the grace. The abort's SIGTERM was made one that ends nothing. The case then failed `AssertionError: expected 2004 to be less than 2000` at `worktree-snapshot.test.ts:165`, the bound. Slowed reading 1 ms |
| M37 `worktree-snapshot.test.ts` | `state` | at least the grace less 100 and under the grace and 2000 ms; the filter in git's group ended; the process out of the group still runs | at least the grace less 100; the filter in git's group ended; the process out of the group still runs | A snapshot that waited for the pipe would wait for the process out of the group, which sleeps 600 s. With the refusal at the SIGKILL removed where git has exited, the case was cut at the limit, `Error: Test timed out in 60000ms.`, at the case's line `worktree-snapshot.test.ts:193` (A9) |
| M38 `worktree-stands.test.ts` | `bound` | at least `leastSpan(LIMIT_MS)`, under `LIMIT_MS + COMMIT_END_GRACE_MS`, from a clock read after the call | the same bounds, from a clock read before the call | `LIMIT_MS + COMMIT_END_GRACE_MS`, the SIGKILL after the grace. The limit's SIGTERM was made one that ends nothing. The case then failed `AssertionError: expected 4046 to be less than 4000` at `worktree-stands.test.ts:146`, the bound. Slowed reading 2110 ms |
| M39 `worktree-stands.test.ts` | `bound` | under `LIMIT_MS + COMMIT_END_GRACE_MS`, from a clock read after the call | the same bound, from a clock read before the call | As M38, for `git add`. With the SIGTERM made one that ends nothing for `git add` alone, the case failed `AssertionError: expected 4031 to be less than 4000` at `worktree-stands.test.ts:161`, the bound. Slowed reading 2091 ms |
| M40 `worktree-stands.test.ts` | `state` | the commit settles with its words; at least the two timers, under them and 3000 ms; the hook's process is gone | the commit settles with its words; at least the two timers; the hook's process is gone | Git exits at SIGTERM, and the hook ignores it, so only the SIGKILL to the group ends the hook. With the SIGKILL made a signal that ends nothing, the case failed at `worktree-stands.test.ts:178`, the wait for the hook's end, `Error: timed out after 30000 ms waiting for the end of the programs' processes; the last value read was [62605]` |
| M41 `worktree-stands.test.ts` | `state` | the commit's words; the time under the two timers and 3000 ms; the process that holds the pipe still runs | the commit's words; the process that holds the pipe still runs; no clock | A commit that waited for the pipe would settle only after the holder's sleep of 60 s. With the settle at the SIGKILL removed where git has exited, the case was cut at the limit, `Error: Test timed out in 60000ms.`, at the case's line `worktree-stands.test.ts:184` (A9) |
| M42 `worktree-stands.test.ts` | `bound` | under `COMMIT_END_GRACE_MS` | as it stands | `COMMIT_END_GRACE_MS`, the SIGKILL after the grace. In M38's run, with the SIGTERM made one that ends nothing, the case failed `AssertionError: expected 2019 to be less than 2000` at `worktree-stands.test.ts:227`, the bound. Slowed reading 102 ms |

The red runs, each as typed, then the last line it printed. Each run's test output went to a file of `<scratch>`, from which the failing lines above are quoted. The line numbers are those of `b2c03ff0`, and `63401158` moves none.

```
agentic mutate apps/desktop/src/daemon/worktree-bases.ts --replace 'process.kill(-child.pid, "SIGTERM");' 'process.kill(-child.pid, "SIGCONT");' --replace 'else grace = setTimeout(() => settleExit(code), FETCH_PRINTED_GRACE_MS);' 'else setTimeout(() => settle(`${remote} did not answer in ${String(waitMs / 1000)} seconds`), waitMs);' --replace 'else grace = setTimeout(() => settleExit(code), FETCH_PRINTED_GRACE_MS);' 'else if (code === 0) grace = setTimeout(() => settleExit(code), FETCH_PRINTED_GRACE_MS); else setTimeout(() => settle(`${remote} did not answer in ${String(waitMs / 1000)} seconds`), waitMs);' --tests "sh -c 'node scripts/test-in-electron.mjs test/worktree-bases.test.ts \"--testNamePattern=gives up a remote that does not answer|ends a fetch once git has exited\" >> <scratch>/runs-bases.txt 2>&1'" --cwd apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (82.1s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-repository.ts --replace 'timeout: Math.max(1, until - Date.now())' 'timeout: START_READ_MS' --tests "sh -c 'node scripts/test-in-electron.mjs test/worktree-repository.test.ts \"--testNamePattern=waits two seconds in all\" >> <scratch>/runs-repository.txt 2>&1'" --cwd apps/desktop
red: the cases failed against the mutation (exit 1) (7.9s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-snapshot.ts --replace 'signal("SIGTERM");' 'signal("SIGCONT");' --replace 'if (exited) settle();' 'if (exited) void 0;' --tests "sh -c 'node scripts/test-in-electron.mjs test/worktree-snapshot.test.ts \"--testNamePattern=a clean filter that does not end and the process it started among them, at SIGTERM|refuses once git exited where a process git started out of\" >> <scratch>/runs-snapshot.txt 2>&1'" --cwd apps/desktop
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (70.3s)
```

The first mutant of the call below is M38's and M42's, the second M39's, the third M40's and the fourth M41's. The first also failed M40's and M41's cases at their status, `expected [ 'A  a.md' ] to deeply equal [ '?? a.md' ]`, which no row of H1 reads.

```
agentic mutate apps/desktop/src/daemon/worktree-stands.ts --replace 'signal("SIGTERM");' 'signal("SIGCONT");' --replace 'signal("SIGTERM");' 'signal(args[0] === "add" ? "SIGCONT" : "SIGTERM");' --replace 'signal("SIGKILL");' 'signal("SIGCONT");' --replace 'if (exited) settle();' 'if (exited) void 0;' --timeout 400 --tests "sh -c 'node scripts/test-in-electron.mjs test/worktree-stands.test.ts \"--testNamePattern=ends a commit whose pre-commit hook never ends at the limit|ends a commit whose pre-commit hook ignores SIGTERM|ends a commit whose pipe a process in a session|ends the commit under way where the caller\" >> <scratch>/runs-stands.txt 2>&1'" --cwd apps/desktop
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (156.5s)
```

### The phase's runs

These are the files the listing names for the phase's paths, with the case of the citations and the case of a file's size among them:

```
node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/worktree-bases.test.ts apps/desktop/test/worktree-repository.test.ts apps/desktop/test/worktree-snapshot.test.ts apps/desktop/test/worktree-stands.test.ts
apps/desktop/test/worktree-stands.test.ts
```

It printed `citations.test.ts`, `file-sizes.test.ts`, `worktree-bases.test.ts`, `worktree-repository.test.ts`, `worktree-snapshot.test.ts` and `worktree-stands.test.ts`, each under `apps/desktop/test`.

The run below ran on the tree `b2c03ff0` holds, before that commit was made and with no edit between:

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/worktree-bases.test.ts test/worktree-repository.test.ts test/worktree-snapshot.test.ts test/worktree-stands.test.ts
  logic, process: 15.7 s across, 30.6 s of files 8 at once, a bound of 3.8 s and 11.9 s above it; the last to start test/worktree-stands.test.ts at 0.1 s, the longest test/worktree-stands.test.ts, 15.7 s
```

It exited 0 with `Test Files  6 passed (6)` and `Tests  72 passed (72)`. After `63401158` changed a comment of `worktree-stands.test.ts`, that file and the case of the citations ran once more, and the case of a file's size ran alone:

```
node scripts/test-in-electron.mjs test/citations.test.ts test/worktree-stands.test.ts
  logic, process: 15.8 s across, 16.3 s of files 8 at once, a bound of 2.0 s and 13.8 s above it; the last to start test/worktree-stands.test.ts at 0.1 s, the longest test/worktree-stands.test.ts, 15.8 s
```

It exited 0 with `Tests  29 passed (29)`. `node scripts/test-in-electron.mjs test/file-sizes.test.ts` exited 0 with `Tests  9 passed (9)`.

```
OWLERY_TEST_SLOW=1 OWLERY_CASE_TIMES=<scratch>/slowed-case-times.json node scripts/test-in-electron.mjs test/worktree-bases.test.ts test/worktree-repository.test.ts test/worktree-snapshot.test.ts test/worktree-stands.test.ts
  process: 18.2 s across, 37.8 s of files 8 at once, a bound of 4.7 s and 13.5 s above it; the last to start test/worktree-stands.test.ts at 0.1 s, the longest test/worktree-stands.test.ts, 18.2 s
```

It ran on the tree `63401158` holds, before that commit was made, and exited 0 with `Test Files  4 passed (4)` and `Tests  48 passed (48)`. The machine's 1-minute load was 3.79 at its start. Its `readings` hold one entry for each `bound` member of the phase, M35, M36, M38, M39 and M42, each under the words it had at `7c545e1c`. They hold none for M32, M33, M34, M37, M40 and M41. Each value stands beside its bound in the table above (A1).

```
pnpm run typecheck
> tsc --noEmit
```

It ran on the tree `b2c03ff0` holds and at `63401158`, and exited 0 both times.

```
node apps/desktop/scripts/limits.mjs
```

It exited 0 at `63401158` with 209 `clock` lines, against 215 after phase 2. Its `clock` lines in the phase's files are listed below. None stands in the case of M32, M33, M34 or M41 (A3). `worktree-bases.test.ts:123` and `:130` belong to a case of a fetch's `since` that is no member. `worktree-snapshot.test.ts:186` and `:189` belong to a case whose lower bound no row names. M37 keeps its reading for its lower bound at `:198` and `:202`. M40 keeps it through `timed`, at `worktree-stands.test.ts:128` and `:133`:

```
clock	apps/desktop/test/worktree-bases.test.ts:123	const began = Math.floor(Date.now() / 1000) * 1000;
clock	apps/desktop/test/worktree-bases.test.ts:130	expect(kept.since).toBeLessThanOrEqual(Date.now());
clock	apps/desktop/test/worktree-repository.test.ts:98	const began = Date.now();
clock	apps/desktop/test/worktree-repository.test.ts:105	const waited = Date.now() - began;
clock	apps/desktop/test/worktree-snapshot.test.ts:159	const abortedAt = Date.now();
clock	apps/desktop/test/worktree-snapshot.test.ts:163	const took = Date.now() - abortedAt;
clock	apps/desktop/test/worktree-snapshot.test.ts:186	const abortedAt = Date.now();
clock	apps/desktop/test/worktree-snapshot.test.ts:189	expect(Date.now() - abortedAt).toBeGreaterThanOrEqual(SNAPSHOT_END_GRACE_MS - 100);
clock	apps/desktop/test/worktree-snapshot.test.ts:198	const abortedAt = Date.now();
clock	apps/desktop/test/worktree-snapshot.test.ts:202	expect(Date.now() - abortedAt).toBeGreaterThanOrEqual(SNAPSHOT_END_GRACE_MS - 100);
clock	apps/desktop/test/worktree-stands.test.ts:128	const from = Date.now();
clock	apps/desktop/test/worktree-stands.test.ts:133	return { took: Date.now() - from, said };
clock	apps/desktop/test/worktree-stands.test.ts:222	const endedAt = Date.now();
clock	apps/desktop/test/worktree-stands.test.ts:225	const took = Date.now() - endedAt;
```

The phase keeps no keep file, since `frame/plan.md` names no search of the phase's that keeps lines.
