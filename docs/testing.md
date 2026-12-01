# How the desktop app's suite is written and run

This document holds how a case of `apps/desktop/test/` is written, what a run of the suite costs and how it is read, and which runs a work item takes. A rule here ends with a `check:` line where a case holds it, and review reads the others. Each layer's budget for one file stands in `apps/desktop/scripts/layers.mjs`, which the suite's configuration `apps/desktop/vitest.config.mts` and its reporter read, and this document does not restate it. What a case of each layer may do stands in *The layers* below. The times of each whole run stand in `apps/desktop/measurements/suite-times.md`.

## The layers

**Each test file names its layer on its first line, and the suite stops before any file runs where a test file names none.** The line is one of `// layer: logic`, `// layer: process`, `// layer: pty` and `// layer: app`. The configuration runs each file in the project of that name, under that layer's guard, and the stop names each file that opens with no such line. A file names the lightest layer its cases need. A file that names a heavier layer fails nothing and runs under a looser budget, which review reads.
check: apps/desktop/test/layers.test.ts

| Layer | A case of it may | Runs | Its guard |
|---|---|---|---|
| `logic` | call code in its own process, and read and write files under a temporary folder | beside the other files of the first three layers | each starter of `node:child_process` throws (`test/process-guard.ts`) |
| `process` | also start git or another process, and build a world | beside the other files of the first three layers | node-pty resolves to `test/pty-guard.ts`, whose `spawn` throws |
| `pty` | also start a `Daemon`, a pane or a pty | beside the other files of the first three layers | `buildApp` and `BuiltApp.start` of `test/built-app.ts` throw |
| `app` | also start the built app | three files at a time, after the other three layers | none |

**Each guard holds in every layer lighter than the first layer whose cases may do what it refuses.** A `logic` file meets the pty guard too, and a file of any layer but `app` meets the check of `test/built-app.ts`. A case that meets a guard fails with a sentence that names the layer its file should name.

**Every layer runs in Electron's Node, through `apps/desktop/scripts/test-in-electron.mjs`, because the daemon ships on it.** A case that passes in another Node can fail in the one a person's daemon runs. vitest's own start took 0.5 s of a 24 s run of one file in Electron's Node on 2026-11-28, so a lighter Node would save under a second a run. A test file run by any other means gets none of the environment the launcher gives, which the sections below name.

**Each built-app file that starts the app launches one of its own.** A built-app file is a test file of the layer `app`. Most built-app files start the app in every run, and some start it only where a variable of their own is set, as the measurements and the screenshots do. One app left open for every file was measured to save less than a second a file, and a reset between files would have to clear everything the app's main process holds, so the files share no app (`apps/desktop/measurements/built-app-launch.md`, measured with `pnpm run measure:launch`).

**The run builds `dist/` once, before the first built-app file, and no case builds it while built-app files run.** Three built-app files run at once, each with an app of its own, so a build beside them rewrites the files a running app loads, and `build.mjs` removes `dist/bundle` before it copies it again. A case whose fact is the build builds into a folder of its own, which `node build.mjs <folder>` names. On 2026-11-29 three files at once passed each trial in which no case rebuilt `dist/`, two of them beside eight busy processes at loads up to 9.5, and the one trial that failed failed at a case whose rebuild was turned off. Issue #118 had seen the link card's case miss with eight at once in a full run (`apps/desktop/measurements/suite-times.md`).

## One world per file

**A file builds each world it starts from once, and each case takes a copy.** A world is the repositories, worktrees, remotes and run folders a case starts from, under one temporary folder. `apps/desktop/test/worlds.ts#world` is called in a file's or a group's body. It builds in a `beforeAll`, so no case's time holds the build, and removes the build in an `afterAll`. Its `copy` copies the folder for a case, writes the copy's folder wherever a file of the world held the world's, and starts no process. On 2026-11-28 a world of one work item took 525 ms and 38 git processes to build, and a copy of it 15 ms and none.
check: apps/desktop/test/worlds.test.ts

