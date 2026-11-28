# Phase 3: 1795891292-the-daemon-reads-git-fewer-times

## What this phase found

The phase was built on `3e983ae4` in one commit, `04bf116c`, which adds `apps/desktop/measurements/daemon-git.md`, the rows of W0 and W1 and two sections in `apps/desktop/measurements/suite-times.md`, and `changelog.md`. `<scratch>` is the scratchpad `frame/design.md` *Grounding* names, and `<p3>` is `<scratch>/1795891292-the-daemon-reads-git-fewer-times/phase-3`. Each run below ran alone on the owner's Mac, one test file to a command and one command at a time.

### The frame, judged before the build

The frame holds for *Scope* item 7 and the rows *After* of *The measurements*. The phase departs from it in five places.

- **The rows *After* were measured at `3e983ae4`, not at `c7e907cf`.** `frame/plan.md`'s *Verified by* cell for this phase names the commit that closed phase 2. `git diff --stat c7e907cf 3e983ae4 -- apps/ pr-check/ scripts/` printed nothing (executed), so both commits run the same code, and W1 ran at `3e983ae4` too.
- **The row *Before* of one read of the branches is executed, not read.** *The measurements* gives it as "four for each work item (read)". The probe `<p3>/after/apps/desktop/test/test_tmp_branch_read.test.ts` runs `branchHead`, `newCommits` and `baseDistance`, which keep their commands after the work (*Data & interfaces*, *The read of the branches*, the last bullet), beside `readBranches` at `3e983ae4`, for one and for twenty work items. It counted 4 and 80 processes for the first and 1 and 1 for the second, and held that both give the same answers (executed, `<p3>/after-out/branch-read.json`). Phase 1's count of the daemon of `d622a1ca`, eight processes a read for two work items, stands beside it in `daemon-git.md`.
- **Neither W0's log nor W1's holds the reporter's table.** The spawn said W1 printed no file past its budget, and phase 1's record says the reporter named no file past its budget in W0. Both logs end with vitest's summary and `JSON report written to`, and neither holds the line `Test times against each layer's file budget` (executed, `grep -c` printed 0 for each of `<scratch>/377/w0.log` and `w1.log`). `docs/testing.md` *The budget* says a run given `--reporter` on its command line prints no report. Neither meta file names the command. So no budget verdict of the reporter's stands for either run. `suite-times.md` reads each file's time as its span in the JSON report, as the file already did, and says so. `gaps.md` *Not verified* gives the orchestrator what this leaves open for `chain.test.ts`.
- **`pr-check.test.ts` was also run alone, at `d622a1ca` and at `3e983ae4`.** *The measurements* names the nine files of the daemon and the chain for the times alone. Issue #379's *Done when* asks the record to say what still keeps a file above 60 s, and `frame/design.md` *Issue #379* names this file. It took 44.6 s and 43.5 s alone (executed, `<p3>/after-out/pr-check-before.json` and `pr-check-after.json`, `runs.txt`), so W1's 62.1 s is its time alone, which the work moved by 1.1 s, lengthened 1.43 times by the run beside it. Judged against `skills/core/SKILL.md` *Asking a person is the most expensive step*: two runs of under a minute each answer what the orchestrator would otherwise write on #379 without a figure.
- **`suite-times.md` was a record of issue #200 alone, and two of its sentences say so.** Its title named #200's phases, and *The commands* said each whole run was made with the launcher. W0's and W1's commands are not in their meta files. The title now names both issues, and the sentence of *The commands* names #200's runs, with a paragraph on W0 and W1 beside it. Judged against contract rule 19.

### The measurements after

All ran at `3e983ae4` in `<p3>/after`, a `git clone --no-local` of the worktree whose two `node_modules` folders are links to the worktree's. The script is `<p3>/measure.sh`, which is phase 1's `measure.sh` with the branch-read probe added after the chain's probe, as `diff` printed (executed). Each run's line, with its load before and after, is in `<p3>/after-out/runs.txt`. Every run exited 0, and the 1-minute load average stood between 1.87 and 3.93. The chain's probe is the framer's `test_tmp_chain_git.test.ts`, the same bytes as phase 1's copy (executed, `cmp`).

- **One whole chain** started 148 and 145 git processes and took 1,181 ms and 1,205 ms, with git's own time at 393 ms and 408 ms (executed, `<p3>/after-out/chain-git.count.txt`). Phase 1 counted 179 and 178.
- **The traced files**, counted by phase 1's `argvcount.mjs` and summed by first word with `<p3>/columns.py`, which printed phase 1's table again from phase 1's counts before it read the new ones (executed, `<p3>/after-out/trace-<file>.count.txt`). `<p3>/fer.mjs` sorted each file's `for-each-ref`, `rev-list` and `merge-base` by form and exit code, and gave the counts of the last paragraph of `daemon-git.md` *The traced test files*.
- **Each file alone**, by the reporter's line (executed, `<p3>/after-out/time-<file>.json`). The table stands in `suite-times.md` *The files of issue #377, alone and in W0 and W1*.

The probes and the clone stay in `<p3>`, and nothing of them is in the worktree: `git status --short` printed nothing after the commit (executed).

### W0 and W1, read from the orchestrator's reports

`<p3>/wholeread.py` read each JSON report: the cases, each file's span from its `startTime` and `endTime`, each layer's span and sum, and the slowest files. Each file's layer is its first line in the worktree, since no test file's layer line changed between `d622a1ca` and `3e983ae4` (executed, `git diff` of the test files printed no `// layer` line). The two built-app files whose every case was skipped, `pane-session.test.ts` and `role-session.test.ts`, carry the run's start as their start and end, and the script leaves them out, or the built-app files' span would start at 0. W0 read 2,702 cases passed and 7 skipped, W1 2,717 and 7, and every file passed in each (executed). The wall times and the loads are the meta files' (read, `<scratch>/377/w0-meta.txt`, `w1-meta.txt`).

### Q2 of `frame/questions.md`

W1 read `chain.test.ts` at 59.5 s and `pr-check.test.ts` at 62.1 s, by their spans in the JSON report (executed). So by the span the first is at or under the `pty` layer's 60 s and the second is above it. W1 holds no reporter's table, so it does not settle the first file by the reporter's time. `suite-times.md` *Issue #379's two files in W1* holds both with W0 and the times alone. The question's row is the orchestrator's to close.

### What the phase owes no run

The phase adds no behaviour, so it writes no case and owes no `agentic mutate` (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*). No test file reads a path it changed: `scripts/suite-reads.mjs` names `docs/design.md`, `docs/design.ko.md`, `agentory/config.json` and `agentory/README.md`, and `git grep -l 'measurements/' -- apps/desktop/test scripts pr-check .github` printed nothing (executed). So its *Phase boundary* set holds no file, and no suite ran after its commit.

`changelog.md` holds no `### Process changes` table, since the work's diff changes none of the files `docs/layout/the-record-layout.md` *A change writes fragments, never a shared file* lists. It moves no version, since `frame/plan.md` *Operational impact* says this work item does not carry the release's version move.
