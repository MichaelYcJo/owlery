# Phase 1: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

## What this phase found

### The frame, judged before the build

The frame was read at `d82b8f40`. Its coordinates for this phase hold there: the retry of `test/remove-folder.ts`, `traced` at `test/repositories.ts:24-46`, and the eight removals *Scope* item 1 lists. Three statements do not hold, and the build departs from the frame at each.

- **A failed recursive removal leaves more than what came late.** `frame/design.md` *Scope* item 1 says "a recursive removal leaves only what came in after it listed a folder". Under Electron 45.3.3's Node.js 24.22.3 it does not. The probe `test_tmp_rm_leaves.cjs`, under the crafter's scratch, filled a folder with 300 files and three folders of 300 files each, wrote into the middle folder from a second process, and removed the whole folder with one `rmSync`. It threw `ENOTEMPTY` in 10 runs of 10, and each time 32 of the folder's own files, which stood before the removal, were still there beside the late ones (executed). The error's `path` names the top folder, not the folder that could not go (executed, `test_tmp_rm_path.cjs`). So `removeFolder` reads the paths under the folder before its one `rmSync`, and after a failure it names only the paths that stand and did not stand before. The removal is still made once. Judged against `docs/testing.md` *Waits*, "A case waits on a state it can read": the name has to point at the writer, and a list of early files would point at nothing.
- **The list of the shared helpers' removals misses one.** `git grep -n -E 'rmSync\([^)]*recursive'` stops at the first `)`, so it does not print `test/chain-run.ts:537`, where `stageWorld` removes each entry of the run folder after the build's daemon closed. That removal is in the class *Scope* item 1 names and goes through `removeFolder`. A path there can be a file, so `removeFolder` removes a file it is given as one.
- **A second retry of a removal stands outside the frame's class.** `test/daemon-word.test.ts:1090` removes `holdingShell`'s folder with `maxRetries: 10, retryDelay: 50`. Its writer is the stand-in for a pane's shell, whose trap writes `end` 200 ms after the close's signal, and `Daemon#close` kills each pane without waiting for it (`src/daemon/daemon.ts:1021-1025`, read). Neither *Scope* item reaches a pane's process. The rule `frame/design.md` *Rule changes* adds to `docs/testing.md` *Waits*, "makes the removal once", is false of this removal. The build leaves the retry, and `gaps.md` *Not done* names it for the framer's fold.

### Which other removals go through `removeFolder`

`frame/design.md` *Scope* item 1 asks for every other recursive removal under `apps/desktop/test` that removes a folder a daemon wrote into. The list was made by `git grep -n -E 'rm(Sync)?\(.*recursive' -- test`, which printed 101 lines, each read against the files that start a daemon (`git grep -l -F -e 'new Daemon(' -e 'from "./daemon-run"' -e 'from "./chain-run"' -e 'from "./chain-command-run"' …`). A removal goes through `removeFolder` where it runs in a cleanup after the case's daemon closed, and removes a folder the daemon was given, or one a process the daemon starts writes into:

- `test/accounts.test.ts:30`, the folders of the accounts' runs and logins;
- `test/chain-gate.test.ts:48`, the folder the broad gate's stand-in command writes into;
- `test/chain.test.ts:1845`, the folder the gate's command notes its process in;
- `test/daemon.test.ts`, the run folders and roots of the cases at `:418`, `:424`, `:465`, `:1013`, `:2088`, `:2495` and `:2817`;
- `test/gate.test.ts:24`, the folders of the gates' commands.

These stay plain. A removal made inside a case while its daemon runs is the case's fact, such as `daemon-work-items.test.ts:541`. A folder a daemon only reads, such as `chain-command-run.ts:25`'s copy of the bundle, has no writer. So do `chain-pull-request.test.ts:85` and `:348`, `interrupted-turn.ts:31`, whose folder only the case writes, and the discovery cases of `daemon.test.ts:2021-2058`, which start no daemon. The removals of a daemon in a process of its own stay too, each with its grounds in `gaps.md` *Not done*. That list is closed by the method above. A removal written over more than one line would not print, and none was searched for, so that part is a sample.

### The cases, seen red, and the mutations

- The case of `remove-folder.test.ts` that names the late paths was run against the retry before the new removal was written: `node scripts/test-in-electron.mjs test/remove-folder.test.ts` failed at `remove-folder.test.ts:50`, "expected undefined to be an instance of Error", since the old removal threw nothing (executed).
- The case "removes a file it is given as one, and takes a path that is not there as no failure" passes against the old removal, which removed both the same way. It was shown red with each of its two guards removed, by the mutations below.
- `agentic mutate test/remove-folder.ts --replace … --tests "node scripts/test-in-electron.mjs test/remove-folder.test.ts"`, at `0b9c7e7c`, one command each, each `red` (executed):
  - the filter of the paths that stood before, removed: the case named `t0`, `t1` and 29 more paths of the folder's own;
  - `throw error` for a failure other than `ENOTEMPTY` replaced by `return`: "expected undefined to be an instance of Error";
  - "came into it" in the message replaced: the prefix's comparison failed;
  - the walk into a folder removed: "expected 0 to be greater than 0";
  - `ENOTDIR` dropped from the codes a listing takes as nothing: the second case threw `ENOTDIR`;
  - `ENOENT` dropped: the second case threw `ENOENT`.
