# A ready worktree against a fresh creation

**On 2026-12-15, through the daemon the app ships, a creation that took a ready worktree was answered in 38 ms, and a creation as today ended its setup 8.11 s after its request, each the median of five runs at a 1-minute load average of 3.93 to 6.48 on 12 cores.** Issue #135 asks the daemon to keep one worktree of a repository set up ahead of the press, so a new work item takes it in place of waiting for its setup. Its bar asks that a take be at least 5 s shorter than the fresh creation it is read against, and shorter by more than that creation's spread, the longest of its five runs less the shortest. The owner answered on 2026-12-14 that the bar is read against today's creation, kind A below. *Before the build* timed git's steps outside the daemon on 2026-12-12. It read the bar against the faster kind B, a creation whose install folders are copied first, and the bar failed there: a take saved 3.84 s. *After the build* times the built daemon. Its take saves 8.07 s against kind A, so the bar holds at the owner's reading. Against kind B, the creation once a `.worktreeinclude` names the install's folders as issue #1199 asks, it saves 3.55 s.

## Before the build

The bar fails, at the 1-minute load average of 2.63 to 5.29 on 12 cores that the runs met. The median take, 28 ms, is 3.84 s shorter than the median fresh creation of kind B, 3.86 s, and the bar asks for 5 s. That difference is larger than kind B's spread of 0.15 s, so the second half of the bar holds and the first does not. Kind B is the faster kind, and its worktrees passed both checks below. The runs tell nothing of a heavier load, under which kind B lengthens and the take does not (*The limits outside the repository*).

### What was measured

| | |
|---|---|
| Date | 2026-12-12 |
| Commit | `374d3fd0`, the commit of the release branch the work item was cut from, checked out detached in a clone made with `git clone --no-local` |
| Machine | 12 cores and 36 GiB of memory, by `sysctl -n hw.ncpu hw.memsize`. The volume that held the clone, its worktrees and the user's pnpm store had 18 GiB free before the runs and 16 GiB after them, by `df -h` |
| Versions | macOS 26.5, Node.js 26.13.1, pnpm 10.33.0, git 2.50.1 (Apple Git-155) |
| The store | The user's one pnpm store, warm: each install of kinds A and B reused 329 packages and downloaded none. Electron's binary came from Electron's own cache in every run, the run with an empty store among them |
| Load | The 1-minute load average stood at 2.63 before the first run and between 3.17 and 5.29 at the ends of the timed runs, read with `sysctl -n vm.loadavg` before and after each run. Another work item of the release could build on the same machine during the runs, and no run here tells what share of the load was its |

### The kinds and the commands

Each run was timed by a Node.js script that ran each step with `spawnSync` and read `performance.now()` around it. The script was not committed, and no program reads it. Each step is written below as the script ran it, from the clone's top, with `<commit>` for `374d3fd0`, `<worktree>` for the run's new folder beside the clone, and `<clone>` for the clone's top.

The setup's command ran as a setup pane runs it (`apps/desktop/src/daemon/hooks.ts#setupPaneCommand`): in the user's shell, login and interactive, under a terminal, with a block of ports in its environment. The terminal is the one `script` makes, and the environment held only `HOME`, `USER`, `LOGNAME`, `SHELL`, `TERM`, `LANG`, `OWLERY_PORT`, `PORT` and `OWLERY_PORT_COUNT`.

```
/usr/bin/script -q /dev/null /bin/zsh -l -i -c 'pnpm install'
```

- **Kind A**, a creation as today, with `.worktreesetup` alone: `git -C <clone> worktree add --detach <worktree> <commit>`, then the command above in `<worktree>`.
- **Kind B**, kind A with the install's folders copied before the install, as a `.worktreeinclude` naming `node_modules` and `apps/desktop/node_modules` would have the creation copy them (`apps/desktop/src/daemon/worktree-setup.ts#CLONE`): the `worktree add`, then `cp -c -R -P <clone>/node_modules <worktree>/node_modules` and `cp -c -R -P <clone>/apps/desktop/node_modules <worktree>/apps/desktop/node_modules`, then the command above. The clone's own checkout was installed at the same commit before the runs, so the copied install matched the lockfile.
- **The take**, of a worktree made as kind A in the same round: `git -C <clone> worktree lock --reason "owlery ready worktree" <worktree>`, untimed, then, timed, `git -C <clone> worktree unlock <worktree>` and `git -C <clone> worktree move <worktree> <new folder>`.
- **The walk** of the included paths that a take compares with what the ready worktree was made from: a read of the kind, size and modification time of `<clone>/node_modules` and `<clone>/apps/desktop/node_modules` and of every entry under them, with `lstat` and no link followed.
- **The empty store**, once: kind A with `pnpm install --store-dir <an empty folder>` as the command.
- **The shell's start**: the command above with `true` in place of `pnpm install`, in the clone's top.