**A world holds no function and no loose git object that names its folder, and the copy refuses a world that does.** A function's closure keeps the old folder, and git stores a loose object compressed, so the copy could rewrite the name in neither. The refusal comes at the build, before any case.

**A chain's case starts from the world of its own stage.** `apps/desktop/test/chain-run.ts#stageWorld` builds a world at the stage `built`, `settled`, `gated` or `cleared`, each holding the records the daemon's own chain wrote up to that stage on the fake adapter, and `standing` starts a case's `Daemon` on a copy of the world its option `world` names. A case whose fact is a stage before its own, such as a fix pass's session, a later round or the ledger, starts from `built` and runs that stage. A case whose options no other case of its file shares may build its own world.

## A case that only reads an input is a call

**A case whose fact is how the daemon reads an input calls the reader with that input in the case's process, and its group keeps one case that runs the stage end to end for each arm: the input taken, and the input refused.** An input is a role's answer, a record, an answer of `gh` and the like. One whole chain on the fake adapter started about 205 git processes and took 3.6 s on 2026-11-28, and a call of `src/daemon/chain.ts#roundRecordOf` with a refused answer starts none and still checks the sentence the chain stops with. A case whose fact is that the daemon and git agree keeps git. A case that fed several inputs through several whole chains becomes one call for each input and one case end to end.
check: apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts

## Git in the tests

**The suite's git reads no person's configuration.** The launcher gives vitest `GIT_CONFIG_GLOBAL`, a file it writes for the run with the identity `Owlery Test`, no signing, `main` for a new repository, no maintenance and no automatic `gc`, and `GIT_CONFIG_NOSYSTEM=1`. It also gives `GIT_TEMPLATE_DIR`, a folder that holds the empty folders `hooks` and `info`, the layout git's own template gives, with no sample hook. A person's signing, hooks or aliases then change no case. The launcher removes the run's folder when vitest exits.
check: apps/desktop/test/suite-environment.test.ts

**A repository a case makes holds its identity in its own configuration, written with no process.** `apps/desktop/test/repositories.ts#identify` writes the three keys into the repository's `config` file. A case that hands a command an environment of its own still needs them there, and three `git config` processes cost about 45 ms a repository through Apple's shim.

**On macOS, where the first `git` on `PATH` is `/usr/bin/git`, the run's `PATH` starts with a folder of the run's own that holds git and nothing else.** `/usr/bin/git` is Apple's shim, which took 15.2 ms to start on 2026-11-28 against 4.7 ms for the binary it runs. The launcher makes `git/bin` in the run's folder with one symbolic link, `git`, to the binary `xcrun -f git` names. Git finds its own programs, such as `git submodule`'s, from the folder it was started from, so the launcher also links in `git` each of the folders `etc`, `libexec` and `share` that stands beside the binary's folder. The binary's own folder stays off `PATH`, since it holds Xcode's `python3` and other tools, so every program but git is the caller's: the suite runs the pull request check under the `python3` the caller's `PATH` gives, as the runner does. On any other `PATH` the launcher changes nothing.

## Stand-ins

**A case makes each script it has something run through `apps/desktop/test/stand-ins.ts#standIn`.** A stand-in is a script a case writes for something to run: a login shell, a CLI, a `git` or a `gh` first on `PATH`, or a hook. macOS checks a newly written executable at its first run, one file at a time across the machine, so a script written whole for each case waits behind every other file's new scripts. `standIn` makes the stand-in a hard link to one wrapper the launcher wrote and ran once for the run, and writes the script's text to `<file>.body` beside it, which the wrapper sources. `$0`, the arguments, the environment and the exit code are the stand-in's own, as for a script written whole. A script under `apps/desktop/test/fixtures/` runs where it stands, and `standInFrom` makes a stand-in of one that a case copies. A world's copy makes each stand-in of the world a link to the wrapper again.
check: apps/desktop/test/stand-ins.test.ts apps/desktop/test/worlds.test.ts

