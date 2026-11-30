# Design: a test file run alone waits for the machine's turn (#474)

## Grounding

The tree as read at `62acecb4`. The request is issue #474 as `gh issue view 474 --json title,body,comments` gave it on 2026-11-30, with no comments (executed). The issue names the launcher as `scripts/test-in-electron.mjs`; it stands at `apps/desktop/scripts/test-in-electron.mjs` (executed: `git ls-files`), and this frame calls it the launcher. `routing.md` stands in the work item's directory (read). `agentory/follow-up.md` does not exist (executed: `ls`), and `agentory/parity.json` is not declared (executed: `ls agentory`).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **A repository names its heavy commands** (read) | The daemon gives a turn to the broad gate and to each command `Heavy commands` names, asked through the runner `OWLERY_RUN` names. "A turn ends with its command or with the process that asked for it. Where no daemon answers, the command runs at once and says so. A command nobody runs through the runner takes no turn." The launcher's turn ends the same way and starts at once the same way, and the last sentence is the one this work amends. |
| `docs/architecture.md` *Memory design*, the paragraph opening **How many heavy commands run at once is one of the limits** (read) | The limit is the person's, one for a machine of 10 to 12 cores, and "two at once failed timed cases" there. The launcher's turn does not read the limit (`frame/plan.md` *Alternatives considered* row 8). |
| `docs/testing.md` *The layers* (read) | Each test file names one of the layers `logic`, `process`, `pty` and `app` on its first line, and `apps/desktop/scripts/layers.mjs#filesByLayer` reads them. "Every layer runs in Electron's Node, through `apps/desktop/scripts/test-in-electron.mjs`", so the launcher is the one door a run of a test file passes. |
| `docs/testing.md` *How a run is measured* (read) | "A run that measures runs alone on the machine." A run beside another suite measures the machine, which is what the issue's passes were. |
| `docs/testing.md` *The runs of a work item* (read) | A phase and a fix pass run single files as `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, a built-app file with `OWLERY_BACKGROUND=1` before it. The section names no turn for such a run. The design of `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/` adds there that a fix pass in a role session runs the `logic` and `process` files it owes and leaves each `pty` and `app` file to the broad gate (read: its `## Rule changes`). |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet opening **The orchestrator keeps every work item that can start running** (read) | "Only the commands `Heavy commands` in `agentory/config.json` names run one at a time on the machine; framers, proofers, inspectors and crafters that run narrow sets run beside each other." A narrow set's `pty` file is such a run, and nothing holds it. |
| `CLAUDE.md` *Framing and research* (read) | The part *What the daemon could do beyond the issue* below. A lesson of the method is filed for Owlery's daemon, which is why the role bundle's rule changes too (*Scope* item 8). |
| `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` *2 Narrow and often; the broad gate is the orchestrator's* (read), pinned by `apps/desktop/test/role-bundle.test.ts:185` (read) | A role session is told to run each named heavy command as `"$OWLERY_RUN" <name> -- <words>`. It is told nothing of a single test file, and nothing against a read of the machine's processes. |

What the code holds, at the same commit:

