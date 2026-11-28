# The suite's times, before issue #200 and after its phases

**One whole run of the desktop app's suite on the owner's Mac took 789 s before issue #200 and 283 s at whole run M3, after its phases 1 to 5 and 7, and the three layers before the built app ended at 576 s and at 96 s.** The sum of those layers' file times fell from 1,707 s to 712 s, and the built-app layer, which the work did not cut, from 210 s to 185 s. On GitHub's runner the step `pnpm -r run check` of `check`'s one job took 826 s before the work. The runner's times after it come from the pull request's own `check` run, which no commit of the branch can hold, and the orchestrator writes them on issue #200. The targets these runs are read against stand in [docs/testing.md *The budget*](../../../docs/testing.md#the-budget).

## What was measured

| | |
|---|---|
| Dates | 2026-11-28 and 2026-11-29, each run's in the table of runs |
| Machine | the owner's MacBook Pro (`MacBookPro18,1`), Apple M1 Pro, 10 cores, 16 GB, macOS 26.6 as read on 2026-11-29 |
| The runner | GitHub's `macos-latest`, run 46122967493 of `check` on pull request #360 |
| Each run | alone on the machine, with no other suite, build or agent's run beside it. Before the baseline Docker was off and Chrome and HelloTalk were closed |
| A file's time | the span from the file's start to its end in vitest's JSON report. The reporter `scripts/test-times.mjs`, which phase 1 added, sums the durations vitest gives a module instead, and reads a file slightly longer by its collection and its setup |
| A file's layer | the layer its first line names since phase 1. The baseline's files named none, and its `unit` project held the files of the three layers |

## The commands

