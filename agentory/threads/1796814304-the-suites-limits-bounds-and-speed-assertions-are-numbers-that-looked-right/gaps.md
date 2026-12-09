# Closing memo: 1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's readings of the speed class and its derivation over runs taken at phase 1's last commit: H4's three whole runs on the owner's Mac beside other sessions' work, and eight or more attempts of `check` on GitHub's runner. Phase 1 recorded the readings in one run of the 26 files on the builder's machine, and derived the figures over G3's records of other heads (`trail/phases/phase-1.md` *The runs of the phase*). No run at phase 1's last commit has taken the whole suite under load or the hosted runner, which the build's machine lacks | the orchestrator, by the default of `frame/questions.md` Q2, the orchestrator's draft pull request, at the step `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives it, where the orchestrator takes the run and closes this row |
| closed phase 2's hosted half: the hosted runner's share, and A6's longest times on the hosted runner beside the limits | `node apps/desktop/scripts/slowdowns.mjs --share --machine=hosted <48 records>` at `5b407583`, by the fix pass: `share 116 hosted 8289 ratios`, which `SHARES.hosted` holds since `b79c7ffb`. The 48 records are G3's 44 hosted records and the 4 `case-times` records of H4's attempt 4 of run 48306255526 at `c289c621`, which passed every job. `node apps/desktop/scripts/derive-limits.mjs hosted=<the same 48 records>` at `5b407583` gave A6's hosted times, written under *Not done* |
| A15: the job `slowdowns` on GitHub's runner writes the list to its summary and succeeds, which the build's machine cannot run | the orchestrator, who reads the job's summary on the pull request's `check`, at the step `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives it |
| A17 and A8: the broad gate keeps its run's records in `owlery-run-times` of the clone's shared git folder, prints the list, and exits as before; and no case is cut, no hook runs out and no wait runs out on a state that comes in other runs, at the gate and in the pull request's `check` | the orchestrator, at the broad gate, `node scripts/gate.mjs`, and on the pull request's `check`, as the phase 2 row of `frame/plan.md` gives them |
| The test files of the suite that no run of phase 1 reached: each file other than the 26 that `node apps/desktop/scripts/tests-reading.mjs` named for phase 1's paths. A change under `apps/desktop/scripts/` runs every test file at the broad gate (`frame/design.md` G8), which no agent runs (contract rule 2) | the orchestrator, at the broad gate, `node scripts/gate.mjs`, once the build and the review rounds have ended |
| The test files of the suite that no run of phase 2 reached: each file other than the 8 that `node apps/desktop/scripts/tests-reading.mjs` named for phase 2's paths | the orchestrator, at the broad gate, `node scripts/gate.mjs`, once the build and the review rounds have ended |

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

The command's `HOOK_MS` lines are not A6's figure for a hook. They read 36039 ms for the `app` layer, from `menu-dialogs.test.ts`'s first `beforeAll`, and that hook is `startApp`'s of `test/menus-app.ts`, which names 120 s. `hookLimits` of `derive-limits.mjs` reads the hooks a test file's source writes, and a hook a helper module registers, as `menus-app.ts`, `terminal-pane.ts`, `screenshots-app.ts` and `worlds.ts` do, is read as under its layer's limit. This is a defect of phase 1's derivation, and phase 2's statement that `hookLimits` places every hook with a limit of its own holds only for the hooks the test files write. It is the orchestrator's to send to a fix, and this pass made no change to it. The Mac's A6 row for hooks in `trail/phases/phase-2.md` reads the same lines, and its 3077 ms stands under 10 s whatever limit the hook names.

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
- **The sample:** `git grep -n -E 'room less one|786|8\.86|derive-limits\.mjs` prints the room|not yet measured|room less' -- apps scripts .github docs ':!agentory/threads/'` at `5b407583` printed only the numbers of drawings and a measurement table, none of which states the share. The part it did not reach is this work item's records under `agentory/threads/`: `trail/phases/phase-2.md` and the frame state the old share, and the list above names them.
