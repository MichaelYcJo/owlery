# Design: the number of agents Owlery proposes counts the memory macOS has compressed

The tree as read at `31bf4cdff462c7444c9c2fecfb16bcc32f2ab3ee`.

## Scope

In:

1. **The daemon reads an agent's memory with macOS's `/usr/bin/footprint` in place of `/bin/ps`.** It counts what macOS compressed or moved to disk, and leaves out what macOS can take back at once. What is read stays the agent's own process, without what it started, once a minute, and the highest reading of each agent is kept (S1 to S5).
2. **One module starts `/usr/bin/footprint`: the new `apps/desktop/src/daemon/footprint.ts`.** It runs the program for the process ids it is given and reads the figure of each process from what was printed. `apps/desktop/src/daemon/machine.ts` reads the agents through it. `apps/desktop/src/daemon/command-memory.ts` reads a heavy command through it and keeps what is its own: when the next reading comes, the highest reading, and the sum of a command and what it started.
3. **`agent-memory.json` marks each measure with what it counts, and a measure of an earlier build is left out** (H1, S6, S7).
4. **The sentence under "Agents at once" in the Machine dialog says that an agent's memory counts what macOS compressed** (H2, S8, S9).
5. **The comparison the issue asks for is published in the new `apps/desktop/measurements/agent-memory.md`**, from F1 to F7 of `frame/grounding.md`, with its date, its commit, its machine and its method, as the other files of that folder are. It names no program, process id, folder or session of the person but Claude Code.
6. **The rule on the cap on agents says what the figure counts** and names that file (`## Rule changes`).
7. **`changelog.md` says why a proposed number can change with the update**: what is counted changed, and measuring begins anew, so until five agents are measured the proposal takes 679 MB an agent.

What rests on the resident figure was listed from the code that makes it. The word `rss` stands in `apps/desktop/src`, `apps/desktop/scripts`, `apps/desktop/role-bundle` and `scripts` in `machine.ts` alone (F8), and its one reader fills `AgentMemoryStore`. From there it goes to the proposal of the cap on agents, and so to these places, each of which item 1 changes by changing the figure:

- the cap in force where the person set none, which decides when a headless session waits;
- the agents' row of the Machine dialog, its number and its sentence;
- the file `agent-memory.json`.

Nothing else reads it. No view shows the memory of one agent. The proposals of worktrees, panes and heavy commands read the disk, the Mac's whole memory and its cores. What a heavy command took is read with `footprint` since #2226. The published measurements and the reference scenes are `phys_footprint` already.

