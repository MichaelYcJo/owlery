# Review round 1: 1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops

```iadd
target: 58fb0116 against origin/release/v0.6.0
```

The round read the branch against the release branch at the merge base `bc67b4d6`. The code change is `942bd3b1`, in `apps/desktop/test/slowed-page.test.ts` alone. The records are `48f7ff7b`, `12efed30` and the fold `58fb0116`. No earlier round stands, so this round carried no fact from one. It carried the crafter's mutant reds m1 to m4 of `trail/phases/phase-1.md` as claims. It read each against the code, and ran none of them again.

## Findings

### 1. The comment and the records say load leaves the throttled loops alone, and Chromium's throttle and the frame's own hosted records show it lengthens them too

```iadd
severity: should
kind: acted-on record
location: `apps/desktop/test/slowed-page.test.ts:110-112`, `agentory/threads/1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops/changelog.md:1`, `agentory/threads/1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops/changelog.md:3`, `agentory/threads/1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops/changelog.md:5`, `agentory/threads/1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops/frame/plan.md:16`, `agentory/threads/1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops/frame/plan.md:40`, `agentory/threads/1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops/frame/design.md:19`
evidence: executed `gh api repos/chromium/chromium/contents/third_party/blink/renderer/platform/scheduler/common/thread_cpu_throttler.cc`, the handler `HandleSignal` and `Throttle`; executed `gh run download <run> -p 'case-times-app-*'` for runs 48238215922, 48230481426, 48239960136 and 48243912416, the slowed-page readings extracted with `python3`; executed `git grep -n -E "no longer fail|takes as long as the throttled|throttled loop's time|whatever the load|cancels|Load lengthens" 58fb0116 -- apps/desktop/test/slowed-page.test.ts agentory/threads/1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops docs`; read `apps/desktop/test/slowed-page.test.ts:64-81`
```

Why it matters: the comment at `slowed-page.test.ts:112` says "the order turns only where that loop takes as long as the throttled ones". Line 111 and the records the grounds list below say the same. That is true only where the throttled loops take no load. The throttled loops do take load. So the order turns at a smaller rise of the load than the comment says. That rise is a change of the load inside one case, between the page's own runs and the pairs. Two readers act on the wrong sentence:

- The next person who meets a hosted failure at the order reads the comment. They take the failure for a start that set no throttle, and not for a rise of the load.
- #1142's frame reads this file's order as a member already settled (`frame/plan.md` *Overlap with the release*). It would carry the premise into the rule for the class.

The grounds:

- **Chromium's handler measures the run on the clock.** `HandleSignal`, read on Chromium's mirror, sets `run_duration = now - last_resume_time`, capped at 1000 µs. It then busy-waits `run_duration` times the rate less one. So a moment the system takes the page's core between two stops lengthens the run, and the wait after it five times over. A moment taken during the wait that outlasts the wait adds its overrun. The frame's G2 says "a moment the system takes the core during that wait adds nothing". That is true only of a moment shorter than what is left of the wait. Electron 45.3.3's own copy was not opened, by the frame or by this round.
- **The frame's own records show it.** Across the four hosted records of G2, the loop at the throttle 6 of the case with the variable absent read 553.9 ms (run 48238215922) and 1488.9 ms (run 48243912416). In run 48243912416 the slowed cases' own loops read 984.6 and 1214.1 ms. That is not "about the same time whatever the load" (`changelog.md:3`). Run 48243912416's 1488.9 ms is 6 times 248 ms, where the full-speed loops of that run read 152.8 to 349.3 ms.
- **What the order then compares.** Say load stretches every loop by a factor (1 + a) in proportion to its own length, a0 during the own runs, a1 and a6 during the pairs. Then own² > L1·L6 reads 6·(1 + a0)² > (1 + a1)·(1 + a6). The order turns where the pairs' stretch, on its geometric mean, exceeds the own runs' stretch by more than √6, about 2.45. This is the case the orchestrator named: own read first at a quiet moment, then the load rising while L1 and L6 are read. The old bound, own/L1 > 3, turned at a rise of 2 on L1 alone. So the order widens the margin from 2 to about 2.45, and the shortest of three runs adds to it. Under the frame's premise the margin would be 6. The model is this round's reading of the handler, a reading and not a measurement.
- **The other direction.** The same factor of √6 bounds the false pass. A start that sets no throttle passes the first slowed case where its own runs are stretched √6 times more than the pairs.

