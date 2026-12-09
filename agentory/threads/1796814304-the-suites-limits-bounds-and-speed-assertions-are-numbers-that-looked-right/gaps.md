# Closing memo: 1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right

## Not verified

| Item | Who must answer |
|---|---|
| closed phase 1's readings over H4's runs | H4's Mac runs: three whole runs at `c289c621`, `OWLERY_CASE_TIMES=<file> pnpm --filter @owlery/desktop run test`, real 310.38 s, 286.27 s and 305.38 s, each `446 passed \| 7 skipped (453)` (executed by the orchestrator); H4's hosted runs: attempts 1 to 4 of run 48306255526 at `c289c621`, cut at four, which took 11, 16, 7 and 16 minutes, 52 in all, so the release's close would not wait on nine; attempt 2 failed one case, #1169, and attempt 3 reran `app` alone, which passed, and carried attempt 2's failed `unit (2)` over, and GitHub kept the artifacts of attempt 4 alone, whose four `case-times` records phase 2's shares and A6 read (executed) |
| closed phase 2's hosted half: the hosted runner's share, and A6's longest times on the hosted runner beside the limits | `node apps/desktop/scripts/slowdowns.mjs --share --machine=hosted <48 records>` at `5b407583`, by the fix pass: `share 116 hosted 8289 ratios`, which `SHARES.hosted` holds since `b79c7ffb`. The 48 records are G3's 44 hosted records and the 4 `case-times` records of H4's attempt 4 of run 48306255526 at `c289c621`, which passed every job. `node apps/desktop/scripts/derive-limits.mjs hosted=<the same 48 records>` at `5b407583` gave A6's hosted times, written under *Not done* |
| closed A15 | `check` run 48336777469 on draft #1167 at `6b7bb070`: its latest attempt passed every job, after attempt 1's `unit (2)` was not acquired by a runner and ran no case, and the job `slowdowns` succeeded, its step `what ran slower than usual` taking 39 s (16:00:08 to 16:00:47 UTC) of its three minutes; the step printed `slower than usual on hosted, past a share of 116 %, against 8 earlier runs` and its `slower` lines into the job's summary (`gh run view --job 148443729500 --log`, executed) |
| closed A17 and A8 | the orchestrator's broad gate, `node scripts/gate.mjs` through `agentic gate`, at `89013e36` against `origin/release/v0.6.0` at `57e7f676`: every test file ran, `Test Files  447 passed \| 7 skipped (454)`, `Tests  5324 passed \| 16 skipped (5340)`; the 7 skipped files are `role-session`, `screenshots`, `pane-session`, `launch`, `memory`, `pane-memory` and `pane-first-start`, which the suite skips without the built app's window (executed). Each of the three gate runs of this branch ran every test file, since no `trail/gate.md` was committed between them, and each kept its pair of records in `owlery-run-times` of the clone's shared git folder, which holds three pairs after them; their lists printed `slower than usual on mac: no earlier run's records, so nothing is compared`, then `… past a share of 28 %, against 1 earlier runs`, then `… against 2 earlier runs` (executed). A run of the files that read a change was not taken at a gate; the case at `apps/desktop/test/gate-reruns.test.ts:365` holds that it is listed against the kept runs and kept nowhere, which round 2 ran with the whole file, `round-2.md:146` (executed); round 3 ran the case at `:388` alone. No case was cut and no hook or wait ran out in that run, since it failed nothing |
| closed phase 1's unreached test files | the orchestrator's broad gate, `node scripts/gate.mjs` through `agentic gate`, at `89013e36` against `origin/release/v0.6.0` at `57e7f676`: every test file ran, `Test Files  447 passed \| 7 skipped (454)`, `Tests  5324 passed \| 16 skipped (5340)`; the 7 skipped files are `role-session`, `screenshots`, `pane-session`, `launch`, `memory`, `pane-memory` and `pane-first-start`, which the suite skips without the built app's window (executed) |
| closed phase 2's unreached test files | the orchestrator's broad gate, `node scripts/gate.mjs` through `agentic gate`, at `89013e36` against `origin/release/v0.6.0` at `57e7f676`: every test file ran, `Test Files  447 passed \| 7 skipped (454)`, `Tests  5324 passed \| 16 skipped (5340)`; the 7 skipped files are `role-session`, `screenshots`, `pane-session`, `launch`, `memory`, `pane-memory` and `pane-first-start`, which the suite skips without the built app's window (executed) |

## Not done

Nothing that phase 1 could reach was left. The gaps of the frame it filled, and the choices it took, stand in `trail/phases/phase-1.md` *Where the frame holds, and where it does not*.

### The fix pass of phase 2 to the fold at `ba7c3477`

No round record names this pass. It builds the fold's share, so it appends no close block, and what a close block would carry stands here.

**What it did.**
- `b79c7ffb` reads each machine's share from its measured runs by `slowdowns.mjs --share` (`shareOf`, H10). A ratio is a case's or a file's time in one run against its median in the other runs that hold it and in which its file failed nothing. Only a median of a second or more counts, and no hook. The share is the ratio ninety-nine in a hundred of them do not pass, at the nearest rank, less one, rounded up to the whole percent.
- `b79c7ffb` also sets `SHARES.mac` and `SHARES.hosted`, each with its runs in `runs` and in the comment above it.
- `9e087f66` and `5b407583` add the inputs that three mutants showed the cases lacked.
- `changelog.md` states the rule and both shares.

**The shares** (executed, at `5b407583`):
- **Mac: 28 %.** The command ran over H4's three Mac records, `h4/mac/case-times-{1,2,3}.json`, at `c289c621`. It read 1477 ratios. The 99th hundredth is 1.27, `hand-git-view.test.ts`'s case of a hunk unstaged by pointer, in run 3. The largest is 3.04, `inspection-sheet-view.test.ts`'s case, in run 2.
- **Hosted: 116 %.** The command ran over 48 records: G3's 44 hosted records, whose paths the framer's `records.list` gives, and the 4 `case-times` records of H4's attempt 4, `h4/hosted/attempt-4/<artifact>/case-times.json`. It read 8289 ratios. The 99th hundredth is 2.15, `chain-handover-cut.test.ts`'s case of a chain stored stopped, in run 48256479698's `unit` shard 2. The largest is 4.99, `daemon-restart.test.ts`'s case of a plain Quit, in run 48263925065's `app` attempt 3.
- **H4's hosted attempts 1 and 3 left no record.** GitHub keeps a run's artifacts of its latest attempt alone, so only attempt 4's stand. Attempt 2 failed a case, which #1169 holds.

**What each share names over its own records** (executed: `test_tmp_lists.sh` in the fix pass's scratch folder, run once at `5b407583`, each call exit 0):
- **Mac.** Each H4 run against the other two compares nothing, since two earlier runs are fewer than three. Against the other two and G3's four Mac records, run 1 names 3 cases, run 2 names 5 and run 3 names 5. Each time, `slowed-page.test.ts`'s reload case, which #1160 changed after G3's records, is at about twice its usual time. The others are between 29 % and 235 % past theirs.
- **Hosted.** Attempt 4's `unit` shard 1, against G3's 44 records, names 2 cases: `daemon-route-commit-panes.test.ts`'s two cases at 166 % and 120 % past their usual times. Its `app` record and shards 2 and 3 name none.

**A6 on the hosted runner** (executed: `derive-limits.mjs hosted=<the same 48 records>` at `5b407583`, exit 0). The limits are 60 s for each layer's case, 10 s for a hook that names none, and 30 s for a state.
- The longest case under each layer's case limit: `logic` 2346 ms, `process` 42119 ms, `daemon` 28510 ms, `pty` 9148 ms, `app` 30713 ms.
- The longest wait under the bound for a state: 17500 ms, at `test/built-app.ts:604`.
- 19 cases name a limit of their own, and none came to it; the nearest took 116641 ms of 180000 ms.
- 95 wait sites name a bound of their own; the nearest took 10161 ms of 15000 ms.
- No hook failed or was cut. So each hook past 10 s, the longest 41382 ms (`running-case.test.ts`'s A21 `beforeAll`), ran under a limit of its own.

The command's `HOOK_MS` lines are not A6's figure for a hook. They read 36039 ms for the `app` layer, from `menu-dialogs.test.ts`'s first `beforeAll`, and that hook is `startApp`'s of `test/menus-app.ts`, which names 120 s. `hookLimits` of `derive-limits.mjs` reads the hooks a test file's source writes, and a hook a helper module registers, as `menus-app.ts`, `terminal-pane.ts`, `screenshots-app.ts` and `worlds.ts` do, is read as under its layer's limit. This is a defect of phase 1's derivation, and phase 2's statement that `hookLimits` places every hook with a limit of its own holds only for the hooks the test files write. This pass made no change to it, and the second fix pass, below, rebuilt the reading. The Mac's A6 row for hooks in `trail/phases/phase-2.md` reads the same lines, and its 3077 ms stands under 10 s whatever limit the hook names.

**Seen red, and what mutation took out** (executed).
- The three cases of `--share` were red against the module before `shareOf` stood.
- `agentic mutate scripts/slowdowns.mjs` over `test/slowdowns.test.ts`, three calls:
  - The first took 11 mutants: `6 red, 5 SURVIVED`. Each of these went red: a median under a second counted, the current run's failed file counted, the 100th hundredth for the 99th, the files unread, an unreadable record passed over, and a call with no machine taken.
  - The three that showed missing inputs went red in the second call, `4 mutants, 4 red`, once the cases held them: a failed run's time in another run's median, a run's own time in its median, and a tie of ratios broken by the order of the members. The same call also took the files unread, red.
  - The third call, `2 mutants, 2 red`, took rounding to the nearest in place of up, once a ratio of 1.504 stood, and `Math.min` for `Math.max`.
- The guards no mutant took out:
  - `others.length === 0`: its mutant survived, and is equivalent, since the median of no time is `NaN`, which passes no comparison.
  - The floor of the share at 0 for a 99th hundredth under 1: no mutant took it out alone.
  - That no hook enters the share: no rule of the code lets one in, so no mutant removes it. The case holds a hook at thirty times its median.

**The runs** (executed): the 7 files `tests-reading.mjs` named for the fix's paths passed (`Tests 96 passed`), one case alone passed, and `pnpm run typecheck` exited 0. The broad gate, A15, A17 and A8 stay the orchestrator's rows above.

**Frame statements the pass made untrue.**
- The Mac's share is 28 %, not 27 % (*Scope* item 5, the *Budget* operation, G14, the plan's row): the 99th hundredth 1.27 rounds up to 28.
- The hosted share stands on attempt 4 alone of H4's attempts. H4 and *Scope* item 5 name attempts 1, 3 and 4, but attempts 1 and 3 kept no artifact.
- G14's 114 % is G3's records alone. With attempt 4, the share is 116 %.
- `trail/phases/phase-2.md` states the Mac's share as 786 %, `SHARES.hosted` as `null`, and the line for a share not yet measured. Those were true of `bf3714ce` and stand as it reads. `slower` keeps that line for a machine with no share.

**The account of the read of the fix pass's range**, at `59482017`, after its last commit of code, `5b407583`, and of its records. The command was `agentic range agentory/threads/1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right --from ba7c3477 --out <scratch>/fix-1/range.txt --fix-pass`, and it printed:

```
agentic range: ba7c3477d34030ab6681bf3ff1d91a224d88d390..59482017030c30891df08ba9392790f49e69e17b
wrote: <scratch>/fix-1/range.txt, 450 lines
bytes: 46425 in the file, 32056 in its hunks, 14159 in its records
bound: 40 lines, printed hunks cut at it: 0
not printed whole: …/routing.md, since --fix-pass prints it by its hunks
not printed whole: …/frame/design.md, since --fix-pass prints it by its hunks
not printed whole: …/frame/plan.md, since --fix-pass prints it by its hunks
not printed whole: …/frame/questions.md, since --fix-pass prints it by its hunks
```

- **Read in the range file:** lines 1 to 363 with Read, at offsets 1 and 94, and lines 364 to 370 and 425 to 450 with `sed -n 364,370p` and `sed -n 425,450p`.
- **Read elsewhere:** lines 371 to 424 print `gaps.md` whole. I read its lines at HEAD in the file's hunks, lines 35 to 93 of the range, which hold every line of it but its first six and its heading `## Not done`. The range holds no hunk of `routing.md` or of the frame files. I read the frame at `ba7c3477` before the build, by `git show --stat ba7c3477`, `sed -n '/^\*\*G14/p'` and `sed -n 76,90p` of `frame/design.md`, `grep -P '^\| H10 \|'` and `grep -P '^\| H4 \|'` of the same file, `git show ba7c3477 -- <frame/plan.md>`, `git show ba7c3477 -- <frame/questions.md>`, and `sed -n '/section: The budget/,/check:/p'` of `frame/design.md`.
- **What the read stands on:** no statement of the code or the records it read was contradicted by HEAD.
- **The sample:** `` git grep -n -E 'room less one|786|8\.86|derive-limits\.mjs` prints the room|not yet measured|room less' -- apps scripts .github docs ':!agentory/threads/' `` at `5b407583` printed only the numbers of drawings and a measurement table, none of which states the share. The part it did not reach is this work item's records under `agentory/threads/`: `trail/phases/phase-2.md` and the frame state the old share, and the list above names them.

