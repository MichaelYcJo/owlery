# Changelog: four cases that failed under load wait for what they read

Issues #440, #441, #443 and #444.

- **A daemon signalled as soon as it starts writes its stop line.** The daemon now sets its SIGTERM and SIGINT handlers before it writes `daemon.json`, the file every signaller, the app among them, reads its process id from. Before, a signal that came between the write and the handlers ended the daemon at once, with no stop line in `daemon.log` and its `daemon.json` left behind. Under load that happened to 6 of 40 daemons signalled at the moment they announced themselves, and to none of 40 after the change (#441).
- A case's lower bound on a span that the product's timers measure allows each timer the millisecond it can fire early, through one helper of the tests, so a case that measured 3,498 ms of a 1.5 s limit and a 2 s kill no longer fails (#443).
- The suite gives the built app's main process 30 s to end, where it gave 10 s, waits for the app's helper processes too, and gives each hook that waits for the app to stop the time that holds it (#444).
- The case that creates a work item from an issue waits 30 s for its view, where it waited 15 s, and a miss now names how far the creation went: the issue `gh` was asked to read, and whether the worktree, its branch and its commit stand. After a case that failed with the Issue field's list open, the suite closes the list and then the form, so the next cases no longer fail on a form left open (#440).
