# Review round 2: 1796016629-a-test-file-run-alone-waits-for-the-machines-turn

```iadd
target: 0b006e1d, fixes e29cf0e3..0b006e1d
```

This is the verifying round after the fix pass over round 1. Round 1's record was committed at `e29cf0e3`, so the fix pass is `e29cf0e3..0b006e1d`: commits `1ba84397`, `79b2e4a7`, `855e2b0b` and `0b006e1d`. Outside the records that range is the same as `be834839..0b006e1d`, which the caller named. It changes `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/test/suite-turn.test.ts`, `CLAUDE.md`, and a bullet of `frame/design.md` *The texts*. The caller set the scope on 2026-11-30. This round verifies round 1's two findings at the target and reviews the fix diff for defects it brings. It does not review again what round 1 confirmed and the fix pass left alone, and it raises no finding on the wording of the work item's own records.

Carried from round 1 and not re-derived: where the turn's code lives (`apps/desktop/scripts/suite-turn.mjs#takeTurn`, `#suiteTurn`), the reading of vitest's filter, and round 1's confirmations of the sort, the signal arms of `runVitest`, E2, E3, E5 and the bundle's pin. The fix pass did not touch those units. Re-derived here: every verdict on the fix diff. Round 1's probe was written again from its `## Probes` row and run against the target (row 2 of `## Probes`).

## Findings

None. Each finding of round 1 is answered under `## Confirmations`.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the launcher now does its setup before it takes the turn. At `apps/desktop/scripts/test-in-electron.mjs:136-153`, `main` makes the folder, writes the git home and the stand-in, and computes the environment, `suiteEnvironment` with its `xcrun` among it. Only after that does it await `suiteTurn`. Once `suiteTurn` resolves, nothing synchronous runs before the loop is free again except `stop()` and `spawn` at `:154-155`. So a holder answers a waiter's connection with no wait for its own setup. Round 1's probe, written again and run against the target, measured the line 1 ms after the connection was accepted, against 393 ms at `be834839`. With the `xcrun` that sleeps 3 s on the holder's `PATH`, the waiter said the wait sentence and no E7 sentence, and the two stand-ins for vitest never ran at once over 8 s. The fix pass claimed the new case was red against the old launcher, and this round ran it (executed). It restored `apps/desktop/scripts/test-in-electron.mjs` from `be834839` in the clone and ran "waits for a holder whose own setup takes longer than a line's wait" (`apps/desktop/test/suite-turn.test.ts:428`) alone. It failed at its first `expect` (`:450`), receiving `the whole suite starts without the machine's turn: port 63475 is held by a program that is no run of this suite.` where the wait sentence was due. At the target it passed. The case's failing line is the guard it names, the order of setup and turn.

The signal handling during the wait was read and run. `leaving` (`:138-146`) installs one listener for each of `SIGINT`, `SIGTERM` and `SIGHUP` before the setup. Each listener removes the folder, removes itself and sends the same signal again, so the default action ends the process by that signal. A signal that comes while the setup runs synchronously is handled once the loop runs, at the `await` of `suiteTurn`, and takes the same path. The fix pass claimed "leaves nothing where a waiting run is ended" went red with only the `rmSync` in `leave` removed. This round removed that line in the clone and ran the case alone: it failed at `apps/desktop/test/suite-turn.test.ts:539` on the empty `TMPDIR` (executed). The fix pass's mutant without `process.kill` was not run again here.

The hand-over to `runVitest` was read and run. `stop()` at `:154` removes the three listeners after `suiteTurn` resolves. `suiteTurn` resolves from the `listening` callback, and both `await` continuations run as microtasks before any signal callback can run, so no signal falls between the turn and `stop()`. After `stop()`, a signal reaches only `runVitest`'s listeners, so the folder stands under a running vitest. This round removed `stop()` in the clone and ran "ends vitest before the turn frees, at a signal the launcher reads" alone. It failed at `:493` with `[ 'SIGTERM', +0 ]` where `[ 'SIGTERM', 1 ]` was due, so the pin of `79b2e4a7` holds that guard (executed). Both mutants and the old launcher were undone in the clone, and after the last of them `git status` there showed no tracked change, before the probe ran.

The new and changed cases were read against their group. The new case is H2's case with a holder whose setup is slow. No other case of the file starts a holder whose setup runs longer than a line's wait, so it covers what the group does not. The `TMPDIR` reads at `:493` and `:539` add a guard each to cases of H5 and H7. The test file and `apps/desktop/test/suite-environment.test.ts` passed at the target, 30 cases in 2 files (executed, `## Probes` row 1).

