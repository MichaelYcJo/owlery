# Changelog: the usage panel says when a window would reach its limit

Issue #1257: nothing said when an account's usage window would reach its limit, only how full it was now.

- **The usage panel's row for a window says when the window would reach its limit at its rate.** The words beside the window's name, which stays whole while they wrap, read, for example, "would reach its limit at 14:30 by the rate since the value at 09:10", and "would have reached" where that time has passed. The rate is the rise of the share between the first value of the window's period and the newest, so the row names the time it read the rate from. A window whose forecast falls at or after its reset, a window that has reset, a window at its limit and a window with fewer than two values say nothing of a forecast.
- **The daemon keeps the values each window received since its last reset.** They stand in `accounts.json` beside each account's last values, and beside System default's, up to 48 for a window, with the first of the period always among them. A value that arrives at or after the reset time of the newest value kept begins the period again. A daemon of an earlier build reads the file and drops the histories at its next write, and this build reads a file with none as one with no history, so no step migrates it.
- **The daemon sends each account's forecasts with its values**, for a later reader of the daemon to use. The hold on a chain does not read them.
- **`docs/architecture.md` *Reading usage limits* states the rule**, `docs/design.md` states the row's new part and the scene of the screenshot run, each with its Korean edition.
- **The screenshot run's scene holds the values of the handed account's 5-hour window since its reset**, so the usage panel's shot shows the forecast.
