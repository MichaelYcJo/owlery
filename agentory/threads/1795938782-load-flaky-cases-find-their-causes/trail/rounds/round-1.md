# Review round 1: 1795938782-load-flaky-cases-find-their-causes

```iadd
target: 25499c3e against release/v0.3.0
```

The round read the branch against its merge base `aced9dfb` with `origin/release/v0.3.0`. It read the records whole at `25499c3e`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md` to `phase-4.md`. No `pr.md` stands yet. This is the first round, so no earlier round's coordinates were carried. No `agentory/parity.json` is declared.

## Findings

### 1. The frame still states the facts the fold departed from, beside the fold row that records the departures

```iadd
severity: should
location: `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md:32`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md:48`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md:49`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md:72`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md:94`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md:100`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/plan.md:42`
evidence: executed `git grep -n -E 'toBeGreaterThanOrEqual\((3500|600|400|10_000|300|WAIT_MS|LIMIT_MS|LIMIT_MS \+ COMMIT_END_GRACE_MS)\)' -- . ':!agentory/threads/1795938782-load-flaky-cases-find-their-causes'` (prints `apps/desktop/test/daemon-client.test.ts:106` and `:238`, exit 0); executed `grep -rn -F "prints nothing" agentory/threads/1795938782-load-flaky-cases-find-their-causes`; executed `grep -rn -F "exported constant" agentory/threads/1795938782-load-flaky-cases-find-their-causes`; read `apps/desktop/test/built-app.ts:96`, `:102`, `:455-459`, `apps/desktop/test/work-item-form.test.ts:52`, `git show 62c13e34:apps/desktop/test/built-app.ts` lines 401 and 413
```

Why it matters: the fold commit `25499c3e` rewrote *Scope* item 5 and the last paragraph of *Removes*. It recorded the other departures in a new row of `frame/plan.md` *Judgments of the run* (`plan.md:66`). The sentences those departures contradict still stand. The inspector and the settle read the frame as the statement of what the work does, so each sentence below gives them a fact the tree does not hold. Contract rule 19 says a correction written beside the sentence it corrects leaves both for the next reader to choose between.

The sentences the target contradicts:

- `design.md:32`, *Grounding*, the search row: "*Scope* item 2 changes each of them, so after phase 2 the search prints nothing, and no line is kept." At `25499c3e` the search prints `daemon-client.test.ts:106` and `:238` (executed above). `trail/phases/phase-2.md` says why they stay.
- `plan.md:42`, phase 2's *Verified by* cell: the same search "prints nothing". It prints two lines.
- `design.md:48`, *Scope* item 2, names `daemon-client.test.ts:106` and `:238` among the bounds that are "a sum of product timers with no margin". The crafter showed that they are not. Each bounds a `Date.now()` deadline loop of `src/main/daemon-client.ts#ensureDaemon` and `#stopDaemon`, and the case's clock is read before the deadline is set (`daemon-client.test.ts:39-43`, `:236-238`). The round read the same and confirms the crafter's reading below. The sentence is dated to `62c13e34`, and it is wrong at that commit too.
- `design.md:49`, *Scope* item 3: the constant replaces "the literal `10_000` at `#end` and at `#start`'s cleanup". The list of waits is "`built-app.ts:253` and `:413`", and it says "Every other wait in that list is for a daemon, a shell, a gate or a pane". At `62c13e34`, `built-app.ts:401` is `#stopNow`'s `endNow(` of the app's main process. The same `git grep` lists it, and the target changes it (`built-app.ts:455-459`).
- `design.md:94`, *Removes*: the 10 s wait's coordinate is "`built-app.ts#end` and the cleanup of `#start`". `#stopNow` is missing.
- `design.md:72`, *Data & interfaces*: "an exported constant for the app's end, one for the creation's wait, the helper of the timer bound". At the target, `CREATION_MS` is a module constant of `work-item-form.test.ts:52`, and it is not exported. The sentence does not name `STOP_MS` (`built-app.ts:102`) or `endWithHelpers` (`built-app.ts:129`).
- `design.md:100` calls `CREATION_MS` a harness constant. It stands in a test file, not in `test/built-app.ts`.

The searches are a sample under contract rules 12 and 19. They find a statement of these facts in other words only where the round read the file whole. The round did read `design.md`, `plan.md`, `questions.md`, `gaps.md` and `changelog.md` whole, and it found no other statement. `frame/plan.md:64` is an empty row, `| | | | |`, at the head of *Judgments of the run*. It states nothing, so this finding does not count it.

