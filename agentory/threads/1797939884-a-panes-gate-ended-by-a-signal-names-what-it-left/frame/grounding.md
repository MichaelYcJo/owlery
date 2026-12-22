# Grounding: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, the paragraph of the broad gate | What a chain command does at a signal, and in what order. `## Rule changes` adds the ending between the group's end and the folder's removal. |
| `docs/testing.md`, *The layers* | A case that starts the built program is of the layer `app`, runs from the run's one build and builds nothing. |
| The owner's answer of 2026-12-22 on #1761 | Owlery ends a process of a run that has ended, and records each. At a signal the check's command has ended before anything is read, so the answer covers this path. |
| `CLAUDE.md`, *Framing and research* | What makes a leftover at a signal is named before its words are framed. |

## Facts

**What makes a leftover at a signal.** Each was read in `apps/desktop/src/daemon/gate.ts` and shown by the probe below.

- The path signals the command's process group once with `SIGTERM`. `SIGKILL` follows after two seconds only where the shell itself still runs, because the group's id may name another's processes once the shell has gone. So a process of the group that ignores `SIGTERM` stays as soon as the shell has ended.
- A process that put itself into a group of its own is reached by neither signal.
- What such a process is, is the check's command's own matter. That Owlery stops there is its own, and the ending by single ids, which #1760's work item brings, closes it. So the frame changes what leaves the process, and does not only name it.

**The probe.** `executed` on 2026-12-22: one probe file of the layer `app` in a clone, run as `node scripts/test-in-electron.mjs test/test_tmp_real_signals.test.ts` against five builds of `chain.js`: the tree at `d64554f9e`, the same with the entry's hand to `gate` out, the same with the hand to `run` out, #1760's branch as it stood, and that branch with a sketch of *Scope* item 2. Each signal went through the handle of the child the probe had started. Another suite ran on the machine meanwhile.

- **The tree as it stands passes S1 and S2.** For each signal the program ended by it, and the folder was gone. `gate` took 19 to 48 ms from the signal to its end.
- **Each hand out shows.** Without the hand to `run`, the folder stood after each of the three signals. Without the hand to `gate`, it stood after `SIGINT` and `SIGTERM`, and had gone within 100 ms after `SIGHUP`. The check's command still ran in the one case of that build that looked at it.
- **Something else can remove a dead maker's folder.** That is `apps/desktop/src/daemon/gate-folders-left.ts`, which each gate and each daemon on the machine runs over `/tmp`. That the other suite did so here is likely and was not shown. So the folder alone can read as gone with the hand out, and S1 also reads that the check's command has ended. S2 has no command to read. Its case reads the folder directly at the program's end, and with the hand out it can pass only where another removal falls into that moment. It never fails for that reason with the hand in place.
- **Two real leftovers** (a `perl` of the group that ignores `SIGTERM`, and a detached `node`): at `d64554f9e` and on #1760's branch the program ended after 14 to 25 ms, named neither, and both still ran. With the sketch it ended after 2.6 s, named both, one `ended by Owlery with SIGKILL` and one `ended by Owlery`, and neither ran.
- **Nothing left, with the sketch**: 83 to 248 ms from the signal to the end.
- **A second signal**, `SIGINT` sent half a second after `SIGTERM`, with the sketch: the program ended at 510 ms by `SIGINT`, and the `perl` still ran.
- **An error output with no reader**, `SIGHUP`: at `d64554f9e`, on #1760's branch and with the sketch the program exited with 1 and not by the signal. In two of the four builds that hold the hand to `gate`, the folder still stood after 200 ms. The write of the first line fails, and nothing handles that failure.
- A program that ended by itself before the signal: a first run of the probe had a build that could not load a module. It exited with 1, and in two of six tries the send still answered that the signal had gone out. So S3 has the case read the program's exit, and not only the answer of the send.
- After the signal the refusal reached the error output in some runs and not in others, so H2 cannot stand on it.

**What the plan stands on in the tree.**

- `apps/desktop/src/daemon/chain-main.ts` hands one target to `gate` and to `run`, on two lines. S1 and S2 each hold one.
- `apps/desktop/src/daemon/chain-command-stages.ts` holds the signal's end from the moment the command is spawned, in the same step, so a check's command that has written a file shows that the hold stands.
- The runner's folder is made in the same step in which it takes its handlers (`apps/desktop/src/daemon/chain-command-own-ends.ts`), and it asks for its turn after that. So an ask the turn's giver holds shows that the handlers stand. A folder another process sees does not.
- The built `gate` makes its folder in `/tmp`, which no argument changes. The name holds the id of the program, which the case knows from its handle.
- `apps/desktop/src/daemon/turn-socket.ts` bounds no wait for the daemon's answer at a turn's end. The run waits for that answer before it reads the processes, and the signal's path does not wait for it today.
- On #1760's branch, `apps/desktop/src/daemon/leftover-ends.ts` gives one call that reads, ends and says what became of each process, and `apps/desktop/src/daemon/chain-command-stages.ts` stops it at a signal. That stop is what *Scope* item 2 takes out for a pane.
- Each `from` of `## Rule changes` stands once in its document, at `d64554f9e` and on #1760's branch (`executed`: `git show <commit>:<document> | grep -o -F '<from>'`).
- `scripts/file-sizes.mjs` holds a file to 1,000 lines with a guide of 800. `apps/desktop/src/daemon/chain-command-stages.ts` holds 727.
- `apps/desktop/src/daemon/chain/says.ts` does not change, so no screenshot run is owed.

**Limits outside the repository.** The work sets no new number. The two waits are the one a stop has. A program that sends the signal may send `SIGKILL` after a time of its own, as an agent's CLI or the system at a logout may. How long each waits was not read, `unverified`, and no phase stands on it: such a `SIGKILL` leaves what a second interrupt leaves.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| At a signal, name the leftovers and end none | The person who interrupts reads a list of ids and ends each by hand, while the same process after a passed gate is ended for them. | The owner's answer covers a run that has ended, and this one has. It saves at most four seconds, which a second interrupt saves too. |
| Name them first, and end them after | The line says that a process runs which is gone a moment later, or two lines name each process. | Naming them alone first tells nothing of what became of each. The build does both: a line before each `SIGTERM`, so a wait cut short leaves none unnamed, and a line with what became of each. |
| End them with `SIGKILL` at once, since the person waits | A leftover that holds a lock or a file of the repository leaves it half written. | The wait ends as soon as the process has gone, and a second interrupt cuts it. |
| Send `SIGKILL` to the group after the shell has ended | The group's id can name another's processes by then. | A signal to one id, after a reading, reaches what was read and nothing else. |
| Remove the folder first, so a `SIGKILL` that follows finds it gone | A leftover still writes into the folder, and the removal fails or the folder comes back. | Every other end of a run ends the processes first, and a folder that stays goes at a later run. |
| Carry the clause in the refusal of the gate | The program ends by the signal before the refusal is printed, as today. | H2 is said before the signal is raised. |
| Leave the closed error output to an issue of its own | A pane that closes sends `SIGHUP` and takes the reader with it. The first line fails, and the work's ending never runs. | The ending is promised at each signal, so the path has to outlast its reader. |
| Send the signals of S2 while the heavy command runs too | The case shows the same hand a second time, and the runner does not end by the signal there. | The in-process cases hold what the runner does then. |
| Have the cases find the run's folder by its prefix alone | Another run's folder on the machine is read, or removed at the case's end. | The program's id is in the name. |
| A module of its own for the ending at a signal | One run's end is judged in two places. | The subject, the end of a pane's gate's run, has its module, and the ending of processes has one too. |
