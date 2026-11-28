# Design: 1795860148-the-suite-is-layered-and-each-case-is-cheap

Issue #200. One whole verification of the desktop app takes 13 minutes on the owner's Mac and 14 minutes on GitHub's runner, and one test file takes 391 s of it there. The owner set on 2026-11-28 that this is a design failure and not slow cases to tune. This design states where the time goes, as measured, and what the suite becomes: layers, one world per file, stand-ins whose first run costs nothing, a daemon that asks git less, a budget that a run reports against, fewer whole runs per work item, and a `check` that runs the suite in shards and runs no suite for a change the suite does not read.

## Grounding

The tree as read at `928c7233`. `<scratch>` is `/private/tmp/claude-501/-Users-yc-Documents-GitHub-owlery/74f0a312-3b8c-4449-8ec0-7ef88f3a07cf/scratchpad`, and `<probe>` is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame`. Each probe ran in `<probe>/clone`, a `git clone --no-local` of the worktree at that commit, with nothing else running on the machine (load average 3 to 4).

### Where the time goes

| Fact | Label | Coordinate |
|---|---|---|
| On the runner, run 46122967493, `pnpm -r run check` took 826 s, the install 11 s and `tsc` about 10 s. vitest's wall time was 813 s. The files of the `unit` project sum to 1,056 s and those of the `app` project to 279 s, so the runner ran about two unit files at once and then the app files one at a time | read | `<scratch>/200/ci-measure-1.md`, `<scratch>/200/ci.txt` lines 226 to 230 and 1162 to 1165 |
| On the owner's Mac, alone, the whole suite took 789 s on 2026-11-28: the `unit` project 577 s, of which `chain.test.ts` ran for 575 s, and the `app` project 211 s. The files' times sum to 1,891 s. The run left no process and no temporary folder | read | `<scratch>/200/local-run.json`, `<scratch>/200/local-run-meta.txt`; `ls -ldT "$TMPDIR"owlery-*` holds no folder of 19:08 to 19:21 (executed) |
| 37 of the 60 unit files take under 1 s each and 4.2 s together. The time is in the files that start git | read | `<scratch>/200/local-run.json` |
| One world of `standing()` with one work item costs 525 ms and 38 git processes. A copy of that world with `cpSync` costs 15 ms and no process. One whole chain on the fake adapter, six stages, costs 3,620 ms and about 205 git processes. A `Daemon` that starts, answers `ready` and closes with no work item costs 22 ms and no git process, and one that starts on a standing world with one work item costs 300 ms and 22 git processes | executed | `<probe>/test_tmp_world.test.ts`, `<probe>/world.json`; `<probe>/test_tmp_real_git.test.ts`, `<probe>/real-git.json` |
| So an end-to-end case of `chain.test.ts` spends about one eighth of its time building its world and the rest in the git processes the daemon's own chain starts. The 116 end-to-end cases of that file average 4.7 to 6.5 s in the run | executed and read | the row above; `<scratch>/200/local-run.json` |
| On this Mac `git` is `/usr/bin/git`, Apple's shim. It takes 15.2 ms to start, and the binary it runs, the one `xcrun -f git` prints, takes 4.7 ms. With that binary's folder first on `PATH`, the same world costs 249 ms and the same chain 1,890 ms | executed | `<probe>/test_tmp_git_micro.py`; the timing loop of `/usr/bin/git --version` against `$(xcrun -f git) --version`; `<probe>/real-git.json` |
| The runner's git is `/opt/homebrew/bin/git`, no shim. `chain.test.ts` took 391 s there for the same 116 cases, which is about 14 ms for each git process if a case starts 243 | read, and the 14 ms is an estimate | `<scratch>/200/ci.txt` lines 54 to 57 |
| An empty `GIT_TEMPLATE_DIR` and `maintenance.auto=false` change little here: `git init` 21.0 ms against 20.5 ms, and one `git add` with one `git commit` 42.7 ms against 36.4 ms. `identify()` starts `git config` three times for each repository, about 45 ms through the shim | executed, read | `<probe>/test_tmp_git_micro.py`; `apps/desktop/test/repositories.ts#identify` |
| The fixed waits sum to 3.95 s in `chain.test.ts`, as the issue says | executed | `grep -n "setTimeout(r\(esolve\)\?, [0-9_]*)" apps/desktop/test/chain.test.ts` |
| `daemon.test.ts` holds 440 cases at a median of 0.71 s, and its 44 slowest hold 111 s of 380 s. Its time is spread over the cases that build a repository and a worktree each, and no few cases hold it | read | `<scratch>/200/local-run.json` |
| `pr-check.test.ts` averages 7.2 s a case and `chain-command.test.ts` 4.8 s. Each builds a world and runs a chain before the check or the command it tests. One run of `chain_check.py` on a branch with one commit starts 20 git processes, 4 of them a command it already ran, and takes 509 ms | read, executed | `<scratch>/200/local-run.json`; the run of `chain_check.py --baseline origin/main` in `<probe>/clone` under `GIT_TRACE2_EVENT` |
| The `app` project's 258 cases sum to 178 s. 18 cases over 2 s hold 106 s, and the longest, 21 s, measures a 15-second bound of the app on purpose | read | `<scratch>/200/local-run.json` |

### What the tree holds

| Fact | Label | Coordinate |
|---|---|---|
| node-pty 1.1.0 is built on N-API, and the build installed here starts a pty under the system's Node 22.14.0. The launcher's comment says it cannot load there | executed, read | `node -e "require('node-pty').spawn('/bin/echo', …)"` in `<probe>/clone/apps/desktop`; `apps/desktop/scripts/test-in-electron.mjs` lines 1 and 2 |
| vitest's own start, its transform and its imports, took 0.5 s of a 24.4 s run of one file in Electron's Node | executed | `<probe>/world-run-2.txt`, its `Duration` line |
| vitest 4.1.12 takes `maxWorkers`, `setupFiles`, `alias`, `testTimeout` and `fileParallelism` for each project, takes `reporters` at the root alone, and hands a reporter each file's project and duration at `onTestRunEnd` | read | `apps/desktop/node_modules/vitest/dist/chunks/reporters.d.DtoKVV2s.d.ts` lines 1061, 2626 and 3572 |
| The suite reads four documents of the repository itself. `themes.test.ts` reads `docs/design.md` and `docs/design.ko.md`, and `records-place.test.ts` reads `agentory/config.json` and `agentory/README.md`. So the issue's sentence that a change to `docs/` or `agentory/` is one the suite does not read is false for these four | executed, read | `grep -rn '"\.\.", "\.\.", "\.\."' apps/desktop/test`; `apps/desktop/test/themes.test.ts` lines 22 and 466, `apps/desktop/test/records-place.test.ts` lines 227 to 231 |
| No ruleset and no branch protection of the repository requires a status check on 2026-11-28. Both rulesets hold one rule each, the merge method | executed | `gh api repos/MichaelYcJo/owlery/rulesets/27686857`, `…/27686858`, and `…/branches/main/protection` |
| The documents' leg stands only inside the `Broad gate` string of `agentory/config.json`, after `pnpm -r run check`. `check.yml` runs no part of it | read | `agentory/config.json` line 5, `.github/workflows/check.yml` |
| `rerun-unstarted.mjs` decides on each job by its steps, its runner and its annotations, and names no job | read | `.github/scripts/rerun-unstarted.mjs` lines 1 to 20 |
| 106 `check:` lines of `docs/` name `chain.test.ts` or `daemon.test.ts`, 53 in each language. Every target of every `check:` line of `docs/` is a file that stands | executed | `git grep -c -P '^\s*check: .*\b(chain\|daemon)\.test\.ts' -- docs`; `git grep -h -o -P '^\s*check: \K.*' -- 'docs/*.md' \| tr ' ' '\n' \| LC_ALL=C sort -u \| xargs ls`, exit 0, and exit 1 with a path that does not stand |
| The name `vitest.config.ts` stands on one line of the tree outside the file itself | executed | `git grep -n -F 'vitest.config' -- . ':!agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap'` prints `apps/desktop/measurements/built-app-launch.md:3` alone |
| The daemon of process 41144 is the owner's own app. Its environment holds `npm_lifecycle_event=start` and an `OWLERY_RUN_DIR` under `~/Library/Application Support`, and a test's app has a run folder under the system's temporary folder | executed, read | `ps eww -p 41144`; `apps/desktop/test/built-app.ts#BuiltApp.start` |
| A run that ends leaves no app and no daemon: each built-app file stops both by process id. A run that is killed leaves them, and such a daemon stays while one of its panes lives. The vitest runner and each of its workers are themselves processes named Electron, and the worker of `chain.test.ts` lives for the file's ten minutes. That is the likeliest reading of the Electron process the settle saw for 11 minutes on 2026-11-28, which nobody can open again | read | `apps/desktop/test/built-app.ts#BuiltApp.end`, `apps/desktop/src/daemon/daemon.ts#checkIdle`; `ps -axo etime,command` during the local run |

