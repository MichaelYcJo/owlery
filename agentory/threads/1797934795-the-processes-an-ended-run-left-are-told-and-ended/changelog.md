# Changelog: a run again for the machine's load names only what ended runs left

Issue #1760: where a check's run failed under load and ran once more, Owlery named the processes that earlier runs had left, and told such a process by its parent, process 1. A process that a run still in progress had detached has the same parent, so Owlery counted the work of a live run among the leftovers.

- **Owlery asks whether the run still runs.** The name of a run's folder holds the id of the process that made it. Where that process no longer runs, or where the daemon or the chain command that reads knows that its own run has ended, the run's processes are counted. Where the run still runs, neither its processes nor what descends from them are counted. Where the run cannot be told, its process is counted, as before.
- **The rule names both kinds of folder** (issue #1781). `docs/architecture.md` *Code runs the order, the orchestrator judges* and its Korean edition say that Owlery finds an earlier run's process by a check's run's folder `owlery-gate-` or by the folder `owlery-heavy-` of a heavy command. A case holds both sentences against the names the code makes the folders with.
- **The suite leaves fewer processes behind.** Programs of the test suite that waited with no bound, as a hook, a stand-in or a check's command, now end once their case's folder is gone.
