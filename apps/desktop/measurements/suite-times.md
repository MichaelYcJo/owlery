# The suite's times, from before issue #200 to issue #2073

**One whole run of the desktop app's suite on the owner's Mac took 789 s before issue #200 and 283 s at whole run M3, after its phases 1 to 4 and 7, and the three layers before the built app ended at 576 s and at 96 s.** The sum of those layers' file times fell from 1,707 s to 712 s, and the built-app layer, which the work did not cut, from 210 s to 185 s. On GitHub's runner the step `pnpm -r run check` of `check`'s one job took 826 s before the work. The runner's times after it come from the pull request's own `check` run, which no commit of the branch can hold, and the orchestrator writes them on issue #200. Issue #377 cut the git processes of the daemon's reads, and whole run W1 after it took 279 s, against 293 s at W0 before it, with the three layers ending at 90 s against 101 s. Issue #376 ran the built-app files three at a time and cut the waits of their longest file, and the layer run alone took 189.1 s and 186.4 s before it and 56.2 s and 56.4 s after it. The targets these runs are read against stand in [docs/testing.md *The budget*](../../../docs/testing.md#the-budget). On 2026-12-08 issue #1030 ran the built-app files six at once on the owner's Mac of 12 cores, where they had run three at once, and two whole runs took 296.1 s and 306.9 s against 396.0 s and 389.2 s before; *What set the wall time, before and after issue #1030* holds those runs, what set each one's wall time, and the runs that chose the counts. On 2026-12-09 two whole runs after issue #1045 moved the slowest cases' setup into worlds built once took 301.3 s and 282.4 s by the account against 306.1 s and 283.4 s before, a change inside the runs' spread; *The slowest cases' setup, before and after issue #1045* holds them, the case bodies' and hooks' sums, and what the slowest files' time is made of. On 2027-01-02 the four shards of a release's check, run after issue #2073 made the chains of 21 test files shorter, took 10,964 s for the files that had taken 12,281 s in release 0.22.0's check and 10,857 s in release 0.23.0's, each on other runners, and 1,048 s for the files added since release 0.22.0. A shard of that tree, dealt evenly, still passes its limit of 30 minutes on a runner about 15 percent slower than that run's; *The release's check, before and after issue #2073* holds the runs and what one run can say.

## What was measured

| | |
|---|---|
| Dates | 2026-11-28 and 2026-11-29, each run's in the table of runs |
| Machine | the owner's MacBook Pro (`MacBookPro18,1`), Apple M1 Pro, 10 cores, 16 GB, macOS 26.6 as read on 2026-11-29 |
| The runner | GitHub's `macos-latest`, run 46122967493 of `check` on pull request #360 |
| Each run | alone on the machine, with no other suite, build or agent's run beside it. Before the baseline the container runtime was off, and the web browser and a language-exchange app were closed |
| A file's time | the span from the file's start to its end in vitest's JSON report. The reporter `scripts/test-times.mjs`, which phase 1 added, sums the durations vitest gives a module instead, and reads a file slightly longer by its collection and its setup |
| A file's layer | the layer its first line names since phase 1. The baseline's files named none, and its `unit` project held the files of the three layers |

## The commands

Each whole run of issue #200 on the owner's Mac was made from `apps/desktop` with the launcher, `node scripts/test-in-electron.mjs`, and vitest's JSON report beside its default reporter. Each run's log ends with the line `JSON report written to` and the report's path. The load is the 1-minute load average `sysctl -n vm.loadavg` gave just before and just after the run. A run made from now on follows [docs/testing.md *How a run is measured*](../../../docs/testing.md#how-a-run-is-measured).

W0 and W1 are the orchestrator's runs of issue #377. Each log opens with vitest's line for `apps/desktop` of the work's worktree and ends with the line `JSON report written to`. Neither log holds the reporter's table of each layer against its file budget, so neither run reports a file against its budget, and the files' times below are read from the JSON report.

## The runs

| Run | Date | Commit | Whole run | Cases | Load before | Load after |
|---|---|---|---|---|---|---|
| Baseline, before the work | 2026-11-28 | `928c7233` | 789 s | 2,647 passed, 7 skipped | 7.23 | 3.59 |
| M1, after phase 1 | 2026-11-28 | `ad0e646b` | 449 s | 2,647 passed, 18 failed, 7 skipped | 2.32 | 4.38 |
| M1b, after the fix of M1's failures | 2026-11-28 | `6237a4f2` | 450 s | 2,666 passed, 7 skipped | 3.11 | 3.91 |
| M2, after phase 4 | 2026-11-28 | `17597529` | 317 s | 2,674 passed, 2 failed, 7 skipped | 2.77 | 5.90 |
| M3, after phase 7 | 2026-11-29 | `76a3fcb1` | 283 s | 2,685 passed, 7 skipped | 2.52 | 3.67 |
| W0, before issue #377 | 2026-11-29 | `d622a1ca` | 293 s | 2,702 passed, 7 skipped | 1.50 | 8.19 |
| W1, after issue #377's build | 2026-11-29 | `3e983ae4` | 279 s | 2,717 passed, 7 skipped | 2.69 | 4.52 |

W0's `apps/` is the same as at `d181e877`, the commit #377's frame read, and W1's `apps/`, `pr-check/` and `scripts/` are the same as at `c7e907cf`, the commit that closed the build's last phase of code. M1's 18 failures were cases that write a hook or `info/exclude` into a repository the suite's empty template folder had made without those folders, and `e78dfde1` made the template hold them. M2's two failures were stand-ins whose first run macOS checked past a limit of 1 s and of 2 s, which phase 7 took away.

## The layers

Each figure is in seconds from the run's start. In each run below, the three layers before the built app ran beside each other, and the built-app files then ran one at a time.

| Run | The three layers end | `logic`, the sum | `process`, the sum | `pty`, the sum | The three layers, the sum | The built-app files run | Their span | Their sum |
|---|---|---|---|---|---|---|---|---|
| Baseline | 576.2 | 4.8 | 506.9 | 1,194.9 | 1,706.5 | 578.3 to 788.3 | 210.0 | 184.8 |
| M1 | 258.8 | 4.7 | 255.7 | 572.1 | 832.6 | 260.4 to 448.8 | 188.4 | 167.5 |
| M1b | 257.8 | 4.7 | 255.3 | 566.2 | 826.2 | 259.2 to 448.7 | 189.5 | 168.4 |
| M2 | 124.8 | 4.7 | 291.6 | 644.1 | 940.4 | 127.0 to 316.0 | 189.0 | 168.2 |
| M3 | 95.5 | 4.7 | 180.8 | 526.9 | 712.4 | 96.9 to 282.0 | 185.1 | 164.3 |
| W0 | 101.0 | 4.8 | 181.0 | 531.2 | 716.9 | 103.2 to 291.9 | 188.8 | 167.8 |
| W1 | 89.9 | 4.7 | 179.7 | 478.2 | 662.6 | 91.4 to 277.6 | 186.3 | 165.5 |

