# Phase 3: 1796730552-83-process-and-built-app-files-were-never-read-case-by-case

## What this phase found

The phase started from `82a0c90a`. Its build commit is `cb7e41cc`, which moves the cases of the session, hook and client group. No file under `apps/desktop/src` changed, and `apps/desktop/test/process-guard.ts` and `scripts/suite-reads.mjs` stand as `82a0c90a` holds them.

**The frame holds (read).** I read `frame/design.md` *Scope* items 2 to 5, H1 to H3 and A2 to A8, and `frame/plan.md` *Phases* row 3, against the tree at `82a0c90a`. I also read them against `docs/testing.md` *The layers* and the `## Rule changes` of #1020's work item, which the tree holds. Each of the 10 files *Scope* item 2 names for the group stands at its path with `// layer: process` as its first line. The phase meets no departure.

G4's reading of `claude-adapter.test.ts`, which the frame left unverified until this phase, holds. Each of its two cases caught a start that the guard refused, and A5 keeps them in their `process` file. The guard runs below show this.

**The guard runs of H1 (executed).** Each run used the 10 files as `82a0c90a` holds them. A script swapped each first line from `// layer: process` to `// layer: logic`, asserting each swap, and swapped it back after the run. `git status --porcelain` printed nothing before and after each run. The command, run in `apps/desktop`, was `node scripts/test-in-electron.mjs --reporter=json --outputFile=<scratch>/<name>.json test/claude-adapter.test.ts test/claude-role-launch.test.ts test/hooks.test.ts test/daemon-client.test.ts test/issues.test.ts test/github-search.test.ts test/pane-chain.test.ts test/workflow-choice.test.ts test/decision-record.test.ts test/chain-run.test.ts`. The loads are the 1-minute figure of `sysctl -n vm.loadavg`. For the second run, contract rule 22's scratch index form put `process-guard.ts` into the worktree as `2918c077` holds it, and restored it from HEAD after the run.

| Run | `process-guard.ts` as at | Load before | Load after | Tests | Passed | Failed | Not run | Passed after a refused start |
|---|---|---|---|---|---|---|---|---|
| with the end of a case and its start (H3) | `82a0c90a` | 3.55 | 3.55 | 202 | 77 | 120 | 5 | 0 |
| with no end of a case | `2918c077` | 3.55 | 3.67 | 202 | 79 | 118 | 5 | 2, the two cases of `claude-adapter.test.ts` below |

The case statuses of the two runs differ at two cases alone, as a `diff` of the two summaries shows. Both are cases of `claude-adapter.test.ts`: "fails to start where the folder is gone" and "has no notice, and rejects nothing, where no CLI is found…". In the run with H3's guard, each failed by the end of the case, so its code caught the refusal of `execFile`.

Some failing cases failed on an assertion and not on the guard's sentence. Each of these caught the guard's throw and asserted on what followed, so they failed under both guards and stay in `process`.

The 5 cases the run did not run are the three nested groups of `workflow-choice.test.ts`. Each group's `world` (`apps/desktop/test/worlds.ts#world`) builds its repository with git in a `beforeAll`, and the guard refused it. No group of a passing case has a `beforeAll` or an `afterAll`. The `afterEach` hooks of their files only run cleanups, so no refusal made outside a case passed unseen (H3's *Read by*).

I read the body of each case, all 202. Each table below has a row for every case the run reports.

**The moves (executed).** The 77 passing cases moved to 11 new `logic` files, each holding one subject.
- I removed each range of lines through a script that asserted the first and last line of the range before it wrote anything.
- I then checked the 715 lines `git diff -U0` removed from the ten `process` files against the lines of the eleven new files. Every removed line stands in a new file except the header comments, the import lines, and `startedIn` with the `process.chdir` of `hooks.test.ts`. That `chdir` went to `hooks-files.test.ts`, the file that now holds the cases that move the working directory. So each body and each expected value is what it was, and no comment inside a body changed.
- Where a moved case's group held cases that stay, its new file repeats the group's name, so the case's full name is the one it had. The helpers and constants the moved cases read are copied into their new files: `scratch`, `script`, `launch`, `placesIn`, the constants of the lists, the issues and the routing, `RESET`, `DEFAULT_MS`, `older`, `silentClient` and `boundOf`. The `process` files keep their own copies where a case that stays reads them.
- `pnpm exec tsc --noEmit --noUnusedLocals` names one unused name in a file the phase changed: `git` in `decision-record.test.ts`. That import was unused at `82a0c90a` too, so I left it as it stood.

**The choices of the row *left to the build* (read).** The readers are the framer's fold, which reads each file a case joined in its row's `Grounds`, and the proofer.
- New `logic` files, each `apps/desktop/test/<name>.test.ts`: `hooks-files`, `hooks-commands`, `claude-adapter-reads`, `claude-role-decisions`, `daemon-client-reads`, `issues-text`, `github-search-limit`, `pane-chain-texts`, `workflow-choice-names`, `routing-declaration-branch` and `chain-run-bounds`.
- No `logic` file stood for the subject of any of these modules: `hooks.ts`, the Claude adapter's `claude.ts`, `daemon-client.ts`, `issues.ts`, `github-search.ts`, `pane-chain.ts`, `workflow-choice.ts`, `routing-declaration.ts` or `chain-run.ts`'s client.
  - `routing-declaration.test.ts` is a `process` file, so the case of `withBranch` joined a new `logic` file of that module.
  - The cases of `hooks.ts` split by subject. `hooks-files.test.ts` holds the settings file and the hook server's socket in this process, and `hooks-commands.test.ts` holds the commands and environments a pane is launched with.
- The header of each parted file now names where its moved cases stand. `hooks.test.ts`, `daemon-client.test.ts` and `pane-chain.test.ts` opened with no header comment, and each now has one.
- `hooks.test.ts` no longer restores the working directory after each case, since none of its cases moves it.
- `scripts/suite-reads.mjs` is unchanged. Only `claude-role-decisions.test.ts` reaches a path of the repository, and it does so through `claude-adapter-cases.ts`, a helper the declaration of `apps/desktop/role-bundle` already names.

**Cases that start a process only to reach a function that decides from values or files (read).** *Scope*'s Out names this class. Each such case is sorted `function now` and stays, and its row says so.
- Of #1065's kind, where git only makes the temporary repository and the function starts no process:
  - `decision-record.test.ts`: the five cases of the record on disk ("creates the record with its head", "applies several changes as one write", "throws where a record stands and cannot be read", "throws where the record is a link", "leaves the file as it is where the change throws").
  - `decision-record.test.ts`: "is none where the `routing.md` that names the branch is a link". `writeRecord` and `workItemDirectory` read and write files alone.
- A second kind, where a stand-in process only delivers the text the function reads. #1065's title names git and a fixture, so the orchestrator decides whether these join it:
  - `claude-adapter.test.ts`: the seven rows of the cost marked from the init line, "marks the cost as converted where the result came before any init line", "reports the session's own id and its model once", and "keeps the last ERROR_OUTPUT_CHARS characters".
  - `claude-role-launch.test.ts`: "reads the login of a role launch from the init line" and "reads the first line of a role launch once".
  - `hooks.test.ts`: "ignores a payload that is not JSON".

**File sizes (read).** The largest changed file is `claude-adapter.test.ts` at 508 lines. Every changed file holds under 800.

**The duplicates this read met (read).** None. `runsNothing` is also called in `daemon-panes-alive.test.ts` and `daemon.test.ts`, which read the lists a running daemon sends, and `roleCheck` in `claude-streams.test.ts`, which reads a recorded stream. I compared no case against every other case of the suite, which is #1045's method.

