# Review round 1: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

```aicd
target: eca4feda1 against 0e8e057d4
```

## Findings

### 1. A pane's `gate` names nowhere the processes it ended after its first run, where the second run does not come to its end

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/chain-command-stages.ts:585`, `apps/desktop/test/chain-command-gate-leftovers.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` (probe 1 of `## Probes`); read `apps/desktop/src/daemon/chain-command-stages.ts:579`, `apps/desktop/src/daemon/stage-records.ts:74`
```

Why it matters: the owner's answer on #1761 asks for a record of each process Owlery ended, `docs/architecture.md` now states that Owlery "records each one it ended", and S4 of `frame/design.md` says that the failure of a failed run names it.

`gate` holds what the first run left in `first.failure` and `first.left`. It prints them only where the second run fails or its record is committed. `gateAgainSays`, which it says before the second run, names what earlier runs left and not what this first run left. `gateRun` throws a refusal of its own for the second run where `gateOwed` refuses, where the turn is refused, and where a signal comes. A signal while the second run waits for its turn ends the command with no refusal at all, since no hold stands then. A second run that passes and whose record is then refused names its own leftovers alone.

The first of these paths needs no rare event. In probe 1 the failing first run left a process and one uncommitted file, as a suite that fails half way can. Owlery ended the process, and the pane read only this:

- "The broad gate failed while the machine was over its load, and runs once more, alone; no process left by an earlier run was running."
- "The broad gate did not run: the worktree holds a change no commit holds outside the work item's directory, at left-by-the-suite.txt."

The daemon's chain does not have the gap: the first run's stage keeps the clause.

The fix says the paragraph before the second run asks for its turn, so it covers each of these paths. The case it owes runs the command of probe 1 and reads the ended id in what the pane was told. It belongs in `apps/desktop/test/chain-command-gate-leftovers.test.ts`. The docstring of `gate`, which says where the first run's leftovers are named, owes the same fact.

```ts
    context.say(gateAgainSays(check, first.again.left));
    // What Owlery ended after the first run is told now, since a second run that is refused or ended by a signal carries no word of the first.
    if (earlier.left !== null) context.say(earlier.left);
```

```aicd
verdict: fixed 7a26a67b8
answer: `gate` says the first run's paragraph directly after the line of the run again, as proposed, and its docstring says so. The case that opens "are named before the second run asks for its turn" runs probe 1's command and is red without the line.
```

### 2. A process Owlery ended is recorded nowhere where the daemon closes, or a signal ends a pane's `gate`, after the `SIGTERM` went out

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-gate.ts:453`, `apps/desktop/src/daemon/daemon-gate.ts:466`, `apps/desktop/src/daemon/chain-command-stages.ts:660`, `apps/desktop/src/daemon/leftover-ends.ts:60`, `agentory/threads/1797934795-the-processes-an-ended-run-left-are-told-and-ended/frame/design.md:44`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` (probe 2 of `## Probes`), `git grep -n -e 'nothing more is recorded' -e 'recorded by no caller'`; read `apps/desktop/test/chain-command-gate-leftovers.test.ts` (the case that opens "get no further signal once a signal ends the command"), `apps/desktop/src/main/daemon-client.ts:101`
```

Why it matters: the owner's answer on #1761 has three parts, and the third is "each process Owlery ended" recorded. S10 of the frame says that at a close or a signal "nothing more is recorded, as today". Today Owlery ended nothing there, so nothing was lost. Now a process can have been ended by then, and a person finds it gone with no word of who ended it.

The window is as long as a wait: up to two seconds for each of the two waits, at a run's end and again before a second run. It opens whenever one leftover does not go at once. In probe 2 one leftover took `SIGTERM` and ended, another ignored it, and the daemon closed. The first was gone. Its id stood in no file of the run folder, in no line the daemon logged and in no commit. A pass whose commit meets the close leaves the same way at line 466. The pane's half shows in the build's own case: its error output is "The broad gate failed: the chain command got SIGTERM, which ended the command."

The search printed the two sentences named in `location:`. Statements in other words escape it. The daemon's own output is `daemon.log` of the run folder, which outlives it, so the fix below writes there and stores nothing of the chain. It covers a close alone. In the pane the signal's end can come before the refusal is printed, so the words have to be said before the command raises the signal. #1773 is to build that and says "the processes its run left". Either this work does it, or that half is deferred to #1773, whose *Done when* then has to name what Owlery ended, of this run and of earlier ones. S10 is the orchestrator's to correct with either answer.

```ts
      // `daemon-gate.ts`, at both places where a close ends the run after `endRunLeftovers` has answered.
      /** Logs what Owlery ended before the daemon closed, since a close stores nothing of the chain. */
      const closedAfter = (): void => {
        const { left } = reading;
        const ran = `the daemon closed once the command of the check ${check} of work item ${String(item.id)} had ended`;
        const says = withEarlierClause(withLeftClause(ran, left), earlierEnded);
        if (says !== ran) console.error(says);
      };
      this.gates.delete(item.id);
      if (this.closed) {
        closedAfter();
        enter("failed", "daemon");
        throw new ChainStop("the daemon closed");
      }
      // … and where the record of a pass meets the close:
          if (this.closed) {
            closedAfter();
            throw error;
          }
