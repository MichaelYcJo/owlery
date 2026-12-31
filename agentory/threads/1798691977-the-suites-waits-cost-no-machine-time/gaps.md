# Closing memo: 1798691977-the-suites-waits-cost-no-machine-time

## Not verified

```aicd
unverified: 1
item: The whole suite and the typecheck over the tree, with the change to the line's module
answerer: the broad run
state: open
```

```aicd
unverified: 2
item: A run of one test file starts beside a wide run that waits, with this branch's launcher on the machine's own ports (S8 of #2223)
answerer: before the preflight: the orchestrator, under skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path*. In apps/desktop of a checkout of the branch, on a Mac of 10 cores, with OWLERY_BACKGROUND=1 set for each: (1) start 'node scripts/test-in-electron.mjs --project pty', which asks 7 slots, and wait until vitest prints a file; (2) start the same words again and wait until it says that it waits for 7 of the machine's 10 slots; (3) start 'node scripts/test-in-electron.mjs test/suite-ended-runs.test.ts', which asks one. The promise holds where the third says that it takes 1 of the machine's 10 slots that --project pty does not need, runs its cases before the second prints a file, and the second prints one only after the first has ended. The second can be ended then with SIGTERM to its launcher. Bound: 30 minutes. Stages: the wait for the first run's slots, the three starts, their ends. Limits outside the repository: the Mac's 10 cores, and the runs of other sessions, since nobody passes a waiting run of an older launcher, so none of them may stand in the line as the third starts
state: open
```

## Not done

- **Runs that stand suspended at the front of the line hold up each start behind them by about 2 seconds for each of them**, counted from the time the run before leaves the line. At the base the runs behind asked all of them at once and knew already. Taking it away means asking runs farther ahead than the nearest, which *Scope* item 7 ends.
- **A run that could not ask a held port for 2 minutes goes past its holder.** In the line it then can start before a run that came earlier, and where it needs that holder's slots it starts without its own and says so. Waiting on for as long as the port is held would let an error that stays hold every run up. The 2 minutes count anew for the line, the turn and the slots, and a reading can add 10 seconds to each.
- **A holder that answered once, was then suspended, and can no longer be asked is waited for until it goes on, ends, or can be asked again.** The connection the run keeps to it says that it still stands there, and only a question that arrives tells a suspended one. It takes a suspension and an error that stays at one time.
- **A connection that is reset, or closed with no line, still reads as a holder that is ending where the run has no line from that holder yet**, as at the base. A run that lives and gives such an end, as one that has no file descriptor left could, is then passed in the line; a slot it holds is not taken, since the port stays bound. A run that gave its line first and resets the later questions was passed at the base, and is waited for now until its first connection ends.
- **A run that is held still for more than 22 seconds in every 2 minutes, while its error at a port stays, waits on for as long as both last.** A break in its questions begins the 2 minutes anew, so that a question asked long ago counts for nothing. It costs waiting alone. Read, and reckoned on the clock by itself: no wait of the launcher's own length, over 2 minutes, was run.
- **A run says once that it cannot ask a port, and that one sentence stands for every port.** It names the first such port and its error. A second port that cannot be asked, or another error, is not named, unless the run starts without its slots for it. Naming each would write up to a line for each place while the ports are used up.
- **A run that waits for the system to have room for a bind waits 2 minutes in all, over its whole wait.** A shortage that comes back after those starts it without its slots at once, as at the base. A run with the turn keeps the turn meanwhile, and names no spare slot where it had not chosen yet, so the runs behind it wait with it. A run that finds no place of the line for the shortage waits with none, so one that came later can go before it.
- **A run of a worktree whose launcher does not hold this work asks the whole line as before**, until its branch merges the base. It names no spare slot and takes none, and nobody passes it while it waits, since it does not say how many slots it asks. So a small run waits as before wherever such a run holds the turn or stands ahead of it. In the mixes of three builds in `trail/phases/phase-3.md` 3 of 170 runs started past the run with the turn, and 100 of 310 did with this work's launchers alone.
- **A wide run can wait longer than before, up to the bound of S9**, where only small runs hold slots and some stand free: later small runs take the free ones it could have started on. `trail/phases/phase-3.md` has a scene of it, 32.5 s in place of 10.5 s. Keeping the free slots first would end it, and would make the small runs wait beside free slots, which #2223 asks to end.
- **A small run that arrives before the wide run has chosen its slots waits for its next reading**, about 10 s later at most, since the line of the holder names no spare slot until then. The wide run chooses once it has read who holds the slots, which a holder that gives no line can make take 2 s. H2 allows it: a waiting run reads the names and is not told of new ones.
- **Runs that each ask several slots can keep each other from the spare ones for a reading or more**, 10 s each, since a run that gets only some of them lets them go. The turn still comes to each in its order.
- **A run that went past a suspended holder of the turn has no turn, so it names no spare slot.** The runs behind it wait until it has its slots, as before. Where that holder goes on, two runs take slots at one time, and the one without the turn can take one that the holder kept. The holder then waits for that run too. It takes a suspension of the run that holds the turn, and one run for each such suspension can do it.
- **A run suspended farther ahead in the line than the nearest one is taken for one that waits until it is found.** Where it may ask every slot, the runs behind it start on no spare slot until the runs between have left and it has been asked.
