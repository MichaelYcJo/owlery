# Review round 2: 1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed

```iadd
target: e4f18109, fixes 25651628..e4f18109
```

This round is a verifying round. It read round 1's record first, then issue #1166 with `gh issue view 1166`, `routing.md`, and the diff `25651628..e4f18109` with the code the diff calls. It worked in a clone of its own at `e4f18109`, with the dependency folders copied in from the branch's worktree, whose manifests match the target. Each run below went through `node scripts/test-in-electron.mjs` in `apps/desktop`, one break at a time, each break put back before the next run. It read the correction rows of `frame/plan.md` *Judgments of the run*, then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` at the target, only after it had its answers to stage 1. The range changes no phase record, so the round carried round 1's reading of `trail/phases/` and did not read those records again.

Facts carried from round 1 and not established again: where each member's code stands and which product constant each bound reads (round 1's *Findings* and *Probes*); M26's counts of 40 and 49 git starts; M11's and M2's judgments in round 1's opening list. Every verdict below is this round's own.

The points the fix pass left for this round:

- M43's lower line holds the case's fact, and its upper line holds nothing. Two changes of the hook timer's clock turn the case red, and each fails at `ms >= 0` (`apps/desktop/test/hook-times.test.ts:129`). The first is the fix pass's run, with the timer on the global `performance`: `-1259` at the `beforeEach` that fakes the clock. The second is this round's run, with the timer on the global `Date`: `-59998` at the `afterEach` that puts the clock back (*Probes*). The fixture moves the clock inside the case body, and no hook runs across the move. So a hook timed on the faked clock reads its begin and its end on two clocks and comes out below zero, and never near `MOVED_MS`. Finding 1 holds what follows from this.
- `f0603bce`'s message names M45 alone, and the commit also changes `changelog.md` and `gaps.md`. The work item's pull request is squash-merged, and no later step reads a commit message of the branch, so this round opens no finding on it. The branch is never rewritten, so the message stays as written.

A comment the fix diff wrote states the wrong thing and gets no finding, since only whoever next edits the case reads it. `apps/desktop/test/slowed-process.test.ts:200` says a timer of twice its length "would still pass a bound within a few milliseconds of its length". A run of 20 ms fails the old bound of `runMs` and 6, 16 ms. What the comment means is that right code whose 10 ms timer fired late would fail such a bound.

M45's bound, `MOVED_MS - startedAt`, depends on how long the case's process had run before the case. If the process had already run for more than about a minute, the bound would fall below zero, and right code would fail it. Vitest 4.1.12 refuses to share a runner between isolated tasks (`apps/desktop/node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:3648`, read), and this repository's configuration does not turn isolation off (`apps/desktop/vitest.config.mts`, read). So each run of the file starts its own process, `startedAt` read about 450 ms in this round's run, and the bound fails no slow run that the suite's own runner takes.

## Findings

### 1. M43's row and comment say a hook timed on the faked clock reads the move, but the case's own runs read below zero, so its upper bound holds nothing

```iadd
severity: should
kind: acted-on record
location: `apps/desktop/test/hook-times.test.ts:130-132`, `apps/desktop/test/hook-times.test.ts:12`, `agentory/threads/1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed/frame/design.md:97`, `agentory/threads/1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed/frame/design.md:153`, `agentory/threads/1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed/frame/design.md:166-184`, `agentory/threads/1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed/gaps.md:16`, `agentory/threads/1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed/changelog.md:7`
evidence: executed in apps/desktop, with the three calls of `performance.now()` in `apps/desktop/test/hook-times.ts:45-53` made `Date.now()`: `node scripts/test-in-electron.mjs test/hook-times.test.ts -t "own clock"`; executed `git grep -n -F "M43" e4f18109 -- agentory apps`; read `apps/desktop/test/hook-times.test.ts:66-76`, `:125-134`, `apps/desktop/test/hook-times.ts:13-16`, `:45-53`, `trail/rounds/round-1.md` finding 2's close block, `gaps.md` `## Not done`
regression: round-1#2
recurs: round-1#2
```

The unit is the body of the case "times a hook on the process's own clock, which a case's fake timers do not move, …" (`apps/desktop/test/hook-times.test.ts:125-134`). Round 1's finding 2 named the same function, at its line 130. The fold's row M43 (`frame/design.md:97`) says the other side is "a hook timed on the clock the fixture's case moves, which reads `MOVED_MS` at the least", and gives the outcome `bound` under `MOVED_MS`. The fix pass built that bound, found that no change of the hook timer's clock turns it red, and handed the question on in `gaps.md` `## Not done`. The defect comes from the row's account of the other side, which the fix wrote into the case's comment at `:131`.