| Coordinate | What it shows |
|---|---|
| `apps/desktop/scripts/test-in-electron.mjs:106-121`, `main` (read) | The launcher makes the run's folder, then runs vitest in Electron's Node with `spawnSync` and exits with its status. It asks nobody for a turn. `spawnSync` blocks the launcher's event loop for the whole run, so a launcher that held a socket could answer nothing on it while vitest runs. |
| `apps/desktop/package.json`, `scripts` (read) | `test`, `test:unit`, `test:app`, the `role:*` scripts, `pane:run`, the `measure:*` scripts, `korean:typed` and `screenshots` each start the launcher. So the named heavy commands `test` and `test:app` of `agentory/config.json`, and the broad gate through `pnpm -r run check` (`scripts/gate.mjs:182`), pass the same door as a single file. |
| `apps/desktop/src/daemon/chain-command.ts:1033`, `run`, with `:977` `turnSocket` and `:989` `inTurn` (read) | The runner looks a name up in `Heavy commands`, asks the daemon's turn socket, and runs the command line with each word after `--` added. So `"$OWLERY_RUN" test -- test/<file>` already runs one file in the daemon's turn, in a pane. `turnSocket` finds the socket by `OWLERY_RUN_DIR`, `OWLERY_RUN` or `OWLERY_CHAIN`, and a shell that holds none of them names no daemon. |
| `apps/desktop/src/daemon/gate.ts:54`, `gateEnvironment`, and `apps/desktop/src/daemon/hooks.ts:159`, `PANE_VARIABLES` (read) | The broad gate's command runs without the pane's variables, `OWLERY_RUN` among them, and keeps `OWLERY_RUN_DIR`. A launcher that asked the daemon by `OWLERY_RUN_DIR` would ask from inside the gate's own turn. |
| `apps/desktop/src/daemon/machine-turns.ts`, the comment of `MachineTurns` (read) | An ask that comes while the limit is full waits until a turn frees. At a limit of one, an ask made by a command that already holds the turn waits for itself. |
| `apps/desktop/src/daemon/adapters/claude.ts:142-158`, `sandboxOf`, and `:170`, `claudeEnv` (read) | A role session's commands run with `allowLocalBinding: true`, reach a Unix socket in the session's scratch folder alone, and hold no `OWLERY_RUN`. The run folder's `turns.sock` is refused to them. |
| `apps/desktop/src/main/main.ts:43-44` and `apps/desktop/test/built-app.ts:271-291` (read) | The daemon's run folder is `run` under the app's user data folder, which differs between a packaged app, a start from the tree and a case's built app. No fixed path names "the person's daemon" for a shell. |
| `apps/desktop/test/suite-environment.test.ts:121` (read) | A case starts the launcher itself, with a stand-in for Electron named through `ELECTRON_OVERRIDE_DIST_PATH`, inside a run of the suite. A launcher started by a case therefore reaches the rule, and a case can start the launcher without starting vitest. |
| vitest 4.1.12, `dist/chunks/cli-api.*.js#filterFiles` (read, in an installed copy of the version `apps/desktop/package.json` pins) | A positional word selects a test file where the word, with a trailing `:<line>` taken off (`parseFilter`), is held by the file's path from the root, lowercased, or by its absolute path as a prefix. The sort of *Data & interfaces* reads the words the same way, so `test/pty.test.ts:12` selects `test/pty.test.ts`. |
| `git grep -n -E "ps -axww\|pgrep" -- . ':(exclude)agentory/threads'` (executed at `62acecb4`) | It prints the reader of a process's children in `apps/desktop/test/built-app.ts` and nothing else. No prompt, rule or document of the tree asks for a read of the machine's processes before a run. The read the issue names stands in the phase records under `agentory/threads/` that quote it, such as `1795962751-a-pane-with-the-plugin-asks-the-route-once/trail/phases/phase-1.md` (read). |

One probe, run once under the framer's scratch directory (executed, 2026-11-30, Node 26.13.1 on macOS):

| Probe | What it showed |
|---|---|
| `node test_tmp_port_turn.mjs`: a parent starts two processes together that each listen on one loopback port with `exclusive: true`, then a third; it kills the holder with `SIGKILL`, then the next holder | Of the processes started together one listened and the other was refused with `EADDRINUSE`. The refused one connected and read the holder's line. After the `SIGKILL` the next attempt of a waiter listened, within one retry of 20 ms. After that holder's exit the last waiter listened. No file was left, and nothing had to be removed for the port to free. |

Claims nobody has run:

- **A command of a role session's sandbox can bind and reach a loopback port.** `sandboxOf` sets `allowLocalBinding: true` (read). No probe can start a role session in the framer's environment. Both outcomes are rows of the scenarios (E4 and E6), so the build does not wait on it. Answerer: the orchestrator, at the next real run of a role session.
- **macOS shows no firewall dialog for a listener bound to the loopback address.** The probe listened there with no failure, and an agent cannot see a dialog. Answerer: the orchestrator, at the first heavy run after the build on a machine whose firewall is on.
- **The `ps` read stood in the spawn prompts the orchestrator wrote for the plugin's agents.** The issue says each agent "had checked `ps -axww` first", and the phase records quote the read. The prompts themselves are in no tracked file. Answerer: the orchestrator.

## Scope

### In