```markdown
design.md:32, the search row's *What it showed* cell, replace from "*Scope* item 2 changes each of them" to "no line is kept.":
*Scope* item 2 changes the lines of `daemon-restart.test.ts`, `daemon-word.test.ts`, `pull-request.test.ts` and `worktrees.test.ts`. `daemon-client.test.ts:106` and `:238` bound a `Date.now()` deadline loop that no product timer measures, so after phase 2 the search prints those two lines alone (`trail/phases/phase-2.md`).

plan.md:42, replace "` prints nothing." with:
` prints `apps/desktop/test/daemon-client.test.ts:106` and `:238` alone, the two deadline loops *Scope* item 2 leaves as they stand.

design.md:48, replace "At `62c13e34` that gives `pull-request.test.ts:214`, `daemon-client.test.ts:106` and `:238`, `daemon-restart.test.ts:298`," with:
At `62c13e34` that gives `pull-request.test.ts:214`, `daemon-restart.test.ts:298`,
and after "`claude-adapter.test.ts:519` (`KILL_AFTER_MS - 50`) already allow a margin, and stay." add:
`daemon-client.test.ts:106` and `:238` stay too: each bounds a deadline loop of `src/main/daemon-client.ts` that reads `Date.now()` at both ends and chains no product timer.

design.md:49, replace "in place of the literal `10_000` at `#end` and at `#start`'s cleanup." with:
in place of the literal `10_000` at `#end`, at `#start`'s cleanup and at `#stopNow`'s `endNow`.
and replace "At `62c13e34` those are `built-app.ts:253` and `:413`, and `daemon-restart.test.ts:204` and `:240`." with:
At `62c13e34` those are `built-app.ts:253`, `:401` and `:413`, and `daemon-restart.test.ts:204` and `:240`.

design.md:94, the *Coordinate* cell of the first 10 s row:
`apps/desktop/test/built-app.ts#end`, the cleanup of `#start`, and `#stopNow`

design.md:72, replace "an exported constant for the app's end, one for the creation's wait, the helper of the timer bound, and `BuiltApp#stop`'s answer" with:
the exported constants `APP_END_MS` and `STOP_MS` and the exported function `endWithHelpers` of `test/built-app.ts`, the constant `CREATION_MS` of `test/work-item-form.test.ts`, the helper `leastSpan` of `test/timer-bounds.ts`, and `BuiltApp#stop`'s answer

