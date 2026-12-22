# Grounding: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, the paragraph of the broad gate | What a run's leftover is, where it is named, and that Owlery ends none. The work rewrites the last and keeps the place of the first two. |
| The same section, the paragraph on heavy commands | The runner's folder carries its maker's id as a gate's does, so H1 reads both. |
| `docs/aicd.md`, *The record blocks* and the rule on the inspection's prompt | The paragraph opens `Once its command had ended` and gives no `withheld` reason. H3 keeps both, so `docs/aicd.md` does not change. |
| `CLAUDE.md`, *Framing and research* | What produces the leftovers is named before the fix, and a mechanism's saving is measured before it is built. |
| The owner's answer of 2026-12-22 on #1761 | Which processes are ended. H2 is its reading, and no question reopens it. |

## Facts

**What produces the leftovers.**

- At a run's normal end Owlery signals nothing: `apps/desktop/src/daemon/gate.ts` signals the command's group only at a stop, and a stop of a command that has ended does nothing. So what a command left goes on. That is what #1761 asks to change. Which command leaves a process is the repository's own matter in every other repository.
- This repository's suite starts such processes. On 2026-12-22 this machine held seven that suite runs had left, for two to seven days: four waiting scripts, stand-ins for `git`, `gh` and `cat`, each using 0.4 to 2.5% of a core, and three processes of a built app. `executed`: `ps -axww -o pid=,ppid=,pgid=,etime=,time=,%cpu=,command=`, read for parent 1.
- The folders of those scripts still stand (`executed`: `ls -d` of each), and the stand-in for `git` in `apps/desktop/test/chain-run.ts` waits only while its file stands. So such a script outlives its run where the run was killed before it removed the folder. #1759 removes such a folder. No process named a path under `/tmp/owlery-gate-`, `/tmp/owlery-heavy-` or `/tmp/owlery-suite-` (`executed`, the same reading).
- Five of the suite's programs wait with no bound of time, of a file's standing or of a terminal, so the removal of a folder would not end them. They are the files of *Scope* item 4. They were found by a search for waiting loops, `setInterval` and `sleep` in `apps/desktop/test`, each read, so the list is a sample. None was measured as a leftover.
- What started the three processes of the built app, and whether a run since then still leaves one, was not shown.
- No record of this repository names a leftover: its gates run under the plugin, which writes no such paragraph (`executed`: `git log --all -p -G'left [0-9]+ process'` over `agentory/threads/` since 2026-12-19 printed test text alone).

**Whether a run still runs.**

- A daemon makes the folder of each run of its chain and goes on running, so a maker that runs does not say that the run does. A run's folder is removed at the run's end, by the process that made it (`apps/desktop/src/daemon/gate-folder.ts`).
- A gate's command is bounded at 60 minutes and a heavy command has no bound (`apps/desktop/src/daemon/gate.ts`, `apps/desktop/src/daemon/chain-command-own-ends.ts`). The folder of one of the seven above had lost its files at one moment four days after the run, as a cleaner of temporary files leaves it. So a folder that is gone does not show that a heavy command ended.

**Who started a process.** Each `executed`, by a probe over processes it started itself.

- `ps eww` prints the environment of a `node` process after its arguments, and none for `/bin/sh`, `/bin/sleep`, `/usr/bin/tail` or a process that set its own title.
- A `node` process that a run's command detached had parent 1 and a group of its own, and its environment held both variables of the run.
- Of the seven leftovers above, the three of the built app show a `TMPDIR`, whose value was not read, and the four scripts show none. Two of the four stood in a group they shared, as a process of the group of a gate's shell does. So the group and the environment together would have reached five of seven.
- This machine held an orphaned `tail -f` of an agent's session, with parent 1, a dead group and paths of a temporary folder in its arguments. Such a process pointed at a run's folder is what S5 keeps running.

**What a reading shows of a process that is ending.** `executed`, by two probes that ended their own groups while reading.

- `ps` prints a name in parentheses, such as `(bash)`, with a state such as `S` or `R`, for a process that ended between the list and the read of its arguments. Of 2,167 so printed, none still ran once `ps` had ended. So #1801's `(bash)` was a process that was ending, and its state does not show it. Only a second look does.
- `ps -o lstart=` gave one start over 30 readings of one process. A reading of every process with the start took 26 ms where one without took 23 ms.

