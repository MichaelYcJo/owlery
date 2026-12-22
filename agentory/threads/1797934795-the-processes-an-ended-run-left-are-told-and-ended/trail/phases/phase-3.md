# Phase 3: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

## What this phase found

The frame holds as HEAD holds it, but for one sentence. **S14 says that a process a live run stands on is "named with why, at a run's end and before a second run alike", and H4 has no words for a why.** H4 names an earlier run's leftover by its id among the five and says of it only that Owlery ended it or that it did not end after a signal. The build keeps H4: before a second run such a process is counted, and no why is given. At a run's end it is named with why, as H3 states.

**What replaced a sentence of phase 2.** `trail/phases/phase-2.md` *What H2 leaves as it reads* says that a leftover which itself runs a check is ended. It is not any more: `apps/desktop/src/daemon/leftover-ends.ts#sparedOf` spares it at a run's end and before a second run. Both editions of `docs/architecture.md` said that Owlery ends each process shown to come from the run, and now except the processes a live run needs and say which these are.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- **How the ending is factored.** `leftover-ends.ts#endRunLeftovers` gives `endEarlier`, which ends what earlier runs left. `apps/desktop/src/daemon/gate-outcome.ts#gateOutcome` calls it where the run is to run once more, and reads the stop again after it, so the daemon's chain and a pane's `gate` hold no copy of either step. `leftover-ends.ts#earlierJudgedOf` judges beside `#judgedOf`.
- **How a live run's maker is read.** `apps/desktop/src/daemon/run-makers.ts#runningMakers` lists the folder that holds the run's folder and gives the maker of each run that `#runState` says runs. A case hands it in as `Ending.makers`.

**Gaps of the frame, filled. The round reads each result in `apps/desktop/test/leftover-ends.test.ts` where no other file is named.**

- **What descends from a live run's maker is spared too, and named `it belongs to a run that still runs`.** H2 spares the maker and what it descends from. The shell that leads a live run's command is the maker's child, names no folder, and shows no environment on macOS, so H2's letter would have ended it as what descends from a leftover that is shown to come from its run. The case opens "is not ended where it is the maker of a run that still runs".
- **A reading that holds a live run's folder and not its maker signals nothing**, as one that did not read the folders does. The folders are read after the processes, so such a maker started in between, and what it descends from is not known. Both are named `the processes were not read again`, the nearest of H3's words. The case opens "signals no process where the runs' folders were not read".
- **An earlier run's leftover that names several runs' folders is ended only where each of those runs has ended.** One that also names a run that cannot be told is not shown by its own environment. The grounds are the owner's answer, which spares a process whose run cannot be told. The case opens "is not ended where a folder it names is of a run that cannot be told".
- **Before a second run no process is signalled that the reading at the first run's end did not name.** H4's count and ids are that reading's, so the sentence could not name another. The case opens "signals those a reading right before it shows to come from an ended run".
- **The first run's stage of the daemon's chain keeps the words of H4 in its failure where a signal was sent or refused** (`apps/desktop/src/daemon/gate-leftovers.ts#withEarlierClause`). Where a stop comes while Owlery ends them, or the second run's failure goes to a crafter's pass, no sentence of the run again is kept, and the owner's answer asks for a record of each process Owlery ended. The sentence of two failed runs holds the words once. The round reads it in the three cases of `apps/desktop/test/chain-gate-leftovers.test.ts` whose titles name S9 or open "of earlier runs are ended where a stopGate comes".

**The run on the real path for #1761's second *Done when* item before a second run**, at `7c784c7fa`: the daemon and the chain command `node build.mjs` built, in temporary repositories. The folder the runs' folders stand in, a constant `/tmp` in the build, was written `<runs>` in the two built scripts, a folder of the probe's own, so no leftover of the machine was read as an earlier run's. The seven processes with parent 1 that earlier suite runs had left named no run's folder in the machine's `ps`, and the probe signalled none. Three processes of the built `gate` asked one daemon over its load: one, 88787, still ran, one, 88788, was killed with `SIGKILL`, and the third failed. The first two had each left a detached spinning `node` whose environment shows its run, 88919 and 88920. When the third said its line, 88920 had ended and 88919 still ran. No kept file holds the script, so the block gives the line and the sentence of the committed record.

