# Inspection: 1795938782-load-flaky-cases-find-their-causes

Audited `b172251e`, the branch's head, against `cad8c3c3`, which `origin/release/v0.3.0` resolves to (`release/v0.3.0@{upstream}` answers nothing in the worktree). The reference is the bodies of #440, #441, #443 and #444 as `gh issue view` printed them on 2026-11-29, and the tree.

**The gate's record.** `trail/gate.md` names `run: 4cbdd0fd against cad8c3c3`. `4cbdd0fd` is an ancestor of HEAD, and `git log --ignore-submodules=none --no-merges --name-only 4cbdd0fd..HEAD ^cad8c3c3` prints one commit, `b172251e`, whose paths are `gaps.md`, `pr.md` and `trail/gate.md` of this work item alone. Executed. The gate's kept output (`<scratchpad>/gate-440b/run.txt` and `suite.txt`) reads `BROAD GATE PASSED … @ 4cbdd0fd`, `tsc --noEmit` first, then 2912 passed and 7 skipped; the gate before it (`gate-440/suite.txt`) reads 1 failed, `theme-controls.test.ts`'s rename case, and 2911 passed. Read.

**The body.** `agentic pr-body 1795938782-load-flaky-cases-find-their-causes --body <scratchpad>/440-body.md --check` exited 0 and printed that the body is `pr.md` above `## From the records` and the records' text below it. Executed.

No `agentory/parity.json` is carried, so no comparison with an original is owed.

## Claims re-run

Every run below was from `apps/desktop` of a `git clone --no-local` of the worktree at `b172251e` under `<scratchpad>/1795938782-load-flaky-cases-find-their-causes/at-base/`, its `node_modules` linked as the worktree links its own, with no other suite on the machine (`ps` showed none) and no load added (load 7 to 8). Built-app files and loaded runs were not re-run: the spawn allows neither.

| Claim | Source | Command | Result |
|---|---|---|---|
| The helper's cases, `endWithHelpers`'s case and the `pull-request.test.ts` cases pass | `trail/phases/phase-2.md:22`, `trail/phases/phase-3.md:7` | `node scripts/test-in-electron.mjs test/timer-bounds.test.ts test/built-app.test.ts test/pull-request.test.ts` at HEAD | holds: exit 0, 2, 1 and 40 cases passed |
| `leastSpan`'s cases are seen red with the 1 ms per timer taken out | `trail/phases/phase-2.md:20` | `sum + ms - 1` edited to `sum + ms` in `test/timer-bounds.ts` of the clone, then `node scripts/test-in-electron.mjs test/timer-bounds.test.ts test/built-app.test.ts` | holds: both cases failed, at `expected 3498 to be greater than or equal to 3500` and `expected 299 to be greater than or equal to 300` |
| `endWithHelpers`'s case is seen red with the read of the helpers alone removed | `trail/phases/phase-3.md:6` | the same command, `const helpers = childrenOf(main);` edited to `const helpers: number[] = [];` | holds: failed at `expected [ 44569 ] to deeply equal [ 44569, 44571 ]`, the helper's id missing from the answer, which is that guard's line |
| `endWithHelpers`'s case fails against the code before the change | `trail/phases/phase-3.md:6` | `test/built-app.ts`, `test/pull-request.test.ts` and `src/daemon/main.ts` restored from `cad8c3c3`, then `node scripts/test-in-electron.mjs test/built-app.test.ts test/pull-request.test.ts` | holds: `TypeError: endWithHelpers is not a function`; the other 40 cases passed |
| The #443 bound still fails a kill that skips its wait | `trail/phases/phase-2.md:21` | HEAD restored, `GATE_KILL_AFTER_MS = 2000` edited to `1000` in `src/daemon/gate.ts`, then `node scripts/test-in-electron.mjs test/pull-request.test.ts -t 'is killed 2 seconds after the signal'` | holds: failed at `expected 2507 to be greater than or equal to 3498` |
| The old order lets a signal at the moment of discovery end the daemon with no stop line, and the new order does not | `trail/phases/phase-1.md:6-11`, `changelog.md:5` | not re-run under load (the spawn forbids loading). The saved `probe-old.txt` and `probe-new.txt` under `<scratchpad>/…/phase-1/` read 6 of 40 and 0 of 40, and the two builds `dist-old/daemon.js` and `dist-new/daemon.js` differ in the order of the handlers and `writeDiscovery` at `:12484-12487` | read: the record matches its saved output. And executed, with no load: `<scratchpad>/…/inspector/test_tmp_run.sh`, which starts each build with a `--require` preload that sends the process SIGTERM right after `renameSync` puts `daemon.json` in place. The old build ended by the signal (status 143), with no stop line, no `listening on` line and `daemon.json` left. The new build exited 0, with one stop line, and removed `daemon.json` |
| The new case of *Scope* item 5 is seen red against the old `LEFT_OPEN`, and the miss message reads as quoted | `trail/phases/phase-4.md:6-14` | not re-run: `work-item-form.test.ts` is a built-app file | unverified, answered by the broad gate, which passed the file at `4cbdd0fd` (16 cases); its red is read only: the old selector names no combobox, so the first Escape closes only the list and the names stay the same |
| The loaded runs of phase 3 (`role-bundle.test.ts`, `daemon-restart.test.ts`) | `trail/phases/phase-3.md:9-14` | not re-run: built-app files under load | unverified, answered by the orchestrator's broad gates (`gaps.md:10`, `:12`) |