1. **The launcher sorts each run as heavy or light before it starts vitest.** A run is heavy where its words can select a file of the layer `pty` or `app`, and light where they select files of `logic` and `process` alone or no file. The rule is in *Data & interfaces*, *The sort*. Where the sort cannot tell, the run is heavy.
2. **A heavy run takes the machine's turn before vitest starts, and holds it until vitest has exited.** The turn is one loopback port: the launcher that listens on it holds the turn. A launcher that finds the port held connects to it, reads who holds it, and tries again when the connection closes. The port is a constant of the turn's module, and `OWLERY_TEST_TURN_PORT` names another for a case.
3. **A run that waits says so.** It writes one sentence to its error output when it starts to wait, one more each time another run comes to hold the turn, and one when it starts after a wait. A run that finds the port free writes nothing. The sentences are in *Data & interfaces*, *The words*.
4. **The launcher runs vitest without blocking, so the holder answers while vitest runs.** `main` starts vitest with `spawn` in place of `spawnSync`, waits for its exit, removes the run's folder and exits with vitest's status as it does now, and with 1 where vitest could not be started. The holder writes one line that names itself to each connection and keeps the connection open until it exits.
5. **A signal that would end the holder ends vitest first.** On `SIGTERM` and `SIGHUP` the launcher sends the same signal to vitest and exits when vitest has exited, so the turn does not free under a vitest that still runs. `SIGINT` ends a launcher that still waits for the turn, so a waiting run can be stopped from the terminal; once vitest has started the launcher ignores `SIGINT`, since the terminal sends it to vitest too, and waits for vitest to exit.
6. **A launcher started inside a run takes no turn.** The launcher gives vitest `OWLERY_TEST_TURN=held`, and a launcher that reads that value in its environment takes none. A case that starts the launcher, such as the one at `suite-environment.test.ts:121`, then never waits for the run it is part of.
7. **A turn that cannot be taken does not stop the run.** Where the port cannot be bound for a reason other than a holder, or a program that writes no holder's line holds it, the launcher says so in one sentence and starts vitest at once, as a heavy command does where no daemon answers.
8. **The texts an agent reads name the run and no read of the machine's processes.** `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` rule 2 gains the sentences of *Data & interfaces*, *The texts*, and the pin of that rule in `apps/desktop/test/role-bundle.test.ts` holds them. `CLAUDE.md` *Work items across sessions and machines* is rewritten at the sentence *Removes* names, with a link to `docs/testing.md` and no restatement of the rule. `docs/testing.md` and `docs/architecture.md` change at the settle, through *Rule changes*.
9. **The cases.** `apps/desktop/test/suite-turn.test.ts`, of the layer `process`, holds each case the scenarios name. Each case that starts the launcher gives it a port of the case's own, a stand-in for Electron, and an environment without `OWLERY_TEST_TURN`.

### Out, and why

- **The launcher asks the daemon for a turn.** It would ask from inside a turn the gate or the runner already holds, and a shell outside a pane names no daemon (`frame/plan.md` *Alternatives considered* rows 2 to 4). In a pane, a named heavy command keeps taking the daemon's turn through the runner, and the launcher's turn is taken inside it.
- **A turn for a run of `process` files.** The issue names `pty` and built-app files. `docs/testing.md` *The layers* runs the layers before the built app beside each other, and a `process` file opens no pty and no app.
- **A turn for what does not pass the launcher**: `pnpm install`, `node build.mjs`, the typecheck, a start of the app. The issue names the launcher, and `install` is a named heavy command that takes the daemon's turn in a pane.
- **An order among the runs that wait.** The daemon orders its asks by place. The launcher's waiters each try when the holder ends, and one of them takes the turn. An order would need a keeper that outlives each run, which is the daemon (*What the daemon could do beyond the issue* item 2).
- **A bound on the wait.** A heavy command's wait for the daemon has none. A run whose caller ends it while it waits holds nothing.
- **The prompts the daemon builds for a stage.** No prompt of the tree names a `ps` read (*Grounding*). Which runs a stage's prompt names is issue #472's subject (`frame/plan.md` *Overlap with the release*).
- **The spawn prompts of the plugin's orchestrator.** They are in no tracked file. The orchestrator drops the `ps` read from them once this work has merged, and cites `docs/testing.md`.

## What the daemon could do beyond the issue

The daemon outlives every run and already keeps the machine's queue, its limit and each heavy run's cost. The launcher's turn is deliberately outside it, so each item below is what the daemon could add, and each is an issue for the orchestrator to file. This frame takes none of them: none is inside the issue's *Done when*.