The statements the search printed, at `58fb0116`:

- `slowed-page.test.ts:111-112`
- `changelog.md:1`: "no longer fail a loaded machine"
- `changelog.md:3`: "takes about the same time whatever the load"
- `changelog.md:5`: "whatever share of it a loaded machine keeps cancels"
- `frame/plan.md:16`, the `chosen` cell: "can grow to about the throttled loop's time before the order turns"
- `frame/plan.md:40`, *Phases*: "so a loaded machine no longer fails them"
- `frame/design.md:19`, G2's second bullet, which the `chosen` row cites

The search is a sample, since it finds only those words: a statement in other words escapes it. `frame/design.md:42`, *Scope* item 1, says the order holds "whatever share of the throttle the machine keeps". That holds for a throttling thread the machine starves, which slows the page's own loop and the loop at 6 alike. It needs no change. Of the statements above, the test comment and the changelog are the fix pass's. The frame's three cells go to the framer through a fold. The search printed `docs/architecture.md:414` and `docs/design.md:480` for the word "cancels", and neither states this fact.

```ts
    // The page's own loop is nearer, by ratio, to the loop at the run's throttle than to the loop at 1: its square exceeds their product.
    // It and the loop at the run's throttle run under the same throttle, so a share of the throttle the machine fails to keep slows both alike.
    // Load lengthens all three loops in proportion to their length, since the throttle's wait is a multiple of the run before it, timed on the clock.
    // So the order turns only where the load while the case sets the throttles stretches the loops, on their geometric mean, √6 times as much as it stretched the page's own runs.
```

```markdown
# Changelog: the slowed page's cases compare the page with itself under the same throttle, in place of a ratio that a loaded machine crossed
```

`changelog.md:3`, the clause from "while the throttled loop": `while a single run of it read 98 to 432 ms across four hosted records of 2026-12-09. So the ratio read the machine's load.`

`changelog.md:5`, after the sentence that ends "keeps cancels.": `Load during the case lengthens all three loops, so the order fails only where the load while the case sets the throttles rises more than about 2.45 times, the square root of 6, over the load of the page's own runs. The ratio failed at a rise of 2.`

For the fold, three changes:

- `frame/plan.md:16`, the `chosen` cell: replace "and the full-speed loop that the load lengthens (G2) can grow to about the throttled loop's time before the order turns" with "and the load during the case lengthens all three loops, so the order turns only where the loads while the case sets the throttles exceed, on their geometric mean, the load of the page's own runs by more than √6".
- `frame/plan.md:40`: replace "so a loaded machine no longer fails them" with "so a load turns them only where it rises more than √6 times within a case".
- `frame/design.md:19`: add that a moment taken from the core between two stops lengthens the wait after it, through `run_duration`.

