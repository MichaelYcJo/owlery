# Design: what Owlery does with the machine is told truly

The tree as read at `d609daf30`.

## Scope

The issues are #402, #2226, #2224, #606 and #2227. In:

1. **`/bin/ps` is started in one place, `apps/desktop/src/daemon/process-list.ts`.** A reading that macOS refuses to start gives an answer that says so, and never an error at the call. Every reading has a time limit. The seven callers in `apps/desktop/src` go through it (`frame/grounding.md` F2), and each does with a refused reading what it does today with one that failed (S1 to S3).
2. **A command's memory is read by a module of its own, `apps/desktop/src/daemon/command-memory.ts`, from what macOS counts for the command and what it started together** (S4 to S6, H1). `apps/desktop/src/daemon/heavy-runs.ts` keeps the runs' file and no longer reads memory.
3. **A background process is not ended by force before Owlery knows what it had started** (S7 to S10). It holds for the end a person presses in the dialog, in `apps/desktop/src/main/held-daemon.ts`, and for the end a held stop comes to by itself, in `apps/desktop/src/daemon/held-stop.ts`. The dialog's words drop the clause on an agent that goes on unseen. A held stop for which the Mac gives no list for ten and a half minutes ends the process alone, since one that nothing ends would hold the run folder until the Mac restarts, and a person whose press the process heard is told before that what can go on and what ends it (S9).
4. **What a real Claude Code session does once its background process alone is killed is run and recorded** before item 3 is built, and `docs/architecture.md` states it in place of the two sentences that say it was not run (S11, H2).
5. **The limit of a gate leaves out the time its command only waited for the machine**, in `apps/desktop/src/daemon/gate-limit.ts` for both gates, the daemon's and a pane's (S12 to S16, H3). The suite's launcher tells its waits from `apps/desktop/scripts/suite-gate-wait.mjs`.

Out:

- **The words alone, for #2226.** The figure is what a person sets the number of heavy commands by, so it is mended and not explained (`frame/grounding.md` *Alternatives dropped*).
- **The memory the daemon keeps of each agent.** It reads one process and adds up nothing, so nothing is counted twice there.
- **The launcher's own reading of the processes**, in `apps/desktop/scripts/suite-ends.mjs`. It already answers a refused start.
- **The 300 seconds of `agentic red` and `agentic mutate`.** They are the plugin's, and `--timeout` moves them.

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| #2224: "A set of breaks takes the machine's turn once, with a bound on how long it holds it." | An agent runs a set of small runs one after another | Each run waits by itself. Eight runs of one slot beside three wide runs waited 47.8 s in all (executed, `frame/grounding.md` F11) | The same launcher, on the tree that holds #2223: the same set waited 0.3 s | With #2223 in, a turn for the set would save next to nothing (F11, F12). `frame/questions.md` Q1 asks the person | A mode of the launcher that holds slots over several runs, a bound on it, its end where the agent goes away, the words of the runs that wait behind it, and their cases | `open` |
| #606: "A chain left to run overnight with the lid closed on AC power therefore sleeps, and its runs measure the sleep." | The lid is closed while an agent works | The Mac sleeps. The hold is `caffeinate -i`, whose comment in `apps/desktop/src/daemon/keep-awake.ts` says that it does not "keep a closed lid from putting the Mac to sleep" (read), and macOS's log shows such sleeps (F14) | The same | Whether Owlery keeps a closed Mac awake is the person's decision, as the issue says. `frame/questions.md` Q2 asks it | `caffeinate -s` beside `-i`, the words of the control, one rule and its cases, in a pull request of its own | `open` |

## What the daemon could do beyond the issue