Why it matters: #1166's *Done when* asks that each case's row say which outcome the case takes and why. M43's row gives the outcome `bound` and a reason that the case's own runs contradict. The fixture's case body moves the faked clock (`:74`), and no hook runs while it moves. A hook timed on the faked clock reads its begin on one clock and its end on the other, or the reverse. With the global `performance`, the faked clock counts from zero at its install, and the `beforeEach` that installs it read `-1259` (the fix pass's run). With the global `Date`, the faked clock starts at the real time, and the `afterEach` that puts the clock back read `-59998` (this round's run). Neither reaches the upper line. So the fact is held by the lower line alone: a hook's end is never read before its begin, which is an `order`. The upper line under `MOVED_MS` can fail neither right code nor wrong code.

Three readers act on the row:

- The inspector checks A4 and the *Done when* against `## Rule changes`. It would pass a row whose reason is false.
- #1156's framer and builder read the rows of H1 and H4 for which assertion is a member's only hold on its fact. They would take the line under `MOVED_MS` for that hold, and could take the lower line `>= 0` for a duplicate of the file's other lower bounds.
- At the broad gate and the hosted run, the orchestrator reads M43's reading against a bound that tells nothing (`gaps.md:16`, H5).

By *Scope* item 3, an `order` member loses its upper bound and its call of `recordReading`, and keeps its lower bound. `git grep -n -F "M43"` at the target printed the statements this fix reaches:

- `frame/design.md:97` and `:153`;
- `frame/plan.md:51` and `:93`, which list M43 as a member, and stay true;
- `gaps.md:16` and `:25`;
- round 1's close blocks.

The search is a sample, since a statement of M43's bound in other words escapes it. `changelog.md:7` is one such statement, read whole: "Each now bounds its reading at the interval its other side holds, or asserts that no fake timer stands".

```ts
// apps/desktop/test/hook-times.test.ts, line 12: the case no longer records a reading.
import type { HookRecord } from "./recorded-times";

// apps/desktop/test/hook-times.test.ts, the case "times a hook on the process's own clock, ...", in place of lines 128-133:
    for (const { kind, ms } of runs) {
      // A hook timed on the clock the case fakes reads its begin and its end on two clocks, since no hook runs across the move: the faked `performance` counts from its install, so the hook that fakes the clock reads less than nothing, and the faked `Date` stands a minute on, so the hook that puts the clock back does.
      expect(ms, `${kind}: ${run.printed}`).toBeGreaterThanOrEqual(0);
    }
```

```text
The records, which the snippet does not reach and the fix owes:
- frame/design.md Scope item 1, row M43 (:97), by a correction row: the other side is "a hook timed on the clock the
  fixture's case fakes, which reads its begin and its end on two clocks and gives less than 0 at the hook that fakes the
  clock or the one that puts it back"; the outcome is "`order`, asserted as it stands: the hook's time is at least 0.
  The upper bound and the call go".
- frame/design.md H5 (:153): "For M43 to M47, M49 and M50" becomes "For M44 to M47, M49 and M50".
- frame/design.md ## Removes: a row "M43's upper bound and call | apps/desktop/test/hook-times.test.ts#the milliseconds
  the <kind> hook took around the fixture's case that moves the faked clock, on the process's own clock | The case's
  lower bound holds it: a hook timed on the faked clock reads less than 0".
- gaps.md:16: M43 leaves "by H5 for M43 to M47, M49 and M50" and the list "(M43, M44, M45, M46, M47, M49, M50)".
- changelog.md:7: "take a bound or a state too" becomes "take a bound, a state or an order too", and the bullet says the
  hook-times case asserts that a hook's time is never below zero.
- The close block's answer holds M43's row of H1, as H4 places a fix-pass member's row.
```

