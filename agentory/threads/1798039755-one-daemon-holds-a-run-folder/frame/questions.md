# Questions for the planner: one daemon holds a run folder, and one app a user data folder

Judgments the issues left open that the tree or a probe answered:

- What the hold is, and what frees it after a kill: `frame/plan.md` *Alternatives considered*, row 1, on `frame/grounding.md` F5.
- Whether the app's lock alone is enough: `frame/grounding.md` *Alternatives dropped*, on F2.
- What the app does with a holder that never answers: `frame/plan.md`, the row on a holder that is named and not signalled.
- Whether a kill of the app, or a changed host name, keeps the next open out: F7.
- Whether the two issues are one pull request: `frame/plan.md`, the row on #1271 and #1084.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Does a second open bring the window to the front of the screen | With Owlery running, close its window, then run `open -n -a Owlery` in a terminal. Do the same with the window minimized and with another app in front. Does the one window come to the front each time, with no second Dock icon left? No probe could run: it takes the system's focus from the person at the machine, which an agent's start may not do | a person | **It comes forward**: nothing is left to do. **It does not**: the case is filed with the state of the window that failed | The cases on the module and on the built app in the background stand for it, and the work goes on | open |
| Q2 | Does the restart into an update open the newer app with the lock in place | On a signed release that holds this work, accept the next update and choose "Restart". Does the newer Owlery open its window? No probe could run: an app updates itself only from a signed, published release | a person | **It opens**: nothing is left to do. **It does not**: the person opens Owlery by hand, and the case is filed. The running sessions are untouched, since the daemon is a process apart | The app lets the lock go when it begins to quit, so the newer one gets it, and the work goes on | open |
| Q3 | Does a person read the dialog where Owlery can make no lock | In a terminal, make an empty folder, take the right to write into it away with `chmod a-w <folder>`, and run `open -n -a Owlery --args --user-data-dir=<folder>`. Does a dialog say that Owlery could not take its lock on the folder? No probe could run: a dialog on the screen takes the person's focus, which an agent's start may not do | a person | **It shows**: nothing is left to do. **It does not**: the case is filed | The cases on the module and on the built app in the background stand for it, and the work goes on | open |
