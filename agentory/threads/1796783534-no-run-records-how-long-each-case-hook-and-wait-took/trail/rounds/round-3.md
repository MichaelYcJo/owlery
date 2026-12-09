# Review round 3: 1796783534-no-run-records-how-long-each-case-hook-and-wait-took

```iadd
target: c3dd5571, fixes d4159eb8..3f89c012
```

The round read the fix pass over round 2, `71686ae1`, `fd2e8902` and `3f89c012`, with its two closes committed at `c3dd5571`. The range holds no merge of the base and changes no record of the frame. The round reads `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md` and `gaps.md` at the target, and none of their sentences is contradicted by the fix diff. Carried from earlier rounds rather than established again: G6's counts, phase 2's account that each test file runs in a process of its own, and the fix pass of round 1's run under Electron. The round's probes ran in plain Node.

## Findings

The round finds no defect in the fix diff, and opens no finding.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `timed` of `apps/desktop/test/hook-times.ts:45-53` reads both ends of a hook's run on `performance` imported from `node:perf_hooks`. In Node that is the same object as the global `performance` (`node -e`, executed: `true`). Vitest's fake timers do not change the object: `hijackMethod` of `apps/desktop/node_modules/vitest/dist/chunks/test.DNmyFkvJ.js:1957-1990` puts the clock's fake in place of the global binding `performance`, as it does for `Date`. The copy into the `node:timers` module (`:2933-2944`) is made only for a name that module holds, and `performance` is none (read). So the import keeps reading the real clock, and needs no load order.

Round 2's probe, run again at the target, gave the `afterEach` that puts the clock back a time of 0 ms, where it read -59999 ms. A hook of a file that fakes `Date` and `performance` through `toFake` and moves them 60 s, and one under `vi.stubGlobal("performance", …)`, read their real times, 0 ms and 41 ms (executed, the first two rows of `## Probes`). The new case of `hook-times.test.ts` fakes the clock in a fixture's `beforeEach` and puts it back in its `afterEach`, which is the probe's form. The class the close names, each place a hook's run is timed, is the two ends of `timed`, and both changed.

```iadd
confirms: round-2#2
```
What holds: `bodyMs` (`apps/desktop/test/running-case.ts:80`, `:95`), the cut case's `now` (`:85`), the wait's `since` and `came` (`apps/desktop/test/waits.ts:106`, `:117`) and `awaitedLines` read `performance` of `node:perf_hooks`. The deadline stays `began + ms` on `Date` (`:105`, `:121`). The close's class search, run again at the target, names no other clock read in the record's writers. `grep -nE 'Date\.now|performance\.now|new Date|Date\(' test/hook-times.ts test/running-case.ts test/waits.ts test/recorded-times.ts test/case-mark.ts scripts/case-times.mjs` in `apps/desktop` prints only those lines (executed). `grep -rn 'awaitedLines\|\.since\b\|since:'` finds no other reader of a wait's `since` (executed). The readings of `slowed-page.test.ts` are values the page measured in its own process.

The `boundOf` helpers of `waits-calls.test.ts:27-40` and `chain-run-bounds.test.ts:41-56` still fake `Date` alone, and they still show that a wait's deadline follows `Date`. The two cases that `fd2e8902` added now fake `Date` and `performance`: the case at `waits-calls.test.ts:139-150`, and the fixture case "is ended at its limit while its wait polls and moves the clock" of `waits.test.ts`. They still show what they showed at `fd2e8902`: a time read as `Date.now() - began` moves 60 s with the faked `Date` and fails their bound of 30 s or 10 s. They now also fail a time read on the global `performance`, which they could not see before (read). The fixture's `afterEach` puts the real timers back before each next case, so the cases of that file that ran before are unchanged.

In the probe, a wait whose find moves both faked clocks 60 s recorded `longestMs` 0. A case's body under `toFake` read 2 ms, and one under `vi.stubGlobal` read its 61 ms (executed, the second row of `## Probes`).

What matched: rounding to whole milliseconds. Every time the record writes is rounded with `Math.round`, where `Date.now` differences were whole milliseconds before. A reader of H1 sets limits in seconds and reads `ms` beside `limitMs`, so no case it needs falls inside half a millisecond, and H1 states no finer unit. Of the cases the fix added, `Number.isInteger` assertions in `hook-times.test.ts`, `running-case-mark.test.ts` and `waits.test.ts` hold the rounding of the blocking hook, the cut hook, a body and a cut wait (read).