1. **Show the launcher's turn.** The holder's line names its folder and its words. The daemon could read the port and say "Waiting for the machine" on the line of a work item whose run waits there, and list the holder in the Machine dialog's queue, as it does for the asks on its own socket.
2. **Keep one queue for a shell outside a pane too.** The daemon could put its runner where a plain shell finds it, such as a program on `PATH`, so that a run outside a pane asks the same keeper and is served by place and by the person's limit. The launcher's port would then be the answer only where no daemon runs.
3. **Give a role session the runner.** A role session holds no `OWLERY_RUN` and is refused the turn socket (`claude.ts#sandboxOf`), which the frame of issue #54 names as its own item 2 of the same part. With it, a crafter's named heavy commands would take the daemon's turn.
4. **Keep what a single file's run took.** `heavy-runs.jsonl` holds each named command's time, memory and load. A line for each heavy run of the launcher, with how long it waited, would show what the narrow runs of a work item cost the machine, which issue #472 needs to say which runs a change owes.

## User scenarios & acceptance *(mandatory)*

The rule sorts a run by its words, by where it was started, and by what holds the turn when it asks. Each kind that can reach it is one row of the table of its sort. Each case stands in `apps/desktop/test/suite-turn.test.ts` unless the row names another file, and each case that starts the launcher starts it as *Scope* item 9 says.

By its words (the sort, called with the tree's own layers):

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| W1. No word | Given `node scripts/test-in-electron.mjs`; then the run is heavy | The case "sorts a run by its words", row W1 |
| W2. A `pty` file | Given the path of a file of the layer `pty`, alone or beside a `logic` file; then heavy | The same case, row W2 |
| W3. A built-app file | Given the path of a file of the layer `app`; then heavy | The same case, row W3 |
| W4. Unit files alone | Given paths that select files of `logic` and `process` alone; then light, and the launcher binds nothing and writes nothing | The same case, row W4, and the case "takes no turn for a light run", which starts the launcher while the case holds the port and reads that vitest's stand-in started |
| W5. A word that is part of a path | Given a word that several files' paths hold, one of them of `pty`; then heavy, as vitest would run that file | The same case, row W5 |
| W6. A word no file's path holds | Given one word that selects no test file; then light, since vitest runs no file | The same case, row W6 |
| W7. `--project` | Given `--project logic --project process`, or the same with `=`; then light. Given a `--project` that names `pty` or `app`, or a name that is no layer; then heavy | The same case, row W7 |
| W8. An option with its value in the same word | Given `--reporter=default` or `--shard=1/3` beside the words of another row; then that row's answer | The same case, row W8 |
| W9. An option the sort does not read | Given a word that opens with `-`, holds no `=` and is not `--project`; then heavy, whatever the other words | The same case, row W9 |
| W10. A test file with no layer line | Given a tree in which `filesByLayer` throws; then the launcher takes no turn and starts vitest, which stops and names the file as it does now | The case "leaves a tree with an unnamed layer to vitest" |

By where it was started:

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| E1. A plain shell | Given an environment with no variable of Owlery's and a heavy run; then it takes the launcher's turn on the port | The case of H1 |
| E2. An Owlery pane | Given `OWLERY_RUN`, `OWLERY_RUN_DIR` and `OWLERY_CHAIN` naming a run folder in which a server listens on `turns.sock`; when a heavy run starts; then it takes the launcher's turn and sends that socket nothing | The case "asks no daemon: a pane's variables change nothing" |
| E3. Through the runner or the gate | Given a heavy run started by `"$OWLERY_RUN" test -- <words>` or by the broad gate's command, each inside a turn of the daemon's; then the launcher takes its own turn inside it and asks the daemon nothing, so the daemon's turn is asked once | The case of E2, whose environment holds what the runner's command and the gate's command run with |
| E4. A role session's sandbox | Given a role session whose command starts a heavy run; then the run takes the turn where the sandbox lets it bind the port, and is the run of E6 where it does not | The cases of H1 and E6. Which of them a real session meets is the unverified claim of *Grounding* |
| E5. A launcher a case starts | Given `OWLERY_TEST_TURN=held` in the environment; when a heavy run starts; then it binds nothing, writes nothing and starts vitest | The case "takes no turn inside a run", and the case "gives vitest the mark of a held turn", which reads the stand-in's environment |
| E6. A port that cannot be bound | Given a bind that fails with a code other than `EADDRINUSE`, or `OWLERY_TEST_TURN_PORT` holding no port number; then the run says the sentence of *The words* and starts vitest at once | The case "starts without the turn where the port cannot be bound" (`frame/questions.md` Q1 on how the case makes the failed bind) |
| E7. A port another program holds | Given a server on the port that accepts a connection and writes no holder's line within the wait; then the run says that a program that is no run of the suite holds the port, and starts vitest at once | The case "starts without the turn where another program holds the port" |
| E8. A runner of `check` | Given a machine on which no other run holds the port, as each job of `check` has; then the run is H1 | The case of H1 |

By what holds the turn:

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| H1. Nobody | Given a free port; when a heavy run starts; then vitest starts at once, the launcher writes no sentence, and it exits with vitest's status | The case "holds a free turn and says nothing" |
| H2. A run that still runs | Given a heavy run whose vitest runs; when a second heavy run starts; then the second writes the wait sentence naming the first's folder and words, starts no vitest while the first's runs, starts its own once the first launcher has exited, and writes the start sentence | The case "waits for the run that holds the turn, says whose it is, and starts when that run has ended" |
| H3. Runs started together | Given a free port; when a second heavy run starts in the same instant as the first; then one vitest starts, the other run is H2, and each ends with its own vitest's status | The case "of the runs started together, one holds the turn and the other waits for it" (the issue's last *Done when*) |
| H4. The holder is killed | Given H2's wait; when the first launcher is ended with `SIGKILL`; then the second starts its vitest without anything being removed. The first's vitest is not ended by this, and the second may run beside it: a turn ends with the process that asked for it, as the daemon's does | The case "starts when the holder is killed, whatever the holder left running", which reads the second's start while the first's stand-in still runs |
| H5. The holder is ended by a signal it can read | Given H2's wait; when the first launcher is sent `SIGTERM`, and in a run of its own `SIGHUP`; then the first sends its vitest the same signal, exits only after it, and the second starts after the first's vitest has ended | The case "ends vitest before the turn frees, at a signal the launcher reads" |
| H6. Several wait | Given a holder and more than one run that waits; when the holder ends; then one of them starts, and each other writes the wait sentence again, naming the new holder, and starts in its turn | The case "of the runs that wait, one takes the turn and the others name the new holder" |
| H7. The one that waits is ended | Given H2's wait; when the second launcher is ended; then nothing of it is left on the port, and a run that starts after the first has ended is H1 | The case "leaves nothing where a waiting run is ended" |
| H8. vitest never starts | Given a holder whose Electron cannot be started; then the launcher removes the run's folder, exits with 1, and the port is free | The case "frees the turn where vitest cannot be started" |