Out, each unchanged: the formula of the proposal, the 679 MB taken before five agents are measured, the twenty measures kept, the minute between two readings, and a cap a person set.

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| "A person who follows it starts more agents than the Mac holds" | An agent takes much memory for less than a minute, between two readings, and gives it back | The peak is not seen. `apps/desktop/src/daemon/daemon-machine.ts`: "How often the daemon reads the resident memory of the agents while one lives", a minute | The same: the peak is not seen. One Claude Code process here held 191 MiB and had once held 456 (F2) | The cap asks how many agents the Mac holds side by side, and memory an agent gave back is free for the others. Short peaks of several agents seldom fall together, and the rule already takes the highest of twenty agents for each | Reading `phys_footprint_peak`, which the same run prints, in place of the figure, and another rule in the document. It would propose fewer agents everywhere | deferred 2027-01-03, nothing owed: worked at the base and stops: nothing; the base misses such a peak and so does the built work. The issue's harm is a number too high because what macOS compressed is left out, and a peak that was given back is no compressed memory. Counting it would propose fewer agents everywhere, also where they fit side by side, which is what the cap asks |
| "starts more agents than the Mac holds" | The programs an agent starts, such as a test run or a language server, take much memory | They are not counted. `docs/architecture.md` *Memory design*: "what one agent's own process uses" | The same | The document decides it, and what a command takes has a limit of its own, the cap on heavy commands. The issue asks that what is counted be counted whole | `footprint -t` for each agent, a run for each, and a proposal that swings with whatever command runs | deferred 2027-01-03, nothing owed: worked at the base and stops: nothing; neither the base nor the built work counts what an agent starts. The issue's harm is a figure of the agent's own process that leaves out what macOS compressed, and the policy document says the cap rests on that process alone. What a heavy command takes has a cap of its own |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the figure | Given live agents, when the minute's reading comes, then each agent's measure is what macOS's `footprint` gives for its own process, in kilobytes, so what macOS compressed or swapped counts, and a page that only mirrors a file does not | A case with the Mac's own `footprint`: a process that reads every page of a mapped file of 64 MiB is measured far under 64 MiB, where `/bin/ps` gives more. A case of several processes with a stand-in's output |
| S2 one run | Given several agents, then one run of `footprint` reads them all, and a block two of them share counts for each, as it does today | A case on the run's arguments and on each process's line |
| S3 an agent that ended, or an id that names another | Given an agent ends between the listing and the reading, or macOS lets the person not read it, then it gets no measure from that reading, the others do, and a process `footprint` found in its place by a part of a name is left out | A case with the output of F6: no line for the id, lines of processes nobody asked for, and none at all with exit code 66 |
| S4 no reading | Given `footprint` cannot be started, fails, prints nothing it can be read from or does not end in its time, then the measures kept stay, the proposal stays, no error reaches the window, and the next minute reads again. Where no reading ever comes, the proposal goes on from the measures kept, or from 679 MB where fewer than five are | A case for each, at `memoryOf`, with a stand-in for the program |
| S5 the daemon's end | Given the daemon closes while a reading runs, then the reading is not kept, and the close does not wait for it, as today | `at the base:` `measureAgents` of `apps/desktop/src/daemon/daemon-machine.ts` awaits the reader, then "if (this.closed) return;", and the close awaits the measures of the worktrees alone. A case closes a daemon whose reading has not come |
| S6 the update | Given `agent-memory.json` of an earlier build, a list of numbers, when this build starts, then none of them counts, the file is not set aside and nothing is said in the status line; the proposal takes 679 MB until five agents are measured, and the file holds the new form from the first measure on | Cases of the store and of `state-file-stores.test.ts` |
| S7 an earlier build again | Given the file in the new form, when an earlier build starts, then it reads a list whose entries it leaves out, starts with none and sets nothing aside | `at the base:` `measuresRead` of `apps/desktop/src/daemon/machine.ts` takes a list and filters it to numbers; the new form is a list of objects. A case holds that the file is a list with no bare number in it |
| S8 the word | Given a daemon of this build, when the person opens the Machine dialog, then the sentence under "Agents at once" ends with H2's, in each of its forms: measured, not measured yet, and the least it can be | Cases of `agentsSays` and of the dialog; the views `machine` and `machine-hold` of the screenshot run |
| S9 a daemon of an earlier build | Given the new window on a daemon an earlier build started, which still reads resident memory, then the sentence reads as it does today, without H2's | A case of `agentsSays` with no field |
| S10 heavy commands | Given a heavy command runs, then its most memory is read as today | The cases of `command-memory.test.ts` and `heavy-run-memory.test.ts`, unchanged in what they hold |

## User flow

The work changes no flow a user follows: one sentence of a dialog gains a sentence, and a number can differ.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `agent-memory.json` in the run folder is a JSON list in the order the agents were first read, at most twenty long. Each entry is an object `{"footprintKilobytes": n}`, `n` a whole number above 0, the highest reading of that agent's own process in kilobytes of 1,024 bytes, rounded up. A reader leaves out every entry of another shape, a bare number of an earlier build among them, and sets the file aside only where it is no list, as today | The daemon of this build and of a later one; an earlier build, as S7 has it |
| H2 | The `machine` message's `agents` carries `countsCompressed: true` from every daemon of this build that sends the message, and an earlier one sends no such field. Where it is true, the window ends the agents' sentence with ` An agent's memory counts what macOS has compressed of it.` | The window of this and of a later build; the person |

## What the daemon could do beyond the issue