**Runs of the phase (executed).** Each ran through the launcher, `node scripts/test-in-electron.mjs` in `apps/desktop`, at `cb7e41cc`.
- `node apps/desktop/scripts/tests-reading.mjs` over the 21 paths the phase changed lists those 21 files, `citations.test.ts` and `file-sizes.test.ts`. The 23 files ran together under a load of 2.22 before and 4.77 after, and all 226 tests passed. Each new file ran under `logic` and each parted file under `process`.
- `--project=logic` over the 11 new files: 77 tests passed under `logic`. The longest file was `chain-run-bounds.test.ts` at 3.3 s, which is under the 5 s budget, so A8 holds for this run. In the listed run the same file took 3.9 s. Its cases pause 300 ms on the real clock nine times by design, so it stands nearest the budget.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/hooks.test.ts`: 7 tests passed. No case of a `process` file changed. This file's shared `afterEach` and helpers did change, so I took the slowed run of it.
- `pnpm run typecheck` in `apps/desktop`: exit 0.
- No `agentic mutate` run: the phase moves cases and adds no behaviour (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row of names or places).

**H1, the sorting record of each case of the session, hook and client group (read).**

### `apps/desktop/test/claude-adapter.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| asks the user's login shell, read | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#lookupCommand` | It joined `apps/desktop/test/claude-adapter-reads.test.ts`: it calls `lookupCommand` with environments given as values and starts nothing, and it passed under the guard of `logic` with the case's end. |
| reads the CLI's path, the shell's | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#parseLookup` | It joined `apps/desktop/test/claude-adapter-reads.test.ts`: it reads what a shell printed, given as text, and it passed under the guard of `logic` with the case's end. |
| finds nothing where the shell names | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#parseLookup` | It joined `apps/desktop/test/claude-adapter-reads.test.ts`: it reads what a shell printed, given as text, and it passed under the guard of `logic` with the case's end. |
| the script it runs prints the | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#LOOKUP_SCRIPT` | Its fact is what the lookup script prints in a real `/bin/sh`. |
| declares its name and the four | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It joined `apps/desktop/test/claude-adapter-reads.test.ts`: it reads the adapter's name and features and starts nothing, and it passed under the guard of `logic` with the case's end. |
| launches a refresh with the arguments | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It needs a stand-in login shell and a stand-in CLI that note the refresh's arguments and environment. |
| launches the CLI with the account's | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It needs the stand-in CLI's environment, which notes the `CLAUDE_CONFIG_DIR` it was launched with. |
| answers which folder the default login | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The folder is read from the lookup, which runs a stand-in login shell. |
| carries the first-start mark into an | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The mark is carried only once the lookup, which runs a stand-in login shell, answered. |
| signs an account's folder in and | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It signs in and out through a stand-in CLI that notes its calls. |
| launches the CLI the shell found, | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the launch, the environment and the standard input a stand-in CLI notes. |
| marks the turn's cost as a charge … (an init line that names the key of the environment) | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The mark is read from the init line, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| marks the turn's cost as a charge … (an init line that names a key helper) | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The mark is read from the init line, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| marks the turn's cost as a charge … (an init line that names the key a login manages) | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The mark is read from the init line, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| marks the turn's cost as a charge … (an init line that names no key, as a subscription login does) | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The mark is read from the init line, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| marks the turn's cost as a charge … (an init line that names a login the adapter does not know) | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The mark is read from the init line, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| marks the turn's cost as a charge … (an init line that names the login by no string) | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The mark is read from the init line, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| marks the turn's cost as a charge … (an init line that is not there) | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The mark is read from the init line, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| marks the cost as converted where | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The mark is read from the order of the lines, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| reports the session's own id and | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The session's id is read from the first init line, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| asks the login shell with a | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the environment a stand-in login shell was started with. |
| reports the exit code of a | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the exit code and the error stream of a stand-in CLI that exits 3. |
| keeps the last ERROR_OUTPUT_CHARS characters of | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The kept characters are cut from the error stream's text, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| fails to start, saying so, where the login shell finds | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It needs a stand-in login shell that names no CLI. |
| fails to start, saying so, where the login shell does | running system | process | - | Its fact is the lookup's end at its time limit, against a shell that sleeps. |
| fails to start where the folder | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It caught the guard's refusal of `execFile`: the end of the case failed it under the guard of `logic`, and without that end it passed. Its fact is the start that fails in a folder that is gone, so it stays, as A5 states. |
| asks the login shell once, however | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the count of the stand-in shell's runs. |
| stops a run: the stop settles | running system | process | - | Its fact is the stop of a CLI's process and the promise that settles at its end. |
| kills a CLI that ignores the | running system | process | - | Its fact is the kill after `KILL_AFTER_MS` of a CLI that ignores the signal, and of its child. |
| reports the exit of a CLI | running system | process | - | Its fact is the exit reported while a child holds the streams, and no signal after it. |
| reports nothing after the exit, and | running system | process | - | Its fact is that the streams to a child the CLI started close at the exit. |
| names 2.1.329 as the oldest version | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#versionNotice` | It joined `apps/desktop/test/claude-adapter-reads.test.ts`: it calls `versionNotice` with printed versions given as text, and it passed under the guard of `logic` with the case's end. |
| says nothing of the oldest version | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#versionNotice` | It joined `apps/desktop/test/claude-adapter-reads.test.ts`: it calls `versionNotice` with printed versions given as text, and it passed under the guard of `logic` with the case's end. |
| reads the first three numbers joined | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#versionNotice` | It joined `apps/desktop/test/claude-adapter-reads.test.ts`: it calls `versionNotice` with printed text, and it passed under the guard of `logic` with the case's end. |
| runs the CLI the shell found | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the arguments and the environment a stand-in CLI notes for `--version`. |
| has no notice for a CLI | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It needs the stand-in CLI asked for its version. |
| reads the version a CLI printed | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is a version read though the stand-in CLI exits 3. |
| has no notice, and rejects nothing, | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It caught the guard's refusal of `execFile`: the end of the case failed it under the guard of `logic`, and without that end it passed. Its fact is the notice where a shell or a CLI fails or does not answer, so it stays, as A5 states. |
| runs the CLI again at each | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the stand-in CLI run again at each call, and the shell asked once. |
| asks the login shell again for | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the count of the stand-in shell's runs. |

### `apps/desktop/test/claude-role-launch.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| fails where the session names a | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#roleCheck` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: it calls `roleCheck` with first lines given as text, and it passed under the guard of `logic` with the case's end. |
| fails where the session names no | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#roleCheck` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: it calls `roleCheck` with first lines given as text, and it passed under the guard of `logic` with the case's end. |
| passes where the session lists the role's agent and | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#roleCheck` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: it calls `roleCheck` with first lines given as text, and it passed under the guard of `logic` with the case's end. |
| fails where the session does not | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#roleCheck` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: it calls `roleCheck` with first lines given as text, and it passed under the guard of `logic` with the case's end. |
| passes where the session lists the role's agent though | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#roleCheck` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: it calls `roleCheck` with first lines given as text, and it passed under the guard of `logic` with the case's end. |
| fails with the first plugin error's | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#roleCheck` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: it calls `roleCheck` with first lines given as text, and it passed under the guard of `logic` with the case's end. |
| fails where a result arrives and | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#roleCheck` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: it calls `roleCheck` with first lines given as text, and it passed under the guard of `logic` with the case's end. |
| waits for another line where the | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#roleCheck` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: it calls `roleCheck` with first lines given as text, and it passed under the guard of `logic` with the case's end. |
| writes the pair's rules file into | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the rules file written and the arguments a stand-in CLI notes. |
| launches each role with the tools | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is each role's `--tools` a stand-in CLI notes. |
| bounds each role's commands to the | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the sandbox settings a stand-in CLI notes. |
| starts no role session it was | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: the adapter refuses the start before any process, with a scratch bundle under a temporary folder, and it passed under the guard of `logic` with the case's end. |
| reports a role session's request for | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the permission requests of a stand-in CLI's stream. |
| writes the rules file again before | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the rules file a stand-in CLI is handed at a second launch. |
| launches each role on the model | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is each role's `--model` a stand-in CLI notes. |
| launches a role from the stage | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the arguments and the rules file of a stand-in CLI's launch. |
| launches the inspection from the stage | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the arguments and the rules file of a stand-in CLI's launch. |
| gives two launches of one pair | running system | process | - | Its fact is two launches at once, each reading its own rules file while the other writes. |
| launches the bundle's stage agent of | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the arguments and the rules file of a stand-in CLI's launch. |
| launches with the grant's tools alone | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the `--tools` a stand-in CLI notes. |
| fails the launch of a session | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the failed run and the stopped stand-in CLI. |
| names a rules file by the | function now | logic | `apps/desktop/src/daemon/adapters/claude-roles.ts#sessionRulesFileName` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: it names rules files from values, and it passed under the guard of `logic` with the case's end. |
| launches a role on the model | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the `--model` a stand-in CLI notes. |
| starts no role session where the bundle's | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: the adapter refuses the start before any process, with a scratch bundle under a temporary folder, and it passed under the guard of `logic` with the case's end. |
| launches a refresh as before, on | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is a refresh's run on a stand-in CLI. |
| launches nothing given neither a role | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: the adapter refuses the start before any process, and it passed under the guard of `logic` with the case's end. |
| starts no role session where it | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: the adapter refuses the start before any process, and it passed under the guard of `logic` with the case's end. |
| starts no role session where the bundle | function now | logic | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | It joined `apps/desktop/test/claude-role-decisions.test.ts`: the adapter refuses the start before any process, with a scratch bundle under a temporary folder, and it passed under the guard of `logic` with the case's end. |
| fails a role launch whose session does not list the role's agent | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the failed run and the stand-in CLI stopped within its 30 seconds. |
| fails a role launch whose session lists a plugin that did not load | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the failed run and the stand-in CLI stopped within its 30 seconds. |
| fails a role launch whose session names a version older than the minimum | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the failed run and the stand-in CLI stopped within its 30 seconds. |
| fails a role launch whose session names no version | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the failed run and the stand-in CLI stopped within its 30 seconds. |
| fails a role launch whose session gives | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the failed run and the stand-in CLI stopped within its 30 seconds. |
| reads the login of a role | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The login is read from the init line, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| reports the session of a role | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | Its fact is the session reported for one stand-in CLI and none for the other, which is stopped. |
| reads the first line of a | function now | process | `apps/desktop/src/daemon/adapters/claude.ts#claudeAdapter` | The first line alone is checked, and a stand-in CLI only prints the lines the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| gives a stopped role run the | running system | process | - | Its fact is the stop's promise of a run the check already stopped. |

