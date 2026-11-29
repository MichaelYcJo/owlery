# Phase 2: 1795938782-load-flaky-cases-find-their-causes

## What this phase found

- **The frame does not hold for two of the eight lines it lists.** `daemon-client.test.ts:106` (`ms >= 600`) and `:238` (`Date.now() - started >= 400`) bound a span that no timer of the product's measures. `src/main/daemon-client.ts#ensureDaemon` and `#stopDaemon` each set `deadline = Date.now() + timeoutMs` after the case's own `Date.now()` and refuse only once `Date.now()` has reached it. Both ends of the span read the same clock, and the loop's `setTimeout` of 100 ms or 50 ms only paces the reads. So the measured span is at least the timeout, with nothing early by a millisecond, and those two bounds hold as they stand. They are no instance of the class (contract rule 12), and the crafter left them unchanged. Routing them through the helper with no timer would only make the plan's search print nothing, which bends the code to a check (contract rule 18). The `git grep` of the plan's *Verified by* cell therefore prints these two lines, and only these, at this phase's close:

  ```
  apps/desktop/test/daemon-client.test.ts:106:    expect(ms).toBeGreaterThanOrEqual(600);
  apps/desktop/test/daemon-client.test.ts:238:    expect(Date.now() - started).toBeGreaterThanOrEqual(400);
  ```

  Judged against `frame/design.md` *Scope* item 2, whose own test is "each line read for whether its bound is a sum of product timers". This is a departure from the frame and from the plan's *Verified by* cell, which says the search prints nothing.
- **The six lines of the class, each with the number of timers its span chains, read from the product's code:**

  | Case | Timers | Read at |
  |---|---|---|
  | `pull-request.test.ts` *is killed 2 seconds after the signal* | 2: the limit of 1.5 s, and the kill's `GATE_KILL_AFTER_MS` | `src/daemon/github.ts#runProcess` |
  | `daemon-restart.test.ts` *ends within 15 seconds a press of the refresh button* | 1: the page's `world.after(ANSWER_WAIT_MS)` | `src/renderer/view.ts#answerWaits` |
  | `daemon-word.test.ts` *ends at its close a commit under way* | 1: the close's `setTimeout(commitCloseWaitMs)` | `src/daemon/daemon.ts#close` |
  | `daemon-word.test.ts` *answers a readLists once listsWaitMs has passed* | 1: `setTimeout(listsWaitMs)` | `src/daemon/daemon.ts`, the lists' wait |
  | `worktrees.test.ts` *ends a commit whose pre-commit hook never ends at the limit* | 1: the limit's `setTimeout(until - Date.now())` | `src/daemon/worktrees.ts`, the commit's run |
  | `worktrees.test.ts` *ends a commit whose pre-commit hook ignores SIGTERM* | 2: the limit's timer, and `COMMIT_END_GRACE_MS` after the signal | the same |

  Each bound now reads `leastSpan(<one argument for each timer>)`, from `test/timer-bounds.ts`, with a comment naming the timers. The page's timer of `daemon-restart.test.ts` is Chromium's, not Node's. The crafter gave it the same millisecond, since its case reads the span with the suite's `Date.now()` across two processes, and a bound 1 ms looser still fails a skipped 10 s wait.
- **Lines of the frame's class search that stay, beside the two the frame names** (`gate.test.ts:98`, `claude-adapter.test.ts:519`): `worktrees.test.ts:773` (`>= 1900` of a 2 s wait) already allows a margin. `terminal-basics.test.ts:972` and `:1023` and `work-item-menu.test.ts:459` already allow 1 ms, for another cause that their comments name: the page's own clock, which rounds to a part of a millisecond. The other lines of `git grep -n -E 'toBeGreaterThanOrEqual\(' -- apps/desktop/test` bound a count, a position or an order of timestamps, and no span.
- **Seen red.** Before `test/timer-bounds.ts` existed, `node scripts/test-in-electron.mjs test/timer-bounds.test.ts` failed with `Cannot find module './timer-bounds'`. After the commit, `agentic mutate test/timer-bounds.ts --replace "sum + ms - 1" "sum + ms"` read `red`: both cases failed, at `expected 3498 to be greater than or equal to 3500` and `expected 299 to be greater than or equal to 300`. `--replace "sum + ms - 1" "sum + ms - 2"` read `red` too, at `expected 3497 to be less than 3496` and `expected 298 to be less than 298`. So each case holds the bound from both sides.
- **The bound still fails a skipped wait.** `agentic mutate src/daemon/gate.ts --replace "GATE_KILL_AFTER_MS = 2000" "GATE_KILL_AFTER_MS = 1000"`, run against `pull-request.test.ts -t 'is killed 2 seconds after the signal'`, read `red` at `expected 2503 to be greater than or equal to 3498`.
- **Runs, from `apps/desktop`, no load added**, each passing: `node scripts/test-in-electron.mjs test/timer-bounds.test.ts test/pull-request.test.ts test/daemon-client.test.ts` (2, 40 and 29 cases), `test/worktrees.test.ts` (120), `test/daemon-word.test.ts` (53), and `test/daemon-restart.test.ts` (10), each its own command.