- **Hold the queue while the Mac itself says it is short of memory.** macOS gives its own word in `kern.memorystatus_vm_pressure_level`, one `sysctl` each minute. It would act on the state of the Mac and not on a forecast. It costs a state of the queue, its sentence in three views and a rule. Not taken: nobody has met a Mac that the cap left too full.
- **Show what each running agent holds** beside it in the Machine dialog. The reading is there already; it costs a field for each agent and a row's words. Not taken: a convenience.
- **Name a working agent that grows without end.** The same reading gives the slope. It costs a rule for what counts as growing. Not taken: no such agent was met.

## Rule changes

| Rule | Document |
|---|---|
| Changed: what one agent uses is read as macOS's `footprint` gives it for the agent's own process, which counts what macOS has compressed or moved to disk, and the comparison with resident memory stands in `apps/desktop/measurements/agent-memory.md` | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Memory design*, the rule on what the daemon reads at its start and proposes |

## Statements of a rewritten fact

A Korean edition states each rule under the heading of the same place, and the build rewrites it with the English one.

### R1 by what an agent's memory is read

*Scope* items 1 and 2, and the row of `## Rule changes`.

```
git grep -nE "resident|one \`ps\`|rss=|residentOf|ps\(pids|memory of an agent|last twenty it measured|마지막으로 잰 스물" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Memory design*, "The daemon reads the machine at its start and proposes each cap with the numbers it used." | `rewritten` |
| `docs/architecture.ko.md` *메모리 설계*, "데몬은 시작할 때 컴퓨터를 읽고, 상한마다 제안값을" | `rewritten` |
| `apps/desktop/src/daemon/adapters/adapter.ts`, "The id of the agent's own process, which the daemon reads the resident memory of" | `rewritten` |
| `apps/desktop/src/daemon/adapters/claude.ts`, "The CLI's own process, whose resident memory the daemon reads as the agent's." | `rewritten` |
| `apps/desktop/src/daemon/daemon-machine.ts`, "How often the daemon reads the resident memory of the agents while one lives." | `rewritten` |
| `apps/desktop/src/daemon/daemon-machine.ts`, "Reads the resident memory of each agent's own process, with one call of" | `rewritten` |
| `apps/desktop/src/daemon/daemon.ts`, "the measures of the agents' resident memory, in `agent-memory.json`" | `rewritten` |
| `apps/desktop/src/daemon/daemon.ts`, "How often the daemon reads the resident memory of the agents while one lives" | `rewritten` |
| `apps/desktop/src/daemon/machine.ts`, "What `ps -o pid=,rss= -p <pids>` prints: a line for each process that stands", and the probe `ps` it describes, its two uses among the lines | `removed`, `apps/desktop/src/daemon/machine.ts#MachineProbes.ps` |
| `apps/desktop/src/daemon/machine.ts`, "How the daemon reads the machine: the reading, with the load and the disk of `folder`" | `rewritten` |
| `apps/desktop/src/daemon/machine.ts`, "read, the memory of the processes named with one `ps` at each" | `rewritten` |
| `apps/desktop/src/daemon/machine.ts`, "The resident memory in kilobytes of each process a `ps -o pid=,rss=` printed a line for.", and the function's line | `removed`, `apps/desktop/src/daemon/machine.ts#residentOf` |
| `apps/desktop/src/daemon/machine.ts`, "`AGENTS_KEPT` agents it read at least once, the highest resident memory" | `rewritten` |
| `apps/desktop/test/daemon-machine-queue.test.ts`, "reads once a minute the resident memory of each agent's own process while one lives" | `rewritten` |
| `apps/desktop/test/machine.test.ts`, "reads the resident memory of the processes named with one `ps` call" | `removed`, `apps/desktop/test/machine.test.ts` |
| `apps/desktop/test/process-list.test.ts`, "measures no memory of an agent where macOS refuses `/bin/ps` (S2)", and the words "that of an agent's memory give then" of the file's head, which its line break keeps from the search | `removed`, `apps/desktop/test/process-list.test.ts` |

### R2 what `agent-memory.json` holds

*Scope* item 3 and H1.