```iadd
confirms: round-1#2
```
What holds: `CLAUDE.md:19` now reads "In a pane, a command `Heavy commands` in `agentory/config.json` names takes its turn on the machine through the runner; a session outside a pane has no runner, and keeps those commands one at a time itself." That is round 1's snippet as written. It agrees with `docs/architecture.md:349`, which names the runner as the program a pane's environment names in `OWLERY_RUN` (read). The second bullet of `frame/design.md` *Data & interfaces*, *The texts* holds the same sentence, so row T2 reads true (read). `git grep -n -F "takes its turn on the machine through the runner" 0b006e1d` printed `CLAUDE.md:19`, `frame/design.md:166` and lines of round 1's record. `git grep -n -F "run one at a time on the machine" 0b006e1d -- . ':(exclude)agentory/threads/'` printed nothing (executed). Both searches are on the fact's words, so they are a sample.

What matched: the module's header at `apps/desktop/scripts/test-in-electron.mjs:5-6` and the comment at `:135` now give the new order, and no other comment in the file states the old one. `git grep -n -F "before anything is made" 0b006e1d` found the old comment's words only in round 1's record and in files of other units (executed). `trail/phases/phase-1.md:13` still records the phase's decision that the turn is taken before the folder is made. That is a record of what phase 1 did at its own commit, and the caller left the records' wording out of this round.

What matched, with no finding: a window that the fix pass did not bring stands at the hand-over. Between `stop()` at `:154` and `runVitest`'s `process.on` calls at `:121-122`, the three signals have their default action, and `spawn` runs in between. A `SIGTERM` sent to the launcher in those milliseconds ends it with vitest already started, which frees the turn under a running vitest. At `be834839` the same window ran from `spawn` to the same `process.on` calls, so the fix did not widen it (read, not probed). Installing `runVitest`'s listeners before `stop()` would close it. A second point, also read and not probed: a terminal interrupt that lands while `writeStandIn` runs the wrapper at `:106` ends that child, so `execFileSync` throws. The launcher then exits 1 with a stack trace and removes its folder, where before the fix it ended quietly by the signal and left its folder.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the documents' leg at the target: `unverified`. This round ran no broad gate, per contract rule 2 | the branch at `0b006e1d` | the orchestrator, at the broad gate |
| `apps/desktop/test/pty.test.ts` at the target. The fix pass said it exited 0 at `855e2b0b`. The caller named only the two process-layer files and round 1's probe, so this round did not run it | `apps/desktop/test/pty.test.ts` | the orchestrator, at the broad gate |
| Whether the new case holds on GitHub's macOS runner. It waits 3 s for the holder's `xcrun` and up to 30 s in each `until` | `apps/desktop/test/suite-turn.test.ts:428` | `check`, at the pull request |
| The rows of round 1's `## Not judged` that the fix pass did not touch: the role session's sandbox and the loopback port, the firewall dialog, a nested `role:run`, and the bundle's rule 2 where no waiting runner stands | round 1's `## Not judged` | the answerers round 1 named |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/suite-turn.test.ts test/suite-environment.test.ts` in `apps/desktop` of a clone at `0b006e1d`, through the caller's lock | exit 0, 30 cases in 2 files, 15.0 s. "waits for a holder whose own setup takes longer than a line's wait" took 3812 ms |
| `node test_tmp_holder_block.mjs` in the round's scratch directory, round 1's probe written again from its row, against the clone at `0b006e1d`, once, through the lock | Part 1: the holder's line came 1 ms after its first accepted connection. Part 2, with an `xcrun` that sleeps 3 s first on the holder's `PATH`: the waiter wrote the wait sentence, `test/pty.test.ts waits for the machine: test/pty.test.ts in` the clone's `apps/desktop` `holds the turn since 16:09:18.` The holder wrote nothing, and the two stand-ins for vitest were never running at once over 8.2 s. Every launcher it started had exited by its end. The 1-minute load average was 6.56 |
| The same launcher with `apps/desktop/scripts/test-in-electron.mjs` restored from `be834839` in the clone, `node scripts/test-in-electron.mjs test/suite-turn.test.ts "--testNamePattern=waits for a holder whose own setup"`, then the file restored to `0b006e1d` | exit 1. The case failed at `apps/desktop/test/suite-turn.test.ts:450` with the E7 sentence where the wait sentence was due. 19 cases skipped |
| The clone's `apps/desktop/scripts/test-in-electron.mjs` with `for (const stop of leaving) stop();` removed, `node scripts/test-in-electron.mjs test/suite-turn.test.ts "--testNamePattern=ends vitest before the turn frees"`, then the line put back | exit 1. The case failed at `:493`: `expected [ 'SIGTERM', +0 ] to deeply equal [ 'SIGTERM', 1 ]` |
| The clone's `apps/desktop/scripts/test-in-electron.mjs` with the `rmSync` in `leave` removed, `node scripts/test-in-electron.mjs test/suite-turn.test.ts "--testNamePattern=leaves nothing where a waiting run is ended"`, then the line put back | exit 1. The case failed at `:539` on the `TMPDIR` that was due empty, at `SIGINT` |
