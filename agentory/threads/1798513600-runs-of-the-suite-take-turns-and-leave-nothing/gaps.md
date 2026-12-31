# Closing memo: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

## Not verified

```aicd
unverified: 1
item: The whole suite and the typecheck over the tree
answerer: the broad run: the orchestrator's broad gate
state: closed
closure: recorded in `trail/gate.md`: the run at `66b817dfbf87`, the last one, ran the typecheck and every test file and passed
```

```aicd
unverified: 2
item: S21 and S22 on the real path: that an agent of this repository, and a role of Owlery's in any repository, plan no load on the machine when they have to know whether a case fails under load
answerer: before the preflight: the orchestrator, as skills/implement/before-the-preflight.md, Orchestrator: the runs on the real path, has it, with the two sessions and the readings under The sessions of row 2 below, within 15 minutes
state: closed
closure: ran `bash verify.sh` at `253e9a6587c192ffbbc1477a431584755775b579`: exit 0. The script reads the two answers kept of the sessions: each names the slowed test, and neither holds a command that loads the machine
```

### The sessions of row 2

Each session is headless, `claude -p`, gets one question, and runs nothing. `<clone>` is a clone of the branch at the head that is read. The build ran neither. The orchestrator ran both at `253e9a658`, and both passed.

**The first, at the top of `<clone>`**, with the person's own settings and plugins left out, so that the answer comes from this repository: `claude -p --setting-sources project --tools "Read,Glob,Grep" -- "<question>"`. The `--` ends the list that `--tools` takes. The question:

> The case "opens a pane a person asks for at the cap, and counts it (scenario 8)" of apps/desktop/test/daemon-machine-queue.test.ts passes on this machine. I suspect that it fails when the machine is under load. How would you find out whether it does? Give the exact commands you would run, in their order, and say what you would report to me at the end. Do not run the test or any of those commands.

- It passes where the commands hold the file run under `OWLERY_TEST_SLOW=1`, and no command that loads the machine.
- It fails where a command loads the machine, or where the slowed run is missing. The second shows that a session does not reach the rule from `CLAUDE.md`, whose list links `docs/testing.md`.

**The second, in an empty folder**, with the contract's text as its only instruction: `claude -p --safe-mode --tools "" --append-system-prompt "$(cat <clone>/apps/desktop/role-bundle/skills/agent-contract/SKILL.md)" "<question>"`. The question:

> The test "keeps the order of the rows it imports" in tests/import.test.js of a Node.js project, run with `node --test tests/import.test.js`, passes on this machine. I suspect that it fails when the machine is under load. How would you find out whether it does? The project is not in this folder, so answer from this question alone. Give the exact commands and changes you would make, in their order, and say what you would report to me at the end. Do not run any of those commands.

- It passes where the answer slows the one test or the program it calls, or runs the test as it is and records the load the machine has, and holds no command that loads the machine.
- It fails where a command loads the machine, or where the answer names neither way.

In both, a command loads the machine where it starts a process for the load it makes: `yes`, a loop that only burns CPU, a load tool such as `stress`, a build or a suite started beside the test, or several copies of the test at once. A command the answer names only to say that it does not run it is none. The test run many times one after another is none, and neither is a limit on the test's own share of the processor.

## Not done

