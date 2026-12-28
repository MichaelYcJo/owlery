# Phase 1: 1798349685-a-pull-request-without-a-work-item-is-tested

## What this phase found

The frame holds against the tree this phase built on, but for the one sentence on the hooks that the runs below name. Phase 2 needs nothing of this phase's code.

**Choices from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- *How the harness finds a daemon of a run folder*: `built-app.ts#outliving` reads `ps` once the app's main process has ended. A daemon is a program of an app bundle on a script `daemon.js` whose environment holds `OWLERY_RUN_DIR=<the user data folder>/run`. `daemon.json` is not read, so an id it names that another program holds by then is never signalled. Judged against `frame/design.md` S1 and the spawn's rule that the stop ends the processes of its own folder alone.
- *How the time of a stop is shared between the app and its daemon*: the main process gets 25 s, and the daemons get what it left of 30 s, at least 5 s. Each of the two kills is then waited for 5 s, which `STOP_MS` holds, so its value stays 45 s. Judged against `frame/design.md` S4.

**What the build holds beyond the frame.**

- The helpers of Chromium are found by their `--user-data-dir` and by a parent that has ended, in the same list of `ps`. The base listed the app's children before it asked the app to end.
- A start that fails, and whose own end then fails too, keeps its own error and says the second one in the same message (`built-app.ts#BuiltApp.launch`). S6 asks that the start fails with its own error, and an error of the removal would have hidden it.
- `apps/desktop/test/app-programs.ts` holds a daemon in its start through a named pipe in the place of `repositories.json`, and lists the programs on a folder by a reading of its own, so a daemon the harness's search misses fails the case.
- A stand-in daemon that a case names in `daemon.json` and that runs on no `OWLERY_RUN_DIR` of the folder is no longer ended by the harness. Its case ends it: `archive-earlier-daemon.test.ts`, `branch-owed-window.test.ts`, `daemon-restart.test.ts` and `notices-with-no-window.test.ts`, read in this phase.

**The cases of S1 and S2 seen red with the order of the base**, which mutant 1 puts back. S6 passes under it, since that mutant kills the daemon after 30 s. Mutant 2 takes out the suite's own removal and mutant 3 has a failed start end its main process alone:

```
OWLERY_BACKGROUND=1 agentic mutate test/built-app.ts --timeout 3600 --replace <the order of `ending`> <the base's: the app, the daemon `daemon.json` names and the app's children asked at once> --replace '  if (made) removeFolder(userData);' '  if (made) process.getBuiltinModule("node:fs").rmSync(userData, { recursive: true, force: true });' --replace 'if (child !== undefined) await endApp(child, userData);' 'if (child !== undefined) { child.kill("SIGTERM"); await untilGone([child.pid as number], APP_END_MS); }' --tests 'node scripts/test-in-electron.mjs test/built-app-stop.test.ts' --out <scratch>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (127.1s)
```

The parts of the order, of the search and of the shares, each taken out alone, over stand-in processes. In turn: the list read before the app ends, a signal to an app that has ended, a helper whose parent runs, helpers not waited for, a run folder matched as a beginning, any program of a bundle taken for a daemon, the daemons given their own share alone, and no wait for what was killed:

```
agentic mutate test/built-app.ts --timeout 3600 --replace <eight pairs> --tests 'node scripts/test-in-electron.mjs test/built-app.test.ts --bail 1' --out <scratch>
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (58.8s)
```

The stop a signal's handler makes, put back to the base's, and a failed start's message without its second error:

```
OWLERY_BACKGROUND=1 agentic mutate test/built-app.ts --timeout 3600 --replace '    endAppNow(this.child, this.userData);' '    endNow([this.child.pid, this.daemonPid()].filter((pid): pid is number => pid !== undefined), APP_END_MS);' --replace '        if (error instanceof Error) error.message +=' '        if (error === left && error instanceof Error) error.message +=' --tests 'node scripts/test-in-electron.mjs test/built-app-user-data.test.ts --bail 1' --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (31.7s)
```

The three files with new cases, with every stand-in slowed:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app.test.ts test/built-app-stop.test.ts test/built-app-user-data.test.ts
      Tests  17 passed (17)
```

**The runs of this phase at `640a94f6b`.** The files that read the change, outside the layer `app`, with `test/built-app-stop.test.ts` and `test/remove-folder.test.ts`. The list is that of `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only 9e357a2ee HEAD)`, whose files of the layer `app` the next run takes:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 38 files>
      Tests  481 passed (481)
```

The built-app files, once, which the cell asks. The run failed:

```
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  18 failed | 611 passed | 22 skipped (651)
```

No failure is of a folder's removal, and `running-case`, `slowed-page`, `update-app`, `built-app-user-data` and `built-app-stop` passed in it. The 18 failed cases stand in seven files: a press that reached no control, a window that did not open within 30 s, a page whose load took past 30 s, and what followed from each in the same file. One of what followed is a hook that stops the app: `watch-merge-cases.ts`'s `afterEach`, which `heavy-decision-view.test.ts` stops its app in, holds Vitest's own 10 s and not `STOP_MS`, and it ran out after the case before it had. So the row of `frame/plan.md` *Alternatives considered* on `STOP_MS`, which says that each hook of the built-app files gives itself that time, is not true of this hook. The base has it too, and this phase does not change it. The seven files passed at the same commit in a run of their own. No run of the base under the same load was taken, so that this change has no part in those failures is read and not shown:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts test/draft-releases-view.test.ts test/role-bundle-app.test.ts test/daemon-restart.test.ts test/adoptions-dialog.test.ts test/heavy-decision-view.test.ts test/work-item-form-choice.test.ts
      Tests  76 passed (76)
