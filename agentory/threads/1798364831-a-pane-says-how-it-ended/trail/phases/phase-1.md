# Phase 1: 1798364831-a-pane-says-how-it-ended

## What this phase found

**What a later phase stands on.** `apps/desktop/src/daemon/process-ends.ts` holds the words of every end this phase changed. `paneEnded(exitCode, signal, killed)` gives a pane's last line with no line breaks around it, and the exit handler of `apps/desktop/src/daemon/daemon-panes.ts` prints it. The adapter's event `exit` holds a `ProcessEnd`: a code, or a signal's name beside a null code, and no third form type-checks.

**Gap filled, read by the proofer: which end counts as Owlery's.** `frame/design.md` S15 names a pane that Owlery ended and that stays listed. `session.ended` is true after a close, an archive, a removal and a delete, and false in one more case: a change of a pane's account hangs up the old process, and where that process outlives the wait, the change is refused and the pane ends when the process exits. Its line would have read "exited with code 0". So the line reads `killed` of `apps/desktop/src/daemon/pty.ts#TerminalSession`, which is true once Owlery signalled that process, whichever act did. Judged against S15 and the issue's words that no line gives a program's end as its own where Owlery ended it.

**A limit of that reading.** Where a program ends by itself and Owlery ends its pane before the terminal told of that end, the line says "after Owlery ended it" beside the program's code. The terminal does not tell which came first. The comment of `killed` says so.

**The changelog stands in this phase**, and not in the plan's last, since the orchestrator merges the phase by itself. It says #1843's part alone.

**Two statements the frame gives as `stands` or as changed.** R4's row of `apps/desktop/src/shared/protocol.ts` has the comment of the message `exit` say that the code of a signalled process says nothing. It did not say so, and this phase wrote it. Three cases of `apps/desktop/test/claude-role-launch.test.ts` and one of `apps/desktop/test/claude-adapter.test.ts` held the made-up code of 1 for a process the adapter itself had signalled, which R4's row on codes a process gave itself does not cover. They name the signal now.

**The runs.** `<launcher>` is `node scripts/test-in-electron.mjs`, run in `apps/desktop`, and `<out>` a folder of the phase's scratch directory. They passed over the files of the layers `logic`, `process`, `daemon` and `pty` that name a unit, a type or a sentence this phase changed, with every file of the panes, the role sessions, the accounts and the archive, and the tree-wide files such as `test/citations.test.ts` and `test/file-sizes.test.ts`: `<launcher> $(cat <list>)`, 161 files passed and 5 skipped, 2692 cases passed. `<list>` was made by `git grep -l` for those names over `apps/desktop/test`. `pnpm run typecheck` and `node scripts/documents-check.mjs` passed too. No built-app file ran in this phase.

**A departure from the *Verified by* cell.** It asks for each file that `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths. That list holds most of the suite, since nearly every file that starts a daemon imports `apps/desktop/src/daemon/daemon-panes.ts`. The rest of it is left to the broad gate, which runs before this phase merges by itself.

**The new and changed cases of a real program passed with that program slowed by 2 seconds,** so none stands on the program being ahead: the hangup's trap, the program that kills itself, and the stand-in CLI each slept 2 s first.

**Each new case was seen red by a break of what it holds.** `<names>` is `signal|exit line|how its process ended|has not ended within the wait|kills a CLI`, which selects the cases of an end.

The calls break `apps/desktop/src/daemon/process-ends.ts#paneEnded`, `#signalName`, `#childEnd`, `#sessionEnded` and `#refreshEnded`. A break of the last two also shows that `apps/desktop/src/daemon/daemon-role-sessions.ts` and `apps/desktop/src/daemon/daemon-accounts.ts` print them:

```
agentic mutate src/daemon/process-ends.ts --timeout 3000 --replace 'if (signal !== 0) return' 'if (signal === 9 && !killed) return' --replace '?? `signal ${String(signal)}`' '?? "a signal"' --tests "<launcher> test/process-ends.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.1s)
```

```
agentic mutate src/daemon/process-ends.ts --timeout 3000 --replace 'killed ? " after Owlery ended it" : ""' '""' --tests "<launcher> test/daemon-work-items-archive-panes.test.ts --bail 1 -t '<names>'" --out <out>
red: the cases failed against the mutation (exit 1) (252.8s)
```

