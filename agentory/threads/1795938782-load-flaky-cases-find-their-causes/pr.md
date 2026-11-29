Refs #440, #441, #443 and #444. This pull request leaves each of them open for what its *Done when* still asks.

- #441: the cause is shown and fixed in the daemon. It waits for ten runner runs in a row.
- #443: each bound allows the timers' millisecond and says why. It waits for ten broad gates in a row.
- #444: a probe showed the app's main process still running at the 10 s bound, not a process table read too soon. The bound is 30 s, and `stop` waits for the app's helpers. What starves the main process is #451. It waits for ten broad gates in a row on this Mac.
- #440: a failed case leaves no dialog open, and a miss says how far the creation went. Its cause is not shown (`frame/questions.md` Q3), and `createBranched` is not yet bounded. It waits for both and for ten runner runs in a row.

- "The daemon sets its SIGTERM and SIGINT handlers before it writes `daemon.json`" (`frame/design.md` *Scope* item 1)
- "A case's lower bound on a span that product timers measure allows each timer its millisecond" (`frame/design.md` *Scope* item 2)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