design.md:100, replace "harness constants for the bounds (`APP_END_MS`, `STOP_MS`, `CREATION_MS`)" with:
constants for the bounds (`APP_END_MS` and `STOP_MS` in the harness, `CREATION_MS` in `work-item-form.test.ts`)
```

```iadd
verdict: fixed ded60c34
location: `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md`
answer: The orchestrator's fold `ded60c34` applied the fix to `frame/design.md` (the search row at :32, *Scope* items 2 and 3 at :48 and :49, *Data & interfaces* at :72, *Removes* at :94 and its last paragraph) and to `frame/plan.md`'s phase 2 *Verified by* cell. The fix pass read each sentence against HEAD and wrote no code for this finding. After the fix the evidence's searches, run again from the top level, print: the `git grep` of phase 2 prints `apps/desktop/test/daemon-client.test.ts:106` and `:238` alone, the two deadline loops the frame now says stay; `grep -rn -F "prints nothing"` over the work item prints only `trail/phases/phase-2.md:12`, which states the plan's cell as it stood when phase 2 closed and stays as that phase's record; `grep -rn -F "exported constant"` prints `trail/phases/phase-3.md:5`, a quotation of *Data & interfaces* as it stood when phase 3 closed, and `frame/design.md:49`, `:72` and `:94`, each now naming the constant `test/built-app.ts` exports.
```

### 2. The miss message's reading claims to tell a creation that stalled from an answer that never reached the window, and three steps after the commit leave the same traces

```iadd
severity: should
location: `apps/desktop/test/work-item-form.test.ts:100-103`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md:50`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/questions.md:15`, `agentory/threads/1795938782-load-flaky-cases-find-their-causes/gaps.md:11`
evidence: read `apps/desktop/src/daemon/daemon.ts:1176-1205`, `apps/desktop/src/daemon/repositories.ts:414-419`, `apps/desktop/test/work-item-form.test.ts:100-118`, `apps/desktop/src/renderer/issue-field.ts:78-88`; executed `grep -rn -F "did not reach the window" agentory/threads/1795938782-load-flaky-cases-find-their-causes apps/desktop/test/work-item-form.test.ts` and `grep -rn -F "never reached the window" agentory/threads/1795938782-load-flaky-cases-find-their-causes`
```

Why it matters: Q3 is the question the next miss on the runner is meant to answer. The orchestrator and the next framer are the parties who will read the message against it. `howFar`'s docstring (`work-item-form.test.ts:100-103`) says: "A miss that names a folder, a branch and a commit is a creation whose answer did not reach the window". Q3's *Options* cell says the same: "a worktree, a branch and a commit standing mean that the answer did not reach the window". *Scope* item 4 (`design.md:50`) says the message "tells a creation that stalled in the daemon apart from an answer that never reached the window". `gaps.md:11` says "the miss message now says which".

The daemon's creation (`daemon.ts:1176-1205`) runs these steps in order:

1. `pickedIssue`.
2. `createWorktree`, which makes the folder and the branch.
3. `recordPicked`, which makes the commit.
4. `beginSetup` (awaited).
5. `store.addWorkItem`.
6. `readBranch` (awaited, git under load).
7. `startSetup` and `startSession`.
8. The send of `workItemCreated`.

A creation that stalls at step 4, 6 or 7 leaves the folder, the branch and the record's commit standing, with no answer sent. The message then reads, by the docstring and by Q3, as an answer that never reached the window. The frame lists the same steps in `plan.md:10` and `design.md:40`. So the claim was wrong when it was framed, and the code carries it into the docstring. What the message can tell apart is a creation that stopped before the record's commit from one that went past it.

There is a second, smaller limit. `howFar` lists every `issue view` call the stand-in noted since the file's `beforeAll`. The form's own `readIssue`, sent for a typed number (`issue-field.ts:88`), is among them. So "gh was asked …" does not show that this creation asked. The case that creates from #41 checks `ghCalls()` against `[]` first, so that case is clear of it.

`store.addWorkItem` writes `repositories.json` before step 6 (`repositories.ts:414-419`). Reading that file would split steps 4 and 6-8 further. The fix below corrects the claim and leaves that read to the fix pass's judgment.

```typescript
  /**
   * How far a creation went, read from what it leaves outside the window: each read of an issue the stand-in for `gh` noted
   * (the form's own reads of a typed number among them), whether the worktree's folder stands, the branch it holds, and the
   * subject of its last commit. A miss that names no folder stalled before the worktree was made. One that names the folder
   * and the branch with the issue's record as the last commit went past the record's commit: it stalled in the setup, the
   * read of the branch or the start of the pane, or its answer did not reach the window, which this message does not tell apart.
   */