### The fix pass of phase 1's hook reading to the fold at `443f1bd5`

No round record names this pass either. It builds the fold's reading of a hook a module registers (H7, A12 and the plan's chosen row), so it appends no close block, and what a close block would carry stands here.

**What it did.**
- `fcbadfe1` replaces `hookLimits` of `derive-limits.mjs` with `hookReader`. The old reading took the hook calls a test file writes, by the suite that holds them, and read every other hook of the record as under its layer's limit. The new reading follows what registers a hook as Vitest runs it:
  - the modules under `apps/desktop/test` the file loads, each once, each after the modules it loads, which register their top-level hooks on the file before the file's own body;
  - the functions the file or such a module calls, which register their hooks on the suite that calls them, in the call's place, and in the suites they open there.
- A hook registered a count of times the sources do not give is marked as such. That is a hook in a loop, under a condition, in a function that calls itself, or in a function given as a value, such as a callback or a function handed back.
- `ownOf` places a record's hook from the first order up to the first such mark, and from the last order the record holds back to the last mark. A hook between the marks is placed only where every hook there names a limit of its own or none does. The setup files' hooks stand first on the file as one such mark, none naming a limit.
- A hook it cannot place enters no layer's figure. It is printed after the `own` lines as `unplaced`, with its member and its longest time, or `none` where no run gave it a time.
- `41101077`, `4916940a`, `52b0414e`, `4694b5c2` and `108c2c61` add the inputs the mutants showed missing. `4694b5c2` also leaves out the body of a suite whose name the source does not write, in place of carrying an unnamed name into each hook in it. `a24e5399` and `0b3a4080` word comments, the latter after the read of the range below found stale ones.