The runs went in rounds, kind A, then its take, then kind B, five rounds one after the other, then the walks, the shell's starts and the run with an empty store. Each `pnpm install` held the session's lock of the heavy command `install`, and no wait for the lock fell inside a timed step.

### The runs

All times are in milliseconds. "pnpm" is the time pnpm printed on its last line, and "postinstall" the time it printed for `apps/desktop`'s `postinstall`, which installs Electron's binary and rebuilds `node-pty`.

Kind A:

| Run | `worktree add` | The setup's command | Whole | pnpm | postinstall | Load before | Load after |
|---|---|---|---|---|---|---|---|
| 1 | 140 | 8,992 | 9,132 | 8.4 s | 7.4 s | 2.63 | 3.17 |
| 2 | 126 | 9,480 | 9,606 | 8.8 s | 7.9 s | 3.25 | 3.51 |
| 3 | 154 | 6,630 | 6,784 | 5.9 s | 5.1 s | 4.03 | 4.59 |
| 4 | 146 | 8,885 | 9,031 | 8.2 s | 7.2 s | 5.10 | 4.86 |
| 5 | 141 | 7,645 | 7,787 | 7.0 s | 6.2 s | 4.79 | 5.29 |

Kind B:

| Run | `worktree add` | The copy | The setup's command | Whole | pnpm | postinstall | Load before | Load after |
|---|---|---|---|---|---|---|---|---|
| 1 | 124 | 1,749 | 1,970 | 3,844 | 1.4 s | 1.0 s | 3.17 | 3.39 |
| 2 | 141 | 1,729 | 1,878 | 3,748 | 1.2 s | 0.82 s | 3.51 | 4.03 |
| 3 | 150 | 1,813 | 1,900 | 3,863 | 1.2 s | 0.84 s | 4.59 | 5.10 |
| 4 | 163 | 1,823 | 1,908 | 3,895 | 1.2 s | 0.89 s | 4.86 | 4.79 |
| 5 | 128 | 1,813 | 1,951 | 3,893 | 1.2 s | 0.87 s | 5.29 | 5.18 |

The take, with the walk of the same round's number beside it:

| Run | `worktree unlock` | `worktree move` | Take | Walk | Take and walk | Load before and after the take |
|---|---|---|---|---|---|---|
| 1 | 54 | 16 | 70 | 109 | 179 | 3.17 |
| 2 | 14 | 14 | 28 | 89 | 117 | 3.51 |
| 3 | 14 | 15 | 29 | 88 | 117 | 4.59 |
| 4 | 11 | 12 | 23 | 98 | 121 | 4.86 |
| 5 | 12 | 13 | 25 | 85 | 110 | 5.29 |

Each walk read 12,123 entries, at a load of 5.06 before and after each. The shell's start took 665, 530, 525, 496 and 544 ms, at loads from 2.51 to 2.63. The run with an empty store took 11,014 ms whole: 159 for `worktree add` and 10,854 for the command, whose pnpm printed 10.1 s with 329 packages downloaded and a `postinstall` of 8.2 s, at a load of 5.54 before and 5.39 after. The store it filled took 240 MB by `du -sh`.

| | Median | Spread, the longest less the shortest |
|---|---|---|
| Kind A | 9,031 | 2,822 |
| Kind B | 3,863 | 147 |
| The take | 28 | 47 |
| The take and the walk | 117 | 69 |
| The shell's start | 530 | 169 |

### The checks of a moved install

Each worktree of the take, after its move, and each worktree of kind B passed both checks: `pnpm --filter @owlery/desktop run typecheck` exited 0, in 7.06 s to 7.34 s for the takes and 7.09 s to 7.90 s for kind B, and the launcher's check of the installed Electron (`apps/desktop/scripts/installed-electron.mjs#electronProblem`, called as `apps/desktop/scripts/test-in-electron.mjs` calls it) found nothing wrong. In each, the Electron package that `require.resolve` found from `apps/desktop` stood inside the worktree. Loads during the checks stood between 4.42 and 8.59.