**Removes.** Each row of `frame/design.md` *Removes* and each removal `changelog.md` names, read at HEAD. Executed and read:

- The handlers now stand above `writeDiscovery` (`src/daemon/main.ts:117-122`).
- `grep -n 10_000 test/built-app.ts` prints only `STOP_MS`'s margin at `:33`. `#end`, `#start`'s cleanup and `#stopNow` read `APP_END_MS` (`:305`, `:458`, `:467`).
- `daemon-restart.test.ts:206` and `:242` wait `APP_END_MS`.
- The phase 2 `git grep` prints `daemon-client.test.ts:106` and `:238` alone, as the plan's cell says.
- `create` defaults to `CREATION_MS` (`work-item-form.test.ts:121`).
- `LEFT_OPEN` counts `[role="combobox"][aria-expanded="true"]` (`built-app.ts:479`).

`git grep -n 'untilGone(\|endNow(' -- apps/desktop/test` lists no other wait for the built app's main process: the rest wait for daemons, shells, panes and gates.

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | Four causes. #441's and #443's are shown by probes. #444's bound is shown and the throttling behind it is not (Q1). #440's is read and not shown (`frame/design.md:37-40`). The ten runs in a row are out of scope (`:57`). No case can hold #441's order: one that signals from outside "fails only now and then, under load, so it cannot be shown red in one run" (`:47`, `:58`). | the diff, the phase records and the changelog on what was built. `gaps.md:9-11` and `frame/questions.md` Q2 and Q3 on what is not shown. | The probe above contradicts `:47`. A signal the daemon sends itself as `daemon.json` is renamed into place ends the old order with no stop line, every time and with no load. So a case can be shown red in one run, and the order has no case only because none was planted (`trail/phases/phase-1.md:14`, `SURVIVED`). |
| the build | Phases 1 to 4, each with its record (`routing.md` reads `crafter`, and every phase of `frame/plan.md` with a commit has `trail/phases/phase-N.md`). The departures are folded at `frame/plan.md:66`. | the diff, read whole: each wait it changes waits for what the case reads, with a bound. `APP_END_MS` and `endWithHelpers` keep the `[]` assertions, so an app that never ends still fails, and a helper that outlives its main process is now answered. `leastSpan` still fails a skipped wait (re-run above). `CREATION_MS` still fails a creation that hangs, and says how far it went. | phase 1's line 14 repeats the design's "only now and then, under load", which the same probe contradicts |
| the last round | Round 3 reads the merge `0fce07e4`, finds nothing, and confirms round 2's finding. Its target is followed only by records (`4cbdd0fd`'s record, then `b172251e`). | the tree at `0fce07e4`: its hook listing and the merge's one resolution hold at HEAD, which changes no code after it | none |
| the changelog | The four bullets of `changelog.md:5-8`. It names the issues and closes none. | the diff: 6 of 40 and none of 40 match `trail/phases/phase-1.md`'s table. `APP_END_MS` is 30 s, and the hooks hold `STOP_MS`. The fetch case and `create` wait `CREATION_MS`, and `howFar` names the `gh` read, the worktree, its branch and its last commit. | none |
| the orchestrator's part of the pull request body | `pr.md:1-4` closes #440, #441, #443 and #444. `pr.md:6-8` quotes *Scope* items 1, 2 and 5. | the frame's text for each quote | **The issue bodies contradict the closing lines.** <br>• Each *Done when* asks for ten in a row that no party has run: #440 and #441 ten runner runs, #443 ten broad gates, #444 ten broad gates on this Mac. `gaps.md:9-10` and `frame/questions.md` Q2 say so. The two gates at `4cbdd0fd` are one failed and one passed. <br>• #440's first *Done when*, "The cause is named with a run that shows it", is unmet: `frame/design.md:40` reads "read, not shown", and Q3 is open. <br>• #440's body now also names `approval-line.test.ts:218-222` (`createBranched`) as "not yet bounded the same way". <br>• `pr.md:8` quotes `frame/design.md:51`, "`atRestAfterFailure` counts every part that Escape closes", and `src/renderer/work-item-view.ts:1733` contradicts it: the pane's find bar closes at Escape, and `LEFT_OPEN` does not count it. |

