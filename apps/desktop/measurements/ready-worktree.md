# A ready worktree against a fresh creation, before and after issue #135

**On 2026-12-12 a take of a ready worktree took 28 ms, a fresh creation as today 9.03 s, and a fresh creation whose install folders were copied first 3.86 s, each the median of five runs.** Issue #135 asks the daemon to keep one worktree of a repository set up ahead of the press, so a new work item takes it in place of waiting for its setup. The work goes on past its first phase only where a take is at least 5 s shorter than the faster fresh creation, by more than that creation's spread (`agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/plan.md` *Alternatives considered*, the row of the bar). The faster fresh creation copies the install, and a take saves 3.84 s against it.

## Before the build

The bar fails. The median take, 28 ms, is 3.84 s shorter than the median fresh creation of kind B, 3.86 s, and the bar asks for 5 s. That difference is larger than kind B's spread of 0.15 s, so the second half of the bar holds and the first does not. Kind B is the faster kind, and its worktrees passed both checks below.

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

Text files of the install still named another folder, as `frame/design.md` G6 found of a worktree's install. In each worktree of the take, 82 files named the folder the worktree was installed in before its move, which no longer stood. In each worktree of kind B, 60 files named the clone's top, whose install the copy came from and which still stood. In both, the files that named it were the shims of `.bin` folders, which set `NODE_PATH` by those paths, and `node-pty`'s `build/Makefile`, and in the worktree of the take also pnpm's `node_modules/.pnpm-workspace-state-v1.json`. Neither check reads those paths.

### What the times are made of

- In kind A, the `postinstall` takes most of the setup: 5.1 s to 7.9 s of pnpm's 5.9 s to 8.8 s, most of it the rebuild of `node-pty`. Its length set kind A's spread of 2.8 s. The load before the shortest run, run 3, stood in the middle of the five runs' loads, so the load did not make that run short.
- In kind B, pnpm found the install up to date, and its `postinstall` took under 1.0 s. The copy took 1.73 s to 1.82 s, and the setup's command 1.88 s to 1.97 s, of which the shell's start is about 0.5 s.
- The take is git's two steps. The first take's `worktree unlock` took 54 ms against 11 ms to 14 ms in the others, at the lowest load of the five takes.
- Against kind A alone, the take would save 9.00 s, more than kind A's spread of 2.82 s. Of those 9.00 s, a `.worktreeinclude` that names the install's folders gives 5.17 s with no keeper, and a keeper would add the other 3.84 s.

No run was made again. The 1-minute load rose from 2.63 to 5.29 over the five rounds, and no run's time stands outside its kind's spread in the direction of the load: the shortest kind A run and the longest take ran at loads in the middle and at the bottom of their kinds' loads.

### The limits outside the repository

- The user's one pnpm store was warm in every run but one. With an empty store, kind A took 11.0 s, and pnpm's time less its `postinstall` was 1.9 s, in which it downloaded 329 packages. A slower network, or a registry that answers slowly, lengthens kind A and the empty store's run, and leaves kind B and the take as they are, since kind B's install found nothing to download.
- Kind B's copy ran from a checkout installed at the same commit as the new worktree. Where the main checkout's install was made from another lockfile, pnpm installs the difference after the copy, and kind B lengthens toward kind A.
- The machine runs one heavy command at a time (`frame/design.md` G3), and each install here held that one turn. The disk held 16 GiB to 18 GiB free (`frame/design.md` G4), and it is APFS, on which `cp -c` clones each file, so the copies of kind B wrote little to it.