Text files of the install still named another folder. Each count below is of the files that `find node_modules apps/desktop/node_modules -type f -exec grep -l -I -F <folder> {} +` listed, run in the worktree, with `<folder>` the folder the install was made in: for a take, the folder the worktree stood in before its move, and for kind B, `<clone>`. In each worktree of the take, 82 files named the folder the worktree was installed in before its move, which no longer stood. In each worktree of kind B, 60 files named the clone's top, whose install the copy came from and which still stood. In both, the files that named it were the shims of `.bin` folders, which set `NODE_PATH` by those paths, and `node-pty`'s `build/Makefile`, and in the worktree of the take also pnpm's `node_modules/.pnpm-workspace-state-v1.json`. Neither check reads those paths.

### What the times are made of

- In kind A, the `postinstall` takes most of the setup: 5.1 s to 7.9 s of pnpm's 5.9 s to 8.8 s, most of it the rebuild of `node-pty`. Its length set kind A's spread of 2.8 s. The load before the shortest run, run 3, stood in the middle of the five runs' loads, so the load did not make that run short.
- In kind B, pnpm found the install up to date, and its `postinstall` took under 1.0 s. The copy took 1.73 s to 1.82 s, and the setup's command 1.88 s to 1.97 s, of which the shell's start is about 0.5 s.
- The take is git's two steps. The first take's `worktree unlock` took 54 ms against 11 ms to 14 ms in the others, at the lowest load of the five takes.
- Against kind A alone, the take would save 9.00 s, more than kind A's spread of 2.82 s. Of those 9.00 s, a `.worktreeinclude` that names the install's folders gives 5.17 s with no keeper, and a keeper would add the other 3.84 s.

No run was made again. The 1-minute load rose from 2.63 to 5.29 over the five rounds. Within that band, kind B took a little longer as the load rose: its two runs that began at loads of 3.17 and 3.51 took 3,844 ms and 3,748 ms, and its three that began at 4.59 to 5.29 took 3,863 ms to 3,895 ms, the copy 1,813 ms to 1,823 ms against 1,749 ms and 1,729 ms. The take did not: from its second run on it took 23 ms to 29 ms at loads from 3.51 to 5.29. No timed run here began above a load of 5.54, so the tables tell nothing of a heavier load.

### The limits outside the repository

- The verdict stands for the 1-minute load average of 2.63 to 5.29 on 12 cores that the runs met. The load is what else runs on the machine, the person's other work, which stands outside this repository. A review of this measurement took three more samples of kind B on 2026-12-12, each step as *The kinds and the commands* writes it, in a clone at `78d904c1`, a commit whose files the install reads are those of `374d3fd0`. Kind B took 4,543 ms (`worktree add` 172, copy 2,086, command 2,285) at a load of 11.43 before it, and 4,669 ms (`worktree add` 166, copy 2,284, command 2,219) at 10.83 before it. In a round of its own, the take took 42 ms (unlock 22, move 20) at a load of 17.51, and kind B then took 5,626 ms (`worktree add` 253, copy 2,785, command 2,588). The review recorded no load before that run of kind B, and the load read after it was 17.87. So the difference stays near 4.5 s at a load near 11, and passes 5 s, at 5,584 ms, only near 17.5. The bar is not decided at that heavier load, because where other heavy commands make a load that high, the keeper #135 asks for, whose setup runs only while no other heavy command asks for the machine's turn, would likely hold no ready worktree when the person presses.
- The user's one pnpm store was warm in every run but one. With an empty store, kind A took 11.0 s, and pnpm's time less its `postinstall` was 1.9 s, in which it downloaded 329 packages. A slower network, or a registry that answers slowly, lengthens kind A and the empty store's run, and leaves kind B and the take as they are, since kind B's install found nothing to download.
- Kind B's copy ran from a checkout installed at the same commit as the new worktree. Where the main checkout's install was made from another lockfile, pnpm installs the difference after the copy, and kind B lengthens toward kind A.
- The machine runs one heavy command at a time, by the proposal of `apps/desktop/src/shared/machine.ts#heavyProposal`, one for each 8 cores or each 16 GiB of memory, whichever gives fewer, and each install here held that one turn. The disk held 16 GiB to 18 GiB free, and it is APFS, on which `cp -c` clones each file, so the copies of kind B wrote little to it.

## After the build

