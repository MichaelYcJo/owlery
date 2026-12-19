Closes #1603. The snapshot's test filter now ends once the process it started has ended. A run of the snapshot's cases that is cut short before its cleanups therefore leaves no filter spinning a core beside a `git` waiting on it. Ten such filters held this Mac's load near 190 on 10 cores through release 0.11.0's gates, and the built-app files of every gate beside them failed by a process left after stop.

A new case ends the filter's process under the mode that ignores SIGTERM, reaches the filter with no signal and no cleanup, and reads that the filter ends on its own. With the loop of the base, it fails at its wait's limit. The issue's *Done when* was corrected in its body, because the leaked `git` waits on the filter and never exits first.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