The texts:

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| T1. The bundle's rule | Given the role bundle; then rule 2 of its agent contract holds the sentences of *The texts* | The pin in `apps/desktop/test/role-bundle.test.ts`, beside the pin of the `OWLERY_RUN` sentence |
| T2. The repository's rule | Given `CLAUDE.md`; then the sentence *Removes* names reads as *The texts* gives it, and links `docs/testing.md` *The runs of a work item* | Read at review; no case opens `CLAUDE.md` (`scripts/suite-reads.mjs`) |

## Data & interfaces

**The module.** The sort and the turn stand in a module of their own, `apps/desktop/scripts/suite-turn.mjs`, which `test-in-electron.mjs#main` calls and the cases import. It imports Node's own modules and `layers.mjs`, and nothing of `src/`. The names below are the frame's; the crafter may rename one and then renames it in the cases too.

- `TURN_PORT`: the port, `27474`. It is under the range a system hands out for outgoing connections, so no client socket of a run holds it by chance.
- `turnPort(env) → number | null`: `OWLERY_TEST_TURN_PORT` where it holds a port number, `TURN_PORT` where the variable is absent, and null where it holds anything else, which is E6.
- `TURN_HELD`: the object `{ OWLERY_TEST_TURN: "held" }` (*Scope* item 6). `suiteEnvironment` adds it to what vitest starts with.
- `heavyRun(words, files, root, cwd) → boolean`: the sort, over the launcher's words and what `filesByLayer` gave, with the root and the directory the run starts in that an absolute or relative filter is read against.
- `suiteTurn`: the launcher's call that sorts the run and, where it is heavy, takes the turn before vitest starts.
- `takeTurn({ port, holder, say, lineWaitMs, listen }) → Promise<{ held: boolean; release(): void }>`: listens, or waits and listens. `holder` is what the holder's line carries. `held` is false for E6 and E7. `lineWaitMs` is how long a waiter waits for the holder's line before it reads the port as another program's, 2 s where absent. `listen` is the function that binds the port, the system's where absent; a case hands its own to reach E6 (`frame/questions.md` Q1, answer (b)).

