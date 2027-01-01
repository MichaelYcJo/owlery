# Grounding: the suite's waits cost no machine time

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md`, *Waits*, "A wait on a course of several stages waits for each stage" | *Scope* item 1: one bound for each step, and a message that names the step |
| `docs/testing.md`, *Waits*, "Every wait of a test file or a helper goes through `apps/desktop/test/waits.ts`" | *Scope* item 3 changes that module and no file that calls it |
| `docs/testing.md`, *Waits*, "A limit or a bound of the suite stops a hang and names it" | No bound and no limit is raised; an endless chain is ended by the case's limit |
| `docs/testing.md`, *The runs of a work item*, "A run of the launcher takes as many of the machine's slots as the files it runs at once" | *Scope* item 4 keeps its slots, its line, its suspended runs and its rule that no load is read |
| `docs/architecture.md`, *Measure before building* | Both parts were probed before they were framed (F5 to F13) |
| `docs/architecture.md`, *Overall layout* | *Scope* item 5: a new subject has a module of its own |
| `CLAUDE.md`, *Work items across sessions and machines*, "A unit of work stays small enough to finish" | Two pull requests, and the saving measured before the mechanism |
| `CLAUDE.md`, *Framing and research*, "A framer that sets a number in a frame from runs names the limits outside the repository that bound it" | The limits beside the number 4 in `frame/plan.md` |

## Facts

In each command `<scratch>` is the framer's own folder of probes, which no commit holds, and `<records>` is the folder in which the launcher keeps the clone's times and failures. The machine has 10 cores and other sessions' work ran on it throughout.

What produces #2221's symptom:

- **F1** (read) `chain-run.ts` puts every wait of the client through one function, `until` with one bound of `STATE_MS`, 30 s, whatever the chain does meanwhile. The bound is what fails a chain that is at work.
- **F2** (executed, a script over `<records>` of 8 whole runs, 2026-12-30T16:27Z to 2026-12-31T03:42Z) Each run holds about 7,800 waits of the client under 30 s. The longest in each took 11.8, 17.7, 17.4, 18.2, 14.5, 29.3, 13.4 and 10.9 s. In the run with 29.3 s two more ran out beside the five that a case runs out on purpose. Of 8,331 kept failures of 2026-12-18 to 12-31, deliberate ones among them, a wait for a chain `stopped` ran out in 33 records, for `rested` in 25 and for `parked` in 8.
- **F3** (executed, a parse of every file of `apps/desktop/test`) There are 527 calls of `c.chain` in 91 files, 5 of them helpers. None names a bound but the one in `chain-run-bounds.test.ts` that holds that a named bound stays. The nine files of #2221's item 2 wait through the same client: the count that found them read the client's waits alone (read, `trail/phases/phase-6.md` of work item `1798580922-the-daemon-cases-hold-under-load`).
- **F4** (executed, the same parse) 10 calls of `waits.ts#until` that are not the client's read a chain. The two in `chain-stage-refused.test.ts` span several stages; the others wait for one step or for a chain the store already holds.
- **F5** (executed, a script over the types of the test files) Of 4,976 waits, 177 have a find that starts a process and waits for it in the case's own thread. About 139 of them stand in files of the layers `daemon` and `pty`, whose daemon runs in that thread. #2221 names five files.
- **F6** (executed, `node <scratch>/test_tmp_pace.mjs`, 25 gits started one after another on the thread while a wait polls it, three rounds, load average 25 to 35) Milliseconds until the 25 were done:

| What the wait does | Plain | Slowed as `OWLERY_TEST_SLOW=1` slows a file |
|---|---|---|
| No wait | 550 to 673 | 1128 to 1171 |
| One git a read, every 20 ms | 855 to 1185 | 1413 to 1648 |
| One git a read, rest of 1 time the read | 829 to 936 | not run |
| One git a read, rest of 4 times the read | 609 to 700 | 1322 to 1398 |
| 13 gits a read, every 20 ms | 8822 to 9369 | 8150 to 9660 |
| 13 gits a read, rest of 1 time the read | 881 to 1048 | 1866 to 1949 |
| 13 gits a read, rest of 4 times the read | 507 to 914 | 1151 to 1169 |

  A read of one git held the thread for about 25 ms, and one of 13 gits, which is what `chain-work-item.ts#commitsAfterMain` starts for four commits, for about 350 ms.

What produces #2223's symptom:

- **F7** (read) In `suite-turn.mjs` the run with the turn binds every free slot while too few are free for it, and in `suite-line.mjs` a run leaves the line by the turn alone. So the free slots stand idle until the wide run starts.
- **F8** (executed, a program that asks each port of the launcher for its line every 10 s, 2026-12-31 from 13:41) A whole run held 7 slots from 13:26:37. A run of 15 files that asks 7 had the turn from 13:27:27 and held the 3 slots left. A run of one file that came at 13:29:54 got its slot between 13:59:41 and 13:59:51, once the whole run had ended, and was gone 10 to 20 s later. Another that came at 13:49:54 got its slot in the same 10 s.
- **F9** (read) A launcher's line is JSON written anew at each connection, and a reader takes the fields it knows, so a field can be added and can change while the holder waits.