1. **Say how long a gate waited for the machine.** H3 gives the daemon the time, so the gate's line could read "waited 12 min of 41 min". A field and a sentence.
2. **Leave a role session's waits for the machine out of its 60 minutes.** A session's commands could be handed the variable of H3. The session can work on while one of them waits, so the time is not all waiting, and the rule needs thought of its own.
3. **Find again, at the next start, a role session that a crash left.** A chain's stage is ended then already. A session outside a chain's stage is not. It takes a file of what was started, and each program's start time.
4. **Say before a chain starts that a closed lid will put the Mac to sleep**, where Q2 stays as today. A sentence in the control and the lid's state, read once.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a gate where `/bin/ps` is refused | Given a sandbox that lets no set-user-ID program start, when the chain command's `gate` runs there, then the check runs to its end, its record is written, and what the run left is told as not read with the reason | A case that runs the gate under `/usr/bin/sandbox-exec` with a profile that forbids nothing, red at the base |
| S2 every other reading that is refused | Given `/bin/ps` cannot be started, when Owlery ends a cut stage, a setup's processes, a held process or a scratch folder, or reads an agent's memory, then each goes on as it does today where the reading failed, and no rejection leaves it, but for two that then start a second run in the same folder. A cut stage starts again only where nothing of its process group stands: where something does, the chain stays stopped, the work item names the group and what to do, and a start works once the group has ended, or once the Mac has restarted, since a group that then stands under the stage's id is another program's. A ready worktree's setup that gave its turn up does not run again, and fails | A case for each caller |
| S3 a reading that hangs | Given `/bin/ps` does not end, when any caller reads, then the reading ends at its limit and counts as one that gave nothing | A case on the module |
| S4 processes that share memory | Given a heavy command whose processes share a block of memory, when it runs, then "most memory" is what macOS counts for them together, with the block counted once | A case with a parent and children that share a block, red at the base |
| S5 a reading of memory that fails | Given macOS's program cannot be started, gives nothing in time, or prints figures of other processes than the one asked, when a command runs, then the command is not touched, that reading counts for nothing, and a run with no reading says "not read" | Cases on the module |
| S6 the runs of an older build | Given the runs' file holds lines of an older build, when the dialog lists a command, then their runs, length and load count and their memory does not: it reads "not read" until the command runs once more. An older build reads a new line and says "not read" for it | Cases on the runs' file and the dialog's row |
| S7 a person ends the process by force, and the list comes | As today: at the base: the process and what it had started end, but a git that removes or makes a worktree | The cases of `apps/desktop/test/held-daemon.test.ts` that stand |
| S8 a person ends it by force, and no list comes in 10 seconds | Nothing is ended. The dialog says above its buttons which process it is, that Owlery could not read what it had started and so ended nothing, since an agent could have gone on unseen, and that the person can press again once the Mac is less busy, or restart the Mac. The window stays, and the press can be made again | A case, red at the base, and one in the built app |
| S9 a held stop, and no list comes | Given a call holds the background process during a stop, when a reading gives nothing, then Owlery reads again until a list comes and ends what it names with the process. A process whose thread comes free meanwhile ends by itself, as today: at the base: the same. Where no list comes until the stop's latest time, ten and a half minutes, the process is ended alone. A person whose press the process heard reads, 15 seconds after each such press, that the process can still stop by itself, that an agent can go on with no window that shows it, and that a restart of the Mac ends them all, and a window that waits for that process says it again once the process was ended so. A press the process did not hear is answered with the offer of an end by force. Where the person chooses "Cancel" there, and where no window asked for the stop, nobody is told before that end, and the log says it | Cases of `apps/desktop/test/stop-limit.test.ts` and `apps/desktop/test/daemon-look.test.ts`, red at the base |
| S10 the dialogs' words | The dialog before a restart, before a complete quit and before an end by force says that the running sessions end, and names none that go on unseen | The cases of `apps/desktop/test/view-removal.test.ts` |
| S11 the run that settles #2227 | Given a real Claude Code session under a background process of its own, when that process alone is killed during the session's work, then what the session does after is recorded: how long it stands, whether the command it runs ends, and whether it starts another | H2, run by the orchestrator |
| S12 a gate whose command waited | Given a gate whose command waited for the machine, when its limit of 60 minutes comes due, then it goes on for as long as the command waited, and is stopped once it ran 60 minutes beside its waits | A case for each gate on a short limit, red at the base |
| S13 a gate whose command tells of no wait | It is stopped at 60 minutes, as today: at the base: the same | The cases of the limit that stand |
| S14 a program that hangs or is suspended while it waits | Given the program writes no more lines, then the time after its last line counts, so the gate still ends | A case |
| S15 lines that cannot be right | Given a line that does not read, ends before it begins, lies outside the run or spans more than 30 seconds, or lines that overlap, then no time is left out twice and none that such a line alone claims | A case |
| S16 the launcher inside a gate | Given the suite's launcher runs in a gate and waits, then it writes its waits. Given a case of the suite starts a launcher of its own, then that one's waits do not reach the gate. Given the launcher runs outside a gate, then it writes nothing | Cases on the launcher |