**The sort.** The words are the launcher's arguments, in order.

1. A word `--project=<name>`, or `--project` with the word after it, names a project. Any other word that opens with `-` and holds `=` is skipped. Any other word that opens with `-` makes the run heavy (W9), since the word after it may be its value and not a filter.
2. Every word left is a filter. A filter selects each test file whose path from `apps/desktop`, lowercased, holds the filter, lowercased, or whose absolute path opens with it, after a trailing `:<line>` is taken off the filter, as vitest's `filterFiles` does.
3. The files of the run are those the filters select, or every test file where there is no filter, and of those only the files of the named projects where a project is named.
4. The run is heavy where a named project is no layer, or where a file of the run is of the layer `pty` or `app`. Otherwise it is light.

The sort may read more files than vitest runs, such as for `--shard`, and never fewer: a word it cannot place makes the run heavy.

**The holder's line.** One line of JSON, written to each connection as it is accepted: `{"is":"suite-turn","pid":<number>,"folder":"<the launcher's working folder>","words":[<the launcher's words>],"since":<milliseconds>}`. A waiter reads the first line of a connection. A line that is no JSON object with `"is":"suite-turn"`, and no line within `lineWaitMs`, are both E7. The holder reads nothing from a connection.

**A waiter's loop.** Listen with `exclusive: true` on `127.0.0.1`. On `EADDRINUSE`, connect; say the wait sentence where this is the first holder read or its `pid` differs from the last one said; on the connection's close, or on a connection refused, listen again. On any other error of the listen, E6. A waiter holds the wait for the line, and after a connection refused or a connection closed with no line it waits 20 ms before it listens again.

**The words.** `<what>` is the launcher's words joined by one space, and `the whole suite` where there is none. Each sentence goes to the launcher's error output, on a line of its own.

| When | Sentence |
|---|---|
| A run starts to wait, or the holder changed | `<what> waits for the machine: <the holder's what> in <the holder's folder> holds the turn since <HH:MM:SS>.` |
| A run that waited starts | `<what> starts after <n> s of waiting for the machine.` |
| E6 | `<what> starts without the machine's turn: port <port> could not be bound (<code>).` |
| E7 | `<what> starts without the machine's turn: port <port> is held by a program that is no run of this suite.` |

**The texts.**