**What the closing lines may claim instead.** Read against each issue:

- **#441:** the cause is shown and fixed in the product. Only its ten runner runs are missing.
- **#443:** the bound is set from the timers' resolution and says why. Only its ten broad gates are missing.
- **#444:** the issue's own question is answered with a run. The main process had not ended, and `stop` returned before the helpers only where it killed the main process. What starves the main process is Q1, which no issue holds. Its ten broad gates are missing.
- **#440:** neither its cause nor its ten runner runs stand, and its body names a member of the class that this work does not bound.

Closing #440 is not honest. Closing the other three is honest only if the owner accepts their ten runs as unmet. No *Done when* says that, so the body should not claim it. `pr.md` can name each issue without a closing keyword, saying what this work did and what each issue still waits for, as in:

```markdown
Refs #440, #441, #443 and #444. This pull request leaves each of them open for what its *Done when* still asks.

- #441: the cause is shown and fixed in the daemon. It waits for ten runner runs in a row.
- #443: each bound allows the timers' millisecond and says why. It waits for ten broad gates in a row.
- #444: a probe showed the app's main process still running at the 10 s bound, not a process table read too soon. The bound is 30 s, and `stop` waits for the app's helpers. What starves the main process is `frame/questions.md` Q1. It waits for ten broad gates in a row on this Mac.
- #440: a failed case leaves no dialog open, and a miss says how far the creation went. Its cause is not shown (`frame/questions.md` Q3), and `createBranched` is not yet bounded. It waits for both and for ten runner runs in a row.
```

The third quote is fixed by quoting *Scope* item 5's own sentence, "`test/built-app.ts#LEFT_OPEN` also counts a combobox whose list is expanded", in place of its heading.

**Phase 1's order.** The loaded probe and the reading of `main.ts:117-122` show the cause and the fix well enough. Both handlers are set in the same synchronous run as the write, nothing awaits between them, and every signaller in the tree takes the id from `daemon.json`. The claim beside it, that no case can hold the order, does not hold. Planting the case or rewriting the two sentences is the orchestrator's choice.

```iadd
target: b172251e against cad8c3c3
Verdict: withheld reason: `pr.md:1-4` (the orchestrator) closes #440, #441, #443 and #444, while each issue's *Done when* asks for ten runner runs or ten broad gates in a row that no party has run (`gaps.md:9-10`, `frame/questions.md` Q2), #440's also for a cause named with a run, which `frame/design.md:40` and Q3 leave read and not shown, and #440's body names `approval-line.test.ts:218-222` as not yet bounded; `pr.md:8` quotes "counts every part that Escape closes", which `src/renderer/work-item-view.ts:1733` contradicts; and `frame/design.md:47` with `trail/phases/phase-1.md:14` (the framer, the crafter) say the handlers' order cannot be shown red in one run, which the inspector's probe contradicts: a SIGTERM the daemon sends itself as `daemon.json` is renamed into place ends the old-order build with no stop line, every time and with no load
```

## Run of 2026-11-29 at `d42e89b5`

Audited `d42e89b5`, the branch's head, against `84985880`, which `origin/release/v0.3.0` now resolves to (`release/v0.3.0@{upstream}` and `release/v0.3.0` answer nothing in the worktree). `84985880` is the one commit `cad8c3c3..84985880` holds, #450's line of `CLAUDE.md`, and HEAD does not hold it; the branch's merge base with it is still `cad8c3c3`, so `git diff 84985880...HEAD` is the diff the earlier run read. The reference is the bodies of #440, #441, #443, #444 and #451 as `gh issue view` printed them on 2026-11-29, and the tree.