```iadd
verdict: fixed 4dd91e29
answer: Built to the correction row of ea5b64f1 in 4dd91e29: M43 is `order`. Its row of H1, as [Member | Outcome | Before | After | Grounds]: [M43 hook-times.test.ts | order | `ms` at least 0 and under MOVED_MS, a call of recordReading under words of H5 for each of beforeEach and afterEach | `ms` at least 0 alone, with the comment that a hook timed on the clock the case fakes reads its begin and end on two clocks; the upper line, the call and the import of recordReading go | The fixture moves the faked clock inside the case's body while no hook runs, so a hook timed on the moved clock reads below zero and never MOVED_MS. With the hook timer's global performance in place of the node:perf_hooks one (agentic mutate of apps/desktop/test/hook-times.ts, one replacement removing the import) the case failed at its lower line, `expected -1259 to be greater than or equal to 0` at hook-times.test.ts:130, and the mutant reported `red: the cases failed against the mutation (exit 1)`; no mutant survived. The file passed plain and slowed, 5 of 5 each, and typecheck exited 0]. The statements it reaches are corrected: gaps.md no longer lists M43 under H5 in its A1 row and drops its Not done paragraph on M43's upper line, and changelog.md's bullet on the eight cases says a bound, a state or an order and that the hook-times case asserts a hook's time is never below zero. No count or universal about the tree is written. frame/design.md :97, :153 and `## Removes` are the correction row's, written in ea5b64f1. A sample: `git grep -n -F M43` outside the frame and the round records prints the phase and round records at their commits, which stay as they read; round 1's close blocks name the upper line as it stood and are the proofer's and the orchestrator's to read against this block.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: each of the ten late-side members bounds its reading under the interval it waits on purpose plus its shortest timer once more, and reads that bound from names (`claude-adapter.test.ts:407`, `:496`; `daemon-client.test.ts:119`; `gate.test.ts:139`, `:180`; `pull-request.test.ts:157`; `worktree-bases.test.ts:182`; `worktree-snapshot.test.ts:206`; `worktree-stands.test.ts:181`, `:199`; read). In each case the clock starts before the call that starts the timer (`daemon-client.test.ts:47`, `gate.test.ts:134`, `worktree-bases.test.ts:177`, `worktree-stands.test.ts:130`; read). The seven files pass at the target, 126 of 126 (executed). The reading words of M12, M32, M37, M40 and M41 match the words those files held at `7c545e1c`, by `git show 7c545e1c:<file>` (executed), as H2 asks. M19's words match H5's. The close owed no list for a replaced mechanism or a race, and handed on no surviving mutant: each break made a timer four times its length against a bound twice its length, read against the close's quoted failures.

```iadd
confirms: round-1#2
```
What holds: the class now holds M43 to M50, and each of those cases no longer asserts a number written between its two sides. Of the 89 lines that `git grep -n -E "toBeLessThan" e4f18109 -- test ':!test/fixtures'` prints in `apps/desktop`, this round read every line in a file outside the members' files (executed). None of them bounds a reading of a clock: each compares an index, a count, a length or a position. M45's bound failed when the body's clock was made the global one (`expected 59550 to be less than 59528.361208`, executed). M48's state failed when the slowing's timer was made the global `setTimeout` (`expected [ false, 1 ] to deeply equal [ true, +0 ]`, executed). So the advance that the diff removes from M48's fixture held nothing that the count of fake timers does not hold: an advance runs only fake timers, and the count reads that none stands. Finding 1 above is a regression in a unit this fix made, and it does not undo the close.

