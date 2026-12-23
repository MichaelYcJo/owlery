# Changelog: a case waits for what it needs, and not for a set time

Issue #1479: 43 of the test suite's 275 fixed waits gave something time to arrive, such as a message, a file or the end of a process. On a loaded machine it could arrive after the wait. The case then failed for no fault of the app, or it passed without having checked what its title says. The change is in the tests and the testing document, and nothing in the app changes.

- **Each of those 43 waits is gone or ends when what it waited for has come.** A slow machine now makes such a case slower and does not fail it. Where nothing ever comes, the case fails at the suite's bound for a wait and names what was missing.
- **Each changed case was seen to matter.** What it waits for was held back past the old wait. The old case then failed, or passed while the thing had not come. The changed case passed with the same delay.
- **A pane that has to outlive the wait for its end exits when the case says so.** In five cases of a removal, an archive or a delete, the pane's process ended by itself after about a second, so an act that began late met no running pane.
- **A case of a session log has two waits to use.** `apps/desktop/test/session-log-watch.ts` holds them: `watchArmed`, after which the daemon's watch of a log sees what is appended, and `logRead`, which ends once that watch has read the log to its end.
- **The testing rule says how to tell the two kinds of wait apart.** `docs/testing.md` *Waits* and its Korean edition say that what follows the wait decides. Before an act, or before a read that something came, a case waits on a state. Before a read that nothing came, a fixed wait is right.

The other 232 fixed waits measure time and stay. Five of them had no comment that says why, or a wrong one, and now say it. Nine of the 232 give a real Claude Code session time to get ready, in tests that only a person starts.