### `apps/desktop/test/hooks.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| adds one command hook for every | function now | logic | `apps/desktop/src/daemon/hooks.ts#hookSettings` | It joined `apps/desktop/test/hooks-files.test.ts`: it reads the settings `hookSettings` gives, and it passed under the guard of `logic` with the case's end. |
| names no pane and no socket | function now | logic | `apps/desktop/src/daemon/hooks.ts#hookSettings` | It joined `apps/desktop/test/hooks-files.test.ts`: it reads the settings `hookSettings` gives, and it passed under the guard of `logic` with the case's end. |
| writes the hook settings into the | function now | logic | `apps/desktop/src/daemon/hooks.ts#writeHookSettings` | It joined `apps/desktop/test/hooks-files.test.ts`: it writes the settings under a temporary folder and reads them back, and it passed under the guard of `logic` with the case's end. |
| receives an event through the hook | function now | process | `apps/desktop/src/daemon/hooks.ts#HookServer` | Its fact is an event the hook's command, run in `/bin/sh` with `nc`, delivers to the server. |
| receives an event in a run | function now | process | `apps/desktop/src/daemon/hooks.ts#HookServer` | Its fact is an event the hook's command delivers through a socket whose path is over the cap. |
| leaves the working directory where it was when the listen and | function now | logic | `apps/desktop/src/daemon/hooks.ts#HookServer` | It joined `apps/desktop/test/hooks-files.test.ts`: it listens on a socket in this process and reads the working directory, and it passed under the guard of `logic` with the case's end. |
| leaves the working directory … refused because the socket's folder does not exist | function now | logic | `apps/desktop/src/daemon/hooks.ts#HookServer` | It joined `apps/desktop/test/hooks-files.test.ts`: its listen is refused in this process, and it passed under the guard of `logic` with the case's end. |
| leaves the working directory … refused because the socket's own name is over the cap | function now | logic | `apps/desktop/src/daemon/hooks.ts#HookServer` | It joined `apps/desktop/test/hooks-files.test.ts`: its listen is refused in this process, and it passed under the guard of `logic` with the case's end. |
| removes the socket from its folder | function now | logic | `apps/desktop/src/daemon/hooks.ts#HookServer` | It joined `apps/desktop/test/hooks-files.test.ts`: it listens and closes in this process, and reads two files, and it passed under the guard of `logic` with the case's end. |
| lets the session go on when | function now | process | `apps/desktop/src/daemon/hooks.ts#hookSettings` | Its fact is what the hook's command does in `/bin/sh` where no socket listens. |
| sends nothing, says nothing and lets | function now | process | `apps/desktop/src/daemon/hooks.ts#hookSettings` | Its fact is what the hook's command does in `/bin/sh` where the socket's folder is gone. |
| holds the connection of an event | running system | process | - | Its fact is the order of the hook commands' ends against a listener's promise. |
| holds the hook's command for the | running system | process | - | Its fact is the hook's command held for `HOOK_WAIT_MS` at most. |
| ignores a payload that is not | function now | process | `apps/desktop/src/daemon/hooks.ts#HookServer` | The server reads the payload's text, and a stand-in process only delivers the bytes the function reads, a case of *Scope*'s Out's kind named for the orchestrator. |
| replaces the user's interactive login shell | function now | logic | `apps/desktop/src/daemon/hooks.ts#claudePaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `claudePaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| quotes a settings path that holds | function now | logic | `apps/desktop/src/daemon/hooks.ts#claudePaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `claudePaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| adds --continue after the settings where | function now | logic | `apps/desktop/src/daemon/hooks.ts#claudePaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `claudePaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| loads the role bundle as a | function now | logic | `apps/desktop/src/daemon/hooks.ts#claudePaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `claudePaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| appends the direct head to the | function now | logic | `apps/desktop/src/daemon/hooks.ts#claudePaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `claudePaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| sets CLAUDE_CONFIG_DIR to the account's folder | function now | logic | `apps/desktop/src/daemon/hooks.ts#claudePaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `claudePaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| ends with --resume and the conversation's | function now | logic | `apps/desktop/src/daemon/hooks.ts#claudePaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `claudePaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| appends the paragraph of an issue's | function now | logic | `apps/desktop/src/daemon/hooks.ts#claudePaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `claudePaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| sets CLAUDE_CODE_REMOTE_MEMORY_DIR to the memory folder | function now | logic | `apps/desktop/src/daemon/hooks.ts#claudePaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `claudePaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| asks a Claude Code pane's command | function now | logic | `apps/desktop/src/daemon/hooks.ts#paneCommands` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `paneCommands` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| gives a Claude Code pane of a | function now | logic | `apps/desktop/src/daemon/hooks.ts#paneCommands` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `paneCommands` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| names the work item's route in | function now | logic | `apps/desktop/src/daemon/hooks.ts#paneCommands` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `paneCommands` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| gives every Claude Code pane the | function now | logic | `apps/desktop/src/daemon/hooks.ts#paneCommands` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `paneCommands` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| gives a Claude Code pane of an | function now | logic | `apps/desktop/src/daemon/hooks.ts#paneCommands` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `paneCommands` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| names the folder that holds the | function now | logic | `apps/desktop/src/daemon/hooks.ts#paneCommands` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `paneCommands` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| gives a Claude Code pane whose | function now | logic | `apps/desktop/src/daemon/hooks.ts#paneCommands` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `paneCommands` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| names the runner of heavy commands | function now | logic | `apps/desktop/src/daemon/hooks.ts#paneCommands` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `paneCommands` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| tells a Claude Code pane whose | function now | logic | `apps/desktop/src/daemon/hooks.ts#paneCommands` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `paneCommands` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| gives a shell and a Claude | function now | logic | `apps/desktop/src/daemon/hooks.ts#paneCommands` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `paneCommands` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| drops every variable a pane's command | function now | logic | `apps/desktop/src/daemon/hooks.ts#withoutPaneVariables` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `withoutPaneVariables` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| drops the block of the work | function now | logic | `apps/desktop/src/daemon/hooks.ts#withoutPaneVariables` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `withoutPaneVariables` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| runs the command a repository names | function now | logic | `apps/desktop/src/daemon/hooks.ts#setupPaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `setupPaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |
| gives the setup's command the work | function now | logic | `apps/desktop/src/daemon/hooks.ts#setupPaneCommand` | It joined `apps/desktop/test/hooks-commands.test.ts`: it calls `setupPaneCommand` with values, and starts nothing, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/daemon-client.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| gives the discovery of the daemon | function now | process | `apps/desktop/src/main/daemon-client.ts#ensureDaemon` | It starts a stand-in daemon and reads the discovery it writes. |
| rejects at once with the daemon's | function now | process | `apps/desktop/src/main/daemon-client.ts#ensureDaemon` | Its fact is the exit code and last line of a stand-in daemon that exits. |
| names the exit code alone where | function now | process | `apps/desktop/src/main/daemon-client.ts#ensureDaemon` | Its fact is the exit code of a stand-in daemon that exits. |
| names the signal where one ended | function now | process | `apps/desktop/src/main/daemon-client.ts#ensureDaemon` | Its fact is the signal that ended a stand-in daemon. |
| refuses a daemon that lives and | running system | process | - | Its fact is the refusal at the wait's end of a stand-in daemon that lives. |
| is false where the daemon's daemon.json | function now | logic | `apps/desktop/src/main/daemon-client.ts#otherBuild` | It joined `apps/desktop/test/daemon-client-reads.test.ts`: it hashes a script it writes under a temporary folder, and it passed under the guard of `logic` with the case's end. |
| is true where the daemon's daemon.json | function now | logic | `apps/desktop/src/main/daemon-client.ts#otherBuild` | It joined `apps/desktop/test/daemon-client-reads.test.ts`: it hashes a script it writes under a temporary folder, and it passed under the guard of `logic` with the case's end. |
| ends the process the run folder's | running system | process | - | Its fact is the end of a stand-in daemon the stop signalled. |
| signals nobody where nothing answers at | running system | process | - | Its fact is a stand-in process that lives on where nothing answers. |
| is done at once where the | function now | logic | `apps/desktop/src/main/daemon-client.ts#stopDaemon` | It joined `apps/desktop/test/daemon-client-reads.test.ts`: it reads a temporary folder that holds no `daemon.json`, and it passed under the guard of `logic` with the case's end. |
| signals nobody where the daemon at | running system | process | - | Its fact is a stand-in daemon that lives on where it does not answer the token. |
| fails with the process's id where | running system | process | - | Its fact is a stand-in daemon that outlives the wait, signalled once. |
| is true of lists that hold | function now | logic | `apps/desktop/src/main/daemon-client.ts#runsNothing` | It joined `apps/desktop/test/daemon-client-reads.test.ts`: it calls `runsNothing` with lists given as values, and it passed under the guard of `logic` with the case's end. |
| is false of lists that hold a live | function now | logic | `apps/desktop/src/main/daemon-client.ts#runsNothing` | It joined `apps/desktop/test/daemon-client-reads.test.ts`: it calls `runsNothing` with lists given as values, and it passed under the guard of `logic` with the case's end. |
| is false of lists that hold a working | function now | logic | `apps/desktop/src/main/daemon-client.ts#runsNothing` | It joined `apps/desktop/test/daemon-client-reads.test.ts`: it calls `runsNothing` with lists given as values, and it passed under the guard of `logic` with the case's end. |
| is false of lists that hold a queued | function now | logic | `apps/desktop/src/main/daemon-client.ts#runsNothing` | It joined `apps/desktop/test/daemon-client-reads.test.ts`: it calls `runsNothing` with lists given as values, and it passed under the guard of `logic` with the case's end. |
| is false of lists that hold a running | function now | logic | `apps/desktop/src/main/daemon-client.ts#runsNothing` | It joined `apps/desktop/test/daemon-client-reads.test.ts`: it calls `runsNothing` with lists given as values, and it passed under the guard of `logic` with the case's end. |
| is false where one of the | function now | logic | `apps/desktop/src/main/daemon-client.ts#runsNothing` | It joined `apps/desktop/test/daemon-client-reads.test.ts`: it calls `runsNothing` with lists given as values, and it passed under the guard of `logic` with the case's end. |
| counts an entry that is not | function now | logic | `apps/desktop/src/main/daemon-client.ts#runsNothing` | It joined `apps/desktop/test/daemon-client-reads.test.ts`: it calls `runsNothing` with lists given as values, and it passed under the guard of `logic` with the case's end. |
| replaces a daemon of another build | function now | process | `apps/desktop/src/main/daemon-client.ts#daemonForLoad` | It needs stand-in daemons that answer a hello and are, or are not, ended at the load. |
| keeps a daemon of the script's | function now | process | `apps/desktop/src/main/daemon-client.ts#daemonForLoad` | It needs stand-in daemons that answer a hello and are, or are not, ended at the load. |
| keeps a daemon of another build whose ready holds a live | function now | process | `apps/desktop/src/main/daemon-client.ts#daemonForLoad` | It needs stand-in daemons that answer a hello and are, or are not, ended at the load. |
| keeps a daemon of another build whose ready holds a working | function now | process | `apps/desktop/src/main/daemon-client.ts#daemonForLoad` | It needs stand-in daemons that answer a hello and are, or are not, ended at the load. |
| keeps a daemon of another build whose ready holds a queued | function now | process | `apps/desktop/src/main/daemon-client.ts#daemonForLoad` | It needs stand-in daemons that answer a hello and are, or are not, ended at the load. |
| keeps a daemon of another build whose ready holds a running | function now | process | `apps/desktop/src/main/daemon-client.ts#daemonForLoad` | It needs stand-in daemons that answer a hello and are, or are not, ended at the load. |
| keeps a daemon of another build whose ready holds no | function now | process | `apps/desktop/src/main/daemon-client.ts#daemonForLoad` | It needs stand-in daemons that answer a hello and are, or are not, ended at the load. |
| replaces a daemon of one build | function now | process | `apps/desktop/src/main/daemon-client.ts#daemonForLoad` | It needs stand-in daemons that answer a hello and are, or are not, ended at the load. |
| replaces a daemon whose daemon.json holds | function now | process | `apps/desktop/src/main/daemon-client.ts#daemonForLoad` | It needs stand-in daemons that answer a hello and are, or are not, ended at the load. |
| starts nothing where the stop of | function now | process | `apps/desktop/src/main/daemon-client.ts#daemonForLoad` | It needs stand-in daemons that answer a hello and are, or are not, ended at the load. |