```iadd
confirms: round-1#3
```
What holds: `git grep -n -F "however slow" e4f18109 -- .` and `git grep -n -F "depends on how fast" e4f18109 -- .` print no line of `changelog.md` (executed). `git grep -n -F "about twenty" e4f18109 -- .` prints `frame/design.md:21` and `frame/plan.md:25`, round 1's nit, which the orchestrator corrects, and no line of `changelog.md` (executed). The opening of `changelog.md` and its first bullet now say that a bound fails right code only where the machine adds more than the interval (read).

What matched: whether the fix diff does what #1166 asks of the cases it changes. Each changed case now asserts a state, or a bound read from names of the interval its other side waits, apart from M43's upper line, which finding 1 names (read, at each hunk of `git diff 25651628 e4f18109 -- apps`).

What matched: whether what worked before still works. The twelve test files the fix diff changes pass at the target: 33 of 33 in `running-case-mark`, `hook-times`, `waits-calls`, `waits` and `slowed-process`, and 126 of 126 in the seven late-side files (executed). M41 now goes through the file's `timed` helper, and its state assertions stand after it (`worktree-stands.test.ts:195-202`, read).

What matched: whether the tests protect the change at the seams the fix diff touches. This round broke the behaviour the diff narrows in M48 and the clock of M43's and M45's timers, and each break failed a case (*Probes*).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.1` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file owes a line of one subject (executed).

## Nits

| What differs | Location |
|---|---|
| The `## Not done` paragraph on M45 and M47 says "The orchestrator reads them as departures and writes the correction row". The row stands at `e4f18109` (`frame/plan.md:93`) | `agentory/threads/1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed/gaps.md:27` |
| The `chosen` row on the class says M47's new bound "stands at the blocks' total of the same window". The bound stands at the window less the blocks (`slowed-process.test.ts:206`), as the correction row of `frame/plan.md:93` gives M47's Outcome cell, which does not name this sentence | `agentory/threads/1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed/frame/plan.md:51` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite over the fix pass's change, the broad gate's run, and each new bound's reading against it by the test of G4 on the owner's Mac. The suite is `unverified` here, as contract rule 2 has it | `agentory/threads/1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed/gaps.md:16` | the orchestrator, at its first broad gate after the fix pass |
| Whether the late-side bounds leave room on the hosted runner. No hosted reading stands for M19's first listing or for M46, and the least room the plan computes is M20, 269 ms of 400 ms, and M19, 346 ms of 400 ms (`frame/plan.md:45`) | `agentory/threads/1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed/gaps.md:17` | the orchestrator, at the draft pull request's `check` |

## Probes

| Command | Result |
|---|---|
| In `apps/desktop` at `e4f18109`: `node scripts/test-in-electron.mjs test/running-case-mark.test.ts test/hook-times.test.ts test/waits-calls.test.ts test/waits.test.ts test/slowed-process.test.ts` | 5 files, 33 of 33 passed |
| The same at `e4f18109`: `node scripts/test-in-electron.mjs test/claude-adapter.test.ts test/daemon-client.test.ts test/gate.test.ts test/pull-request.test.ts test/worktree-bases.test.ts test/worktree-snapshot.test.ts test/worktree-stands.test.ts` | 7 files, 126 of 126 passed |
| `apps/desktop/test/hook-times.ts:45-53`, each `performance.now()` made `Date.now()`: `node scripts/test-in-electron.mjs test/hook-times.test.ts -t "own clock"` | 1 failed: `afterEach: … expected -59998 to be greater than or equal to 0` at `hook-times.test.ts:129`; the upper line at `:132` was not reached |
| `apps/desktop/test/running-case.ts:80` and `:95`, the body's clock made `globalThis.performance.now()`: `node scripts/test-in-electron.mjs test/running-case-mark.test.ts` | 1 failed: `expected 59550 to be less than 59528.361208` at `running-case-mark.test.ts:85` |
| `apps/desktop/test/slowed-process.ts:65`, the slowing's next timer made `globalThis.setTimeout`: `node scripts/test-in-electron.mjs test/slowed-process.test.ts` | 1 failed: `process: {"blocks":1,"timers":1}: expected [ false, 1 ] to deeply equal [ true, +0 ]` at `slowed-process.test.ts:216` |
| From the top: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.1` | No file grew past the guide of 800 lines |
