# Phase 2: 1796865002-dead-useless-and-duplicated-cases-stand

## What this phase found

**The lister at the phase's base.** `node apps/desktop/scripts/case-candidates.mjs` ran from the repository's top at `331b4223`. It exited 0, wrote nothing to its error stream, and printed 279 lines. For this phase's methods it printed:
- `gated`: 42 lines.
- `unreached`: 69 lines of `export` and 3 of `file`.
- `unasserted`: 19 lines.

These are the same counts phase 1 read at `5e8c960d`. They stand under twice G2's counts, so the phase read them without a cut (`frame/plan.md` *Phases*).

**The frame holds, as its one correction row corrects it.** The build stands on *Scope* items 3, 4 and 5, H2, A5, A6 and A8 as written, judged against `frame/design.md` and `frame/plan.md` at `331b4223`. The correction row places #1166's member rows in that work item's phase records and in the `answer:` of its round closes. The members this phase met are M44 and M45, the cases after `running-case-mark.test.ts:46` and `:72`. Their rows stand in `frame/design.md:98-99` and in the close of finding 2 of `trail/rounds/round-1.md` of `agentory/threads/1796864582-the-cases-that-bound-a-clock-reading-assert-the-machines-speed/`.

**The phase removes no case and no export, so it changes no file under `apps/desktop`.** Each candidate is `not taken` or `kept for an issue`, as the table below gives. So `## Removes` of `frame/design.md` takes no row from this phase, and no `check:` line loses a case. Every candidate's `Check lines` cell reads so.

**How each method was read.**
- *`gated`.* Each gate's variable was read where it is set: `apps/desktop/package.json`'s scripts, `apps/desktop/scripts/layers.mjs#filesAtOnce` for `ROOM` of `suite-turn.test.ts`, and each file's own constant. The runs the repository makes are the launcher's on the owner's Mac, the `macos-latest` jobs of `check.yml`, and each script of `apps/desktop/package.json` (*Scope* item 3). Every gate is set by one of them. `node -e` over `filesAtOnce` printed 2 for 3 cores and 8 for 12, so `ROOM` holds on both machines. Three cases run only where a person adds `OWLERY_PANE_ACCOUNT` to `pnpm run pane:memory` or `pnpm run pane:first-start`. No script sets that variable. The files' opening comments name it, and a signed-in account is each case's own fact, so the phase does not read these cases as run by nothing.
- *`unreached`, `export`.* *Scope* item 4 does not take an export that its own file uses. A probe parsed each export's own file with the `typescript` package and counted the identifiers of its name other than at the declaration. The probe is `test_tmp_ownuse.mjs`, in `<scratchpad>/1796865002-dead-useless-and-duplicated-cases-stand/phase-2/`. It found 65 of the 69 exports used in their own file, and each row names the first line of that use. Four exports have no such use:
  - `apps/desktop/vitest.config.mts` names two of these files by path: `default` of `app-build.ts` and `spawn` of `pty-guard.ts`.
  - The other two, `_repo` and `_unsent`, are the bindings of a rest destructuring. Such a binding leaves a property out of an export that other files import.
- *`unreached`, `file`.* Each of the three files tests a helper of the suite that stands under `apps/desktop/test`. A change of that helper fails the file, so none of the three is `dead`.
- *`unasserted`.* Each body was read with the helper or the wait it calls. Every body but one fails at a helper's `expect` or at a wait's bound on what its title names. Two of them are no checks at all: they are the inputs of the case after them. The one other body is `daemon-panes-setup.test.ts:124`. Its title names the shell `SHELL` names, and its wait reads a line that any shell prints. The mutants below show it.

**The two cases G6 names, and the cases met in this phase's mutant runs.** The case of `daemon.test.ts` is `not taken`. The case of `chain-start.test.ts` and the case of `daemon-panes-setup.test.ts:124` are each `useless` in one fact their title names that no other case holds, so each is `kept for an issue` (A8). The text of each issue stands in the scratch folder named above:
- `issue-chain-start-exit-order.md` for the case of `chain-start.test.ts`.
- `issue-setup-under-shell.md` for the case of `daemon-panes-setup.test.ts:124`.

Of the mutant runs' green cases, no other title names the behaviour its mutant broke. The phase read the titles of the files each run took for the words of that behaviour.

**For phase 3 and the orchestrator, the count of `frame/questions.md` Q3.** One row of this record has a `Method` of H1's four names and reads `removed`, `merged` or `kept for an issue`: the row of `daemon-panes-setup.test.ts:124`, whose method is `unasserted`. The row of `chain-start.test.ts` reads `named by #1156`, so the count leaves it out.

**Each mutant, as typed in the worktree's top, then the verdict line it printed first.** The output that follows a verdict line is the run's own. The paths are written from the worktree's top, and `--cwd` was typed as the worktree's absolute path to `apps/desktop`. After each run, `git status --porcelain` printed nothing (A6).

The case of `daemon.test.ts`, under the load's judgment of a running chain in `runsNothing`. The case failed at `daemon.test.ts:243`, `expected true to be false`:

```
agentic mutate apps/desktop/src/main/daemon-client.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon.test.ts --testNamePattern 'sends in .ready. lists that a load reads'" --replace 'typeof item.chain.state === "string" && item.chain.state !== "running"' 'typeof item.chain.state === "string"'
red: the cases failed against the mutation (exit 1) (6.7s)
```

The same mutant against the `logic` cases of `runsNothing`. It failed "is false of lists that hold a running chain":