### `apps/desktop/test/issues.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads a list's issues in its | function now | logic | `apps/desktop/src/daemon/issues.ts` | It joined `apps/desktop/test/issues-text.test.ts`: it reads what `gh` printed, given as text, and it passed under the guard of `logic` with the case's end. |
| reads one issue with its state, | function now | logic | `apps/desktop/src/daemon/issues.ts` | It joined `apps/desktop/test/issues-text.test.ts`: it reads what `gh` printed, given as text, and it passed under the guard of `logic` with the case's end. |
| reads the picked issue's author, time, | function now | logic | `apps/desktop/src/daemon/issues.ts` | It joined `apps/desktop/test/issues-text.test.ts`: it reads what `gh` printed, given as text, and it passed under the guard of `logic` with the case's end. |
| lists the newest open issues and, | function now | process | `apps/desktop/src/daemon/issues.ts#listIssues` | Its fact is the calls a stand-in `gh` notes and what it printed. |
| searches the open issues for the | function now | process | `apps/desktop/src/daemon/issues.ts#searchIssues` | Its fact is the call a stand-in `gh` notes and what it printed. |
| leaves out of a search's answer | function now | process | `apps/desktop/src/daemon/issues.ts#searchIssues` | It needs a stand-in `gh` that prints the answer. |
| says, for a search, that gh | function now | process | `apps/desktop/src/daemon/issues.ts#searchIssues` | It needs a stand-in `gh` that exits 4 or 1, and a remote git adds. |
| reads one issue for the form | function now | process | `apps/desktop/src/daemon/issues.ts#readPickedIssue` | Its fact is the calls a stand-in `gh` notes. |
| says that gh is not logged | function now | process | `apps/desktop/src/daemon/issues.ts#listIssues` | It needs a stand-in `gh` that exits 4. |
| says that the repository has no | function now | process | `apps/desktop/src/daemon/issues.ts#listIssues` | It needs a stand-in `gh` that fails, and `git remote` before and after a remote is added. |
| says that gh ran past its | running system | process | - | Its fact is the stop of a `gh` call at its time limit. |
| ends a read under way where | running system | process | - | Its fact is the end of a `gh` call at the caller's signal, and no start after it. |

### `apps/desktop/test/github-search.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads a bucket's limit, remaining searches | function now | logic | `apps/desktop/src/daemon/github-search.ts#bucketOf` | It joined `apps/desktop/test/github-search-limit.test.ts`: it reads what `gh api rate_limit` printed, given as text, and it passed under the guard of `logic` with the case's end. |
| says how many such searches GitHub | function now | logic | `apps/desktop/src/daemon/github-search.ts#limitSays` | It joined `apps/desktop/test/github-search-limit.test.ts`: it writes the sentence from values, and it passed under the guard of `logic` with the case's end. |
| gives what gh printed, run with | function now | process | `apps/desktop/src/daemon/github-search.ts#callGh` | Its fact is the call a stand-in `gh` notes and what it printed. |
| says that gh is not logged | function now | process | `apps/desktop/src/daemon/github-search.ts#callGh` | It needs a stand-in `gh` that exits 4. |
| says GitHub's limit of searches and | function now | process | `apps/desktop/src/daemon/github-search.ts#callGh` | It needs a stand-in `gh` that refuses and one that prints the rate limit. |
| says gh's first line where the | function now | process | `apps/desktop/src/daemon/github-search.ts#callGh` | It needs a stand-in `gh` whose calls fail. |
| says that the call did not | running system | process | - | Its fact is the stop of a held `gh` call at its time limit. |
| ends a call under way where | running system | process | - | Its fact is the end of a held `gh` call at the caller's signal, and no start after it. |

### `apps/desktop/test/pane-chain.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| says the four things a pane's | function now | logic | `apps/desktop/src/daemon/pane-chain.ts#paneHead` | It joined `apps/desktop/test/pane-chain-texts.test.ts`: it reads the head's text, and it passed under the guard of `logic` with the case's end. |
| says that the session makes a | function now | logic | `apps/desktop/src/daemon/pane-chain.ts#directHead` | It joined `apps/desktop/test/pane-chain-texts.test.ts`: it reads the direct head's text, and it passed under the guard of `logic` with the case's end. |
| writes the head, the direct head | function now | logic | `apps/desktop/src/daemon/pane-chain.ts#writePaneChain` | It joined `apps/desktop/test/pane-chain-texts.test.ts`: it writes the files under a temporary folder and reads them and their modes, and it passed under the guard of `logic` with the case's end. |
| writes a launcher that runs the | function now | process | `apps/desktop/src/daemon/pane-chain.ts#writePaneChain` | Its fact is what the launcher the daemon wrote runs, as a process of its own. |
| writes over the files an earlier | function now | process | `apps/desktop/src/daemon/pane-chain.ts#writePaneChain` | It runs the launcher written over an earlier one. |
| writes the runner's launcher into the | function now | process | `apps/desktop/src/daemon/pane-chain.ts#writeRunner` | Its fact is what the runner's launcher runs, as a process of its own. |
| gives the chain for a folder | function now | logic | `apps/desktop/src/daemon/pane-chain.ts#carriedIn` | It joined `apps/desktop/test/pane-chain-texts.test.ts`: it reads folders it writes under a temporary folder, and it passed under the guard of `logic` with the case's end. |
| gives the chain in a folder | function now | logic | `apps/desktop/src/daemon/pane-chain.ts#carriedIn` | It joined `apps/desktop/test/pane-chain-texts.test.ts`: it reads folders it writes under a temporary folder, and it passed under the guard of `logic` with the case's end. |
| gives a pane of a work | function now | logic | `apps/desktop/src/daemon/pane-chain.ts#carriedIn` | It joined `apps/desktop/test/pane-chain-texts.test.ts`: it reads folders it writes under a temporary folder, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/workflow-choice.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| is the row's name whatever the | function now | logic | `apps/desktop/src/daemon/workflow-choice.ts#workflowChosen` | It joined `apps/desktop/test/workflow-choice-names.test.ts`: it calls `workflowChosen` with the row's values and the config's text, and it passed under the guard of `logic` with the case's end. |
| refuses a row written twice, with | function now | logic | `apps/desktop/src/daemon/workflow-choice.ts#workflowChosen` | It joined `apps/desktop/test/workflow-choice-names.test.ts`: it calls `workflowChosen` with the row's values and the config's text, and it passed under the guard of `logic` with the case's end. |
| reads the row, the key and | function now | process | `apps/desktop/src/daemon/workflow-choice.ts#workItemWorkflow` | The guard run did not run it, since its group's world builds the repository with git in a `beforeAll`; it reads the workflow at the commits git made. |
| gives the choice a commit holds, | function now | process | `apps/desktop/src/daemon/workflow-choice.ts#workflowChoiceAt` | The guard run did not run it, since its group's world builds the repository with git in a `beforeAll`; it reads the choice at the commits git made. |
| reads the module the workflow names, | function now | process | `apps/desktop/src/daemon/workflow-choice.ts#workItemWorkflow` | The guard run did not run it, since its group's world builds the repository with git in a `beforeAll`; it reads the module at the commits git made. |
| gives the names a verdict block | function now | process | `apps/desktop/src/daemon/workflow-choice.ts#inspectorChoiceAt` | The guard run did not run it, since its group's world builds the repository with git in a `beforeAll`; it reads the names at the commits git made. |
| names each path of the file | function now | process | `apps/desktop/src/daemon/workflow-choice.ts#workflowChanged` | The guard run did not run it, since its group's world builds the repository with git in a `beforeAll`; its fact is the paths git reads as changed since the fork. |