The longest file of the three layers was `chain.test.ts` at the baseline, M1 and M1b, `claude-adapter.test.ts` at M2, `chain.test.ts` again at M3 and W0, and `pr-check.test.ts` at W1. From M2 on, the sum of the files' times, and no longer the longest file, sets when the three layers end: M2 ran 7.5 seconds of files in each second of its first 124.8 s, and M3 7.5 in each of its first 95.5 s. W0 ran 7.1 in each of its first 101.0 s, and W1 7.4 in each of its first 89.9 s.

## The ten slowest files

The file's name without `.test.ts`, and its time in the run.

| | Baseline | M1 | M1b | M2 | M3 | W0 | W1 |
|---|---|---|---|---|---|---|---|
| 1 | `chain` 575.1 s | `chain` 243.2 s | `chain` 241.8 s | `claude-adapter` 112.7 s | `terminal-basics` 69.6 s | `terminal-basics` 70.3 s | `terminal-basics` 71.2 s |
| 2 | `daemon` 379.9 s | `daemon` 202.1 s | `daemon` 208.2 s | `chain` 87.6 s | `chain` 66.2 s | `chain` 66.5 s | `pr-check` 62.1 s |
| 3 | `pr-check` 172.8 s | `claude-adapter` 79.5 s | `claude-adapter` 74.7 s | `daemon-word` 85.1 s | `pr-check` 66.1 s | `pr-check` 64.6 s | `chain` 59.5 s |
| 4 | `chain-command` 125.7 s | `terminal-basics` 70.6 s | `terminal-basics` 71.2 s | `terminal-basics` 70.4 s | `daemon-inbox` 55.5 s | `daemon-inbox` 55.8 s | `worktrees` 50.0 s |
| 5 | `worktrees` 105.8 s | `pr-check` 68.4 s | `pr-check` 65.8 s | `daemon-inbox` 61.5 s | `daemon-work-items` 50.4 s | `daemon-work-items` 51.6 s | `daemon-inbox` 49.8 s |
| 6 | `terminal-basics` 71.9 s | `worktrees` 51.1 s | `worktrees` 51.9 s | `chain-pull-request` 59.1 s | `daemon` 48.5 s | `daemon` 49.7 s | `daemon-work-items` 49.2 s |
| 7 | `records-place` 65.2 s | `chain-command` 34.4 s | `chain-command` 36.6 s | `daemon-work-items` 57.5 s | `chain-judgments` 48.5 s | `chain-judgments` 49.3 s | `daemon` 45.8 s |
| 8 | `claude-adapter` 60.6 s | `daemon-restart` 31.3 s | `daemon-restart` 31.2 s | `chain-judgments` 55.7 s | `worktrees` 47.4 s | `worktrees` 47.0 s | `daemon-word` 45.7 s |
| 9 | `daemon-restart` 34.6 s | `accounts` 25.6 s | `records-place` 25.4 s | `worktrees` 53.3 s | `daemon-word` 46.5 s | `daemon-word` 46.9 s | `chain-judgments` 40.7 s |
| 10 | `records-migration` 33.4 s | `records-place` 23.8 s | `gate` 21.3 s | `chain-inspection` 53.3 s | `chain-gate` 41.6 s | `chain-inspection` 40.9 s | `chain-pull-request` 36.2 s |

`chain.test.ts` and `daemon.test.ts` are one file each up to M1b. From M2 on the chain's cases stand in `chain`, `chain-judgments`, `chain-gate`, `chain-inspection` and `chain-pull-request`, and the daemon's in `daemon`, `daemon-work-items`, `daemon-inbox` and `daemon-word`. At M3 and at W0 `chain.test.ts` and `pr-check.test.ts` stand above the budget of their layer, `pty`, in a whole run. At W1 `pr-check.test.ts` alone stands above it.

## The files of issue #377, alone and in W0 and W1

Each file alone ran at the commit of W0 and at the commit of W1, in a `git clone --no-local` of the work's worktree, one file to a command and one command at a time, with no other run beside it. Its time alone is the reporter's line, and its time in a whole run is its span in the JSON report. The 1-minute load average stood between 2.10 and 3.89 for the runs alone at `d622a1ca`, and between 1.87 and 3.93 at `3e983ae4`. `pr-check.test.ts` ran alone at both commits after the others, at loads between 2.14 and 2.32. The git processes these files start stand in [daemon-git.md](daemon-git.md).

| File | Alone, before | Alone, after | W0 | W1 |
|---|---|---|---|---|
| `daemon.test.ts` | 43.1 s | 41.3 s | 49.7 s | 45.8 s |
| `daemon-work-items.test.ts` | 42.8 s | 41.4 s | 51.6 s | 49.2 s |
| `daemon-inbox.test.ts` | 49.4 s | 44.6 s | 55.8 s | 49.8 s |
| `daemon-word.test.ts` | 43.2 s | 42.4 s | 46.9 s | 45.7 s |
| `chain.test.ts` | 46.8 s | 42.9 s | 66.5 s | 59.5 s |
| `chain-judgments.test.ts` | 33.1 s | 28.9 s | 49.3 s | 40.7 s |
| `chain-gate.test.ts` | 30.4 s | 27.4 s | 39.1 s | 32.1 s |
| `chain-inspection.test.ts` | 27.5 s | 24.2 s | 40.9 s | 26.7 s |
| `chain-pull-request.test.ts` | 32.4 s | 29.1 s | 34.3 s | 36.2 s |
| `pr-check.test.ts` | 44.6 s | 43.5 s | 64.6 s | 62.1 s |

The nine files of the daemon and the chain summed to 348.7 s alone before the work and 322.2 s after it, and to 434.1 s in W0 and 385.7 s in W1. `chain.test.ts` and `daemon-inbox.test.ts` gained one case each.

## Issue #379's two files in W1

Issue #379 asks that a whole run read `chain.test.ts` and `pr-check.test.ts` at or under the `pty` layer's 60 s, or that the record say what keeps each above it.

- **`chain.test.ts` read 59.5 s in W1**, against 66.5 s in W0 and 66.2 s in M3. That is 1.39 times its 42.9 s alone, as W0's 66.5 s was 1.42 times its 46.8 s alone. W1 printed no reporter's table, and the reporter's time of a file adds its collection and its setup to the span, so W1 does not say whether the reporter would read the file above 60 s.
- **`pr-check.test.ts` read 62.1 s in W1**, against 64.6 s in W0 and 66.1 s in M3. Alone it took 44.6 s at `d622a1ca` and 43.5 s at `3e983ae4`, so the work took 1.1 s of its time alone. In W1 it took 1.43 times its time alone, and in W0 1.45 times. So what keeps it above 60 s in a whole run is its 43.5 s alone, lengthened by the files that run beside it.