**The gate's record.** `trail/gate.md`'s newest run is still `4cbdd0fd against cad8c3c3`. `git log --ignore-submodules=none --no-merges --name-only 4cbdd0fd..HEAD ^84985880` prints `b172251e`, `4925a6d5` and `d42e89b5`, every path under this work item's directory, and `git diff --stat 4cbdd0fd HEAD -- . ':!agentory/threads/1795938782-load-flaky-cases-find-their-causes'` prints nothing. Executed. So no code has changed since the earlier run, and its re-run claims stand for the code; this run re-runs only what `d42e89b5` touched.

**The body.** `agentic pr-body 1795938782-load-flaky-cases-find-their-causes --body <scratchpad>/440-body.md --check` exited 0: the body is `pr.md` above `## From the records` and the records' text below it. Executed.

No `agentory/parity.json` is carried, so no comparison with an original is owed.

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The pull request closes none of the four issues and says what each still waits for | `pr.md:1-6`, `frame/plan.md:68` | read `pr.md` whole; `gh issue view 440 441 443 444` for each *Done when* | holds: `pr.md:1` reads `Refs`, no closing keyword stands in the file, and each of lines 3-6 matches its issue's unmet *Done when*, #440's `createBranched` reading among them |
| #441's body now holds the preload's method, and the case goes there | `frame/design.md:47` | `gh issue view 441` | holds: its last paragraph names the `--require` preload that sends SIGTERM as `daemon.json` is renamed, status 143 with no stop line on the old order, exit 0 with one on the new |
| #444's open question is filed as #451 | `frame/plan.md:68`, `pr.md:5` | `gh issue view 451` | holds: #451 is open in milestone 3 and asks what starves the main process, citing the frame's Q1 |
| *Scope* 1 no longer says the order cannot be shown red | `frame/design.md:47`, `:15`, `:58` | `git grep -n -i -E 'shown red\|now and then\|cannot be shown\|not planted' -- agentory/threads/1795938782-load-flaky-cases-find-their-causes`, a sample by wording (rule 12) | holds: `:47` says a case can be planted and goes to #441; `:15` and `:58` defer to `:47` and hold with it. `trail/phases/phase-1.md:14` says the existing case at `daemon-restart.test.ts` fails against the old order "only now and then, under load", which is that case's, a signal from outside, and true; it is the crafter's record of its phase and is read as such |
| The quotes of `pr.md` stand in the frame and hold at HEAD | `pr.md:8-9` | read `frame/design.md:47-48` and `src/daemon/main.ts:116-121` | holds: both are *Scope* items 1 and 2's headings word for word; the handlers stand above `writeDiscovery` |
| The heading of *Scope* item 5, "`atRestAfterFailure` counts every part that Escape closes", holds at HEAD | `frame/design.md:51` | `git grep -n -E '"Escape"' -- src/renderer` from `apps/desktop`, each handler read against `LEFT_OPEN` (`test/built-app.ts:479`) | does not hold. It lists five handlers. The menus' (`menu.ts:171`, `work-item-view.ts:524`, `role="menu"`) and the issue list's (`view.ts:3701`, an expanded combobox) are counted. The find bar's (`work-item-view.ts:1733`) closes it at Escape, and `LEFT_OPEN` does not count it. The sidebar's search field (`sidebar.ts:61`) clears and leaves the search, which `LEFT_OPEN` does not count either. The list names key handlers only, so it is a sample: a `<dialog>` closes at Escape with no handler of its own, and `LEFT_OPEN` counts it |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | As in the earlier run, and now: *Scope* 1 plants no case here, and a case can be planted, in #441 (`:47`). *Scope* 5's heading: `atRestAfterFailure` "counts every part that Escape closes" (`:51`). | #441's body and the earlier run's probe on *Scope* 1. *Scope* 5's own sentence, which says what `LEFT_OPEN` adds, a combobox whose list is expanded. | `frame/plan.md:35` and the tree, on `:51`. The plan's chosen row says "A part Escape closes that is neither a dialog, a menu nor an expanded combobox would stop the hook again". The find bar at `work-item-view.ts:1733` is such a part. The heading is the sentence `pr.md:8` quoted, and the earlier verdict found it contradicted there. `d42e89b5` took the quote out of `pr.md` and left the sentence where it stands |
| the build | Unchanged since the earlier run: no code follows `4cbdd0fd`. | the diff, as the earlier run read it | none |
| the last round | Round 3, target `0fce07e4`. Only records follow it. `d42e89b5` is a fix of the inspection's grounds that no round read, and this run reads it as a verifying round would: `git diff 0fce07e4..HEAD -- agentory/threads/1795938782-load-flaky-cases-find-their-causes` adds `round-3.md`, the gate's record, `gaps.md:13`, `pr.md`, the earlier inspection, `frame/plan.md:68` and `frame/design.md:47`'s rewrite. | the tree, for each added sentence but the one below | the earlier verdict's ground on the Escape claim: the fix took one statement of it out and left `frame/design.md:51` (contract rule 12) |
| the changelog | `changelog.md:5-8`, unchanged. It names the issues and closes none. | the diff, and `pr.md:1`'s `Refs` | none |
| the orchestrator's part of the pull request body | `pr.md:1-6` refers to the four issues and closes none, saying what each waits for. `pr.md:8-9` quote *Scope* items 1 and 2. | each issue's *Done when*; #441's body and #451; the frame's text for each quote | none. `pr.md:5`'s "What starves the main process is #451" names the issue where the question stands, and reads so |