## User flow

The work changes what a person meets who ends a background process that does not answer: the end can answer that nothing was ended, and the person presses again or restarts the Mac (S8).

It also changes what a person meets whose chain was cut by the background process's end while a program of its stage still runs: the chain stays stopped, the person reads the sentence, lists the process group, ends what the stage left and starts the chain again, and after a restart of the Mac they only start it (S2).

The work owes `user-flow.md` for both flows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A line of `heavy-runs.jsonl` carries `peakFootprint`: the highest reading of the command's memory in bytes, a whole number, or null where none was read. It carries `peakMemory: null` beside it. A reader takes a line with no `peakFootprint` as null. The command's end on the turn's socket carries the figure as `peakFootprint` too, and no `peakMemory` | The daemon of this and of an earlier build, and a chain command of either |
| H2 | `pnpm --filter @owlery/desktop run role:run:left` runs S11 and prints one line of JSON with `stoodMs`, how long the session's process stood after the kill, or null where it still stood at the run's end; `commandEnded`, whether the command under way then ran to its end; `startedAnother`, whether the session started a command after it; and `askedAgain`, whether it asked the model again. It uses the person's own `claude` against the suite's stand-in model, so it needs no login and spends no usage, and it ends only what it started. It exits 0 whatever the session did, and 1 where the run did not come to the kill | The orchestrator, which records it |
| H3 | A gate's command has the variable `OWLERY_GATE_WAITS`, the absolute path of a file in the run's folder that does not exist as the run starts. A program that waits for the machine and does nothing else appends a line `<from> <to>` and a newline in one write, at least every 10 seconds and once as its wait ends. Both are milliseconds since 1970-01-01 UTC, in decimal digits with one space between, and a line covers the time since the one before. Such a program hands the variable to no program it starts. Where it cannot write, it goes on and says nothing. The gate leaves out the time the lines cover, each moment once and within the run alone, and passes over a line that does not read so, whose end is not after its beginning, or that spans more than 30,000 ms | The daemon's gate and the chain command's; the suite's launcher, which writes; any repository's gate command |
| H4 | `childrenOf` of `apps/desktop/src/daemon/daemon-children.ts` gives null where `/bin/ps` could not be started, as it does where it gave nothing in the time, and never rejects | Phase 4 |
| H5 | The line H2 prints, as it was printed, with its date and the version of Claude Code, in the row of `gaps.md` that phase 3 leaves for the run | Phase 4, which writes R4's sentences from it |

## Rule changes

| Rule | Document |
|---|---|
| Changed: the figure the daemon keeps of a heavy command's memory counts what its processes share once, and the next reading waits at least 20 times as long as the last one took | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Memory design*, the rule on how many heavy commands run at once |
| Changed: a daemon is ended by force only once Owlery has the list of what it had started; where the list does not come, nothing is ended and the dialog says so | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Overall layout*, the rules on a person who stops the daemon, on a daemon that is not at work and on a stop that leaves no git or `gh` at work. The rule on the window after a failed start also says what such a window tells of a process that was ended alone (S9). Phase 4's, in a later pull request |
| Changed: what a role session does when its daemon crashes is stated as the run of S11 showed it | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *What a session survives*, the rules on a session's process and on a conversation that comes back. Phase 4's, in a later pull request |
| Changed: the daemon starts a cut stage again only where nothing of the stage's process group stands, and the chain stays stopped with what to do where something does; a stage of an earlier start of the Mac holds nothing | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *What a session survives*, the rule on a conversation that comes back |
| Changed: a ready worktree's setup that gave its turn up fails where what it had started was not read | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Code runs the order, the orchestrator judges*, the rule on the turn of a ready worktree's setup |
| Changed: the second dialog before the daemon ends says what an end by force loses and what stays, and answers above the buttons where nothing was ended | `docs/design.md` and `docs/design.ko.md`, the heading *Components and their states*, the row of the dialog before the daemon ends. Phase 4's, in a later pull request |
| Added: a gate's limit leaves out the time its command says it only waited for the machine, by the file `OWLERY_GATE_WAITS` names | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Code runs the order, the orchestrator judges*, the rule on the gate after the rounds settle. Phase 5's, in a later pull request |
| Added: the launcher tells a gate that runs it how long it waited for its slots | `docs/testing.md` and `docs/testing.ko.md`, the heading *The runs of a work item*, the rule on the slots a run of the launcher takes. Phase 5's, in a later pull request |

