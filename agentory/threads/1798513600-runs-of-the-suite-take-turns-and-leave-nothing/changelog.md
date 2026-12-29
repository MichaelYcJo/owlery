# Changelog: runs of the desktop suite take turns

This changes how the desktop app's suite starts on a machine that several runs share. It is a change for those who work on this repository, and the app that ships is the same.

Issue #2105: a run that found the machine taken tried again each time the turn freed, and whichever run tried first went. A run of one file could be passed without end: on 2026-12-27 one waited over 40 minutes and never started, while runs that came after it ran.

- **The runs that wait for the machine start in the order they began to wait**, whatever each of them asks.
- **A run that ends or is killed while it waits holds nobody up**, and leaves nothing to remove. One that is suspended while it stands in the line is passed within 15 seconds, and has its place again once it goes on.
- **A run that waits says how many runs stand before it**, and which run holds what it waits for.

What to know:

- A small run no longer slips past a large one that has waited longer, also where it would fit in the slots left over. On a machine that is nearly full it can wait for much of a whole run.
- A branch has the order once it holds this change. Until it merges the base, its runs take no place in the line and can still pass the ones that wait.
- A run that is suspended while it holds the turn, or slots another run waits for, no longer holds the next run up without end: that run starts without the machine's slots, about 20 seconds at most after the suspension, and says so. The runs behind it go on one after another, and while the suspended run holds the turn or a slot, each of them can start without its slots too, also where enough are free. A run without its slots runs beside whatever holds them, so the machine can carry more than its count until it ends.
- The order stands on the machine's clock. Where the clock is set back while two runs wait, by more than the time between their arrivals, the later one can start first.
