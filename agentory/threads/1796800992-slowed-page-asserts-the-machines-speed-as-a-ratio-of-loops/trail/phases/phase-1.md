# Phase 1: 1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops

## What this phase found

The phase started from `bb2af816`, which merged #1141 (#1147) into the work item's branch, so `apps/desktop/test/slowed-page.test.ts` already recorded its loops through `recordReading`. Its build commit is `942bd3b1`. Every run below ran at `942bd3b1` on the owner's Mac, in `apps/desktop` unless it says otherwise.

### The frame holds, but for one statement of A3

*Scope* items 1 to 5, A1, A2, A4, and each `chosen` row of `frame/plan.md` *Alternatives considered* are built as stated (read). The frame's coordinates hold at `bb2af816`: the helper that read the slowing, the ratio bound `SLOWED.rate / 2` with its comment, and the absent case's frame time and loop ratio stood where `frame/design.md` *Removes* names them, and G8's search printed those three lines there (executed, below).

**A3 holds for each slowed case run alone, and not for the second slowed case in a run of the whole file (executed).** `frame/design.md` A3 says that a start that sets no throttle fails each slowed case at A1's order. With the throttle removed from `slowPage`, a run of the whole file failed the first slowed case and passed the second. The first case's put-back sets the throttle to `runRate()`, which is 6 in that group. The throttle belongs to the page's target and stays across a reload, so the second case read its own loop at 6. The second case fails when it runs alone, with `--testNamePattern=`. The old file had the same put-back, so this is no change the build made. It is a statement of the frame that the tree at `942bd3b1` contradicts, and the hand-back names it for the fold.

### Choices the build took

- **Each reading is the shortest of three runs (`RUNS`), from the row of `frame/plan.md` *Alternatives considered* that leaves the count to the build.** The frame put the added cost near 5 s on the hosted runner. Three runs of each of the three loops add about that at the hosted readings of G2: three own runs and three throttled runs near 800 ms each, and three runs at 1 near 300 ms, against the old two loops. On the owner's Mac each slowed case took 4.36 s and 4.45 s in the run at full speed. Who reads the choice: the orchestrator, in the five hosted records, where a count too small shows as a case near its order.
- **No separate warm-up run.** The old helper ran the loop once untimed before it timed it, so the engine had compiled it. The shortest of three already leaves out the run that compiled it. In each slowed case of both runs below, the first own run stood within 4 ms of the other two (521.3, 521.6 and 521.0 ms on the document the start found, in the run at full speed).
- **The runs at 1 and at `runRate()` alternate, three pairs, after the three own runs**, as *Scope* item 2 asks. The case sets each throttle before each run, and a `finally` puts back `runRate()` once, whether the loops end or throw.
- **The words each reading is recorded under, from the row that leaves them to the build.** The orchestrator reads the hosted `case-times-app-*` records by them:

| Words | Recorded | Value |
|---|---|---|
| `the fixed loop's milliseconds at the page's own rate` | three times in each slowed case | one run of the loop on the page as the start or the reload left it |
| `the fixed loop's milliseconds at the throttle 1` | three times in each slowed case | one run at the throttle 1 |
| `the fixed loop's milliseconds at the throttle 6` | three times in each slowed case | one run at the throttle `runRate()`, which reads 6 in the slowed group |
| `the square of the page's own loop over the product of the loops at the throttles 1 and the run's` | once in each slowed case | own² over L1·L6, each the shortest of its three runs. The case passes where it reads more than 1 |

  The first three phrases are #1141's, kept. #1141's reading `times longer at the page's own rate than at the throttle <N>` goes with the ratio it recorded. The case with the variable absent records no reading, as *Scope* item 4 says.
- **The case names, from the same row.** The first slowed case's name says "under the run's throttle" where it said "six times slower", since the case no longer reads a factor of six. The case with the variable absent is now "leaves the page's own requestAnimationFrame, which the start replaces only where it slows the page". The second slowed case keeps its name. `git grep -n "runs the page at its own speed\|six times slower, on the document\|timesLonger\|times longer at the page's own rate"` over the tree outside this work item's directory printed nothing at `942bd3b1` (executed). Its control: `git show bb2af816:apps/desktop/test/slowed-page.test.ts | grep -c -E "runs the page at its own speed|six times slower, on the document|timesLonger|times longer at the page's own rate"` printed 6 (executed).
- **The comments, *Scope* item 5.** The file's opening comment says that the absent group reads the page's own `requestAnimationFrame`, and that each slowed case records each run of the loop and how far it stood from its order. The comment above the order says why it holds under load, in place of the comment that said a throttle under load slows both loops alike.

### Seen red, and how each start was forced (executed)

Phase 1's *Verified by* cell asks for these reds under contract rule 22, and the build took them another way, a departure from the cell. No commit holds a start that sets no throttle, or a start that slows the page with the variable absent. So contract rule 22's restore of another commit's code had no commit to run. Each start was forced as a mutant with `agentic mutate`, which writes the original to a copy under the git directory, restores the file from that copy and compares its hash (`skills/implement/SKILL.md` *Commit before a mutation run, and restore from `agentic mutate`'s copy*). `agents/crafter.md` forbids restoring a mutated file from HEAD, which a hand edit undone by rule 22's restore from HEAD would be. `git status --porcelain` printed nothing after each call. Each call's baseline passed the cases it runs at `942bd3b1` first.

