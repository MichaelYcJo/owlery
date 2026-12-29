# Design: runs of the suite take turns, and leave nothing behind

The tree as read at `af3043ec4`.

## Scope

A run of the desktop suite starts through the launcher, `apps/desktop/scripts/test-in-electron.mjs`. It binds the port of the machine's turn, takes its slots, one for each file it runs at once, frees the turn and starts vitest. Three issues say what goes wrong between runs that share one machine: the turn goes to whichever waiting run binds first (#2105), a run a signal ended leaves its app and daemon at work while its slots read free (#2109), and nothing tells an agent not to load the machine on purpose (#620).

In:

1. **The turn goes to the run that has waited longest** (#2105; S1 to S9, H1). Each run that takes slots first takes a place in the line, and binds the turn's port only once no run stands before it. The line is a subject of its own, in a new module, `apps/desktop/scripts/suite-line.mjs`, which `apps/desktop/scripts/suite-turn.mjs` asks. How the slots are taken, and that a run waiting for many slots holds the turn meanwhile, stay as they are, but for a holder of the turn or of a slot that is suspended, which stops no waiting run without end (H1).
2. **A run that waits in the line says how many runs stand before it** (S5), so whoever started it can tell a long wait from a short one.
3. **A run that a signal ended ends what it started before its slots read free** (#2109; S10 to S20). It finds those processes by its run's folder and never by a program's name. What the run left and its end is a subject of its own, in a new module, `apps/desktop/scripts/suite-ends.mjs`, which the launcher asks.
4. **The launcher hears a signal at every moment from the making of its run's folder to its exit** (S18). At the commit read, the handlers of the wait come off before those of vitest's run go on, and a signal between the two ends the launcher at once.
5. **A run whose launcher was killed is ended by the next run that holds slots, before that run starts its vitest** (#2109; S23 to S27, H3). No program answers `SIGKILL`, so the next launcher does what the killed one could not, with the reading and the ending of item 3. The killed run's vitest ends too, since nobody waits for it any more (`frame/grounding.md` F16).
6. **No agent starts load on purpose beside other runs, and the rule says what to do in its place** (#620; S21, S22). The rule stands in two texts, since they reach different sessions. `docs/testing.md`, *The runs of a work item*, with its Korean edition, reaches the sessions of this repository: `CLAUDE.md`, which every one of them has from its start, sends them there for the runs of the suite a work item takes, and stays as it is. `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, under rule 17, reaches every role Owlery's daemon or a pane starts, in any repository.
7. **The documents say it, in both editions** (`## Rule changes`).

Out, each with why:

- **The daemon's turn of a heavy command.** The daemon orders those by what the person waits on first and then by who asked first (`docs/architecture.md`, *Code runs the order, the orchestrator judges*), so none is passed without end. A heavy command that runs the suite waits in the launcher's line inside its turn, as at the commit read.
- **What a run asks.** The counts of `apps/desktop/scripts/layers.mjs` stay.
- **The stop of `apps/desktop/test/built-app.ts`.** It ends an app a case holds, inside a run that goes on. Item 3 is what stands behind it where the run does not.
- **The files that failed under load.** A later work item of the release takes them, and `frame/plan.md` *Overlap with the release* says what it waits for.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| #2105: "an agent waits most of an hour for a run of seconds" | A run of one file that began to wait behind runs that need many slots. | It waits until each run before it holds its slots. On 10 cores the broad gate asks 7 slots, so two gates never run beside each other, and one waiting gate keeps the 3 slots the running one leaves idle. The run of one file waits for the rest of the running gate, up to 34 minutes in the runs read, and then runs beside the second gate (`frame/grounding.md` F4, F5). With two gates waiting before it, it waits a whole gate more. | The issue's *Done when* asks for this order: "starts before every run that began to wait after it". | Letting a run pass one that waits for slots where it fits in the idle ones, which breaks that item. Q1 of `frame/questions.md` offers it with what it costs whom. | `open` |
| #2105: "A run that waits for the turn starts before every run that began to wait after it" | A run of a worktree whose launcher does not hold this work yet. | It takes no place and binds the turn's port the moment it is free, so it can pass a run in the line, as at the commit read. | The older launcher is another branch's code, and it reads this work once that branch merges the base. | Moving the turn to another port, under which older and newer runs would no longer see each other's turn and would take slots beside each other. | deferred 2026-12-29, nothing owed: the merged version does not bring this state about, and it is gone once that branch merges the base |
| #2109: "A run of the suite ended by a signal" | A `SIGHUP` sent to `pnpm` alone, which the scripts and the gate start the launcher through. | `pnpm` ends and hands nothing on (`frame/grounding.md` F10). The launcher runs to its own end and holds its slots, so the machine does not read free, and it leaves nothing. | The harm the issue names, slots that read free over work that goes on, does not come. | The gate starting the launcher without `pnpm`. | deferred 2026-12-29, #2006: the slots do not read free, so the harm of the issue does not come |

## User scenarios & acceptance *(mandatory)*

"Starts" is the moment a run holds the slots it asked. "Waits" begins when the run has its place in the line. A process of a run is one H2 names.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 In the order they came | Given a run that holds what the others need, and several runs that began to wait one after another. When it lets go. Then they start in the order they began to wait, however the holder's connections close and whatever each one asks. | A case whose holder closes its newest connection first, which starts them in the reverse order at the commit read (`frame/grounding.md` F2); and a case of several launchers in processes of their own |
| S2 A run that comes as the turn frees | Given runs in the line. When the turn frees and a new run comes at that moment. Then the new run takes its place behind them and starts after them. | A case |
| S3 A waiting run that ended | Given three runs in the line. When the first or the second ends, by its own end, a signal or `SIGKILL`. Then the ones behind it go on as if it had not been there, and nothing of it stays that a person removes. | A case for an end by `SIGKILL` and one for the end of `SIGTERM` |
| S4 A waiting run that is suspended | Given a run in the line that was stopped with Ctrl-Z, so it holds its place and answers nothing. When its turn comes. Then the run behind it goes past it within 15 s, and the suspended one takes its place again when it is resumed. | A case with a place whose holder gives its line and then no answer, and one whose holder gives none |
| S5 What a waiting run says | Given a run that finds others before it. Then it says once, on its error output, how many runs stand before it, and which run holds what it waits for, with that run's folder. Once it starts, it says how long it waited, as at the commit read. | A case |
| S6 A machine that has room | Given no run in the line and enough free slots. Then a run starts at once and says nothing. A run of `logic` files alone, and a launcher that a case of a run starts, take no place. | The cases of `apps/desktop/test/suite-turn.test.ts` that hold it now, and one that reads that no place is taken |
| S7 Many slots before one | Given a run in the line that asks many slots, and behind it a run that asks one which would fit. Then the first starts before the second. | The case tagged R11 of `apps/desktop/test/suite-turn-slots.test.ts`, which holds it for the run that has the turn |
| S8 A place that is no run's | Given a program that is no run of this suite on a port of the line, or a line that names another turn's port. Then no run waits for it, and it holds the runs up by no more than the wait for one line, 2 s. | A case for each |
| S9 No place to be had | Given that every place is held, then the run waits until one frees. Given that no place can be bound for another reason, such as a system that refuses the port, then the run says so in one line and goes on with no place, and the turn and the slots hold as at the commit read. | A case for each |
| S10 `SIGTERM` while a case holds an app open | Given a run of one built-app file whose case holds an app open. When `SIGTERM` reaches the launcher. Then once the launcher has exited, no process of that run is left. | The run on the real path of phase 2, and a case with a process that stands for the app, its daemon and a program of the system's that the daemon started |
| S11 `SIGHUP` | The same with `SIGHUP`, also where the terminal the launcher wrote to is gone, so that nothing it says can be written. | The same, and a case whose error output is closed |
| S12 An interrupt from the terminal | The same with Ctrl-C. A run a person types in, such as a measurement, ends its app and its daemon at once where no stop of the case runs, in place of about a minute later. | A case with `SIGINT` |
| S13 vitest ended by a signal | Given a run whose vitest a signal ended while the launcher got none, as the system ends a process for want of memory. Then the launcher ends what the run left as in S10, and exits as at the commit read. | A case |
| S14 Another run beside it | Given two runs at once. When one gets a signal. Then every process of the other goes on. So does every process of the person's that H2 does not name. | A case with two launchers |
| S15 The slots read free last | Given a run that waits for the slots of the run that got the signal. Then it starts only once no process of that run is left, or once the bound of S17 has passed. | A case that marks, at the start of the second run's vitest, whether the first run's process still ran |
| S16 A process that starts another meanwhile | Given an app that starts a new daemon in place of one that ended, while the launcher ends them. Then the new one ends too. | A case with a process that starts another at its `SIGTERM` |
| S17 A process that does not end | Given a process that takes `SIGTERM` and goes on. Then it gets `SIGKILL` 2 s later. The whole ending takes 10 s at most. Where a process still runs then, the launcher names its id and the run's folder in one line, frees its slots and exits. | A case with a process that ignores `SIGTERM`, and one with a stand-in for the signal that ends nothing |
| S18 A signal at another moment | Given a signal while vitest is being started, then what started ends as in S10. Given a second signal while the launcher ends its run's processes, then the ending goes on to its end. Given a signal while the run waits, then it ends at once as at the commit read, and its place is free. | A case for each |
| S19 The processes cannot be read | Given a sandbox that refuses `/bin/ps`, as a role session's does, or a `/bin/ps` that fails. Then the launcher says in one line that it could not read what its run left and names the run's folder, ends nothing, and frees its slots as at the commit read. | A case |
| S20 A run that ended by itself | Given a run whose vitest ended with a code of its own, passed or failed, and whose launcher got no signal. Then the launcher reads no process and ends none. | The cases of `apps/desktop/test/suite-folder-runs.test.ts` in which a child outlives its run |
| S23 A launcher that was killed | Given a run whose launcher `SIGKILL` ended while a case held an app open, so its slots read free. When the next run holds its slots. Then, before that run starts its vitest, it ends the killed run's vitest, app and daemon and what else H3 names, as S16 and S17 have it, and says in one line whose run it ended, by the folder. A folder under `/tmp` that the killed run left goes in the same run. | The run on the real path of phase 3, and a case with two launchers, one of them killed |
| S24 A run that is no killed one | Given a run whose launcher still runs, in whatever folder it was handed, or a process that a run which ended by itself left behind. Then the next launcher leaves its processes alone. So it does with a person's or an agent's command that names a killed run's folder in its arguments and has its own caller. | A case for each |
| S25 A killed run in a folder that was handed | Given a killed run whose folder stands in a gate's, a heavy command's or a session's own folder. Then the next launcher ends its processes as in S23, and leaves the folder to whoever handed it, as at the commit read. | A case |
| S26 What the next launcher cannot end | Given that the processes cannot be read, or that one still runs once the bound of S17 has passed. Then the launcher says so in one line that names the folder or, where nothing was read, that it could not read. The folder of a process that still runs stays, and the launcher starts its own vitest. | A case for each |
| S27 Which run ends them | A run that takes slots reads the processes once, after it holds them, a run that measures among them, so nothing of a killed run stands beside what it measures. A run that takes no slot, such as one of `logic` files alone or a launcher that a case starts under the mark of a held turn, reads none. | A case for each |
| S21 An agent of this repository | Given a session at the top of this repository that has to know whether a case fails under load. Then it starts no process made to load the machine. It runs the file slowed with `OWLERY_TEST_SLOW=1`, or reads the load the machine has, and leaves a run that needs the machine to itself to the orchestrator. | A case that reads the rule in both editions of `docs/testing.md`, and the orchestrator's run of phase 4 |
| S22 A role of Owlery's in any repository | The same for a role session of the daemon and for a role in a pane: it slows the one program it tests, or reads the load the machine has, and names what needs a loaded machine in its answer. | A case that reads the rule in the bundle's contract, and the orchestrator's run of phase 4 |

## User flow

The work changes no flow a user of Owlery follows: the launcher is the repository's own tool, and the rule of item 6 is read by agents.

## What the daemon could do beyond the issue

- **Show the line of the machine in the inbox.** The daemon could read the places of H1, which are open to every program of the machine, and show each waiting run with its folder and since when. It costs a reader of a port range that is this repository's own convention, so it would serve no other repository.
- **Hold the slots itself, for any repository's suite.** The daemon sees every heavy command and could let a small command run beside a large one by the cores each asks. It costs a count for each command in `agentory/config.json`, which nobody has measured for another repository.
- **Tell a person that a command loads the machine and runs no test.** The daemon reads the processor time of each heavy command. For another command it would guess from words such as `yes`, and a guess is reported and never used to refuse. It costs a reading of every process of the machine at an interval.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The line.** Its places are the 64 ports of the loopback address after the last slot: `<turn port> + <slots> + 1` to `<turn port> + <slots> + 64`, `<slots>` being the count of the machine's cores, so on 10 cores 27485 to 27548. A run holds a place by listening on the first of them that is free. To each connection it writes one line of JSON and keeps the connection open until it leaves the line. The line has the fields a holder of the turn writes, `is`, `pid`, `folder`, `words` and `since`, and `turn`, the number of the turn's port it waits for. `since` is the time in milliseconds at which the run took its place, and never changes. A run stands before another where its `since` is lower, or equal with the lower `pid`. A run leaves the line once it holds the turn. A run binds the turn's port only while it reads no run before it. While runs stand before it, it reads the line again whenever one of them leaves, and otherwise at least each 10 s. Once it read none, it binds without another reading, since each run that comes later stands behind it, and reads again only where a place that gave no line gives one. While it waits for a run that holds the turn, or for runs that hold the slots it asked, it asks each of them for its line again about each 10 s. One that gave its line before has 10 s to give it again, and where none comes the run starts without its slots, so it does so about 20 s at most after that holder was suspended. One that never gave this run its line has 2 s, as at the commit read. A connection that gives no such line in 2 s, or a line with another `turn`, is no run of the line. | The launchers of other worktrees, whatever commit after this one they stand on |
| H2 | **The processes of a run.** Each process whose arguments, or whose environment as `/bin/ps -E` prints it, hold the path of the run's folder, by the path with or without its leading `/private`, and each process that descends from such a one at the same reading, whatever the system shows of it. A process that has exited and that its parent has not read yet, in the state `Z`, is none. The launcher itself, and each process it descends from, are never among them. A signal goes to a process only where the newest reading still shows it, by its id and its start. | Phase 3, and a person who asks what an ended run ends |
| H3 | **A killed run.** A run's folder whose name is `owlery-suite-<id>-<six characters>`, wherever it stands, that still stands under that name, and whose `<id>` no process holds, or a process whose arguments name no `test-in-electron.mjs`. A launcher that ends by itself or by a signal it hears takes its folder with it, so a standing folder tells a killed one apart. The next launcher finds such folders in what the processes name and lists no folder for them. The processes it ends are each one whose `OWLERY_TEST_APP` is a path inside such a folder, each one whose parent is process 1 and whose arguments name a path inside it, and each that descends from one of these, less the launcher itself and what it descends from. | The launchers of other worktrees, whatever commit after this one they stand on |

## Rule changes

| Rule | Document |
|---|---|
| The runs that wait for the machine are served in the order they began to wait, a run that ended or is suspended holds no other up, and a waiting run says how many stand before it | `docs/testing.md` and `docs/testing.ko.md`, the heading *The runs of a work item*, in the rule that opens "A run of the launcher takes as many of the machine's slots" and its Korean edition |
| A launcher that a signal ended, or whose vitest a signal ended, ends the processes that name its run's folder, with what descends from them, before it frees its slots, and leaves every other process alone | `docs/testing.md` and `docs/testing.ko.md`, the same heading, in the rule that opens "Each run of the launcher makes a folder of its own" and its Korean edition |
| A run that holds its slots ends, before it starts vitest, the processes of each run whose launcher was killed, its vitest among them, and leaves those of every other run alone | `docs/testing.md` and `docs/testing.ko.md`, the same heading, in the same rule |
| No agent starts a process to load a machine that other runs share. Whether a case fails under load is read from a slowed run or from the load the machine has, and a run that needs the machine to itself is the orchestrator's | `docs/testing.md` and `docs/testing.ko.md`, the heading *The runs of a work item*, as a rule of its own |

## Statements of a rewritten fact

### R1 in which order waiting runs take the turn, and which ports a run of the launcher holds

*Scope* item 1 and H1 change it.

```
git grep -nE "in no order|holds the turn meanwhile|waiting while another holds it|port after it for each slot|slots after it|above the machine's own turn" -- docs/testing.md apps/desktop/scripts apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts
git grep -n "순서가 없습니다" -- docs/testing.ko.md
```

| Statement | The build |
|---|---|
| `docs/testing.md`, *The runs of a work item*, "the port of the turn, and one port after it for each slot" and "those that wait for the turn are served in no order" | rewritten |
| `docs/testing.ko.md`, the same section, "차례를 기다리는 실행들 사이에는 순서가 없습니다" and the sentence that names the ports | rewritten |
| `apps/desktop/scripts/suite-turn.mjs`, the head's "The slots are ports of the loopback address" and "binds the turn's port, waiting while another holds it" | rewritten |
| `apps/desktop/scripts/suite-turn.mjs`, the head's "A run that waits for many slots holds the turn meanwhile" | stands: a run that has the turn still holds it so |
| `apps/desktop/scripts/suite-turn.mjs`, "The port of the machine's turn. It and the slots after it are under the range" | rewritten: the places stand under that range too |
| `apps/desktop/test/suite-turn.test.ts`, the head's "a turn's port of the case's own and the slots after it" | rewritten |
| `apps/desktop/test/suite-turn.test.ts` and `apps/desktop/test/suite-turn-slots.test.ts`, "above the machine's own turn and slots and under the range a system hands" | rewritten where the build changes how many ports a case looks for, and stands otherwise: the cases' range opens at 28000, above the last place |

### R2 what the launcher does at a signal and at vitest's end

*Scope* items 3 and 4 change it.

```
git grep -nE "a .?SIGTERM.? or a .?SIGHUP|once vitest|vitest exits" -- docs/testing.md apps/desktop/scripts
git grep -n "vitest가 끝나면" -- docs/testing.ko.md
```

| Statement | The build |
|---|---|
| `docs/testing.md`, *The runs of a work item*, "The launcher removes the run's folder once vitest has ended, or at an interrupt" | rewritten |
| `docs/testing.ko.md`, the same section, "실행기는 vitest가 끝나면, 또는 vitest가 시작하기 전에" | rewritten |
| `docs/testing.md`, *Git in the tests*, "The launcher removes the run's folder when vitest exits", and its Korean edition | stands: the folder goes at the end of the run either way |
| `apps/desktop/scripts/test-in-electron.mjs`, "While it runs, an interrupt from the terminal reaches it too" | rewritten |
| `apps/desktop/scripts/test-in-electron.mjs`, the head's "and waits for that removal once vitest has ended" | stands: the removal of folders that earlier launchers left is waited for as before |
| `apps/desktop/scripts/test-in-electron.mjs`, "The folder is removed when vitest exits" | rewritten |
| `apps/desktop/scripts/suite-folder.mjs`, the head's "The launcher removes its own folder once vitest has ended" | rewritten |

### R3 what becomes of a run whose launcher was killed, and when the folders it left are removed

*Scope* item 5 and H3 change it.

```
git grep -nE "goes on when this process is killed|begins this removal once|go beside the run|whatever the holder left running|vitest still runs|The next launcher that makes|which goes on with its files" -- docs/testing.md apps/desktop/scripts apps/desktop/test
git grep -n "만드는 다음 실행기가" -- docs/testing.ko.md
```

| Statement | The build |
|---|---|
| `docs/testing.md`, *The runs of a work item*, "The next launcher that makes its folder under `/tmp` removes each folder there", and its Korean edition | rewritten |
| `apps/desktop/scripts/suite-folders-left.mjs`, the head's "The launcher begins this removal once it has made its own folder" | rewritten: a run that takes slots begins it once it has ended what killed runs left, and any other run begins it as at the commit read |
| `apps/desktop/scripts/test-in-electron.mjs`, "The folders earlier launchers left under `/tmp` go beside the run" and the head's sentence on the same removal | rewritten |
| `apps/desktop/scripts/test-in-electron.mjs`, "since vitest goes on when this process is killed" | rewritten: it goes on until the next run holds its slots |
| `apps/desktop/test/suite-turn.test.ts`, "starts when the holder is killed, whatever the holder left running" and "The first run's vitest still runs" | rewritten, with its row of `## Removes` |
| `apps/desktop/test/suite-turn.test.ts`, "The folder stands while the first's vitest still runs" | stands: the launcher of that run lives and waits for its vitest |
| `apps/desktop/test/suite-folder-runs.test.ts`, "stands through a later launcher's run while the killed one's vitest runs, which goes on with its files" | removed: the first row of `## Removes` |

## Removes

Phase 1 removes nothing. Both rows are phase 3's, in the later pull request.

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The case in which a killed launcher's vitest goes on with its files through a later launcher's run | `apps/desktop/test/suite-folder-runs.test.ts`, "stands through a later launcher's run while the killed one's vitest runs" | Nobody waits for that vitest (`frame/grounding.md` F16). That the folder goes at a later launcher's run lands in the case of S23. That a removal takes no folder whose vitest runs stays held by `apps/desktop/test/suite-folders-left.test.ts`, "leaves a folder whose maker has ended while its vitest runs" |
| The assertion that a killed holder's vitest still runs once the waiting run has started | `apps/desktop/test/suite-turn.test.ts`, "starts when the holder is killed, whatever the holder left running" | The case stays and holds S23 in its place: the waiting run starts, and the killed holder's vitest has ended by then |

Framed 2026-12-29 by framer, before the build.