```
agentic mutate apps/desktop/src/main/daemon-client.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-client-reads.test.ts" --replace 'typeof item.chain.state === "string" && item.chain.state !== "running"' 'typeof item.chain.state === "string"'
red: the cases failed against the mutation (exit 1) (1.5s)
```

The case of `daemon.test.ts`, under a daemon that lists the chain as `rested` while its gate works. The case failed at `daemon.test.ts:242`:

```
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon.test.ts --testNamePattern 'sends in .ready. lists that a load reads'" --replace 'this.chainStart.chainSet(item.id, { ...listing, says: withGateInput(gateRunningSays(check)' 'this.chainStart.chainSet(item.id, { ...listing, state: "rested", says: withGateInput(gateRunningSays(check)'
red: the cases failed against the mutation (exit 1) (6.5s)
```

The same mutant against the other two test files that call `runsNothing`:

```
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-panes-alive.test.ts test/daemon-client-reads.test.ts" --replace 'this.chainStart.chainSet(item.id, { ...listing, says: withGateInput(gateRunningSays(check)' 'this.chainStart.chainSet(item.id, { ...listing, state: "rested", says: withGateInput(gateRunningSays(check)'
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (10.9s)
```

The case of `chain-start.test.ts`, under a stage's stop that the daemon no longer awaits:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-start.test.ts --testNamePattern 'ends each stage.s process before the next stage starts'" --replace 'await (await session.started)?.stop();' 'void (await session.started)?.stop();'
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (6.8s)
```

The same mutant against every test file outside the layer `app` whose cases see a stage's stop or exit. A file is on that list where its cases record a stage's stop and exit through `chain-roles.ts#noted`, give an adapter a `stop` of their own, or use `daemon-role-sessions-cases.ts`. The list is built from what can show the mutant, and it holds 34 files. The fake adapter's stop has nothing to wait for (`src/daemon/adapters/fake.ts:135`). `<files>` is `b1-files.txt` of the scratch folder:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs <files>"  --replace 'await (await session.started)?.stop();' 'void (await session.started)?.stop();'
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (175.2s)
```

The case of `chain-start.test.ts`, under a stage that is never stopped. It failed at `chain-start.test.ts:284`, its list of events:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-start.test.ts --testNamePattern 'ends each stage.s process before the next stage starts'" --replace 'await (await session.started)?.stop();' 'await session.started;'
red: the cases failed against the mutation (exit 1) (6.9s)
```

The case of `chain-start.test.ts`, under a gate the daemon takes as passed 10 ms after its start. It failed at `chain-start.test.ts:286` with "the inspector starts, and the gate's process lives":

```
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-start.test.ts --testNamePattern 'ends each stage.s process before the next stage starts'" --replace 'const end = await started.ended;' 'const end = await Promise.race([started.ended, new Promise((resolve) => setTimeout(() => resolve({ exitCode: 0, signal: null, error: null, output: "" }), 10))]);'
red: the cases failed against the mutation (exit 1) (6.5s)
```

The issue's own mutant, run again at the base, against both named cases. It drops the case's command from the gate's environment, so the gate runs `true`:

```
agentic mutate apps/desktop/test/chain-run.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon.test.ts test/chain-start.test.ts --testNamePattern 'sends in .ready. lists that a load reads|ends each stage.s process before the next stage starts'" --replace 'gateEnv: gateCommand === undefined ? gateEnv : { ...gateEnv, [GATE_GIVEN_VARIABLE]: gateCommand },' 'gateEnv,'
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (7.9s)
```

The case of `daemon-panes-setup.test.ts:124`, in one batch, then its last line:
- Mutant 1 has the daemon's fallback hand no environment, so the command runs in `/bin/zsh`.
- Mutant 2 has the fallback hand no block. It turned red at the case's wait for the ports' line, whose bound is 30 s.

```
agentic mutate apps/desktop/src/daemon/daemon-panes.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-panes-setup.test.ts --testNamePattern 'where the daemon.s options name no setup command'" --replace 'setupPaneCommand(process.env, text, id, null, ports)' 'setupPaneCommand({}, text, id, null, ports)' --replace 'setupPaneCommand(process.env, text, id, null, ports)' 'setupPaneCommand(process.env, text, id, null, null)'
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (34.8s)
```

Mutant 1 against each test file whose cases make a setup command, as a search for `worktreesetup` and the helpers that write one prints them, outside the layer `app`, with `gate-environment.test.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-panes.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-handover-pane.test.ts test/daemon-archive-panes.test.ts test/daemon-archive.test.ts test/daemon-machine-queue.test.ts test/daemon-panes-setup-no-pane.test.ts test/daemon-panes-setup.test.ts test/hooks-commands.test.ts test/gate-environment.test.ts test/worktree-setup.test.ts" --replace 'setupPaneCommand(process.env, text, id, null, ports)' 'setupPaneCommand({}, text, id, null, ports)'
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (23.8s)
```

The shell that `setupPaneCommand` reads from `SHELL`, against the case, then against the `logic` cases of `setupPaneCommand`. The second run failed "runs the command a repository names whole in the user's interactive login shell":

```
agentic mutate apps/desktop/src/daemon/hooks.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-panes-setup.test.ts --testNamePattern 'where the daemon.s options name no setup command'" --replace 'command: env.SHELL || "/bin/zsh", args: ["-l", "-i", "-c", command]' 'command: "/bin/zsh", args: ["-l", "-i", "-c", command]'
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (3.2s)
```