```

That run of `test:app` took 14 minutes once it had its slots, so ten of them can take the whole bound of 150 minutes that the cell gives S9.

**The search for the facts this phase changed.** The order of the stop, the helpers it names, `endWithHelpers` and `childrenOf`, which went:

```
git grep -n -i -E 'pgrep|childrenOf|endWithHelpers|children as they stood|after the app and the daemon were asked|Stops the app and the daemon|the app stopped where it was spawned|once it is asked to, by the harness|Asks the main process and the others' -- docs apps/desktop CLAUDE.md scripts .github
```

- `apps/desktop/test/daemon-run.ts`: a case's own reading of a stand-in for git, no part of the harness's stop.
- `apps/desktop/test/role-session-cases.ts`: the processes of a role session's group, no part of it either.
- `apps/desktop/test/built-app.ts`, "the app stopped where it was spawned": rewritten with what it stops, and the words that open it stay true.

**The run of S9, for the orchestrator.** `<second>` is a checkout of `origin/release/next` with its packages installed, `<this>` the work item's worktree and `<out>` a folder outside both. `TMPDIR` is unset for both runs. The second worktree's loop, started first, in a shell of its own:

```
cd <second>/apps/desktop && unset TMPDIR && echo $$ > <out>/second.pid && while [ ! -e <out>/enough ]; do OWLERY_BACKGROUND=1 pnpm run test:app > <out>/second.txt 2>&1; done
```

The ten runs:

```
cd <this>/apps/desktop && unset TMPDIR && for n in 1 2 3 4 5 6 7 8 9 10; do OWLERY_BACKGROUND=1 pnpm run test:app > <out>/run-$n.txt 2>&1; echo "run $n: exit $?" >> <out>/exits.txt; done; touch <out>/enough
```

The reading:

```
grep -l '✓ |app| test/running-case.test.ts' <out>/run-*.txt | wc -l; cat <out>/exits.txt; grep -nE 'FAIL|ENOTEMPTY|was not removed|stand after the removal' <out>/run-*.txt
```

The loop ends with the run in progress once `<out>/enough` stands. At the bound of 150 minutes, the process ids the two shells hold are the ones to end.

Cases that drive another program:

- `apps/desktop/test/built-app.test.ts` "asks the daemons of the run folder to end once the app has ended": the stop at line 75 stands on two daemons, another program and the app each having noted itself, shown reached by the waits of `standing` at lines 71 to 74; the order read at line 76 stands on both daemons of the folder having ended, shown reached by the stop's return; the two left running, read at line 79, were noted at lines 72 and 73.
- `apps/desktop/test/built-app.test.ts` "kills an app, a daemon and a helper that do not end": the stop at line 90 stands on the app, the daemon, the app's helper and another app's helper having noted themselves, shown reached by the waits at lines 83, 84, 85 and 88. The shares of 300 ms run out on purpose, and a slower machine makes them no shorter for what never ends.
- `apps/desktop/test/built-app.test.ts` "sends no signal to the id of an app that has ended": the kill at line 101 stands on the stand-in having noted itself, shown reached at line 99; the stop at line 105 stands on its exit having been read, shown reached at line 102.
- `apps/desktop/test/built-app-stop.test.ts` "ends a daemon that has written no daemon.json yet": the stop at line 60 stands on a daemon that runs and has not written its file, shown reached by `untilDaemonRuns` at line 58; the pipe holds it there for as long as it runs, which line 59 reads.
- `apps/desktop/test/built-app-stop.test.ts` "keeps the daemon until an app that is slow to end has ended": the hold of the quit at line 69 and the stop at line 70 stand on a window connected to its daemon, shown reached by the wait at line 67.
- `apps/desktop/test/built-app-stop.test.ts` "ends the app and its daemon where the start fails": the failure stands on a daemon that runs, shown reached by `untilDaemonRuns` at line 76.
- `apps/desktop/test/built-app-user-data.test.ts` "removes the folder of a random name it made at the stop of a run that a signal ends": the stop at line 108 stands on a daemon held in its start, shown reached by `untilDaemonRuns` at line 107.
- `apps/desktop/test/app-programs.ts` `untilDaemonRuns`: its wait ends once the list of `ps` holds a daemon of the folder, within `STATE_MS`.
- none in `apps/desktop/test/built-app-user-data.test.ts`, its changed case "fails a start with its own error", which starts no app; `apps/desktop/test/running-case.test.ts`, whose hook's limit alone changed; `apps/desktop/test/daemon-restart.test.ts` and `apps/desktop/test/fixture-projects.ts`, a comment alone; `apps/desktop/test/built-app.ts`, the harness, whose waits the items above name.