```
<built chain command> gate
The broad gate failed while the machine was over its load, and runs once more, alone; 1 process left by earlier runs was running, using 0.6 cores (pid 88920), which Owlery ended.
An earlier run on 37d92601c75165aa7cc96e07f59548f7249490a2 ended with exit code 3 while the machine was over its load (load average 9.0 on 4 cores, 1 other heavy command); 1 process left by earlier runs was running, using 0.6 cores (pid 88920), which Owlery ended. The run below ran alone.
```

**What was seen red** against the code before the phase: the case of `apps/desktop/test/chain-command-gate-leftovers.test.ts` that opens "of earlier runs are ended before the second run", and the case of `leftover-ends.test.ts` with real processes that opens "that a run left are not ended while one is the maker", where the old code ended the maker.

```
agentic red --from a8ab72729 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-command-gate-leftovers.test.ts --bail=1 -t earlier.runs.are.ended.before'" apps/desktop/src/daemon/leftover-ends.ts apps/desktop/src/daemon/gate-leftovers.ts apps/desktop/src/daemon/gate-outcome.ts apps/desktop/src/daemon/run-makers.ts apps/desktop/src/daemon/chain-command-stages.ts apps/desktop/src/daemon/daemon-gate.ts apps/desktop/src/daemon/daemon.ts
agentic red: red (exit 1 with the paths as a8ab72729 holds them, exit 0 at HEAD 60a4444f8; 0 of 7 paths did not stand at a8ab72729, and 0 files of HEAD's were taken out; 226.9s)
```

```
agentic red --from a8ab72729 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/leftover-ends.test.ts --bail=1 -t maker.of.a.run.whose.folder.stands'" apps/desktop/src/daemon/leftover-ends.ts apps/desktop/src/daemon/gate-leftovers.ts apps/desktop/src/daemon/gate-outcome.ts apps/desktop/src/daemon/run-makers.ts apps/desktop/src/daemon/chain-command-stages.ts apps/desktop/src/daemon/daemon-gate.ts apps/desktop/src/daemon/daemon.ts
agentic red: red (exit 1 with the paths as a8ab72729 holds them, exit 0 at HEAD 60a4444f8; 0 of 7 paths did not stand at a8ab72729, and 0 files of HEAD's were taken out; 11.0s)
```

In the mutation runs below, `<n>` stands for `node scripts/test-in-electron.mjs`, run with `--cwd apps/desktop`.

**Each condition this phase added to `leftover-ends.ts`, dropped, turns a case red.** The breaks, in the order of the command: what descends from a maker; a process that names a live run's folder; the makers as what a run stands on; the processes of a live run as what it stands on; what these descend from, by two breaks; the two whys; the sparing at `SIGTERM`; a leftover no reading names; every named run has ended, then an untold one let through; the environment of an ended run; a listing of folders that failed; a maker the reading does not hold; the folder that is listed; the folders before `SIGKILL`; the why at `SIGKILL`, then the sparing there; no reading where earlier runs left nothing; the reader; a listing that failed before a second run; a process the first reading did not name; a stop; a refused signal, an unsignalled process and one that stayed, by three breaks; the machine's own listing; and the judgment of earlier runs. The twenty-first survived, and the case that opens "reads nothing more and signals nothing" now gives a listing that failed. The first break of the second block shows it red. The others there are the conditions of phase 2 in the code this phase rewrote.

