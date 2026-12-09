# Phase 1: 1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right

## What this phase found

### Where the frame holds, and where it does not

Before the build I read the frame against the tree at `0621b6c0`, the merge of the release branch at `57e7f676` into this branch. `git merge-base --is-ancestor 57e7f676 HEAD` exits 0, so the branch holds #1045's squash merge, and the build stands on the times that work moved (G10). `node apps/desktop/scripts/limits.mjs`, run from the top with the worktree's dependencies, printed 653 lines at `0621b6c0` (executed). By kind they were 112 `limit`, 136 `wait`, 27 `process`, 66 `timer`, 61 `figure`, 229 `clock`, 15 `text` and 7 `job`, the counts G2 gives at `e5322c0b`. The record of H1 is as `apps/desktop/scripts/case-times.mjs` writes it (read). `layerOf` of `apps/desktop/scripts/layers.mjs` reads a file's first line (read). `agentory/follow-up.md` does not stand (read: `ls`). H3, H7 and *Scope* items 1 to 3 are built, and the build departs from no `chosen` row of `frame/plan.md` *Alternatives considered*.

The build made these statements of the frame untrue, or found that the frame leaves a choice open that a reader depends on:

1. **The room over G3's records is 4.70, not 4.60.** G5 gives 4.60 on the hosted runner. The second paragraph that the third operation of `## Rule changes` adds also says that "one case reached 4.60 times its median over sixteen hosted attempts". `derive-limits.mjs` prints `ROOM 4.70` over the same 48 records, from the same case of `daemon-restart.test.ts`: longest 11261 ms, median 2396.5 ms over 16 runs. The framer's probe took the upper of the two middle times as the median of an even count. The command takes their mean, which is what "median" means, so 11261 / 2396.5 rounds up to 4.70. This goes to the framer, for the fold of G5 and of the rule's sentence.
2. **The longest wait under the state bound in G3's records took 17500 ms, at `test/built-app.ts:604`.** G3 gives 13276 ms on the hosted runner and 13359 ms on the Mac, at the wait for the window. A call that names `STATE_MS` records its bound as 30000 (H1's `boundMs`). The command counts such a call as under the state bound, as G3 counts the wait for the window, so it reads every call that named 30000, and the longest of them is the one at line 604 of that file at the records' commits. This goes to the framer, for the fold of G3.
3. **A gap of the rule: how two hangs of one case are read.** The rule says that a failure hung "where what it awaited came in every other run of its machine within its bound divided by the room". Read word for word, two hangs of one case each count the other run as one where it did not come, so both read as slow runs. That holds for the two `pane-links.test.ts` hangs of G4. The build gave this reading in its first form, and each of the four then put a floor near 148 s, `ROOM` times its 30 s to 31 s, under the `app` layer's case limit. The chosen row of *Alternatives considered* says that the rule separates G4's hangs from a slow run "on the records at hand". To keep that row true, the build reads it as follows: a failure hung where the member passed in each other run of its machine that did not fail it, one at least, within the time over the room. A run that failed the member too counts toward neither reading. Over G3's records the four `pane-links.test.ts` failures read as hangs, each against 14 runs that passed. Its reader is the framer, who folds the rule's sentence. The case of the derivation that pins this is the one that reads each case or hook a run failed or cut.
4. **A gap of the rule: which waits of a run where a file failed give no time.** The rule leaves out a failed file's time. A wait's record names its site and not the file that called it (H1). The build gives a wait's time in such a run only where its site stands in a test file of that run that failed nothing. A wait at a helper's site, as `test/built-app.ts`, gives that run nothing. Its readers are phase 2 and the proofer.
5. **A gap of the rule: the bound a failure ran out.** The record holds no message, so it does not say which bound ran out. The build takes the time the case or the hook ran to in that run, which is that bound plus what came before it, or the case's limit where the record holds no time. The hang reading and the slow run's floor stand on that time. Its readers are phase 2 and the proofer.
6. **A gap of H7: the bound the runs took for a state.** A record does not hold `STATE_MS`, and a wait that named 30000 is under the state bound only while `STATE_MS` is 30000. Once phase 2 sets another `STATE_MS`, the command run over H4's records would read those calls as waits with a bound of their own. The build adds `--state-ms=<ms>`, the bound the runs took, which defaults to `STATE_MS` of `apps/desktop/scripts/state-bound.mjs`. Phase 2, the proofer and #1166 name `--state-ms=30000` over H4's records once `STATE_MS` has changed. The exit codes stay H7's: an argument it cannot take exits 1.
7. **A choice the frame names nowhere: how the command tells a hook that names a limit of its own.** G7 says that no reader of the run reads a hook's limit. H7 asks the command for each hook that names one. The build reads the test file's source at the tree the command runs on. Each call of vitest's `beforeAll`, `afterAll`, `beforeEach` and `afterEach`, by the names the file imports them by, is taken in order, by the suite whose name the source writes as plain text, and is marked by whether it gives a limit (`limitsOf` of `limits.mjs`). The setup files' hooks of a kind on the file come first, so the source's hooks are the last orders the record holds for that suite and kind. A probe at `9159caa5` read the 74 hook calls with a limit of their own in the test files, and the command placed each of them (executed: `test_tmp_hooks.mjs` in the builder's scratch folder). A case is read against its record instead: it names a limit of its own where its `limitMs` is not the limit most cases of its layer had in that run, the smaller where two are held by equally many. Reading cases by the record and hooks by the tree means this: once phase 2 removes a hook's own limit, the command over H4's records reads that hook under its layer, and it reads a case whose own limit phase 2 removed as its own still. Its reader is phase 2.

8. **The longest `app` case under the layer's limit in G3's records took 30713 ms, not 36443 ms.** G3 gives 36443 ms, and the chosen row of *Alternatives considered* on a limit for each layer gives "36 s". That time is `pane-links.test.ts`'s case after its failed case, in run 48282618876 attempt 1, whose file failed in that run; the case after it in attempt 9 of 48263925065 took 36417 ms. The rule leaves a failed file's times out, and G4 reads those 36 s as the failure's. The command's longest is `new-inspection-view.test.ts`'s case at 30713 ms. This goes to the framer, for the fold of G3 and of that row.

The kind `option` follows a literal through an imported name as well as a variable of the same file. H3 says that a literal handed through a variable is followed, and the first build missed one that a helper module exports, because the checker gives an imported name the import's own symbol. A case holds it.

### The kind `option` (H3; A13)

The lister reads each argument of a call or a `new` in the files it reads, in the type the checker says the argument's place expects. It lists each property whose name ends in `Ms` where the checker resolves that property, in that type, to a declaration under `apps/desktop/src`: through `Partial`, an intersection and each type of a union, as the helpers of `daemon-run.ts` and `chain-run.ts` take `Partial<DaemonOptions>`. A variable, an imported one among them, is followed to its first value, a spread to what it spreads, `as` and parentheses to what they hold, and a property whose value is a literal to that literal, in the property's type. A property whose value is the handing function's own parameter, or is computed from one, is followed as `wait` follows a bound (`followedPlaces`): each value the function's callers hand, and the parameter's default, is a place, and a property that is the parameter itself is none. `started` of `daemon-reads-build-commits.test.ts` is one: its own type declares `commitPollMs`, it hands `options.commitPollMs ?? 20` to `daemon`, and its callers' `commitPollMs: 60_000` are listed. The walk that finds a parameter is `takersOf`, which `handedOn` now calls too, and whose body is the walk `handedOn` held before.

