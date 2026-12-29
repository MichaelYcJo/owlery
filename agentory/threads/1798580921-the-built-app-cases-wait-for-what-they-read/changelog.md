# Changelog: a terminal that ends or cannot start no longer closes all the others

Issue #305. Now and then, Owlery's background process ended just as a program in a terminal ended. It happened where Owlery told that terminal its size in the same moment, as it does when you open a terminal, bring one to the front or change the size of the window. Every open terminal then closed, the agents at work in them were cut off, and the window loaded again.

- **A size that reaches a terminal whose program has just ended now changes nothing.** The background process goes on, and every other terminal stays open. The terminal that ended keeps its tab and its last line, as any ended one does.
- **A terminal that your Mac refuses to start now says why, and closes nothing.** A Mac limits how many programs run at once. Opening one more terminal past that limit used to end the background process, and every open terminal with it. Now the terminal is not opened, and the line at the bottom left of the window says that the system started no process, that too many may be open, and to close some and try again.
- **A new work item is made even where its first terminal cannot start.** Create used to answer with an error there, although the work item had been made. Now the work item opens, with that terminal shown as ended and the reason in it.

**What to know:** if something still ran in Owlery while you updated it, the older background process stays until it restarts, and until then it can still end in these ways. "Restart Daemon…" in the menu restarts it. It first names what still runs, since the restart ends that.