```
agentic mutate src/daemon/process-ends.ts --timeout 6000 --replace 'return signal === null ? { exitCode: code! }' 'return signal !== "" ? { exitCode: code ?? 1 }' --replace 'end.exitCode === null ? `the signal' 'end.signal === "" ? `the signal' --replace 'end.exitCode === null ? `The signal' 'end.signal === "" ? `The signal' --tests "<launcher> test/claude-adapter.test.ts test/daemon-role-sessions.test.ts test/daemon-accounts.test.ts -t '<names>'" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (367.2s)
```

The next calls break the seams: the line the exit handler of `apps/desktop/src/daemon/daemon-panes.ts` prints, whose first mutant puts `session.ended` in the place of `killed`, both reports of an end in `apps/desktop/src/daemon/adapters/claude.ts`, and `apps/desktop/src/daemon/pty.ts#TerminalSession.kill`:

```
agentic mutate src/daemon/daemon-panes.ts --timeout 6000 --replace 'paneEnded(exitCode, signal, terminal.killed)' 'paneEnded(exitCode, signal, session.ended)' --replace 'paneEnded(exitCode, signal, terminal.killed)' 'paneEnded(exitCode, 0, terminal.killed)' --replace 'paneEnded(exitCode, signal, terminal.killed)' 'paneEnded(exitCode, signal, true)' --tests "<launcher> test/daemon-panes-claude.test.ts test/daemon-panes-sessions.test.ts -t '<names>'" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (100.1s)
```

```
agentic mutate src/daemon/adapters/claude.ts --timeout 6000 --replace 'setTimeout(() => report(childEnd(code, signal))' 'setTimeout(() => report(childEnd(code ?? 1, null))' --replace 'child.once("close", (code, signal) => report(childEnd(code, signal)))' 'child.once("close", (code) => report(childEnd(code ?? 1, null)))' --tests "<launcher> test/claude-adapter.test.ts -t '<names>'" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (18.2s)
```

```
agentic mutate src/daemon/pty.ts --timeout 6000 --replace '    this.wasKilled = true;<line break>' '' --tests "<launcher> test/daemon-work-items-archive-panes.test.ts -t '<names>'" --out <out>
red: the cases failed against the mutation (exit 1) (13.2s)
```

Cases that drive another program:

- `apps/desktop/test/daemon-panes-sessions.test.ts` "ends a session's output with the signal where one ended its process": the attach and the read of the replay stand on the pane's end, shown reached by the wait for its `exit`
- `apps/desktop/test/daemon-work-items-archive-panes.test.ts` "ends the output of each pane an archive ended with how its process ended": the archive stands on each program running with its trap set, shown reached by the wait for the "ready" it prints after the trap; the attaches stand on each pane's end, shown reached by the wait for its `exit`
- `apps/desktop/test/daemon-panes-claude.test.ts` "refuses a change whose pane's process has not ended within the wait": the change stands on the pane's process running, shown reached by the wait for its launch in the stand-in's log; the attach stands on the pane's end, shown reached by the wait for its `exit`
- `apps/desktop/test/daemon-role-sessions.test.ts` "says a session failed, with the signal and no exit code": the read of the error stands on the session's end, shown reached by the wait for a `headless` that no longer works
- `apps/desktop/test/daemon-accounts.test.ts` "says that a refresh failed by the signal, and names no exit code": the read of the failure stands on the refresh's end, shown reached by the wait for the accounts that carry it
- `apps/desktop/test/claude-adapter.test.ts` "kills a CLI that ignores the signal": the stop stands on the CLI and its child running, shown reached by the waits for their pids; the read of the events stands on the run's `exit`, shown reached by the wait for an event
- `apps/desktop/test/claude-adapter.test.ts` "reports the signal that ended a CLI, and no code": the read of the events stands on the run's `exit`, shown reached by `run`, which waits for it
- `apps/desktop/test/claude-role-launch.test.ts`, the three cases of a role launch the adapter stops: the read of the events stands on the run's `exit`, shown reached by `run`, which waits for it
- none in `apps/desktop/test/process-ends.test.ts`: it calls the module with values