**The cost was measured on 2026-11-28, and anyone can read it again.** The first run of a newly written `/bin/sh` script took 387 ms, and its second 4.6 ms. Eight started at once took 2.9 s each, and sixty took 21.7 s together. A hard link to a file already run took 6.8 ms, a copy of one 179 ms, and a hard link to the wrapper, which sources a body beside it, 6.4 ms. Git's start of a new hook paid the same: a commit took 424 ms with a new `pre-commit` hook and 25 ms once the hook was rewritten in place. `claude-adapter.test.ts`, whose cases each run two stand-ins, went from 56.3 s to 6.3 s alone once its stand-ins were links. To read the cost on another Mac or another release of macOS, write a new script and time its first two runs:

```
printf '#!/bin/sh\n:\n' > "$TMPDIR/first-run" && chmod 755 "$TMPDIR/first-run"
/usr/bin/time -p "$TMPDIR/first-run"; /usr/bin/time -p "$TMPDIR/first-run"
```

A first run near the second says the system checks no new executable there. The reporter shows the other change: a release of macOS that comes to check a hard link as a new file puts `claude-adapter.test.ts` back above its budget, with nothing failing.

**No limit of the daemon ends a stand-in before the case has read that it started, unless the limit is the case's fact.** A stand-in's start is no part of what a case checks, and under a whole run's load it took longer than a limit of 1 s. A case that has to hold a call of `gh` gives that call a `held` answer of `apps/desktop/test/chain-run.ts#GhAnswer`, waits for the stand-in's note of the call, and lets it go with `release`. A case whose fact is the limit keeps the limit, as the case of a `gh` that never ends keeps its 2 s.
check: apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts

**A run by any other means than the launcher writes each stand-in whole.** The launcher names the wrapper as `OWLERY_TEST_STAND_IN`. Without it `standIn` writes the script whole, with the mode 0o755, which does the same and pays the first-run check.

## Waits

**A case waits on a state it can read, and a wait that measures time on purpose says why in a comment that opens with "A wait that measures time on purpose".** A wait on a state, such as `apps/desktop/test/chain-run.ts#until` or a wait for a client's message, ends when the state comes, so a slow run waits longer and a fast run no longer than it needs. A fixed wait is right where its fact is that something does not happen within a time, that a limit or an interval passes, or that two messages arrive in an order, and wrong for a state a case can read. On 2026-11-28 the chain's and the daemon's files held no fixed wait of the second kind, and each of their fixed waits carries that comment.

**A wait for something not to arrive is taken once for each claim, at the claim's last read, and where it would travel on one path with a message the case sends after it, the case waits for that message in its place.** A later read that asserts the whole of a list, such as the addresses an opener was handed, fails on one too many from any earlier step, so an earlier read of the same case waits for its count alone. Bytes that the page's handler of a key or a drop sends within that handler, with no timer and no awaited call before the send, reach the pane's process before a key the case sends next, so the case sends one and reads what came before it. A byte a handler sends later than that key passes such a read, so the cut rests on the handler as it is read, and the case's comment names it. On 2026-11-29 `terminal-basics.test.ts` spent 28 s of its 71.6 s alone in such waits, 14 s of it in 28 waits of 500 ms after the opener's list (`apps/desktop/measurements/suite-times.md`).

**A case removes a folder once every process that writes in it has ended, and makes the removal once.** A case that started a daemon closes it before it reads or removes the daemon's folders, the folder `traced` names among them, and the close waits for the git and `gh` the daemon started. The close signals a pane's process and does not wait for it, so a case whose pane writes into a folder waits for that process to be gone before it removes the folder. `apps/desktop/test/remove-folder.ts#removeFolder` lists a folder's paths, removes the folder with one `rmSync`, and where a file came into the folder during the removal it throws, naming each path that stands after the removal and did not stand before it, so the failure names a writer the case did not wait for, and no second try hides it.
check: apps/desktop/test/remove-folder.test.ts

