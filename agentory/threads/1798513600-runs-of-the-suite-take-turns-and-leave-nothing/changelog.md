# Changelog: runs of the desktop suite take turns

This changes how the desktop app's suite starts on a machine that several runs share. It is a change for those who work on this repository, and the app that ships is the same.

Issue #2105: a run that found the machine taken tried again each time the turn freed, and whichever run tried first went. A run of one file could be passed without end: on 2026-12-27 one waited over 40 minutes and never started, while runs that came after it ran.

- **The runs that wait for the machine start in the order they began to wait**, whatever each of them asks.
- **A run that ends or is killed while it waits holds nobody up**, and leaves nothing to remove. One that is suspended while it stands in the line is passed within 15 seconds, and has its place again once it goes on.
- **A run that waits says how many runs stand before it**, and which run holds what it waits for.

Issue #2170: one run that was suspended, as by Ctrl-Z, sent the runs that waited off without their slots, although other runs would soon have let enough go. In a probe on 2026-12-29 a suspended run of one file let two whole gates run beside each other.

- **A run beside a suspended one goes on waiting while the free slots and those of the other runs are enough for it**, and takes them at once where enough are free.
- **A run that is suspended while it holds the turn is passed.** The runs behind it take their slots in the order they began to wait, and the suspended run takes its own once it goes on and enough are free.
- **Beside a suspended run, a run starts without its slots only where too few are left for it**, and says so.

What to know:

- A small run no longer slips past a large one that has waited longer, also where it would fit in the slots left over. On a machine that is nearly full it can wait for much of a whole run.
- A branch has this once it holds the change. Until it merges the base, its runs can still pass the ones that wait, and start without their slots at the first suspended run they meet.
- A run that waits finds that a holder is suspended about 20 seconds after the stop at most. Where it starts without its slots then, it runs beside whatever holds them, so the machine can carry more than its count until it ends. A run that measures asks every slot, so it starts so beside any suspended run that holds one.
- A run that still works, but gives no answer within 10 seconds, or within 2 seconds of a run's first question, counts as suspended until it answers.
- The order stands on the machine's clock. Where the clock is set back while two runs wait, by more than the time between their arrivals, the later one can start first.