## The built-app layer of issue #376

**On 2026-11-29 the built-app layer run alone took 189.1 s and 186.4 s at `959c31ba`, before issue #376, and 56.2 s and 56.4 s at `94f5141c`, after its build.** Before the work the files ran one at a time, each building `dist/` itself. After it the run builds `dist/` once, three files run at a time, and the longest file, `terminal-basics.test.ts`, waits less. Every case passed in each of the four runs. A whole run with the three other layers, and the broad gate, are the orchestrator's, and they are not in this section.

### The four runs

Each run is `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` of a `git clone --no-local` of the work's worktree, with three reporters named on its command line in place of the configuration's `default` and `scripts/test-times.mjs`: vitest's verbose reporter, its JSON report, and a probe reporter that wrote each case's end as the case ended. So no run printed the times report of `scripts/test-times.mjs`. The two clones were made at `959c31ba`, the branch's routing commit, and at `94f5141c`. Every path under `apps/` at `94f5141c` is the same as at `62023b76`, the commit of the build's last code. The runs went one at a time, interleaved in the order of the table, so B1 and A1 form one pair and B2 and A2 the other. Each started once the 1-minute load average had fallen under 4, and no other command of this work ran beside it. The runs were taken under the shared machine's load. Other work items' agents ran on the machine, and by the orchestrator's reading Spotlight's indexing did too. The load stood between 4.50 and 5.19 while the first run waited to start, and the load read every 10 s during the runs stood between 2.13 and 4.64. The load is `sysctl -n vm.loadavg`'s 1-minute figure, just before and just after the run.

| Run | Commit | The reporter's duration | First file's start to last file's end | The files' sum | Cases | Load before | Load after |
|---|---|---|---|---|---|---|---|
| B1 | `959c31ba` | 189.09 s | 188.8 s | 166.3 s | 251 passed, 7 skipped | 3.77 | 3.79 |
| A1 | `94f5141c` | 56.16 s | 55.9 s | 145.3 s | 251 passed, 7 skipped | 3.36 | 3.85 |
| B2 | `959c31ba` | 186.38 s | 186.1 s | 163.7 s | 251 passed, 7 skipped | 3.62 | 3.26 |
| A2 | `94f5141c` | 56.36 s | 56.3 s | 145.7 s | 251 passed, 7 skipped | 2.99 | 3.88 |

Within each pair the layer took 132.9 s and 130.0 s less after the work, and in each pair 0.30 of its time before. Before the work, the 22.5 s and 22.4 s between the files' sum and the span were the 1.5 s before the first file's cases and the time between one file's end and the next file's start. After it, the span is the longest file's 52.6 s and 52.7 s, with 1.7 s before its start and 1.6 s and 1.8 s after its end. The files' sum fell by 18 to 21 s, most of it in `terminal-basics.test.ts`.

### Each file, and where its time goes

The column *Alone* is the reporter's line for each file run alone at `959c31ba`, in the profiled runs of the work's frame, at loads between 1.58 and 2.90. The four runs' columns are each file's span in the JSON report. The two sources differ, and a file's *Alone* figure differs by up to 3.9 s from its span in B1 and B2, so only the four runs' columns compare with each other. `launch`, `screenshots`, `pane-session` and `role-session` skip their cases without their variables, and each spans under 0.1 s.

| File | Alone | B1 | B2 | A1 | A2 |
|---|---|---|---|---|---|
| `terminal-basics` | 71.6 | 71.8 | 69.7 | 52.6 | 52.7 |
| `daemon-restart` | 31.8 | 30.5 | 30.6 | 30.0 | 30.8 |
| `work-item-menu` | 17.2 | 14.7 | 14.5 | 14.6 | 14.6 |
| `work-item-form` | 13.8 | 12.7 | 12.8 | 12.7 | 12.8 |
| `approval-line` | 11.0 | 7.1 | 7.1 | 7.2 | 6.9 |
| `inspection-sheet-view` | 7.7 | 6.1 | 6.1 | 6.0 | 6.0 |
| `korean-input` | 7.4 | 7.3 | 7.3 | 7.0 | 7.0 |
| `machine-dialog` | 6.0 | 4.9 | 4.9 | 4.6 | 4.5 |
| `decisions-and-questions` | 4.5 | 2.2 | 2.2 | 2.2 | 2.2 |
| `role-bundle` | 3.9 | 3.7 | 3.7 | 3.3 | 3.3 |
| `theme-controls` | 2.5 | 1.2 | 1.2 | 1.2 | 1.2 |
| `keep-awake` | 2.2 | 2.2 | 2.2 | 2.0 | 1.9 |
| `notification-click` | 2.2 | 0.4 | 0.4 | 0.5 | 0.5 |
| `records-dialog` | 2.0 | 1.1 | 1.1 | 1.2 | 1.1 |
| `memory` | 0.4 | 0.4 | 0.0 | 0.2 | 0.0 |

The profile of the frame summed, for each case, the time in the harness's waits and calls, the time of the app's start and build, and each delay of 20 ms or more that a line of a test file asks for. A delay summed is the time asked for, so it is a lower bound of the time spent.

- **The app's start and its build are not the cause.** Each file's build took 0.17 to 0.23 s and its start of the app 0.32 to 0.40 s, about 8 s across the files that start an app.
- **`terminal-basics.test.ts` spent 43.3 s of its 70.2 s of cases in delays its own lines ask for, and 28.0 s of them waited for something not to happen.** 14.0 s went to 28 waits of 500 ms after the list of addresses the opener was handed had reached its count. 9.5 s went to a whole second at each cell where a case expected no link. 4.5 s went to 9 waits of 500 ms after an act that should hand the pane's process nothing. Another 4.8 s were polls that waited on a state and held the link card's 300 ms pause, and about 10.5 s were single waits of 300 ms to 1 s. Issue #376 waits once for each claim, reads a cell's missing link from the row's cached links, and sends a key after an act where the act's bytes would travel with it, as [docs/testing.md *Waits*](../../../docs/testing.md#waits) gives the rule.
- **`daemon-restart.test.ts` and `work-item-form.test.ts` wait out the app's own limits of 10 s.** `daemon-restart`'s case "ends within 15 seconds a press of the refresh button…" took 21.2 s: 10.2 s for the window's wait of 10 s on an answer, and 10.5 s that check that the wait's sentence does not follow the refusal. Its quit case took 2.4 s, 2 s of it one fixed wait. `work-item-form`'s case "creates while the fetch is under way…" took 10.2 s, the 10 s the daemon gives the remote. Each case's fact is the limit the app ships with, so issue #376 kept them, and issue #306 holds the sort of their waits.
- **The other files' fixed waits, such as `approval-line`'s and `inspection-sheet-view`'s on the daemon's reads, are waits on a state or issue #306's.** Issue #376 left them as they are.