- The search of the plan's row, from the repository's top level, `git grep -n -e REMOVAL_TRIES -e REMOVAL_PAUSE_MS -- . ':(exclude)agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/'`, printed nothing and exited 1. Against `d82b8f40`, `git show HEAD:apps/desktop/test/remove-folder.ts | grep -c -e REMOVAL_TRIES -e REMOVAL_PAUSE_MS` printed 4 (executed). No keep file goes with the search, since it is to print nothing.

### The runs of the phase

- The unit-layer files that read a changed helper, directly or through `test/chain-command-run.ts`, `test/memory.ts` or `test/launch.ts`, listed by the script `readers.sh` under the crafter's scratch and filtered to those whose first line is not `// layer: app`: `node scripts/test-in-electron.mjs $(cat <list>)` at the tree of `0b9c7e7c` less the second case, 30 files and 1376 cases passed in 126.7 s, load `2.72` before and `14.93` after (executed). `test/remove-folder.test.ts` alone with both cases at `0b9c7e7c`: 3 passed (executed).
- The changed files typechecked with `tsc --noEmit` and the compiler options of `apps/desktop/tsconfig.json`, given on the command line with the files: exit 0 (executed).
- The built-app files that read the changed helpers were not run. `gaps.md` *Not verified* names their run.

### #410's three cases under load, against the close as it stands

The script `under-load.sh` under the crafter's scratch held the machine's lock, started one `yes > /dev/null` for each of the Mac's 10 cores, and ran each case alone 15 times, as `node scripts/test-in-electron.mjs <file> -t '<name>'`, then the removal's case 15 times. The load read `9.63` before the busy processes, `12.89` after 20 s of them, and `39.29` after the last run (executed).

| Case | Runs | Failed | What each failure named |
|---|---|---|---|
| `daemon-work-items.test.ts` *lists after a restart the work items made before it …* | 15 | 1 | No removal failed. Run 15 failed at `daemon-work-items.test.ts:426`: the second daemon's `ready` listed the work item on the branch `owlery/outlives-the-daemon`, `ownsBranch: true`, where the case expects no branch |
| `daemon.test.ts` *idle exit*, *sends in `ready` lists … while a chain runs …* | 15 | 1 | Run 10: `owlery-work-items-IzLGeO was not removed: … ["gh/env-4"]`, the file the stand-in for `gh` writes for its fourth call (`chain-run.ts#writeGhStandIn`) |
| `chain.test.ts` *reads where the worktree stands with one git process …* | 15 | 5 | Runs 4, 6, 8, 11 and 14, each one trace file of `traced`'s folder. Its start event names `git rev-parse --verify --quiet main^{commit}` in runs 4, 8 and 11, and `git for-each-ref … %(ahead-behind:…) refs/heads/owlery/cleared-work refs/heads/main refs/remotes/main` in runs 6 and 14 |
| `remove-folder.test.ts` *throws once where a second process writes …* | 15 | 0 | |

What the runs say about each cause:

- **The traced case** fails at its removal under load, a third of its runs here. Each late file is a read of the daemon, the `rev-parse` of `worktrees.ts#commitNamed` and the `for-each-ref` of `worktrees.ts#readBranches` (read: the argv against `src/daemon/worktrees.ts:1441` and `:334`). That is the cause `frame/design.md` *What each cause is* reads from the tree: the daemon runs while `traced` removes its folder, since the file's `afterEach` closes it later.
- **The idle-exit case** failed once, at the removal of its world, naming the stand-in for `gh`. A call of `gh` came after the daemon's close, which is the pull request watch's turn that `frame/design.md` *What each cause is* reads as the one unawaited writer of that case. Which call it was is not shown: the folder kept only `count` and `env-4`.
- **The restart case** failed no removal in 15 runs, so `frame/questions.md` Q1 has no path from this phase. Its one failure is of another kind: the first daemon made the work item's branch at the case's two commits before its close ended (read, from the diff at `:426`). The daemon makes that branch in `Daemon#branchUp` (`src/daemon/daemon.ts:5579`), a step of `this.changing`, which the close does not await (read). So the branch's making is a writer in the repository's folder that can outlive the first daemon's close, which phase 2's wait for `this.changing` reaches. The case's expectation of no branch is a second matter: whether the first daemon's read of the commits comes before its close is a race of the case itself, and a close that waits for `this.changing` does not decide it. Both are readings, not shown.

The folders the failed runs left were removed after they were read.