## The budget

**Each layer has a budget for one file, `BUDGET_MS` of `apps/desktop/scripts/layers.mjs`, and every run reports each file past it and blocks nothing.** The reporter `apps/desktop/scripts/test-times.mjs` prints after a run each layer's file count, the sum of its files' times and its longest file, and one line for each file past its layer's budget. It writes the same as JSON to the file `OWLERY_TEST_TIMES` names, and on GitHub it writes the table to the step summary and one warning annotation for each such file. It never changes the run's exit, because a time is not the same twice: a case that took five times as long under load is no defect until a run shows its cause ([docs/roadmap.md *Releases and the tracker*](roadmap.md#releases-and-the-tracker)). A run given `--reporter` on its command line replaces the reporter and prints no report. The orchestrator files an issue for each file a whole run reports past its budget.
check: apps/desktop/test/test-times.test.ts

**A file's budget is read in a whole run, on the machine a person waits for.** That is the gate's run on the owner's Mac, or the file's shard in `check`. A file's time alone is a narrower reading, which a phase uses to compare one file before and after a change, and it meets no budget. In whole run M2 of 2026-11-28 the nine files of the chain and the daemon took 1.0 to 1.6 times their time alone, so a file above about 40 s alone can be reported in a whole run.

**No file is split to pass its budget.** The wall time of the three layers before the built app follows the sum of their files' times: whole run M2 ran 7.5 seconds of files in each of its seconds. A split moves no second of that sum, so a file past its budget is cut where its cases' time stands.

**The targets were set on 2026-11-28 from the measurements before issue #200, and the built-app layer's and one whole verification's on 2026-11-29 from issue #376's.** Each is read from one whole run alone on its machine. A run that reads a figure above its target is a finding the orchestrator routes, not a reason to move the target.

| What | Target |
|---|---|
| The three layers before the built app, on the owner's Mac | 90 s |
| The sum of those layers' file times in that run | 680 s |
| The built-app layer, on the owner's Mac | 90 s |
| One whole verification, `node scripts/gate.mjs`, on the owner's Mac | 300 s, with no case failed |
| `check` for a code change, from its first job's start to its last job's end | 6 min 30 s |
| `check` for a documents-only change | 1 min |

## How a run is measured

**A run that measures runs alone on the machine, with the load read before and after.** Another suite or build beside it lengthens every file, so its times would measure the machine. The orchestrator makes a whole run from the repository's top as `OWLERY_TEST_TIMES=<file> pnpm --filter @owlery/desktop run test`, with `sysctl -n vm.loadavg` before and after, and adds to `apps/desktop/measurements/suite-times.md` its whole time, each layer's span and sum, its slowest files and the load. A file alone is `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, with its time read from the reporter's line.

## The runs of a work item

**A work item runs the whole suite in two places: the broad gate, once, after the review rounds settle, and `check`, at each push to its pull request.** Each whole run costs minutes of the owner's machine, and a whole run anywhere else runs no case that the narrower runs and these two do not. A phase and a fix pass run the files they changed and the files that read what they changed, each under the command of the suite that owns it. An agent runs one built-app file alone while it works on a case of that file, with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. A phase or a fix pass runs the built-app files in one batch at its end only where it changed what the built app is built from, with `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which runs those files three at a time and no other file. No built-app run follows the gate, since the gate ran them. An agent's start of the app sets `OWLERY_BACKGROUND=1` for the reason [docs/architecture.md *Measure before building*](architecture.md#measure-before-building) gives.

**The test files that read given paths are what `node apps/desktop/scripts/tests-reading.mjs <paths>` prints, the command `Tests reading paths` of `agentory/config.json` names, and the prompt of a phase and of a fix pass names those that read the paths changed since the newest building stage ended.** The listing names each test file whose imports reach a path, as vitest's own graph of a run's modules reads them, each test file among the paths, and each test file `scripts/suite-reads.mjs` names as opening a document among them or as running a script among them by its path, and it runs no case. A built-app file reads the built app, which no import names, so its run is the heavy command `test:app`, owed where a path its entry of `Check inputs` selects changed. A phase and a fix pass list the paths they change themselves with the same command before they hand back.
check: apps/desktop/test/tests-reading.test.ts

**A phase and a fix pass run the project's typecheck once, before they hand back.** A type error a phase makes is then found in that phase, where a review round still reads its fix, and not at the broad gate after the rounds. In `apps/desktop` the run is `pnpm run typecheck`, which reads the whole project and writes no file. It is not one of `Heavy commands` of `agentory/config.json`, so it waits for no turn on the machine. The broad gate runs it again as part of `pnpm -r run check`.

**A run of the launcher that can hold a `pty` or built-app file takes the machine's turn before vitest starts, and no agent reads a list of processes before a run.** The turn is the loopback port `apps/desktop/scripts/suite-turn.mjs` names: the launcher that listens on it holds the turn, and the system frees the port when that process ends, however it ended, so no run waits for a holder that is gone. A run that finds the port held says which run holds it, waits, and starts when that run has ended. Those that wait are served in no order. A run whose words select files of the layers `logic` and `process` alone takes no turn, and neither does a launcher that a case of a run starts. Where the port cannot be bound, or a program that is no run of this suite holds it, the run says so and starts at once. The turn is the launcher's own and asks the daemon nothing: a command of `Heavy commands` run through the runner takes the daemon's turn first and the launcher's inside it ([docs/architecture.md *Code runs the order, the orchestrator judges*](architecture.md#code-runs-the-order-the-orchestrator-judges)). On 2026-11-29 and 2026-11-30 two agents each read `ps -axww`, saw no other run, and started a `pty` file beside another worktree's run that had started after the read (issue #474).
check: apps/desktop/test/suite-turn.test.ts

**A phase or a fix pass the daemon runs as a role session leaves to the broad gate each file whose run the sandbox refuses, and names it.** Its commands open no terminal device and read no other process, and bind a Unix socket only in the session's scratch folder, with `TMPDIR` set to it ([docs/architecture.md *Agent adapters*](architecture.md#agent-adapters)). So it runs the files of the layers `logic` and `process` it owes as `TMPDIR='<scratch folder>' node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, and writes each file of the layers `pty` and `app` it owes as a row of `gaps.md` *Not verified*, which the broad gate answers. On 2026-11-29 `test/pty.test.ts` and `test/chain-pull-request.test.ts` failed inside a crafter's sandbox and passed outside it, and `test/hooks.test.ts` and `test/layers.test.ts` passed inside it.

**The broad gate runs the documents' leg first, and the suite only for a change the suite reads.** `node scripts/gate.mjs`, the `Broad gate` of `agentory/config.json`, runs `scripts/documents-check.mjs` and stops where it fails. It then takes as the base the remote-tracking branch, of `origin/main` and each `origin/release/*`, whose merge base with `HEAD` leaves the fewest commits to `HEAD`, and reads the paths that differ from that merge base, with every path `git status` names. Where every path is `CLAUDE.md`, `README.md`, `README.ko.md`, or under `docs/` or `agentory/`, and none is a document the suite reads, it names the base, says the suite did not run, and exits 0. Otherwise it runs `pnpm -r run check`. Where exactly one work item's `routing.md` names HEAD's branch in its one `Branch` row, and the last block of its `trail/gate.md` at HEAD is a run of a commit HEAD holds, the gate reads the change from that commit instead and names that record and commit as its base, so a merge of the base that brought documents alone after the run runs the documents' leg alone, and one that brought code runs the suite. Anywhere else it reads from the nearest base. A stale remote-tracking branch gives an older base and so a larger change, which errs toward the suite, and the fetch [CLAUDE.md](../CLAUDE.md) has the orchestrator make before each step keeps the branches fresh. So a work item that changes documents or records alone, a settle among them, runs the documents' leg alone.
check: apps/desktop/test/repository-gate.test.ts apps/desktop/test/documents-check.test.ts

## `check` on GitHub

**`check` runs the documents' leg for every pull request, the suite in shards beside the built-app files for a code change, and reports one result.** `.github/workflows/check.yml` holds these jobs:

| Job | Runner | Runs | When |
|---|---|---|---|
| `changes` | `ubuntu-latest` | `node scripts/gate.mjs --decide --base origin/<base>`, which prints `documents` or `suite`, and the documents' leg | always |
| `unit`, one job for each shard | `macos-latest` | the install, Python 3.12 for the pull request check's cases, and `pnpm --filter @owlery/desktop run test:unit --shard=<n>/<count>`, with the typecheck before it in the first shard | `changes` printed `suite` |
| `app` | `macos-latest` | the install and `pnpm --filter @owlery/desktop run test:app` | `changes` printed `suite` |
| `check` | `ubuntu-latest` | one step that succeeds where `changes` succeeded, and `unit` and `app` either both succeeded under `suite` or were both skipped under `documents` | always, after the others |

**The shards are vitest's own slices, and no file of the repository stores a duration for them.** vitest sorts the three layers' files by the SHA-1 of each file's path and gives each shard one slice, so each file runs in one shard, and which one is read from the tree alone. The count stands in the matrix of `check.yml`. It was set as the smallest that keeps every shard under the built-app job, and it is the one figure a later change moves. A stored file of durations ages and fails runs on itself, as AgenticSeal#1486 counted. A shard that grows shows in its job's time and in the reporter's step summary.

**Each macOS job is a job of its own, so `rerun-unstarted.yml` reruns a shard or `app` that no runner took, as it reruns any job.** A documents-only pull request needs no macOS runner, and its `check` still reports, so a pull request that waits on `check` never waits on a job that does not run. The suite's jobs run on macOS, the one platform the app is built for.

**A case holds on GitHub's runner as it holds on the owner's Mac: it reads no fact of the machine it runs on that its own fact does not name, and a case that builds or starts processes carries a bound that leaves room for the runner's time.** `check` is the one run on the runner, and it starts once the pull request opens, after the inspection, so a case that holds on the Mac alone sends its work item back to a review round, the broad gate and the inspector. A case whose fact is one machine's environment builds each environment it checks. In release 0.2.2 two of three work items went back that way. A case of `suite-environment.test.ts` read the run's own `PATH`, whose first git on the runner was not Apple's shim (issue #200, run 46172049317), and now builds each `PATH` it checks. The bundle case of `role-bundle.test.ts` made two builds under vitest's default bound of 5 s, which took 373 ms to 470 ms on the owner's Mac and 5306 ms on the runner (issue #376, run 46213275662), and now carries 30 s. Issue #295 was a case of the same kind in release 0.0.5, eight shapes of `gh` in series near a limit of 60 s.

## A document the suite reads

**A case that opens a document of the repository opens it through `apps/desktop/test/own-repository.ts#ownFile`, which throws for a path `scripts/suite-reads.mjs` does not name.** The gate and `check` skip the suite for a change of documents alone, unless the change holds a path of that list. A case that opened another document would let a pull request that changes only that document skip the suite and merge a break, which the next code change's suite would find. `SUITE_READERS` of the same file names the test files that open each of its paths, and `ownFile`, given the calling test file, throws for one it does not name among a path's readers, so the listing of the test files that read given paths reads a list the suite holds in step.
check: apps/desktop/test/repository-gate.test.ts
