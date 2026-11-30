# Phase 4: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

## What this phase found

### The frame, judged before the build

The frame was read at `c3e09ffa`. `frame/design.md` *What each cause is*, #477, and *Scope* item 4 hold there. The case is `gate.test.ts` *kills the group where the command has not exited once the wait after the signal is over*, at `:91-104`. `STREAMS_GRACE_MS` is 300 at `src/daemon/gate.ts:26`. `startGate`'s `signal` returns at once once the shell has exited, so no kill reaches a group whose leader is gone (read). One statement does not hold, and the build departs from the frame there.

- **The case of #477 is one of three that rest on `wait` to stand until the kill.** *Scope* item 4 and *Removes* name only `gate.test.ts`'s case. Contract rule 12 asks for the class: each case whose command ignores the stop's signal and keeps its shell standing with the `wait` builtin, so that only the kill can end it. The list was made by `git grep -n -E '(;|&&|\\n) *wait([^a-zA-Z(]|$)' -- test`, with the lines that hold `await` dropped. That search lists each test command that ends in the builtin. At `c3e09ffa` it printed `test/built-app.test.ts:15`, `test/chain-gate.test.ts:54` (`SLEEPS`) and `test/gate.test.ts:81` (executed). Each use of `SLEEPS` was then read, at the lines of `c3e09ffa`: `chain-gate.test.ts:173`, `:195`, `:358`, `:374` and `:539`. The build changes the three that ignore the signal:
  - `gate.test.ts:94`, the case of #477;
  - `chain-gate.test.ts` *keeps what first stopped a command as what ended it …*, whose command was `trap '' TERM; ${SLEEPS}` and which expects `exitCode: null`. Its command is now written out in full, ending in `exec sleep 30`. `SLEEPS` stays, since the case at `:358` needs its shell to run `trap 'exit 0' TERM`;
  - `built-app.test.ts:15`, `endWithHelpers`'s main process, which ignores the request to end and expects the kill at the bound. It now ends in `exec sleep 60`.

  The others stay. `gate.test.ts:81` and `SLEEPS` at `:173`, `:195` and `:539` do not ignore the signal, so the signal itself ends their shell, and they do not need the shell to outlive it. A shell whose `wait` returned before the stop would fail them too, but no run has shown that, the probe below among them. The case at `:358` tests a shell that takes the signal and exits 0, so it needs the shell. The search reads one line at a time, so a command written over several lines of a script does not print. The list is therefore a sample. The scripts of `test/stand-ins.ts` and `chain-run.ts` are where its unread part stands. `frame/design.md` *Scope* item 4 and *Removes* name only the one case, and the orchestrator folds the two others into them.

### The probe of the old command under load

`frame/questions.md` Q3 asks why the shell of the old command exited with 0 before the kill under load. The probe `test_tmp_gate_load.py`, under the crafter's scratch, runs the old command `trap '' TERM; sleep 30 & echo $! > child; echo $$ > shell; wait` as `startGate` runs it. It uses `/bin/sh -c`, a session of its own, `PATH=/usr/bin:/bin` and piped streams. It waits for the two files to hold a line, signals the group with SIGTERM, and signals SIGKILL 200 ms later where the shell still stands. The script `probe-under-load.sh` held the machine's lock and started one `yes > /dev/null` for each of the Mac's 10 cores. After 20 s it ran the probe 200 times in a row, then four probes of 50 runs at once, and it ended the busy processes by their recorded ids. The load read `4.10` before, `8.51` after 20 s, `16.27` after the serial runs and `17.33` after the four at once (executed).

| Runs | Ended by the kill | Exited on its own |
|---|---|---|
| 200, in a row | 200 | 0 |
| 4 × 50, at once | 200 | 0 |

The probe does not reproduce the exit. Q3 is answered by the work as its *Default until answered* cell foresaw: the fixture no longer rests on the builtin, and #477 closes on its *Done when*. Why `wait` returned 0 in the broad gate of #463's work item stays unshown, as `frame/design.md` *Scope* *Out* says. The issue's account gives the case 260 ms, which is less than `STREAMS_GRACE_MS`. So the streams closed with the shell's exit, and the `sleep` it started had ended by then too. That is a reading of the issue's numbers against `gate.ts`, and no run showed it. The orchestrator writes Q3's Status cell.

### What the build settled

- **The group's leader is a `sleep` that ignores the signal.** `exec` replaces the shell after it has written its id, so the id in `shell` is the leader's, and `untilGone` waits for the same process. No builtin stands between the signal and the kill. Judged against `frame/plan.md` *Alternatives considered*, the row of `exec sleep 30`, and against #477's first *Done when*.
- **Each changed command has a comment that says why it ends in `exec`.** The comment names #477, so the next reader sees why `wait` does not stand there.

### The cases, seen red, and the mutations

Each command ran in `apps/desktop` under the machine's lock, at `66ad7418` (executed):

| Break | Command's cases | Verdict, and what failed |
|---|---|---|
| `startGate`'s `stop` sets no kill: `const kill = setTimeout(() => signal("SIGKILL"), …);` replaced by `const kill = undefined;` | `gate.test.ts` *kills the group where the command has not exited …* | red, by the case's 30 s bound at `gate.test.ts:91`: the stop waited for the `sleep` that ignores the signal |
| the same | `chain-gate.test.ts` *keeps what first stopped a command …* | red at `chain-gate.test.ts:383`, the wait for the chain to stop: the gate stayed `working` |
| `endWithHelpers` kills nothing: `for (const pid of left) {` replaced by `for (const pid of left.slice(left.length)) {` | `built-app.test.ts` | red at `built-app.test.ts:24`, "expected [ true, true ] to deeply equal [ false, false ]" |

The first two are red by a bound and not by an assertion of the kill. With the kill removed, the case's `stop` waits for an end that only the `sleep`'s 30 s brings. The case's own expectation `toBeLessThan(1_500)` comes after that wait. Each run was followed by a check that no `sleep 30` or `sleep 60` was left running: `ps -ax` printed none, and `git status --short` printed nothing (executed).

### The runs of the phase

- The three changed files, under the unit layers' command: `node scripts/test-in-electron.mjs test/gate.test.ts test/chain-gate.test.ts test/built-app.test.ts`, under the lock, on the tree `66ad7418` commits. 39 cases passed: 18 of `gate.test.ts`, 20 of `chain-gate.test.ts` and 1 of `built-app.test.ts`. The load was `10.39` before and `8.37` after (executed). No test file reads the three, since `test-times.test.ts` writes `gate.test.ts`'s name only into its fixtures (`git grep -n 'gate.test' -- apps/desktop/test apps/desktop/scripts`, executed). The phase changes no source, so no other file's result can move.
- The case of #477 under load, with the new command: `case-under-load.sh`, under the crafter's scratch, held the lock, started one `yes` for each core, and ran the case alone 20 times with `node scripts/test-in-electron.mjs test/gate.test.ts -t 'kills the group where the command has not exited'`. 20 runs, 0 failed. The load read `4.12` before, `8.66` after 20 s and `17.44` after the last run (executed).
- The three files typechecked with `tsc --noEmit` and the compiler options of `apps/desktop/tsconfig.json` on the command line: exit 0 (executed).
