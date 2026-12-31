# Closing memo: 1798691977-the-suites-waits-cost-no-machine-time

## Not verified

```aicd
unverified: 1
item: The whole suite and the typecheck over the tree, with the change to the line's module
answerer: the broad run
state: open
```

## Not done

- **Runs that stand suspended at the front of the line hold up each start behind them by about 2 seconds for each of them**, counted from the time the run before leaves the line. At the base the runs behind asked all of them at once and knew already. Taking it away means asking runs farther ahead than the nearest, which *Scope* item 7 ends.
- **A run that could not ask a held port for 2 minutes goes past its holder.** In the line it then can start before a run that came earlier, and where it needs that holder's slots it starts without its own and says so. Waiting on for as long as the port is held would let an error that stays hold every run up. The 2 minutes count anew for the line, the turn and the slots, and a reading can add 10 seconds to each.
- **A holder that answered once, was then suspended, and can no longer be asked is waited for until it goes on, ends, or can be asked again.** The connection the run keeps to it says that it still stands there, and only a question that arrives tells a suspended one. It takes a suspension and an error that stays at one time.
- **A connection that is reset, or closed with no line, still reads as a holder that is ending where the run has no line from that holder yet**, as at the base. A run that lives and gives such an end, as one that has no file descriptor left could, is then passed in the line; a slot it holds is not taken, since the port stays bound. A run that gave its line first and resets the later questions was passed at the base, and is waited for now until its first connection ends.
- **A run that is held still for more than 22 seconds in every 2 minutes, while its error at a port stays, waits on for as long as both last.** A break in its questions begins the 2 minutes anew, so that a question asked long ago counts for nothing. It costs waiting alone. Read, and reckoned on the clock by itself: no wait of the launcher's own length, over 2 minutes, was run.
- **A run says once that it cannot ask a port, and that one sentence stands for every port.** It names the first such port and its error. A second port that cannot be asked, or another error, is not named, unless the run starts without its slots for it. Naming each would write up to a line for each place while the ports are used up.
- **A run of a worktree whose launcher does not hold this work asks the whole line as before**, until its branch merges the base. The two kinds keep one order.
