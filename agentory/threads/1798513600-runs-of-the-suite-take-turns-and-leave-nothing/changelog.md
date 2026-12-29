# Changelog: runs of the desktop suite take turns

This changes how the desktop app's suite starts on a machine that several runs share. It is a change for those who work on this repository, and the app that ships is the same.

Issue #2105: a run that found the machine taken tried again each time the turn freed, and whichever run tried first went. A run of one file could be passed without end: on 2026-12-27 one waited over 40 minutes and never started, while runs that came after it ran.

- **The runs that wait for the machine start in the order they began to wait**, whatever each of them asks.
- **A run that ends or is killed while it waits holds nobody up**, and leaves nothing to remove. One that is suspended while it stands in the line is passed within 15 seconds, and has its place again once it goes on.
- **A run that waits says how many runs stand before it**, and which run holds what it waits for.

What to know:

- A small run no longer slips past a large one that has waited longer, also where it would fit in the slots left over. On a machine that is nearly full it can wait for much of a whole run.
- A branch has the order once it holds this change. Until it merges the base, its runs take no place in the line and can still pass the ones that wait.
- A run that has the turn and is suspended while it waits for its slots still holds up the runs behind it until it goes on or ends, as before.