The option of a function of the app other than the daemon is listed too, as `limitMs: 200` of `runListing` in `gate.test.ts:136` and `waitMs: 5000` of `fetchBase`, since H3 states the class by where the property is declared. Phase 2 sorts each by H5.

`node apps/desktop/scripts/limits.mjs` at `9159caa5` printed 317 `option` lines and exited 0 (executed; the full lines stand at the end of this record). The other kinds printed what they printed at `0621b6c0`, except the lines this phase's own files moved or added: `clock` lines of `gate.test.ts` and `pull-request.test.ts` where a reading is now held in a `const`, the figure `LEAST_MEDIAN_MS` of `derive-limits.mjs`, and a `figure` and two `text` lines of `derive-limits.test.ts`. G2's `git grep -h -o -E '[A-Za-z]+Ms: [0-9][0-9_]*'` sample was compared for `commitPollMs`: every line it finds is listed but `daemon-run.ts:517`, which is a comment, and the lister lists `daemon-reads-build-commits.test.ts:63`, which the search does not find, since its value is no number. Neither `budgetMs` nor `longestMs` is listed.

### The derivation (H7; A12)

`node apps/desktop/scripts/derive-limits.mjs [--state-ms=<ms>] <machine>=<record> …` reads each record as one run. Its opening comment states the derivation it applies; the choices above are its gaps. The form of each line, which the *Alternatives considered* row `The form of each line derive-limits.mjs prints` leaves to the build, for phase 2 and the proofer, is one line per figure, with fields joined by a tab:

| Line | Fields after the first |
|---|---|
| `ROOM` | the room to hundredths, rounded up; the member; the machine; `longest <ms> ms, median <ms> ms, <n> runs` |
| `STATE_MS` | the figure; the wait; the machine; `longest <ms> ms` |
| `CASE_MS`, `HOOK_MS` | the layer; the figure; the member; the machine; `longest <ms> ms`, or `no less than <ms> ms for its slow run in <machine>=<record>` where a slow run's floor gave the figure |
| `own` | the figure; the member; the machine; the same words, with `, limit <ms> ms` for a case |
| `hang` | the member; `<machine>=<record>`; `<ms> ms, and in each of <n> other runs it passed within <ms> ms: <ms> ms at most` |
| `slow` | the member; `<machine>=<record>`; `<ms> ms, and in <n> other run(s) it passed in more than <ms> ms`, or `…, and it passed in no other run of its machine` |
| `no layer` | the test file |

A member reads `case <file> > <full name>`, `hook <file> > <suite, or "the file"> <kind> <order>`, or `wait <site> <kind> under <the state bound | <ms> ms>`. A line whose figure no member gave reads `none` in place of the member: `ROOM` is then 1.00, `STATE_MS` 0, and a layer's limits the bound for a state. A member no run gave a time gets a figure only from a slow run of its own. The figures are rounded up to whole milliseconds, and a figure takes the room as printed, so phase 2 can hold `ROOM` as printed and get the same figures. The median of an even count of times is the mean of the middle two.

The run over G3's records, from the top at `2cdf573b`, with each record the framer's `records.list` names, exited 0 and printed nothing on its error stream (executed). It printed 207 lines, 186 of them `own`: 19 cases, 73 hooks and 94 waits. The other lines follow, with each record's folder shortened to `<framer>`, the framer's scratch folder, or `<1045>`, #1045's.

```
ROOM	4.70	case test/daemon-restart.test.ts > a restart of the daemon in the built app > leaves the daemon and its sessions running at a plain Quit, and the harness then ends the daemon the run folder names	hosted	longest 11261 ms, median 2396.5 ms, 16 runs
STATE_MS	82250	wait test/built-app.ts:604 until under 30000 ms	hosted	longest 17500 ms
CASE_MS	logic	93277	case test/citations.test.ts > the files a run reads > names no citation in the files at the places of `CASE_READS`, read from this repository's working tree (S9 of #564)	hosted	longest 2346 ms
CASE_MS	process	280210	case test/pr-check-gate.test.ts > the pull request check > gives one answer, in the check's gate arm and in the daemon, for each declaration of the broad gate's input and each commit after the gate's run, and names in the check's refusal the path and the key (S3, S4, S5, S6)	hosted	longest 42119 ms
CASE_MS	daemon	216247	case test/chain-pull-request.test.ts > the pull request stage of a work item's chain > sends no merge while the person's change of the route to the merge is stored and its commit is owed, nor where the chain that commit starts again runs by the time a read of the watch would merge, and merges once the inspection that chain runs clears the head the commit made (#705, Scope item 10)	hosted	longest 28510 ms
CASE_MS	pty	125246	case test/chain-pane.test.ts > a pane of a work item that works, against the work item's chain > commits nothing of a change stored before its pull request merged, drops it once the merge is read, and starts no chain (#393 round 1, finding 3)	hosted	longest 9148 ms
CASE_MS	app	226602	case test/new-inspection-view.test.ts > the control of a new inspection at the view's foot in the built app > offers New inspection in the commit bar's place of the way back and at the view's foot once one hunk of two is committed from the Changes tab, says the refusal of a press while the other hunk stands under both, and brings the inspection back to cleared at the press after that hunk is committed too, which the inbox line reads (acceptance row 13)	hosted	longest 30713 ms
HOOK_MS	logic	83049	hook test/workflow.test.ts > the file afterEach 3	hosted	longest 170 ms
HOOK_MS	process	89897	hook test/agenticseal-changes.test.ts > the file beforeAll 2	hosted	longest 1627 ms
HOOK_MS	daemon	110070	hook test/chain-pull-request.test.ts > the file beforeAll 3	hosted	longest 5919 ms
HOOK_MS	pty	104472	hook test/daemon-open-pull-request-pane.test.ts > the file beforeAll 2	hosted	longest 4728 ms
HOOK_MS	app	251634	hook test/menu-dialogs.test.ts > the menus in the built app beforeAll 0	hosted	longest 36039 ms
slow	case test/daemon-work-items-archive-panes.test.ts > what a person sets on a work item > archives a work item whose pane runs only where the archive names the pane: it ends the pane, lists the work item in `archived` and not in `workItems`, and leaves the folder's files, the branch and its commit as they were; it refuses a pane and an ask in it; and after a restore lists it in `workItems`, with its pane exited and the output the pane printed before the archive	mac=<1045>/h1/case-times-1.json	387 ms, and in 3 other runs it passed in more than 82 ms
slow	case test/slowed-page.test.ts > the built app started with OWLERY_TEST_SLOW=1 > runs each animation frame's callbacks 150 ms late, cancels a cancelled one, and runs the page's main thread six times slower, on the document the start found	hosted=<framer>/hosted/48239960136/case-times-app-1/case-times.json	3590 ms, and in 5 other runs it passed in more than 763 ms
slow	case test/suite-turn.test.ts > the launcher's slots > holds the turn while it waits for many slots, so a later run of one file waits until it has taken them, and starts after it (R11)	hosted=<framer>/hosted/48239960136/case-times-unit-1-1/case-times.json	606 ms, and in 2 other runs it passed in more than 128 ms
slow	case test/suite-turn.test.ts > the launcher's slots > holds the turn while it waits for many slots, so a later run of one file waits until it has taken them, and starts after it (R11)	hosted=<framer>/hosted/48243912416/case-times-unit-3-1/case-times.json	791 ms, and in 2 other runs it passed in more than 168 ms
slow	case test/suite-turn.test.ts > the launcher's slots > holds the turn while it waits for many slots, so a later run of one file waits until it has taken them, and starts after it (R11)	hosted=<framer>/hosted/48256479698/case-times-unit-1-1/case-times.json	554 ms, and in 2 other runs it passed in more than 117 ms
hang	case test/pane-links.test.ts > a terminal pane's basics in the built app > makes a path a pane printed a link only where a file or a folder stands at it, after wide characters and over two rows as well	hosted=<framer>/hosted/48263925065/case-times-app-9/case-times.json	31385 ms, and in each of 14 other runs it passed within 6677 ms: 3696 ms at most
hang	case test/pane-links.test.ts > a terminal pane's basics in the built app > shows a path's file in Finder at a click with the Command and the Shift keys held, and copies the whole path from its card (scenario C2)	hosted=<framer>/hosted/48263925065/case-times-app-9/case-times.json	30084 ms, and in each of 14 other runs it passed within 6400 ms: 5132 ms at most
hang	case test/pane-links.test.ts > a terminal pane's basics in the built app > makes a path a pane printed a link only where a file or a folder stands at it, after wide characters and over two rows as well	hosted=<framer>/hosted/48282618876/case-times-app-1/case-times.json	31129 ms, and in each of 14 other runs it passed within 6623 ms: 3696 ms at most
hang	case test/pane-links.test.ts > a terminal pane's basics in the built app > shows a path's file in Finder at a click with the Command and the Shift keys held, and copies the whole path from its card (scenario C2)	hosted=<framer>/hosted/48282618876/case-times-app-1/case-times.json	30038 ms, and in each of 14 other runs it passed within 6391 ms: 5132 ms at most
```