Each whole run on the owner's Mac was made from `apps/desktop` with the launcher, `node scripts/test-in-electron.mjs`, and vitest's JSON report beside its default reporter. Each run's log ends with the line `JSON report written to` and the report's path. The load is the 1-minute load average `sysctl -n vm.loadavg` gave just before and just after the run. A run made from now on follows [docs/testing.md *How a run is measured*](../../../docs/testing.md#how-a-run-is-measured).

## The runs

| Run | Date | Commit | Whole run | Cases | Load before | Load after |
|---|---|---|---|---|---|---|
| Baseline, before the work | 2026-11-28 | `928c7233` | 789 s | 2,647 passed, 7 skipped | 7.23 | 3.59 |
| M1, after phase 1 | 2026-11-28 | `ad0e646b` | 449 s | 2,647 passed, 18 failed, 7 skipped | 2.32 | 4.38 |
| M1b, after the fix of M1's failures | 2026-11-28 | `6237a4f2` | 450 s | 2,666 passed, 7 skipped | 3.11 | 3.91 |
| M2, after phase 4 | 2026-11-28 | `17597529` | 317 s | 2,674 passed, 2 failed, 7 skipped | 2.77 | 5.90 |
| M3, after phase 7 | 2026-11-29 | `76a3fcb1` | 283 s | 2,685 passed, 7 skipped | 2.52 | 3.67 |

M1's 18 failures were cases that write a hook or `info/exclude` into a repository the suite's empty template folder had made without those folders, and `e78dfde1` made the template hold them. M2's two failures were stand-ins whose first run macOS checked past a limit of 1 s and of 2 s, which phase 7 took away.

## The layers

Each figure is in seconds from the run's start. The three layers before the built app run beside each other, and the built-app files then run one at a time.

| Run | The three layers end | `logic`, the sum | `process`, the sum | `pty`, the sum | The three layers, the sum | The built-app files run | Their span | Their sum |
|---|---|---|---|---|---|---|---|---|
| Baseline | 576.2 | 4.8 | 506.9 | 1,194.9 | 1,706.5 | 578.3 to 788.3 | 210.0 | 184.8 |
| M1 | 258.8 | 4.7 | 255.7 | 572.1 | 832.6 | 260.4 to 448.8 | 188.4 | 167.5 |
| M1b | 257.8 | 4.7 | 255.3 | 566.2 | 826.2 | 259.2 to 448.7 | 189.5 | 168.4 |
| M2 | 124.8 | 4.7 | 291.6 | 644.1 | 940.4 | 127.0 to 316.0 | 189.0 | 168.2 |
| M3 | 95.5 | 4.7 | 180.8 | 526.9 | 712.4 | 96.9 to 282.0 | 185.1 | 164.3 |

The longest file of the three layers was `chain.test.ts` at the baseline, M1 and M1b, `claude-adapter.test.ts` at M2 and `chain.test.ts` again at M3. From M2 on, the sum of the files' times, and no longer the longest file, sets when the three layers end: M2 ran 7.5 seconds of files in each second of its first 124.8 s, and M3 7.5 in each of its first 95.5 s.

## The ten slowest files

The file's name without `.test.ts`, and its time in the run.

| | Baseline | M1 | M1b | M2 | M3 |
|---|---|---|---|---|---|
| 1 | `chain` 575.1 s | `chain` 243.2 s | `chain` 241.8 s | `claude-adapter` 112.7 s | `terminal-basics` 69.6 s |
| 2 | `daemon` 379.9 s | `daemon` 202.1 s | `daemon` 208.2 s | `chain` 87.6 s | `chain` 66.2 s |
| 3 | `pr-check` 172.8 s | `claude-adapter` 79.5 s | `claude-adapter` 74.7 s | `daemon-word` 85.1 s | `pr-check` 66.1 s |
| 4 | `chain-command` 125.7 s | `terminal-basics` 70.6 s | `terminal-basics` 71.2 s | `terminal-basics` 70.4 s | `daemon-inbox` 55.5 s |
| 5 | `worktrees` 105.8 s | `pr-check` 68.4 s | `pr-check` 65.8 s | `daemon-inbox` 61.5 s | `daemon-work-items` 50.4 s |
| 6 | `terminal-basics` 71.9 s | `worktrees` 51.1 s | `worktrees` 51.9 s | `chain-pull-request` 59.1 s | `daemon` 48.5 s |
| 7 | `records-place` 65.2 s | `chain-command` 34.4 s | `chain-command` 36.6 s | `daemon-work-items` 57.5 s | `chain-judgments` 48.5 s |
| 8 | `claude-adapter` 60.6 s | `daemon-restart` 31.3 s | `daemon-restart` 31.2 s | `chain-judgments` 55.7 s | `worktrees` 47.4 s |
| 9 | `daemon-restart` 34.6 s | `accounts` 25.6 s | `records-place` 25.4 s | `worktrees` 53.3 s | `daemon-word` 46.5 s |
| 10 | `records-migration` 33.4 s | `records-place` 23.8 s | `gate` 21.3 s | `chain-inspection` 53.3 s | `chain-gate` 41.6 s |

`chain.test.ts` and `daemon.test.ts` are one file each up to M1b. From M2 on the chain's cases stand in `chain`, `chain-judgments`, `chain-gate`, `chain-inspection` and `chain-pull-request`, and the daemon's in `daemon`, `daemon-work-items`, `daemon-inbox` and `daemon-word`. At M3 `chain.test.ts` and `pr-check.test.ts` stand above the budget of their layer, `pty`, in a whole run.

## The runner before the work

Read from GitHub on 2026-11-28, before release 0.2.2.

| | |
|---|---|
| The last 14 successful runs of `check` | 7 to 16 min each, most of them 12 to 15 min. One run, 45991476001, took 118 min |
| A documents-only settle, #358 | 11 min, run 46120531701 |
| Run 46122967493, its steps | the install 11 s, `pnpm -r run check` 826 s, each other step under 10 s |
| Run 46122967493, vitest | 79 files, 77 passed and 2 skipped, 2,654 cases. The wall time 812.9 s, with the files' times summed at 1,334.9 s: the `unit` project's files 1,056 s and the `app` project's 279 s, so about 1.6 files ran at once |
| Its ten slowest files | `chain` 391.1 s, `daemon` 282.8 s, `pr-check` 98.8 s, `terminal-basics` 91.4 s, `worktrees` 70.6 s, `chain-command` 52.1 s, `daemon-restart` 42.2 s, `records-place` 32.9 s, `work-item-menu` 28.9 s, `inspection-state` 20.4 s |
