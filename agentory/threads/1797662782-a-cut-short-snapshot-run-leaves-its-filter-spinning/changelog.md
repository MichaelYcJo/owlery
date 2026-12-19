# Changelog: a cut-short run of the snapshot's cases leaves its hanging filter spinning a core forever

Issue #1603: a run of the snapshot's cases cut short before its cleanups left the cases' test filter spinning a core forever, beside a `git` waiting on it. Ten such filters held this Mac's load near 190 on 10 cores, and the built-app files of every gate that ran beside them failed by a process left after the app stopped.

- **The filter ends once the process it started ended.** It waits only while that process runs, and a filter no cleanup reached now ends within that process's 600 s, with its `git`, where it spun on a `wait` with no child before.
- **A new case holds it.** It ends the filter's process under the mode that ignores SIGTERM, reaches the filter with no signal and no cleanup, and reads that it ends on its own.
