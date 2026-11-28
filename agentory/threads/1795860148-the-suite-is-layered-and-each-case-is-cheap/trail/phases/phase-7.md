# Phase 7: 1795860148-the-suite-is-layered-and-each-case-is-cheap

## What this phase found

The phase was built at `1e78419f` in three commits. `cb1a94b1` added `test/stand-ins.ts`, the launcher's wrapper and its folder of git, and moved each place that wrote a stand-in to `standIn`. `b3494850` added the case of `standInFrom`, and `304ccc32` ran the case of a stand-in started by its name alone under `/bin/dash` too. After the read of the range, `3df3d25d` changed three comments and no code: the docstring of `chain-run.ts#ghStandIn` names the held call, the comments of the two `heldGit` say "stand-in" where they said "script", and the opening comment of `fixtures/claude-auth-stand-in/claude` is rewrapped. `accounts.test.ts`, `pull-request.test.ts` and `daemon-word.test.ts` then passed 136 cases in one command (executed). Every other run below, up to *A departure the pull request's run found*, was at `304ccc32`, and that section names the commit and the log of each of its own runs. Every run below used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, with at most three files a command and one command at a time. `<p7>` is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-7`. `<p7>/meta.txt` holds each run of the phase's build, with its command, commit, exit, wall time, the load before and after, and its count of cases, and `<p7>/read.py` reads the times, the census and the two cases of whole run M2 out of each run's reports.

### The frame, judged before the build

The frame holds for *Scope* items 4, 15 and 16, with the departures below. Each is judged against the document named.

- **A link to git alone does not give git its own programs, so the folder holds links to them too.** `frame/design.md` *The launcher's environment* says "A link is enough: git finds its own programs from the binary the link names". That is false for a program of git's that is no part of its binary. Through a link, Xcode's git printed for `--exec-path` the folder `libexec/git-core` beside the link's own folder, and not beside the binary's (executed, `<p7>/linkprobe`). The first run of `test/worktrees.test.ts` with the link alone failed at `git submodule add` with `git: 'submodule' is not a git command` (executed, `<p7>/pass-5.log`). The frame's probe ran `init`, `commit`, `clone --bare`, `push`, `fetch` and `worktree add`, which the binary holds. So `suiteEnvironment` makes `<home>/git/bin`, which holds the link `git` alone and goes first on `PATH`, and links in `<home>/git` each of the folders `etc`, `libexec` and `share` that stands beside the binary's folder, the three folders git finds its programs and shared files in from where it was started. The folder first on `PATH` still holds git alone, which *Scope* item 4 asks. The path is `<home>/git/bin` and not the design's `<home>/bin`, so the links beside it do not stand in the run's folder among the configuration, the template and the wrapper. The design's sentence and its row *The folder `xcrun -f git` names* are the orchestrator's to fold.
- **The wrapper can be read and run and not written.** The design gives the wrapper's text and no mode. A hard link shares its file with the wrapper, so a case that wrote over a stand-in would write every stand-in of the run. One case did: *the Claude adapter's run* "kills a CLI that ignores the signal KILL_AFTER_MS after it, …" had its CLI write its process id to `cli`, the CLI's own path. With the wrapper at mode 0o555 that write failed with `Permission denied` and the case failed on it (executed, `<p7>/pass-2.log`), where a writable wrapper would have passed the case and broken the other files' stand-ins. The case now writes `cli-pid`. The decision is judged against `frame/design.md` *Stand-ins*, its first bullet: a stand-in's run is its own, as a script written whole is.
- **The wrapper's one line also reads a stand-in started by its name alone.** The line is `case $0 in */*) . "$0.body" ;; *) . "./$0.body" ;; esac`. `/bin/sh` on this Mac finds a name with no folder in the folder it runs in, and `/bin/dash` looks for it on `PATH` alone (executed, `<p7>/dashprobe`). The case runs the stand-in under both, so the second branch has a case.
- **`standIn` removes what stood at its path first, and throws where the wrapper named is gone.** The design writes a stand-in whole where no wrapper is named or the volume differs. A wrapper named and missing is the launcher's defect, and writing the stand-in whole would hide it behind a slower run, so only `EXDEV` falls back.
- **`standInFrom(file, script)` makes a stand-in of a `/bin/sh` script the repository holds.** The design says a script under `test/fixtures/` is no new file at a run. That holds for a fixture run where it stands. `accounts.test.ts#authStandIn`, the case of *the Claude adapter's run* "signs an account's folder in and out, …" and the `beforeAll` of `theme-controls.test.ts` each copied `fixtures/claude-auth-stand-in/claude` into a case's folder, and a copy is a newly written executable. `standInFrom` refuses a script whose first line is not `#!/bin/sh`.
- **A `held` answer holds one call, and the watch's case holds both of its calls.** `chain-run.ts#GhAnswer` gains `held`, and `#GhStandIn` gains `release(call)`. A held call notes itself, waits for a release of its kind, takes that release, and then answers as the kind's answer says at that moment. The design has the case hold the first `view` and release it. With the limit of 1 s gone, the first call ended and the second, the read the `readLists` asked for, started at once, so both would answer alike and the case could not tell which read answered the `readLists`. So the case holds the first call and releases it to answer the pull request open with no check, holds the second, sets the checks passed, and releases it. It then expects two calls and the checks passed before `done`, as it did. Its old expectation stands unchanged, and no limit of the daemon counts a stand-in's start in it.
- **The case "stops the chain where gh never ends" keeps its limit of 2 s and changed no line.** Its stand-in is a copy of a world's, which `copyWorld` now makes a hard link. The case took 7.3 s before the phase and after, the two limits and the kill after the signal (executed, `python3 <p7>/read.py two`).

### The places that wrote an executable

The method is contract rule 12's first: each producer of a file that something runs under `apps/desktop/test/`. A file runs where a write gives it an executable mode, a `chmodSync` does, or a copy keeps the mode of an executable. The searches were the frame's `git grep -n -E "0o755|0o700|0o777|chmodSync" -- apps/desktop/test`, `git grep -n -E '#!/' -- apps/desktop/test ':!apps/desktop/test/fixtures'`, `git grep -n -E "chmod|mode: [a-zA-Z]|promises|writeFile\(" -- apps/desktop/test ':!apps/desktop/test/fixtures'` and `git grep -n -E "copyFileSync\(|cpSync\(" -- apps/desktop/test ':!apps/desktop/test/fixtures'`, at `1e78419f`, and each line they printed was read. The two `cpSync` copy the role bundle, which holds no executable (`git ls-files -s apps/desktop/role-bundle`, no mode 100755).

Made by `standIn` or `standInFrom`, at `304ccc32`:

| File | Places |
|---|---|
| `test/chain-run.ts` | `#heldGit`, `#writeGhStandIn` |
| `test/daemon-run.ts` | `#watchedGit`, `#heldGit` |
| `test/repositories.ts` | `#unansweringOrigin`, `#lingeringOrigin` |
| `test/claude-adapter.test.ts` | `#script`; the CLI of "signs an account's folder in and out, …", by `standInFrom` |
| `test/accounts.test.ts` | `#authStandIn`, by `standInFrom` |
| `test/theme-controls.test.ts` | the CLI of the `beforeAll`, by `standInFrom` |
| `test/daemon-word.test.ts` | `#hook`; the two `pre-commit` hooks that hold a commit; the four refusing `pre-commit` hooks; the hook that notes each run's time; `#standInShell`; `#holdingShell` |
| `test/chain-pull-request.test.ts` | the `git` before the real one in "pushes the head the stage checked, …"; the remote's `pre-receive` hook |
| `test/records-place.test.ts` | the five hooks, and the two `git` stand-ins first on `PATH` |
| `test/records-migration.test.ts` | the two refusing hooks |
| `test/worktrees.test.ts` | the `git` of the fetch's prompt; the `git` that never answers; `#makeBranchWith`; the refusing hook of `commitPaths`; `#program` |
| `test/worktree-setup.test.ts` | `#clonedBy` |
| `test/pull-request.test.ts` | the `gh` of `#calling` |
| `test/gate.test.ts` | `#shell` |
| `test/links.test.ts`, `test/paths.test.ts` | the program of `chooseOpener`, the program of `chooseFinder` |
| `test/approval-line.test.ts`, `test/inspection-sheet-view.test.ts` | `#script` |
| `test/role-bundle.test.ts` | the chain command of the hook's case, `#script`, the `script` of the old CLI's case |
| `test/role-session.test.ts` | `script` |
| `test/decisions-and-questions.test.ts` | the login shell of the `beforeAll` |
| `test/terminal-basics.test.ts` | the opener |
| `test/keep-awake.test.ts` | the `caffeinate` stand-in |
| `test/screenshots.test.ts` | the `pre-commit` hook that refuses the parked record |

Not made by `standIn`, each with why:

- `test/suite-environment.test.ts`, the `git` of "leaves PATH as it is, …": nothing runs it. `firstGit` tests it for `X_OK`.
- `test/worlds.test.ts#built`, `names-the-world`: nothing runs it. The cases read its text and its mode, which a world's copy keeps. `#built` now also makes a stand-in, `says-the-world`, which a case runs.
- `test/layers.test.ts`, `test/fixtures/stand-in` of an app folder it builds: it has no executable mode, and nothing runs it.
- `test/pane-chain.test.ts`, the two launchers of mode 0o644: the product's `writePaneChain` and `writeRunner` write over them, and the cases run what the product wrote.
- `test/daemon-client.test.ts#script` and the `chain-stand-in.js` of `daemon-word.test.ts#launching`: each is JavaScript that Node runs as an argument, not an executable.
- `test/screenshots.test.ts`, `GATE_SCRIPT`: the gate's command is `sh scripts/check.sh`, and no chain of the run runs it.
- Each script under `test/fixtures/` that a case runs where it stands: it is a file of the checkout.

The product writes executables at a case's run too: `src/daemon/pane-chain.ts#writePaneChain` and `#writeRunner` write the launcher and the runner each time a daemon of a case writes its pane chain. Those pay the first-run check, and the design's places stand under `apps/desktop/test/` alone, so `gaps.md` *Not done* names them.

### The census of the changed files' cases

The method is the titles of every case, each with its groups, from the JSON report of each file run alone at `1e78419f` against the JSON report of the same file run alone at `304ccc32` (executed, `python3 <p7>/read.py census`). It is contract rule 12's third method: the reports list every case vitest ran.

| File | Before | After | Titles of before that stand after | Gone | New |
|---|---|---|---|---|---|
| `suite-environment.test.ts` | 8 | 10 | 6 | 2, each rewritten | 4 |
| `worlds.test.ts` | 7 | 8 | 7 | 0 | 1 |
| `stand-ins.test.ts` | none | 6 | none | none | 6 |
| each of the other 22 files the phase changed | as after | the same count | each | 0 | 0 |

The other 22 files are `accounts` 55, `approval-line` 7, `chain-pull-request` 17, `claude-adapter` 107, `daemon-word` 53, `decisions-and-questions` 2, `gate` 18, `inspection-sheet-view` 2, `keep-awake` 6, `links` 18, `paths` 36, `pr-check` 27, `pull-request` 28, `records-migration` 13, `records-place` 43, `role-bundle` 23, `role-session` 2, `screenshots` 8, `terminal-basics` 40, `theme-controls` 11, `worktree-setup` 24 and `worktrees` 107. `pr-check.test.ts` changed no line and is counted because the phase changes its `python3`. Every case passed after, except the two of `role-session.test.ts` and one of `screenshots.test.ts`, which were skipped before and after (*What did not run*, below).

The two titles of `suite-environment.test.ts` that changed are rewritten, and each still checks what it checked:

- "puts on macOS the folder of the git `xcrun -f git` names first, …" is now "puts on macOS a folder of the run's own first, which holds one link, `git`, to the git `xcrun -f git` names, …". It still checks `PATH`'s first folder, the one call of `xcrun`, and a `git` that cannot run, and it adds the folder's one entry and the links beside it.
- "gives this run a PATH whose first git is no longer the shim, where xcrun names a git" ended "…, in a first folder that holds that git alone, so the run's `python3` is the one the folders after it give, and a git that finds its own programs" at `304ccc32`. It still checked that the first `git` is not the shim. The pull request's run failed it, and `6fdd0548` rewrote it again as "gives, with the git xcrun names, a PATH whose first git is no longer the shim where the shim was first, …" (*A departure the pull request's run found*, below).

### What each unit that adds behaviour was shown red against

Each new case was first seen red against the code before it. The case of `worlds.test.ts` failed on the link's inode against `worlds.ts` of `1e78419f` (executed, `<p7>/red-worlds.log`). The launcher's cases ran from a copy of `suite-environment.test.ts` that imported `suiteEnvironment` and `writeGitHome` from the launcher of `1e78419f`, under that launcher, and both copies were then removed. That run failed 5 of 10 cases: the two of `PATH`, on the first folder and on its 116 entries, the environment's `toEqual`, and the two of the wrapper, which that launcher does not name (executed, `<p7>/red-suite-environment.log`). Each run of `agentic mutate` below was over the committed file, with `<p7>/t.sh` as `--tests`, and each mutant's failing line was read in `<p7>/t-*.log`.

| Unit | Mutant | Cases | Verdict |
|---|---|---|---|
| `test/stand-ins.ts#standIn` | no link; no removal before it; every link error falls back; the whole script with no mode; the body written otherwise | `stand-ins.test.ts` | 5 red, each on the case of its rule |
| `test/stand-ins.ts#standInFrom` | no refusal of a script that is no `/bin/sh` | `stand-ins.test.ts` | red, on `expected [Function] to throw an error` |
| `scripts/test-in-electron.mjs#suiteEnvironment` | the folder made for any answer of `xcrun`; no links beside the folder; a link made for a folder that does not stand; no `OWLERY_TEST_STAND_IN` | `suite-environment.test.ts`, `stand-ins.test.ts` | 4 red: on the folder made where `PATH` stays, on the links and the run's own `git --exec-path`, on the link to `etc`, and on each stand-in's link |
| `scripts/test-in-electron.mjs#writeStandIn` and `#STAND_IN` | the wrapper writable; the branch for a name with no folder; no wrapper written by `main` | `suite-environment.test.ts`, `stand-ins.test.ts` | 3 red. The branch first survived under `/bin/sh` alone, and `304ccc32` reads it red under `/bin/dash` |
| `scripts/test-in-electron.mjs#writeStandIn`, the one run of the wrapper | the run removed | `suite-environment.test.ts`, `stand-ins.test.ts` | SURVIVED. The run moves the wrapper's own first-run check out of the first stand-in a case runs, which no case can see. The measurement below is what holds it |
| `test/worlds.ts#readWorld`, `#copyWorld` | no link in the copy; a stand-in not told by its device | `worlds.test.ts` | 2 red, on the copy's inode |
| `test/chain-run.ts#writeGhStandIn`, the held call | no wait; no release taken; no held answer taken | `daemon-word.test.ts -t "reads the pull request again after the read under way"` | 3 red, on `before.checks` `none` |
| `src/daemon/daemon.ts#readPullRequest`, the due time kept where a `readLists` came during the read | the due time set at every read | the same case | red, on the wait for the second call, so the rewritten case still checks the daemon's rule |

### The measurement

Each file ran alone, one after the other, its time read from the report of `scripts/test-times.mjs` (executed, `<p7>/before-*.times.json` and `<p7>/after-*.times.json`). The load before the runs at `1e78419f` was 1.47 to 4.62, and before those at `304ccc32` 2.12 to 3.82. Between the two sweeps the machine's own services held the load at 7 to 9 for some minutes, and no measured run fell in that time.

| File | Alone at `1e78419f` | Alone at `304ccc32` |
|---|---|---|
| `claude-adapter.test.ts` | 56.3 s | 6.3 s |
| `daemon-word.test.ts` | 56.8 s | 43.3 s |
| `chain-pull-request.test.ts` | 41.3 s | 32.5 s |
| `worktrees.test.ts` | 40.7 s | 38.2 s |
| `pr-check.test.ts` | 36.0 s | 44.6 s, and 44.9 s again |
| `records-place.test.ts` | 17.6 s | 16.1 s |
| `gate.test.ts` | 14.0 s | 10.5 s |
| `accounts.test.ts` | 13.3 s | 10.3 s |
| `worktree-setup.test.ts` | 7.7 s | 5.7 s |
| `terminal-basics.test.ts`, an `app` file | 73.6 s | 73.7 s |
| the other app files the phase changed | 0.3 to 12.1 s each | within 2 s of before |
| the other `process` files the phase changed | 0.2 to 7.1 s each | 0.0 to 6.8 s |

- **`pr-check.test.ts` takes about 9 s longer, since its `python3` is now the caller's.** On this Mac the first `python3` on the caller's `PATH` is `~/.pyenv/shims/python3`, a script of pyenv's that starts Python 3.12.11. It took 0.09 to 0.10 s to start against 0.01 to 0.03 s for Xcode's Python 3.9.6 (executed, `/usr/bin/time -p python3 -c pass`, three runs each). The file runs the check about 100 times (`trail/phases/phase-4.md`). The cases now run the check under Python 3.12, the minor version `check.yml` sets up.
- **The two cases that failed in M2, alone and beside `claude-adapter.test.ts`.** Each ran alone at `304ccc32`, with `-t` naming it, and passed: "stops the chain where gh never ends" in 7.3 s, and "reads the pull request again after the read under way …" in 0.3 s. Then `claude-adapter.test.ts`, `chain-pull-request.test.ts` and `daemon-word.test.ts` ran in one command, and 177 cases passed, the two at 7.3 s and 0.3 s, with `claude-adapter.test.ts` at 6.4 s (executed, `<p7>/after-together.*`). The same command at `1e78419f` also passed, with the two at 7.3 s and 1.2 s and `claude-adapter.test.ts` at 70.5 s (executed, `<p7>/before-together.*`). So this run of three files did not make the failure of M2, which needed the whole run's load, and only whole run M3 shows the two cases under that load.

### The phase's set

The set of `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* is the files the phase changed, each file that imports a helper the phase changed, and no tree-wide file, since `CLAUDE.md` names none. The phase read "a helper it changed" as the module: each file that imports `test/chain-run.ts`, `test/daemon-run.ts`, `test/worlds.ts` or `test/stand-ins.ts`, and each that calls `repositories.ts#unansweringOrigin` or `#lingeringOrigin`, the two functions of that module it changed (`git grep -l` on each name). Every file ran under the suite that owns it, and none belongs to a suite the *Verified by* cell does not name. Each command ran at `304ccc32` (executed, `<p7>/meta.txt`):

- The cell's first command, `node scripts/test-in-electron.mjs test/stand-ins.test.ts test/worlds.test.ts test/suite-environment.test.ts`: 24 passed, exit 0.
- Each file of the three layers and the app layer that `git diff --name-only 1e78419f 304ccc32 -- apps/desktop/test` prints, and `pr-check.test.ts`, each alone as the measurement ran them: each exit 0.
- `node scripts/test-in-electron.mjs test/chain.test.ts test/chain-gate.test.ts test/chain-inspection.test.ts`: 140 passed. `… test/chain-judgments.test.ts test/chain-command.test.ts test/heavy-run.test.ts`: 60 passed. `… test/inspection-sheet-records.test.ts test/inspection-state.test.ts`: 19 passed.
- `node scripts/test-in-electron.mjs test/daemon.test.ts test/daemon-inbox.test.ts test/daemon-work-items.test.ts`: the first run failed one case, and the second passed 388. The case is *work items* "lists after a restart the work items made before it, in a file the user alone can read" of `daemon-work-items.test.ts`. Its cleanup failed with `ENOTEMPTY, Directory not empty` at the removal of its repository's folder (`test/repositories.ts:74`). The file alone then passed 113. It is the case whose folder phase 3 found half removed at `0b4dfee3`, in a run with no change of this phase, and it starts no stand-in this phase changed: its pane runs `/bin/sh -c`. The phase did not chase it, and `gaps.md` holds it.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-restart.test.ts test/work-item-form.test.ts test/machine-dialog.test.ts`, the app files among them: 32 passed.

The typecheck of every file the phase changed ran with a configuration that names them and `noUnusedLocals` (executed, `tsc -p <p7>/tsconfig.json`, exit 0). Its first run named the imports of `chmodSync`, `copyFileSync` and `writeFileSync` that the moves left unused, and the phase removed them. `records-place.test.ts#write` lost its `mode` argument, which no call gave any more.

### What did not run

- The two cases of `role-session.test.ts` run a real `claude` on the owner's login, and are skipped without `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL`. Their `script` is now a stand-in, and no run here ran it.
- The cases of *the screenshots of the built app* in `screenshots.test.ts` run only with `OWLERY_SCREENSHOTS=1`, which writes the shots. Its hook is now a stand-in, and no run here ran it.
- `standIn`'s fallback for a file on another volume than the wrapper's: no such volume could be made here, and the case of a gone wrapper holds the other side of its condition.

### A departure the pull request's run found

**The case of the run's `PATH` held the launcher's rule only on a Mac whose first git is the shim, so it now gives `suiteEnvironment` a `PATH` it makes for each branch.** Run 46172049317 of `check` for pull request #378, at `1684b940`, failed one case in job `unit (3)`. The case was "gives this run a PATH whose first git is no longer the shim, where xcrun names a git, …", and the failure was `AssertionError: expected [ Array(9) ] to deeply equal [ 'git' ]` (read, `gh run view 46172049317 --job 141062475146 --log-failed`). That is the case's check that `PATH`'s first folder holds `git` alone. Its check before it, that the first git is not `/usr/bin/git`, passed. So the runner's first git stood outside `/usr/bin`, and the launcher rightly left `PATH` as it was: `frame/design.md` *The launcher's environment* says `suiteEnvironment` "changes no `PATH` in the cases where phase 1's launcher changed none". The case read the run's own `PATH` and asserted the launcher's folder whenever `xcrun` names a git, so it held only where the machine's first git is the shim. The launcher has no defect, and `6fdd0548` changed the case alone. The decision is judged against that sentence of the design, which gives the launcher two branches: a case that reads one machine's `PATH` alone checks only the branch that machine takes.

The rewritten case checks what the old one checked, on a `PATH` it makes, with the git `xcrun -f git` names:

- With `/usr/bin:/bin:/usr/sbin:/sbin`, whose first git is the shim, the first git is the link in the run's folder. That folder is first and holds `git` alone, `python3` is the one the folders after it give, and the git a search finds prints for `--exec-path` a folder that holds `git-submodule`.
- With the folder of that git first, as the runner had a git outside `/usr/bin` first at that run, `PATH` stays as it is, `xcrun` is not asked, no folder of git is made, and the git a search finds also finds `git-submodule`.
- The launcher's own run, started by the case with `<a folder of no git>:/usr/bin:/bin:/usr/sbin:/sbin`, whose first git is the shim, gives its Electron that `PATH` behind a first folder whose `git` links to the git `xcrun -f git` names. The case runs `scripts/test-in-electron.mjs` with the run's Electron as Node, and with `ELECTRON_OVERRIDE_DIST_PATH` naming a folder of its own, where a stand-in at the path `require("electron")` gives writes the `PATH` it was given and what that `PATH`'s first folder's `git` links to. So the check holds that `main` hands `xcrunGit` and its own `PATH` to `suiteEnvironment` on any Mac where `xcrun -f git` names a git outside `/usr/bin`, whatever the run's own `PATH`, and it reads no fact of the run's `PATH`. `b3f83d7d` made this third check, after review round 4 found that the check `6fdd0548` wrote, which read the run's `PATH`, held neither call on a `PATH` whose first git is not the shim, as on GitHub's runner at run 46172049317.

Each run below used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, one command at a time. `<fix>` is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/fix-ci`. The `PATH` like the runner's is this Mac's `PATH` with `/Applications/Xcode.app/Contents/Developer/usr/bin` first, whose git is outside `/usr/bin` and finds its own programs.

| Run | Case | `PATH` | Result |
|---|---|---|---|
| `node scripts/test-in-electron.mjs test/suite-environment.test.ts` | the old case, at `1684b940` | this Mac's, the shim's git first | 10 passed, exit 0 (executed, `<fix>/old-own-path.log`) |
| the same | the old case, at `1684b940` | like the runner's | 1 failed and 9 passed, exit 1, on `expected [ '2to3', '2to3-3.9', 'DeRez', …(113) ] to deeply equal [ 'git' ]`, the runner's failure (executed, `<fix>/old-runner-path.log`) |
| the same | the rewritten case, uncommitted, the same text as `6fdd0548` | this Mac's | 10 passed, exit 0 (executed, `<fix>/new-own-path.log`) |
| the same | the rewritten case, uncommitted, the same text as `6fdd0548` | like the runner's | 10 passed, exit 0 (executed, `<fix>/new-runner-path.log`) |

The rewritten case was seen red with one guard of the launcher removed at a time, at `6fdd0548`. One run of `agentic mutate` over `scripts/test-in-electron.mjs` ran each mutant, with `<fix>/t.sh` as `--tests`, which runs the case alone on this Mac's `PATH`. The baseline passed, and 5 mutants of 5 were red (executed, `<fix>/mutate.out`). Each failing line was read in `<fix>/t-1.log` to `<fix>/t-5.log`:

| Mutant | The case's line that failed |
|---|---|
| no folder put first on `PATH` | the first git with the shim first, `expected '/usr/bin/git' to be '/private/var/folders/xc/qk591x7x7zx2g…'`, the link in the run's folder |
| no links beside the folder | the git with the shim first finding `git-submodule`, `expected false to be true` |
| the folder made whatever the first git is | the `PATH` with another git first, its calls of `xcrun` and its folder of git |
| a link to `python3` beside the link to git | the run's folder holding `git` alone |
| `main` handing `() => null` for `xcrunGit` | this run's `PATH` against what `suiteEnvironment` gives the run's `PATH` less the run's folder of git, on this Mac's `PATH`, whose first git is the shim. On a `PATH` whose first git is another, this mutant passed that check (executed, review round 4's *Probes*) |

The typecheck of `test/suite-environment.test.ts` ran with a configuration that names it and `noUnusedLocals` (executed, `tsc --noEmit -p <fix>/tsconfig.json`, exit 0). The rewritten case did not run on GitHub's runner, and `gaps.md` names that run.

The third check of `b3f83d7d` ran in the fix pass of review round 4, at `b3f83d7d`, and its logs are in `<fix-4>`, which is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/fix-4`. `node scripts/test-in-electron.mjs test/suite-environment.test.ts` passed 10 with exit 0 on this Mac's `PATH` (executed, `<fix-4>/new-own-path.log`) and on the `PATH` like the runner's (executed, `<fix-4>/new-runner-path.log`). Those two runs were of the text `b3f83d7d` committed, before the commit. The worktree's `electron` package holds no `path.txt`, so in those runs `require("electron")` gave the stand-in's path as `<its folder>/electron`. At `b3f83d7d` the same command passed 10 with exit 0 once more with a `path.txt` of `Electron.app/Contents/MacOS/Electron` written into the package for that run and removed after it, and with `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's `dist` (executed, `<fix-4>/path-txt.log`). Two runs of `agentic mutate` over `scripts/test-in-electron.mjs`, with `<fix-4>/t.sh` as `--tests`, ran two mutants of `main`, one on each `PATH`. Each run's baseline passed, and 2 mutants of 2 were red (executed, `<fix-4>/mutate-own.out` and `<fix-4>/mutate-runner.out`). Each failed at the third check, `suite-environment.test.ts:123`, in `<fix-4>/t-own-1.log`, `t-own-2.log`, `t-runner-1.log` and `t-runner-2.log`:

| Mutant | What the stand-in for Electron was given, against the `PATH` behind the launcher's folder and the git `xcrun -f git` names |
|---|---|
| `main` handing `() => null` for `xcrunGit` | the case's `PATH` with no folder before it, and no link to read |
| `main` handing `suiteEnvironment` the `PATH` `/usr/bin:/bin:/usr/sbin:/sbin` in place of its own | the launcher's folder before `/usr/bin:/bin:/usr/sbin:/sbin`, without the case's folder of no git |

The typecheck of `test/suite-environment.test.ts` ran again with the same configuration (executed, `tsc --noEmit -p <fix-4>/tsconfig.json`, exit 0). The case took 349 ms on this Mac's `PATH`, since it starts the launcher once as a process. The third check of `b3f83d7d` did not run on GitHub's runner either, and `gaps.md` names that run.