What the orders cost:

- **F10** (executed, `node <scratch>/test_tmp_order.mjs <from> <to> 1,2,3` on 10 slots, a whole run at 7) The mix is real: the start and the files of each run in `<records>`, whose start is stamped before it waits (read, `test-in-electron.mjs`), and each file's median time there. A caller's runs follow one another. Records are kept of whole runs and of runs that failed alone, so the mix lacks the runs that passed; "2 times" and "3 times" add copies of the callers moved by an hour, to stand for them. Window 2026-12-30T07:00Z to 12-31T04:30Z, 402 runs, hours of waiting summed over the runs of one and two slots, over those of five and more, and over all:

| Order | As kept, 29 % of the slots' time | 2 times, 57 % | 3 times, 86 % |
|---|---|---|---|
| As today | 5.8, 7.5, 13.4 | 83.0, 38.2, 136.7 | 279.7, 151.2, 470.9 |
| A later run passes in the first 10 minutes of the wide one's wait | 3.1, 7.8, 10.9 | 71.5, 43.3, 130.7 | not read |
| The same, first 30 minutes | 0.4, 7.9, 8.7 | 36.8, 66.1, 110.9 | not read |
| Any later run that fits passes | 0.0, 7.9, 8.3 | 0.4, 80.2, 87.1 | not read |
| Spare slots named by the holder of the turn | 0.0, 7.9, 8.3 | 0.1, 82.4, 89.2 | 1.0, 340.2, 367.9 |
| A wide run in 2 parts | 4.6, 7.7, 12.9 | 90.7, 46.0, 150 | not read |
| A wide run in 4 parts | 4.0, 7.9, 12.4 | 94.2, 57.7, 164 | 304.7, 227.1, 566.9 |
| A wide run in 8 parts | 3.0, 7.5, 10.9 | 99.0, 86.7, 195 | not read |

  The longest wait of a run of one or two slots at 2 times was 91.6 minutes as today and 2.0 with spare slots. Over 2026-12-24 to 12-31, 3,908 runs as kept, all waits summed to 37.7 h as today, 20.8 h with spare slots and 28.6 h with four parts.
