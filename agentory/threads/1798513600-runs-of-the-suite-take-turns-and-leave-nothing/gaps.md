# Closing memo: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

## Not verified

```aicd
unverified: 1
item: The whole suite and the typecheck over the tree
answerer: the broad run: the orchestrator's broad gate
state: open
```

## Not done

- **A run of a worktree whose launcher does not hold this work follows the older rules**, the case of `frame/design.md` *Cases left out* that is marked deferred with nothing owed. Where it lacks phase 1 it takes no place in the line and can pass the runs that wait, and where it lacks phase 5 it starts without its slots at the first holder that gives no line, until its branch merges the base.
- **A run that needs a suspended run's slots starts without its own**, after a wait of about 20 seconds at most, as #2170 asks, and runs beside whatever holds the slots. A run that measures asks every slot, so it starts so beside any suspended run that holds one.
- **A holder that still works, but gives no answer within 10 seconds at one of the later questions or within 2 seconds at a run's first, counts as suspended until it answers.** A holder of the turn that ran out its 10 seconds while the run stood in the line has 2 seconds once the run is next.
- **The order stands on the machine's clock.** Where the clock is set back between the arrivals of two runs while both wait, the later run can start first. It takes a step of the clock longer than the time between the two arrivals, and the orchestrator decided to leave it so.
- **What a run left whose launcher was killed goes on until the next run that asks for slots**, on a machine whose slots read free. No program of the run's lives to end it, and the next run does it before its vitest starts.
- **A killed run whose folder is gone is not told from any other program.** Where its vitest ended by itself after the kill, a run that takes no slot, or one of an older launcher, removes the folder, and an app or a daemon that vitest left then goes on.
- **A program of a killed run goes on where its caller has ended and nothing of it names the run**: its environment holds no app folder of the run's, and its arguments, or an environment the system shows, name no path inside the run's folder. A case that starts a program with an environment of its own can leave one.
- **A process that no signal ends costs each run that asks for slots 10 seconds**, for as long as it runs and its run's folder stands. Each says so.
- **A program of the system's whose arguments do not name the run's folder, and whose parent ended before the launcher's first reading, goes on.** macOS shows no environment of such a program, so nothing ties it to the run. A shell, a `cat` or a `caffeinate` that a daemon started is found while that daemon runs, as it does at the first reading of a run whose launcher alone got the signal.
- **A vitest that does not end at the signal is waited for without a bound**, as before this work, and its run keeps its slots meanwhile.
- **In a role session's sandbox the launcher ends nothing**, since the sandbox refuses `/bin/ps`. It says so.