```

```aicd
verdict: fixed 7a26a67b8
answer: The daemon logs, at both places named, what became of each process of this run and of earlier ones, where a signal went out; the words are the pass's own, since the proposed ones also logged where Owlery had ended nothing. In the pane, what the run holds at a signal waits for the ending under way and says the same before the signal is raised, and does neither where no signal went out; the hold now ends after the folder's removal, so a signal during the removal is covered. A process that got the signal and is still there is no longer given as ended but as `not ended: it still ran after Owlery's signal, as Owlery itself ended`, a word H3 does not list. Cases: "get no further signal once a signal ends the command", "of earlier runs that Owlery ended are named too where a signal ends the command", the two that open "are named in the daemon's log", "gives one that got a signal and still holds its id as not ended", and "holds no handler of a signal before the gate runs". `git grep -n -e 'nothing more is recorded' -e 'recorded by no caller'` now prints this record alone, which quotes the old text. A signal to a pane's `gate` after the hold has ended, while the record of a pass is committed, still ends the command with nothing said.
```

### 3. The pull request's body will say that a helper in a group of its own is ended only by its arguments and its environment, and Owlery ends one by its descent too

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797934795-the-processes-an-ended-run-left-are-told-and-ended/frame/plan.md:46`
evidence: executed `git grep -n -e 'is ended only where its arguments'`; read `apps/desktop/src/daemon/leftover-ends.ts:125`, `apps/desktop/test/leftover-ends.test.ts` (the case "that a run left are ended: one in the group of its shell")
```

Why it matters: *Operational impact* is copied into the pull request's body, and it is where a person whose command starts a local server reads whether that server survives. It says that a helper which puts itself into a group of its own "is ended only where its arguments name the run's folder and its environment shows the run". `judgment` also ends each process that descends from one that is shown to come from the run, whatever its arguments, its group and its environment are. So a server in a group of its own whose starter still stands in the shell's group is ended, and the sentence says it is not. The paragraph also leaves out that a heavy command's helper can be ended: before a check's second run Owlery ends what an ended `owlery-heavy-` run left, by its environment.

The search printed this one place. H2, S4 and `docs/architecture.md` name the descent.

```text
A helper that puts itself into a group of its own is ended where its arguments name the run's folder and its environment shows the run, or where it descends from a process that is ended. Before a check runs again because of the load, the same holds for a helper that an earlier check or a heavy command left, once that run has ended.
```

```aicd
verdict: fixed 55642d5ee
answer: *Operational impact* holds the text as given, read against `judgment` and `earlierJudgedOf`. `git grep -n -e 'is ended only where its arguments'` now prints this record alone, which quotes the old text. No case holds a sentence of the frame.
```

## Confirmations

What matched: whether the change does what the issues ask, but for findings 1 and 2. #1760: `run-makers.ts#runState` tells a live run by the id in its folder's name, and the cases of `run-makers.test.ts` hold a live run's detached process left out and an ended run's named. #1781: both editions name both folders. #1761: the owner's limit on what is signalled holds in the code, as the next line says. #1801: `frame/grounding.md` names what the `(bash)` was, and `leftover-ends.ts#endShown` names only what its second reading still shows.

What matched: whether what worked before still works. A process outside the owner's rule gets no signal on any path this round found, read in `leftover-ends.ts`, `run-makers.ts`, `gate-leftovers.ts` and the two callers:

- **A reused id.** Every signal follows a reading made for it, `SIGKILL` compares the id and the start, and `gate.ts#startGate` signals the group no more once the shell has exited, so a stop that comes during the longer ending reaches no one. Between a reading and its signal stand one listing of a folder and the judgment, which is the window `frame/grounding.md` names.
- **A live run that starts between two readings.** The folders are read after the processes, and a maker the processes do not hold voids the reading.
- **A daemon or a session started from a check.** The maker of a live run, what it descends from and what descends from it are spared, and before a second run so is the process that reads. One that runs no check is a leftover of its ended run, as the owner's answer has it.
- **A person's editor or terminal.** A path in the arguments shows nothing, and the environment has to give the folder itself.
- **A folder's name that reads otherwise.** A name with no maker is `untold`, and a maker whose id is held again reads as running. Both send nothing.
- **Another user's process.** The system refuses the signal, and the record says so.
- **A line break in a process's arguments or environment** cannot forge a line of the reading, since `/bin/ps` writes it as an escape (probe 3).