```
agentic mutate apps/desktop/src/daemon/leftover-ends.ts --replace 'makers.has(each.parent) || foldersOf' 'foldersOf' --replace 'makers.has(each.parent) || foldersOf(each, folder).some((named) => stateOf(named) === "runs")' 'makers.has(each.parent)' --replace 'withAncestors(processes, [...makers, ...belongs])' 'withAncestors(processes, [...belongs])' --replace 'withAncestors(processes, [...makers, ...belongs])' 'withAncestors(processes, [...makers])' --replace 'withAncestors(processes, [...makers, ...belongs])' '[...makers, ...belongs]' --replace 'pid = parents.get(pid)) reached.add(pid);' 'pid = undefined) reached.add(pid);' --replace 'belongs.has(pid) ? "it belongs to a run that still runs" : "a run that still runs stands on it"' '"it belongs to a run that still runs"' --replace 'not: spared.get(process.pid) ?? (shown' 'not: (shown' --replace 'named.has(each.pid) && folders.every' 'folders.every' --replace 'folders.every((folder) => stateOf(folder) === "ended") && folders.some' 'folders.some' --replace 'folders.every((folder) => stateOf(folder) === "ended") && folders.some' 'folders.every((folder) => stateOf(folder) !== "runs") && folders.some' --replace ' && folders.some((folder) => environmentShows(each.environment, folder))' '' --replace 'if (running === null) return null;' 'if (running === null) return { processes: got.processes, makers: new Set() };' --replace '[...running].every((maker) => pids.has(maker)) ?' 'true ?' --replace 'const running = await makers(parent);' 'const running = await makers("/");' --replace 'const third = await readMachine();' 'const read3 = await read(true); const third = "unread" in read3 ? null : { processes: read3.processes, makers: new Set<number>() };' --replace 'item.end = { not };' 'item.end = { not: "it belongs to a run that still runs" };' --replace 'const not = spared?.get(item.process.pid);' 'const not = undefined as NotEnded | undefined;' --replace 'found.left.length === 0 || group === undefined) return found;' 'group === undefined) return found;' --replace 'new Set([...running, process.pid])' 'new Set(running)' --replace 'running && new Set' 'new Set' --replace 'all.filter(({ process: { pid } }) => pids.has(pid))' 'all' --replace '{ ...ending, makers }' '{ read: ending.read, signal: ending.signal, waitMs: ending.waitMs, makers }' --replace 'item.signalled = sent !== "gone";' 'item.signalled = sent === "sent";' --replace '?.filter(({ signalled }) => signalled)' '' --replace '"ended" in end ? "ended" : "stayed"' '"ended"' --replace 'makers = runningMakers, signal' 'makers = () => Promise.resolve(new Set<number>()), signal' --replace 'earlierJudgedOf(machine, { group, folder })' 'judgedOf(machine, { group, folder })' --tests "<n> test/leftover-ends.test.ts --bail=1"
agentic mutate: 28 mutants, 27 red, 1 SURVIVED, 0 with no verdict (41.2s)
```

```
agentic mutate apps/desktop/src/daemon/leftover-ends.ts --replace 'running && new Set' 'new Set' --replace 'ledByNone && group === run.group' 'group === run.group' --replace 'named.has(pid) && ((ledByNone' '((ledByNone' --replace '((ledByNone && group === run.group) || environmentShows(environment, run.folder))' 'true' --replace '?? (shown.has(process.pid) ? null : "nothing shows that the run started it")' '?? null' --replace '!state.startsWith("Z") && (named.has(pid)' '(named.has(pid)' --replace '[command, ...valuesOf(environment, "TMPDIR"), ...valuesOf(environment, GATE_NOTES_VARIABLE)]' '[command]' --replace 'values.every(holds)' 'values.some(holds)' --replace 'if (pid < 2) return "refused";' '' --replace 'const got = await read(true);' 'const got = await read(false);' --replace 'if (again === null || stopped()) return null;' 'if (again === null) return null;' --replace 'pid === process.pid && start === process.start && !state' 'pid === process.pid && !state' --replace 'start === process.start && !state.startsWith("Z")' 'start === process.start' --replace 'if (stopped() || same(third.processes, item) === undefined) return false;' 'if (same(third.processes, item) === undefined) return false;' --replace 'if (stopped() || same(third.processes, item) === undefined) return false;' 'if (stopped()) return false;' --replace 'process.kill(pid, name)' 'process.kill(name === 0 ? pid : -pid, name)' --tests "<n> test/leftover-ends.test.ts --bail=1"
agentic mutate: 16 mutants, 16 red, 0 SURVIVED, 0 with no verdict (20.1s)
```

The words of H4 and the clause of the first run's stage, the stop read again and the ending asked for only where the run runs once more, and the three conditions of `#runningMakers`:

