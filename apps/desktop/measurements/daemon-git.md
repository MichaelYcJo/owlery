# The daemon's git processes, before issues #377, #570 and #2073 and after each

**On 2026-11-29 one whole chain on the fake adapter started 179 and 178 git processes before issue #377 and 148 and 145 after it.** One read of the branches of twenty work items of one repository started 80 processes with the commands the daemon ran before the work, and one with the read the work added. The four daemon test files and `chain-command.test.ts`, each traced alone, started 16,772 top-level git processes before the work and 13,311 after it. The times of the test files alone, and the whole runs before and after the work, stand in [suite-times.md](suite-times.md).

## What was measured

| | |
|---|---|
| Date | 2026-11-29, before and after |
| Machine | the owner's MacBook Pro (`MacBookPro18,1`), Apple M1 Pro, 10 cores, 16 GB |
| Git | the suite's run puts the git `xcrun -f git` names first on `PATH`, `/Applications/Xcode.app/Contents/Developer/usr/bin/git`, `git version 2.54.0 (Apple Git-157)` |
| Before | `d622a1ca`, whose `apps/` is the same as at `d181e877`, the commit the work's frame read |
| After | `3e983ae4`, whose `apps/`, `pr-check/` and `scripts/` are the same as at `c7e907cf`, the commit that closed the build's last phase of code. The traced run of `chain-command.test.ts` after the work was made at `4094c940`, whose `apps/desktop/src` is the same as at `3e983ae4` and whose tests add the fix of `test/repositories.ts#traced` and the file's case of a branch with no commit |
| Each run | in a `git clone --no-local` of the work's worktree at that commit, whose two `node_modules` folders are links to the worktree's. One test file to a command, one command at a time, with no suite, build or agent's run beside it. The 1-minute load average stood between 2.10 and 3.89 before and between 1.45 and 3.93 after |

## The commands

Each run was made from `apps/desktop` with the launcher, `node scripts/test-in-electron.mjs test/<file>`.

- **A traced file** ran with `GIT_TRACE2_EVENT` naming an empty folder, where git writes one file of events for each process it starts. A script then read each file's `start` event for the process's arguments, and its `atexit` event for the process's time. A process whose session id holds a `/` was started by another git process and is counted as nested. Each command is counted by its arguments without `-c` and its value, and the command columns below count top-level processes by their first word. A case that counts its own processes with `test/repositories.ts#traced` has them written to a folder of its own, then copies them into the file's folder and gives `GIT_TRACE2_EVENT` back its value, so the cases after it are traced too.
- **The chain** was counted by a probe test file of the `pty` layer that is not committed. It builds one work item's world with `chain-run.ts#standing` on the fake adapter, then runs `startChain` and waits until the chain rests, twice, with `GIT_TRACE2_EVENT` set only while the chain runs. Each chain ended with "Pull request #1 is open."
- **One read of the branches** was counted by a probe test file of the `process` layer that is not committed, at `3e983ae4`. It makes a repository whose `main` moved one commit past twenty branches that each hold two commits of their own, and asks each read for one and for twenty work items whose base is `main`. The read of today is `branch-since-base.ts#readBranches`. The read of before is `branchHead`, `newCommits` and `baseDistance` for each work item, which the daemon's `#readBranch` ran before the work and which keep their commands after it. The probe counts the processes of one read by `apps/desktop/test/repositories.ts#traced`, times five more reads, and holds that both reads give the same answers.

## One whole chain

| | Before, the first run | Before, the second | After, the first | After, the second |
|---|---|---|---|---|
| Git processes, all top level | 179 | 178 | 148 | 145 |
| The chain's time | 1,354 ms | 1,346 ms | 1,181 ms | 1,205 ms |
| Git's own time | 431 ms | 425 ms | 393 ms | 408 ms |

Of the second run's processes, by their first word:

| Command | Before | After |
|---|---|---|
| `rev-parse` | 56 | 36 |
| `symbolic-ref` | 13 | 0 |
| `for-each-ref` | 6 | 7 |
| `rev-list` | 2 | 1 |
| `merge-base` | 9 | 9 |
| `show` | 41 | 41 |