### `apps/desktop/test/decision-record.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| creates the record with its head | function now | process | `apps/desktop/src/daemon/decision-record.ts#writeRecord` | `writeRecord` reads and writes files and starts no process, and the case starts git only to make the temporary repository the record stands in: a case *Scope*'s Out names, filed in #1065. |
| applies several changes as one write | function now | process | `apps/desktop/src/daemon/decision-record.ts#writeRecord` | `writeRecord` reads and writes files and starts no process, and the case starts git only to make the temporary repository the record stands in: a case *Scope*'s Out names, filed in #1065. |
| throws where a record stands and | function now | process | `apps/desktop/src/daemon/decision-record.ts#writeRecord` | `writeRecord` reads and writes files and starts no process, and the case starts git only to make the temporary repository the record stands in: a case *Scope*'s Out names, filed in #1065. |
| throws where the record is a | function now | process | `apps/desktop/src/daemon/decision-record.ts#writeRecord` | `writeRecord` reads and writes files and starts no process, and the case starts git only to make the temporary repository the record stands in: a case *Scope*'s Out names, filed in #1065. |
| leaves the file as it is | function now | process | `apps/desktop/src/daemon/decision-record.ts#writeRecord` | `writeRecord` reads and writes files and starts no process, and the case starts git only to make the temporary repository the record stands in: a case *Scope*'s Out names, filed in #1065. |
| is found by its branch as the pull request check finds it: two directories, one of which names the branch | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is found by its branch as the pull request check finds it: two directories that name the branch | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is found by its branch as the pull request check finds it: no directory that names the branch | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is found by its branch as the pull request check finds it: no directory at all | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is found by its branch as the pull request check finds it: a root at AgenticSeal's second name | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is found by its branch as the pull request check finds it: a branch named in a row inside a fence | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is found by its branch as the pull request check finds it: a branch named in a row inside an HTML comment | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is found by its branch as the pull request check finds it: a routing whose review is no answer the check knows | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is found by its branch as the pull request check finds it: a routing with no destination | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is found by its branch as the pull request check finds it: a routing that names two branches | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is found by its branch as the pull request check finds it: a routing that goes straight to the pull request and stops before it | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact is the directory the pull request check finds, which `python3` runs. |
| is none where the `routing.md` that | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | `workItemDirectory` reads files and starts no process, and the case starts git only to make its temporary repositories: a case *Scope*'s Out names, filed in #1065. |
| is none in a folder with | function now | process | `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` | Its fact holds against the directory the pull request check finds, which `python3` runs. |
| is found by a renamed branch | function now | process | `apps/desktop/src/daemon/routing-declaration.ts#withBranch` | Its fact is the directory the pull request check finds by the new name, which `python3` runs. |
| is not renamed in a routing | function now | logic | `apps/desktop/src/daemon/routing-declaration.ts#withBranch` | It joined `apps/desktop/test/routing-declaration-branch.test.ts`: it calls `withBranch` with routings given as text, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/chain-run.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| waits `STATE_MS` where the case names | function now | logic | `apps/desktop/test/chain-run.ts#client` | It joined `apps/desktop/test/chain-run-bounds.test.ts`: its client talks to a server in this process and moves `Date` alone, and it passed under the guard of `logic` with the case's end. |
| waits the bound the case names, | function now | logic | `apps/desktop/test/chain-run.ts#client` | It joined `apps/desktop/test/chain-run-bounds.test.ts`: its client talks to a server in this process and moves `Date` alone, and it passed under the guard of `logic` with the case's end. |
| waits the bound the case names | running system | process | - | Its fact is the bound of the wait for a daemon `standing` starts, waited out on the real clock. |
**H2, the `check:` lines the phase's moves meet (read).** `git grep -n -E '^check:.*apps/desktop/test/(claude-adapter|claude-role-launch|hooks|daemon-client|issues|github-search|pane-chain|workflow-choice|decision-record|chain-run)\.test\.ts( |$)' -- docs` at `cb7e41cc` lists 68 lines, 34 on each edition. None of them names `chain-run.test.ts`.

I read each line's rule, the paragraph above the line, against each case that left the file.
- A `from` quotes the line as #1020's `## Rule changes` leaves it where one of its operations changes the line. That holds for `docs/architecture.md` lines 86, 115, 143, 180, 205, 302 and 323, `docs/product.md` line 62, and their Korean twins. Otherwise a `from` quotes the line as the tree holds it at `cb7e41cc`.
- Line numbers are those at `cb7e41cc`, where no file under `docs/` differs from `82a0c90a`.
- A new file is added at the line's end. A `process` file is dropped where no case of the rule stays in it.
- Each Korean line stands at the same line number in its `.ko.md` edition, with the same text. Its section is the nearest heading above it there.
- A script wrote the items from my verdict on each rule, and the same `why` stands under both editions of a line.

- **A person stops the daemon from the app's menu, the app itself replaces only a daemon of another build that runs nothing, and the app stops no daemon but its own run folder's.** (`docs/architecture.md` line 41)
  The cases that left `daemon-client.test.ts` state that a `daemon.json` holding no build, or another one, names another build than the script, and when a daemon's lists show it runs nothing, which the rule's sentence on the window's load replacing a daemon states. The cases of the stop by a signal after a daemon answered with the file's token stay there.

  ```
  change
  file: docs/architecture.md
  section: Overall layout
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-client-reads.test.ts
  ```

- **사람은 앱 메뉴에서 데몬을 멈추고, 앱이 스스로 바꾸는 것은 아무것도 돌리지 않는 다른 빌드의 데몬뿐이며, 앱은 자기 실행 폴더의 데몬만 멈춥니다.** (`docs/architecture.ko.md` line 41)
  The cases that left `daemon-client.test.ts` state that a `daemon.json` holding no build, or another one, names another build than the script, and when a daemon's lists show it runs nothing, which the rule's sentence on the window's load replacing a daemon states. The cases of the stop by a signal after a daemon answered with the file's token stay there.

  ```
  change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-client-reads.test.ts
  ```

- **A turn that ends on an API error leaves its session waiting for the person.** (`docs/architecture.md` line 48)
  The case that the settings add a command hook for `StopFailure` among every event left `hooks.test.ts` for `hooks-files.test.ts`, and no case that stays there states the hook of a turn that ends on an API error.

  ```
  change
  file: docs/architecture.md
  section: Overall layout
  from: check: apps/desktop/test/agent-state.test.ts apps/desktop/test/agent-events.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-panes-sessions.test.ts apps/desktop/test/daemon-panes-agent-state.test.ts
  to: check: apps/desktop/test/agent-state.test.ts apps/desktop/test/agent-events.test.ts apps/desktop/test/daemon-panes-sessions.test.ts apps/desktop/test/daemon-panes-agent-state.test.ts apps/desktop/test/hooks-files.test.ts
  ```

- **API 오류로 끝난 턴은 그 세션을 사람을 기다리는 상태로 둡니다.** (`docs/architecture.ko.md` line 48)
  The case that the settings add a command hook for `StopFailure` among every event left `hooks.test.ts` for `hooks-files.test.ts`, and no case that stays there states the hook of a turn that ends on an API error.

  ```
  change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: check: apps/desktop/test/agent-state.test.ts apps/desktop/test/agent-events.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-panes-sessions.test.ts apps/desktop/test/daemon-panes-agent-state.test.ts
  to: check: apps/desktop/test/agent-state.test.ts apps/desktop/test/agent-events.test.ts apps/desktop/test/daemon-panes-sessions.test.ts apps/desktop/test/daemon-panes-agent-state.test.ts apps/desktop/test/hooks-files.test.ts
  ```

- **A pane's turn is bounded by two snapshots of its worktree, which the daemon writes when the prompt's hook event arrives and when the turn ends, and the prompt waits for the first.** (`docs/architecture.md` line 69)
  holds: The cases of the hook's connection held until the start snapshot settles, and of the hook's wait at most, stay in `hooks.test.ts`, and no case that left states a turn's snapshots.

- **터미널의 턴은 워크트리의 스냅숏 두 개로 경계를 짓습니다. 데몬은 프롬프트의 훅 이벤트가 올 때와 턴이 끝날 때 스냅숏을 쓰고, 프롬프트는 첫 스냅숏을 기다립니다.** (`docs/architecture.ko.md` line 69)
  holds: The cases of the hook's connection held until the start snapshot settles, and of the hook's wait at most, stay in `hooks.test.ts`, and no case that left states a turn's snapshots.

