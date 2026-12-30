# Changelog: a terminal that ends or cannot start no longer closes all the others

Issue #305. Now and then, Owlery's background process ended just as a program in a terminal ended. It happened where Owlery told that terminal its size in the same moment, as it does when you open a terminal, bring one to the front or change the size of the window. Every open terminal then closed, the agents at work in them were cut off, and the window loaded again.

- **A size that reaches a terminal whose program has just ended now changes nothing.** The background process goes on, and every other terminal stays open. The terminal that ended keeps its tab and its last line, as any ended one does.
- **A terminal that your Mac refuses to start now says why, and closes nothing.** A Mac limits how many programs run at once. Opening one more terminal past that limit used to end the background process, and every open terminal with it. Now the terminal is not opened, and the line at the bottom left of the window says that the system started no process, that too many may be open, and to close some and try again.
- **A new work item is made even where its first terminal cannot start.** Create used to answer with an error there, although the work item had been made. Now the work item opens, with that terminal shown as ended and the reason in it.

**What to know:** if something still ran in Owlery while you updated it, the older background process stays until it restarts, and until then it can still end in these ways. "Restart Daemon…" in the menu restarts it. It first names what still runs, since the restart ends that.

## For whoever works on this repository: the window's tests read what a person sees

Issues #2067, #2093, #2094, #2137 and #1219. Nothing changes in the app. Some tests that press the window failed now and then on a slow machine, although the app had done nothing wrong. They now wait for the state they read, or read what a person sees of it.

- **A wait on a promise now fails, and says so.** `BuiltApp#until` took a promise for a state that holds, so such a wait ended at once and could never fail.
- **A wait, a press or a read of the window that fails says so where Owlery's background process has ended since the app's start.** It gives the line of the log that tells how, or says that none does yet. The failure used to speak of the window's page alone.
- **A test that starts the app has the time that a start and a stop may take.** Where its limit was shorter than that, the limit is now computed from the waits inside it, so the wait that ran out is the one the failure names.
- **A test that a view keeps your place compares where the text stands in the window.** It used to compare how far the view had scrolled, which changes when rows come in above the text, although the text stays where it was.
- **The tests of the card over a link in a terminal take the pointer's move and the link's going in either order.** The browser gives the two in both orders.
- **The tests of the Files tab ask which folders and files were read, and count no readings.** Owlery may read them twice for one change.
- **A test and a screenshot no longer read a moment too early:** the line that says a decision was carried to an issue, and the count of cleared inspections in the picture of the summary.
- **The test of two archives asked for one after the other lets the second answer through.** On a slow page it held that answer back for good, and the dialog never opened.
- **The tests of a press while an answer arrives open their view afresh**, and no longer where another test left it.