```

For `questions.md:15`, the *Options* cell, replace "a worktree, a branch and a commit standing mean that the answer did not reach the window; their absence names the step that stalled." with: "a worktree, a branch and the record's commit standing mean the creation went past its commit, and stalled in the setup, the read of the branch or the start of the pane, or its answer did not reach the window; their absence names an earlier step." For `design.md:50`, replace the last sentence with: "So the next miss on the runner tells a creation that stalled before its record's commit apart from one that went past it, which neither probe could show." For `gaps.md:11`, replace "the miss message now says which" with "the miss message now says whether the creation went past its record's commit".

```iadd
verdict: fixed f2530438
answer: `f2530438` writes the paste-ready docstring into `work-item-form.test.ts` as the finding gives it, and the replacement it gives into `gaps.md:11`. The orchestrator's fold `ded60c34` applied the replacements of `frame/design.md:50` and `frame/questions.md:15`. The fix pass did not add the read of `repositories.json` the finding leaves to its judgment: it would split the steps after the record's commit by one more trace, but the frame's fold and Q3 speak of the record's commit alone, and a new trace would need the fold and the miss message shown again; it is left for the framer if the next runner miss names the record's commit. `node scripts/test-in-electron.mjs test/work-item-form.test.ts` from `apps/desktop`, alone, passed 16 of 16 after the commit. The evidence's searches, run again: `grep -rn -F "did not reach the window"` prints `gaps.md:11`, whose row asks the open question in those words; `frame/questions.md:15`, Q3's question and its folded *Options* cell, which names a lost answer as one of the cases past the commit; and `work-item-form.test.ts:104`, the new docstring, which says the message does not tell it apart. `grep -rn -F "never reached the window"` prints `frame/design.md:40`, the framer's reading of the cause at `62c13e34`, which names the two possibilities and claims nothing of the message.
```

### 3. The three `beforeAll` hooks of `machine-dialog.test.ts` that start the built app keep Vitest's 10 s, where the start's own waits and its new cleanup bound are 30 s

```iadd
severity: should
location: `apps/desktop/test/machine-dialog.test.ts:56`, `apps/desktop/test/machine-dialog.test.ts:264`, `apps/desktop/test/machine-dialog.test.ts:368`
evidence: read `apps/desktop/vitest.config.mts:26-38`, `apps/desktop/test/machine-dialog.test.ts:52-59`, `:251-267`, `:348-371`, `apps/desktop/test/built-app.ts:293-308`, `:529-541`; executed an awk listing of each `beforeAll` hook's closing line in the built-app files that call `BuiltApp.start` (every other one sets `120_000` or `240_000`)
```

Why it matters: *Scope* item 3's own grounds are "Vitest's default hook timeout is 10 s, so an `afterAll` that sets none needs one". The `app` project sets no `hookTimeout` (`vitest.config.mts:38`). The diff gave the three `afterAll` hooks of `machine-dialog.test.ts` `STOP_MS`. It left the `beforeAll` hooks beside them at 10 s, and each of those awaits `BuiltApp.start` and then `app.until`. In `start`, `listed` waits up to 30 s for the page (`built-app.ts:529-534`) and `until` waits 15 s. On a failure, the diff now gives the main process `APP_END_MS` in the cleanup (`built-app.ts:305`). A 10 s hook cannot hold any of these.

Under the load the frame measured, the cases that start and stop the app took 12 to 13 s each (`trail/phases/phase-3.md`). A start past 10 s is then plausible, but it is not measured. When the hook times out, the start goes on in the background. The `afterAll` at `:59` calls `app.stop()` on an `app` that was never set, so it throws. The app the start later returns is stopped by nobody. That is the outlived process the frame's *What the daemon could do beyond the issue* names. Every other built-app file gives its starting `beforeAll` `120_000` or `240_000`.

This condition stood before the diff. The diff's change to `#start`'s cleanup is what makes these hooks part of the class: a hook that awaits a wait of `APP_END_MS` needs a timeout that holds it. `trail/phases/phase-3.md` read only the callers of `stop`.

```typescript
// apps/desktop/test/machine-dialog.test.ts, at each of :56, :264 and :368, the close of the `beforeAll` that starts the app:
  }, 120_000);
```

```iadd
verdict: fixed 483d7370
answer: `483d7370` closes each of the three `beforeAll` hooks that start the app at `:56`, `:264` and `:368` with `120_000`, the time every other built-app file gives its starting hook. An awk listing of each `beforeAll` closing line in the test files that call `BuiltApp.start` or `startWithPane`, run after the commit, prints no starting hook without `120_000` or `240_000`; it prints `layers.test.ts:137` alone, a `process` file whose hook starts no app and gives 60 s. `node scripts/test-in-electron.mjs test/machine-dialog.test.ts` from `apps/desktop`, alone, passed 11 of 11, with the load near 7. For the orchestrator to fold: *Scope* item 3 (`frame/design.md:49`) names only hooks and cases that await `stop`, and its sentence "an `afterAll` that sets none needs one: `machine-dialog.test.ts:58`, `:266` and `:370`" now also reaches a hook that awaits `start`, whose cleanup waits `APP_END_MS`: the three `beforeAll` hooks of `machine-dialog.test.ts` at `:56`, `:264` and `:368`.
```

## Confirmations

What matched: *Scope* item 1. At `apps/desktop/src/daemon/main.ts:117-122` the two `process.on` lines stand after the last `await` (`readyOf`) and before `writeDiscovery`, with nothing awaited between them. So no signaller that reads `daemon.json` can reach the daemon before its handlers are set. The comment names #441. Read.

What matched: phase 1's record of the race is enough by the frame's grounds. *Scope* item 1 and the acceptance row ask for the probe's method, 40 signals at the moment of discovery under load against each order, with the counts in the phase record. They also ask for at least one signal-ended daemon with the old order. `trail/phases/phase-1.md` gives 6 of 40 with the old order and 0 of 40 with the new one, at the loads it names, and it names the departure from the plan's clone and its cause. It discloses the third loaded start and the surviving mutant. If the order did nothing, 0 of 40 at the old order's rate of 34 in 40 would come about once in some 700 runs ((34/40)^40). The probe signalled SIGTERM alone, and SIGINT's handler moved in the same line pair. The probe script lived in the crafter's scratch directory and is not in the tree, so the record's description is the only lasting copy of the method. Read.