What matched: whether the tests protect the change. The phase records claim a break of each seam the diff touches: the two callers, `gateOutcome`, `runEnded` in `runLeftovers`, the machine's own listing of folders, and the documents' sentence. Each claim replaces the seam and runs the modules on both sides, so this round broke none again. Finding 1 names the case that is missing.

What matched: the decisions folded in after phases 2 and 3 hold in the code. S14 holds at both ends, and its words where no why is given follow H4. S15 holds, with a reading that lacks the reader sending nothing. A reading of the folders that failed sends nothing. The first run's stage keeps H4's words where a signal was sent or refused.

What the next builds can get wrong as callers, none of it wrong in the two callers of today:

- `leftover-ends.ts#endRunLeftovers` takes the folder by its real path. Given `/tmp/owlery-gate-…`, `runFoldersNamed` matches no path written with `/private/tmp`, so a live run's process named that way is not spared by its folder. `gate-folder.ts` gives real paths.
- `gate-leftovers.ts#runLeftovers` notes the run as ended. A caller that calls it while its command still runs takes the protection from that run's processes.
- `runningMakers` reads one folder, the parent of the run's own. A live run whose folder stands elsewhere is not seen.
- A pane's `gate` makes its folder only once its turn has come, and the daemon's chain and the runner before they ask. A pane's `gate` that waits for its turn is therefore no maker yet.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the cases of the chain command's stages, and the change added one comment to it and edited two lines.

One subject: `apps/desktop/test/chain-gate.test.ts` holds the cases of the broad gate in the daemon's chain, and the change added one comment to it and edited one line.

The six lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints, each of which stands:

- `gate-outcome.test.ts:31`, `:35` and `:39` hold three different ends of a command and the order in which one hides another. They share a call and no fact.
- `gate-outcome.test.ts:52` and `:56` hold the two ends that run once more, a code and a signal, which `endedWith` words apart.
- `gate-outcome.test.ts:74` and `:78` hold two conditions of a run once more, the load and the first run. Each fails alone where its own is dropped.
- `chain-command-gate-leftovers.test.ts:112` and `chain-gate-leftovers.test.ts:137` hold one promise in two callers, the pane's command and the daemon's chain, which write the first run's leftovers by different code. Finding 1 is a difference between them.
- `chain-gate-leftovers.test.ts:309` and `:338` hold a stop during two endings, of this run's leftovers and of earlier runs'. The second also holds that no second run follows.
- `chain-command-stages.test.ts:519` and `chain-gate.test.ts:588` hold the run's folder in the same two callers, and the change edited one pattern in each.

## Nits

| What differs | Location |
|---|---|
| The documents say, in both editions, that before a second run Owlery sends no signal to itself, to a process it descends from or to one that descends from it. The two rows of the sentence on the ids of the five do not hold that sentence. | `agentory/threads/1797934795-the-processes-an-ended-run-left-are-told-and-ended/frame/design.md` *Rule changes* |
| The row says that the ending costs two readings and four seconds. The code reads up to three times more, before each signal and after `SIGKILL`, and does so once at a run's end and once before a second run. | `agentory/threads/1797934795-the-processes-an-ended-run-left-are-told-and-ended/frame/plan.md:10` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a process that is still ending at the second reading as well is told as `ended by Owlery`, though it ended by itself. The code sends it `SIGTERM` and names it, and no run met it. | `apps/desktop/src/daemon/leftover-ends.ts:233` | the orchestrator, from the first records that name a `(…)` command line |
| Whether each program of *Scope* item 4 outlives its case's folder. No case holds it, and the phase record says which two were run. | `agentory/threads/1797934795-the-processes-an-ended-run-left-are-told-and-ended/trail/phases/phase-1.md` | the orchestrator, from the leftovers of the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in the clone's `apps/desktop`, probe 1: a pane's `gate` over its load, whose command leaves a process in its group, writes one uncommitted file and exits with 3, the runs' folders in the case's own folder | The process had ended. Its id stood neither in the error output nor in a line said meanwhile, and no record was committed. |
| The same run, probe 2: a daemon whose gate leaves one process that ends at `SIGTERM` and one that ignores it, closed once the second had taken the signal | The first had ended. Its id stood in no file of the run folder, in no logged line and in no commit. |
| The same run, probe 3: a process whose arguments and environment hold a line break and a line written as one of `/bin/ps`, read with `readProcesses(true)` | The reading gave no process of the forged line. `/bin/ps` wrote the break as `\012`. |
| `xargs node scripts/test-in-electron.mjs < <the 18 test files the diff changes>` in the clone at the target, with `OWLERY_BACKGROUND=1`, as the prompt asked | 18 files and 273 tests passed, exit 0. |