**A12 over the hosted records** (executed: `node apps/desktop/scripts/derive-limits.mjs hosted=<48 records>` from the top at `108c2c61`, exit 0, over the same 48 records as A6 above):
- `menu-dialogs.test.ts`'s first `beforeAll`, `startApp`'s of `test/menus-app.ts`, no longer reads under 10 s. It prints `own	256988	hook test/menu-dialogs.test.ts > the menus in the built app beforeAll 0	hosted	longest 36039 ms`.
- The `app` layer's line is `HOOK_MS	app	87682	hook test/role-bundle-app.test.ts > the built app's role bundle afterEach 0	hosted	longest 767 ms`. At `5b407583` it read 256988 ms from the hook above.
- No line reads `unplaced`.
- The command prints 97 `own` lines of a hook where it printed 73, and no `own` line of `5b407583` changed. The 24 new ones are hooks of `startApp` of `menus-app.ts` or of `terminal-pane.ts`, in the nine files that call one of them. Every other line is as at `5b407583`.
- The longest hook under its layer's limit, over every layer, took 5919 ms: `chain-pull-request.test.ts`'s `beforeAll` of the file of order 3, one that `world` of `test/worlds.ts` registers with no limit. So no hook that names no limit came near Vitest's 10 s on the hosted runner.

**The same command over H4's three Mac records** (executed, at `108c2c61`, exit 0): `HOOK_MS app` reads 65 ms, `role-bundle-app.test.ts`'s first `afterEach`, where it read 3077 ms, `archive-dialogs.test.ts`'s first `beforeAll`, which `startApp` registers with 120 s. The longest hook that names no limit took 2040 ms, `chain-pull-request.test.ts`'s `beforeAll` of the file of order 5, another of `world`'s. No line reads `unplaced`. The 24 new `own` lines are the same hooks as on the hosted runner, and every other line is as phase 2's run printed it.

**Seen red, and what mutation took out** (executed).
- The three new cases of `derive-limits.test.ts`, as first written, were red against `hookLimits` at `443f1bd5`, each for the reason it names. The first read the module's hook of 120 s at 36000 ms as the `app` layer's `HOOK_MS`. The second read `startApp`'s at 36039 ms there. The third read the handed-back hook at 36000 ms there, and named nothing as unplaced.
- `agentic mutate scripts/derive-limits.mjs` over `test/derive-limits.test.ts`, six calls. The last, at `108c2c61`, took 42 mutants of the reading: `41 red, 1 SURVIVED`. The earlier calls showed the inputs the cases lacked, each added in the commits above and seen red in a later call: an import under another name, a function declared in a block, a suite inside a suite a function opens, a function the file calls in a loop, two functions that call each other, a module outside `test/`, a hook of the file's `afterAll`, a suite of `describe.each`, a suite a function opens at the file's top, a hook placed in one run and not in another, and a file with no source.
- The mutant that survived removes `running.pop()`, and it is equivalent. `registeredBy` reads `found` before `running`, and a body that finished is in `found`, so a finished body left in `running` is never met there. The only other read of `running` adds bodies to `recursive`, which is read for a body only as that body finishes, and a body left in `running` has finished.

**The runs** (executed): the 3 files `tests-reading.mjs` named for the pass's paths passed (`Tests 33 passed`) at `108c2c61` and again at `0b3a4080`, one case alone passed under `--testNamePattern=` at `108c2c61`, and `pnpm run typecheck` exited 0 at both. The broad gate stays the orchestrator's, as the rows above give it.

**Where the fold left the reading to the build, and what the pass took.** The proofer and the inspector read these.
- **What cannot be placed.** The fold names an unplaced hook and not when one is. The pass takes three cases: a hook the record holds past what the sources register in a suite with no unknown count; a hook between unknown counts whose hooks differ in their limits; and a hook of a file with no source.
- **A function the test file declares.** Phase 1 read a hook in it where the function is written. The pass reads it where the file calls it, as a module's function is read. Over the 48 hosted records no `own` line of phase 1 changed.
- **What loads nothing.** An `import type`, and an import whose names are all types, load no module, since the suite's transform drops them. A module outside `apps/desktop/test` is not read, as the fold names modules under it alone.
- **A suite of `describe.each`.** Phase 1 left out its hooks, and the pass keeps that, now by reading none of its body.

**Frame statements the pass made untrue.**
- The changelog's Mac hook time: it stated "the longest hook that names no limit 3.1 s". The pass rewrote it to 2.0 s, the 2040 ms above.
- `trail/phases/phase-2.md`'s A6 row for the Mac's hooks reads 3077 ms. That was true of the reading at `bf3714ce` and stands as it reads. The hook it names runs under 120 s.
- The plan's chosen row on the hooks a helper registers says that a module whose function is handed on through another one can still escape. That stays true. Such a hook is named as unplaced where it lands in a suite whose count of hooks the sources do not reach. It can still be misread where it lands among hooks the sources count, with no unknown count between them.

**The account of the read of the pass's range**, at `6c9fde4b`, after its last commit of code, `0b3a4080`, and of its records. The command was `agentic range agentory/threads/1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right --from 443f1bd5 --out <scratch>/fix-2/range2.txt --fix-pass`, and it printed:

```
agentic range: 443f1bd577b0df7a14a4ca840e29f46696cbd4d1..6c9fde4be2b45e4d3c5e25bf9ffb816acc160cd2
wrote: <scratch>/fix-2/range2.txt, 943 lines
bytes: 85140 in the file, 60893 in its hunks, 24037 in its records
bound: 40 lines, printed hunks cut at it: 0
not printed whole: …/routing.md, since --fix-pass prints it by its hunks
not printed whole: …/frame/design.md, since --fix-pass prints it by its hunks
not printed whole: …/frame/plan.md, since --fix-pass prints it by its hunks
not printed whole: …/frame/questions.md, since --fix-pass prints it by its hunks
```

- **Read in a range file:** the same command at `9ac55a9d` wrote `<scratch>/fix-2/range.txt`, 937 lines, which I read whole with Read at offsets 1, 330 and 660. That read found four comments stale, which `0b3a4080` rewrote: the type of a hook's limit as possibly unknown, the reading's account of what stands for an unknown count, which left out a function that comes back to itself, the reason a suite of `describe.each` is not read, and two lines of a case's comment past the width. Then `diff <scratch>/fix-2/range.txt <scratch>/fix-2/range2.txt` printed every line of `range2.txt` that differs, and I read each: the range's head, the hunk headers and indexes, the lines of `0b3a4080`, and the two lines of `gaps.md` that `6c9fde4b` changed. Every other line of `range2.txt` is a line of `range.txt` that I read.
- **Read elsewhere:** the range holds no hunk of `routing.md` or of the frame files, since `443f1bd5` changed neither. I read the fold before the build by `git show 443f1bd5 --stat` and `git show 443f1bd5 -- <the work item>/frame | grep '^[-+]'`, which printed each line the fold changed in `frame/design.md` and `frame/plan.md`: G12, G14, the shares' rows, H4, H7, A12 and the plan's two rows on the hooks a helper registers.
- **What the read stands on:** apart from the four comments above, no statement of the code or the records it read was contradicted by HEAD.
- **The sample:** `git grep -n -E 'hookLimits|3\.1 s|3077' -- apps scripts .github docs agentory ':!agentory/threads/*/gaps.md'` at `6c9fde4b` printed no line of code that names `hookLimits`. Of this work item's records it printed `trail/phases/phase-1.md` line 182, which names a guard of `hookLimits`, and `trail/phases/phase-2.md` line 60, the A6 row that reads 3077 ms for the `app` layer. Both were true of their commits and stand as they read, and the list of frame statements above names the second. Its other lines are numbers of other work items and of measurements, none of which states the hook reading.