### Three files at once

The frame's trials ran three built-app files at once, with `maxWorkers: 3`, the files' own builds turned off and `dist/` built once before the run. Each is the reporter's duration of the run.

| Files | Beside the run | Result | Duration | Load before | Load after |
|---|---|---|---|---|---|
| `terminal-basics`, `daemon-restart`, `work-item-menu` | nothing | 83 passed | 71.07 s | 1.80 | 2.15 |
| the same | nothing | 83 passed | 70.95 s | 1.89 | 2.14 |
| the same | eight `yes` processes | 83 passed | 75.17 s | 4.34 | 9.52 |
| `terminal-basics`, `inspection-sheet-view`, `decisions-and-questions` | eight `yes` processes | 44 passed | 71.94 s | 3.21 | 7.97 |
| `work-item-form`, `approval-line`, `korean-input` | nothing | 50 passed, 1 skipped | 14.07 s | 2.14 | 1.95 |
| `machine-dialog`, `theme-controls`, `notification-click` | nothing | 28 passed | 6.08 s | 3.17 | 3.23 |
| `records-dialog`, `role-bundle`, `keep-awake` | nothing | 31 passed, 1 failed | 3.65 s | 3.23 | 3.21 |

The first three files took 120.55 s one after another by their lines alone, and 71.07 s and 70.95 s at once. The failure of the last trial was `role-bundle`'s case "is the bundle of the tree at dist/bundle…", which builds again to see a planted file go, and whose build the trial had turned off with the others. That case's own build rewrites the `dist/` every running app reads, so issue #376 builds `dist/` once before the files and has that case build into a folder of its own. Issue #118 had seen the link card's case miss with eight built apps at once in a whole run on the owner's 10-core Mac, at loads up to 8.7.

## The runner before the work

Read from GitHub on 2026-11-28, before release 0.2.2.

| | |
|---|---|
| The last 14 successful runs of `check` | 7 to 16 min each, most of them 12 to 15 min. One run, 45991476001, took 118 min |
| A documents-only settle, #358 | 11 min, run 46120531701 |
| Run 46122967493, its steps | the install 11 s, `pnpm -r run check` 826 s, each other step under 10 s |
| Run 46122967493, vitest | 79 files, 77 passed and 2 skipped, 2,654 cases. The wall time 812.9 s, with the files' times summed at 1,334.9 s: the `unit` project's files 1,056 s and the `app` project's 279 s, so about 1.6 files ran at once |
| Its ten slowest files | `chain` 391.1 s, `daemon` 282.8 s, `pr-check` 98.8 s, `terminal-basics` 91.4 s, `worktrees` 70.6 s, `chain-command` 52.1 s, `daemon-restart` 42.2 s, `records-place` 32.9 s, `work-item-menu` 28.9 s, `inspection-state` 20.4 s |

## What set the wall time, before and after issue #1030

**The two whole runs after issue #1030's counts took 296.1 s and 306.9 s, against 396.0 s and 389.2 s before, while the files' summed time rose from 2,118.5 s and 2,136.3 s to 2,131.1 s and 2,149.6 s.** Each run's wall time is held by each group's summed file time over the files it runs at once (issue #1030), and the change moved the count of the built-app group, whose span fell from 190.3 s and 174.8 s to 91.3 s and 92.2 s. The layers before the built app kept their count and their span, 204.6 s and 206.2 s before and 203.6 s and 204.6 s after.