### What whole run M2 and the reframe's probes found

The tree as read at `17597529`, after phases 1 to 4. `<m2>` is `<scratch>/200/m2.json`, the JSON report of whole run M2, which the orchestrator made at that commit alone on the machine (`<scratch>/200/m2-meta.txt`). `<probe2>` is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame-2`. Each probe ran alone, one at a time, at a load average of 2 to 4, and a probe that ran the repository's code ran in `<probe2>/clone`, a `git clone --no-local` of the worktree at that commit.

| Fact | Label | Coordinate |
|---|---|---|
| M2 took 317 s and exited 1, with 2 cases failed, 2,674 passed and 7 skipped. The three layers before the built app ended 124.8 s after the start, and the built-app files then ran from 127.0 s to the end, their own times summing to 168.2 s | read, executed | `<m2>`, `<scratch>/200/m2.log` lines 810 to 813; `python3 <probe2>/m2read.py m2.json` |
| The three layers' file times sum to 940.4 s in M2: `logic` 4.7 s, `process` 291.6 s and `pty` 644.1 s. That is 7.5 seconds of files for each second of the 124.8 s. The same sum was 1,706.5 s over 576 s at the baseline and 826.2 s over 258 s at M1b. So in M2 the wall time of the three layers is bound by the sum of the files' times, and no longer by the longest file, which ended at 114.0 s | executed | `python3 <probe2>/m2read.py m2.json`, and the same sums over `<scratch>/200/local-run.json` and `<scratch>/200/m1b.json` |
| The `process` and `pty` files past 60 s in M2: `claude-adapter.test.ts` 112.7 s, `chain.test.ts` 87.6 s, `daemon-word.test.ts` 85.1 s and `daemon-inbox.test.ts` 61.5 s. Alone they took 58.3 s, 56.8 s and 52.9 s for the last three (`trail/phases/phase-2.md`, `trail/phases/phase-3.md`). No run of `claude-adapter.test.ts` alone exists | read | `<m2>`; the two phase records' *The measurement* |
| **macOS checks a newly written executable file at its first run, one file at a time across the machine.** The first run of a new `#!/bin/sh` script took 387 ms, and its second run 4.6 ms. With eight started at once, each first run took 2.9 s, and sixty took 21.7 s together, so the checks ran one after the other. The cost belongs to the file and not to its text or its name: a hard link to a file already run took 6.8 ms, a renamed one 6.9 ms, one rewritten in place 6.0 ms, and a copy of one 179 ms. A new script started as `/bin/sh <file>` took 4.6 ms. A hard link to one wrapper already run, which sources a body beside it, took 6.4 ms. Git's start of a new hook paid the same: a commit took 424 ms with a new `pre-commit` and 25 ms once the hook was rewritten in place. The probes do not name the service of macOS that makes the check | executed | `/usr/bin/python3 <probe2>/test_tmp_exec.py` (`<probe2>/exec-1.txt`), `/usr/bin/python3 <probe2>/test_tmp_exec2.py` (`<probe2>/exec-2.txt`) |
| **That check is what makes `claude-adapter.test.ts` slow.** A case of it that runs the adapter writes a stand-in for the login shell and one for the CLI, and the adapter runs each once (`apps/desktop/test/claude-adapter.test.ts#script`, `#fakeShell`; `apps/desktop/src/daemon/adapters/claude.ts` lines 491 and 567). One refresh run of the adapter took 556 to 769 ms on two newly written stand-ins and 12 to 19 ms on two hard links to a wrapper already run. In M2, 49 of the file's 107 cases took 0.69 s or more and held 112.1 s of its 112.7 s. At the baseline 46 took 0.52 s or more and held 58.8 s of 60.6 s. So the file's time is those cases' first runs, and it grew as more files queued for the same check. The runner pays no such check, which its 6.8 s for the file shows. This answers *Q6* of `frame/questions.md` | executed, read | `<probe2>/clone/apps/desktop/test/test_tmp_adapter_stand_in.test.ts`, `<probe2>/adapter-stand-in.json`; `python3 <probe2>/cases.py claude-adapter.test.ts 45` |
| **Both cases that failed in M2 failed on that check, and neither on the product.** `chain-pull-request.test.ts` line 371 read `expected [] to deeply equal [ 'list' ]`: the stage's limit of 2 s ended the stand-in for `gh` before the stand-in had noted its call. `daemon-word.test.ts` line 845 timed out waiting for the first noted call of `gh`, and the lists the client held said `gh pr view did not end within 1 seconds`: the limit of 1 s ended the stand-in before its note. Each stand-in is a script a case or a world's copy had just written (`apps/desktop/test/chain-run.ts#writeGhStandIn`, `apps/desktop/test/worlds.ts#copyWorld`), so its first run waited for the system's check behind the other files' new scripts. The daemon did what its limit says in both. That the wait passed 1 s and 2 s in M2 is read from the failures and the probe's 2.9 s with eight at once, and no run measured it inside M2 | read | `<m2>`, the two cases' `failureMessages`; `apps/desktop/test/chain-pull-request.test.ts` lines 365 to 373, `apps/desktop/test/daemon-word.test.ts` lines 840 to 853, `apps/desktop/test/chain-run.ts` lines 201 to 251 |
| The test files and helpers that write an executable are those `git grep -l -E "0o755\|0o700\|0o777\|chmodSync" -- apps/desktop/test` prints. The search also prints a file that only sets a folder's mode, so phase 7 reads each line it prints | executed | that command at `17597529` |
| The folder `xcrun -f git` names holds 116 entries, `python3`, `pip3`, `make`, `gcc`, `ld` and `lldb` among them. With that folder first on `PATH`, `python3` is Xcode's 3.9.6, and on the owner's own `PATH` it is 3.12.11. A folder that holds one symbolic link named `git` to that binary, first on `PATH`, gives the same git at 4.4 ms a start against 9.0 ms for `/usr/bin/git`, leaves `python3` as the owner's, and ran `init`, `commit`, `clone --bare`, `push`, `fetch` and `worktree add` | executed | `sh <probe2>/test_tmp_gitlink.sh <probe2>` (`<probe2>/gitlink.txt`) |
| One whole chain on the fake adapter, on a world of one work item, starts 178 git processes and takes 1.77 to 1.92 s, of which git's own time is 0.43 to 0.45 s. 53 of the 178 are the reads of where the worktree stands, four processes each time: `rev-parse --verify HEAD^{commit}`, `rev-parse --git-path` of the five markers, `symbolic-ref --quiet HEAD` and `rev-parse --verify --quiet main^{commit}`. 72 name every commit by its full id, and 23 of those repeat a command the chain already ran | executed | `<probe2>/clone/apps/desktop/test/test_tmp_chain_git.test.ts`, `<probe2>/chain-git.json`; `python3 <probe2>/chainread.py <probe2>/chain-git.json` |
| One git process answers what three of those four ask: `git rev-parse` with the five `--git-path` markers, `HEAD^{commit}` and `--symbolic-full-name HEAD` prints the five paths, the head and the branch, and prints `HEAD` for a detached one. It fails whole where `HEAD` names a branch with no commit, where the three commands answer each for itself | executed | `sh <probe2>/test_tmp_stands.sh <probe2>` (`<probe2>/stands.txt`) |
| `Daemon#readBranch` starts four git processes for each work item at each read of the commits: `rev-list --count`, `rev-parse --verify` of the branch, `for-each-ref` of the base's two refs, and `rev-list --left-right --count`. The same function already keeps the commits, the changed files and the inspection of a head, and reads them again only where the head is another commit | read | `apps/desktop/src/daemon/daemon.ts#readBranch`, `apps/desktop/src/daemon/worktrees.ts#newCommits`, `#branchHead`, `#baseRef`, `#baseDistance` |
| `worktrees.ts#basesOf` starts four processes that each read another store: the refs, `HEAD`, the configuration and the remotes | read | `apps/desktop/src/daemon/worktrees.ts#basesOf` |
| vitest 4.1.12 takes `--shard=<index>/<count>`. It sorts the files it would run by the SHA-1 of each one's path from the root and gives a shard one slice of that order, with no time read. For the files of the three layers at `17597529`, three shards hold 333.5 s, 256.8 s and 350.1 s of M2's file times, and two hold 529.8 s and 410.6 s | read, executed | `apps/desktop/node_modules/vitest/dist/chunks/coverage.DM_a_rWm.js` lines 34 to 46 and 79 to 88; `python3 <probe2>/shards.py` |
| `rerun-unstarted.mjs` reads every job of the completed attempt and asks GitHub to rerun each one no runner took, by a request for each job. It names no job | read | `.github/scripts/rerun-unstarted.mjs` lines 94 to 142 |
| AgenticSeal#1486 records that a committed file of durations, which priced the shards there, failed CI as it aged: 5 of 17 red runs failed on its case alone. Issue #376 of this repository is open and holds the built-app layer's time | executed | `gh issue view 1486 -R MichaelYcJo/AgenticSeal`, `gh issue view 376` on 2026-11-28 |

