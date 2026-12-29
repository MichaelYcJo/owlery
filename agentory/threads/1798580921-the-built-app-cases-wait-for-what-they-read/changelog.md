# Changelog: a program that ends in one terminal no longer closes all the others

Issue #305. Now and then, Owlery's background process ended just as a program in a terminal ended. It happened where Owlery told that terminal its size in the same moment, as it does when you open a terminal, bring one to the front or change the size of the window. Every open terminal then closed, the agents at work in them were cut off, and the window loaded again.

- **A size that reaches a terminal whose program has just ended now changes nothing.** The background process goes on, and every other terminal stays open. The terminal that ended keeps its tab and its last line, as any ended one does.

**What to know:** if something still ran in Owlery while you updated it, the older background process stays until it restarts, and until then it can still end this way. "Restart Daemon…" in the menu restarts it. It first names what still runs, since the restart ends that.