The bar holds against kind A, at the 1-minute load average of 3.93 to 6.48 on 12 cores that the runs met. The median take, 38 ms, is 8,069 ms shorter than the median creation of kind A, 8,107 ms. That is more than 5 s, and more than kind A's spread of 1,318 ms, so both halves of the bar hold. Against kind B, the take that also reads the included paths took a median of 317 ms, which is 3,546 ms shorter than kind B's median of 3,863 ms. That is under 5 s, and more than kind B's spread of 296 ms.

### What was measured

| | |
|---|---|
| Date | 2026-12-15 |
| Commit | `5fd30e3d`, the head of issue #135's branch after its phase 4. The daemon was built from it with `node build.mjs` in `apps/desktop`, and each of four clones made from it with `git clone --no-local` had its remote removed |
| Machine | 12 cores and 36 GiB of memory, by `sysctl -n hw.ncpu hw.memsize`. The volume that held the clones, their worktrees and the user's pnpm store had 31,885,700 kB free before the runs and 31,870,212 kB after them, about 30.4 GiB, by `df -k` |
| Versions | macOS 27.3; the daemon under Electron 45.3.3 as Node.js, which is Node.js 24.22.3; pnpm 10.33.0; git 2.54.0 (Apple Git-157) |
| The store | The user's one pnpm store, which the installs of two clones' main checkouts at the same commit had used before the runs. The runs did not keep what pnpm printed, so what each install downloaded is not recorded |
| Load | Read with `sysctl -n vm.loadavg` before and after each run: 3.93 before the first run, and from 3.93 to 6.48 at the starts and ends of the runs. The average moves every 5 s, so a take shorter than that reads the same value before and after it |
| Beside the runs | The suite's launcher held every one of its slots for the runs (`OWLERY_TEST_ALONE=1`), after it waited 216 s for another worktree's screenshot run to give them back, so no run of the suite ran beside them. Other work on the machine could, and the load reads it |

### The kinds and the commands

The daemon was `apps/desktop/dist/daemon.js`, the bundle the app ships, run by the app's Electron as Node.js with `ELECTRON_RUN_AS_NODE=1`, with its run folder and its worktrees' folder set beside the clones by `OWLERY_RUN_DIR` and `OWLERY_WORKTREES`. A driver, a Node.js script that was not committed and that no program reads, spoke to it over its WebSocket as a window does. The suite's launcher ran the driver from `apps/desktop`, through a test file that started it, as `OWLERY_TEST_ALONE=1 node scripts/test-in-electron.mjs <that file>`. Each clone was registered with `addRepository`, and its `.worktreesetup` holds `pnpm install`. Each creation was sent as `apps/desktop/src/renderer/form.ts#createWorkItem` sends one: `planWorkItem` with the title, then `createWorkItem` with the plan's default base, the plan's setup command and a pane of the kind `shell`. A creation's setup runs the command in a shell pane, as `apps/desktop/src/daemon/hooks.ts#setupPaneCommand` gives it. A ready worktree's setup runs it with no pane, under a pseudo-terminal the daemon holds.

- **Kind A**, a creation as today, in a clone with keeping off and `.worktreesetup` alone. It was timed from the request `createWorkItem` to the setup's end, the `endedAt` of the work item's setup, which the daemon reads on the same clock as the driver.
- **Kind B**, kind A in a clone whose main checkout holds a `.worktreeinclude` naming `node_modules` and `apps/desktop/node_modules`, as #1199 would write, and whose checkout was installed at the same commit before the runs. It was timed as kind A.
- **The take**, a creation in a clone with keeping on and `.worktreesetup` alone. It was timed from the request to the daemon's answer, `workItemCreated`, whose setup carried `takenReady`.
- **The take with the include file**, the take in a clone with keeping on whose main checkout holds the same `.worktreeinclude` as kind B's and was installed in the same way. Before it moves the ready worktree, such a take reads the kind, size and modification time of every entry of the included paths, and compares them with what the ready worktree was made from (`apps/desktop/src/daemon/ready-made-from.ts#filesNow`). It was timed as the take.

The runs went in rounds: kind A, the take, kind B, then the take with the include file, five rounds one after the other. After each run, outside its time, the work item was archived with its folder removed, as the archive's dialog does with the box ticked. Each `pnpm install` held the session's lock of the heavy command `install`: a creation's setup from before its request to its end, and the ready worktree the keeper made after a take from before the take's request to its setup's end. No wait for the lock fell inside a timed step. Every creation's setup ended `succeeded` with exit code 0, and every take's setup carried `takenReady`.

### The runs