**The earlier grounds.** The `Closes` lines are gone, and each issue's line says what it still waits for, so the first ground is answered. The quote of *Scope* item 5 is gone from `pr.md`, so `pr.md:8` no longer carries the Escape claim, but `frame/design.md:51` still does. That is the one statement left of the second ground. *Scope* 1 now says a case can be planted and where it goes, and #441's body holds the method, so the third ground is answered. `trail/phases/phase-1.md:14` is left as the crafter wrote it, and HEAD does not contradict it: its "only now and then" speaks of the existing case, which signals from outside.

**What answers the rest.** A heading for *Scope* item 5 that says what `LEFT_OPEN` adds, such as "`atRestAfterFailure` counts a field's expanded list as something Escape closes", agrees with its own sentence, with `frame/plan.md:35` and with the tree.

```iadd
target: d42e89b5 against 84985880
Verdict: withheld reason: `frame/design.md:51` (the framer), the heading of *Scope* item 5, says `atRestAfterFailure` "counts every part that Escape closes", which `src/renderer/work-item-view.ts:1733` (the find bar closes at Escape, and `test/built-app.ts:479` `LEFT_OPEN` does not count it) and `frame/plan.md:35` contradict; it is the sentence the earlier verdict found contradicted at `pr.md:8`, and `d42e89b5` removed that quote and left the sentence in the frame
```

## Run of 2026-11-29 at `f5d8752a`

Audited `f5d8752a`, the branch's head, against `84985880`, which `origin/release/v0.3.0` still resolves to. This run re-runs only what changed since the block above (`target: d42e89b5`).

**The gate's record.** `trail/gate.md`'s newest run is still `4cbdd0fd against cad8c3c3`. `git log --ignore-submodules=none --no-merges --name-only d42e89b5..HEAD` prints `b3b777da` (`inspection.md`) and `f5d8752a` (`frame/design.md`), both under this work item's directory, and `git diff --stat 4cbdd0fd HEAD -- . ':!agentory/threads/1795938782-load-flaky-cases-find-their-causes'` prints nothing. Executed. No code has changed since the gate's run.

**The body.** `agentic pr-body agentory/threads/1795938782-load-flaky-cases-find-their-causes --body <scratchpad>/440-body.md --check` exited 0. Executed.

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| `f5d8752a` changes only *Scope* item 5's heading | `f5d8752a` | `git diff d42e89b5..HEAD -- . ':!…/inspection.md'` | holds: one line of `frame/design.md:51`, the heading, now "`atRestAfterFailure` counts a field's expanded list as something Escape closes", and the item's sentences unchanged |
| The new heading holds at HEAD | `frame/design.md:51` | read against `apps/desktop/test/built-app.ts:479` (`LEFT_OPEN`) and `frame/plan.md:35` | holds: `LEFT_OPEN` counts `[role="combobox"][aria-expanded="true"]`, a field's expanded list. The heading claims nothing about the find bar, so `work-item-view.ts:1733` no longer contradicts it, and it agrees with the plan's chosen row |
| No other statement of the old claim stands in the records | the work item's records | `git grep -n -i -E 'every part\|counts every' -- agentory/threads/1795938782-load-flaky-cases-find-their-causes ':!…/inspection.md' ':!…/trail/rounds'`, a sample by wording (rule 12) | holds: it prints nothing |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | As in the block above, with *Scope* item 5's heading now naming what `LEFT_OPEN` adds | its own sentence, `frame/plan.md:35`, the tree | none |
| the build | Unchanged: no code follows `4cbdd0fd` | the diff, as the first run read it | none |
| the last round | Round 3, target `0fce07e4`. Only records follow it. `f5d8752a`'s one line is read above as a verifying round would read it | the tree | none |
| the changelog | `changelog.md:5-8`, unchanged | the diff, `pr.md:1` | none |
| the orchestrator's part of the pull request body | `pr.md`, unchanged since `d42e89b5` | as in the block above | none |