### Policy

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Measure before building*, its last bullet | It is the only rule on how tests run: an agent runs every built-app file at each phase's and each fix pass's end, and the gate runs them again. This work rewrites it (*Scope* item 14) |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph on the broad gate | Only the exit of the `Broad gate` command, run by Owlery's code, counts. So a change that may skip the suite is decided inside that command (*Scope* item 11) |
| `docs/roadmap.md` *Releases and the tracker*, the bullet on a case that fails under load | A timing read under load is no cause until a run shows it. So the budget reports and blocks nothing (*Alternatives considered* in `frame/plan.md`). The two cases that failed in M2 are not retried for the same reason: the probes showed their cause (*What whole run M2 and the reframe's probes found*), and *Scope* items 15 and 16 remove it |
| `docs/architecture.md` *Where Owlery started* and `pr-check/README.md` *Where the files come from* | Owlery follows no release of AgenticSeal. A change to `pr-check/` is Owlery's own (*Scope* item 9) |
| The plugin's `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, as AgenticSeal#1659 left it in 0.41.0 | A phase boundary runs the files the phase changed and the files that read what it changed, under each suite's own command. *Scope* item 13 states what that is here |
| The plugin's `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* | This work item's subject includes the policy root's text: the issue's *Done when: the guidance* is a document, and the `check:` lines follow the files this work splits. So it edits `docs/` in its pull request, as #322's work item did |
| `gh issue view 200 --json comments` | The issue has no comment on 2026-11-28 (executed, and again at the reframe) |
| The owner's word of 2026-11-28, as the orchestrator's spawn of the reframe quotes it: "0.2.2에 같이 넣어" | The daemon's own git work is inside this work item, as product code that changes nothing a person or a client of the daemon sees (*Scope* item 17). Nobody but the orchestrator has opened the conversation that holds the words |
| The owner's question of 2026-11-28 whether Owlery can shard as AgenticSeal did, and the orchestrator's answer that it can, as the same spawn states them | `check` runs the three layers in shards (*Scope* item 12), with no stored durations, which AgenticSeal#1486 records as what turned its CI red |

> **Moved to issue #377 on 2026-11-28, at the owner's word ("ㄴㄴㄴ 이슈단위로").** *Scope* item 17, the words "after phase 8" in item 10, *The daemon's reads of git*, the three rows of *User scenarios* on the daemon's reads, the M4 row and the paragraphs of *The targets* on phase 8 and M4, and the two *Removes* rows on `readBranch` and `standsAt` describe work this item no longer builds. #377 builds it as its own work item. Read them as that issue's starting design, not as this item's scope.

## Scope

### In

1. **Each test file names its layer on its first line, and a guard holds it.** The line is `// layer: logic`, `// layer: process`, `// layer: pty` or `// layer: app`. The suite's configuration puts the file in the project of that name and stops the run, naming the file, where a `.test.ts` file under `apps/desktop/test/` has no such first line. *Data & interfaces* gives what each layer may do, where it runs and its guard.
2. **The configuration is `apps/desktop/vitest.config.mts`.** `apps/desktop/vitest.config.ts` goes. `apps/desktop/package.json` gets no `"type"` key. The sentence of `apps/desktop/measurements/built-app-launch.md` line 3 that names the old file and the import it read names the new file and the layer line.
3. **Every run reports its times against the budget.** A reporter of the suite prints, after a run, each layer's file count, the sum and the longest file, and one line for each file past its layer's file budget. It writes the same as JSON to the file `OWLERY_TEST_TIMES` names, and on GitHub it writes the table to the step summary and one warning annotation for each such file. It never changes the run's exit.
4. **The launcher puts the real git first, and nothing else with it.** On macOS, where the `git` on `PATH` is `/usr/bin/git`, `apps/desktop/scripts/test-in-electron.mjs` puts first on the `PATH` it gives vitest a folder of the run's own that holds one entry: a symbolic link named `git` to the binary `xcrun -f git` prints. Phase 1 put that binary's own folder first, which also put Xcode's `python3` and every other tool of that folder before the person's, and phase 7 replaces it.
5. **The suite's git reads no person's configuration, and a repository's identity costs no process.** The launcher gives vitest `GIT_CONFIG_GLOBAL`, a file it writes for the run with the identity, `commit.gpgsign=false`, `init.defaultBranch=main`, `maintenance.auto=false` and `gc.auto=0`, `GIT_CONFIG_NOSYSTEM=1`, and `GIT_TEMPLATE_DIR`, a folder that holds the empty folders `hooks` and `info`, the layout git's own template gives, with no sample hook. `apps/desktop/test/repositories.ts#identify` writes its three keys into the repository's `config` file itself, because a case that hands a command an environment of its own still needs them there.
6. **A file builds each world once and a case takes a copy.** A helper, `apps/desktop/test/worlds.ts`, builds a world in a `beforeAll`, copies it for a case with no process started, and removes it in an `afterAll`. *Data & interfaces* gives its shape.
7. **The chain's cases stand in five files, each case starts from the world of its own stage, and a case that only checks how an input is read is a call.** *Data & interfaces* gives the files, the stage worlds and the rule. The fixed waits of these files that wait for a state wait on that state.
8. **The daemon's cases stand in four files, and a case that needs a work item takes a copy of one.** The fixed waits of these files that wait for a state wait on that state.
9. **The cases of the pull request check and of the chain command take copies of a cleared world, and one run of the check asks git each read once.** `pr-check/skills/code-review/scripts/chain_check.py#git` keeps each answer for the run.
10. **The times before and after are recorded.** `apps/desktop/measurements/suite-times.md` holds the whole run, each layer and the ten slowest files, with the commands and the load: for the owner's Mac before this work, at whole run M2 and after phase 8, and for the runner before it. The runner's times after it are read from the pull request's own `check` run, which no commit of the branch can hold, and the orchestrator writes them on issue #200.
11. **The broad gate is one command that runs the documents' leg first and the suite only for a change the suite reads.** `scripts/documents-check.mjs` is the documents' leg. `scripts/gate.mjs` runs it, then decides from the changed paths, then runs `pnpm -r run check` or says why it did not. `agentory/config.json`'s `Broad gate` is `node scripts/gate.mjs`. `scripts/suite-reads.mjs` names the documents the suite reads.
12. **`check` runs the three layers in three shards beside the built-app files for a code change and no suite for a documents-only change, and is one result either way.** `.github/workflows/check.yml` holds the jobs *Data & interfaces* gives. Each shard is a job of its own, so `rerun-unstarted.yml` reruns a shard no runner took as it reruns any job. The job `check` succeeds only where every shard and the built-app job succeeded, or where the change is documents alone. No file of the repository stores a duration for the shards.
13. **A work item runs the whole suite twice: the broad gate, once, and `check`, at each push to its pull request.** A phase and a fix pass run the files they changed and the files that read what they changed. The built-app files run in a batch at a phase's end only where the phase changed what the built app loads. No built-app run follows the gate. A documents-only or records-only change runs the documents' leg alone.
14. **The guidance is `docs/testing.md` with `docs/testing.ko.md`, and `CLAUDE.md` points at it.** The last bullet of `docs/architecture.md` *Measure before building*, in both editions, moves there. `README.md` and `README.ko.md` gain the document's row. Each `check:` line of `docs/` that names a file this work splits names, after it, each file that holds a case of its rule.
15. **A stand-in a case writes costs nothing at its first run.** `apps/desktop/test/stand-ins.ts#standIn` makes each `/bin/sh` stand-in as a hard link to one wrapper the launcher made and ran once for the run, with the stand-in's text in a file beside it that the wrapper sources. Each place under `apps/desktop/test/` that writes a script something then runs makes it through `standIn`, and `apps/desktop/test/worlds.ts#copyWorld` makes a world's stand-ins links again in a copy. *Data & interfaces* gives the helper, the launcher's part and the list of places.
16. **No limit of the daemon ends a stand-in before the case has read that it started, unless the limit is the case's fact.** The case of `apps/desktop/test/daemon-word.test.ts` that failed in M2 holds its first call of `gh` until the case releases it, in place of a call that hangs until a limit of 1 s. The case of `apps/desktop/test/chain-pull-request.test.ts` that failed in M2 keeps its limit of 2 s, which is its fact, and item 15 is what holds it. *Data & interfaces* gives both.
17. **The daemon asks git less, and nothing a person or a client of the daemon sees changes.** Two reads of `apps/desktop/src/daemon/` start fewer git processes: the read of each work item's commits, which the daemon makes every `commitPollMs`, and the read of where a worktree stands, which the chain and the chain command make before each stage and each command. *Data & interfaces* gives each read, what it starts before and after, and what holds that its answers are the same.

### Out, and why

- **The other fixed waits of the suite, the shared waiting helper and the run under a second suite's load.** They are #306's, which stays open. This work rewrites the waits of the files it rebuilds.
- **The built-app layer's own time, 211 s here at the baseline and 279 s on the runner.** Its files already share one app each, and no cause was measured beyond the list of its slow cases. Issue #376 holds it, so `check` keeps the layer as one job.
- **`ubuntu-latest` for the layers that start no pty.** No probe can run on that platform from this machine, and a run on GitHub is possible only once the pull request is open. *Q2* of `frame/questions.md` holds it.
- **The real git in the daemon.** It changes which program the product runs on a person's Mac, and *What the daemon could do beyond the issue* names it.
- **The other git reads of the daemon that the phases counted.** `worktrees.ts#basesOf` keeps its four processes: each reads another store, and only its read of `HEAD` could join another, one process of four, in a read that the plan of a new work item and its creation start (`worktrees.ts#planWorktree`, `#createWorktree`). The chain's reads of the records at a head keep one process each: 23 of a chain's 178 processes repeat such a read, and keeping their answers needs a store with a bound in the daemon's memory. *Alternatives considered* in `frame/plan.md` gives both rows.
- **A split of a file to bring it under its budget.** *The targets* says why.
- **AgenticSeal's whole git runner in `pr-check/`.** *Alternatives considered* in `frame/plan.md` gives the reason.
- **A ruleset that requires `check`.** Only the owner can change one. *Q1* holds it.
- **A folder for each layer.** *Alternatives considered* gives the reason.

### The targets

The owner asked that the frame set the figures on the measurements. Each is read from one run, alone on its machine.

| What | Measured before | Whole run M2, after phase 4 | Target |
|---|---|---|---|
| The three layers before the built app, on the owner's Mac | 577 s | 125 s | 90 s |
| The sum of those layers' file times in that run | 1,707 s | 940 s | 680 s |
| The built-app layer, on the owner's Mac | 211 s | 189 s | 210 s, since this work does not cut it |
| One whole verification, `node scripts/gate.mjs`, on the owner's Mac | 789 s, and the typecheck, which was not in that run | 317 s, with 2 cases failed, and the typecheck, which was not in that run | 320 s, with no case failed |
| `check` for a code change, from its first job's start to its last job's end | about 14 min | not run | 6 min 30 s |
| `check` for a documents-only change | 11 to 13 min | not run | 1 min |
| One file of the `logic` layer | none over 1 s | none over 1 s | 5 s |
| One file of the `process` or the `pty` layer | 575 s | 112.7 s | 60 s |
| One file of the `app` layer | 72 s here, 91 s on the runner | 70.4 s | 100 s |

The issue proposed 5 minutes for one whole verification. 320 s is the typecheck and the documents' leg at about 20 s, 90 s and 210 s. Reaching 300 s takes the built-app layer under 190 s, which issue #376 holds. On the runner the built-app leg alone took 279 s before its setup at the baseline, so 6 min 30 s is that leg with its job's start and the two small jobs around it.

**A file's budget is read in a whole run, and the sum is what the wall time follows.** The four files of *What whole run M2 and the reframe's probes found* met 60 s alone, where one was run alone, and missed it in M2, where the other files run beside them. The budget means the time the reporter gives a file in a whole run on the machine that measures: the gate's run on the owner's Mac, or the file's shard in `check`. That is the run a person waits for, and the reporter reads no other. A file's time alone is a narrower measurement: a phase uses it to compare one file before and after a change, and it meets no budget. Three things follow.

- In M2 the nine files of the chain and the daemon took 1.0 to 1.6 times their time alone, and 1.36 times together (552 s against the 407 s of `trail/phases/phase-2.md` and `trail/phases/phase-3.md`). So a file that stands above about 40 s alone can be reported in a whole run. `docs/testing.md` *The budget* says so.
- The wall time of the three layers follows the sum of their files' times and not the longest file, since M2 ran 7.5 seconds of files in each second. So the table holds a target for the sum, 680 s, which is 90 s at that rate, and the reporter already prints each layer's sum.
- No file is split to pass its budget. A split moves no second of the sum, and M1b against M2 shows the sum rising where more files ran beside each other. A file still reported after phase 8 is cut where its cases' time stands, by an issue the orchestrator files, as *The budget* says of any file past it.

Phases 7 and 8 are what bring the two figures down: phase 7 takes the first-run checks out of the files' times, and phase 8 the daemon's repeated git processes. The 90 s and the 680 s are estimates until whole run M4 reads them, and a figure M4 reads above its target is a finding the orchestrator routes, not a reason to move the target.

### What the daemon could do beyond the issue

Owlery is first a tool that makes development convenient, and its daemon sees every work item's gate, records and processes. Each of these changes the product. The owner took the second into this work item on 2026-11-28 (*Scope* item 17), and the others stay out of it.

- **Call the real git.** Every git process the daemon starts on a Mac whose `git` is Apple's shim pays about 10 ms for the shim. A daemon that resolves the binary once would halve its start on a person's repositories, 300 ms against 123 ms for one work item here, and every read of the sidebar.
- **Start fewer git processes.** Taken, as *Scope* item 17 states it: the read of each work item's commits and the read of where a worktree stands. What of the daemon's git stays as it is, and why, is in *Out, and why*.
- **Give the gate's command the base.** The daemon knows each work item's base. With it in the command's environment, any repository's gate could skip what a change does not read, as *Scope* item 11 does for this one.
- **Show where a gate's time went.** The daemon already holds each gate run's start and end in the ledger. It could read a timing file the repository's command writes, as `OWLERY_TEST_TIMES` names here, and show the slowest files on the work item's view and the gate's time across a repository's work items.
- **End what a gate left running.** The daemon starts the gate in a process group of its own, so after the command exits it can name and end the processes still in that group.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A new test file names no layer | Given a `.test.ts` file whose first line is not a layer line, when the suite starts, then it stops and names the file and the four lines it reads | `apps/desktop/test/layers.test.ts`, a case over a folder of its own |
| A case does more than its layer allows | Given a `logic` file whose case starts a process, a `process` file whose case starts a pty, or a file outside `app` that starts the built app, when the case runs, then it fails with the guard's sentence, which names the layer the file should name | `apps/desktop/test/layers.test.ts`, each guard seen red with only it removed |
| A run reports a file past its budget | Given a run whose one file took longer than its layer's file budget, when the run ends, then the report names the file, its time and the budget, the JSON holds the same, and the exit is the run's own | `apps/desktop/test/test-times.test.ts`, over modules it hands the reporter |
| The suite runs the real git on a Mac, and no other tool of its folder | Given a `PATH` whose `git` is `/usr/bin/git`, when the launcher builds vitest's environment, then the first folder of `PATH` holds one entry, `git`, which runs the binary `xcrun -f git` names, and `python3` is the one the caller's `PATH` gives. On any other `PATH` it adds nothing | `apps/desktop/test/suite-environment.test.ts`, its cases of the folder seen red against phase 1's launcher; whole run M3 |
| A stand-in's first run costs no check | Given a stand-in `standIn` made, when something runs it for the first time, then the file is a hard link to the run's wrapper, the run does what the stand-in's text says with `$0` and its arguments as given, and a copy of a world that holds it holds a hard link to the same wrapper with the copy's own folder in its text | `apps/desktop/test/stand-ins.test.ts` and `apps/desktop/test/worlds.test.ts`, by the files' link counts and what each run printed. The time is phase 7's measurement and no case's |
| The two cases that failed in M2 pass beside the other files | Given whole run M3, when it ends, then the case of `chain-pull-request.test.ts` on a `gh` that never ends and the case of `daemon-word.test.ts` on a `readLists` that arrives while `gh` is asked both pass, and the run has no failed case | whole run M3, read by the orchestrator from its JSON report |
| The daemon's read of the branches starts one git process for a repository where nothing moved | Given a daemon with a client and a repository's open work items, each on its branch, when a read of the commits follows one after which no branch and no base moved, then the read of those work items' branches starts one `for-each-ref` in that repository and no `rev-list` and no `rev-parse`, and every client holds the counts it held | a new case in the file of the daemon's that holds the cases of the read of the commits, which counts the processes by `GIT_TRACE2_EVENT` and is seen red against the daemon of `17597529` |
| The daemon's read of the commits answers as before | Given each case of `apps/desktop/test/worktrees.test.ts` and of the daemon's and the chain's files that reads a count, a head, a distance from a base, or a branch or a base that is gone, when phase 8 closes, then the case passes with what it expects unchanged. Given a head or a base that moved between two reads, then the second read gives the counts git gives at that moment | those files' run; new cases of `apps/desktop/test/worktrees.test.ts` for a moved head, a moved base, a remote's base and a branch that is gone, each seen red with the kept answer never dropped; the parity probe of phase 8 |
| The read of where a worktree stands is one process, and each refusal says what it said | Given a worktree on its branch, when the chain or the chain command reads where it stands, then one git process answers the head, the branch and what is under way. Given a detached `HEAD`, a rebase, a merge, a cherry-pick or a revert under way, a `HEAD` on a branch with no commit, or a folder that is gone, then the refusal's sentence is the one of `17597529` | `apps/desktop/test/worktrees.test.ts`: its cases of `whyNoCommit` and `worktreeHead` unchanged, and a new case that counts the processes; `apps/desktop/test/chain-command.test.ts`; the parity probe of phase 8 |
| A case takes a copy of a world | Given a world built once in a file, when a case takes a copy, then the copy holds the same commits, worktrees and remote under its own folder, git reads it clean, and the copy started no process | `apps/desktop/test/worlds.test.ts` |
| A chain case still checks what it checked | Given each case of `chain.test.ts` at `928c7233`, when phase 2 closes, then a case of the same title stands in one of the five files and passes, or the phase record names the case that took its place and what of it each new case holds | the five files' run; `trail/phases/phase-2.md`, one verdict for each case still over 1 s |
| The three layers meet their targets | Given the whole suite after phase 8, when it runs alone on the owner's Mac, then no case fails, no `process` or `pty` file takes over 60 s, the three layers' files sum to 680 s or less, and the three layers end within 90 s. Whole run M2, after phase 4, read 2 failed cases, four files past 60 s, 940 s and 125 s | whole run M4, read by the orchestrator from the file `OWLERY_TEST_TIMES` names and the JSON report |
| A documents-only change runs no suite | Given a branch whose changes since the release branch are `docs/product.md` and a work item's records, when `node scripts/gate.mjs` runs, then the documents' leg runs, the suite does not, and one line names the base and says so. Given a change to `docs/design.md`, `agentory/config.json` or any file outside the documents, then the suite runs | `apps/desktop/test/repository-gate.test.ts`, over temporary repositories |
| `check` succeeds on a documents-only pull request | Given a pull request that changes documents alone, when its checks end, then `check` is a success, and each shard of `unit` and the job `app` were skipped | `unverified` until such a pull request exists: *Q3* |
| `check` is one result over the shards | Given a pull request that changes code, when its checks end, then each file of the three layers ran in one shard and in no other, and `check` is a success only where each shard and `app` succeeded | `unverified` until the work item's own pull request runs: *Q3*, read from each shard's step summary |
| The documents' leg refuses what the old one refused | Given a document with no Korean twin, a twin with another count of headings or of table rows, or the word the leg bans, when `node scripts/documents-check.mjs` runs, then it exits 1 and names the file | `apps/desktop/test/documents-check.test.ts` |
| The old configuration is gone | When phase 1 closes, then no line of the tree names `vitest.config.ts` | phase 1's search in `frame/plan.md` |
| Each `check:` line names a file that stands | When phase 6 closes, then every target of every `check:` line of `docs/` is a file | phase 6's command in `frame/plan.md` |

## Data & interfaces

### The layers

| Layer | What a case of it may do | Runs | Guard |
|---|---|---|---|
| `logic` | call code in its own process, and read and write files under a temporary folder | beside the other files | a setup file of the project makes each starter of `node:child_process` throw |
| `process` | also start git or another process, and build a world | beside the other files | the project resolves `node-pty` to a module whose `spawn` throws |
| `pty` | also start a `Daemon`, a pane or a pty | beside the other files. Phase 3 reads the peak count of open ptys with the nine files of the chain and the daemon side by side, against `sysctl -n kern.tty.ptmx_max`, and sets `maxWorkers` for the project only where the peak passes half of it | `buildApp` and `BuiltApp.start` throw outside `app` |
| `app` | also start the built app | one file at a time, after the other three layers | none |

The guards add up: the `logic` project also resolves `node-pty` to the pty guard, and the check of `test/built-app.ts` throws in every layer but `app`. `apps/desktop/tsconfig.json` sets `allowJs`, since the cases import the scripts of `apps/desktop/scripts/`.

- Every layer runs in Electron's Node, through `apps/desktop/scripts/test-in-electron.mjs`, because the daemon ships on it. The launcher's comment and the head of `check.yml` say so, and no longer that node-pty cannot load elsewhere.
- `apps/desktop/scripts/layers.mjs` holds the four names, each one's file budget in milliseconds, and `layerOf(firstLine)`. The configuration and the reporter both read it. `docs/testing.md` cites it for the file budgets and states none.
- `apps/desktop/package.json`: `test` runs every layer, `test:unit` is `node scripts/test-in-electron.mjs --project logic --project process --project pty`, `test:app` stays, and `check` stays `pnpm run typecheck && pnpm run test`.
- The `process` and `pty` projects keep the 20-second case timeout the `unit` project has, and `logic` takes vitest's default.

### The reporter

`apps/desktop/scripts/test-times.mjs`, named in the configuration's `reporters` beside `default`. The JSON it writes: `{ "wallMs", "layers": { "<layer>": { "files", "sumMs", "longestMs", "longest" } }, "files": [{ "file", "layer", "ms", "budgetMs", "over" }] }`. A run given `--reporter` on its command line replaces both reporters, as vitest does, and prints no report.

### The launcher's environment

`apps/desktop/scripts/test-in-electron.mjs` exports `suiteEnvironment(env, platform, realGit, home)`, which gives the environment vitest starts with, and `writeGitHome(home)`, which writes the configuration and the template folder in `home`, and calls both. `realGit` runs `xcrun -f git` and is called only on `darwin` and only where the first `git` on `PATH` is `/usr/bin/git`. The folder that holds the configuration file and the empty template folder is made for the run under the system's temporary folder and removed when vitest exits.

Phase 7 adds two things to that folder, and `suiteEnvironment` names both:

- **`<home>/bin`, which holds one symbolic link, `git`, to the binary `realGit` gives.** Where `realGit` gives a binary outside `/usr/bin`, `suiteEnvironment` puts `<home>/bin` first on `PATH`, in place of the binary's own folder. It makes no such folder and changes no `PATH` in the cases where phase 1's launcher changed none. A link is enough: git finds its own programs from the binary the link names (*What whole run M2 and the reframe's probes found*, the row on the folder).
- **`<home>/stand-in`, the wrapper, with `<home>/stand-in.body`.** The wrapper's text is `#!/bin/sh` and one line that sources the file named `$0` with `.body` after it. `main` writes both, runs the wrapper once before it starts vitest, so the system's check of a new executable is paid once a run, and gives vitest the wrapper's path as `OWLERY_TEST_STAND_IN`. The folder is under the system's temporary folder, as the cases' folders are, so a hard link from a case's folder to the wrapper is on one volume.

**What phase 7 found, folded by the orchestrator.**
- A link to git alone is not enough. Run through a link, git takes its `--exec-path` from the link's folder, and `git submodule add` failed with "not a git command". So the launcher writes `<home>/git/bin/git` as the link, links beside it whichever of the real prefix's `etc`, `libexec` and `share` exist, and puts `<home>/git/bin` first on `PATH`. The probe that grounded the earlier sentence ran only commands built into the binary.
- Stand-ins:
  - The wrapper is `<home>/stand-in`, mode 0o555, so a case that writes a pid to its stand-in's own path cannot overwrite the run's wrapper.
  - Its one line is `case $0 in */*) . "$0.body" ;; *) . "./$0.body" ;; esac`, and `OWLERY_TEST_STAND_IN` names it.
  - `standInFrom` serves the three fixture copies.
  - A release frees one held call, and the watch case holds both of its calls.
- Measured alone: `claude-adapter.test.ts` 56.3 s → 6.3 s, `daemon-word.test.ts` 56.8 → 43.3 s, `chain-pull-request.test.ts` 41.3 → 32.5 s.
- `pr-check.test.ts` went from 36.0 s to 44.6 s, since the suite's `python3` is now the caller's, a pyenv shim of 3.12.11 that starts in about 0.1 s against Xcode's 3.9.6 at about 0.02 s. It now runs on the runner's Python minor version.
- Product code writes a new executable per case too (`src/daemon/pane-chain.ts#writePaneChain`, `#writeRunner`), so those cases still pay macOS's first-run check.

**What phase 5 found, folded by the orchestrator.**
- The job `app` sets up no Python, since no built-app file runs it. Only `unit` sets up Python 3.12.
- `changes` also sets up Node 22, since the documents' leg reads `Dirent.parentPath`.
- `node scripts/gate.mjs --decide` prints `documents` or `suite`, and writes its reason on stderr. A failed git call ends the gate at 1.
- The documents' leg reports every refusal, searches untracked files under `docs/` too, and refuses a folder that holds no `README.md`.
- By M3's times the three shards hold 252.8 s, 208.6 s and 251.0 s (the largest is 0.355 of the sum), with no stored durations.

### Stand-ins

```ts
// apps/desktop/test/stand-ins.ts
/** Makes at `file` a `/bin/sh` script that does `body`, and gives `file`. */
export function standIn(file: string, body: string): string;
```

- `standIn` makes `file` a hard link to the wrapper `OWLERY_TEST_STAND_IN` names and writes `body` to `<file>.body`. A run of `file` is then a run of the wrapper's file, which the system checked once, and the body is read as text and never executed as a file. `$0`, the arguments, the environment and the exit code are the stand-in's own, as they are for a script written whole.
- Where no wrapper is named, or the link cannot be made because `file` is on another volume, `standIn` writes the script whole at `file`, with the mode a stand-in has today. That stand-in pays the first-run check and does the same thing.
- `apps/desktop/test/worlds.ts#readWorld` notes each file of a world that is a hard link to the wrapper, by the file's device and inode, and `#copyWorld` makes that file in the copy as a hard link to the wrapper, where it copies a file's bytes today. The file's `.body` is a regular file, and a copy rewrites the folder's name in it as in any file that holds the name.
- **The places.** Phase 7 lists each place under `apps/desktop/test/` that writes a file something then runs, from the lines the search of *What whole run M2 and the reframe's probes found* prints, and gives one verdict for each in its record: it is made by `standIn`; it is no `/bin/sh` script, and says in a comment what runs it; or nothing runs it. The helpers the reframe read that are of the first kind: `chain-run.ts#writeGhStandIn` and `#heldGit`, `claude-adapter.test.ts#script`, `daemon-word.test.ts#standInShell`, and each hook a case writes into a repository's `hooks` folder. A script the repository holds under `apps/desktop/test/fixtures/` is no new file at a run and stays as it is.
- **The first call of `gh` that a case holds.** `chain-run.ts#GhAnswer` gains `held`: the stand-in notes its call, then waits until the case releases that answer, and then answers as the answer's other fields say. `daemon-word.test.ts`, the case "reads the pull request again after the read under way where a `readLists` arrives while gh is asked", gives its first `view` a held answer in place of `hangs` and of `githubLimitMs: 1000`. It waits for the note with its give-up of 5 s, sends its `readLists`, and releases the call. No limit of the daemon then counts the stand-in's start, and the case still shows that the read under way did not answer the `readLists`: `gh` is called a second time. A case whose fact is the limit itself keeps the limit: `chain-pull-request.test.ts`, "stops the chain where gh never ends", keeps its 2 s, and its stand-in now starts in milliseconds.

### A world

```ts
// apps/desktop/test/worlds.ts
export function world<T extends { base: string }>(build: () => T | Promise<T>): { copy(cleanups: Cleanups): Promise<T> };
```

- `world` is called in a file's or a `describe`'s body. It builds in a `beforeAll`, so no case's time holds the build, and removes the build in an `afterAll`.
- `copy` copies the folder `base` to a new temporary folder, writes the new path wherever a file of the copy holds the old one, and gives `T` with the new path in each string that held the old one. It starts no process. Which files hold the path is read from the built world, not listed.
- `apps/desktop/test/chain-run.ts#standing` keeps its name and what it returns. It takes a copy of the world its options name and starts its `Daemon` on it. A case whose options no other case of its file shares may still build.
- The chain's stage worlds: `built` is a branch with one commit, which `standing` builds today. `settled` also holds the records of rounds with no finding open. `gated` also holds the gate's record. `cleared` also holds a cleared inspection. Each is the records the daemon's own chain wrote, run once in the file's `beforeAll` on the fake adapter.

**What phase 2 found, folded by the orchestrator.**
- `standing` takes a world through a `world` option and throws where a case also passes a build option. `apart` repositories stand inside the world's folder. `stageWorld` stops its own build's chain at its stage, then resets the run folder. `worlds.ts` rewrites the folder's unique name, and refuses a value that holds a function or a loose git object that holds the name.
- A case whose fact is the stages before it, such as a fix pass's session, a later round or the ledger, keeps those stages. This narrows *Scope* item 7's "each case".
- None of the ten fixed waits of the chain's files waits for a state. Each waits for something not to happen, or for a limit to pass, so each stays, with a comment.
- The daemon's close waits for its reads of git under way (`4ce7d630`). A case's cleanup removed the repository while a read still ran, and Node reported the missing folder as `spawn git ENOENT`.
- **The stage worlds alone do not reach the targets.** The five chain files sum to 205 s run alone, against 224 s for `chain.test.ts` alone after phase 1. A case on a stage world still starts a daemon and a client, and the chain's start and its stage read the records through git, at 1.2 to 1.9 s a case. Phase 2 read that cost as the daemon's own git work. The reframe's trace of one whole chain reads git's own time at about a quarter of the chain's (*What whole run M2 and the reframe's probes found*), and a case that reaches a stand-in a copy just wrote also pays that stand-in's first run. *Scope* item 17 cuts the first and item 15 the second.

### The chain's and the daemon's files

| File | Layer | Holds, by the `describe` titles of `928c7233` |
|---|---|---|
| `chain.test.ts` | `pty` | the thirteen groups before `a work item's chain`, and of that group its own cases, `a stage that fails or is stopped`, `a start that is refused` and `a chain that starts again from the records` |
| `chain-judgments.test.ts` | `pty` | `a round whose record the check would refuse`, `a fix pass held to its record`, `the orchestrator's judgments` |
| `chain-gate.test.ts` | `pty` | `the broad gate of a work item's chain` |
| `chain-inspection.test.ts` | `pty` | `the inspection of a work item's chain` |
| `chain-pull-request.test.ts` | `pty` | `the pull request stage of a work item's chain` |
| `daemon.test.ts` | `pty` | `the daemon's local server`, `sessions`, `agent events`, `headless sessions`, `the agent's notice`, `idle exit`, `the daemon's log of how a daemon ended`, `OutputBuffer`, `discovery`, `keeping the Mac awake`, `the caps on the machine` |
| `daemon-work-items.test.ts` | `pty` | `work items`, `the setup of a new worktree`, `the fetch of a base`, `repositories`, `the records place of a repository`, `what a person sets on a work item` |
| `daemon-inbox.test.ts` | `pty` | `the inbox`, `the decisions made without asking`, `the questions a work item is parked with`, `what a work item's records say of its chain`, `the inspection a work item's head holds`, `the stage a pane's session runs`, `the records of the back of an inspection`, `the last look` |
| `daemon-word.test.ts` | `pty` | `the commit of a person's word`, `the watch of an open pull request`, `a Claude Code pane and the owl chain` |

All stand in `apps/desktop/test/`. A helper two of them share moves to `chain-run.ts` or to a new `daemon-run.ts`.

**A case is rewritten, never dropped.** A case whose fact is how the daemon reads an input, such as a role's answer, a record or an answer of `gh`, calls the reader with that input in the process, and its group keeps one case that runs the stage end to end for each arm: the input taken, and the input refused. A case whose fact is that the daemon and git agree keeps git. A case that fed several inputs through several whole chains becomes one call for each input and one end-to-end case. The phase record gives one verdict for each case that still takes over 1 s alone: it became calls, it starts from a stage world, or it kept its whole chain, and why.

**What phase 3 found, folded by the orchestrator.**
- The daemon's cases are bound by waits, not by git. One traced run of `daemon.test.ts` (212 s) started 14,266 git processes, with git's own time at 41 s (19%). The 43 cases of 1 s or more hold 86 s and only 7.5 s of git. Their time is deliberate waits, hooks and process lifetimes. So the note above, that the cost per case is the daemon's own git work, holds for the chain's files and not the daemon's.
- None of the 108 fixed waits of the daemon's files, `setTimeout` and each group's `pause(N)` together, waits for a state a case can read. Each stays, with a comment.
- *Scope* item 8's copy of a world holds for `daemonWithWorkItem` and `daemonWithoutBranch`. `withWorkItems`, the groups' `withWorkItem` and their local `repository()` still build per case, since each case names its own titles and several set the clock. Builds are about 9% of the git.
- `runFolderWithWorkItem` now stands in `apps/desktop/test/daemon-run.ts`.
- The `pty` layer: the peak was 9 open ptys with the nine chain and daemon files side by side, against `ptmx_max` 511, so no worker bound is set.
- The baseline of phase 3's measurement is `daemon.test.ts` alone at `feccd409`, after phase 2 (212.3 s). No run after phase 1 alone exists.
- The daemon's most counted git calls, which *The daemon's reads of git* and *Out, and why* now divide between what phase 8 cuts and what stays: 1,386 `for-each-ref … refs/heads/main` (`worktrees.ts#baseRef`, through `#baseDistance`), 866 `symbolic-ref HEAD`, 1,373 `rev-parse`, 475 `remote` and 443 `config --get init.defaultBranch` (`worktrees.ts#basesOf`, 4 processes a call), 434 `worktree add` and 276 `rev-list HEAD`. `Daemon#readBranch` starts 4 processes per work item at each commit read.

### The check's git

`pr-check/skills/code-review/scripts/chain_check.py#git` answers a call whose `root` and arguments it already answered in this run from that answer. `main` starts each run with none. The check writes nothing git reads, so an answer given again is the answer git would give.

### The daemon's reads of git

Phase 8 changes two reads under `apps/desktop/src/daemon/`. Each cut is one of two kinds, and no other kind is made: one git process that answers what several answered, or an answer kept for the commit ids that determine it.

**The read of the work items' branches.** `Daemon#readCommits` reads each open work item's branch through `Daemon#readBranch`, at every `commitPollMs` while a client is connected, and `Daemon#readBranchNow` reads one.

| | At `17597529` | After phase 8 |
|---|---|---|
| The branch's head and the base's ref | `worktrees.ts#branchHead`, one `rev-parse` for each work item, and `#baseRef`, one `for-each-ref` for each | `worktrees.ts#refsOf(repo, refs)`, one `for-each-ref` for a repository, which names the branch ref and the base's local and remote refs of each of its open work items and prints each ref's name, the ref it names where it names one, and its commit. `baseRef`'s rule is applied to its lines as it is today: the local branch first, a ref that names another ref is no base, and each line's ref is compared whole |
| The count of new commits | `#newCommits`, one `rev-list --count` at each read | asked where the work item's base commit or its head is another commit than at the read its kept count came from, or where no count is kept |
| The distance from the base | `#baseDistance`, one `rev-list --left-right --count` at each read | asked where the base ref's commit or the head is another commit than at the read its kept distance came from, or where none is kept |
| A work item with no branch yet | `#headCounts` and `#headStands`, in the worktree | the worktree's head and branch from the one process of the read below, and its count kept as above |

- The daemon keeps the count and the distance where it keeps them today, `Daemon#commitCounts` and `Daemon#aheadCounts`, each beside the commit ids it was read at. An answer git refused, which is `null`, is never kept, so the next read asks again.
- The premise is the one `Daemon#readBranch` already rests on for the commits, the changed files and the inspection of a head, which it reads once for a head: what git says of two commits named by their ids does not change while the repository holds them. A count is asked again at any moved id, so a base that moves by itself still moves the distance at the next read, which is what the function's comment says the read at every poll is for.
- The one case where a kept answer could differ from git's: an object of a kept pair leaves the repository while both ids stay where they were, as a prune of a base commit the branch no longer holds would do. The read then shows the last count until the head or the base moves or the daemon starts again, where git would refuse. The docstring of `Daemon#readBranch` states this.
- `#newCommits`, `#branchHead`, `#baseRef` and `#baseDistance` keep their signatures and what they return, for their other callers and their cases.

**The read of where a worktree stands.** The chain reads it before each stage and each record's commit, and the chain command at each command: `worktrees.ts#whyNoCommit`, which starts `rev-parse --git-path` of the five markers and `symbolic-ref --quiet HEAD`, then `#worktreeHead`, and for a base's name `#commitNamed`.

- `worktrees.ts#standsAt(worktree, base?)` answers them from one process: `git rev-parse` with the five `--git-path` markers, `HEAD^{commit}`, the base's name with `^{commit}` where one is given, and `--symbolic-full-name HEAD`. It gives the head, the branch `HEAD` names or none for a detached one, what is under way, and the base's commit.
- Where that one process fails, `standsAt` asks the commands of `17597529`, each for itself, so a `HEAD` on a branch with no commit, a base's name that names nothing and a folder that is gone each give the answer and the sentence they give today.
- `whyNoCommit`, `worktreeHead` and `commitNamed` keep their signatures. A caller that asks two of them of one worktree in one step takes both from one `standsAt`. The callers the reframe read: the chain's start and its turn in `daemon.ts`, each a `whyNoCommit` that a `worktreeHead` follows, and `chain-command.ts#here` with the command `migrate` beside it, each of which asks `symbolic-ref` itself, then `whyNoCommit`, which asks it again, then `worktreeHead`. Phase 8 lists each caller it changed in its record.

**What holds that nothing a person or a client sees changes.**

- No case's expectation of what the daemon, the chain or the chain command does, sends or says changes in phase 8. A case that names the git command a read starts, in a stand-in's condition such as `heldGit`'s or in a count such as `watchedGit`'s, names the command the read now starts, and the phase record lists each such case with what it held before and after.
- A parity probe, as phase 4 made for the check: in a copy of `worktrees.test.ts` and of `chain-command.test.ts`, each call of a changed reader also calls the reader of `17597529`, on the same repository at the same moment, and the two answers are compared. The probe is shown to fail with one sentence of the old reader changed, and is then removed.
- New cases pin the count of processes, by `GIT_TRACE2_EVENT`, each seen red against `17597529`, and the cases of a moved head, a moved base and a branch that is gone are each seen red with the kept answer never dropped (*User scenarios & acceptance*).
- The measure of the cut is the count of git processes one whole chain starts, 178 at `17597529`, and the processes the four daemon files and `chain-command.test.ts` start, as phases 3 and 4 counted them.

### The gate, the documents' leg and `check`

- `scripts/documents-check.mjs`: for `README.md` and each `docs/*.md` that is no `.ko.md`, the twin stands and holds the same count of lines that open with `#` and of lines that open with `|`. No file under `docs/`, nor `README.md`, nor `README.ko.md` holds `도장`. It exits 0, or 1 with one line for each refusal. It needs Node alone.
- `scripts/suite-reads.mjs` exports `SUITE_READS`, the four paths of *Grounding*. `themes.test.ts` and `records-place.test.ts` take those paths from it, through `apps/desktop/test/own-repository.ts#ownFile`, which throws for a path the list does not hold.
- `scripts/gate.mjs`, with no argument: it runs the documents' leg and exits with its code where that is not 0. It then takes as the base the remote-tracking branch, of `origin/main` and each `origin/release/*`, whose merge base with `HEAD` leaves the fewest commits to `HEAD`. The change is the paths that differ between that merge base and `HEAD`, with every path `git status --porcelain` names. Where the change is not empty and every path of it is `CLAUDE.md`, `README.md`, `README.ko.md`, or under `docs/` or `agentory/`, and none is in `SUITE_READS`, it prints one line with the base's ref, its commit and the count of paths, says the suite did not run, and exits 0. In every other case, a repository with no such branch among them, it runs `pnpm -r run check` and exits with its code. A stale remote-tracking branch gives an older base and so a larger change, which errs toward the suite.
- `scripts/gate.mjs --decide --base <ref>` prints `documents` or `suite` by the same rule against that ref, and runs nothing.
- `.github/workflows/check.yml`:

| Job | Runner | Runs | When |
|---|---|---|---|
| `changes` | `ubuntu-latest` | the checkout with the whole history, `node scripts/gate.mjs --decide --base origin/<base>` into an output, and `node scripts/documents-check.mjs` | always |
| `unit`, one job for each shard of its matrix, `shard: [1, 2, 3]` with `fail-fast: false` | `macos-latest` | the install, `pnpm --filter @owlery/desktop run test:unit --shard=<shard>/3`, and in shard 1 alone `pnpm --filter @owlery/desktop run typecheck` before it | `changes` printed `suite` |
| `app` | `macos-latest` | the install, `pnpm --filter @owlery/desktop run test:app` | `changes` printed `suite` |
| `check` | `ubuntu-latest` | one step that fails unless `changes` succeeded and each of `unit` and `app` either succeeded or was skipped while `changes` printed `documents` | always, after the others |

Each macOS job sets up Python 3.12, as the one job does today.

- **The shards.** vitest gives a shard one slice of the three layers' files in the order of the SHA-1 of their paths, so each file runs in one shard, and which shard is read from the tree alone. The count is three, the smallest at which every shard stays under the built-app job's 279 s even if the runner's sum for the three layers did not fall below the 1,056 s of its baseline. The largest of three shards holds 0.37 of M2's sum, which is about 195 s of the runner's at its two files at once. The larger of two shards holds 0.56, about 297 s. `fail-fast: false` lets every shard report its own failures in one run.
- **One result.** The step of `check` reads `needs.unit.result`, taken as `success` only where each job of the matrix succeeded. Nobody opened GitHub's page on a matrix job's result at the reframe, so *Q3* reads it at the pull request's first run.
- **A shard no runner took.** `rerun-unstarted.mjs` decides on each job of an attempt and names none, so it reruns a shard as it reruns any job, and this work changes neither it nor `rerun-unstarted.yml`. *Q7* of `frame/questions.md` holds what GitHub answers where two jobs of one attempt are rerun.
- **No stored durations.** The shards are sized once, here, from M2's file times: three shards hold 333.5 s, 256.8 s and 350.1 s of them. No file keeps those figures for a run to read. A shard that grows shows in its job's time and in the reporter's step summary, and the count in `check.yml` is what a later change moves.
- `apps/desktop/package.json` keeps `test:unit` as it is. The gate on the owner's Mac runs no shard.

### `docs/testing.md`

Its sections, each a rule in one bold sentence with its grounds, and a `check:` line where a case holds it: *The layers*, with the table above. *One world per file*. *Git in the tests*. *Stand-ins*: a case makes a script it has something run through `stand-ins.ts#standIn`, because macOS checks a newly written executable at its first run, one at a time across the machine, and no limit of the daemon that is not the case's fact may end a stand-in before the case read that it started. The section gives the measurement of 2026-11-28 and how to read it again: the first run of a newly written script against its second. *Waits*: a case waits on a state it can read, and a wait that measures time on purpose says why in a comment. *The budget*: the targets table of this design with its dates, the reporter, that it reports and blocks nothing, and that a file's budget is read in a whole run, with what follows from that as *The targets* gives it. *The runs of a work item*: *Scope* item 13, with which command answers the built-app files, and that `check` runs the three layers in shards whose count stands in `check.yml` and which no stored duration sizes. *How a run is measured*: alone on the machine, with the load before and after, `OWLERY_TEST_TIMES`, and `apps/desktop/measurements/suite-times.md`. *A document the suite reads*: `scripts/suite-reads.mjs`. `docs/testing.ko.md` holds the same count of headings and of table rows.

`CLAUDE.md` *Where the other rules stand*: the bullet on the built-app files points at `docs/testing.md`, and says it holds how a case is written and which runs a work item takes.

## Rule changes

- nothing
  why: this work item's subject includes the policy root's own text, so it writes each rule it changes into `docs/` in its pull request, as *Scope* item 14 states. The `check:` lines name files this work splits, and a line left for the settle would name the wrong file until then. *Scope* item 17 changes how the daemon reads git and no rule: the rules of `docs/architecture.md` that say what the daemon reads from git, the one that opens "Whether an inspection is cleared is read from the branch's head commit alone" among them, say what is read and at which commit. No line of `docs/architecture.md`, `docs/product.md`, `docs/roadmap.md`, `docs/iadd.md` or `CLAUDE.md` names a git process or one of the four commands the reads start (executed at `17597529`: `git grep -n -i "git process\|rev-parse\|for-each-ref\|rev-list\|symbolic-ref"` over those files prints nothing).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The configuration file, with the regular expression that told a built-app file by its import and the `unit` project | `apps/desktop/vitest.config.ts` | `apps/desktop/vitest.config.mts` and the layer line. The `app` project keeps what the expression was for: the built-app files run one at a time after the rest (#118) |
| The three `git config` processes for each repository a case makes | `apps/desktop/test/repositories.ts#identify` | The same three keys, written into the file |
| The world built anew in each case | `apps/desktop/test/chain-run.ts#standing`, `apps/desktop/test/daemon-run.ts#daemonWithWorkItem` and `#daemonWithoutBranch`, the builders of `apps/desktop/test/pr-check.test.ts`, and `apps/desktop/test/chain-command-run.ts#commandOn` | `apps/desktop/test/worlds.ts`: built once in a file, copied for a case. The builders `gaps.md` *Not done* names still build in each case, with the grounds there |
| The cases of the chain and the daemon as two files | `apps/desktop/test/chain.test.ts`, `apps/desktop/test/daemon.test.ts` | The nine files of *Data & interfaces*. No case goes |
| The second read of an answer git already gave in one run of the check | `pr-check/skills/code-review/scripts/chain_check.py#git`, `#is_ancestor` | The answer kept for the run (*The check's git*) |
| The folder of Xcode's tools first on the suite's `PATH`, which phase 1 put there | `apps/desktop/scripts/test-in-electron.mjs#suiteEnvironment` | The run's own folder that holds `git` alone (*The launcher's environment*) |
| A newly written executable for each stand-in | `apps/desktop/test/chain-run.ts#writeGhStandIn` and `#heldGit`, `apps/desktop/test/claude-adapter.test.ts#script`, `apps/desktop/test/daemon-word.test.ts#standInShell`, and the other places phase 7's record lists | `apps/desktop/test/stand-ins.ts#standIn`: a hard link to the run's wrapper, and the text beside it |
| The call of `gh` that hangs until a limit of 1 s, in a case whose fact is no limit | `apps/desktop/test/daemon-word.test.ts`, the case "reads the pull request again after the read under way where a `readLists` arrives while gh is asked" | A call the case holds and releases (*Stand-ins*) |
| Three of the four git processes of each read of a work item's branch, where no commit moved | `apps/desktop/src/daemon/daemon.ts#readBranch` | One `for-each-ref` for a repository, and a count kept for its commit ids (*The daemon's reads of git*) |
| The separate processes for a worktree's head, its branch and what is under way in it, and the second `symbolic-ref` of one command | `apps/desktop/src/daemon/worktrees.ts#whyNoCommit`, `#worktreeHead`; `apps/desktop/src/daemon/chain-command.ts#here` | `apps/desktop/src/daemon/worktrees.ts#standsAt` |
| The sentence that node-pty cannot load in the system's Node | `apps/desktop/scripts/test-in-electron.mjs` lines 1 and 2, and the head of `.github/workflows/check.yml` | The reason that holds: the daemon ships on Electron's Node |
| The documents' leg written inside a JSON string | `agentory/config.json`, `Broad gate` | `scripts/documents-check.mjs`, which the gate and `check` both run |
| The one job that runs `pnpm -r run check` for every pull request | `.github/workflows/check.yml`, job `check` | The jobs of *The gate, the documents' leg and `check`*. `check` stays the name of the job that reports |
| The rule that every built-app file runs at each phase's and each fix pass's end, and the sentence that tells such a file by its import | `docs/architecture.md` *Measure before building*, last bullet, and `docs/architecture.ko.md` | `docs/testing.md` *The runs of a work item* and *The layers* |
| The comments that name the `unit` project | `apps/desktop/src/renderer/press.ts`, `apps/desktop/src/renderer/refresh.ts` | They name the layer `logic` |

No fixed wait goes: phases 2 and 3 found none of the chain's and the daemon's files that waits for a state a case can read, so each stays with a comment that says why it waits (`trail/phases/phase-2.md` *The waits*, `trail/phases/phase-3.md` *The waits*).

What this work adds and takes nothing out for: the three guards, the reporter, `scripts/suite-reads.mjs`, the job `changes` and the shards of the job `unit`. The guards are what makes the layer line exact, since a line alone can be wrong. The reporter replaces a reading by hand, as `<scratch>/200/ci-measure-1.md` was made. The list and the job are what lets a documents-only change skip the suite, and nothing held that before. The shards add jobs and no check: each runs a slice of the files the one job would run, and the reframe adds no stored file, no guard and no mark for them. The reframe adds no mechanism for the two cases that failed in M2 either: their cause is removed, and neither a retry nor a mark records it.

Framed 2026-11-28 by framer, before the build.