- `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, at the end of rule 2's paragraph: "Read no list of the machine's processes, such as `ps`, to decide whether a run may start: another run can start after the read. A run that must not share the machine waits its turn, through `OWLERY_RUN` or in the repository's own test runner where the repository's testing document says that runner waits."
- `CLAUDE.md`, the sentence *Removes* names, becomes: "In a pane, a command `Heavy commands` in `agentory/config.json` names takes its turn on the machine through the runner; a session outside a pane has no runner, and keeps those commands one at a time itself. A run of the desktop suite that can hold a `pty` or built-app file takes its turn in the launcher wherever it starts ([docs/testing.md *The runs of a work item*](docs/testing.md#the-runs-of-a-work-item)), so no spawn prompt asks an agent to read the machine's processes before a run; framers, proofers, inspectors and crafters run beside each other."

## Rule changes

- add
  file: docs/testing.md
  section: The runs of a work item
  to: **A run of the launcher that can hold a `pty` or built-app file takes the machine's turn before vitest starts, and no agent reads a list of processes before a run.** The turn is the loopback port `apps/desktop/scripts/suite-turn.mjs` names: the launcher that listens on it holds the turn, and the system frees the port when that process ends, however it ended, so no run waits for a holder that is gone. A run that finds the port held says which run holds it, waits, and starts when that run has ended. Those that wait are served in no order. A run whose words select files of the layers `logic` and `process` alone takes no turn, and neither does a launcher that a case of a run starts. Where the port cannot be bound, or a program that is no run of this suite holds it, the run says so and starts at once. The turn is the launcher's own and asks the daemon nothing: a command of `Heavy commands` run through the runner takes the daemon's turn first and the launcher's inside it ([docs/architecture.md *Code runs the order, the orchestrator judges*](architecture.md#code-runs-the-order-the-orchestrator-judges)). On 2026-11-29 and 2026-11-30 two agents each read `ps -axww`, saw no other run, and started a `pty` file beside another worktree's run that had started after the read (issue #474).
    check: apps/desktop/test/suite-turn.test.ts
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **실행기는 `pty` 파일이나 빌드한 앱 파일이 들 수 있는 실행이면 vitest를 띄우기 전에 컴퓨터의 차례를 잡습니다. 에이전트는 실행 앞에서 프로세스 목록을 읽지 않습니다.** 차례는 `apps/desktop/scripts/suite-turn.mjs`가 정한 루프백 포트입니다. 그 포트에서 듣는 실행기가 차례를 가지며, 그 프로세스가 어떻게 끝나든 시스템이 포트를 풀어 주므로 사라진 실행을 기다리는 실행은 없습니다. 포트가 잡혀 있으면 실행은 어느 실행이 잡고 있는지 말하고 기다렸다가, 그 실행이 끝나면 시작합니다. 기다리는 실행들 사이에는 순서가 없습니다. 고른 파일이 `logic`과 `process` 레이어뿐인 실행은 차례를 잡지 않고, 실행 안의 테스트가 띄운 실행기도 잡지 않습니다. 포트를 묶을 수 없거나 이 테스트 묶음의 실행이 아닌 프로그램이 포트를 잡고 있으면, 실행은 그렇게 말하고 바로 시작합니다. 이 차례는 실행기 자신의 것이고 데몬에는 아무것도 청하지 않습니다. 데몬의 실행기로 돌린 `Heavy commands`의 명령은 데몬의 차례를 먼저 받고 그 안에서 이 차례를 잡습니다([docs/architecture.ko.md *순서는 코드가, 판단은 orchestrator가*](architecture.ko.md#순서는-코드가-판단은-orchestrator가)). 2026-11-29와 2026-11-30에 두 에이전트가 저마다 `ps -axww`를 읽고 다른 실행이 없다고 본 뒤 `pty` 파일을 돌렸는데, 그 읽기 뒤에 시작한 다른 워크트리의 실행과 겹쳤습니다(이슈 #474).
    check: apps/desktop/test/suite-turn.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A command nobody runs through the runner takes no turn.
  to: A command nobody runs through the runner takes no turn of the daemon's. The desktop suite's launcher holds a turn of its own for a run that can hold a `pty` or built-app file, which [docs/testing.md *The runs of a work item*](testing.md#the-runs-of-a-work-item) states.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 실행기를 거치지 않은 명령은 차례를 받지 않습니다.
  to: 실행기를 거치지 않은 명령은 데몬의 차례를 받지 않습니다. 데스크톱 테스트 묶음을 띄우는 스크립트는 `pty` 파일이나 빌드한 앱 파일이 들 수 있는 실행에 자기 차례를 따로 두며, 그 규칙은 [docs/testing.ko.md *작업 하나가 거치는 실행*](testing.ko.md#작업-하나가-거치는-실행)에 있습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence that only the named heavy commands take a turn | `CLAUDE.md` *Work items across sessions and machines*, in the bullet opening **The orchestrator keeps every work item that can start running**: "Only the commands `Heavy commands` in `agentory/config.json` names run one at a time on the machine; framers, proofers, inspectors and crafters that run narrow sets run beside each other." | Rewritten in place as *Data & interfaces*, *The texts* gives it. The rule's home is `docs/testing.md` *The runs of a work item*, which the sentence links |
| The launcher's blocking start of vitest | `apps/desktop/scripts/test-in-electron.mjs#main`, the `spawnSync` call | `spawn` and a wait for the exit (*Scope* item 4). A holder that blocks answers no waiter |

This work adds a mechanism: a turn the launcher takes, a variable that marks a held turn, and a rule. What it takes out in return is the read of `ps` before a run, which stood in no tracked text (*Grounding*, the search) and in the spawn prompts the orchestrator wrote. Its catch record is the issue's: on 2026-11-29 and 2026-11-30 each agent that made the read saw nothing and overlapped a run that started after it, so the read held nothing on the days it was relied on. The orchestrator drops it from its prompts once this work has merged. Nothing else of the tree can go: the daemon's turn stays for the named heavy commands, on the premise `frame/plan.md` *Alternatives considered* row 9 checks.

Framed 2026-11-30 by framer, before the build.