Before the work the chain read where its worktree stands with four processes at its start and before each stage. In each run that was 13 `rev-parse --git-path` of the five markers, 13 `symbolic-ref --quiet HEAD` and 13 `rev-parse --verify --quiet main^{commit}`, beside 14 `rev-parse --verify HEAD^{commit}`. After it, in each run, 13 `rev-parse` each name the five markers, `HEAD^{commit}` and `HEAD`'s two names, 7 of them with `main^{commit}` too, and 8 `rev-parse --verify HEAD^{commit}` remain. The work items' branches were read with two `rev-list --count` and one `rev-parse --verify --quiet refs/heads/<branch>` before, and with one `for-each-ref` that holds two `ahead-behind` atoms and one `rev-list --count` after.

## One read of the branches

| Work items | Before: processes | Before: one read | After: processes | After: one read |
|---|---|---|---|---|
| 1 | 4 | 19.1 to 19.8 ms | 1 | 5.9 to 6.4 ms |
| 20 | 80 | 61.4 to 64.4 ms | 1 | 8.6 to 10.4 ms |

Before the work a read started `rev-parse --verify --quiet refs/heads/<branch>`, `rev-list --count`, `for-each-ref` of the base and `rev-list --left-right --count` for each work item. After it, one `for-each-ref` answers every work item of the repository. The daemon's own read of two work items' branches at `d622a1ca` started eight processes at each read, two of each of those four.

## The traced test files

Each file alone, top-level processes. The cases are the file's cases that passed in the run.

| File | Cases | Processes | Top level | Git's own time | `for-each-ref` | `rev-list` | `rev-parse` | `symbolic-ref` | `merge-base` |
|---|---|---|---|---|---|---|---|---|---|
| `daemon.test.ts`, before | 171 | 2,674 | 2,574 | 6.9 s | 418 | 330 | 732 | 134 | 6 |
| `daemon.test.ts`, after | 171 | 2,172 | 2,072 | 6.1 s | 415 | 70 | 593 | 23 | 7 |
| `daemon-work-items.test.ts`, before | 113 | 3,989 | 3,787 | 10.8 s | 587 | 421 | 884 | 233 | 6 |
| `daemon-work-items.test.ts`, after | 113 | 3,515 | 3,313 | 9.6 s | 621 | 171 | 747 | 112 | 6 |
| `daemon-inbox.test.ts`, before | 104 | 3,965 | 3,865 | 10.2 s | 582 | 754 | 1,026 | 232 | 10 |
| `daemon-inbox.test.ts`, after | 105 | 2,970 | 2,868 | 8.1 s | 546 | 172 | 742 | 119 | 10 |
| `daemon-word.test.ts`, before | 53 | 2,158 | 2,097 | 6.0 s | 263 | 242 | 520 | 184 | 4 |
| `daemon-word.test.ts`, after | 53 | 1,771 | 1,710 | 5.3 s | 272 | 84 | 433 | 39 | 4 |
| `chain-command.test.ts`, before | 26 | 4,452 | 4,449 | 9.6 s | 252 | 32 | 1,448 | 495 | 616 |
| `chain-command.test.ts`, after | 28 | 3,351 | 3,348 | 7.7 s | 183 | 33 | 1,063 | 25 | 387 |

The work added one case to `daemon-inbox.test.ts` and two to `chain-command.test.ts`. The one of `daemon-inbox.test.ts`, and the one of `chain-command.test.ts` that holds each question about the base asked once, count git processes. The other of `chain-command.test.ts` holds that a worktree on a branch with no commit is read with the commands of before. A read of a repository's branches is now one `for-each-ref`, where it was a `rev-parse`, a `for-each-ref` of the base and two `rev-list` for each work item, and `for-each-ref` grew in `daemon-work-items.test.ts` and `daemon-word.test.ts`. In `daemon-work-items.test.ts` 129 such reads ran, of which 19 exited 128, and each of those 19 was followed by the fallback's `for-each-ref` of the refs alone. In `daemon-word.test.ts` 84 ran, and 1 exited 128. In `chain-command.test.ts` `rev-parse --verify --quiet main^{commit}` fell from 387 to 167 and `merge-base <base> <head>` from 418 to 181, while `merge-base --is-ancestor` went from 198 to 206. Its `symbolic-ref` fell from 495 to 25: 19 `symbolic-ref --quiet --short HEAD` of `chain-command-own-ends.ts#ask` and `#turnPlace`, which keep their read, and the 6 of the case of a branch with no commit, where `owed`, `start` and `migrate` each read the branch and the ref `HEAD` names with the commands of before.