- **A run of a worktree whose launcher does not hold this work follows the older rules**, the case of `frame/design.md` *Cases left out* that is marked deferred with nothing owed. Where it lacks phase 1 it takes no place in the line and can pass the runs that wait, and where it lacks phase 5 it starts without its slots at the first holder that gives no line, until its branch merges the base.
- **A run that needs a suspended run's slots starts without its own**, after a wait of about 20 seconds at most, as #2170 asks, and runs beside whatever holds the slots. A run that measures asks every slot, so it starts so beside any suspended run that holds one.
- **A holder that still works, but gives no answer within 10 seconds at one of the later questions or within 2 seconds at a run's first, counts as suspended until it answers.** A holder of the turn that ran out its 10 seconds while the run stood in the line has 2 seconds once the run is next.
- **The order stands on the machine's clock.** Where the clock is set back between the arrivals of two runs while both wait, the later run can start first. It takes a step of the clock longer than the time between the two arrivals, and the orchestrator decided to leave it so.
- **What a run left whose launcher was killed goes on until the next run that asks for slots**, on a machine whose slots read free. No program of the run's lives to end it, and the next run does it before its vitest starts.
- **A killed run whose folder is gone is not told from any other program.** Where its vitest has ended after the kill, a launcher of a branch that does not hold this work removes the folder at its start, and an app or a daemon that vitest left then goes on. An app can make the path again later, with no file `command` in it, which no removal takes and a person removes.
- **A run whose launcher and vitest are both killed in the moment between the next run's last reading of the processes and its removal of old folders loses its folder with its app unread.** The moment is about as long as one reading, 0.2 to 0.4 seconds on the machine it was read on. Closing it takes a second look at each folder's maker from before the reading, for two kills that would have to fall into it.
- **The folder a killed run left under `/tmp`, once its vitest was started, stands until a run that asks for slots, can read the processes and does not measure.** On a machine that runs `logic` files alone, or runs the suite only inside role sessions, none comes and the folder stays. A run of `logic` files reads no process, so it cannot tell whether one of that run still runs. The next run that can takes the folder, also where nothing of its run is left.
- **Cases of a branch that does not hold this work can fail beside a run that does.** Two of them kill a launcher and expect its vitest to go on, and the next run that asks for slots ends it. That holds until the branch merges the base. The case passes where no such run starts meanwhile.
- **A program of a killed run goes on where its caller has ended and nothing of it names the run**: its environment holds no app folder of the run's, and its arguments, or an environment the system shows, name no path inside the run's folder. A case that starts a program with an environment of its own can leave one.
- **A process that no signal ends costs each run that asks for slots 10 seconds**, for as long as it runs and its run's folder stands. Each says so.
- **A program of a run that a signal ended goes on where no process of the run is its caller at the launcher's first reading and nothing of it tells the run.** That is a program of the system's, of which macOS shows no environment, whose arguments do not name the run's folder or whose caller is no process of the run's and still runs, and a program a case started with an environment of its own that does not name the folder, also where its arguments do. A shell, a `cat` or a `caffeinate` that a daemon started is found while that daemon runs, as it does at the first reading of a run whose launcher alone got the signal. What such a program started goes on with it, also where its arguments name the folder.
- **A program of a person's or an agent's ends with a run that a signal ended where a variable other than `PWD` and `OLDPWD` names the run's folder**, such as `TMPDIR` set by hand or the `INIT_CWD` a package manager sets for a script started there. Such a variable is how a program of the run is told, so the launcher cannot tell the two apart. What descends from it ends too.
- **A program of a person's or an agent's that lost its caller, names a file of the run's folder in its arguments and shows no environment ends with the run, or at the next run where the launcher was killed.** macOS hides the environment of its own programs, such as a shell or `/usr/bin/vim`, and of an app signed to be restricted, as one browser on the machine read is. The two desktop editors looked at there are not signed so. A program of the run's own can look the same, so it is ended.
- **A vitest that does not end at the signal is waited for without a bound**, as before this work, and its run keeps its slots meanwhile.
- **In a role session's sandbox the launcher ends nothing**, since the sandbox refuses `/bin/ps`. It says so.
- **The rule on load is held by no mechanism.** An agent that starts load all the same is refused by nothing, as row 9 of `frame/plan.md` *Alternatives considered* has it.
- **A Claude Code session in a pane, which starts the roles and is none itself, does not get the contract.** In this repository it meets the rule in `docs/testing.md`, and in another repository nowhere. S22 asks for the roles alone.
- **A change of `docs/testing.md` or its Korean edition alone now runs the typecheck and every test file at a work item's first gate and in `check` of a pull request into `main`**, as each document does that `SUITE_READERS` of `scripts/suite-reads.mjs` names, where neither ran for it before. The frame asks for the two rows, since a case opens both editions.