### The cases of the speed class, and the readings they record (*Scope* item 2; A14)

A member is a case that asserts an upper bound on a time it read of a clock. I read every `clock` line the lister printed at `0621b6c0`, 229 of them, and none was left unread. A probe, run once (`test_tmp_speed.mjs` in the builder's scratch folder), sorted them by place: 83 stand in the body of a case that calls `toBeLessThan`, `toBeLessThanOrEqual`, `toBeGreaterThan` or `toBeGreaterThanOrEqual`; 58 stand in a case's body that calls none of them; and 88 stand outside any case. I read each line of the first group with the assertion it feeds. I read each line of the second group for an assertion written another way, as `worktree-snapshot.test.ts` asserts `took < …` inside `toEqual`. For each line of the third group I read the helper that holds it and each case that bounds what the helper gives back, as `timed` of `worktree-stands.test.ts`, `runCommand` of `hooks.test.ts`, `refusal` of `daemon-client.test.ts` and `run` of `claude-role-launch.test.ts` give a time their cases bound. The class therefore is the `clock` lines' whole set, not a sample. A reading of a clock that the lister does not print is outside it, as H3 bounds the class.

Each member now holds its reading in a name, hands it to `recordReading` of `apps/desktop/test/recorded-times.ts` under words that say what it reads, and asserts on that name. Where a case asserts both a lower and an upper bound on one reading, as `gate.test.ts` does, the reading is recorded once. The places at `3e52fe10`, with the file's layer, the reading's words, and whether G2's search for an order matcher within 12 lines of a `clock` line counted it:

| Place of the call | Layer | What the reading is | G2's search |
|---|---|---|---|
| `built-app.test.ts:42` | process | the milliseconds endNow took over a process it read as ended | counted |
| `chain-gate.test.ts:513` | daemon | the milliseconds the daemon's close took with the gate's command running | counted |
| `chain-run.test.ts:35` | process | the milliseconds standing waited for a ready that never came, under the bound the case names | missed |
| `claude-adapter.test.ts:362` | process | the milliseconds the stop took to settle once the CLI ended at the signal | counted |
| `claude-adapter.test.ts:397` | process | the milliseconds the stop took, the kill KILL_AFTER_MS after the signal among them | missed |
| `claude-adapter.test.ts:420` | process | the milliseconds from the run's start to its reported exit | counted |
| `claude-adapter.test.ts:489` | process | the milliseconds the notice took with a CLI that hangs, under a lookup limit of 1000 ms | counted |
| `claude-role-launch.test.ts:360` | process | the milliseconds a role launch the adapter stopped ran, from its start | missed |
| `claude-role-launch.test.ts:372` | process | the milliseconds a role launch the adapter stopped ran, from its start | missed |
| `claude-role-launch.test.ts:409` | process | the milliseconds a caller's stop took after the run's failure | counted |
| `daemon-client.test.ts:82` | process | the milliseconds ensureDaemon took to reject a daemon that exited before it answered | missed |
| `daemon-client.test.ts:112` | process | the milliseconds ensureDaemon took to reject a daemon at its limit of 600 ms | missed |
| `daemon-creation-issues.test.ts:74` | daemon | the milliseconds the daemon's close took with a read of the issue held | counted |
| `daemon-open-pull-request.test.ts:226` | daemon | the milliseconds the daemon's close took with a gh that hangs | counted |
| `daemon-repositories-panes.test.ts:57` | pty | the milliseconds the removal took to be answered once the pane's process exited | counted |
| `daemon-word.test.ts:485` | daemon | the milliseconds the daemon's close took with a pre-commit hook that never ends | missed |
| `gate.test.ts:96` | process | the milliseconds the stop took to kill the group after the caller's wait | counted |
| `gate.test.ts:109` | process | the milliseconds the gate took to end once the shell exited | counted |
| `gate.test.ts:142` | process | the milliseconds two listings took, one ended at its limit and one at its signal | counted |
| `gate.test.ts:175` | process | the milliseconds loginPath took with a shell that sleeps past its limit of 200 ms | counted |
| `heavy-run-command.test.ts:162` | process | the milliseconds the tell took to settle at its own wait of 300 ms | counted |
| `hooks.test.ts:73` | process | the milliseconds the hook's command held the session | missed |
| `hooks.test.ts:132` | process | the milliseconds the Stop hook's command took | missed |
| `hooks.test.ts:151` | process | the milliseconds the hook's command waited for the relay | missed |
| `hooks.test.ts:163` | process | the milliseconds the hook's command took over a bad payload | missed |
| `inspection-state.test.ts:387` | process | the milliseconds the head reading of 10 round records took | counted |
| `issues.test.ts:126` | process | the milliseconds the read took to end after the caller's signal | counted |
| `pull-request.test.ts:140` | process | the milliseconds gh pr list took to be stopped at its limit, with a child of its shell | counted |
| `pull-request.test.ts:149` | process | the milliseconds gh pr list took to be killed after its limit, a process that ignores TERM | counted |
| `repository-file.test.ts:61` | process | the milliseconds the read took to refuse a pipe | counted |
| `turn-bounds-path.test.ts:248` | pty | the milliseconds the prompt's relay took to end at the snapshot's bound | counted |
| `worktree-bases.test.ts:179` | process | the milliseconds fetchBase took to give up a remote that does not answer within ${String(waitMs)} ms | counted |
| `worktree-bases.test.ts:199` | process | the milliseconds the fetch took to end once git exited | counted |
| `worktree-bases.test.ts:208` | process | the milliseconds the fetch took to keep the commit once git exited with an error | counted |
| `worktree-repository.test.ts:104` | process | the milliseconds repositoryOfSync waited in all for a folder git does not answer for | missed |
| `worktree-snapshot.test.ts:164` | process | the milliseconds the snapshot took to end at SIGTERM | counted |
| `worktree-snapshot.test.ts:202` | process | the milliseconds the snapshot took to refuse at the SIGKILL after the grace | missed |
| `worktree-stands.test.ts:142` | process | the milliseconds the commit took to end at its limit | missed |
| `worktree-stands.test.ts:160` | process | the milliseconds the add took to end at its limit | missed |
| `worktree-stands.test.ts:175` | process | the milliseconds the commit took to end at its limit and the grace after the signal | missed |
| `worktree-stands.test.ts:193` | process | the milliseconds the commit took to end at its limit, with a process of the hook out of its group | missed |
| `worktree-stands.test.ts:225` | process | the milliseconds the commit took to end at the caller's signal | counted |

The *Alternatives considered* row on the speed class leaves this list to the build, and its reader is the proofer. G2's search counted 25 places and each of them is a member. It missed 17, where the reading is held in a name before its assertion, as `took` and `waited`, or a helper gives the reading back, as `result.ms` and `commit.took`. No `clock` line of the files only a person's command runs feeds an upper bound: `role-session.test.ts` writes `enteredMs` into the measurement it reports and asserts no bound on it, `memory.ts` compares a reading only to pace its sampling, and `laps` of `launch.ts` gives the times a person's run reports (read). `slowed-page.test.ts` is no member (`frame/design.md` *Scope*, Out), and its two calls of `recordReading` stand as #1160 left them. The 13 lines G2 gives as a lower bound on a reading, as `daemon-client.test.ts`'s `toBeGreaterThanOrEqual(400)`, bound nothing from above, and their cases record nothing.

`OWLERY_CASE_TIMES=<scratch>/case-times-phase.json node scripts/test-in-electron.mjs <the 26 files tests-reading.mjs named, *The runs of the phase*>`, in `apps/desktop` at `9159caa5`, passed and wrote a record whose `ended` is `passed` (executed). Its `readings` hold 45 entries: one for each call of the table, plus one for each further run of a call. `claude-role-launch.test.ts:360` stands in a case that `it.each` runs four times. Each entry names its file and its case's full name, and no entry's `name` is null. This run is A14's real path for each layer the phase changes, `process`, `daemon` and `pty`: the launcher, the reporter and the record, as H4's runs take them.

### Seen red, and what mutation took out

Each case of this phase was seen red before its code stood (executed):

- `limits.test.ts`'s case of the kind `option`, against `limits.mjs` with no kind `option`: the lister printed no `option` line. The case then gained a helper that hands its own parameter on, and it was red again against the first build, which listed `readyWaitMs: readyMs` and none of the callers' values. It gained a literal a helper module exports, and it was red against the walk that took the import's own symbol: `daemon-run.ts:9 readyWaitMs: 10` was missing.
- `derive-limits.test.ts`'s six cases, against a stub `main` that printed nothing and gave 0: all six were red. The case of failures was red again against the word-for-word reading of a hang, and once more against the figure a member with no time gave a layer: `HOOK_MS process 0 … longest 0 ms`.

The other assertions these cases gained stood green against the code they pin, and each was shown red by one mutant of `agentic mutate`, committed first (executed, each call's last line quoted):

- `agentic mutate scripts/derive-limits.mjs`, over `node scripts/test-in-electron.mjs test/derive-limits.test.ts`, in four calls. The first took 26 mutants: `21 red, 5 SURVIVED`. Of the five, one was the guard the build then removed, one is equivalent (below), and three went red once the cases held the inputs they changed. The second call took those three and the check of a pass that stood alone once the guard went: `4 mutants, 4 red`. The third took five guards no mutant had touched: `5 mutants, 1 red, 4 SURVIVED`. After `d82080ae` and its cases, the fourth took three of those four and the new guard on a member with no time: `4 mutants, 4 red`. Each of these mutants went red:
  - a failed file's case times counted;
  - the median threshold dropped;
  - `Math.round` for `Math.ceil`;
  - an even count's median taken as its upper middle;
  - a named 30000 read as a bound of its own;
  - each half of the waits' leave-out in a failed run;
  - a case's own limit unread;
  - a hook's own limit unread;
  - a file's hooks aligned from the first registered;
  - the bound added to a layer's figure dropped;
  - the hang reading's "one at least";
  - a failed run counted as a pass;
  - the slow floor dropped;
  - a skipped case entered;
  - a failed hook not read as a failure;
  - a failed case not leaving its file's times out;
  - the record's shape unchecked;
  - `--state-ms` unchecked;
  - no message where no record is named;
  - `no layer` never printed;
  - the tie of two limits broken to the larger;
  - an argument that names no machine taken;
  - a slow floor never used;
  - a wait with no time entered;
  - a cut case's missing time read as 0;
  - a passed hook of a failed file timed;
  - a member with no time given a figure;
  - a case's `limit` words dropped from its `own` line.
- `agentic mutate scripts/limits.mjs`, over `node scripts/test-in-electron.mjs test/limits.test.ts`, in three calls. The first took 14 mutants: `8 red, 6 SURVIVED`. Of the six, one is equivalent (below). The second took the other five after the cases gained their inputs: `5 mutants, 4 red, 1 SURVIVED`. The one that survived showed that the walk followed no imported name, and the third, after that fix, took it and the fix: `2 mutants, 2 red`. Each of these mutants went red:
  - the name's `Ms` filter dropped;
  - the declaration's folder unread;
  - spreads, variables, nested literals and parameter seeds each unfollowed;
  - an option that is the parameter itself listed;
  - `new` dropped;
  - a union's types unread;
  - a name written as a string dropped;
  - `as` unfollowed;
  - `/Ms/` for `/Ms$/`;
  - an imported name unresolved;
  - a place under `apps/desktop/src` listed.

The guards no mutant took out:

- `KINDS` places `option` after `text`, as H3 states. A mutant that put it after `job` survived. The mutant is equivalent, since the order breaks a tie of one line and column, and no line of the workflow, where every `job` line stands, holds an `option`.
- `hookLimits`'s `written === undefined`, which gives a hook in a suite the source does not name as plain text no suite. Its mutant survived and is equivalent: such a hook's key is one no record holds either way.
- Three guards had no mutant run on them, and stand as read only: the `seen` set of `optionPlaces`'s walk, which stops a cycle of names; its `type !== undefined`, for an argument with no type its place expects; and `hookLimits`'s check of `.each` and `.for` on a suite's call.

The guard of `derive-limits.mjs` that kept a member of a file with no layer from an `own` line went: its mutant survived, and an `own` figure needs no layer.

### The runs of the phase

- `node apps/desktop/scripts/tests-reading.mjs <the 26 paths git diff --name-only 0621b6c0..9159caa5 printed>`, from the top, printed 26 test files: 4 of `logic`, 16 of `process`, 4 of `daemon` and 2 of `pty` (executed). None is a built-app file, so no run under `OWLERY_BACKGROUND=1` was owed. The run of those 26 files above passed: `Test Files 26 passed (26)`, `Tests 337 passed (337)` (executed).
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs <the 18 changed files of process and pty>`, in `apps/desktop` at `9159caa5`, passed: `Test Files 18 passed (18)`, `Tests 221 passed (221)` (executed). The changed files of `daemon` are not owed a slowed run.
- The code changed after `9159caa5` in `derive-limits.mjs` and its cases alone. `tests-reading.mjs` over those two paths printed `citations.test.ts`, `derive-limits.test.ts` and `file-sizes.test.ts`, and their run at `2cdf573b` passed: `Test Files 3 passed (3)`, `Tests 30 passed (30)` (executed).
- One case alone, `node scripts/test-in-electron.mjs test/derive-limits.test.ts '--testNamePattern=reads each case or hook a run failed or cut'` at `2cdf573b`: `Tests 1 passed | 5 skipped (6)` (executed).
- `pnpm run typecheck` in `apps/desktop` before each commit of code, the last before `3e52fe10`: exit 0 (executed).
- `3e52fe10` corrected what the read of the range found: comments, two texts of the derivation's cases, and six calls of `recordReading` moved above the comment of their assertion. `tests-reading.mjs` over its paths printed 8 files, and their run passed: `Test Files 8 passed (8)`, `Tests 108 passed (108)` (executed). The derivation over G3's records and the lister's `option` lines at `3e52fe10` printed what they printed before, byte for byte (`cmp` and `diff`, executed).
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` at `9159caa5` named no file past the guide (executed).
- The whole suite, the lint and the broad gate ran in no form (`unverified`; the orchestrator's, contract rule 2). A change under `apps/desktop/scripts/` runs every test file at the broad gate (G8).

### What H4's runs and phase 2 need from this phase

- **The Mac's three runs**, each from the repository's top at the commit that closes this phase, while other sessions' agents work on the machine: `OWLERY_CASE_TIMES=<file> pnpm --filter @owlery/desktop run test`, each with a file of its own. The variable is the only one; `OWLERY_TEST_AT_ONCE` stays unset, so the runs take the counts the suite runs at.
- **The hosted attempts**: eight or more attempts of `check` on the draft pull request at the same commit. Each attempt keeps `case-times-unit-<shard>-<attempt>` and `case-times-app-<attempt>` (H2). `gh run download <run> -p 'case-times-*'` downloads them, and each holds one `case-times.json`. `gh run view <run> --attempt <n> --json jobs` gives the jobs' and steps' times for the `timeout-minutes` of *Scope* item 5.
- **The derivation over them**, from the top: `node apps/desktop/scripts/derive-limits.mjs mac=<run 1> mac=<run 2> mac=<run 3> hosted=<each case-times.json of each attempt> …`. Each shard's and the `app` job's file of an attempt is a run of its own. Once phase 2 has set `STATE_MS`, the same call names `--state-ms=30000`, the bound H4's runs took.
- **The readings for #1166** stand in the same records, under `readings`, by file and case.
- **Where the records are kept**: H4 leaves the place to the orchestrator. The hand-over to phase 2 names each record's path, its machine and the commit, and for the hosted runner the run's id and attempt.

### The lines `limits.mjs` printed of the kind `option` at `9159caa5` (A13)

<details>
<summary>317 lines</summary>

```
option	apps/desktop/test/chain-build.test.ts:153	commitCloseWaitMs: 0
option	apps/desktop/test/chain-command-stages.test.ts:601	gateLimitMs: 300
option	apps/desktop/test/chain-gate.test.ts:361	gateLimitMs: 1_000
option	apps/desktop/test/chain-gate.test.ts:378	gateLimitMs: 300
option	apps/desktop/test/chain-handover-cut.test.ts:277	cutWaitMs: 60_000
option	apps/desktop/test/chain-handover-cut.test.ts:297	cutWaitMs: 300
option	apps/desktop/test/chain-handover-pane.test.ts:313	commitPollMs: 600_000
option	apps/desktop/test/chain-handover.test.ts:581	commitPollMs: 600_000
option	apps/desktop/test/chain-inspection.test.ts:284	commitPollMs: 60_000
option	apps/desktop/test/chain-pane.test.ts:79	delayMs: 200
option	apps/desktop/test/chain-pane.test.ts:119	prPollMs: 100
option	apps/desktop/test/chain-pane.test.ts:119	prRestPollMs: 200
option	apps/desktop/test/chain-pane.test.ts:119	wordPassMs: 50
option	apps/desktop/test/chain-pull-request.test.ts:240	prPollMs: 300
option	apps/desktop/test/chain-pull-request.test.ts:361	prPollMs: 100
option	apps/desktop/test/chain-pull-request.test.ts:361	prRestPollMs: 200
option	apps/desktop/test/chain-pull-request.test.ts:385	prPollMs: 100
option	apps/desktop/test/chain-pull-request.test.ts:385	prRestPollMs: 200
option	apps/desktop/test/chain-pull-request.test.ts:448	prPollMs: 100
option	apps/desktop/test/chain-pull-request.test.ts:448	prRestPollMs: 200
option	apps/desktop/test/chain-pull-request.test.ts:461	prPollMs: 100
option	apps/desktop/test/chain-pull-request.test.ts:461	prRestPollMs: 200
option	apps/desktop/test/chain-pull-request.test.ts:490	prPollMs: 100
option	apps/desktop/test/chain-pull-request.test.ts:490	prRestPollMs: 200
option	apps/desktop/test/chain-pull-request.test.ts:527	prPollMs: 100
option	apps/desktop/test/chain-pull-request.test.ts:527	prRestPollMs: 200
option	apps/desktop/test/chain-pull-request.test.ts:567	prPollMs: 100
option	apps/desktop/test/chain-pull-request.test.ts:567	prRestPollMs: 200
option	apps/desktop/test/chain-pull-request.test.ts:625	prPollMs: 100
option	apps/desktop/test/chain-pull-request.test.ts:625	prRestPollMs: 200
option	apps/desktop/test/chain-pull-request.test.ts:684	prPollMs: 100
option	apps/desktop/test/chain-pull-request.test.ts:684	prRestPollMs: 200
option	apps/desktop/test/chain-pull-request.test.ts:730	prPollMs: 100
option	apps/desktop/test/chain-pull-request.test.ts:730	prRestPollMs: 200
option	apps/desktop/test/chain-route-change.test.ts:165	commitPollMs: 600_000
option	apps/desktop/test/chain-start-stopped.test.ts:75	delayMs: 150
option	apps/desktop/test/chain-start-stopped.test.ts:89	headlessLimitMs: 60
option	apps/desktop/test/chain-start-stopped.test.ts:89	delayMs: 300
option	apps/desktop/test/chain-start-stopped.test.ts:100	delayMs: 60
option	apps/desktop/test/chain-start.test.ts:159	commitPollMs: 60_000
option	apps/desktop/test/chain-start.test.ts:232	idleExitMs: 1
option	apps/desktop/test/chain-start.test.ts:463	commitPollMs: 600_000
option	apps/desktop/test/chain-start.test.ts:526	delayMs: 300
option	apps/desktop/test/chain-start.test.ts:545	delayMs: 80
option	apps/desktop/test/claude-adapter.test.ts:331	lookupTimeoutMs: 100
option	apps/desktop/test/claude-adapter.test.ts:483	lookupTimeoutMs: 100
option	apps/desktop/test/claude-adapter.test.ts:487	lookupTimeoutMs: 1000
option	apps/desktop/test/creation-issues-cases.ts:81	commitPollMs: 60_000
option	apps/desktop/test/daemon-accounts-panes.test.ts:112	delayMs: 5000
option	apps/desktop/test/daemon-accounts-panes.test.ts:126	delayMs: 300
option	apps/desktop/test/daemon-accounts.test.ts:293	delayMs: 2000
option	apps/desktop/test/daemon-accounts.test.ts:293	refreshLimitMs: 100
option	apps/desktop/test/daemon-adoptions.test.ts:65	commitPollMs: 60_000
option	apps/desktop/test/daemon-archive.test.ts:66	delayMs: 60_000
option	apps/desktop/test/daemon-client.test.ts:337	stopMs: 400
option	apps/desktop/test/daemon-conversations.test.ts:178	commitPollMs: 50
option	apps/desktop/test/daemon-creation-panes.test.ts:67	commitPollMs: 20
option	apps/desktop/test/daemon-creation-panes.test.ts:215	commitPollMs: 100
option	apps/desktop/test/daemon-creation.test.ts:362	baseFreshMs: 500
option	apps/desktop/test/daemon-creation.test.ts:392	baseFetchMs: waitMs
option	apps/desktop/test/daemon-creation.test.ts:427	baseFetchMs: 60_000
option	apps/desktop/test/daemon-diffs.test.ts:56	commitPollMs: 20
option	apps/desktop/test/daemon-hand-git.test.ts:218	commitCloseWaitMs: 200
option	apps/desktop/test/daemon-inbox-reads.test.ts:22	commitPollMs: 20
option	apps/desktop/test/daemon-inbox-reads.test.ts:22	readyWaitMs: 5000
option	apps/desktop/test/daemon-inbox-reads.test.ts:44	commitPollMs: 60_000
option	apps/desktop/test/daemon-inbox-reads.test.ts:44	readyWaitMs: 5000
option	apps/desktop/test/daemon-inbox-reads.test.ts:70	readyWaitMs: 50
option	apps/desktop/test/daemon-inbox-reads.test.ts:70	commitPollMs: 60_000
option	apps/desktop/test/daemon-inbox-reads.test.ts:88	commitPollMs: 60_000
option	apps/desktop/test/daemon-inbox-reads.test.ts:88	listsWaitMs: 60_000
option	apps/desktop/test/daemon-inbox-reads.test.ts:106	readyWaitMs: 50
option	apps/desktop/test/daemon-inbox-reads.test.ts:106	commitPollMs: 60_000
option	apps/desktop/test/daemon-inbox-reads.test.ts:125	commitPollMs: 60_000
option	apps/desktop/test/daemon-inbox-reads.test.ts:150	commitPollMs: 60_000
option	apps/desktop/test/daemon-inbox-reads.test.ts:167	readyWaitMs: 5000
option	apps/desktop/test/daemon-inbox-reads.test.ts:204	readyWaitMs: 5000
option	apps/desktop/test/daemon-machine-awake.test.ts:64	delayMs: 100
option	apps/desktop/test/daemon-machine-awake.test.ts:79	idleExitMs: 100
option	apps/desktop/test/daemon-machine-cases.ts:17	delayMs = 0
option	apps/desktop/test/daemon-machine-queue.test.ts:64	1_000
option	apps/desktop/test/daemon-machine-queue.test.ts:65	headlessLimitMs: 400
option	apps/desktop/test/daemon-machine-queue.test.ts:124	1_000
option	apps/desktop/test/daemon-machine-queue.test.ts:169	measureMs: 200
option	apps/desktop/test/daemon-machine-queue.test.ts:209	measureMs: 50
option	apps/desktop/test/daemon-machine-queue.test.ts:236	measureMs: 50
option	apps/desktop/test/daemon-machine.test.ts:117	delayMs: 200
option	apps/desktop/test/daemon-machine.test.ts:221	1_000
option	apps/desktop/test/daemon-machine.test.ts:241	delayMs: 400
option	apps/desktop/test/daemon-machine.test.ts:244	measureMs: 50
option	apps/desktop/test/daemon-made-accounts.test.ts:129	commitPollMs: 3_600_000
option	apps/desktop/test/daemon-made-accounts.test.ts:173	delayMs: 300
option	apps/desktop/test/daemon-model-outcomes.test.ts:40	commitPollMs: 50
option	apps/desktop/test/daemon-model-outcomes.test.ts:71	commitPollMs: 50
option	apps/desktop/test/daemon-new-inspection.test.ts:48	commitPollMs: 100
option	apps/desktop/test/daemon-new-inspection.test.ts:94	commitPollMs: 100
option	apps/desktop/test/daemon-new-inspection.test.ts:111	commitPollMs: 100
option	apps/desktop/test/daemon-new-inspection.test.ts:126	commitPollMs: 100
option	apps/desktop/test/daemon-new-inspection.test.ts:143	commitPollMs: 100
option	apps/desktop/test/daemon-open-pull-request.test.ts:89	commitPollMs: 50
option	apps/desktop/test/daemon-open-pull-request.test.ts:195	commitPollMs: 60_000
option	apps/desktop/test/daemon-open-pull-request.test.ts:233	prPollMs: 100
option	apps/desktop/test/daemon-open-pull-request.test.ts:255	restMs = 100
option	apps/desktop/test/daemon-open-pull-request.test.ts:257	prPollMs: 100
option	apps/desktop/test/daemon-open-pull-request.test.ts:257	commitPollMs: 50
option	apps/desktop/test/daemon-open-pull-request.test.ts:330	60_000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:44	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:170	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:195	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:240	silentStartMs: 60
option	apps/desktop/test/daemon-panes-agent-state.test.ts:240	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:260	silentStartMs: 200
option	apps/desktop/test/daemon-panes-agent-state.test.ts:260	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:275	silentStartMs: 60
option	apps/desktop/test/daemon-panes-agent-state.test.ts:275	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:295	silentStartMs: 60
option	apps/desktop/test/daemon-panes-agent-state.test.ts:295	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:308	silentStartMs: 60
option	apps/desktop/test/daemon-panes-agent-state.test.ts:308	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:320	silentStartMs: 300
option	apps/desktop/test/daemon-panes-agent-state.test.ts:320	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:335	silentStartMs: 200
option	apps/desktop/test/daemon-panes-agent-state.test.ts:335	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:352	silentStartMs: 150
option	apps/desktop/test/daemon-panes-agent-state.test.ts:372	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:416	readyWaitMs: 5000
option	apps/desktop/test/daemon-panes-agent-state.test.ts:444	sessionLogWaitMs: 100
option	apps/desktop/test/daemon-panes-agent-state.test.ts:476	sessionLogWaitMs: 100
option	apps/desktop/test/daemon-panes-alive.test.ts:22	idleExitMs: 100
option	apps/desktop/test/daemon-panes-alive.test.ts:47	delayMs: 1500
option	apps/desktop/test/daemon-panes-claude.test.ts:355	commitPollMs: 50
option	apps/desktop/test/daemon-panes-claude.test.ts:523	sessionLogWaitMs: 100
option	apps/desktop/test/daemon-panes-claude.test.ts:614	endWaitMs: 50
option	apps/desktop/test/daemon-pull-request.test.ts:48	prPollMs: 100
option	apps/desktop/test/daemon-pull-request.test.ts:48	prRestPollMs: 60_000
option	apps/desktop/test/daemon-pull-request.test.ts:118	prRestPollMs: 700
option	apps/desktop/test/daemon-pull-request.test.ts:178	listsWaitMs: 60_000
option	apps/desktop/test/daemon-pull-request.test.ts:192	listsWaitMs: 300
option	apps/desktop/test/daemon-pull-request.test.ts:192	githubLimitMs: 10_000
option	apps/desktop/test/daemon-pull-request.test.ts:207	listsWaitMs: 3000
option	apps/desktop/test/daemon-reads-branches-pane.test.ts:18	commitPollMs: 40
option	apps/desktop/test/daemon-reads-branches.test.ts:30	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:69	commitPollMs: 60_000
option	apps/desktop/test/daemon-reads-branches.test.ts:69	readyWaitMs: 5000
option	apps/desktop/test/daemon-reads-branches.test.ts:92	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:118	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:142	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:161	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:185	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:201	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:223	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:233	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:239	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:248	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:263	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:287	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:301	commitPollMs: 20
option	apps/desktop/test/daemon-reads-branches.test.ts:326	commitPollMs: 20
option	apps/desktop/test/daemon-reads-build-commits.test.ts:63	commitPollMs: options.commitPollMs ?? 20
option	apps/desktop/test/daemon-reads-build-commits.test.ts:63	readyWaitMs: 5000
option	apps/desktop/test/daemon-reads-build-commits.test.ts:83	commitPollMs: 60_000
option	apps/desktop/test/daemon-reads-build-commits.test.ts:105	commitPollMs: 60_000
option	apps/desktop/test/daemon-reads-records-pane.test.ts:24	commitPollMs: 50
option	apps/desktop/test/daemon-reads-records.test.ts:41	commitPollMs: 50
option	apps/desktop/test/daemon-reads-records.test.ts:52	commitPollMs: 50
option	apps/desktop/test/daemon-reads-records.test.ts:94	commitPollMs: 50
option	apps/desktop/test/daemon-reads-records.test.ts:128	commitPollMs: 60_000
option	apps/desktop/test/daemon-reads-records.test.ts:134	readyWaitMs: 50
option	apps/desktop/test/daemon-reads-records.test.ts:148	commitPollMs: 50
option	apps/desktop/test/daemon-reads-records.test.ts:181	commitPollMs: 50
option	apps/desktop/test/daemon-reads-records.test.ts:213	commitPollMs: 60_000
option	apps/desktop/test/daemon-reads-records.test.ts:243	commitPollMs: 60_000
option	apps/desktop/test/daemon-reads-records.test.ts:265	commitPollMs: 50
option	apps/desktop/test/daemon-record-reads-pane.test.ts:20	delayMs: 100
option	apps/desktop/test/daemon-record-reads.test.ts:76	commitPollMs: 30
option	apps/desktop/test/daemon-record-reads.test.ts:110	commitPollMs: 30
option	apps/desktop/test/daemon-record-reads.test.ts:123	commitPollMs: 30
option	apps/desktop/test/daemon-record-reads.test.ts:137	commitPollMs: 60_000
option	apps/desktop/test/daemon-record-reads.test.ts:188	commitPollMs: 30
option	apps/desktop/test/daemon-record-reads.test.ts:211	commitPollMs: 30
option	apps/desktop/test/daemon-record-reads.test.ts:281	commitPollMs: 30
option	apps/desktop/test/daemon-record-reads.test.ts:298	commitPollMs: 30
option	apps/desktop/test/daemon-record-reads.test.ts:319	commitPollMs: 30
option	apps/desktop/test/daemon-record-reads.test.ts:349	commitPollMs: 30
option	apps/desktop/test/daemon-record-reads.test.ts:358	commitPollMs: 30
option	apps/desktop/test/daemon-record-reads.test.ts:398	commitPollMs: 30
option	apps/desktop/test/daemon-repositories-panes.test.ts:30	commitPollMs: 50
option	apps/desktop/test/daemon-repositories-panes.test.ts:77	endWaitMs: 200
option	apps/desktop/test/daemon-repositories-panes.test.ts:90	endWaitMs: 5000
option	apps/desktop/test/daemon-repositories-panes.test.ts:166	endWaitMs: 400
option	apps/desktop/test/daemon-repositories-records-place.test.ts:36	commitPollMs: 60_000
option	apps/desktop/test/daemon-repositories-records-place.test.ts:74	commitPollMs: 60_000
option	apps/desktop/test/daemon-repositories-records-place.test.ts:137	commitPollMs: 30
option	apps/desktop/test/daemon-repositories-records-place.test.ts:158	commitPollMs: 60_000
option	apps/desktop/test/daemon-repositories-records-place.test.ts:170	commitPollMs: 30
option	apps/desktop/test/daemon-repositories-records-place.test.ts:186	commitPollMs: 50
option	apps/desktop/test/daemon-repositories-records-place.test.ts:211	commitPollMs: 50
option	apps/desktop/test/daemon-repositories-records-place.test.ts:233	commitPollMs: 50
option	apps/desktop/test/daemon-repositories-records-place.test.ts:251	commitPollMs: 50
option	apps/desktop/test/daemon-repositories.test.ts:400	delayMs: 60_000
option	apps/desktop/test/daemon-repositories.test.ts:428	delayMs: 60_000
option	apps/desktop/test/daemon-resume.test.ts:137	commitPollMs: 50
option	apps/desktop/test/daemon-resume.test.ts:182	commitPollMs: 50
option	apps/desktop/test/daemon-resume.test.ts:195	commitPollMs: 3_600_000
option	apps/desktop/test/daemon-role-sessions-end.test.ts:24	delayMs: 5000
option	apps/desktop/test/daemon-role-sessions-end.test.ts:25	headlessLimitMs: 300
option	apps/desktop/test/daemon-role-sessions-end.test.ts:39	delayMs: 60_000
option	apps/desktop/test/daemon-role-sessions-end.test.ts:67	delayMs: 5000
option	apps/desktop/test/daemon-role-sessions-end.test.ts:148	delayMs: 60_000
option	apps/desktop/test/daemon-role-sessions-end.test.ts:174	delayMs: 60_000
option	apps/desktop/test/daemon-role-sessions-end.test.ts:177	headlessLimitMs: 200
option	apps/desktop/test/daemon-role-sessions-end.test.ts:177	idleExitMs: 100
option	apps/desktop/test/daemon-role-sessions-end.test.ts:209	headlessLimitMs: 200
option	apps/desktop/test/daemon-role-sessions-grants.test.ts:101	delayMs: 50
option	apps/desktop/test/daemon-role-sessions-ledger.test.ts:146	delayMs: 60_000
option	apps/desktop/test/daemon-role-sessions-ledger.test.ts:146	headlessLimitMs: 150
option	apps/desktop/test/daemon-role-sessions-ledger.test.ts:152	delayMs: 60_000
option	apps/desktop/test/daemon-role-sessions-ledger.test.ts:161	delayMs: 60_000
option	apps/desktop/test/daemon-role-sessions.test.ts:233	delayMs: 60_000
option	apps/desktop/test/daemon-role-sessions.test.ts:272	delayMs: 60_000
option	apps/desktop/test/daemon-role-sessions.test.ts:314	delayMs: 60_000
option	apps/desktop/test/daemon-role-sessions.test.ts:371	delayMs: 60_000
option	apps/desktop/test/daemon-role-sessions.test.ts:372	headlessLimitMs: 150
option	apps/desktop/test/daemon-route-commit-cases.ts:45	wordPassMs: 50
option	apps/desktop/test/daemon-route-commit-cases.ts:45	wordRetryMs: 200
option	apps/desktop/test/daemon-route-commit-panes.test.ts:47	delayMs: 400
option	apps/desktop/test/daemon-route-commit-panes.test.ts:150	wordPassMs: QUICK.wordPassMs
option	apps/desktop/test/daemon-route-commit-panes.test.ts:150	wordRetryMs: 60_000
option	apps/desktop/test/daemon-route-commit-panes.test.ts:229	commitPollMs: 30
option	apps/desktop/test/daemon-route-commit.test.ts:164	delayMs: 3000
option	apps/desktop/test/daemon-route-commit.test.ts:164	wordPassMs: 50
option	apps/desktop/test/daemon-route-commit.test.ts:164	wordRetryMs: 200
option	apps/desktop/test/daemon-route-commit.test.ts:164	commitCloseWaitMs: 300
option	apps/desktop/test/daemon-route-work-item-panes.test.ts:89	wordPassMs: 50
option	apps/desktop/test/daemon-route-work-item-panes.test.ts:89	wordRetryMs: 200
option	apps/desktop/test/daemon-route-work-item-panes.test.ts:89	commitPollMs: 30
option	apps/desktop/test/daemon-route-work-item.test.ts:269	commitPollMs: 30
option	apps/desktop/test/daemon-route-work-item.test.ts:295	commitPollMs: 30
option	apps/desktop/test/daemon-run.ts:291	commitPollMs: 20
option	apps/desktop/test/daemon-shared-github.test.ts:34	commitPollMs: 60_000
option	apps/desktop/test/daemon-word-cases.ts:26	wordPassMs: 50
option	apps/desktop/test/daemon-word-cases.ts:26	wordRetryMs: 200
option	apps/desktop/test/daemon-word-panes.test.ts:39	delayMs: 400
option	apps/desktop/test/daemon-word-panes.test.ts:39	commitPollMs: 30
option	apps/desktop/test/daemon-word-questions.test.ts:43	commitPollMs: 60_000
option	apps/desktop/test/daemon-word-questions.test.ts:74	commitPollMs: 60_000
option	apps/desktop/test/daemon-word.test.ts:117	commitPollMs: 30
option	apps/desktop/test/daemon-word.test.ts:165	delayMs: 250
option	apps/desktop/test/daemon-word.test.ts:204	commitPollMs: 60_000
option	apps/desktop/test/daemon-word.test.ts:305	delayMs: 400
option	apps/desktop/test/daemon-word.test.ts:454	commitLimitMs: LIMIT_MS
option	apps/desktop/test/daemon-word.test.ts:454	commitCloseWaitMs: 200
option	apps/desktop/test/daemon-word.test.ts:473	commitCloseWaitMs: WAIT_MS
option	apps/desktop/test/daemon-word.test.ts:511	wordPassMs: QUICK.wordPassMs
option	apps/desktop/test/daemon-word.test.ts:518	commitPollMs: 30
option	apps/desktop/test/daemon-work-items-archive-panes.test.ts:85	endWaitMs: 400
option	apps/desktop/test/daemon-work-items-archive-panes.test.ts:214	delayMs: 60_000
option	apps/desktop/test/daemon-work-items-archive-panes.test.ts:240	endWaitMs: 400
option	apps/desktop/test/daemon-work-items-archive-panes.test.ts:265	endWaitMs: 400
option	apps/desktop/test/daemon-work-items-archive.test.ts:31	delayMs: 60_000
option	apps/desktop/test/daemon-work-items-archive.test.ts:76	commitPollMs: 600_000
option	apps/desktop/test/daemon-work-items-archive.test.ts:97	commitPollMs: 60_000
option	apps/desktop/test/daemon-work-items-archive.test.ts:145	commitPollMs: 60_000
option	apps/desktop/test/daemon-work-items-archive.test.ts:145	readyWaitMs: 60_000
option	apps/desktop/test/daemon-work-items-archive.test.ts:194	delayMs: 60_000
option	apps/desktop/test/daemon-work-items-archive.test.ts:224	delayMs: 60_000
option	apps/desktop/test/daemon-work-items-archive.test.ts:227	endWaitMs: 300
option	apps/desktop/test/daemon-work-items-pane-stage.test.ts:37	commitPollMs: 60_000
option	apps/desktop/test/daemon-work-items.test.ts:144	commitPollMs: 50
option	apps/desktop/test/daemon-work-items.test.ts:196	commitPollMs: 60_000
option	apps/desktop/test/daemon-work-items.test.ts:223	commitPollMs: 20
option	apps/desktop/test/daemon-work-items.test.ts:242	commitPollMs: 20
option	apps/desktop/test/daemon-work-items.test.ts:283	commitPollMs: 20
option	apps/desktop/test/daemon-work-items.test.ts:307	commitPollMs: 20
option	apps/desktop/test/daemon.test.ts:49	helloTimeoutMs: 100
option	apps/desktop/test/daemon.test.ts:205	idleExitMs: 100
option	apps/desktop/test/daemon.test.ts:219	idleExitMs: 100
option	apps/desktop/test/daemon.test.ts:219	delayMs: 300
option	apps/desktop/test/fake-adapter.test.ts:186	delayMs: 100
option	apps/desktop/test/gate.test.ts:90	killAfterMs: 200
option	apps/desktop/test/gate.test.ts:136	limitMs: 200
option	apps/desktop/test/hand-commit.test.ts:144	limitMs: 500
option	apps/desktop/test/hand-push.test.ts:31	limitMs: 60_000
option	apps/desktop/test/hand-push.test.ts:127	limitMs: 500
option	apps/desktop/test/heavy-run.test.ts:182	loadEveryMs: 20
option	apps/desktop/test/merge-pull-request-cases.ts:48	prPollMs: 60_000
option	apps/desktop/test/merge-pull-request-cases.ts:48	prRestPollMs: 60_000
option	apps/desktop/test/pull-request-watch.test.ts:126	restMs: 200
option	apps/desktop/test/pull-request-watch.test.ts:128	restMs: 200
option	apps/desktop/test/pull-request-watch.test.ts:129	restMs: 200
option	apps/desktop/test/pull-request.test.ts:130	limitMs: 1500
option	apps/desktop/test/pull-request.test.ts:160	limitMs: 60_000
option	apps/desktop/test/pull-request.test.ts:208	limitMs: 20_000
option	apps/desktop/test/pull-request.test.ts:215	limitMs: 20_000
option	apps/desktop/test/source-reads.test.ts:126	limitMs: 500
option	apps/desktop/test/turn-bounds-path.test.ts:216	snapshotBoundMs: 1000
option	apps/desktop/test/turn-bounds-path.test.ts:238	snapshotBoundMs: 500
option	apps/desktop/test/turn-bounds.test.ts:185	boundMs: 50
option	apps/desktop/test/turn-bounds.test.ts:211	boundMs: 100
option	apps/desktop/test/turn-bounds.test.ts:228	boundMs: 100
option	apps/desktop/test/turn-bounds.test.ts:241	boundMs: 100
option	apps/desktop/test/turn-bounds.test.ts:259	boundMs: 100
option	apps/desktop/test/word-tries.test.ts:61	retryMs: 200
option	apps/desktop/test/word-tries.test.ts:74	retryMs: undefined
option	apps/desktop/test/word-tries.test.ts:75	retryMs: undefined
option	apps/desktop/test/worktree-bases.test.ts:177	waitMs
option	apps/desktop/test/worktree-bases.test.ts:197	waitMs: 5000
option	apps/desktop/test/worktree-bases.test.ts:206	waitMs: 5000
option	apps/desktop/test/worktree-bases.test.ts:222	waitMs: 5000
option	apps/desktop/test/worktree-bases.test.ts:235	freshMs: 60
option	apps/desktop/test/worktree-bases.test.ts:254	waitMs: 30_000
option	apps/desktop/test/worktree-bases.test.ts:271	waitMs: 30_000
option	apps/desktop/test/worktree-stands.test.ts:140	limitMs: LIMIT_MS
option	apps/desktop/test/worktree-stands.test.ts:158	limitMs: LIMIT_MS
option	apps/desktop/test/worktree-stands.test.ts:173	limitMs: LIMIT_MS
option	apps/desktop/test/worktree-stands.test.ts:191	limitMs: LIMIT_MS
option	apps/desktop/test/worktree-stands.test.ts:207	limitMs: LIMIT_MS
```

</details>