## The read of the build's commits, issue #570

**On 2026-12-02 a read of the branches where every head stayed started one git process before issue #570 and one after it, and a read where every head moved started one `git log` more for each work item after it. That read took the same time for branches of 500 commits as for branches of 2, where each commit changes one file.** That `log` reads the paths of every commit after the base, so the daemon can count the commits that are not the records' alone (`branch-since-base.ts#buildCommits`). It runs only where the head moved, and only for a work item whose worktree holds its directory.

| | |
|---|---|
| Date | 2026-12-02 |
| Machine | the owner's MacBook Pro (`MacBookPro18,1`), Apple M1 Pro, 10 cores, 16 GB |
| Git | the git `xcrun -f git` names, `/Applications/Xcode.app/Contents/Developer/usr/bin/git`, `git version 2.54.0 (Apple Git-157)`, first on `PATH` by the suite's launcher |
| Before | `9a244f98`, the commit the work item's phase 2 started from, whose daemon sends no count of the build's commits |
| After | `b016eb04`, whose daemon counts the build's commits with the `log` that `4bdabaef` gave `--no-show-signature` |
| Each run | in a `git clone --no-local` of the work item's worktree at that commit, whose two `node_modules` folders are links to the worktree's, with the launcher, `node scripts/test-in-electron.mjs test/<probe>` from `apps/desktop`, under `caffeinate -s -i`. The two runs were one after the other. They held the lock this Mac's sessions take for a heavy run, and each took the launcher's turn on the machine, so no other run of the suite ran beside them. They started once the 1-minute load average stood under 4: it stood at 3.31 before the run at `9a244f98` and 3.73 after it, and at 3.73 before the run at `b016eb04` and 7.90 after it |

**The probe** is a test file of the `pty` layer that is not committed. It builds a repository whose `main` holds a records root, and 1 or 20 work items whose branches each hold a commit of their routing under their own directory, after 1 or 499 commits of code that `git fast-import` made, each of which writes one line to one of fifty files under `src/`, so each branch holds 2 or 500 commits after its base. It starts a daemon on them with no interval, waits until it has read every branch, and sends `readLists` eleven times where no head moved, then eleven times with an empty commit made in every worktree before each. The first of each eleven is not timed: it counts the read's git processes with `apps/desktop/test/repositories.ts#traced`. The ten after it run with no trace. Each is timed with `performance.now()` from the send to the socket's `message` event that delivers its `done`, in the process that runs the daemon. So a time is not rounded up to the 20 ms at which the client's `until` looks at its messages (`apps/desktop/test/daemon-run.ts#client`).

The median is that of the ten timed reads.

| Work items | Commits | Heads | Before: processes | Before: one read, median and range | After: processes | After: one read, median and range |
|---|---|---|---|---|---|---|
| 1 | 2 | stayed | 1 | 6.8 ms, 6.6 to 7.3 | 1 | 9.5 ms, 8.3 to 45.5 |
| 1 | 2 | moved | 9 | 23.6 ms, 22.4 to 24.4 | 10 | 34.3 ms, 28.4 to 71.8 |
| 1 | 500 | stayed | 1 | 11.0 ms, 10.5 to 47.0 | 1 | 9.4 ms, 9.1 to 10.7 |
| 1 | 500 | moved | 9 | 30.9 ms, 28.1 to 75.7 | 10 | 28.6 ms, 26.0 to 41.1 |
| 20 | 2 | stayed | 1 | 19.6 ms, 17.9 to 139.0 | 1 | 18.3 ms, 16.9 to 21.4 |
| 20 | 2 | moved | 161 | 243.3 ms, 220.5 to 263.3 | 181 | 312.9 ms, 273.8 to 456.9 |
| 20 | 500 | stayed | 1 | 20.8 ms, 19.8 to 23.7 | 1 | 20.8 ms, 18.8 to 37.1 |
| 20 | 500 | moved | 161 | 246.2 ms, 228.8 to 308.3 | 181 | 316.2 ms, 276.8 to 436.4 |