- **F11** (executed, the same with `test_tmp_order_open.mjs`, where each run comes at its kept time whatever the others waited) The wide runs' sum does not grow with spare slots: 10.7 to 10.6 h as kept, 146.0 to 133.8 at 2 times, 702.3 to 673.7 at 3 times. It grows in F10 because a caller whose small run waits less brings its next wide run sooner. In every mix, no wide run started after the last end of the runs it met as it got the turn, where "any later run that fits" broke that in 1 to 34 cases, by up to 20.8 minutes.
- **F12** (executed, a prototype of H1 and H2 made from the base's two modules, with processes that call the real `takeSlots` on ports of their own, times cut to seconds) Beside a run of 7 slots for 12 s and a second that asks 7, 14 runs of one and two slots, one each 0.7 s, waited 7.5 to 10.6 s with the base's module and 0.0 to 4.0 s with the prototype, 10 of the 14 not at all; the second wide run started at 12.1 s in both. With 60 one-slot runs, one each 0.3 s, the second wide run started at 8.1 s in both, which is the end of the first. With a run of two slots suspended, it started at 8.6 s in both. An older launcher beside a newer one took no slot twice, and at no point were more than 10 slots held.
- **F13** (read) What keeps the bound is that the holder keeps as many slots as it asks and nobody else takes one of them. A runner that gives the tests one or three cores has no room for two runs, so a hosted runner's jobs, one launcher each, meet none of this.

What the line opens (added 2026-12-31, after a broad gate failed two files with `connect EADDRNOTAVAIL`). macOS gives outgoing connections the ports 49152 to 65535, 16,384 of them, and a closed connection keeps its port for 30 s (executed, `sysctl net.inet.ip.portrange net.inet.tcp.msl`):

- **F14** (executed for the counts, computed for the total) The probe of F12 was the cause. The two files ran from 13:54:38 to 13:55:40 by the gate's own record, and F12's worlds of 60 runs ran in those minutes, with the 10 s between two readings cut to 1 s. Counted anew, its smallest world, 14 small runs in 18 s, opened 2,102 connections with the base's modules, 679 in its busiest second, and left 2,148 ports in `TIME_WAIT`; with spare slots it opened 154. The world of 60 was not run again. A model of the readings, which gives 1,723 where 2,102 were counted, gives it 20,254 connections within 28 s with the base's modules, 3,042 in the busiest second, and 10,700 with spare slots straight after it. **So a probe of the line runs with the launcher's own times, or with at most 10 runs that wait at once.**
- **F15** (executed for 1, 10, 13 and 20 waiting runs, computed for 40) The present launcher at its own times. A reading asks all 64 places and connects to each run that stands there, so n waiting runs open about n × n connections each 10 s, and up to that many again each time one of them leaves the line. A refused connection keeps no port: 10,816 refusals left none. The loops of `suite-turn.mjs` that try again after 20 ms end 2 s after the first unanswered try and meet refusals, so they are not what counts.

| Waiting runs | Each 10 s while nobody leaves, as today | With spare slots | As ten slots free at once, runs of 10 s, as today |
|---|---|---|---|
| 1 | 8, of which 7 are the wide run's to the slots it waits for | the same, or none where a slot is spare | not run |
| 10 | 107 | 117, with 13 runs started, of which 3 passed | not run |
| 20 | about 370 | not run | 1,915 in 2 s; 2,922 ports in `TIME_WAIT` at most, 18 % of all |
| 40 | about 1,600 | about 1,640 | about 9,800 at once and some 14,600 in 30 s, 89 % of all; with the next ten served 10 s later, past the limit |

  About 20 runs behind one were seen on 2026-12-30 (#2223). Spare slots add one connection for each waiting run and reading, and shorten the line, so the fault is the present launcher's and not the new order's.
- **F16** (executed, a sketch of *Scope* item 7 on the base's modules) The same scene at the launcher's own times: 20 waiting runs opened 529 connections in all, against 2,797, and 40 opened 1,894 in 45 s, with 1,725 ports in `TIME_WAIT` at most, some 500 of them there before it. Each run got its slot.

Structural assumptions of the plan:

- **A1** (read) `chain-stages.ts` imports only a type of `chain-run.ts`, so the client can import the loop from it with no cycle at run time.
- **A2** (read) `waits.ts` measures with `performance` of `node:perf_hooks`, which a case's faked clock does not replace, so a rest measured there holds under a faked clock too.
- **A3** (executed, F12) A slot freed by one process is bound by the next with the base's own calls, so H2 needs no message between two launchers beyond H1.

No check of the repository's was run for this frame, and no run of the suite.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| #2221: `chainEnds` in each of the 48 files | The next case written with `c.chain` has the one bound again | One function holds the wait of all of them |
| #2221: a longer bound for a chain's wait, or a rerun | A chain with one more stage runs out again, and a hang is found later | It answers the symptom; the producer is F1's one bound |
| #2221: a stage count in each call, so the bound grows with it | A case has to count stages, and a wrong count is a bound that lies | The chain tells its steps itself |
| #2221: edit the five files so they read the daemon's lists or its store | 134 other waits of the same shape stay, and the next one is written as they were | F5; the shared wait holds them all |
| #2221: an async git in each find | 177 finds rewritten, and two reads of one wait can overlap | F6 gives nearly the same time from the rest alone |
| #2221: a rest of one time the read | Work on the thread still takes about 1.5 times as long | F6 |
| #2221: a refusal of a git started inside a find | It fails cases that pass, and nothing records what it caught | A mechanism with no record of a catch |
| #2223: the order as it stands | F8: three slots idle for half an hour and a run of 20 s behind them | F10: the waits of small runs are most of all waits as soon as the machine is half used |
| #2223: any later run that fits passes | A stream of small runs keeps slots from a wide run for as long as it lasts | F11: it breaks #2105's promise |
| #2223: a later run passes within a bound of minutes from the wide one's start of waiting | A small run that comes after that time waits for the rest of a gate | F10: at 10 minutes it saves a seventh at 2 times the kept runs |
| #2223: a later run passes where it is short enough to end first | A new file, a changed file or a loaded machine runs longer than its kept time, and the wide run pays | It needs an estimate, and F10 shows nothing left for it to save |
| #2223: a wide run cut into parts | Each part waits in the line again, and one run's build, record and list of failures become several | F10: it saves the least, and makes the sum longer on a machine more than half used |
| #2223: the wide run keeps the highest slots always, and no run is told | A suspended run on a kept slot holds the wide run up while spare ones are free | The longest wait of a small run in the replay was 29.7 minutes against 4.4 |
| #2223: the wide run keeps a count of slots and names none | Two runs that pass at once each read the same count and take one slot too many | H1 names ports, and the system gives a port to one process |
| #2223, the line's connections: more than 10 s between two readings | Half the load of a line where nobody leaves, and the same burst as one does; a suspended run is passed later | F15: the burst is the larger part |
| #2223, the line's connections: another try where a port is refused with `EADDRNOTAVAIL` | The launcher goes on and every other program on the Mac still fails | It answers the symptom; the line's readings make it |
| #2223, the line's connections: left as they are, since the new order shortens the line | A run that asks every slot, or many runs of four files and more, still draw a long line | F15 |
| #2223: the spare slots in `suite-turn.mjs`, with no module of their own | That file already answers for taking and holding slots, and the choice of slots could be tested only through it | *Scope* item 5 |
