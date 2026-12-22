# Phase 2: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

## What this phase found

The frame holds as HEAD holds it. No `chosen` row and no handover was left as something else.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- **How the ending is factored.** `apps/desktop/src/daemon/leftover-ends.ts#endRunLeftovers` reads what the run left, ends it and gives each process with what became of it. The daemon's chain and a pane's `gate` both call it, so neither holds a copy of a step. The words of H3 stand in `apps/desktop/src/daemon/gate-leftovers.ts#leftItems`.
- **How a case hands in readings and signals.** `leftover-ends.ts#Ending` takes the reading, the signals, whether what runs the check is ending itself, and the length of a wait. The daemon's option `readProcesses` takes one argument now, true where the environments are asked for, so a case that wraps the reading passes it on.
- **The arguments of `/bin/ps`.** A reading before a signal runs it twice: with `-axwwE` for the environments, then as the first reading does. The environment is what follows the command line on the line of the same id and start, so a variable's name among a process's own arguments shows nothing. `lstart` gives the start, under `LC_TIME=C`, and the locale of characters stays the person's. Where the first of the two fails, as on a platform that knows no `-E`, the whole reading reads as failed, so nothing is signalled and each process is named with `the processes were not read again`.

**Gaps of the frame, filled. The round reads each result in `apps/desktop/test/leftover-ends.test.ts`.**

- **A process whose environment gives a live run's folder is not ended either, nor what descends from it.** H2 states this of the arguments. The grounds are the owner's answer, which spares every process of a run that still runs, and H2's rule that a doubt sends no signal. The case opens "is not ended where its arguments name a path in the folder of a run that still runs".
- **At `SIGKILL` the origin is not asked again.** The process is told by its id and its start, was sent `SIGTERM`, and belongs to no live run at that reading. A process shown by its descent loses its parent to the first `SIGTERM`, so asking again would leave it. The grounds are H2's words "told by its id and its start". The case opens "sends `SIGKILL` after a further reading to the same process".
- **An environment that gives a variable twice, once with another value, shows nothing by it.** `/bin/ps` separates the variables by spaces, so another variable's value can hold the same words. The case opens "is shown by an environment that gives `TMPDIR`".
- **No signal goes to an id below 2**, since 0 names a group and 1 the system's first process. The case opens "sends no signal to an id below 2".

**What H2 leaves as it reads.** A process of this run's command that itself runs a check, such as a daemon the command detached, is ended although the check it runs goes on, since its arguments and its environment name this run's folder. Its children that name the other run's folder are spared.

**What phase 3 needs.**

- `leftover-ends.ts#endShown` reads again, signals, waits and gives the ends, for whatever its second argument judges of a reading. Phase 3 gives it a judgment of its own beside `#judgedOf`. The judgment's `spared` is asked again before `SIGKILL`, so a run whose state is another one by then belongs there.
- `leftover-ends.ts#environmentShows` tells a process of a run by the folder. The group counts for the run that just ended alone, so phase 3 leaves it out.
- **The process that reads can itself be a leftover of an earlier run**, as a daemon or a `gate` started from a check's command: its parent may be process 1, its arguments may name the ended run's folder, and its environment shows that run. This phase cannot meet that, since the reader made the folder it reads for. Phase 3 has to spare the reader, the processes it descends from and what descends from it.
- The first reading holds no environments, so phase 3 judges from the reading `endShown` makes. `EndedReading.earlier` counts from the first reading, as H4 asks.
- `apps/desktop/test/left-processes.ts#leavesHeld` leaves a Node process with a child in a group of its own, which names the run's folder and whose environment shows the run. A process of `/bin/sh` or `/usr/bin/perl` shows none.
- A case that expects an ending gives its runs' folders a parent of its own. Where a gate runs the suite, the case's folder stands in that live run's folder, so under `/tmp` an argument that names the case's folder names a live run.

**The run on the real path for #1761's second and third *Done when* items**, at `3aaa65b0e`: the chain command `node build.mjs` built, run as `gate` in a temporary repository with the run's folder under `/tmp`. Its command left a background process and a detached `node` with a child, and a `tail` was started on the run's folder beside it. No kept file holds the script, so the block gives the committed paragraph, with `<out>` for the script's folder and `<electron>` for the program's path.

```
<built chain command> gate
Once its command had ended, the run below left 4 processes running: `/usr/bin/perl -e open F, ">$ARGV[0]/$ARGV[1].on"; sleep 1 while -d $ARGV[0] <out> group` (pid 34828, running for 00:01, 0:00.00 of CPU, ended by Owlery); `<electron> /private/tmp/owlery-gate-34689-PsIqXI/tmp/held.cjs …` (pid 34864, running for 00:01, 0:00.06 of CPU, ended by Owlery); `/usr/bin/perl -e open F, ">$ARGV[0]/$ARGV[1].on"; sleep 1 while -d $ARGV[0] <out> child` (pid 34904, running for 00:01, 0:00.00 of CPU, ended by Owlery); `/usr/bin/tail -f /private/tmp/owlery-gate-34689-PsIqXI/notes.md` (pid 34936, running for 00:00, 0:00.00 of CPU, not ended: nothing shows that the run started it).
```