## Statements of a rewritten fact

A Korean edition states each rule under the heading of the same place, and the build rewrites it with the English one.

### R1 what a command's peak memory counts

*Scope* item 2 and H1.

```
git grep -nE "peak memory|resident memory, in bytes|resident memory of the process and|most memory" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Memory design*, "The daemon keeps, for each run of a heavy command, how long it took, its peak memory and the load beside it" | `rewritten` |
| `docs/design.md` *Components and their states*, the row "The Machine dialog", "how many runs, the longest, the most memory and the highest load" | `stands`: the words name the figure and not how it is read |
| `apps/desktop/src/daemon/heavy-runs.ts`, "and the reading of a command's peak memory that the line" | `rewritten` |
| `apps/desktop/src/daemon/heavy-runs.ts`, "started and ended, its exit code, its peak memory in bytes" | `rewritten` |
| `apps/desktop/src/daemon/heavy-runs.ts`, "end, and the most memory and the highest load are null where no run read" | `stands`: a command no run of which was read is null still |
| `apps/desktop/src/daemon/heavy-runs.ts`, "The resident memory, in bytes, of the process and of every process it descends to" | `removed`, `apps/desktop/src/daemon/heavy-runs.ts#treeMemory` |
| `apps/desktop/src/daemon/heavy-runs.ts`, "Reads the resident memory of the process and its descendants with" | `removed`, `apps/desktop/src/daemon/heavy-runs.ts#watchMemory` |
| `apps/desktop/src/daemon/turn-socket.ts`, "and the peak memory, and the daemon answers `ran` with whether the machine" | `stands`: the socket still carries a peak memory, under H1's name |
| `apps/desktop/src/daemon/turn-socket.ts`, "and the peak memory in bytes, null where none was read" | `stands`, for the same reason |
| `apps/desktop/src/daemon/turn-socket.ts`, "exit code and no peak memory." | `stands`, for the same reason |
| `apps/desktop/src/daemon/chain-command-own-ends.ts`, "with the peak memory" at the end of the comment on the runner's command | `stands`: the runner still gives one |
| `apps/desktop/src/daemon/daemon-gate.ts`, "is kept in the runs' file (`heavy-runs.ts`), with the peak memory of" | `stands`: the file still holds one |
| `apps/desktop/src/renderer/view/machine.ts`, "the runs, the longest, the most memory and the highest load" | `stands`: it names the figure alone |
| `apps/desktop/src/shared/machine.ts`, "most memory" in the row's words | `stands`: it names the figure alone |
| `apps/desktop/src/shared/protocol-machine.ts`, "the most memory in bytes" | `stands`: it names the figure alone |

### R2 what an end by force does where the list of programs does not come

*Scope* item 3.