- **An update of the app ends no session: the daemon an earlier build started keeps running, and it is replaced only once it runs nothing or on the person's word.** (`docs/architecture.md` line 86)
  The cases of the lists that show a daemon runs nothing, and of lists it cannot read, which the rule's sentences on the load's replacement state, left `daemon-client.test.ts`, and the cases of the load that keeps or replaces a running stand-in daemon stay there.

  ```
  change
  file: docs/architecture.md
  section: What a session survives
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts apps/desktop/test/daemon-client-reads.test.ts
  ```

- **앱을 업데이트해도 세션은 끝나지 않습니다. 이전 빌드가 띄운 데몬은 계속 돌고, 아무것도 돌리지 않게 된 뒤에나 사람이 시킬 때에만 바꿉니다.** (`docs/architecture.ko.md` line 86)
  The cases of the lists that show a daemon runs nothing, and of lists it cannot read, which the rule's sentences on the load's replacement state, left `daemon-client.test.ts`, and the cases of the load that keeps or replaces a running stand-in daemon stay there.

  ```
  change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts apps/desktop/test/daemon-client-reads.test.ts
  ```

- **A headless run ends at its limit of 60 minutes or when a client stops it, and a CLI that does not exit at the signal is killed 2 seconds later.** (`docs/architecture.md` line 115)
  holds: The cases of the stop and the kill of a CLI stay in `claude-adapter.test.ts`, and no case that left states a run's limit or its stop.

- **headless 실행은 60분 한도에 이르거나 클라이언트가 멈추면 끝나고, 신호를 받고도 끝나지 않는 CLI는 2초 뒤에 강제로 끝냅니다.** (`docs/architecture.ko.md` line 115)
  holds: The cases of the stop and the kill of a CLI stay in `claude-adapter.test.ts`, and no case that left states a run's limit or its stop.

- **A headless session carries the last 2,000 characters its CLI printed on its error stream, and the window shows them under a failed session's error.** (`docs/architecture.md` line 118)
  holds: The case of the last `ERROR_OUTPUT_CHARS` characters of the error stream stays in `claude-adapter.test.ts`, and no case that left states the error stream.

- **headless 세션은 CLI가 오류 스트림에 찍은 마지막 2,000글자를 지니고, 창은 실패한 세션의 오류 밑에 그것을 보여 줍니다.** (`docs/architecture.ko.md` line 118)
  holds: The case of the last `ERROR_OUTPUT_CHARS` characters of the error stream stays in `claude-adapter.test.ts`, and no case that left states the error stream.

- **A role session holds only the tools its role is granted, and the daemon answers its permission requests by that grant, never through the person.** (`docs/architecture.md` line 121)
  The case that the adapter declares that it sets a session's tools by its role and reports permission requests left `claude-adapter.test.ts`, and no case that stays there states the grant or the permission requests. The case of each role's tools stays in `claude-role-launch.test.ts`.

  ```
  change
  file: docs/architecture.md
  section: Agent adapters
  from: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts
  to: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/claude-adapter-reads.test.ts
  ```

- **역할 세션은 그 역할이 허락받은 도구만 가지고, 그 세션의 권한 요청은 데몬이 그 허락에 따라 답하며 사람에게 넘기지 않습니다.** (`docs/architecture.ko.md` line 121)
  The case that the adapter declares that it sets a session's tools by its role and reports permission requests left `claude-adapter.test.ts`, and no case that stays there states the grant or the permission requests. The case of each role's tools stays in `claude-role-launch.test.ts`.

  ```
  change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts
  to: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/claude-adapter-reads.test.ts
  ```

- **A role session's commands run in the operating system's sandbox, which gives them the role's own place to write and refuses them the places the launch names.** (`docs/architecture.md` line 124)
  holds: The case of the sandbox each role's commands run in stays in `claude-role-launch.test.ts`, and the refusal of a launch given no places, which left, states no sentence of the sandbox's places.

- **역할 세션의 명령은 운영체제의 샌드박스 안에서 돌고, 샌드박스는 그 명령에 역할의 자리를 내주고 실행이 밝힌 곳에 쓰는 것을 거절합니다.** (`docs/architecture.ko.md` line 124)
  holds: The case of the sandbox each role's commands run in stays in `claude-role-launch.test.ts`, and the refusal of a launch given no places, which left, states no sentence of the sandbox's places.

- **An adapter reports what a turn used in one neutral shape, and every cost carries whether it is a value converted at API prices.** (`docs/architecture.md` line 127)
  holds: The cases of the cost marked as a charge or as converted stay in `claude-adapter.test.ts` and `claude-role-launch.test.ts`, and no case that left states a turn's cost.

- **어댑터는 한 턴이 쓴 것을 특정 회사에 묶이지 않은 한 가지 모양으로 알리고, 비용에는 그 값이 API 가격으로 환산한 값인지가 늘 함께 실립니다.** (`docs/architecture.ko.md` line 127)
  holds: The cases of the cost marked as a charge or as converted stay in `claude-adapter.test.ts` and `claude-role-launch.test.ts`, and no case that left states a turn's cost.

- **A person keeps several logins as accounts, each a config folder of the CLI's, and every session is launched with the account its nearest setting names.** (`docs/architecture.md` line 143)
  The cases that a Claude Code pane's command sets `CLAUDE_CONFIG_DIR` after the login profile ran, and that a shell of an account gets it in its environment, left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states an account. The case of the account's folder a CLI is launched with stays in `claude-adapter.test.ts`.

  ```
  change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/daemon-accounts-panes.test.ts apps/desktop/test/hooks-commands.test.ts
  ```

- **사람은 로그인 여러 개를 계정으로 두고, 계정 하나는 CLI의 설정 폴더 하나이며, 세션은 가장 가까운 설정이 가리키는 계정으로 뜹니다.** (`docs/architecture.ko.md` line 143)
  The cases that a Claude Code pane's command sets `CLAUDE_CONFIG_DIR` after the login profile ran, and that a shell of an account gets it in its environment, left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states an account. The case of the account's folder a CLI is launched with stays in `claude-adapter.test.ts`.

  ```
  change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/daemon-accounts-panes.test.ts apps/desktop/test/hooks-commands.test.ts
  ```

- **A Claude Code pane whose config folder keeps `projects` behind a link is told the real folder its memory stands under, so a write of its auto-memory asks nobody.** (`docs/architecture.md` line 152)
  Each case of `CLAUDE_CODE_REMOTE_MEMORY_DIR` in a pane's command left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states the memory folder.

  ```
  change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/claude-memory.test.ts
  to: check: apps/desktop/test/claude-memory.test.ts apps/desktop/test/hooks-commands.test.ts
  ```

- **설정 폴더의 `projects`가 링크인 Claude Code 칸에는 메모리가 실제로 놓인 폴더를 알려 주어, 자동 메모리를 쓸 때 아무에게도 묻지 않게 합니다.** (`docs/architecture.ko.md` line 152)
  Each case of `CLAUDE_CODE_REMOTE_MEMORY_DIR` in a pane's command left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states the memory folder.

  ```
  change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/claude-memory.test.ts
  to: check: apps/desktop/test/claude-memory.test.ts apps/desktop/test/hooks-commands.test.ts
  ```

- **A person refreshes the usage of an account that runs no session by a press, and nothing else starts a refresh.** (`docs/architecture.md` line 180)
  holds: The case of a refresh's run under the account's folder stays in `claude-adapter.test.ts`, and no case that left states a refresh.

- **사람은 세션이 돌지 않는 계정의 사용량을 단추를 눌러 새로 받고, 그 밖의 어떤 것도 새로 받기를 시작하지 않습니다.** (`docs/architecture.ko.md` line 180)
  holds: The case of a refresh's run under the account's folder stays in `claude-adapter.test.ts`, and no case that left states a refresh.

- **A role session's system prompt ends with one file the daemon writes: a head, then the core, the agent contract and the documents its stage names, each whole.** (`docs/architecture.md` line 193)
  The case that a rules file is named by the pair and a digest of its text left `claude-role-launch.test.ts`, which the rule's last sentence states, and the cases of the rules file each launch writes and hands the CLI stay there.

  ```
  change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts apps/desktop/test/claude-role-decisions.test.ts
  ```

- **역할 세션의 시스템 프롬프트는 데몬이 쓰는 파일 하나로 끝납니다. 그 파일은 머리말, core, 에이전트 계약, 그리고 그 단계가 밝히는 문서를 차례로 통째로 담습니다.** (`docs/architecture.ko.md` line 193)
  The case that a rules file is named by the pair and a digest of its text left `claude-role-launch.test.ts`, which the rule's last sentence states, and the cases of the rules file each launch writes and hands the CLI stay there.

  ```
  change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts apps/desktop/test/claude-role-decisions.test.ts
  ```

- **Under a repository's own inspector module, the inspector's documents after the two are the module's, and the template of the record it answers with follows them.** (`docs/architecture.md` line 196)
  holds: The case of the inspection launched from a repository's own module stays in `claude-role-launch.test.ts`, and no case that left states a module's documents.

- **저장소가 직접 둔 검수자 모듈에서는 두 문서 뒤에 오는 검수자의 문서가 그 모듈의 것이고, 그 뒤에 검수자가 답할 기록의 템플릿이 옵니다.** (`docs/architecture.ko.md` line 196)
  holds: The case of the inspection launched from a repository's own module stays in `claude-role-launch.test.ts`, and no case that left states a module's documents.

