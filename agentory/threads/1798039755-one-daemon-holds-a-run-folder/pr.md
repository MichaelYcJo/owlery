Closes #1271. Closes #1084. Opening Owlery while it ran opened a second app beside the first, on the same folder. One app was enough for two background processes, too: where the first stood still for longer than a second, the app started another beside it. When either ended, it removed the sockets the other's sessions talk through.

A background process now takes a lock of macOS's on its run folder before it writes there, and keeps it until it ends, however it ends. A second one stops before it changes anything, and the window attaches to the first once that answers. Where the first never answers, the window says so, gives its process number where that is known, and says how to end it. Owlery ends nothing by itself there.

Opening Owlery again now brings the running window to the front, and the second app closes by itself. An app that begins to quit lets its lock go first, so one opened from then on starts as usual. "Quit Owlery Completely…" begins the quit only once the background process has stopped, for which it waits up to 5 seconds, so one opened before that closes by itself and none is left. Where Owlery can take no lock on its folder at all, a dialog says so and what to check, and no window opens.

What changes for a person besides: to open another version, the running Owlery is quit first. An Owlery that answers nothing for 20 seconds is ended by the second one that opens, which then starts itself again and opens its window. What the frozen one's window alone held is lost with it. An Owlery opened in the few milliseconds in which another lets its lock go or ends can open no window, and is ended with "Force Quit". A start for a test or an agent names a user data folder of its own. An app or a background process of an earlier version knows none of this and can still run beside this one.

Three things only a person can see are left to a run by hand: that the window comes to the front, that the restart into an update opens the newer app, and that the dialog shows.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