After it the first three ids were held by no process, and the `tail` still ran. The search of the phase's row prints nothing at HEAD:

```
git grep -c -e 'ends none of them' -e 'It ends no process' -e 'It ends none of them' -- apps/desktop docs
exit 1
```

**What was seen red.** The case of `apps/desktop/test/chain-command-gate-leftovers.test.ts` that opens "are named in the record a pass commits" was seen red against the code before the phase:

```
agentic red --from ae214a088 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-command-gate-leftovers.test.ts --bail=1 -t directly.above.its.run.block'" apps/desktop/src/daemon/gate-leftovers.ts apps/desktop/src/daemon/chain-command-stages.ts apps/desktop/src/daemon/daemon-gate.ts apps/desktop/src/daemon/daemon.ts
agentic red: red (exit 1 with the paths as ae214a088 holds them, exit 0 at HEAD 3aaa65b0e; 0 of 4 paths did not stand at ae214a088, and 0 files of HEAD's were taken out; 5.0s)
```

In the mutation runs below, `<n>` stands for `node scripts/test-in-electron.mjs`, run with `--cwd apps/desktop`.

**Each condition of H2, dropped from `leftover-ends.ts`, turns a case red.** The breaks, in the order of the command: a held id of the group no longer counts; the group shows nothing; the environment shows nothing; a process no reading names is a root; every named process is shown; a live run's process is not spared; an unshown process may be ended; an exited process is a leftover; the live run is not told by the environment, then not by the arguments; one of two values is enough; `TMPDIR` shows nothing; `TMPDIR` by the folder's opening letters; the notes file shows nothing; an id below 2 is signalled, by two breaks; every error reads as a process that has gone; the second reading asks for no environments; a stop is not asked after it; an ended process is not named; `SIGKILL` without the start, then to an exited process, after a stop, to one that is not the same, and to one of a live run; no wait; no reading before `SIGKILL`; the stop at the wait; no look after `SIGKILL`, then no reading for it; the signal goes to the group; and a run that left nothing is read again. The stop at the wait survived, since the stop is asked again after the reading and it cost that reading alone. The case that opens "sends no signal once what runs the check is ending" now counts the readings, and the second block shows it red.

```
agentic mutate apps/desktop/src/daemon/leftover-ends.ts --replace 'ledByNone && group === run.group' 'group === run.group' --replace '(ledByNone && group === run.group) || environmentShows(environment, run.folder)' 'environmentShows(environment, run.folder)' --replace '(ledByNone && group === run.group) || environmentShows(environment, run.folder)' '(ledByNone && group === run.group)' --replace 'named.has(pid) && ((ledByNone' 'true && ((ledByNone' --replace '((ledByNone && group === run.group) || environmentShows(environment, run.folder))' 'true' --replace 'if (spared.has(pid)) return "it belongs to a run that still runs";' '' --replace 'return shown.has(pid) ? null : "nothing shows that the run started it";' 'return null;' --replace '!state.startsWith("Z") && (named.has(pid)' '(named.has(pid)' --replace '[command, ...valuesOf(environment, "TMPDIR"), ...valuesOf(environment, GATE_NOTES_VARIABLE)]' '[command]' --replace '[command, ...valuesOf(environment, "TMPDIR")' '[...valuesOf(environment, "TMPDIR")' --replace 'values.every(holds)' 'values.some(holds)' --replace 'shows("TMPDIR", (value) => value === `${path}/tmp` || value.startsWith(`${path}/tmp/`)) || shows' 'shows' --replace 'value.startsWith(`${path}/tmp/`)' 'value.startsWith(path)' --replace ' || shows(GATE_NOTES_VARIABLE, (value) => value === `${path}/notes.md`)' '' --replace 'if (pid < 2) return "refused";' '' --replace 'code === "ESRCH" ? "gone" : "refused"' 'code !== "" ? "gone" : "refused"' --replace 'const again = await read(true);' 'const again = await read(false);' --replace 'if ("unread" in again || stopped()) return' 'if ("unread" in again) return' --replace 'item.end = { ended: "SIGTERM" };' 'item.end = null;' --replace 'pid === process.pid && start === process.start && !state' 'pid === process.pid && !state' --replace 'start === process.start && !state.startsWith("Z")' 'start === process.start' --replace 'if (stopped() || same(third.processes, item) === undefined) return false;' 'if (same(third.processes, item) === undefined) return false;' --replace 'if (stopped() || same(third.processes, item) === undefined) return false;' 'if (stopped()) return false;' --replace 'if (spared?.has(item.process.pid) === true) {' 'if (false) {' --replace 'const stayed = await waited(asked);' 'const stayed = items;' --replace 'const third = await read(true);' 'const third = again;' --replace 'if (stayed.length > 0 && !stopped())' 'if (stayed.length > 0)' --replace 'if (held.length > 0 && !stopped())' 'if (false)' --replace 'const last = await read();' 'const last = third;' --replace 'pid < 2' 'false' --replace 'process.kill(pid, name)' 'process.kill(name === 0 ? pid : -pid, name)' --replace '|| left.left.length === 0 ||' '||' --tests "<n> test/leftover-ends.test.ts --bail=1"
agentic mutate: 32 mutants, 31 red, 1 SURVIVED, 0 with no verdict (37.1s)
```