- **A role launch whose session does not list the agent it launched is failed.** (`docs/architecture.md` line 199)
  The cases of the first line's check, which lists the session's agents and the plugins that did not load, names the first plugin error as the reason and lets a session that lists the agent go on, left `claude-role-launch.test.ts`, and the cases of a launch failed and its CLI stopped stay there.

  ```
  change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/claude-role-launch.test.ts
  to: check: apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-role-decisions.test.ts
  ```

- **세션이 띄운 에이전트를 나열하지 않으면 그 역할 실행은 실패로 끝냅니다.** (`docs/architecture.ko.md` line 199)
  The cases of the first line's check, which lists the session's agents and the plugins that did not load, names the first plugin error as the reason and lets a session that lists the agent go on, left `claude-role-launch.test.ts`, and the cases of a launch failed and its CLI stopped stay there.

  ```
  change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/claude-role-launch.test.ts
  to: check: apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-role-decisions.test.ts
  ```

- **A Claude Code pane carries the Owl Chain where the folder it opens in holds Owlery's check.** (`docs/architecture.md` line 202)
  The cases of a pane's command with the bundle and the head, and of its `OWLERY_CHAIN`, `OWLERY_BASE` and `OWLERY_ROUTE`, left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states a pane on the Owl Chain. The cases of a folder that carries the chain, of the head and the direct head and of the files written into the run folder left `pane-chain.test.ts` for `pane-chain-texts.test.ts`, and the cases of the launcher `owl-chain` stay there.

  ```
  change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts apps/desktop/test/hooks-commands.test.ts apps/desktop/test/pane-chain-texts.test.ts
  ```

- **Claude Code 칸은 자기가 열리는 폴더에 Owlery의 검사가 있으면 Owl Chain을 싣습니다.** (`docs/architecture.ko.md` line 202)
  The cases of a pane's command with the bundle and the head, and of its `OWLERY_CHAIN`, `OWLERY_BASE` and `OWLERY_ROUTE`, left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states a pane on the Owl Chain. The cases of a folder that carries the chain, of the head and the direct head and of the files written into the run folder left `pane-chain.test.ts` for `pane-chain-texts.test.ts`, and the cases of the launcher `owl-chain` stay there.

  ```
  change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts apps/desktop/test/hooks-commands.test.ts apps/desktop/test/pane-chain-texts.test.ts
  ```

- **A Claude Code pane of a work item made from an issue is told where the issue's record is, in any folder.** (`docs/architecture.md` line 205)
  The cases of the paragraph of an issue's record in a pane's command left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states it.

  ```
  change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-creation-panes.test.ts
  to: check: apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-creation-panes.test.ts apps/desktop/test/hooks-commands.test.ts
  ```

- **이슈에서 만든 작업의 Claude Code 칸은 어느 폴더에서든 이슈의 기록이 어디 있는지 듣습니다.** (`docs/architecture.ko.md` line 205)
  The cases of the paragraph of an issue's record in a pane's command left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states it.

  ```
  change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-creation-panes.test.ts
  to: check: apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-creation-panes.test.ts apps/desktop/test/hooks-commands.test.ts
  ```

- **Where the person's Claude Code also loads a plugin that routes the work, a pane's route is still the one Owlery asks, and Owlery's two heads say so.** (`docs/architecture.md` line 208)
  The cases of the head and the direct head, which say that the route the person answered in Owlery is the work item's, left `pane-chain.test.ts` for `pane-chain-texts.test.ts`, and the cases that stay there, of the launchers, state nothing of the heads.

  ```
  change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/pane-chain.test.ts
  to: check: apps/desktop/test/pane-chain-texts.test.ts
  ```

- **사람의 Claude Code가 일의 경로를 정하는 플러그인을 함께 실어도 칸의 경로는 Owlery가 묻는 경로이고, Owlery의 두 머리말이 그렇게 말합니다.** (`docs/architecture.ko.md` line 208)
  The cases of the head and the direct head, which say that the route the person answered in Owlery is the work item's, left `pane-chain.test.ts` for `pane-chain-texts.test.ts`, and the cases that stay there, of the launchers, state nothing of the heads.

  ```
  change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/pane-chain.test.ts
  to: check: apps/desktop/test/pane-chain-texts.test.ts
  ```

- **A stage whose agent is a definition of the workflow's own is launched as the bundle's stage agent of its pair, and the definition reaches the session in its rules file.** (`docs/architecture.md` line 211)
  holds: The cases of a stage agent's launch stay in `claude-role-launch.test.ts`, and no case that left states a stage agent.

- **에이전트가 워크플로 자체의 정의인 단계는 그 짝의 묶음 단계 에이전트로 띄우고, 정의는 규칙 파일로 세션에 들어갑니다.** (`docs/architecture.ko.md` line 211)
  holds: The cases of a stage agent's launch stay in `claude-role-launch.test.ts`, and no case that left states a stage agent.

- **A repository names in its own tree the ignored files a new worktree gets and the command it runs, and Owlery writes neither file.** (`docs/architecture.md` line 302)
  The cases that a setup pane runs the repository's command in the person's login shell left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states a setup.

  ```
  change
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts
  to: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts apps/desktop/test/hooks-commands.test.ts
  ```

- **새 worktree가 받을, git이 무시하는 파일과 새 worktree에서 돌릴 명령은 저장소가 자기 트리에 적고, Owlery는 두 파일을 쓰지 않습니다.** (`docs/architecture.ko.md` line 302)
  The cases that a setup pane runs the repository's command in the person's login shell left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states a setup.

  ```
  change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts
  to: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts apps/desktop/test/hooks-commands.test.ts
  ```

- **Each work item holds ten consecutive ports of its own, which the daemon chooses, keeps with the work item and frees when the work item leaves its store or an archive removes its folder.** (`docs/architecture.md` line 323)
  The cases that a pane and a setup pane receive the block as `OWLERY_PORT`, `OWLERY_PORT_COUNT` and `PORT`, and that a process started from a pane drops that pane's block, left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states a port.

  ```
  change
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts
  to: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/hooks-commands.test.ts
  ```

- **작업마다 이어진 포트 열 개를 자기 것으로 가지며, 데몬이 그 묶음을 고르고 작업과 함께 두었다가 작업이 저장소 목록에서 빠지거나 보관이 작업의 폴더를 지울 때 놓아 줍니다.** (`docs/architecture.ko.md` line 323)
  The cases that a pane and a setup pane receive the block as `OWLERY_PORT`, `OWLERY_PORT_COUNT` and `PORT`, and that a process started from a pane drops that pane's block, left `hooks.test.ts` for `hooks-commands.test.ts`, and no case that stays there states a port.

  ```
  change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts
  to: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/hooks-commands.test.ts
  ```

- **In a pane the session runs each stage, and the chain command keeps the order and writes each record.** (`docs/architecture.md` line 400)
  holds: The cases of the launcher `owl-chain` run with the Node it was given stay in `pane-chain.test.ts`, and the cases that left state nothing of the chain command.

- **칸에서는 세션이 단계를 돌리고, 체인 명령이 순서를 지키고 기록을 씁니다.** (`docs/architecture.ko.md` line 400)
  holds: The cases of the launcher `owl-chain` run with the Node it was given stay in `pane-chain.test.ts`, and the cases that left state nothing of the chain command.

- **After a cleared inspection the daemon pushes the commit it read as the branch's head and opens the pull request through the person's `gh`, and a chain that ends without one opens none.** (`docs/architecture.md` line 418)
  holds: The cases of the calls of `gh issue` stay in `issues.test.ts`, and the readers of what `gh` printed, which left, state no sentence of the stage's pull request or of which calls the daemon makes.

- **검수가 합격하면 데몬은 브랜치의 head로 읽은 커밋을 올리고 사람의 `gh`로 PR을 열며, 합격한 검수 없이 끝난 체인은 PR을 열지 않습니다.** (`docs/architecture.ko.md` line 418)
  holds: The cases of the calls of `gh issue` stay in `issues.test.ts`, and the readers of what `gh` printed, which left, state no sentence of the stage's pull request or of which calls the daemon makes.

- **The minimum supported version of Claude Code is 2.1.329, and the daemon tells the person to update where the installed one is older.** (`docs/architecture.md` line 501)
  The cases that name 2.1.329 as the oldest version checked and give the notice's words for an older one left `claude-adapter.test.ts`, and the cases that a first line naming an older version or none fails the check left `claude-role-launch.test.ts`. The cases of the CLI run with `--version` and of a launch failed and stopped stay in each.

  ```
  change
  file: docs/architecture.md
  section: Options for launching Claude Code
  from: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/view-connection.test.ts
  to: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/claude-adapter-reads.test.ts apps/desktop/test/claude-role-decisions.test.ts
  ```

- **지원하는 Claude Code의 최소 버전은 2.1.329이고, 설치된 버전이 그보다 낮으면 데몬이 업데이트하라고 알립니다.** (`docs/architecture.ko.md` line 501)
  The cases that name 2.1.329 as the oldest version checked and give the notice's words for an older one left `claude-adapter.test.ts`, and the cases that a first line naming an older version or none fails the check left `claude-role-launch.test.ts`. The cases of the CLI run with `--version` and of a launch failed and stopped stay in each.

  ```
  change
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  from: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/view-connection.test.ts
  to: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/claude-adapter-reads.test.ts apps/desktop/test/claude-role-decisions.test.ts
  ```

