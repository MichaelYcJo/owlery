# Phase 2: 1798691977-the-suites-waits-cost-no-machine-time

## What this phase found

**The rest holds across the steps of a chain only because the loop hands it on.** `chain-stages.ts#acrossSteps` calls `waits.ts#until` anew at each step, and a new wait reads at once, so a find that reads git was read twice with no rest between at each step. `acrossSteps` now measures its read with `waits.ts#holding` and gives the time to the next wait as `Wait.heldMs`, and that wait rests for it before its first read. Judged against S5 of `frame/design.md`: the caller of `c.until` made one wait, whatever its loop does.

Gap of the frame: *Scope* item 3 says that a wait never rests less than its interval, and S5 that it fails no later than its bound and one read. The two meet in the last rest before the bound. Taken: a rest longer than the interval ends at the bound, and may there be shorter than the interval; a rest of the interval is what it was, and may end up to one interval past the bound, as before this phase. So a wait whose reads cost nothing reads when it read before. A round reads the result in `apps/desktop/test/waits-calls.test.ts`, the case opening "ends at the bound".

**What a longer rest makes a case miss.** The 39 test files outside the layer `app` that hold a wait whose find starts a process, listed by a parse of the calls of `until` and `within` that follows the helpers by name, ran once each with the rest at 40 times the read in place of 4, in four runs. All passed. 200 of their waits rested over 200 ms, and the longest rest was 5.1 s. The one wait that ran out there is `chain-route-left.test.ts`'s, whose running out is the case's fact. So no case of those files stands on a state that passes within ten times its rest on this machine. The same parse found no async find that starts a process and waits for it, so what an async read does after it gave the thread back, which is not measured, costs nothing today. A cheap read that the machine holds up counts as held too: the longest rest after one was 60 ms.

**Before and after,** ten files once each on 2026-12-31, on a machine other sessions used, with a copy of `waits.ts` that wrote down each wait with a read over 4 ms or a rest over 20 ms, first with no rest but the interval and then with the rest: `chain-route-change`, `chain-session-records`, `chain-word-during-build`, `daemon-branch-follow`, `daemon-branch-name`, `daemon-word`, `daemon-word-own-routing`, `daemon-route-commit`, `daemon-unruled-questions` and `chain-judgment-cut`. No case failed in either.

| | Before | After |
|---|---|---|
| Time of the ten files, summed | 459 s | 364 s |
| Time of the run | 154 s | 124 s |
| Thread held by the reads of those waits | 20.3 s | 6.3 s |
| Longest rest beyond the interval | none | 384 ms, in `chain-word-during-build.test.ts`, the wait for the commit of the phase's record, after a read of git of 96 ms |

Each of the ten files was faster in the second run, by 2.7 to 29 s. The load was not the same in both, so the figures give a direction. 12 waits of the second run rested over 100 ms.

The new cases were seen red against each break of `polled`, `holding` and `REST_RATIO`: a rest of 3 times, a rest with no interval under it, a rest past the bound, no rest for a read before the wait, no rest by the read at all, the option not handed on, and the awaited part of a read counted as held:

```
agentic mutate apps/desktop/test/waits.ts --replace 'export const REST_RATIO = 4;' 'export const REST_RATIO = 3;' --replace 'rest > poll ?' 'rest > 1 ?' --replace 'Math.min(rest, deadline - now)' 'rest' --replace 'if (call.heldMs !== undefined) await' 'if (false) await' --replace 'await rested(heldMs, now);' 'await rested(0, now);' --replace 'what, read, heldMs: options.heldMs }' 'what, read }' --replace 'const { given, heldMs } = holding(find);
      const last = await given;' 'const from = performance.now();
      const last = await find();
      const heldMs = performance.now() - from;' --tests "pnpm --filter @owlery/desktop run test test/waits-calls.test.ts --bail 1 -t 'the rest of a wait'"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (74.7s)
```

The seam to `chain-stages.ts#acrossSteps`, the time not handed on and handed on as none, seen red by the case opening "is that long on the machine's clock":

```
agentic mutate apps/desktop/test/chain-stages.ts --replace '{ read, heldMs });' '{ read });' --replace 'heldMs = look.heldMs;' 'heldMs = 0;' --tests "pnpm --filter @owlery/desktop run test test/waits-calls.test.ts --bail 1 -t 'the rest of a wait'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (15.9s)
```

The search for what the pull request changed. The time between two reads of a wait:

```
git grep -nE '`POLL_MS`|every `poll`|The time between two reads, in|between two reads of a state|no longer than it needs|필요한 만큼만' -- docs/testing.md docs/testing.ko.md apps/desktop/test
git grep -nE 'read every [0-9]+ ms|every `(PAGE_)?POLL_MS`|How long a wait for a state lets pass' -- apps/desktop docs scripts CLAUDE.md
```

- `apps/desktop/test/waits.ts`, the comment of `PAGE_POLL_MS`, and `apps/desktop/test/built-app.ts`, "every `PAGE_POLL_MS`": a read of the page sends a message and gives the thread back, so its rest is the interval.
- `apps/desktop/test/launch.ts`, `apps/desktop/test/launch-measurement.test.ts` and `apps/desktop/measurements/built-app-launch.md`, "read every 10 ms": reads of the page, the same.

The bound of a wait over a chain's stages, which phase 1 changed, by the search of R1 in `frame/design.md`; every place it printed is new, rewritten or a `stands` row of R1's table:

```
git grep -nE 'chain client|client of a chain|Each wait below takes|One wait over the whole|과정 전체를 한 번에|chain once it is in the state|Each wait here has the bound|Each wait is for the chain' -- docs scripts CLAUDE.md apps/desktop
```

The slowed run is the orchestrator's: row 2 of `gaps.md` holds its command, its parts and its bound.

Cases that drive another program: none in `apps/desktop/test/waits-calls.test.ts`: its new cases call the waits in their own process, on clocks they move or with a read that blocks the thread; none in `apps/desktop/test/waits.ts`, `apps/desktop/test/chain-stages.ts`: the waits themselves, which read what the caller's find reads.