```iadd
verdict: fixed 3883d38c
answer: The finding holds, read against Chromium's handler as the round quotes it and against the fold at `1bc33d28`, whose G2, *Scope* item 5 and plan rows now say load lengthens the throttled loops too and give the order a margin of √6. `apps/desktop/test/slowed-page.test.ts:111-114` now says that a share of the throttle the machine fails to keep slows the page's own loop and the throttled loop alike, that load lengthens all three loops in proportion to their length since the throttle's wait is a multiple of the run before it timed on the clock, and that the order turns only where the load while the case sets the throttles stretches the loops, on their geometric mean, more than √6 times, about 2.45, as much as it stretched the page's own runs, which come first because only they read the throttle the start set (the fold's rejected row of interleaved reads, G9). The paste-ready comment is applied with "more than" added, to match *Scope* item 5, and its last clause added. `changelog.md:1` takes the round's title. `changelog.md:3` and `:5` are in the crafter's own words, since the paste-ready line 3 kept "So the ratio read the machine's load" and the paste-ready line 5 counted a rise of the load where the fold counts a stretch of the loops: line 3 now says load lengthens both loops, so the ratio of two single runs read how the load changed between them, and line 5 now says a share the machine fails to keep slows both alike, a steady load stretches all three by about the same share, the order fails only at a stretch of more than √6, and the old ratio failed at a stretch of 2 on the loop at 1 alone. The frame's three cells of the finding's location are the fold's, at `1bc33d28`. No case changes, since the change is a comment and a record. Runs at `3883d38c` (executed): `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/slowed-page.test.ts` in `apps/desktop`, 3 passed; `node apps/desktop/scripts/citations.mjs` from the top level, exit 0, "Each citation of a unit names a file that declares it."; `pnpm run typecheck` in `apps/desktop`, exit 0. The evidence's search, run again over the working tree after the fix as `git grep -n -E "no longer fail|takes as long as the throttled|throttled loop's time|whatever the load|cancels|Load lengthens" -- apps/desktop/test/slowed-page.test.ts agentory/threads/1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops docs`, still prints `slowed-page.test.ts:112` ("Load lengthens all three loops", the fixed comment) and `:120` (the case name's "cancels a cancelled one"), `frame/plan.md:16` and `:41` ("a steady load cancels", the fold's), `trail/rounds/round-1.md` (this finding's quotes), and `docs/architecture.md:414` and `docs/design.md:480` (the word "cancels" on other subjects). A wider search, `git grep -n -i -E "throttled (loop|loops|one|ones|run) (takes|take|is|are|stays|absorb)[^.]*(no|not|same|alike|spared)|spared (the|it|from)|waits on the clock|wait ends on the clock|adds nothing, since the wait|slows both loops alike|absorb (that|the) (work|load)|load (fell|falls) on the full-speed|unequal absorption|absorb load unequally|the full-speed loop that the load lengthens|full-speed loop (takes|that) the" -- .`, prints `frame/design.md:46` and `:80` and `trail/phases/phase-1.md:29`, each of which names the removed comment as removed, this round's quotes, and a false hit in another work item's record. A third, `git grep -n -i -E "throttl[a-z]*[^.]{0,80}(load|clock)|(load|clock)[^.]{0,80}throttl" -- . ':!agentory/threads/1796800992-*/trail/rounds/*'`, prints no sentence outside the fold's frame lines and this fix that says the throttled loop takes no load. The searches are a sample of spellings; a statement in other words outside the lines they print stands unread. `trail/phases/phase-1.md` states phase 1 at `942bd3b1` and stays as it reads.
```

## Confirmations

What matched: *Scope* item 1 and A1. `loops` at `slowed-page.test.ts:64-81` reads the page's own loop, then the loops at 1 and at `runRate()`. The case asserts `own * own > atOne * atRate` at line 115, with the document named in the message. The crafter's m1 and m2 reds show that the order can fail, with a throttle unset and with a throttle of 2. This round read those as claims and ran neither. Executed: the whole file passed at full speed and slowed, 3 passed each. The quotients read 6.14 and 5.51 at full speed, and 6.94 and 6.26 slowed.

What matched: *Scope* item 2. `RUNS = 3` at line 47. The own runs at line 67 come before the `try`, and the pairs alternate at lines 71 to 76. Each reading is `Math.min` at line 80 (read).

What matched: the fold of A3 and *Scope* item 1 at `58fb0116`. The tree agrees with it: the put-back at line 78 sets `rate`, and the second case at lines 122 to 126 reloads without setting a throttle. So in a run of the whole file the second case reads the first case's put-back, as A3 and G9 now state. The crafter's m1 red, run alone, is the claim this rests on (read).

What matched: A6, both arms, the arm the implementer left to this reading among them. A throw from any `evaluate` or `cdp` inside the `try` at lines 70 to 77 runs the `finally` at line 78, which sets `runRate()`. A throw in the own runs at line 67 comes before the case sets any throttle, so the page keeps the throttle it stood at. A failure of the order at line 115 comes after `loops` returned, so the put-back has already run. Two edges remain, and neither is a finding. Where the put-back's own `cdp` call throws, its error replaces the loop's. That happens only where the debugging connection failed, and then no code can put the throttle back. Where a case runs out its 60 s limit inside `loops`, vitest moves on before the `finally` runs. The old `timesLonger` had both edges (read).