**The ground.** The block above withheld on `frame/design.md:51` alone, and that heading now says what the tree does. With the first block's grounds answered at `d42e89b5`, every party tells one story. The issues stay open for their ten runs, `pr.md` closes none of them, and each stated cause is shown or marked read.

```iadd
target: f5d8752a against 84985880
Verdict: cleared
```

## Run of 2026-11-29 at `1babe32c`

Audited `1babe32c`, the branch's head, against `84985880`, which `origin/release/v0.3.0` resolves to. HEAD now holds the base (`git merge-base --is-ancestor 84985880 HEAD` exits 0). This run reads only what follows the block above (`target: f5d8752a`): `bb1e264c`, which adds that block to `inspection.md`, and the merge `1babe32c`, whose parents are `bb1e264c` and `84985880`.

**The gate's record.** `trail/gate.md`'s newest run is still `4cbdd0fd against cad8c3c3`. `git log --ignore-submodules=none --no-merges --name-only 4cbdd0fd..HEAD ^84985880` lists no path outside this work item's directory. Executed. `git diff --stat 4cbdd0fd HEAD -- . ':!agentory/threads/1795938782-load-flaky-cases-find-their-causes'` prints `CLAUDE.md` alone, one line added, and `git diff 1babe32c^1 1babe32c` is that line, the release's #450. Executed. No code has changed since the gate's run.

**The body.** `agentic pr-body agentory/threads/1795938782-load-flaky-cases-find-their-causes --body <scratchpad>/440-body.md --check` exited 0. Executed.

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The merge brings only the release's line of `CLAUDE.md` | `1babe32c` | `git show --stat 1babe32c`; `git diff 1babe32c^1 1babe32c` | holds: `CLAUDE.md`, 1 insertion, the bullet "A heavy check runs where its input changed, and a merge of another work runs only what that merge touches" |
| The line asks this work for no screenshot run | `CLAUDE.md` (the added bullet) | `git diff --name-only 84985880...HEAD \| grep -E 'src/renderer\|test/screenshots.ts\|docs/design.md\|\.png$'` | holds: exit 1, nothing printed. The work's diff touches none of the paths the line names, and commits no shot. `test/screenshots.test.ts` is in the diff for its `afterAll` bound alone (`trail/phases/phase-3.md:5`), and the line does not name it |
| The line asks for no second broad gate | the same bullet: the broad gate runs "again only where code changed after it" | the `4cbdd0fd..HEAD` diff above | holds: only `CLAUDE.md` and this work item's records follow the gate's commit |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | Unchanged since `f5d8752a`. Its *Grounding* cites `CLAUDE.md` with `Heavy commands` for which commands the phases run, and the added bullet leaves that rule as it was | the tree | none |
| the build | Unchanged: no code follows `4cbdd0fd` | the diff, as the first run read it | none |
| the last round | Round 3, target `0fce07e4`. Only records and the release's line of `CLAUDE.md` follow it | the tree | none |
| the changelog | `changelog.md:5-8`, unchanged | the diff, `pr.md:1` | none |
| the orchestrator's part of the pull request body | `pr.md`, unchanged since `d42e89b5`. It names no base tip and no merge | as in the earlier blocks | none |

**The ground.** The merge adds one rule of the repository's working. It changes neither the code nor any record of this work, and neither the design, the build, the rounds, the changelog nor `pr.md` speaks of what it amends. What it asks after a merge is either nothing for this work (a screenshot run) or already met (no second broad gate).

```iadd
target: 1babe32c against 84985880
Verdict: cleared
```