What matched: one path that changes the object itself. A case that calls `vi.spyOn(performance, "now")` replaces the method on the object `node:perf_hooks` exports. In the probe, a body of 60 ms under such a spy was recorded 0 ms, and the `afterEach` that restored the spy 257 ms (executed, the second row of `## Probes`). No file of the tree spies on `performance` or mocks `node:perf_hooks`. `grep -rnE "stubGlobal|spyOn\(performance|performance\.now *=|perf_hooks|vi\.mock\(\"node:perf|toFake"` over `apps/desktop/test`, `src` and `scripts` names only the fix's imports and the `toFake` calls above (executed). The comments of `hook-times.ts`, `running-case.ts` and `waits.ts` claim only that a case's fake timers do not replace the clock, which holds. So this path is no defect the release ships. A later case that spies on `performance.now` would meet it.

What matched: the narrow runs. `node scripts/test-in-electron.mjs test/waits-calls.test.ts test/waits.test.ts test/hook-times.test.ts test/running-case-mark.test.ts test/chain-run-bounds.test.ts test/case-times.test.ts` in `apps/desktop` passed 6 files and 39 cases (executed). The two `process` files the fix changed, run once slowed, passed 2 files and 8 cases (`OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/hook-times.test.ts test/waits.test.ts`, executed). `GITHUB_ACTIONS=true node scripts/test-in-electron.mjs test/waits.test.ts` passed 3 cases (executed).

The file-size notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0`, named no file (executed), so no file is weighed for its subject.

The round leaves nothing open. The broad gate is not this round's: the suite stands `unverified`, and the orchestrator answers it. What comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The hosted record on draft pull request #1147 at this range's head | `gaps.md` `## Not verified`, row 2 | the orchestrator, as the spawn prompt keeps it from the round |
| The full suite, the repository-wide lint and the typecheck at the target, the built-app file `built-app-presses.test.ts` among them, whose `boundOf` fakes `Date` around a wait of the changed `waits.ts` (contract rule 2) | `gaps.md` `## Not verified`, row 1 | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `OWLERY_CASE_TIMES=<scratch>/round-3/probe/record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/round-3/probe`, over the configuration of round 2's probe, whose setup files are the target's `hook-times.ts` and `running-case.ts` and whose reporters are `default` and its `case-times.mjs`, and over round 2's `test_tmp_fake.test.ts`: a `beforeEach` that calls `vi.useFakeTimers()`, an `afterEach` that calls `vi.useRealTimers()`, and a case that moves the timers 60 s | exit 0, all passed. The fake-clock case's `ms` 1, and its file's hooks 0 ms each, the `afterEach` among them |
| The same run, over `test_tmp_paths.test.ts`. One suite's `beforeEach` calls `vi.useFakeTimers({ toFake: ["Date", "performance"] })` and its `afterEach` moves the timers 60 s and puts them back; its case awaits `until` of the target's `waits.ts` with a find that moves them 60 s. A second suite's `beforeEach` calls `vi.stubGlobal("performance", { now: () => 0 })` and its `afterEach` awaits 40 ms and unstubs; its case awaits 60 ms. A third suite's case calls `vi.spyOn(performance, "now").mockReturnValue(0)` and awaits 60 ms, and its `afterEach` restores the mocks | exit 0, 3 passed. `toFake`: the hooks 0 ms, the case 2 ms, the wait's `longestMs` 0. `stubGlobal`: the `afterEach` 41 ms, the case 61 ms. The spy: the case 0 ms and its `afterEach` 257 ms |
| `node -e 'const p=require("node:perf_hooks").performance; console.log(p===globalThis.performance)'` | `true` |
| `node scripts/test-in-electron.mjs test/waits-calls.test.ts test/waits.test.ts test/hook-times.test.ts test/running-case-mark.test.ts test/chain-run-bounds.test.ts test/case-times.test.ts` in `apps/desktop` | exit 0, 6 files and 39 cases passed |
| `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/hook-times.test.ts test/waits.test.ts` in `apps/desktop` | exit 0, 2 files and 8 cases passed |
| `GITHUB_ACTIONS=true node scripts/test-in-electron.mjs test/waits.test.ts` in `apps/desktop` | exit 0, 3 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | exit 0, no file named |