```
agentic mutate apps/desktop/src/daemon/leftover-ends.ts --replace 'if (stayed.length > 0 && !stopped())' 'if (stayed.length > 0)' --replace 'if (held.length > 0 && !stopped())' 'if (true)' --replace 'signal(pid, name);\n      return "sent";' 'return "sent";' --tests "<n> test/leftover-ends.test.ts --bail=1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.3s)
```

In `gate-leftovers.ts`, the breaks were the descent, its guard against a process met twice, the environment's line told by the id, the start and the whole command line, the locale of the start, the environments read where none are asked for, and the words of an end and of the rest's ids.

```
agentic mutate apps/desktop/src/daemon/gate-leftovers.ts --replace 'for (const child of children.get(pid) ?? []) reach(child);\n  };\n  for (const pid of from)' '};\n  for (const pid of from)' --replace 'if (reached.has(pid)) return;' '' --replace 'line.startsWith(`${each.command} `)' 'true' --replace 'line.startsWith(`${each.command} `)' 'line.startsWith(each.command)' --replace 'line.slice(each.command.length)' 'line' --replace 'lines.get(`${String(each.pid)} ${each.start}`)' '[...lines].find(([key]) => key.startsWith(`${String(each.pid)} `))?.[1]' --replace 'LC_TIME: "C"' 'LC_TIME: "ko_KR.UTF-8"' --replace 'const shown = environments ? await' 'const shown = true ? await' --replace '`not ended: ${end.not}`' '"not ended"' --replace 'more.filter(wasEnded)' 'more' --tests "<n> test/gate-leftovers.test.ts test/leftover-ends.test.ts --bail=1"
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (337.4s)
```

The two calls of `#endRunLeftovers` were broken at what stops them and at the group they hand over: in `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.gateRun`, where a close no longer stops the signals, where a stop at a request does, and where nothing is read; and in `apps/desktop/src/daemon/chain-command-stages.ts#gateRun`, where a signal no longer stops them and where nothing is read.

```
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --replace 'stopped: () => this.closed }' 'stopped: () => false }' --replace 'stopped: () => this.closed }' 'stopped: () => this.closed || gate.stopped !== null }' --replace 'await endRunLeftovers({ group: end.error === null ? started.pid : undefined, folder: folder.folder }, { read: this.options.readProcesses, stopped: () => this.closed })' 'await endRunLeftovers({ group: undefined, folder: folder.folder })' --tests "<n> test/chain-gate-leftovers.test.ts --bail=1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (55.8s)
```

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --replace '(held?.signal() ?? null) !== null });' 'false });' --replace 'end.error === null ? started.pid : undefined, folder' 'undefined, folder' --tests "<n> test/chain-command-gate-leftovers.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (43.6s)
```

The sentence of `apps/desktop/role-bundle/agents/inspector.md` is held by the case of `apps/desktop/test/role-bundle-review.test.ts` that opens "tells the inspector what a note above a run block of the gate's record is".

```
agentic mutate apps/desktop/role-bundle/agents/inspector.md --replace 'that Owlery ended it or' 'that it ended or' --tests "<n> test/role-bundle-review.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (3.2s)
```

**The runs of the phase**, in `apps/desktop` at `9df57ceae`: the files `node apps/desktop/scripts/tests-reading.mjs` prints for the paths the phase changed, with `apps/desktop/test/leftover-ends.test.ts` and the test files that read the whole tree for their fact, as phase 1 lists them. The files of `test:app` that skipped are gated on a variable of their own.

```
xargs node scripts/test-in-electron.mjs < <the files of test:unit>
Test Files 203 passed | 1 skipped (204); Tests 2379 passed | 1 skipped (2380); exit 0
xargs node scripts/test-in-electron.mjs < <the files of test:app>
Test Files 60 passed | 12 skipped (72);Tests 441 passed | 18 skipped (459); exit 0
pnpm run typecheck
exit 0
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```