| Mutant | File | Cases run | Result, with the failing line |
|---|---|---|---|
| m1, the start sets no throttle: `await call("Emulation.setCPUThrottlingRate", { rate: slowing.rate });` deleted | `test/slowed-page.ts` | the whole file | red. The first slowed case failed at the order, line 115, called from line 119: `the document the start found: the page's own loop 80.5 ms, at the throttle 1 80.5 ms, at the run's throttle 507.39999997615814 ms: expected 6480.25 to be greater than 40845.69999808073`. The second slowed case passed, as the section above says |
| m1, the same | `test/slowed-page.ts` | the second slowed case alone, `'--testNamePattern=slows the document a reload loads'` | red at the order, line 115, called from line 125: `the document the reload loaded: the page's own loop 80.29999995231628 ms, at the throttle 1 78.10000002384186 ms, at the run's throttle 506.5 ms: expected 6448.089992341996 to be greater than 39557.6500120759`. Its baseline is the phase's narrow run of one case, which passed |
| m2, the start sets the throttle 2: `{ rate: slowing.rate }` to `{ rate: 2 }` | `test/slowed-page.ts` | the whole file | red. The first slowed case failed at the order: own 168.6 ms, at 1 76.2 ms, at 6 493.5 ms, `expected 28425.960008039474 to be greater than 37604.69996470213`. The order tells a throttle of 2 from 6: it holds for a throttle above the square root of 6 |
| m3, the start slows the page with the variable absent: `return env[SLOW_VARIABLE] === "1" ? SLOWED : null;` to `return SLOWED;` | `test/slowed-page.ts` | the absent case alone, `'--testNamePattern=leaves the page'` | red at line 140: `expected '(callback) => {\n      const id = nex…' to contain '[native code]'`, the late frames' `requestAnimationFrame` |
| m4, the put-back sets 1: the `finally`'s `{ rate }` to `{ rate: 1 }` | `test/slowed-page.test.ts` | the whole file | red. The second slowed case failed at the order: own 83.3 ms, at 1 83.2 ms, at 6 516.3 ms |

m1, m2 and m3 also ran in one batched call over the whole file, `mutant 1: red`, `mutant 2: red`, `mutant 3: red`, before the single calls above, which print each case's output.

**The guards no mutant took out:**

- The shortest of `RUNS` runs, and the count itself. They guard against load, and a run on a quiet machine passes with one run as with three, so no mutant here can show them. The hosted records of the orchestrator's runs show what they hold.
- The order of the runs: own first, then the pairs in turn.
- The `recordReading` calls, which no assertion reads.
- The put-back on a throw, A6's second arm. m4 removed the put-back after loops that ended, and no mutant made a loop's evaluation throw. `frame/design.md` A6 gives that arm to the proofer's reading.
- The frames' lateness and the cancelled callbacks' wait, which this phase keeps unchanged and did not mutate.

### The runs of the *Verified by* cell (executed)

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/slowed-page.test.ts`, with `OWLERY_CASE_TIMES` naming a file in the crafter's scratch: `test/slowed-page.test.ts` alone, 3 passed. The readings: own 521.0 to 521.6 ms, at 1 83.5 to 85.2 ms, at 6 518.1 to 523.3 ms. The order read 6.13 on the document the start found and 6.28 on the reloaded one.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/slowed-page.test.ts`, the same way: 3 passed. The order read 6.15 and 6.11. The run at 1 read 100.7 ms once, in the reloaded document's first pair, and its shortest of three read 85.0 ms.
- The narrow run of one case: the baseline of the m1 call over the second slowed case, `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/slowed-page.test.ts '--testNamePattern=slows the document a reload loads'`, passed with 1 passed and 2 skipped.
- `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/slowed-page.test.ts`, from the repository's top level, printed `apps/desktop/test/citations.test.ts`, `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/slowed-page.test.ts`. The first two open with `// layer: logic`, and `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts` passed both files, 24 passed.
- `pnpm run typecheck` exited 0.
- G8's search, `git grep -n -E 'SLOWED\.rate / 2|2 / SLOWED\.rate|toBeLessThan\(SLOWED\.lateFramesMs\)' 942bd3b1 -- apps/desktop/test`, from the repository's top level, printed nothing and exited 1. The same search at `bb2af816` printed the three lines of `apps/desktop/test/slowed-page.test.ts` G8 names, at lines 94, 123 and 125, so the pattern finds what it looks for.

The five hosted runs of the cell's real path are the orchestrator's, and `gaps.md` `## Not verified` holds them.

### Another record that states the old reading

`agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took/changelog.md`, #1141's fragment, says at its line 9 that `slowed-page.test.ts` gives readings "for its two loops and their ratio". At `942bd3b1` the file gives readings for three loops of three runs each and the order's quotient. The fragment is #1141's, so this phase does not write it, and the hand-back names it for the orchestrator.