The runs were made on 2026-12-08 on the owner's Mac of 12 cores, as each record's `cores` reads, one after another and each alone: from the repository's top under `OWLERY_TEST_ALONE=1` and `/usr/bin/time -p`, with `OWLERY_TEST_TIMES` set and no `OWLERY_CASE_TIMES`, and `sysctl -n vm.loadavg` read before and after, as [docs/testing.md *How a run is measured*](../../../docs/testing.md#how-a-run-is-measured) gives. The runs before stand at `2c764c42`, which counts 8 files at once of the layers before the built app and 3 built-app files. The runs after stand at `53eb8d69`, whose code is `5a02c5ad`'s, and which counts 8 and 6. Both commits' base, by `git log --first-parent`, is release 0.5.0's merge `1d049cea` followed by `fdd48cd3` (#1042), `f775876c` (#1048) and `174d592f` (#1049), so the two sets differ by issue #1030's phases 1 and 2 alone. `real` includes the launcher's wait for the machine's slots, which the account names apart.

### The runs

| Run | Commit | Command | At once | `real`, s | `user`, s | `sys`, s | The account's wall time, s | Slot wait, s | Load before | Load after | Files |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Before, whole 1 | `2c764c42` | `pnpm --filter @owlery/desktop run test` | 8, 3 | 395.98 | 909.45 | 815.79 | 395.3 | 0.0 | 2.52 | 5.48 | 382 passed, 7 skipped |
| Before, whole 2 | `2c764c42` | the same | 8, 3 | 389.20 | 921.20 | 829.64 | 381.4 | 5.4 | 5.48 | 5.51 | 382 passed, 7 skipped |
| Counts, first group at 6 | `2c764c42` | `OWLERY_TEST_AT_ONCE=6,3 pnpm --filter @owlery/desktop run test:unit` | 6, 3 | 245.54 | 667.02 | 598.61 | 234.2 | 10.5 | 5.51 | 8.18 | 343 passed, 2 skipped |
| Counts, first group at 10 | `2c764c42` | `OWLERY_TEST_AT_ONCE=10,3 pnpm --filter @owlery/desktop run test:unit` | 10, 3 | 200.62 | 816.14 | 906.09 | 194.5 | 5.5 | 8.18 | 14.62 | 343 passed, 2 skipped |
| Counts, built-app files at 4 | `2c764c42` | `OWLERY_TEST_AT_ONCE=8,4 pnpm --filter @owlery/desktop run test:app` | 8, 4 | 135.45 | 171.52 | 76.30 | 133.6 | 1.2 | 14.62 | 5.83 | 39 passed, 5 skipped |
| Counts, built-app files at 6 | `2c764c42` | `OWLERY_TEST_AT_ONCE=8,6 pnpm --filter @owlery/desktop run test:app` | 8, 6 | 104.70 | 188.17 | 86.27 | 94.2 | 9.9 | 5.83 | 5.62 | 39 passed, 5 skipped |
| After, whole 1 | `53eb8d69` | `pnpm --filter @owlery/desktop run test` | 8, 6 | 296.05 | 918.68 | 827.26 | 295.3 | 0.0 | 2.80 | 6.78 | 382 passed, 7 skipped |
| After, whole 2 | `53eb8d69` | the same | 8, 6 | 306.91 | 924.91 | 827.82 | 297.2 | 9.0 | 6.78 | 8.26 | 382 passed, 7 skipped |

The load is the 1-minute load average. Each whole run passed 4,838 cases and skipped 16.

### What set each run's wall time

Each row is one group of one run, as the reporter's account gives it (`apps/desktop/scripts/wall-time.mjs`), in seconds. The bound is the group's summed file time over its count at once, and the gap is the time its span stood above the bound. Each whole run spent 0.3 s or 0.4 s before its first file.

| Run | Group | At once | Span | Files' sum | Bound | Gap | Last to start | Longest | Past its budget |
|---|---|---|---|---|---|---|---|---|---|
| Before, whole 1 | `logic`, `process`, `daemon`, `pty` | 8 | 204.6 | 1,594.5 | 199.3 | 5.3 | `daemon-role-sessions-panes.test.ts` at 202.1 | `chain-judgments.test.ts`, 86.4 | 3 files |
| Before, whole 1 | `app` | 3 | 190.3 | 524.0 | 174.7 | 15.6 | `memory.test.ts` at 373.0 | `line-comments-view.test.ts`, 41.3 | none |
| Before, whole 2 | `logic`, `process`, `daemon`, `pty` | 8 | 206.2 | 1,615.7 | 202.0 | 4.2 | `pane-memory.test.ts` at 206.2 | `chain-judgments.test.ts`, 89.1 | 3 files |
| Before, whole 2 | `app` | 3 | 174.8 | 520.6 | 173.5 | 1.2 | `screenshots.test.ts` at 381.1 | `line-comments-view.test.ts`, 41.6 | none |
| Counts, first group at 6 | `logic`, `process`, `daemon`, `pty` | 6 | 234.1 | 1,374.6 | 229.1 | 5.0 | `pane-memory.test.ts` at 233.9 | `chain-judgments.test.ts`, 72.2 | 2 files |
| Counts, first group at 10 | `logic`, `process`, `daemon`, `pty` | 10 | 194.3 | 1,902.6 | 190.3 | 4.0 | `pane-memory.test.ts` at 194.0 | `chain-judgments.test.ts`, 105.5 | 8 files |
| Counts, built-app files at 4 | `app` | 4 | 133.1 | 528.0 | 132.0 | 1.1 | `role-session.test.ts` at 133.1 | `line-comments-view.test.ts`, 41.7 | none |
| Counts, built-app files at 6 | `app` | 6 | 93.9 | 552.9 | 92.1 | 1.7 | `screenshots.test.ts` at 92.5 | `line-comments-view.test.ts`, 42.0 | none |
| After, whole 1 | `logic`, `process`, `daemon`, `pty` | 8 | 203.6 | 1,594.2 | 199.3 | 4.3 | `pane-memory.test.ts` at 203.5 | `chain-judgments.test.ts`, 87.9 | 3 files |
| After, whole 1 | `app` | 6 | 91.3 | 536.9 | 89.5 | 1.8 | `screenshots.test.ts` at 293.5 | `line-comments-view.test.ts`, 41.9 | none |
| After, whole 2 | `logic`, `process`, `daemon`, `pty` | 8 | 204.6 | 1,603.0 | 200.4 | 4.2 | `pane-memory.test.ts` at 204.7 | `chain-judgments.test.ts`, 86.9 | 3 files |
| After, whole 2 | `app` | 6 | 92.2 | 546.6 | 91.1 | 1.1 | `screenshots.test.ts` at 296.3 | `line-comments-view.test.ts`, 42.2 | none |

The files past their budget in each whole run and in the run at 6 were among `chain-judgments.test.ts`, `chain-pull-request.test.ts` and `pr-check-gate.test.ts`. The run at 10 added `chain-start.test.ts`, `chain-gate.test.ts`, `chain-command-stages.test.ts`, `chain-handover.test.ts` and `chain-workflow.test.ts`. Every group's span stood within 16 s of its bound, so each was held by its sum over its count, and in the runs after, the built-app group's gap was under 2 s.

### The counts the runs chose

`apps/desktop/scripts/layers.mjs` gives each count from the machine's cores. On the owner's Mac each is the count whose run gave its group the shortest span among the counts whose runs meet four tests against the two whole runs before, and the count of those runs where none meets them:
- (a) the group's span stands under the shorter whole run's by more than the two whole runs differ;
- (b) the run passed;
- (c) the 1-minute load after it stands at or under the cores;
- (d) it names no new file past its budget, and its files' summed time rises over the whole runs' mean by a smaller share than its span falls.

Tests (c) and (d) stand on [docs/testing.md *The runs of a work item*](../../../docs/testing.md#the-runs-of-a-work-item), which grounds the share of two thirds in a count whose load outran the cores and lengthened every case (issue #1011).

| Group | Count | (a) span against 204.6 s, spread 1.6 s, or 174.8 s, spread 15.5 s | (b) | (c) load after | (d) sum against the mean, span against the shorter | Taken |
|---|---|---|---|---|---|---|
| `logic`, `process`, `daemon`, `pty` | 6 | 234.1 s, longer | passed | 8.18 | 14.4% under; 14.4% longer | no: (a) |
| `logic`, `process`, `daemon`, `pty` | 8, the tree's | 204.6 s and 206.2 s | passed | | | yes, where no other count meets the tests |
| `logic`, `process`, `daemon`, `pty` | 10 | 194.3 s, 10.3 s shorter | passed | 14.62, above 12 | 18.5% over, five files newly past their budget; 5.0% shorter | no: (c) and (d) |
| `app` | 3, the tree's | 190.3 s and 174.8 s | passed | | | |
| `app` | 4 | 133.1 s, 41.7 s shorter | passed | 5.83 | 1.1% over; 23.9% shorter | meets them |
| `app` | 6 | 93.9 s, 80.9 s shorter | passed | 5.62 | 5.9% over; 46.3% shorter | yes, the shortest |

So `filesAtOnce(12)` stays 8, two thirds of the cores, and `appFilesAtOnce(12)` is 6, half of them and never under three. On the hosted runner's 3 cores they give 2 and 3, the counts it took before. After the change, the whole runs' wall time fell by 91.1 s by `real` and by 92.1 s by the account, while the files' summed time rose by 13.0 s, so what shortened the runs is the count of built-app files at once, and not a cut in the files' times.

## The slowest cases' setup, before and after issue #1045

**The two whole runs after issue #1045's phases 1 to 3 took 301.3 s and 282.4 s by the account, against 306.1 s and 283.4 s before, a change of 2.9 s in the mean where the two runs on each side differ by 22.7 s and 18.9 s, so the runs show no change of the wall time above their spread.** By `real` the runs took 302.33 s and 293.59 s against 309.03 s and 284.37 s; the two runs after differ by 8.74 s, and the two before by 24.66 s. The files' summed time fell by 7.2 s in the mean, from 2,052.5 s and 2,053.2 s to 2,044.5 s and 2,046.8 s: the first group's files fell by 16.0 s, about 2.0 s of its bound over the eight it runs at once, and the built-app group's rose by 8.7 s, about 1.5 s of its bound over its six, so under a second in all (issue #1030's account), inside the spread. The case bodies fell by 19.5 s in the mean and the hooks rose by 13.7 s: the work moved builds of a world out of case bodies into `beforeAll` hooks, and the time the moves freed is small beside the time the cases spend on their facts.

The runs were made on 2026-12-09 on the owner's Mac of 12 cores, as each record's `cores` reads, one after another and each alone: from the repository's top as `OWLERY_TEST_ALONE=1 OWLERY_TEST_TIMES=<file> OWLERY_CASE_TIMES=<file> /usr/bin/time -p pnpm --filter @owlery/desktop run test`, with `sysctl -n vm.loadavg` read before and after, as [docs/testing.md *How a run is measured*](../../../docs/testing.md#how-a-run-is-measured) gives. The runs before stand at `f86ba68d`, the merge of the release branch at `ec8b3087` into the work item's branch, whose base holds, by `git log --first-parent`, release 0.5.0's merge `1d049cea` followed by #1042, #1048, #1049, #1067, #1072, #1075, #1080, #1076, #1066, #1143, #1145, #1077, #1078, #1149, #1150, #1154, #1158, #1159, #1147, #1153 and #1162. The runs after stand at `a0e443f1`, phase 3's last commit, and the branch merged no commit between the two, so the two sets differ by phases 1 to 3 alone. `real` includes the launcher's wait for the machine's slots, which the account names apart. The orchestrator of issue #1045 took the runs, and the tree keeps none of their records; the figures here are read from them.

### The runs

| Run | Commit | Command | At once | `real`, s | `user`, s | `sys`, s | The account's wall time, s | Slot wait, s | Load before | Load after | Files |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Before, whole 1 | `f86ba68d` | `OWLERY_TEST_ALONE=1 OWLERY_TEST_TIMES=<file> OWLERY_CASE_TIMES=<file> pnpm --filter @owlery/desktop run test` | 8, 6 | 309.03 | 922.23 | 793.90 | 306.1 | 0.0 | 4.28 | 7.70 | 1 failed, 444 passed, 7 skipped |
| Before, whole 2 | `f86ba68d` | the same | 8, 6 | 284.37 | 929.37 | 799.92 | 283.4 | 0.0 | 7.70 | 9.05 | 445 passed, 7 skipped |
| After, whole 1 | `a0e443f1` | the same | 8, 6 | 302.33 | 925.46 | 786.04 | 301.3 | 0.0 | 4.34 | 16.19 | 445 passed, 7 skipped |
| After, whole 2 | `a0e443f1` | the same | 8, 6 | 293.59 | 926.80 | 792.50 | 282.4 | 10.2 | 16.19 | 8.61 | 445 passed, 7 skipped |

The load is the 1-minute load average. The file that failed in the first run before is `daemon-work-items-archive-panes.test.ts`, one case of eight, issue #1155's. The runs before passed 5,289 and 5,290 cases and the runs after 5,291 each, and each skipped 16.

### What set each run's wall time

Each row is one group of one run, as the reporter's account gives it (`apps/desktop/scripts/wall-time.mjs`), in seconds, in the columns of *What set the wall time, before and after issue #1030*. Each run spent 0.3 s to 0.7 s before its first file.

| Run | Group | At once | Span | Files' sum | Bound | Gap | Last to start | Longest | Past its budget |
|---|---|---|---|---|---|---|---|---|---|
| Before, whole 1 | `logic`, `process`, `daemon`, `pty` | 8 | 204.3 | 1,584.3 | 198.0 | 6.3 | `daemon-role-sessions-panes.test.ts` at 202.0 | `chain-judgments.test.ts`, 84.9 | 3 files |
| Before, whole 1 | `app` | 6 | 101.0 | 468.2 | 78.0 | 22.9 | `memory.test.ts` at 277.5 | `work-item-form-choice.test.ts`, 35.5 | none |
| Before, whole 2 | `logic`, `process`, `daemon`, `pty` | 8 | 202.4 | 1,579.3 | 197.4 | 4.9 | `pane-memory.test.ts` at 202.5 | `chain-judgments.test.ts`, 86.6 | 3 files |
| Before, whole 2 | `app` | 6 | 80.6 | 473.9 | 79.0 | 1.6 | `screenshots.test.ts` at 282.0 | `work-item-form-choice.test.ts`, 35.5 | none |
| After, whole 1 | `logic`, `process`, `daemon`, `pty` | 8 | 218.3 | 1,557.9 | 194.7 | 23.6 | `pane-memory.test.ts` at 197.1 | `chain-judgments.test.ts`, 86.0 | 2 files |
| After, whole 1 | `app` | 6 | 82.5 | 486.5 | 81.1 | 1.4 | `screenshots.test.ts` at 300.0 | `built-app-navigation.test.ts`, 36.7 | none |
| After, whole 2 | `logic`, `process`, `daemon`, `pty` | 8 | 201.7 | 1,573.7 | 196.7 | 5.0 | `pane-first-start.test.ts` at 201.8 | `chain-judgments.test.ts`, 86.5 | 2 files |
| After, whole 2 | `app` | 6 | 80.3 | 473.0 | 78.8 | 1.4 | `screenshots.test.ts` at 280.9 | `built-app-navigation.test.ts`, 35.6 | none |

The files past their budget before were `chain-judgments.test.ts`, `chain-pull-request.test.ts` and `pr-check-gate.test.ts`, and after the first two. In each pair one run's group stood about 23 s above its bound, the built-app group's in the first run before and the first group's in the first run after, after which the load read 7.70 and 16.19. That gap, and not a change of the files' time, is what the two runs on each side differ by.

### The case bodies and the hooks

The sums of the `ms` of every case and of every hook in each run's `OWLERY_CASE_TIMES` record, in seconds, and the same over the eleven files of issue #1045's class: `chain-judgments`, `chain-pull-request`, `pr-check-gate`, `chain-command-stages`, `line-comments-view`, `built-app-navigation`, `chain-start`, `chain-handover`, `chain-inspection`, `chain-gate` and `daemon-word`.

| Run | Files' sum | Case bodies | Hooks | The class's files | Their case bodies | Their hooks |
|---|---|---|---|---|---|---|
| Before, whole 1 | 2,052.5 | 1,814.8 | 184.9 | 546.8 | 506.9 | 35.5 |
| Before, whole 2 | 2,053.2 | 1,813.6 | 189.4 | 562.2 | 519.9 | 37.2 |
| After, whole 1 | 2,044.5 | 1,790.6 | 203.4 | 530.3 | 487.4 | 38.7 |
| After, whole 2 | 2,046.8 | 1,798.9 | 198.3 | 556.3 | 511.5 | 39.9 |

In the mean, the files' sum fell by 7.2 s, the case bodies by 19.5 s, and the hooks rose by 13.7 s; over the class, the files fell by 11.2 s, their bodies by 14.0 s, and their hooks rose by 3.0 s. Phase 1 moved each build of a world a case made for itself into a world its file builds once, and where one case alone copies that world, the build moved from the case's `ms` into the hook and saved nothing.

### The wall time's change beside the files'

| | Before, mean | After, mean | Change | The two runs before differ by | The two runs after differ by |
|---|---|---|---|---|---|
| The account's wall time, s | 294.8 | 291.9 | -2.9 | 22.7 | 18.9 |
| `real`, s | 296.7 | 298.0 | 1.3 | 24.7 | 8.7 |
| The files' sum, s | 2,052.9 | 2,045.7 | -7.2 | 0.7 | 2.3 |
| The first group's sum, s | 1,581.8 | 1,565.8 | -16.0 | 5.0 | 15.8 |
| The built-app group's sum, s | 471.1 | 479.8 | 8.7 | 5.7 | 13.5 |

By issue #1030's account, a group's span follows its files' sum over its count at once, so the change of the first group's sum moves its bound by about 2.0 s and the built-app group's by about 1.5 s the other way, under a second in all, against runs that differ by about 20 s.

### Issue #630's and #650's files in the runs after

| File | Layer | Budget, s | After, whole 1, s | After, whole 2, s | Past its budget |
|---|---|---|---|---|---|
| `chain-pull-request.test.ts` | `daemon` | 60 | 79.9 | 81.3 | yes |
| `chain-start.test.ts` | `daemon` | 60 | 56.7 | 57.5 | no |
| `chain-judgments.test.ts` | `daemon` | 60 | 86.0 | 86.5 | yes |
| `chain-handover.test.ts` | `daemon` | 60 | 50.0 | 51.3 | no |
| `chain-inspection.test.ts` | `daemon` | 60 | 24.0 | 24.8 | no |
| `chain-gate.test.ts` | `daemon` | 60 | 48.9 | 56.7 | no |
| `daemon-word.test.ts` | `daemon` | 60 | 14.7 | 14.3 | no |

`chain-judgments.test.ts`'s 24 cases took 79.0 s and 79.9 s of bodies in the runs after, the longest "settles the round at the next start without asking a judgment ..." at 7.9 s and 7.8 s. Each case runs its chain under a proofer, crafter or orchestrator its own body defines, and the judgment it asserts follows those roles' rounds and passes, so its time is its fact (issue #1045's phase 2, H3). `chain-pull-request.test.ts`'s 23 cases took 71.4 s and 72.5 s, the longest "pushes nothing more and calls gh no more where a branch cleared once ..." at 9.6 s and 8.8 s, then the merge cases whose time is the watch's reads of a pull request and the waits between them. Five of those cases ran the same round, gate and inspection before their pull request stage, and a world that held that point took 928 ms to build alone against 86 ms it saved their bodies, so the cases build it again (the same record). `pr-check-gate.test.ts`, past its budget before, took 42.8 s and 57.9 s after.

### What the class's time is made of

The eleven files took 366.0 s in their runs alone before phases 2 and 3, and those phases moved about 3.2 s out of their case bodies: 677 ms of three cases of `chain-gate.test.ts`, and 2.5 s of `pr-check-gate.test.ts`'s bodies onto a world of 128 ms. Read case by case, the rest of the class's time is what its cases check:
- chains each case runs under roles its body defines, `chain-judgments.test.ts` and `chain-handover.test.ts`;
- the start of a chain and its stages from round 1, `chain-start.test.ts`;
- the stages a case's assertions list, which a world would take out of its chain, `chain-gate.test.ts`;
- a pull request's watch and its waits, `chain-pull-request.test.ts`;
- the chain command's steps, each read in turn, `chain-command-stages.test.ts`;
- the check over one history after another, `pr-check-gate.test.ts`;
- the built app's comments, keys, quits and reloads, `line-comments-view.test.ts` and `built-app-navigation.test.ts`.

So a later work lowers this wall time only by changing those: fewer or shorter waits of the watch, cases of a chain's judgment called as functions where no running chain is the fact, or fewer runs of the command and of the check over histories in one case. Moving setup does not.

### Issue #1030's hosted runs

Issue #1030's `frame/design.md` *Scope* item 12 hands these runs to this record. They are copied from the closed row of the closing memo of issue #1030's work item that named them, as pull request #1066 merged it at `5680d284`, before the settle of release 0.6.0 removed the work item's records: two runs of `check` on the draft pull request #1066 at `afc0db43`, which the orchestrator of issue #1030 read with `gh api` of each run, each job and its log, and with `gh run download` of each record.

| Run | What the deal read | `unit (1)` | `unit (2)` | `unit (3)` | `app` | `check` |
|---|---|---|---|---|---|---|
| 48066899725 | no earlier record, so vitest's slices; it kept a times record for each job | 1,301.3 s of files across 663.7 s, 12 min 23 s | 938.3 s across 480.9 s, 8 min 44 s | 745.3 s across 382.9 s, 7 min 0 s | 6 min 29 s, two cases of `pane-links.test.ts` failed, issues #879's and #636's | 13 min 11 s |
| 48069375180 | run 48066899725's records, dealt into 995.0 s, 994.9 s and 995.0 s of files | 984.2 s across 503.2 s, 9 min 39 s | 966.6 s across 496.2 s, 8 min 56 s | 1,046.8 s across 535.1 s, 9 min 43 s, one case of `suite-turn.test.ts`, R11, failed, issue #1062's | 6 min 43 s | 21 min 35 s in its first attempt, since `unit (1)` and `unit (3)` waited about 11 minutes for a macOS runner and `unit (2)` got none |

In the second run the shards' records together hold each of the 346 files of those layers once. The same deal would give two shards 1,492.4 s each and four shards 746.2 s each, and the count stayed three then, inside GitHub's five macOS jobs at once with the `app` job, by the owner's answer of 2026-12-09. `docs/testing.md` *`check` on GitHub* holds what has moved the count since.

## The release's check, before and after issue #2073

The job `unit` of `check` runs the files of the layers before the built app in four shards on GitHub's macOS runners, and GitHub ends each shard at 30 minutes. Shards of release 0.23.0's pull request were cancelled there with the work of their files unfinished. Issue #2073 answered with a daemon that reads each commit's records once (#2238) and with shorter chains in the cases of 21 test files (#2252 and #2264). The run after it is one run, on a draft pull request into `main` that was closed unmerged. Every figure below comes from the runs' jobs and from the times records they kept, the artifacts `test-times-unit-*`.

### The runs of the check

| Run | The tree | Files, and their time summed | `unit (1)` | `unit (2)` | `unit (3)` | `unit (4)` |
|---|---|---|---|---|---|---|
| 52478716764, 2026-12-29 | release 0.22.0, `55d84ef6` | 848 files, 12,281 s | 3,246 s, 29 min 33 s | 2,936 s, 25 min 36 s | 3,110 s, 26 min 56 s | 2,988 s, 25 min 59 s |
| 52954191084, 2026-12-31 | release 0.23.0 as first run, `ae267753` | no record of the second shard | 2,474 s, 14 min 57 s, on 5 cores | cancelled three times | 2,723 s, 23 min 40 s | 3,085 s, 26 min 40 s, after one cancelled attempt |
| 53024113339, 2027-01-01 | release 0.23.0, with #2238, `d5be11ca` | 904 files, 11,591 s | 2,852 s, 24 min 53 s | 2,374 s, 20 min 41 s | 3,157 s, 27 min 23 s | 3,207 s, 27 min 51 s, after one cancelled attempt |
| 53175482826, 2027-01-02 | with #2238, #2252 and #2264, `317cb60c` | 929 files, 12,013 s | 2,729 s, 23 min 46 s | 3,211 s, 27 min 50 s | 3,208 s, 27 min 58 s | 2,865 s, 25 min 2 s |

Each shard ran on 3 cores but the one the table names. A shard's minutes are its whole job's, and the first shard of the first two runs also ran the typecheck, 72 s and 26 s, which the job `app` has run since #2238. Run 52996508655 of release 0.23.0's pull request, between the second and the third, ended with shards cancelled and is not read here. In the last run `unit (3)` and `unit (4)` got no runner in the first attempt and ran in the second, and `app` failed in each attempt in the same case, which is no figure of this section.

### What the files took

Run 53024113339 holds #2238 and no shorter chain, so it stands between the other two. Each ratio is against run 52478716764.

| Files | Count | 52478716764 | 53024113339 | 53175482826 |
|---|---|---|---|---|
| the files whose cases run shorter chains in the last run | 21 | 2,694 s | 2,202 s, 0.82 | 1,699 s, 0.63 |
| the other files whose names open with `chain`, `daemon` or `watch` | 223 | 6,093 s | 5,589 s, 0.92 | 5,977 s, 0.98 |
| the files of other names | 604 | 3,493 s | 3,066 s, 0.88 | 3,288 s, 0.94 |
| the files the three runs hold | 848 | 12,281 s | 10,857 s, 0.88 | 10,964 s, 0.89 |
| the files added since run 52478716764 | 56, then 81 | none | 734 s | 1,048 s |

The 21 files fell furthest, by 995 s, and 492 s of that had gone before any chain was shorter. From run 53024113339 to the last one they fell to 0.77 of their time, while the other files of both groups took 1.07 times theirs. That step points to shorter chains taking less time, and it does not give how much less. In each step the runners' speed, #2238 or the shorter chains, and other work on the same files may each have moved the times, and nothing here tells them apart. Nor do the runs show a saving of #2238: in run 53024113339 the 21 files stood at 0.82 and the other `chain`, `daemon` and `watch` files at 0.92, and the files of other names at 0.88 between them. All the files of a run took 12,281 s, 11,591 s and 12,013 s, so the last run holds 268 s less than the first and 422 s more than the second.

The 636 files that run 52954191084 kept a time for as well took 9,210 s in run 52478716764, 7,846 s in run 52954191084, whose first shard had 5 cores, and 8,396 s in run 53175482826.

**The 13,355 s that release 0.23.0's deal counted is not the sum of a run.** It is the 12,281 s of run 52478716764 and 1,074 s for the 54 files that had no time yet, each dealt at its layer's mean. Those 54 files took 776 s in run 53175482826. So 12,281 s is what the files of both trees are compared with, and a sum for all the files of a tree is the one to hold against what four shards can end.

### What the runners' speed does to the figure

Hosted runners differ in speed, so each shard's sum was divided by how its own `pr-check*` files ran against run 52478716764.

| Shard | Its `pr-check*` files in both runs | 52478716764 | 53175482826 | Ratio | The single files' ratios |
|---|---|---|---|---|---|
| 1 | 5 | 142 s | 173 s | 1.22 | 0.74 to 1.49 |
| 2 | 6 | 193 s | 152 s | 0.79 | 0.52 to 0.92 |
| 3 | 5 | 190 s | 204 s | 1.07 | 0.67 to 1.23 |
| 4 | 3 | 125 s | 127 s | 1.02 | 0.91 to 1.15 |

Divided so, the files both runs hold sum to 11,066 s and all the files to 12,129 s. A ratio stands on three to six files whose own ratios lie far apart, and the files it compares with ran on four runners of unlike speed themselves, so the figure is worth no more than a direction. Other ways to read the speed move it: one `pr-check*` ratio for the whole run, 1.01, gives 10,865 s for the files both runs hold, and the 474 test files of other names whose text is the same in both trees, taken by shard, give 11,584 s. For all the files the same two readings give 11,904 s and 12,697 s. So the files both runs hold take 6 to 12 percent less than in run 52478716764, and every one of these readings is above the 10,390 s that the slowest runner seen asks for.

### How slow a runner may be

Two files run at once on 3 cores, 1.97 over a whole shard, so a shard ends about 3,480 s of files in its 30 minutes and four shards 13,920 s. A job also spends 37 to 49 s outside the step that runs its files, 16 to 21 s of it the install.

| Shard of run 53175482826 | The step that runs the files | The rest of the job | The job passes 30 minutes where its files take |
|---|---|---|---|
| 1 | 1,389 s | 37 s | 1.27 times as long |
| 2 | 1,629 s | 41 s | 1.08 times as long |
| 3 | 1,629 s | 49 s | 1.07 times as long |
| 4 | 1,458 s | 44 s | 1.20 times as long |

The deal balances the shards by times of earlier runs, and here it gave each 2,964 to 2,976 s, which ran 2,729 to 3,211 s. Dealt evenly by this run's own times, each shard holds 3,003 s, ends in about 26 minutes and passes its limit on a runner 1.15 times as slow as this run's together. Against run 52478716764 the room of such a deal is 1.10 to 1.17, which is 13,920 s over the 12,697 s to 11,904 s of the readings above. The cancelled attempts of run 52954191084 ran at 1.06, 1.15, 1.16 and 1.34 of that run's times. So by each reading a shard dealt evenly ends on the first of those runners and is cancelled on the last, and the readings do not agree on the two between. For the last one the files of the whole tree would have to sum to 10,390 s, 1,500 to 2,300 s less than they do by the same readings.