```
git grep -nE "list its programs|no window that shows|can leave running|process alone|had started not read|every running session" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Overall layout*, "Where the system lists nothing in that time, an agent can go on working with no window that shows it" | `rewritten` |
| `docs/architecture.md` *Overall layout*, the rule on a daemon that is not at work, "where the system lists it within two seconds, what the daemon had started" | `rewritten` |
| `docs/architecture.md` *Overall layout*, the rule on a stop that leaves no git or `gh` at work, "the daemon is ended alone, and what it had started, an agent's session among it, may go on with no window that shows it" | `rewritten` |
| `docs/design.md` *Components and their states*, the row "The dialog before the daemon ends", "A second one says what an end by force loses, what it can leave running and what stays" | `rewritten` |
| `docs/testing.md` *The runs of a work item*, "The guard sees the case's own process alone" | `stands`: it speaks of another process |
| `apps/desktop/src/daemon/held-stop.ts`, "nothing in it, the process alone is ended." | `rewritten` |
| `apps/desktop/src/daemon/stop-record.ts`, "with what it had started not read" | `stands`: the held stop still writes it at its latest time (S9) |
| `apps/desktop/src/main/held-daemon.ts`, "process alone is ended, and what it had started can go on." | `rewritten` |
| `apps/desktop/src/renderer/view/removal.ts`, "A restart ends every running session" | `stands`: the build makes it true, but for a held stop for which no list comes, of which the person is told (S9) |
| `apps/desktop/src/renderer/view/removal.ts`, "This ends every running session" | `stands`, for the same reason |
| `apps/desktop/src/renderer/view/removal.ts`, "what an end by force loses and what it can leave" in the comment on the second dialog | `rewritten` |
| `apps/desktop/src/renderer/view/removal.ts`, "though on a Mac too busy to list its programs an agent can go on working unseen" | `rewritten` |
| `apps/desktop/src/shared/notices.ts`, "The end of the pane's process alone" | `stands`: it speaks of a pane |

### R3 what a gate's limit counts

*Scope* item 5 and H3.

```
git grep -nE "GATE_LIMIT_MS|gate's time limit|reached its time limit|gate's command may run|command may run, from its start" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "reached its time limit or was ended by a signal Owlery did not send" and "at the gate's time limit" | `stands`: a run that reaches its limit is told and treated the same. The new rule goes into the same paragraph |
| `apps/desktop/src/daemon/gate.ts`, "How long a check's command may run, from its start" with its value | `rewritten` |
| `apps/desktop/src/daemon/daemon.ts`, "How long a broad gate's command may run, from its start" | `rewritten` |
| `apps/desktop/src/daemon/chain-command-here.ts`, "How long the broad gate's command may run" | `rewritten` |
| `apps/desktop/src/daemon/daemon-gate.ts`, the import and the timer of the limit | `rewritten` |
| `apps/desktop/src/daemon/chain-command-stages.ts`, the import and the timer of the limit | `rewritten` |
| `apps/desktop/src/daemon/gate-outcome.ts`, "the command reached its time limit and was stopped" | `stands`: it is still what ended the command |
| `apps/desktop/src/daemon/gate-outcome.ts`, "it reached its time limit: what it loaded can be why" | `stands`, for the same reason |
| `apps/desktop/src/daemon/daemon-role-sessions.ts`, "the session reached its time limit and was stopped" | `stands`: a session's limit is another one |

### R4 whether a role session ends when its daemon crashes

*Scope* item 4 and H5.

```
git grep -nE "whether (a role session|it) ends when (its|the) daemon crashes" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *What a session survives*, "whether it ends when the daemon crashes has not been run" | `rewritten` |
| `docs/architecture.md` *What a session survives*, "since whether a role session ends when its daemon crashes has not been run and one worktree does not hold two agents" | `rewritten` |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sum of each process's resident memory | `apps/desktop/src/daemon/heavy-runs.ts#treeMemory` | macOS adds the processes up (*Scope* item 2) |
| The reading of a command's memory with `/bin/ps` | `apps/desktop/src/daemon/heavy-runs.ts#watchMemory` | `apps/desktop/src/daemon/command-memory.ts` |
| Each start of `/bin/ps` beside the one of `process-list.ts` | `apps/desktop/src/daemon/daemon-children.ts#ps` | `apps/desktop/src/daemon/process-list.ts`; the other callers keep their unit and lose the start alone |
| The clause that an agent can go on working unseen, with the case's copy of it | `apps/desktop/src/renderer/view/removal.ts#daemonSilent` | It is no longer true (S8). Phase 4's, in a later pull request |
| The case that a held stop kills the process alone at the first reading that gives nothing | `apps/desktop/test/stop-limit.test.ts`, "kills the process alone where the reading gives nothing, and says so" | The case of S9 stands in its place. Phase 4's, in a later pull request |

Framed 2026-12-31 by framer, before the build.
