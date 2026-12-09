# Inspection: 1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate's newest run is at `89013e36`, and only the work item's records follow it | `trail/gate.md:6` | `git log --ignore-submodules=none --no-merges --name-only 89013e36..HEAD ^57e7f676` | holds: `89013e36` is an ancestor of HEAD, and `72e560ba`, `6b7bb070` and `6ee41242` touch paths under `agentory/threads/<item>/` alone (executed) |
| The body file is `pr.md` above `## From the records` and the records' copy below it | the body file the prompt names | `agentic pr-body <item> --body <file> --base 57e7f676 --check` | holds: exit 0, `matches` (executed) |
| No commit after the last round's target touches a path outside the records, and no close is owed a confirmation | `trail/rounds/round-3.md:4` | `python3 skills/code-review/scripts/chain_check.py --baseline 57e7f676 --root <worktree> --inspecting` | holds: exit 0, no `CONFIRMATION_OWED` line (executed) |
| round-2#1's changed cases were red against the code before `d019fab2` | `trail/rounds/round-2.md:79` | in a clone at HEAD, `slowdowns.mjs` restored from `d019fab2^`: `node scripts/test-in-electron.mjs test/slowdowns.test.ts '--testNamePattern=gives each call of gh\|reads a call of gh that runs out'` | holds: `2 failed`, `expected [ undefined, undefined, …(7) ] to deeply equal [ 60000, …]` and `expected undefined to be 20000`, as the close says (executed) |
| round-2#2's case was red before `1db4d2fd` with `OWLERY_TEST_TIMES` set | `trail/rounds/round-2.md:111` | in the clone, `gate-reruns.test.ts` restored from `1db4d2fd^`: `OWLERY_TEST_TIMES=<scratch> node scripts/test-in-electron.mjs test/gate-reruns.test.ts '--testNamePattern=says that it compared nothing'` | holds: `1 failed`, `expected [ +0, …(1) ] to deeply equal [ +0, [ 'unset unset' ] ]` (executed) |
| The work's test files pass at HEAD, the gate's cases with both outer variables set | phase records, round 3 *Probes* | in the clone at HEAD, both variables set: `node scripts/test-in-electron.mjs test/slowdowns.test.ts test/gate-reruns.test.ts test/derive-limits.test.ts test/limits.test.ts test/check-workflow.test.ts` | holds: `Test Files 5 passed (5)`, `Tests 64 passed (64)` (executed) |
| The Mac's share is 28 % over H4's three Mac runs, 1477 ratios, the 99th hundredth 1.27 | `gaps.md:29`, `slowdowns.mjs:74` | `node apps/desktop/scripts/slowdowns.mjs --share --machine=mac <h4/mac/case-times-{1,2,3}.json>` | holds: `share 28 mac 1477 ratios`, `99th hundredth 1.27` (executed) |
| The hosted share is 116 % over G3's 44 records and attempt 4's 4, 8289 ratios, the 99th hundredth 2.15 | `gaps.md:8`, `:30`, `slowdowns.mjs:75` | the same with `--machine=hosted` over the 44 `hosted=` lines of the framer's `records.list` and the four `h4/hosted/attempt-4/*/case-times.json` | holds: `share 116 hosted 8289 ratios`, `99th hundredth 2.15` (executed) |
| No limit, bound or timeout changed | `changelog.md:18`, `frame/design.md` *Scope* item 4 | `git diff --stat 57e7f676...HEAD -- apps/desktop/scripts/state-bound.mjs apps/desktop/vitest.config.mts apps/desktop/src`; the diff's changed lines of the test files | holds: no path printed; each changed bound is rewritten as `const took` with the same value (executed) |
| `## Removes`: nothing | `frame/design.md:185` | read the design and the changelog | holds: neither names a removal (read) |
| A file failing in one run of two | `trail/gate.md` | read the whole file | holds: no such line, so `skills/verify/one-run-of-two.md` is not opened (read) |
| The merge `0621b6c0` resolved no path by hand and brought #1164 before phase 1 | `frame/plan.md:101` | `git show --remerge-diff --ignore-submodules=none --format= --name-only 0621b6c0`; `git log --oneline 0621b6c0^1 ^57e7f676`; `gh pr view 1164` | holds: no path printed; the second parent `57e7f676` is #1164's squash merge; the branch held only the routing and frame commits before it (executed) |
| "Phase 1, phase 2, both fix passes, rounds 1 to 3 and the broad gate … all read the merged tree" | `frame/plan.md:101` | `git log --oneline 57e7f676..HEAD` | does not hold as written: four fix passes follow the merge, the fix pass to `ba7c3477`, the one to `443f1bd5`, round 1's closed at `042e46b1` and round 2's closed at `a8e3197d`, and `trail/rounds/round-2.md:111` itself calls the round's one "round 1's fix pass". The conclusion, that nothing predates the merge, holds (executed) |
| H4's hosted attempts: "attempts 2 and 3 failed one case, #1169, and GitHub kept the artifacts of attempt 4 alone" | `gaps.md:7` | `gh api repos/{owner}/{repo}/actions/runs/48306255526/attempts/<n>/jobs` for n 1 to 4; `gh api …/runs/48306255526/artifacts` | holds by GitHub's conclusions: 1 success, 2 failure (`unit (2)` failed `daemon-creation-panes.test.ts`'s case, `app` cancelled), 3 failure, 4 success; the eight artifacts all end in `-4`. Attempt 3 reran `app` alone, which passed, and its `unit (2)` is attempt 2's job carried over, with the same start and end, 13:09:49 to 13:18:01. `frame/design.md:142` and `:93` name attempt 2 alone as failed (executed) |
| H4's hosted attempts were "cut at four since each took about 45 minutes" | `gaps.md:7`, `frame/design.md:142`, `frame/plan.md:52` | `gh api …/runs/48306255526/attempts/<n>` for `run_started_at` and `updated_at`; the jobs' times of attempts 1 and 4 | does not hold: the attempts took 11, 16, 7 and 16 minutes, the four together 52 minutes from 12:53:00 to 13:44:51 UTC; the jobs of attempts 1 and 4 add up to 35 and 32 minutes (executed) |
| A15: run 48336777469 at `6b7bb070`, every job passed, the step `what ran slower than usual` took 39 s and printed `… past a share of 116 %, against 8 earlier runs` | `gaps.md:9` | `gh run view 48336777469 --json …`; `gh api …/actions/jobs/148443729500` and its log | holds for the run's latest attempt, 2: every job success, the step 16:00:08 to 16:00:47, the line printed. Attempt 1 concluded failure: its `unit (2)` was never acquired by a hosted runner, and `check` failed (executed) |
| A17: three gate runs of every file, three pairs kept, their lists' first lines, `447 passed \| 7 skipped (454)` | `gaps.md:10` | the folder `owlery-run-times` of `git rev-parse --git-common-dir`; the gate outputs `agentic gate` kept under the system's temporary folder | holds: three pairs at 14:52:16, 15:08:30 and 15:21:41 UTC; the lists read `no earlier run's records`, `against 1 earlier runs`, `against 2 earlier runs`; the last two runs printed the counts the row gives. The first run failed `gate-reruns.test.ts`'s case, which passed in the gate's rerun of the failed file (executed) |
| "the case at `apps/desktop/test/gate-reruns.test.ts:365` holds that it is listed against the kept runs and kept nowhere, which round 3 ran" | `gaps.md:10` | read `trail/rounds/round-3.md:81` and `trail/rounds/round-2.md:146` | does not hold: round 3 ran only the case at `:388` (`Tests 1 passed \| 15 skipped (16)`); round 2 ran the whole file, and the broad gate ran it (read) |
| `pr.md` holds a quote of each `frame/questions.md` row whose `Who can answer` reads `a person` | `pr.md`; `skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared* | read `pr.md` against `frame/questions.md` | does not hold: Q1 is quoted, and Q2, `a person`, `open`, is not (read) |
| The `Closes` and `Part of` lines | `pr.md:1-2` | `gh issue view 1142`, `gh issue view 1026`, `gh issue view 1166` | holds: #1142's *The cut* and *The narrowing* leave *Done when* to the list and the kept limits, and move the speed item to #1166, in `release: 0.6.1`; #1026 is open, and #1142 is its part 3 (executed) |
| No closing keyword stands before an issue number outside a code span | the body file | a scan of each line outside fences, code spans stripped | holds: `Closes #1142` on the first line alone (executed) |
| The records' copy renders on GitHub as written | the body file, lines 207 to 209 and 280; `gaps.md:10-12`, `:81` | `gh api -X POST /markdown -f mode=gfm` over the table's head with `gaps.md:12`, and over `gaps.md:81` | does not hold: the row ends at "`Test Files 447 passed" and the rest of the cell is dropped, since a `\|` inside a code span splits a table cell (`gaps.md:7` escapes it, `:10-12` do not); in `:81` the pattern's backtick ends the code span, and the rest of the line renders as broken spans (executed) |
| Each phase whose Status holds a commit has its record | `frame/plan.md:70-71`, `routing.md` `Implementation` | `ls trail/phases` | holds: `phase-1.md` and `phase-2.md` (executed) |

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | The limits stay; a command derives their grounds; the lister lists the options a case hands the app; the speed class records its readings for #1166; each run names what ran slower than its usual time by more than the machine's share, 28 % on the Mac and 116 % hosted, and fails nothing; nothing is removed | the issue's *The narrowing* and *The cut*; the diff; the changelog | GitHub's record of run 48306255526, on how long each attempt took (H4, `frame/design.md:142`) |
| the build | `derive-limits.mjs`, the `option` kind of `limits.mjs`, `recordReading` calls, `slowdowns.mjs`, the gate's kept records and list, and the job `slowdowns` of `check.yml`; no limit changes | the design, the changelog, and the re-runs above | none |
| the last round | Round 3 finds nothing, and confirms round-2#1 and round-2#2 | the code at HEAD and the re-runs of both seen-red claims | none |
| the changelog | The limits stay; the list on both machines, its shares and its reading's bounds; the derivation's figures; no limit changed | the design, the build and the issue | none |
| the orchestrator's part of the pull request body | `Closes #1142`, `Part of #1026`; the prefix `test:` and its grounds; Q1's question and default | the issue, the diff and the prefix's grounds | Q1's quoted question says "Phases 1 and 2 set every limit, bound and timeout from the measured runs and name a figure a run comes near", which the issue's *The narrowing*, *Scope* item 4, the changelog's "No limit, bound or timeout of the suite changed" and the tree contradict; Q2, a person's row, is not quoted |
| the orchestrator's closing rows (`gaps.md` *Not verified*, `frame/plan.md` *Judgments of the run*) | Each real-path row closed with its run; the merge owed nothing | GitHub's runs and the kept gate outputs, except where the next cell names | the attempts' "about 45 minutes" (`gaps.md:7`); "which round 3 ran" (`gaps.md:10`); "both fix passes" (`frame/plan.md:101`); the rows at `gaps.md:10-12` and the line at `:81`, which GitHub renders cut or broken |

```iadd
target: 6ee41242 against 57e7f676
Verdict: withheld reason: (1) pr.md quotes no line of frame/questions.md Q2, a row whose Who can answer reads a person and whose Status reads open, and Q2's Default "runs at least eight attempts" disagrees with H4 and frame/plan.md:52, which cut the attempts at four; (2) pr.md:6 quotes Q1's Question "Phases 1 and 2 set every limit, bound and timeout from the measured runs and name a figure a run comes near", which #1142's The narrowing, frame/design.md Scope item 4, changelog.md:18 and the tree contradict; (3) gaps.md:10-12 hold an unescaped | inside code spans in table cells, so GitHub cuts each row at "Test Files 447 passed" and drops the rest (body lines 207-209), and gaps.md:81's git grep pattern holds a backtick that breaks its code span (body line 280); (4) gaps.md:7, frame/design.md:142 and frame/plan.md:52 say each hosted attempt of run 48306255526 took about 45 minutes, where GitHub's attempts took 11, 16, 7 and 16 minutes; (5) gaps.md:10 says round 3 ran the case at gate-reruns.test.ts:365, where round 3 ran only the case at :388 and round 2 ran the whole file (trail/rounds/round-2.md:146); (6) frame/plan.md:101 says "both fix passes", where four fix passes follow the merge 0621b6c0
```

## Claims re-run at `1de75e09`

The commits since the block above, `d9d997eb` and `1de75e09`, change the work item's records alone, so this run reads the records they changed and the parties again, and re-runs no claim of the code.

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate's run at `89013e36` is followed by the records alone, and the base has not moved | `trail/gate.md:6` | `git log --ignore-submodules=none --no-merges --name-only 89013e36..HEAD ^57e7f676`; `git fetch origin`, `git rev-parse origin/release/v0.6.0` | holds: `d9d997eb` and `1de75e09` touch the frame, `gaps.md`, `pr.md` and `inspection.md` alone; the base stands at `57e7f676` (executed) |
| The recomposed body matches the records | the body file the prompt names | `agentic pr-body <item> --body <file> --base 57e7f676 --check` | holds: exit 0, `matches` (executed) |
| Q1's question states the narrowed work | `frame/questions.md` Q1, `pr.md:6` | read against #1142's *The narrowing* and *Scope* items 4 and 5 | holds (read) |
| The hosted attempts' minutes and outcomes | `frame/design.md:90`, `:142`, `frame/plan.md:52`, `gaps.md:7`, Q2's Default | the attempts' times and jobs read in the block above | holds: 11, 16, 7 and 16 minutes, 52 in all; attempt 3 reran `app` alone and carried attempt 2's `unit (2)` (executed above, read here) |
| A15's attempt 1 | `gaps.md:9` | the jobs of run 48336777469's attempt 1, read in the block above | holds: `unit (2)` was not acquired by a runner and ran no case (read) |
| `gate-reruns.test.ts:365` ran in round 2 | `gaps.md:10` | read `trail/rounds/round-2.md:146` | holds (read) |
| The merge row counts four fix passes | `frame/plan.md:101` | `git log --oneline 57e7f676..HEAD` | holds (read) |
| The records' copy renders on GitHub as written | `gaps.md:7-12`, `:81`; the body file | a scan of the body for unescaped `\|` in code spans in table rows and for unpaired backticks; `gh api -X POST /markdown -f mode=gfm` over the table's head with `gaps.md:10`, and over `gaps.md:81` | holds: no such pipe or backtick; the row renders whole, and `:81` renders as one code span (executed) |
| No closing keyword stands before an issue number outside a code span | the body file | the same scan | holds: `Closes #1142` alone (executed) |
| `pr.md` quotes, for each person's row of `frame/questions.md`, the `Question` cell, then the `Default until answered` cell | `pr.md:6-9`; `skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared* | the rows' cells split on unescaped `\|`, read against `pr.md` | does not hold: `pr.md:7` and `pr.md:9` carry the coordinate `Default until answered`, and quote the `Options & what each implies` cell. Q1's Default cell is `**Cut**`. Q2's Default cell is the account `d9d997eb` wrote, "**The orchestrator's draft pull request**, as it ran: draft #1167 …", and `pr.md` quotes none of it. The block above missed this on Q1 (read) |

## The parties at `1de75e09`

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | as in the block above, with H4's attempts as they ran | the issue, the diff, the changelog, GitHub's runs | none |
| the build | unchanged since the block above | the design and the changelog | none |
| the last round | round 3, unchanged | the code at HEAD | none |
| the changelog | unchanged | the design, the build and the issue | none |
| the orchestrator's part of the pull request body | `Closes #1142`, `Part of #1026`, the prefix and its grounds, Q1's and Q2's questions, and each row's options under the coordinate of its default | the issue, the diff, the frame | the list of what `pr.md` holds: Q1's and Q2's `Default until answered` cells are not what the lines named for them quote |
| the orchestrator's closing rows | each real-path row with its run, and the merge row | GitHub's runs, the kept gate outputs and the git history | none |

```iadd
target: 1de75e09 against 57e7f676
Verdict: withheld reason: pr.md:7 and pr.md:9 name their coordinate as frame/questions.md row Q1 and row Q2, Default until answered, and quote each row's Options & what each implies cell; the Default until answered cells are Q1's "**Cut**" and Q2's account "**The orchestrator's draft pull request**, as it ran: draft #1167 …", which pr.md does not quote, where skills/code-review/orchestration.md has pr.md quote the Question cell and then the Default until answered cell
```

## Claims re-run at `fc58d186`

`fc58d186` changes `pr.md` and `inspection.md` alone, so this run reads `pr.md`, the recomposed body and the parties again, and re-runs no claim of the code or of the other records, which the block above read at `1de75e09`.

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate's run at `89013e36` is followed by the records alone, and the base has not moved | `trail/gate.md:6` | `git log --no-merges --name-only 1de75e09..HEAD`; `git merge-base --is-ancestor 89013e36 HEAD`; `git fetch origin`, `git rev-parse origin/release/v0.6.0` | holds: `fc58d186` touches `pr.md` and `inspection.md`; the base stands at `57e7f676` (executed) |
| The recomposed body matches the records | the body file the prompt names | `agentic pr-body <item> --body <file> --base 57e7f676 --check` | holds: exit 0, `matches` (executed) |
| Each quote of a question's row is the cell its coordinate names | `pr.md:6-9` | each row of `frame/questions.md` split on unescaped `\|`, each quote compared with the named cell, whitespace collapsed | holds: Q1's Question and Default (`**Cut**`), Q2's Question and Default, each equal (executed) |
| The prefix's two quotes are the Judgment and Grounds cells of their row | `pr.md:4-5`, `frame/plan.md:102` | the same comparison | holds (executed) |
| No closing keyword stands before an issue number outside a code span, and no code span or table row breaks | the body file | a scan of each line outside fences | holds: `Closes #1142` alone; no unpaired backtick; no unescaped `\|` in a code span of a table row (executed) |

## The parties at `fc58d186`

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | as at `1de75e09` | the issue, the diff, the changelog, GitHub's runs | none |
| the build | unchanged | the design and the changelog | none |
| the last round | round 3, unchanged | the code at HEAD | none |
| the changelog | unchanged | the design, the build and the issue | none |
| the orchestrator's part of the pull request body | `Closes #1142`, `Part of #1026`, the prefix and its grounds, Q1's and Q2's questions and defaults | the issue, the diff, the frame, and the list of what `pr.md` holds | none |
| the orchestrator's closing rows | as at `1de75e09` | GitHub's runs, the kept gate outputs and the git history | none |

```iadd
target: fc58d186 against 57e7f676
Verdict: cleared
```

## Claims re-run at `9ddf14c5`

Since the block at `fc58d186`, `8d365b60` commits that block, `3d8018c0` fixes #1170 in `apps/desktop/test/korean-pane.ts` and adds a row to `frame/plan.md` *Judgments of the run*, and `9ddf14c5` records the broad gate after it. No finding names `3d8018c0`, so it is a fix no round read, and this run reads it against the issue, the frame and the two judged clauses of `skills/implement/orchestration.md` *A small change*.

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate's newest run is at `3d8018c0`, and only the records follow it | `trail/gate.md`, its last `run:` line | `git log --ignore-submodules=none --no-merges --name-only 3d8018c0..HEAD ^57e7f676`; `git fetch origin`, `git rev-parse origin/release/v0.6.0` | holds: `9ddf14c5` touches `trail/gate.md` alone; the base stands at `57e7f676` (executed) |
| The counted clause holds for the commits after the last round record | `skills/code-review/scripts/chain_check.py#records` | `python3 skills/code-review/scripts/chain_check.py --baseline 57e7f676 --root <worktree> --inspecting` | holds: exit 0, no refusal of the records arm and no `CONFIRMATION_OWED` line; it prints only that the inspection lapsed at `3d8018c0` (executed) |
| A3 fails with `ENOENT` at `test/korean-pane.ts:210` without the fix where the receiver opens its file late | `frame/plan.md`, the row of 2026-12-10 on #1170 | in the clone at `9ddf14c5`, `korean-pane.ts` restored from `3d8018c0^` and `sleep 1` put between the two last lines of `test/fixtures/basics-shell.sh`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/find-bar.test.ts '--testNamePattern=scenario A3'` | holds: `1 failed`, `Error: ENOENT: no such file or directory, open '…/received-2'`, `❯ poll test/korean-pane.ts:210:25` (executed) |
| A3 passes with the fix under the same delay | the same row | the same command with `korean-pane.ts` at HEAD, the delay kept | holds: `Tests 1 passed \| 5 skipped (6)`; the fixture was then restored in the clone (executed) |
| The first judged clause: a case fails with the change taken out | `skills/implement/orchestration.md` *A small change* | the two runs above | holds: A3 fails without the fix wherever the receiver's file comes after its process id, as on the hosted runner, and passes with it (executed) |
| The second judged clause: the change alters no format another program reads | the diff of `3d8018c0` | read | holds: a private reader of a test helper that reads a missing file as holding no bytes; no file, message or field another program reads changes (read) |
| The fix keeps to what produces the failure, and the branch otherwise changes none of the files A3 reads | the row's grounds; #1170 | read `find-bar.test.ts`'s imports and `git diff --name-only 57e7f676...HEAD -- apps/desktop/test` | holds: `basics-shell.sh` writes the process id before `cat` opens the file, and before `3d8018c0` the branch changed none of `find-bar.test.ts`, `korean-pane.ts`, `waits.ts` or `terminal-pane.ts` (read) |
| "`check` on #1167 failed its `app` job in four attempts, each on `find-bar.test.ts`'s A3" | `frame/plan.md`, the row of 2026-12-10 on #1170 | `gh api repos/{owner}/{repo}/actions/runs/48346923257/attempts/<n>/jobs` for n 1 to 4 | does not hold: `app` ran once, in attempt 1, from 16:22:26 to 16:29:13 UTC, and failed; attempts 2 to 4 reran the cancelled `unit` shards and carried that `app` job over with the same start and end, so A3 failed in one run of the job (executed) |
| A run of the files that read a change is listed against the kept whole runs and kept nowhere | A17, `gaps.md:10`; the coordinator's account of the gate at `3d8018c0` | the folder `owlery-run-times` of `git rev-parse --git-common-dir` | holds: the folder still holds the three pairs of the whole runs, 14:52:16, 15:08:30 and 15:21:41 UTC, and none of the gate at `3d8018c0` (executed) |
| The recomposed body matches the records, with no closing keyword outside a code span and no broken span or row | the body file | `agentic pr-body <item> --body <file> --base 57e7f676 --check`; the scan of the blocks above | holds: exit 0, `matches`; `Closes #1142` alone (executed) |

## The parties at `9ddf14c5`

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | as at `fc58d186` | the issue, the diff, the changelog | none |
| the build | as at `fc58d186`, and `3d8018c0`'s fix of #1170 | the re-runs above | none |
| the last round | round 3, which no later commit's code was read by; `3d8018c0` is read here in its place | the code at HEAD | none |
| the changelog | unchanged; it names no change of `korean-pane.ts`, and each of its sentences still holds | the design and the build | none |
| the orchestrator's part of the pull request body | unchanged, its closing line `#1142`'s alone | the issue and the frame | none |
| the orchestrator's row on #1170 in `frame/plan.md` *Judgments of the run* | #1170 is fixed here, in one commit, and closed by hand after the merge; the `app` job failed in four attempts | the diff, the red and green runs, the second judged clause | GitHub's record of run 48346923257: the `app` job ran and failed once, and attempts 2 to 4 carried it over |

```iadd
target: 9ddf14c5 against 57e7f676
Verdict: withheld reason: frame/plan.md, the row of 2026-12-10 on #1170, says check on #1167 failed its app job in four attempts, each on find-bar.test.ts's A3, where GitHub's run 48346923257 ran the app job once, in attempt 1 from 16:22:26 to 16:29:13 UTC, and attempts 2 to 4 reran the cancelled unit shards and carried that failed app job over with the same start and end, so A3 failed in one run of the job
```

## Claims re-run at `fe9faa2b`

`fe9faa2b` changes the #1170 row of `frame/plan.md` *Judgments of the run* and `inspection.md` alone, so this run reads that row, the recomposed body and the parties again. The code and the other records stand as the block at `9ddf14c5` read them.

| Claim | Source | Command | Result |
|---|---|---|---|
| Only the records follow the broad gate's run at `3d8018c0`, and the base has not moved | `trail/gate.md`, its last `run:` line | `git log --no-merges --name-only 9ddf14c5..HEAD`; `git fetch origin`, `git rev-parse origin/release/v0.6.0` | holds: `fe9faa2b` touches `frame/plan.md` and `inspection.md`; the base stands at `57e7f676` (executed) |
| Run 48346923257 ran its `app` job once, in attempt 1 from 16:22:26 to 16:29:13 UTC, failing A3; attempts 2 to 4 reran only the `unit` shards no runner took and carried that job over with the same times | `frame/plan.md`, the row of 2026-12-10 on #1170 | the jobs of each attempt, read in the block at `9ddf14c5`; `gh api repos/{owner}/{repo}/check-runs/<id>/annotations` for the cancelled `unit` jobs of attempts 1 to 4 | holds: each cancelled shard reads `The job was not acquired by Runner of type hosted even after multiple attempts` (executed) |
| The recomposed body matches the records | the body file the prompt names | `agentic pr-body <item> --body <file> --base 57e7f676 --check` | holds: exit 0, `matches` (executed) |
| No commit after the last round record owes a confirmation or a round | `skills/code-review/scripts/chain_check.py#records` | `python3 skills/code-review/scripts/chain_check.py --baseline 57e7f676 --root <worktree> --inspecting` | holds: it prints only the inspection arm's lines, that this inspection is owed again at HEAD (executed) |

## The parties at `fe9faa2b`

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | as at `9ddf14c5` | the issue, the diff, the changelog | none |
| the build | as at `9ddf14c5`, with `3d8018c0`'s fix of #1170 | the re-runs of the block at `9ddf14c5` | none |
| the last round | round 3; `3d8018c0` is read by the block at `9ddf14c5` in its place | the code at HEAD | none |
| the changelog | unchanged | the design and the build | none |
| the orchestrator's part of the pull request body | unchanged, its closing line `#1142`'s alone | the issue and the frame | none |
| the orchestrator's row on #1170 | #1170 is fixed here in one commit, and closed by hand after the merge; the `app` job ran and failed A3 once, and the later attempts carried it over | GitHub's run 48346923257, the diff and the red and green runs | none |

```iadd
target: fe9faa2b against 57e7f676
Verdict: cleared
```