**What the plan stands on in the tree.**

- `apps/desktop/src/daemon/daemon-gate.ts` holds a run as running while the processes are read, and a stop then fails the stage. It removes the folder after that. It ends its turn after the reading, so a second run asks once the ending is over.
- `apps/desktop/src/daemon/chain-command-stages.ts` ends its turn before the reading, and its second run asks after the first has given its result.
- The three sentences of a run again take the words of H4 as one text (`apps/desktop/src/daemon/chain/says.ts`), so that file need not change, and a change to it would owe the screenshot run (`agentory/config.json`, `Check inputs`).
- `apps/desktop/src/daemon/daemon-chain-start.ts` ends the group of a gate the daemon's end cut, by `SIGTERM`, a wait and `SIGKILL`, after it compares the start. The work leaves it.
- Every check of a file's size reads `scripts/file-sizes.mjs`, with a limit of 1000 lines. `apps/desktop/test/chain-command-stages.test.ts` stands at 982, so *Scope* item 4 changes its line in place, and new cases stand in other files.
- The search for the old rule in code and documents, `executed`: `git grep -c -e 'ends none of them' -e 'It ends no process' -e 'It ends none of them' -- apps/desktop docs` prints one line each for `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/daemon-gate.ts`, `apps/desktop/src/daemon/gate-leftovers.ts` and `docs/architecture.md`. *Scope* item 9 and `## Rule changes` change all four.
- `docs/testing.md`, `docs/roadmap.md` and the paragraph on heavy commands name leftovers too, and hold as they stand: they say how a leftover is found, or what release 0.16.0 did.

**Limits outside the repository.** The wait of two seconds is the one a stop already gives a gate's group. The work sets no new number. macOS gives no handle on a process but its id, so between the last reading and the signal an id could pass to another process. The reading directly before the signal keeps that to milliseconds, and nothing closes it.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| End each process whose arguments name an ended run's folder and whose parent is 1 | A person opens a run's notes in an editor. macOS starts the editor with parent 1 and that path in its arguments. The run ends, and Owlery ends the editor with every window it holds. | It ends a process a person started, which the owner ruled out. |
| Add to that the terminal, the start or the group's state as signs | An editor has no terminal and can start while the run goes on, and an agent's `tail` can stand in a dead group. | Each narrows the harm and none shows the origin. |
| Read the maker's id alone, as #1760's words can be read | The daemon made the folder and goes on running, so what its own earlier runs left is never named or ended. | The daemon knows its own runs, which H1 adds. |
| Read the folder's standing alone | A cleaner of temporary folders takes the folder of a heavy command that runs for days, and its processes read as an ended run's. | A folder that is gone reads as untold, and nothing is ended on it. |
| Drop the parent from the reading of earlier leftovers | A person's `less` on an ended run's file, or the shell of a session that looks at it, is counted as load an earlier run left. | The maker tells whether the run ended. The parent still tells what nobody holds. |
| Keep the list of a run's descendants while it runs, and end by it | The sample comes every five seconds, so a program that detaches at once is never seen, and a killed maker's list needs a place that outlives it. | The group and the environment need no state, and no record shows yet what they miss. |
| Send the signals to the group | The group's id can name another's processes once its shell has ended. | A signal to one id reaches what the reading showed and nothing else. |
| `SIGKILL` at once | A leftover that holds a lock or a file of the repository leaves it half written. | `SIGTERM` first costs at most two seconds, and only where something was left. |
| Compare the maker's start with the folder's | An id the system gave again reads as a maker that runs, so that run's leftovers are not named. | The reading errs to the safe side, and the folder is met again once the id is free. |
| Keep the ending in `apps/desktop/src/daemon/gate-leftovers.ts` | One module reads, words and ends, and its reader cannot tell what sends a signal. | The ending is an effect of its own, so it takes a module of its own. |
| Bound the suite's programs and end no leftover | Every other repository's commands leave processes too. | It changes what one repository adds, and #1761 asks for what Owlery does. Item 4 takes it beside. |
| Leave out a process whose state says it is exiting, for #1801 | The `(bash)` of that case had an ordinary state. | The probe shows that only a second look tells it. |