```
agentic mutate apps/desktop/src/daemon/hooks.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/hooks-commands.test.ts" --replace 'command: env.SHELL || "/bin/zsh", args: ["-l", "-i", "-c", command]' 'command: "/bin/zsh", args: ["-l", "-i", "-c", command]'
red: the cases failed against the mutation (exit 1) (1.6s)
```

**The suite commands of the phase.** The phase changed no file under `apps/desktop` and no document. So no test file is a changed file, no case is owed a slowed run, and `test:app` is not owed. All ran at the phase's base `331b4223`:
- `pnpm run typecheck`, in `apps/desktop`, exited 0.
- `node scripts/documents-check.mjs`, from the top, exited 0. Its last line was "The documents' leg passed: 8 documents, each with its Korean twin."
- For the phase's paths, `node apps/desktop/scripts/tests-reading.mjs` printed no test file. Those paths are this record, `frame/plan.md` and `gaps.md`. So no file's run is owed. The run on the real path is the mutant runs above, each of them in the repository's own file through the launcher.

**The record of the sweep (H2).**

| Candidate | Method | Verdict | Kind | Grounds | Check lines |
|---|---|---|---|---|---|
| `apps/desktop/test/diff-view.test.ts:324` "opens the worktree's file of a file too large …", `it.runIf(EDITORS.length > 0)` | `gated` | not taken | | runs where an editor is installed, as on the owner's Mac, where G2's four whole-run records name no case of this file that neither passed nor failed | `docs/architecture.md:631`, `docs/product.md:140`; no case removed |
| `apps/desktop/test/find-bar.test.ts:122` "finds a line past the first screen at Command+F, …", `it.runIf(process.platform === "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | none names the file |
| `apps/desktop/test/find-bar.test.ts:139` "goes to the next older match at Enter and …", `it.runIf(process.platform === "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | none names the file |
| `apps/desktop/test/find-bar.test.ts:179` "counts the matches the pane printed after the search …", `it.runIf(process.platform === "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | none names the file |
| `apps/desktop/test/find-bar.test.ts:208` "counts one spelling with "Match case", searches no pattern …", `it.runIf(process.platform === "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | none names the file |
| `apps/desktop/test/find-bar.test.ts:238` "closes at Escape in its field with its marks …", `it.runIf(process.platform === "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | none names the file |
| `apps/desktop/test/keep-awake-hold.test.ts:37` "the hold on the Mac's idle sleep", `describe.skipIf(process.platform !== "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | `docs/architecture.md:39`; no case removed |
| `apps/desktop/test/keep-awake.test.ts:24` "keeping the Mac awake in the built app", `describe.skipIf(process.platform !== "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | `docs/architecture.md:39`; no case removed |
| `apps/desktop/test/korean-input.test.ts:168` "the typed run", `describe.runIf(TYPED)` | `gated` | not taken | | `pnpm run korean:typed` sets `OWLERY_KOREAN_TYPED=1`, which `TYPED` reads (`korean-input.test.ts:40`) | `docs/roadmap.md:32`; no case removed |
| `apps/desktop/test/korean-input.test.ts:45` "Korean typed into a terminal pane", `describe.skipIf(TYPED)` | `gated` | not taken | | runs in every run but `pnpm run korean:typed`, whose run the other group is | `docs/roadmap.md:32`; no case removed |
| `apps/desktop/test/launch.test.ts:20` "the launch measurement", `describe.runIf(MEASURE)` | `gated` | not taken | | `pnpm run measure:launch` sets the variable this gate reads | none names the file |
| `apps/desktop/test/machine-dialog.test.ts:242` "the new work item form and the stage of …", `describe.skipIf(process.platform !== "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | none names the file |
| `apps/desktop/test/machine-dialog.test.ts:28` "the Machine dialog in the built app", `describe.skipIf(process.platform !== "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | none names the file |
| `apps/desktop/test/machine-dialog.test.ts:339` "the sessions that wait for the machine, in the …", `describe.skipIf(process.platform !== "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | none names the file |
| `apps/desktop/test/memory.test.ts:15` "the memory measurement", `describe.runIf(MEASURE)` | `gated` | not taken | | `pnpm run measure:memory` sets the variable this gate reads | none names the file |
| `apps/desktop/test/pane-first-start.test.ts:107` "a new account's first Claude Code pane with the …", `describe.skipIf(!RUN)` | `gated` | not taken | | `pnpm run pane:first-start` sets the variable this gate reads | none names the file |
| `apps/desktop/test/pane-first-start.test.ts:177` "starts a real Claude Code pane under the account …", `it.skipIf(ACCOUNT === "")` | `gated` | not taken | | `pnpm run pane:first-start` runs the file, and the case runs where the person adds `OWLERY_PANE_ACCOUNT`, as the file's opening comment says; a signed-in account is the case's own fact | none names the file |
| `apps/desktop/test/pane-links.test.ts:531` "asks for an editor at the first click on …", `it.runIf(EDITORS.length > 0)` | `gated` | not taken | | runs where an editor is installed, as on the owner's Mac, where G2's four whole-run records name no case of this file that neither passed nor failed | `docs/architecture.md:645`; no case removed |
| `apps/desktop/test/pane-memory.test.ts:249` "writes a memory file in the real memory folder …", `it.skipIf(ACCOUNT === "")` | `gated` | not taken | | `pnpm run pane:memory` runs the file, and the case runs where the person adds `OWLERY_PANE_ACCOUNT`, as the file's opening comment says; a signed-in account is the case's own fact | none names the file |
| `apps/desktop/test/pane-memory.test.ts:258` "writes a memory file in the real memory folder …", `it.skipIf(ACCOUNT === "")` | `gated` | not taken | | `pnpm run pane:memory` runs the file, and the case runs where the person adds `OWLERY_PANE_ACCOUNT`, as the file's opening comment says; a signed-in account is the case's own fact | none names the file |
| `apps/desktop/test/pane-memory.test.ts:62` "a Claude Code pane's auto-memory under a config folder …", `describe.skipIf(!RUN)` | `gated` | not taken | | `pnpm run pane:memory` sets the variable this gate reads | none names the file |
| `apps/desktop/test/pane-session.test.ts:44` "a real Claude Code pane on the owl chain, …", `describe.skipIf(!RUN)` | `gated` | not taken | | `pnpm run pane:run` sets the variable this gate reads | none names the file |
| `apps/desktop/test/role-session.test.ts:190` "a role session of the person's own claude: a …", `describe.skipIf(!RUN && !REFUSAL && !FRAMER_RUN && !CRAFTER_RUN && !CUT_RUN && !PROOFER_RUN)` | `gated` | not taken | | the scripts `role:run`, `role:run:*` and `role:refusal*` of `apps/desktop/package.json` set `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL` to the value this gate reads (`role-session.test.ts:175-188`) | `docs/architecture.md:124`; no case removed |
| `apps/desktop/test/role-session.test.ts:305` "frames an issue of Owlery's own through the daemon's …", `it.skipIf(!FRAMER_RUN)` | `gated` | not taken | | the scripts `role:run`, `role:run:*` and `role:refusal*` of `apps/desktop/package.json` set `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL` to the value this gate reads (`role-session.test.ts:175-188`) | `docs/architecture.md:124`; no case removed |
| `apps/desktop/test/role-session.test.ts:383` "builds the frame of two phases of test/fixtures/build-run/ through …", `it.skipIf(!CRAFTER_RUN)` | `gated` | not taken | | the scripts `role:run`, `role:run:*` and `role:refusal*` of `apps/desktop/package.json` set `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL` to the value this gate reads (`role-session.test.ts:175-188`) | `docs/architecture.md:124`; no case removed |
| `apps/desktop/test/role-session.test.ts:465` "ends with SIGKILL a daemon in a process of …", `it.skipIf(!CUT_RUN)` | `gated` | not taken | | the scripts `role:run`, `role:run:*` and `role:refusal*` of `apps/desktop/package.json` set `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL` to the value this gate reads (`role-session.test.ts:175-188`) | `docs/architecture.md:124`; no case removed |
| `apps/desktop/test/role-session.test.ts:598` "reviews one small committed change in round 1 of …", `it.skipIf(!PROOFER_RUN)` | `gated` | not taken | | the scripts `role:run`, `role:run:*` and `role:refusal*` of `apps/desktop/package.json` set `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL` to the value this gate reads (`role-session.test.ts:175-188`) | `docs/architecture.md:124`; no case removed |
| `apps/desktop/test/role-session.test.ts:716` "answers from its definition, from the appended rules and …", `it.skipIf(!RUN)` | `gated` | not taken | | the scripts `role:run`, `role:run:*` and `role:refusal*` of `apps/desktop/package.json` set `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL` to the value this gate reads (`role-session.test.ts:175-188`) | `docs/architecture.md:124`; no case removed |
| `apps/desktop/test/role-session.test.ts:732` "runs the real CLI against a stand-in model, at …", `it.skipIf(!REFUSAL)` | `gated` | not taken | | the scripts `role:run`, `role:run:*` and `role:refusal*` of `apps/desktop/package.json` set `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL` to the value this gate reads (`role-session.test.ts:175-188`) | `docs/architecture.md:124`; no case removed |
| `apps/desktop/test/screenshot-command.test.ts:13` "the screenshot command, without the app", `describe.skipIf(RUN)` | `gated` | not taken | | runs in every run but `pnpm run screenshots`, which runs the other file's group | `docs/design.md:560`; no case removed |
| `apps/desktop/test/screenshots.test.ts:229` "the screenshots of the built app", `describe.skipIf(!RUN)` | `gated` | not taken | | `pnpm run screenshots` sets `OWLERY_SCREENSHOTS=1`, which `RUN` reads (`screenshots-scene.ts:18`) | `docs/design.md:560`, `docs/design.md:563`, `docs/design.md:566`, `docs/design.md:574`, `docs/design.md:577`, `docs/design.md:580`, `docs/design.md:583`, `docs/design.md:586`, `docs/design.md:589`, `docs/design.md:592`, `docs/design.md:595`, `docs/design.md:598`, `docs/design.md:601`, `docs/design.md:604`, `docs/design.md:607`, `docs/design.md:610`, `docs/design.md:616`, `docs/design.md:619`, `docs/design.md:622`; no case removed |
| `apps/desktop/test/suite-environment-reads.test.ts:34` "puts on macOS a folder of the run's own …", `it.runIf(process.platform === "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | `docs/testing.md:52`; no case removed |
| `apps/desktop/test/suite-environment.test.ts:53` "gives, with the git xcrun names, a PATH whose …", `it.runIf(process.platform === "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | `docs/testing.md:52`; no case removed |
| `apps/desktop/test/suite-turn.test.ts:399` "starts a run of one file beside a run …", `it.skipIf(!ROOM)` | `gated` | not taken | | `ROOM` holds on a machine of three cores or more (`suite-turn.test.ts:42`): `filesAtOnce` gives 8 of the owner's 12 and 2 of the hosted runner's 3, so every run runs the case | `docs/testing.md:152`, `docs/testing.md:168`; no case removed |
| `apps/desktop/test/suite-turn.test.ts:419` "holds the turn while it waits for many slots, …", `it.skipIf(!ROOM)` | `gated` | not taken | | `ROOM` holds on a machine of three cores or more (`suite-turn.test.ts:42`): `filesAtOnce` gives 8 of the owner's 12 and 2 of the hosted runner's 3, so every run runs the case | `docs/testing.md:152`, `docs/testing.md:168`; no case removed |
| `apps/desktop/test/suite-turn.test.ts:442` "of the runs started together, one holds its slots …", `it.skipIf(!ROOM)` | `gated` | not taken | | `ROOM` holds on a machine of three cores or more (`suite-turn.test.ts:42`): `filesAtOnce` gives 8 of the owner's 12 and 2 of the hosted runner's 3, so every run runs the case | `docs/testing.md:152`, `docs/testing.md:168`; no case removed |
| `apps/desktop/test/suite-turn.test.ts:461` "waits for a holder whose own setup takes longer …", `it.skipIf(process.platform !== "darwin" \|\| !ROOM)` | `gated` | not taken | | every run the repository makes runs on macOS, and `ROOM` holds at 12 cores and at the hosted runner's 3 (`filesAtOnce` gives 8 and 2), so the case runs (*Scope* item 5) | `docs/testing.md:152`, `docs/testing.md:168`; no case removed |
| `apps/desktop/test/suite-turn.test.ts:492` "starts when the holder is killed, whatever the holder …", `it.skipIf(!ROOM)` | `gated` | not taken | | `ROOM` holds on a machine of three cores or more (`suite-turn.test.ts:42`): `filesAtOnce` gives 8 of the owner's 12 and 2 of the hosted runner's 3, so every run runs the case | `docs/testing.md:152`, `docs/testing.md:168`; no case removed |
| `apps/desktop/test/suite-turn.test.ts:511` "ends vitest before the slots free, at a signal …", `it.skipIf(!ROOM)` | `gated` | not taken | | `ROOM` holds on a machine of three cores or more (`suite-turn.test.ts:42`): `filesAtOnce` gives 8 of the owner's 12 and 2 of the hosted runner's 3, so every run runs the case | `docs/testing.md:152`, `docs/testing.md:168`; no case removed |
| `apps/desktop/test/suite-turn.test.ts:534` "of the runs that wait, the one that holds …", `it.skipIf(!ROOM)` | `gated` | not taken | | `ROOM` holds on a machine of three cores or more (`suite-turn.test.ts:42`): `filesAtOnce` gives 8 of the owner's 12 and 2 of the hosted runner's 3, so every run runs the case | `docs/testing.md:152`, `docs/testing.md:168`; no case removed |
| `apps/desktop/test/suite-turn.test.ts:560` "leaves nothing where a waiting run is ended", `it.skipIf(!ROOM)` | `gated` | not taken | | `ROOM` holds on a machine of three cores or more (`suite-turn.test.ts:42`): `filesAtOnce` gives 8 of the owner's 12 and 2 of the hosted runner's 3, so every run runs the case | `docs/testing.md:152`, `docs/testing.md:168`; no case removed |
| `apps/desktop/test/terminal-basics.test.ts:575` "sends Control+A, Control+E and Control+U for the left arrow, …", `it.runIf(process.platform === "darwin")` | `gated` | not taken | | every run the repository makes runs on macOS: the launcher on the owner's Mac and the `macos-latest` jobs of `check.yml`, so the gate is set and the case runs (*Scope* item 5) | `docs/architecture.md:645`; no case removed |
| `apps/desktop/test/chain-start-stopped.test.ts:155` "refuses a worktree that is not on the work …" | `unasserted` | not taken | | the file's `refusedWith` (`chain-start-stopped.test.ts:132`) asserts the chain's sentence and that the worktree's status and head stand as before | `docs/architecture.md:412`, `docs/architecture.md:430`, `docs/architecture.md:436`; no case removed |
| `apps/desktop/test/chain-start-stopped.test.ts:176` "refuses a worktree with no records root" | `unasserted` | not taken | | the file's `refusedWith` (`chain-start-stopped.test.ts:132`) asserts the chain's sentence and that the worktree's status and head stand as before | `docs/architecture.md:412`, `docs/architecture.md:430`, `docs/architecture.md:436`; no case removed |
| `apps/desktop/test/chain-start-stopped.test.ts:182` "refuses a worktree whose records stand in the earlier …" | `unasserted` | not taken | | the file's `refusedWith` (`chain-start-stopped.test.ts:132`) asserts the sentence, the one that names `migrate` among it, and that the worktree's status and head stand as before | `docs/architecture.md:412`, `docs/architecture.md:430`, `docs/architecture.md:436`; no case removed |
| `apps/desktop/test/chain-start-stopped.test.ts:192` "refuses a work item with no base commit, and …" | `unasserted` | not taken | | the file's `refusedWith` (`chain-start-stopped.test.ts:132`) asserts each of the two sentences and that each worktree's status and head stand as before | `docs/architecture.md:412`, `docs/architecture.md:430`, `docs/architecture.md:436`; no case removed |
| `apps/desktop/test/daemon-panes-sessions.test.ts:17` "starts a session and streams its output" | `unasserted` | not taken | | the wait for the `started` answer to its request and the wait of `c.until` for the session's output holding `first` fail the case at their bound where the daemon starts no session or streams nothing | `docs/architecture.md:48`; no case removed |
| `apps/desktop/test/daemon-panes-setup.test.ts:124` "runs the setup's command with the work item's block …" | `unasserted` | kept for an issue | `useless` | Its wait for `ports=41000/10/41000` holds the block. With the daemon's fallback handing no block, the case is red at that wait's bound. The wait does not hold the shell its title names: any shell that runs the command prints that line. Two mutants leave the case green. One has the daemon's fallback hand `setupPaneCommand` no environment (`daemon-panes.ts:716`), so the command runs in `/bin/zsh`. The other has `setupPaneCommand` take `/bin/zsh` in place of `SHELL` (`hooks.ts:266`). Under the first, no case fails in the test files that make a setup command. `hooks-commands.test.ts` fails under the second. So that case holds the reading of `SHELL`, but not the daemon's handing of its own environment. So this case is `useless` in that fact, and no other case holds it (A8). The text for its issue is `issue-setup-under-shell.md`. The commands stand above. | `docs/architecture.md:302`, `docs/product.md:41`, `docs/product.md:77`; the case stands, so each line keeps it |
| `apps/desktop/test/find-bar.test.ts:179` "counts the matches the pane printed after the search …" | `unasserted` | not taken | | each `app.until` waits for the count the title names, `1 of 2`, `1 of 3` and `3 of 4`, and fails the case at its bound | none names the file |
| `apps/desktop/test/hand-git-view.test.ts:398` "keeps what was typed, the keyboard and the caret …" | `unasserted` | not taken | | the two `app.until` wait for the bar drawn again and for the field holding the keyboard, the text and the caret at 4, the three things the title names, and fail the case at their bound | `docs/product.md:143`, `docs/testing.md:98`; no case removed |
| `apps/desktop/test/korean-input.test.ts:116` "hands the pane's process $text as typed" | `unasserted` | not taken | | the file's `deliver` (`korean-input.test.ts:72`) asserts with `expect` that the pane's process received the line's bytes | `docs/roadmap.md:32`; no case removed |
| `apps/desktop/test/korean-input.test.ts:120` "replays what the recorder noted of a line to …" | `unasserted` | not taken | | the file's `deliver` (`korean-input.test.ts:72`) asserts the bytes of the line typed and of the line replayed from the record | `docs/roadmap.md:32`; no case removed |
| `apps/desktop/test/pane-memory.test.ts:258` "writes a memory file in the real memory folder …" | `unasserted` | not taken | | the file's `paneSaves` (`pane-memory.test.ts:159`) asserts the pane's command and waits for the memory file and the hook events; the case runs where the person runs `pnpm run pane:memory` with `OWLERY_PANE_ACCOUNT` (its `gated` row) | none names the file |
| `apps/desktop/test/pane-menu.test.ts:218` "closes a pane's menu when its pane is closed …" | `unasserted` | not taken | | the three `app.until` wait for one tab, the menu closed and the keyboard in the pane left, what the title names, and fail the case at their bound | `docs/architecture.md:616`; no case removed |
| `apps/desktop/test/pty.test.ts:74` "leaves no pseudo-terminal open in this process once its …" | `unasserted` | not taken | | the wait of `until` for no pseudo-terminal left open, read by `lsof`, fails the case at its bound and names what stood open | `docs/architecture.md:51`; no case removed |
| `apps/desktop/test/reach-guard.test.ts:234` "fails a case that starts a process whose command, …" | `unasserted` | not taken | | the file's `refused` asserts, for each start of `STARTS`, the case failed with the sentence that names its test file, the act and the path | `docs/testing.md:179`; no case removed |
| `apps/desktop/test/running-case-mark.test.ts:46` "awaits in its body" | `unasserted` | not taken | | the body is the input of the next case, "holds the time of the body …", which asserts the time the `afterEach` read of this body; that case is #1166's M44, and the body's wait is the span its row bounds | none names the file |
| `apps/desktop/test/running-case-mark.test.ts:72` "fakes the clock and moves it" | `unasserted` | not taken | | the body is the input of the next case, "holds the time the body took …", which asserts the time the `afterEach` read of this body; that case is #1166's M45 | none names the file |
| `apps/desktop/test/slowed-page.test.ts:120` "runs each animation frame's callbacks 150 ms late, cancels …" | `unasserted` | not taken | | the file's `slowed` (`slowed-page.test.ts:107`) asserts each frame's callbacks late by `SLOWED.lateFramesMs`, the cancelled callback not run, and the page's loop's order against the two throttles | `docs/testing.md:182`; no case removed |
| `apps/desktop/test/slowed-page.test.ts:124` "slows the document a reload loads as it slowed …" | `unasserted` | not taken | | `slowed` asserts the same after the reload's own wait for the page loaded again | `docs/testing.md:182`; no case removed |
| `apps/desktop/test/work-item-form.test.ts:596` "says under the field why a search was refused, …" | `unasserted` | not taken | | each `app.until` waits for the refusal's sentence under the field, then for the one row the same words find, and fails the case at its bound | `docs/architecture.md:645`, `docs/product.md:62`, `docs/product.md:65`, `docs/product.md:68`; no case removed |
| `apps/desktop/test/accepted-inspectors-cases.ts:11` `ListInput` | `unreached` | not taken | | its own file uses it, first at line 28 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/accounts-cases.ts:117` `Client` | `unreached` | not taken | | its own file uses it, first at line 141 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/answered-acts.ts:37` `GitAct` | `unreached` | not taken | | its own file uses it, first at line 82 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/app-build.ts:11` `default` | `unreached` | not taken | | `apps/desktop/vitest.config.mts:32` names the file by its path as the global setup of the built-app files, and vitest calls its default export | none: no case removed |
| `apps/desktop/test/built-app-presses.ts:31` `Evaluate` | `unreached` | not taken | | its own file uses it, first at line 240 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/chain-command-run.ts:139` `INSPECTION_ALONE` | `unreached` | not taken | | its own file uses it, first at line 150 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/chain-command-run.ts:54` `CommandWorld` | `unreached` | not taken | | its own file uses it, first at line 70 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/chain-roles.ts:383` `Roles` | `unreached` | not taken | | its own file uses it, first at line 487 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/chain-roles.ts:50` `findingSection` | `unreached` | not taken | | its own file uses it, first at line 65 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/chain-run.ts:144` `GH_CALLS` | `unreached` | not taken | | its own file uses it, first at line 157 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/chain-run.ts:369` `GATE_GIVEN_VARIABLE` | `unreached` | not taken | | its own file uses it, first at line 356 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/chain-run.ts:375` `BuildOptions` | `unreached` | not taken | | its own file uses it, first at line 318 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/chain-run.ts:441` `Stage` | `unreached` | not taken | | its own file uses it, first at line 444 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/creation-issues-cases.ts:16` `LISTED` | `unreached` | not taken | | its own file uses it, first at line 18 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/creation-issues-cases.ts:35` `issueGh` | `unreached` | not taken | | its own file uses it, first at line 78 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/daemon-resume-cases.ts:78` `listed` | `unreached` | not taken | | its own file uses it, first at line 86 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/daemon-run.ts:236` `World` | `unreached` | not taken | | its own file uses it, first at line 264 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/daemon-run.ts:381` `storedWorkItemsWorld` | `unreached` | not taken | | its own file uses it, first at line 399 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/daemon-run.ts:510` `Lists` | `unreached` | not taken | | its own file uses it, first at line 511 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/daemon-run.ts:67` `NO_GH` | `unreached` | not taken | | its own file uses it, first at line 88 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/github-stand-in.ts:14` `GhCall` | `unreached` | not taken | | its own file uses it, first at line 48 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/github-stand-in.ts:17` `GhAnswer` | `unreached` | not taken | | its own file uses it, first at line 48 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/hand-git-cases.ts:12` `stored` | `unreached` | not taken | | its own file uses it, first at line 57 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/hand-git-cases.ts:15` `LINES` | `unreached` | not taken | | its own file uses it, first at line 19 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/hand-git-cases.ts:18` `twoHunks` | `unreached` | not taken | | its own file uses it, first at line 59 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/hand-git-cases.ts:32` `Answer` | `unreached` | not taken | | its own file uses it, first at line 35 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/hotfix-prefix-cases.ts:17` `PrefixInput` | `unreached` | not taken | | its own file uses it, first at line 30 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/hotfix-prefix-cases.ts:58` `PrefixObject` | `unreached` | not taken | | its own file uses it, first at line 78 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/korean-pane.ts:36` `TypedRun` | `unreached` | not taken | | its own file uses it, first at line 49 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/korean-pane.ts:371` `Typed` | `unreached` | not taken | | its own file uses it, first at line 381 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/korean-pane.ts:46` `Fixture` | `unreached` | not taken | | its own file uses it, first at line 59 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/launch.ts:14` `LAUNCH_PARTS` | `unreached` | not taken | | its own file uses it, first at line 15 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/launch.ts:18` `RESET_PARTS` | `unreached` | not taken | | its own file uses it, first at line 19 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/launch.ts:29` `ResetReading` | `unreached` | not taken | | its own file uses it, first at line 65 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:113` `Sums` | `unreached` | not taken | | its own file uses it, first at line 130 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:137` `PageRead` | `unreached` | not taken | | its own file uses it, first at line 148 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:192` `Layout` | `unreached` | not taken | | its own file uses it, first at line 222 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:205` `ChangesRead` | `unreached` | not taken | | its own file uses it, first at line 224 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:26` `Kind` | `unreached` | not taken | | its own file uses it, first at line 28 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:35` `Start` | `unreached` | not taken | | its own file uses it, first at line 161 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:522` `OPENED` | `unreached` | not taken | | its own file uses it, first at line 508 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:526` `CHANGED` | `unreached` | not taken | | its own file uses it, first at line 572 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:54` `SCENARIOS` | `unreached` | not taken | | its own file uses it, first at line 55 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:55` `Scenario` | `unreached` | not taken | | its own file uses it, first at line 182 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:57` `ProcessRow` | `unreached` | not taken | | its own file uses it, first at line 64 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:607` `Measured` | `unreached` | not taken | | its own file uses it, first at line 617 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/memory.ts:76` `Split` | `unreached` | not taken | | its own file uses it, first at line 84 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/merge-pull-request-cases.ts:16` `cleanups` | `unreached` | not taken | | its own file uses it, first at line 18 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/model-stand-in.ts:18` `Received` | `unreached` | not taken | | its own file uses it, first at line 74 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/model-stand-in.ts:34` `STAND_IN_TEXT` | `unreached` | not taken | | its own file uses it, first at line 98 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/pr-check-cases.ts:288` `PassFinding` | `unreached` | not taken | | its own file uses it, first at line 293 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/pr-check-cases.ts:48` `commitRoot` | `unreached` | not taken | | its own file uses it, first at line 99 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/pty-guard.ts:22` `spawn` | `unreached` | not taken | | `apps/desktop/vitest.config.mts:30` resolves `node-pty` to this file by its path, so each start of a pty below the layer `pty` calls this export | none: no case removed |
| `apps/desktop/test/reach-guard.ts:34` `Judged` | `unreached` | not taken | | its own file uses it, first at line 43 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/recorded-times.ts:19` `WaitRecord` | `unreached` | not taken | | its own file uses it, first at line 44 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/recorded-times.ts:41` `Reading` | `unreached` | not taken | | its own file uses it, first at line 44 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/recorded-times.ts:44` `Recorded` | `unreached` | not taken | | its own file uses it, first at line 53 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/recorded-times.ts:47` `WaitCall` | `unreached` | not taken | | its own file uses it, first at line 71 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/repositories-cases.ts:21` `_repo` | `unreached` | not taken | | a binding of the rest destructuring that leaves the property out of the export beside it, which other files import; it goes only with that export's shape | none: no case removed |
| `apps/desktop/test/repositories.ts:61` `StoredPlace` | `unreached` | not taken | | its own file uses it, first at line 71 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/running-case.ts:49` `Awaiting` | `unreached` | not taken | | its own file uses it, first at line 87 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/screenshots-app.ts:53` `RESUMED_CONVERSATION` | `unreached` | not taken | | its own file uses it, first at line 252 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/screenshots.ts:12` `VIEWS` | `unreached` | not taken | | its own file uses it, first at line 13 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/slowed-process.ts:54` `slowProcess` | `unreached` | not taken | | its own file uses it, first at line 72 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/terminal-pane.ts:39` `STAGE` | `unreached` | not taken | | its own file uses it, first at line 306 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/view-fixtures.ts:89` `_unsent` | `unreached` | not taken | | a binding of the rest destructuring that leaves the property out of the export beside it, which other files import; it goes only with that export's shape | none: no case removed |
| `apps/desktop/test/waits.ts:38` `Wait` | `unreached` | not taken | | its own file uses it, first at line 75 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/worlds.ts:17` `WorldRead` | `unreached` | not taken | | its own file uses it, first at line 65 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/worlds.ts:97` `copyWorld` | `unreached` | not taken | | its own file uses it, first at line 136 (*Scope* item 4) | none: no case removed |
| `apps/desktop/test/running-case-mark.test.ts` | `unreached` | not taken | | its subject is `apps/desktop/test/running-case.ts`, the setup file that marks the case that runs, which stands under `apps/desktop/test`; a change of it fails the file, as its cases on `case-mark.ts#runningCase` read it | none names the file |
| `apps/desktop/test/slowed-page-setting.test.ts` | `unreached` | not taken | | its subject is `apps/desktop/test/slowed-page.ts#slowingOf` and `#runRate`, the suite’s own slowing, which stands under `apps/desktop/test`; a change of it fails the file | none names the file |
| `apps/desktop/test/timer-bounds.test.ts` | `unreached` | not taken | | its subject is `apps/desktop/test/timer-bounds.ts#leastSpan`, a helper of the suite, which stands under `apps/desktop/test`; a change of it fails the file | none names the file |
| `apps/desktop/test/daemon.test.ts:233` "sends in `ready` lists that a load reads …" | `named by #1156` | not taken | | The case fails under a mutant of each fact its title names. The first is the load's judgment of a running chain, the `runsNothing` mutant: red at `daemon.test.ts:243`. The second is the daemon's list of the chain as running while its gate works, the `daemon-gate.ts` mutant to `state: "rested"`: red at `:242`. No other case fails under both. Of the test files, only it, `daemon-client-reads.test.ts` and `daemon-panes-alive.test.ts` call `runsNothing` (`git grep -l`). The second mutant fails no case of the other two. So it is neither `useless` nor a `duplicate`. The issue's mutant, which leaves it green, breaks the case's own setup and no code under test: `sleep 2` keeps the gate working while the case reads, and on this machine `true` kept it so as well. The commands stand above. | `docs/architecture.md:86`, `docs/architecture.md:504`, `docs/architecture.md:657`; no case removed |
| `apps/desktop/test/chain-start.test.ts:258` "ends each stage's process before the next stage starts …" | `named by #1156` | kept for an issue | `useless` | Its title names three facts. Two of them hold: with the stage never stopped the case is red at `:284`, and with the gate taken as passed 10 ms after its start it is red at `:286` ("the gate's process lives"). The third does not hold. With the daemon's `await` of the stage's stop taken out of `daemon-chain-stage.ts#runStage`, so that a stage need not have exited before the next starts, the case stays green. So do the 34 files that see a stage's stop or exit, since the fake adapter's stop has nothing to wait for. So the case is `useless` in that fact, and no other case holds it (A8). The issue's own mutant leaves it green as well: a gate that writes no notes file reads as one that has exited. The text for its issue is `issue-chain-start-exit-order.md`. The commands stand above. | `docs/architecture.md:308`, `docs/architecture.md:354`, `docs/architecture.md:409`, `docs/architecture.md:412`, `docs/architecture.md:415`, `docs/architecture.md:622`; the case stands, so each line keeps it |