```
agentic mutate apps/desktop/src/daemon/gate-leftovers.ts --replace 'one ? ", which Owlery ended" :' 'false ? "" :' --replace 'const ended = left.filter(' 'const ended = left.slice(0, EARLIER_NAMED).filter(' --replace '${stayed.length === 0 ? "" : `, and ${pids(stayed)} did not end`}' '' --replace '${ended.length === 0 ? "" : endedWords}' '${endedWords}' --replace 'earlier.left.every(({ became }) => became === undefined)' 'earlier.left.length === 0' --replace 'earlier.left.every(({ became }) => became === undefined)' 'earlier.left.every(({ became }) => became !== "ended")' --tests "<n> test/gate-leftovers.test.ts --bail=1"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (6.1s)
```

```
agentic mutate apps/desktop/src/daemon/gate-outcome.ts --replace 'if (stopped !== null) return { failure: stopped, again: null };' '' --replace 'if (ended === null) return' 'await input.earlierLeft(); if (ended === null) return' --tests "<n> test/gate-outcome.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.7s)
```

```
agentic mutate apps/desktop/src/daemon/run-makers.ts --replace '    return null;
  }
  return new Set' '    return new Set();
  }
  return new Set' --replace 'runState(join(parent, name)) === "runs"' 'runState(join(parent, name)) !== "untold"' --replace 'runState(join(parent, name)) === "runs"' 'name.startsWith(GATE_FOLDER_PREFIX) && runState(join(parent, name)) === "runs"' --tests "<n> test/run-makers.test.ts --bail=1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.6s)
```

The seams of `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.gateRun` are the call of the ending, the gate held until it has ended, the words in the stop, those words left out of the sentence of two failed runs, the words in the stage, and a close that lets no further signal go. The fourth survived, and the case of `chain-gate-leftovers.test.ts` that opens "are named in the chain's stop where both runs fail" now leaves a process Owlery ends. The second block shows it red.

```
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --replace '(earlierEnded = await reading.endEarlier())' '(earlierEnded = { left: [] })' --replace 'const stopNow = ' 'this.gates.delete(item.id); const stopNow = ' --replace 'again === null ? kept : failure' 'failure' --replace 'again === null ? kept : failure' 'kept' --replace 'run, kept, endedAt' 'run, failure, endedAt' --replace 'stopped: () => this.closed }' 'stopped: () => false }' --tests "<n> test/chain-gate-leftovers.test.ts --bail=1"
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (159.3s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --replace 'again === null ? kept : failure' 'kept' --tests "<n> test/chain-gate-leftovers.test.ts --bail=1 -t where.both.runs.fail" --timeout 1800
red: the cases failed against the mutation (exit 1) (7.3s)
```

The seams of `apps/desktop/src/daemon/chain-command-stages.ts#gateRun` are the call of the ending and a signal that lets no further one go.

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --replace 'earlierLeftWords(await endEarlier())' 'earlierLeftWords({ left: [] })' --replace '(held?.signal() ?? null) !== null });' 'false });' --tests "<n> test/chain-command-gate-leftovers.test.ts --bail=1" --timeout 1800
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (52.1s)
```

**The runs of the phase**, in `apps/desktop` at `7c784c7fa`: the files `node apps/desktop/scripts/tests-reading.mjs` prints for the paths the phase changed, and slowed the changed files of the layers `process` and `daemon`. The files of `test:app` that skipped are gated on a variable of their own.

```
xargs node scripts/test-in-electron.mjs < <the files of test:unit>
Test Files  1 failed | 183 passed | 1 skipped (185); Tests  1 failed | 2082 passed | 1 skipped (2084); exit 1
OWLERY_BACKGROUND=1 xargs node scripts/test-in-electron.mjs < <the files of test:app>
Test Files  60 passed | 12 skipped (72); Tests  441 passed | 18 skipped (459); exit 0
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/leftover-ends.test.ts test/run-makers.test.ts test/chain-gate-leftovers.test.ts test/chain-command-gate-leftovers.test.ts
Test Files  4 passed (4); Tests  57 passed (57); exit 0
pnpm run typecheck
exit 0
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

The case that failed is the one of `apps/desktop/test/daemon-ready-worktree.test.ts` that opens "makes the ready worktree again at a plan and after a creation once the base moved". Its wait for the ready worktree passed its bound of 30 s in a run whose files took up to 210.8 s against a budget of 60 s, and the case runs no check. The file ran again alone.

```
node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts
Test Files  1 passed (1); Tests  10 passed (10); exit 0
```