All times are in milliseconds. "Answer" is the daemon's answer to the request. "The setup" runs from the setup's start to its end, and for kind B the copy is part of it.

Kind A:

| Run | Answer | The setup | Whole | Load before | Load after |
|---|---|---|---|---|---|
| 1 | 244 | 8,696 | 8,929 | 3.93 | 4.82 |
| 2 | 185 | 7,490 | 7,666 | 4.78 | 5.11 |
| 3 | 194 | 7,921 | 8,107 | 5.22 | 5.72 |
| 4 | 191 | 7,994 | 8,177 | 6.28 | 5.62 |
| 5 | 184 | 7,435 | 7,611 | 5.22 | 5.12 |

Kind B:

| Run | Answer | The setup | Whole | Load before | Load after |
|---|---|---|---|---|---|
| 1 | 2,214 | 3,846 | 4,058 | 4.89 | 4.89 |
| 2 | 2,156 | 3,650 | 3,825 | 5.34 | 5.23 |
| 3 | 2,133 | 3,676 | 3,863 | 6.18 | 6.48 |
| 4 | 2,142 | 3,942 | 4,121 | 5.15 | 5.06 |
| 5 | 2,164 | 3,650 | 3,835 | 4.78 | 4.80 |

The take, and the take with the include file, each with the setup of the ready worktree it took, which ran before the request:

| Run | The take | Its ready setup | Load | The take with the include file | Its ready setup | Load |
|---|---|---|---|---|---|---|
| 1 | 41 | 7,285 | 4.99 | 309 | 3,313 | 4.58 |
| 2 | 38 | 8,037 | 5.11 | 319 | 1,720 | 5.23 |
| 3 | 37 | 7,956 | 5.72 | 323 | 1,855 | 6.48 |
| 4 | 41 | 8,029 | 5.62 | 315 | 1,650 | 5.06 |
| 5 | 37 | 8,681 | 5.12 | 317 | 1,661 | 4.80 |

| | Median | Spread, the longest less the shortest |
|---|---|---|
| Kind A | 8,107 | 1,318 |
| Kind B | 3,863 | 296 |
| The take | 38 | 4 |
| The take with the include file | 317 | 14 |

### What the times are made of

- In kind A, the daemon answered 184 ms to 244 ms after the request, once the worktree was added, and the view of the work item can open then. The person still waits for the setup, which starts as the answer goes out and runs in its pane for 7,435 ms to 8,696 ms. *Before the build* found that `apps/desktop`'s `postinstall`, which rebuilds `node-pty`, takes most of it. These runs did not record what pnpm printed.
- In kind B, the copy of the two folders runs before the answer, which came 2,133 ms to 2,214 ms after the request. The command then ran for 1,669 ms to 1,979 ms after the answer.
- The take is the daemon's checks of the ready worktree, git's unlock and move, and the record of the work item. The include file adds 279 ms to its median, the read of the included paths' entries. *Before the build* timed that read alone at 85 ms to 109 ms outside the daemon, for 12,123 entries.
- The ready setup each take took had run ahead, while nobody waited: 7,285 ms to 8,681 ms with `.worktreesetup` alone, and 1,650 ms to 3,313 ms with the include file. The first ready worktree of each clone was made before the timed rounds, and each later one after the take before it.
- Against *Before the build*, kind A ran shorter, a median of 8,107 ms against 9,031 ms, and kind B took the same median, 3,863 ms. Kind A's `postinstall` set its spread there, and these runs did not record it, so they do not tell why kind A ran shorter.

### The limits outside the repository

- The verdict stands for the 1-minute load average of 3.93 to 6.48 on 12 cores that the runs met. The launcher kept other runs of the suite off the machine, and nothing kept the person's other work off it. *Before the build* names what a heavier load does to kind B and to the take.
- The user's one pnpm store had been used for the same lockfile before the runs. An empty store, a slower network or a registry that answers slowly lengthens an install that downloads. A creation of either kind and a ready setup each run such an install, and a take does not.
- The machine runs one heavy command at a time, by `apps/desktop/src/shared/machine.ts#heavyProposal`. No other heavy command asked the daemon of these runs for a turn, so no ready setup was ended. A machine whose heavy commands ask without pause ends each ready setup, holds no ready worktree, and makes every creation as kind A or kind B.
- The volume held about 30.4 GiB free, so the keeper's hold, where the free disk less the largest worktree measured would fall under 10 GB, did not apply. It is APFS, on which the copies of kind B and of the ready setups with the include file clone each file.