What matched: *Scope* item 3 and A4. The case at lines 139 to 141 asserts only `String(requestAnimationFrame)` containing `[native code]`. The crafter's m3 red is the claim that it fails a start that slows the page (read).

What matched: *Scope* item 4. `loopOnce` records each run, and line 114 records the quotient. The case with the variable absent records nothing. Executed: this round's two runs wrote nine loop readings and one quotient for each slowed case into the record of times. No case asserts the readings. A5's hosted read is what holds them, and the frame gives that read to the orchestrator.

What matched: *Scope* item 5 and `## Removes`. The comment "a throttle the system adds under load slows both loops alike" and the three bounds are gone. G8's search printed nothing at HEAD and exited 1 (executed). The comment that replaces it at lines 111 and 112 is finding 1.

What matched: on whether any assertion still reads the machine's speed against a fixed number, none does. Line 108's frames of at least `SLOWED.lateFramesMs` are a lower bound that the slowing guarantees (G5). Line 109's wait of three times the lateness can only pass a broken cancel on a slow machine, not fail a sound one. Line 115 compares readings of the same case with each other. That comparison still reads how the load changes within a case, which finding 1 bounds (read).

What matched: the file-length notice. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed that no file grew past the guide of 800 lines, so no file needs a line on one subject (executed).

What matched: each new test against its group. The diff adds no case. It renames two cases and narrows one. Neither name stands anywhere outside this work item's directory, by the crafter's executed search (read). `slowed-page-setting.test.ts` holds `slowingOf` for each value, and this file holds the started app. The absent case does not repeat what that file holds (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether five consecutive hosted `app` jobs pass the file, and how far each slowed case stood from its order in their `case-times-app-*` records. This measures finding 1's margin of √6 under the runner's real load. | `gaps.md` `## Not verified`, the first row; draft #1161 | the orchestrator |
| The whole suite, the lint and the typecheck at the work item's head. The phase record labels them `unverified`, which is honest: the phase ran only the file, the two `logic` files the listing names and the typecheck of `apps/desktop`. | the work item's head | the orchestrator, by the broad gate (contract rule 2) |
| Whether Electron 45.3.3's copy of Chromium's throttler matches the handler on Chromium's mirror that finding 1 reads. Neither the frame nor this round opened that copy. | `frame/design.md:19` | the framer, at the fold of finding 1 |

## Probes

| Command | Result |
|---|---|
| `OWLERY_CASE_TIMES=<scratch>/times-full.json OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/slowed-page.test.ts`, in `apps/desktop` | 3 passed in 9.8 s. Quotient 6.14 on the document the start found and 5.51 on the reloaded one. The loop at 1 read 75.7 to 83.1 ms, and the throttled loops 469.3 to 509.2 ms |
| `OWLERY_CASE_TIMES=<scratch>/times-slow.json OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/slowed-page.test.ts`, in `apps/desktop` | 3 passed in 9.7 s. Quotients 6.94 and 6.26 |
| `gh run download <run> -R MichaelYcJo/owlery -p 'case-times-app-*'` for the four runs of G2, then the `readings` of `test/slowed-page.test.ts` printed with `python3` | The loop at 6 of the case with the variable absent read 553.9, 811.1, 802.4 and 1488.9 ms. The slowed own loops read 659.6 to 1214.1 ms, and the loops at 1 read 102.1 to 308.5 ms |
| `gh api repos/chromium/chromium/contents/third_party/blink/renderer/platform/scheduler/common/thread_cpu_throttler.cc` | `HandleSignal` measures `run_duration` on the clock since `last_resume_time`, caps it at 1000 µs, and busy-waits `run_duration` times the rate less one. `Throttle` signals every 200 µs |
| `git grep -n -E 'SLOWED\.rate / 2\|2 / SLOWED\.rate\|toBeLessThan\(SLOWED\.lateFramesMs\)' HEAD -- apps/desktop/test` | printed nothing, exit 1 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | no file grew past the guide of 800 lines, exit 0 |