- **| Principle | What Owlery holds, and where |** (`docs/iadd.md` line 34)
  holds: The case of the five names a launched CLI's environment holds stays in `claude-adapter.test.ts`, and no case that left states a principle's row.

- **| 원칙 | Owlery가 지키는 것과 그 자리 |** (`docs/iadd.ko.md` line 34)
  holds: The case of the five names a launched CLI's environment holds stays in `claude-adapter.test.ts`, and no case that left states a principle's row.

- **The direct route keeps the window's work item and makes none in the records.** (`docs/iadd.md` line 87)
  holds: The cases of a work item's directory found by its branch stay in `decision-record.test.ts`, and the refusals of a rename, which left, state nothing of the direct route.

- **직접 경로는 창의 작업을 그대로 두고, 기록에는 작업을 만들지 않습니다.** (`docs/iadd.ko.md` line 87)
  holds: The cases of a work item's directory found by its branch stay in `decision-record.test.ts`, and the refusals of a rename, which left, state nothing of the direct route.

- **The Owl Chain's two files ship in the role bundle, `workflows/owl-chain.json` and `inspectors/owl-chain.json`, and `apps/desktop/role-bundle/README.md` *The Owl Chain's two files* describes them.** (`docs/iadd.md` line 177)
  The case that a role launch starts no session where the bundle's workflow is refused, naming the file and the key, left `claude-role-launch.test.ts`, and the cases of each stage read from the workflow file in a launch stay there.

  ```
  change
  file: docs/iadd.md
  section: A workflow as data
  from: check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts
  to: check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/claude-role-decisions.test.ts
  ```

- **Owl Chain의 두 파일 `workflows/owl-chain.json`과 `inspectors/owl-chain.json`은 역할 묶음에 들어 있고, `apps/desktop/role-bundle/README.md` *The Owl Chain's two files*가 둘을 설명합니다.** (`docs/iadd.ko.md` line 177)
  The case that a role launch starts no session where the bundle's workflow is refused, naming the file and the key, left `claude-role-launch.test.ts`, and the cases of each stage read from the workflow file in a launch stay there.

  ```
  change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts
  to: check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/claude-role-decisions.test.ts
  ```

- **A stage runs on the first of these that names a model:** (`docs/iadd.md` line 180)
  holds: The cases of the model a role is launched on stay in `claude-role-launch.test.ts`, and no case that left states a model.

- **단계는 다음 가운데 모델을 처음 밝히는 것의 모델로 돕니다.** (`docs/iadd.ko.md` line 180)
  holds: The cases of the model a role is launched on stay in `claude-role-launch.test.ts`, and no case that left states a model.

- **A stage's agent definition of a workflow's own changes the stage's prompt and nothing else: it names its role, and states no tool, no model and no other setting.** (`docs/iadd.md` line 189)
  holds: The cases of a stage under a definition of the workflow's own stay in `claude-role-launch.test.ts`, and no case that left states a definition.

- **워크플로 자체의 단계 에이전트 정의는 그 단계의 프롬프트만 바꿉니다. 정의는 자기 역할을 밝히고, 도구도 모델도 다른 설정도 적지 않습니다.** (`docs/iadd.ko.md` line 189)
  holds: The cases of a stage under a definition of the workflow's own stay in `claude-role-launch.test.ts`, and no case that left states a definition.

- **A work item runs the workflow its `routing.md` names in the row `Workflow`, otherwise the one `agentory/config.json` names under the key `Workflow`, otherwise the Owl Chain.** (`docs/iadd.md` line 214)
  The cases of the choice by the row, then the key, then the Owl Chain, and of the refusal of a row or a key that does not read, left `workflow-choice.test.ts`, and the cases of the choice read at a commit and of the paths a branch changed stay there.

  ```
  change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts
  to: check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/workflow-choice-names.test.ts
  ```

- **작업은 자기 `routing.md`의 `Workflow` 행이 밝힌 워크플로로 돌고, 그 행이 없으면 `agentory/config.json`의 `Workflow` 키가 밝힌 워크플로로, 그것도 없으면 Owl Chain으로 돕니다.** (`docs/iadd.ko.md` line 214)
  The cases of the choice by the row, then the key, then the Owl Chain, and of the refusal of a row or a key that does not read, left `workflow-choice.test.ts`, and the cases of the choice read at a commit and of the paths a branch changed stay there.

  ```
  change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts
  to: check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/workflow-choice-names.test.ts
  ```

- **A person finds a shared workflow or inspector module across GitHub by the topic `owlery-workflow` its repository carries, and sees before adopting how many copies on GitHub name its source and which repositories hold them.** (`docs/iadd.md` line 220)
  The cases of the words that say GitHub's limit of searches and the time of its reset left `github-search.test.ts`, and the cases of the calls that say why, `gh` without its login and a search refused at the limit among them, stay there.

  ```
  change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: check: apps/desktop/test/github-search.test.ts apps/desktop/test/github-answers.test.ts apps/desktop/test/shared-search.test.ts apps/desktop/test/shared-users.test.ts apps/desktop/test/publish-mark.test.ts apps/desktop/test/daemon-shared-github.test.ts
  to: check: apps/desktop/test/github-search.test.ts apps/desktop/test/github-answers.test.ts apps/desktop/test/shared-search.test.ts apps/desktop/test/shared-users.test.ts apps/desktop/test/publish-mark.test.ts apps/desktop/test/daemon-shared-github.test.ts apps/desktop/test/github-search-limit.test.ts
  ```

- **사람은 나눠 쓰는 워크플로나 검수자 모듈을 그 저장소가 단 토픽 `owlery-workflow`로 GitHub 전체에서 찾고, 받아들이기 전에 그 출처를 밝힌 사본이 GitHub에 몇 개 있고 어느 저장소에 있는지 봅니다.** (`docs/iadd.ko.md` line 220)
  The cases of the words that say GitHub's limit of searches and the time of its reset left `github-search.test.ts`, and the cases of the calls that say why, `gh` without its login and a search refused at the limit among them, stay there.

  ```
  change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: check: apps/desktop/test/github-search.test.ts apps/desktop/test/github-answers.test.ts apps/desktop/test/shared-search.test.ts apps/desktop/test/shared-users.test.ts apps/desktop/test/publish-mark.test.ts apps/desktop/test/daemon-shared-github.test.ts
  to: check: apps/desktop/test/github-search.test.ts apps/desktop/test/github-answers.test.ts apps/desktop/test/shared-search.test.ts apps/desktop/test/shared-users.test.ts apps/desktop/test/publish-mark.test.ts apps/desktop/test/daemon-shared-github.test.ts apps/desktop/test/github-search-limit.test.ts
  ```

- **Whoever made it does not clear it.** (`docs/iadd.md` line 233)
  holds: The case of each role's tools, none that writes a file for a stage that reviews or inspects, stays in `claude-role-launch.test.ts`, and no case that left states an invariant.

- **만든 쪽은 합격시키지 않는다.** (`docs/iadd.ko.md` line 233)
  holds: The case of each role's tools, none that writes a file for a stage that reviews or inspects, stays in `claude-role-launch.test.ts`, and no case that left states an invariant.

- **The "New work item" form takes the work item's route and where its run ends at the creation, and the work item's view changes them later.** (`docs/product.md` line 62)
  The cases that a Claude Code pane is named the work item's route in `OWLERY_ROUTE`, and that a pane on the direct route carries no bundle, left `hooks.test.ts` for `hooks-commands.test.ts`, and the case of the direct head's trailer left `pane-chain.test.ts` for `pane-chain-texts.test.ts`. No case that stays in either states the route.

  ```
  change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts
  to: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts apps/desktop/test/hooks-commands.test.ts apps/desktop/test/pane-chain-texts.test.ts
  ```

- **"New work item" 양식은 작업의 경로와 실행이 끝나는 곳을 작업을 만들 때 받고, 작업 화면이 나중에 그것을 바꿉니다.** (`docs/product.ko.md` line 62)
  The cases that a Claude Code pane is named the work item's route in `OWLERY_ROUTE`, and that a pane on the direct route carries no bundle, left `hooks.test.ts` for `hooks-commands.test.ts`, and the case of the direct head's trailer left `pane-chain.test.ts` for `pane-chain-texts.test.ts`. No case that stays in either states the route.

  ```
  change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts
  to: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts apps/desktop/test/hooks-commands.test.ts apps/desktop/test/pane-chain-texts.test.ts
  ```

- **A work item can start from an open issue of its repository on GitHub, and it carries the issue as the issue stood when the work item was made.** (`docs/product.md` line 65)
  The case that a pull request's number is refused left `issues.test.ts`, and the cases of the list, the assigned issues first, and of the search stay there.

  ```
  change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/view-issue-field.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/work-item-form.test.ts
  to: check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/view-issue-field.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/issues-text.test.ts
  ```

- **작업은 GitHub에 있는 저장소의 열린 이슈에서 시작할 수 있고, 작업을 만든 때의 이슈를 그대로 지닙니다.** (`docs/product.ko.md` line 65)
  The case that a pull request's number is refused left `issues.test.ts`, and the cases of the list, the assigned issues first, and of the search stay there.

  ```
  change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/view-issue-field.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/work-item-form.test.ts
  to: check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/view-issue-field.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/issues-text.test.ts
  ```
