# Closing memo: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

## Not verified

```aicd
unverified: 1
item: The whole suite and the typecheck over the tree
answerer: the broad run: the orchestrator's broad gate
state: open
```

## Not done

- **A run of a worktree whose launcher does not hold this work takes no place in the line**, the case of `frame/design.md` *Cases left out* that is marked deferred with nothing owed. It can pass the runs that wait until its branch merges the base.
- **The run that is next behind a suspended run, which holds the turn or slots it waits for, starts without the machine's slots**, about 20 seconds at most after the suspension. The runs behind it go on one after another, and while the suspended run holds the turn or a slot, each of them can start so too, also where enough slots are free: a run stops at the first port it comes to, the turn's or a slot's, whose holder gives no answer, and tries no slot above it. #2170 holds that too. Such runs run beside whatever holds the slots, and a run that measures starts so too. A holder that still works, but gives no answer within 10 seconds at one of the later questions or within 2 seconds at a run's first, is passed the same way. A holder of the turn that ran out its 10 seconds while the run stood in the line has 2 seconds once the run is next.
- **One suspended run sends a waiting run off without its slots although the runs that still answer hold slots enough for it** and would let them go. The wait ends at the first slot whose holder gives no answer, and does not count the others. So a run of one file that is suspended beside a broad gate lets a second gate start beside the first, where it waited for the first before this work. #2170 holds it, with a fix the third review round tried.
- **The order stands on the machine's clock.** Where the clock is set back between the arrivals of two runs while both wait, the later run can start first. It takes a step of the clock longer than the time between the two arrivals, and the orchestrator decided to leave it so.