What matched: *Scope* item 2 and `leastSpan` (`apps/desktop/test/timer-bounds.ts:16`). A Node timer fires when the loop's clock, in whole milliseconds read at the set, has passed its time, so it is less than 1 ms early in real time. `Date.now()` floors at both ends. So a chain of n timers measures at least the sum less n, which is the bound the helper gives. A skipped timer still fails: phase 2's mutant halved `GATE_KILL_AFTER_MS` and read 2503 against 3498. In each of the six call sites the case's clock is read before the product's first timer is set: `pull-request.test.ts:213`, `worktrees.test.ts:1481` (before `commitRunner` computes `until`, `worktrees.ts:1404`), `daemon-word.test.ts:604` and `:835` (`daemon.ts:1007`, `:1114`), and `daemon-restart.test.ts:295`. The timer counts written at each call match `worktrees.ts:1307-1315` and `github.ts#runProcess`. Read.

What matched: phase 2's departure. `daemon-client.test.ts:106` and `:238` hold as written, because `ensureDaemon` and `stopDaemon` set `deadline = Date.now() + timeoutMs` after the case's clock is read (`daemon-client.test.ts:39`, `:236`) and refuse only once `Date.now()` has reached it (`src/main/daemon-client.ts:106-117`, `:158-162`). Read.

What matched: *Scope* item 3 and `endWithHelpers` (`apps/desktop/test/built-app.ts:129-144`). It reads the children of the main process before the signal, waits for the main process, the daemon and the helpers within `APP_END_MS`, kills what is left, and answers it. `STOP_MS` covers `APP_END_MS`, the kill's 5 s and a margin, and every hook and case that awaits `stop` holds it. The round listed the callers with `git grep -n -E '\.stop\(\)|stopNow\(\)' -- test` and read each one's timeout. Executed.

What matched: *Scope* item 5. The `aria-expanded` list of the Issue field can be open only while the field has the focus, since `blur` closes it (`apps/desktop/src/renderer/issue-field.ts:156-157`). So the Escape the hook sends reaches the field, and the `role="combobox"` selector names no fold of the sidebar. A combobox that Escape does not close is still named, and the hook throws on it. The wider count therefore hides no part that stays open. Read.

What matched: the new cases pass at `25499c3e`. `timer-bounds.test.ts` (2), `built-app.test.ts` (1) and `pull-request.test.ts` (40) passed in one command, and `work-item-form.test.ts` (16) passed alone, the hook's new case among them. Executed.

One gap is no finding. The name of the case at `apps/desktop/test/built-app.test.ts:11` says it "waits for the helpers". The case shows only the kill at the bound: a helper that ends within the bound and is then not answered is not shown there. The `[]` that `role-bundle.test.ts` and `machine-dialog.test.ts` expect from `stop` with the app's real helpers is what holds the wait.

The base's check, `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, exited 0 before this record stood. It printed that the pull request's state is unknown, that it reads the working tree, that it did not read the pull request's body, and three lines. The first said `routing.md` declares the review chain while `trail/rounds/` holds no round. The other two said git carries no `trail/gate.md` and no `inspection.md`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the 30 s bounds of the app's end and of the creation's view hold in ten broad gates and ten runner runs in a row, as the four issues ask | `frame/questions.md` Q2, `gaps.md:9-10` | the orchestrator's broad gates and the pull request's `check` |
| Whether a bound of 30 s for the app's end lets through a quit that has grown slow, which 10 s caught. No policy document states how fast the app quits, and the frame chose the bound on the probes | `apps/desktop/test/built-app.ts:96`, `frame/plan.md` *Alternatives considered* | the orchestrator, with the owner where a quit time is a product rule |
| The typecheck and the `test:unit` and `test:app` suites over the changed files, labelled `unverified` in `gaps.md:7-8`, which is an honest label: no phase ran them | `gaps.md:7-8` | the orchestrator's broad gate |
| What throttles the background-started app under load | `frame/questions.md` Q1 | a measurement the orchestrator orders |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/timer-bounds.test.ts test/built-app.test.ts test/pull-request.test.ts`, from `apps/desktop` | exit 0: 3 files, 43 cases passed |
| `node scripts/test-in-electron.mjs test/work-item-form.test.ts`, from `apps/desktop`, alone, with the load near 8 | exit 0: 16 cases passed, the hook's case 535 ms, the fetch case 10 193 ms |
| phase 2's `git grep` of the plan's *Verified by* cell, from the repository's top level | exit 0: `daemon-client.test.ts:106` and `:238` |
| `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, before the record | exit 0, with the lines this record quotes under *Confirmations* |