Where the heads stayed, each read was the one `for-each-ref` with its `ahead-behind` atoms, before and after. Where they moved, each work item's read was two `log`, a `diff`, four `show` and an `ls-tree` before, and three `log` with the others after. The third `log` is the count's, `log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent`. At the last read the daemon sent `newCommits` 13 and `buildCommits` 12 for a branch of 2 commits that eleven empty commits had moved, and 511 and 510 for one of 500: the routing's commit alone is the records'.

Where each commit changes one file, the length of the range does not show in the time. In the run at `b016eb04`, a read where twenty heads moved took a median of 312.9 ms for branches of 2 commits and 316.2 ms for branches of 500, and a read where one head moved took 34.3 ms and 28.6 ms. The `log` of the paths of 500 such commits costs no more here than that of 2, and what the count adds is its process. The `log` prints each path of each commit, so over commits that change many paths its output grows with them. On 2026-12-02 the same `log` over the 528 commits after Owlery's first commit up to `5e71528b` printed 10,969 paths in 667,343 bytes, where the probe's range of 500 commits holds 500 paths. This measurement does not give the time of a read over such a range.

Where twenty heads moved, the medians were 243.3 ms and 246.2 ms before and 312.9 ms and 316.2 ms after: about 70 ms more, near 3.5 ms for each work item whose head moved. The two runs' ranges overlap, from 273.8 ms to 308.3 ms. The load stood under 4 through the run at `9a244f98` and rose from 3.73 to 7.90 through the run at `b016eb04`, so a part of those 70 ms may be the load's, and this run does not tell how much. Where one head moved, the medians cross: 23.6 ms against 34.3 ms for 2 commits, and 30.9 ms against 28.6 ms for 500.

## The records of a commit, issue #2073

**On 2026-12-31 one chain with a fix pass and a second round started 477 git processes where git is asked at each read of a commit's records, and 322 where the daemon keeps them in memory.** A chain whose first round finds nothing started 318 and 208.

| | |
|---|---|
| Date | 2026-12-31 |
| Machine | the owner's MacBook Pro (`MacBookPro18,1`), Apple M1 Pro, 10 cores, 16 GB, macOS 26.6 |
| Git | `git version 2.54.0 (Apple Git-157)`, first on `PATH` by the suite's launcher |
| After | `194ede6fb`, whose readers of a commit's files take what a whole id names under `agentory/` from `src/daemon/commit-files.ts` |
| Before | the same tree with a stand-in for that module that runs, at each read, the command the reader gives it: the commands the readers ran at `ae2677538`, the commit the work was framed at |
| Load | other work ran on the machine: the 1-minute load average stood between 14 and 18 around the counted runs, and at 14 after the timed one |

**The probe** is a test file of the `daemon` layer that is not committed. It builds a work item's world with `chain-run.ts#standing`, whose fake roles answer at once, then runs `startChain`, waits until the chain rests and closes the daemon, and counts the top-level processes by `apps/desktop/test/repositories.ts#traced`. Each chain ended with "Pull request #1 is open." Each way ran each chain twice, and the two counts were the same. By each process's first word, the commands not listed being the same in number both ways:

| Command | A clean round, before | After | A fix pass and a second round, before | After |
|---|---|---|---|---|
| `show` | 86 | 3 | 124 | 6 |
| `ls-tree` | 37 | 10 | 52 | 15 |
| `cat-file` | 13 | 13 | 17 | 17 |
| All commands | 318 | 208 | 477 | 322 |

Seven pairs of the chain with a fix pass then ran one after another in one file, the two ways taking turns to go first. In each pair the chain that kept the records ended first. The median was 4,184 ms before, in a range of 3,701 to 5,893, and 2,896 ms after, in a range of 2,614 to 5,214. The ranges overlap and the machine was loaded, so the times show the direction and not how much a chain saves elsewhere.
