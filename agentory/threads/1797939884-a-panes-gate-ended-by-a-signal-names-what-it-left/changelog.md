# Changelog: a pane's gate ended by a signal

- **Real signals reach the chain command in the suite.** Issue #1774: at an interrupt, `SIGTERM` or `SIGHUP`, the chain command's `gate`, while its check's command runs, and its `run`, while it waits for its turn on the machine, remove the run's folder and end by the same signal. The cases of that behaviour drove a stand-in for the process. Two new cases start the built chain command and send it each of the three signals in those two states. The commands themselves behave as before.