```
git grep -nE "agent-memory\.json|measuresRead" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md` and `docs/architecture.ko.md`, the rule on a file the daemon cannot read at its start, which lists the file | `stands`: the file is still one of those, and a list of an earlier build is read, with its entries left out |
| `apps/desktop/src/daemon/daemon.ts`, "the measures of the agents' resident memory, in `agent-memory.json`" | `rewritten`, R1's row |
| `apps/desktop/src/daemon/machine.ts`, the file's name and "What the store says of an `agent-memory.json` it could not read" | `stands`: the name and the words stay |
| `apps/desktop/src/daemon/machine.ts`, "The reading of `agent-memory.json`: the last `AGENTS_KEPT` whole numbers above 0 of its list", the function under it and its use | `rewritten` |
| `apps/desktop/src/daemon/machine.ts`, "read them. They live in `agent-memory.json` in the run directory, as a" | `rewritten` |
| `apps/desktop/test/machine.test.ts` and `apps/desktop/test/daemon-machine-queue.test.ts`, the cases that write or read the file's numbers | `rewritten` |
| `apps/desktop/test/state-file-stores.test.ts`, the store's row, `file: "agent-memory.json"` | `rewritten`: it gains a list in the new form, and the list of numbers stays one that is not set aside |
| `apps/desktop/test/daemon-repositories.test.ts`, "A daemon given no reader of the machine reads no `agent-memory.json`." | `stands`: unchanged |

### R3 the agents' sentence

*Scope* item 4 and H2.

```
git grep -nE "MB an agent|Pick<Machine\[\"agents\"\]" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/machine.ts`, `agentsSays`, the lines of its signature and of its figure | `rewritten` |
| `apps/desktop/src/shared/machine.ts`, `agentsProposal`, the line of its signature | `stands`: the proposal reads the same numbers |
| `apps/desktop/test/machine.test.ts`, `apps/desktop/test/machine-dialog.test.ts` and `apps/desktop/test/view-machine.test.ts`, the sentence | `rewritten` where the case gives the field, and `stands` where it gives none (S9) |
| `apps/desktop/test/daemon-machine-queue.test.ts`, "1,024 MB at 679 MB an agent proposes 1" | `stands`: the figure is the one before five are measured |

### R4 where `/usr/bin/footprint` is started and read

*Scope* item 2.

```
git grep -nE "/usr/bin/footprint|footprintOf" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/command-memory.ts`, the head of the file, the program's path, and the reading of what it printed with its use | `rewritten`: the start and the reading of a process's line stand in `apps/desktop/src/daemon/footprint.ts` |
| `apps/desktop/test/ps-stand-in.ts`, the import of `footprintOf`, the path and its use | `rewritten` where the import's place moves |
| `apps/desktop/test/command-memory.test.ts` and `apps/desktop/test/heavy-run-memory.test.ts`, the stand-in's path and "Command failed: /usr/bin/footprint" | `stands`: the program is the same |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The start of `/bin/ps` for the agents' resident memory | `apps/desktop/src/daemon/machine.ts#MachineProbes.ps` | A probe that runs `footprint` takes its place (*Scope* item 1) |
| The reading of what that `ps` printed | `apps/desktop/src/daemon/machine.ts#residentOf` | `apps/desktop/src/daemon/footprint.ts` reads each process's line |
| The start of `footprint` of its own in the module of a heavy command's memory | `apps/desktop/src/daemon/command-memory.ts` | `apps/desktop/src/daemon/footprint.ts` (*Scope* item 2); the end of a reading under way stays a promise of `watchMemory` |
| The case "reads the resident memory of the processes named with one `ps` call, in kilobytes, and none of a process that is gone" | `apps/desktop/test/machine.test.ts` | The cases of S1 to S3 hold one call for all, kilobytes, none of a process that is gone, no call for no agent, and nothing read under `OWLERY_MACHINE` |
| The case "measures no memory of an agent where macOS refuses `/bin/ps` (S2)" | `apps/desktop/test/process-list.test.ts` | The case of S4 holds the same of `footprint`, through `readMachine` as it is wired, and the real reading of this process with it |

Framed 2027-01-03 by framer, before the build.
