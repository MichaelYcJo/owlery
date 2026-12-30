# Changelog: Owlery's background process ends when you quit or restart it, also while git hangs in most of what you press

Issue #2156, its first two parts. Git can hang, as on a file it has to read that never answers. When you then chose "Quit Owlery Completely…" or "Restart Daemon…", the background process did not end. Owlery said that it did not stop, and did not open again until you ended the process yourself in Activity Monitor.

- **The background process now ends within fourteen seconds**, but for the cases named below, whatever asked it to: "Quit Owlery Completely…", "Restart Daemon…", or its own end with nothing left to do. Owlery opens again after it, and you end nothing by hand.
- **A git that hangs is ended, and what waited for it has failed.** A push whose check of the files hangs sends nothing, so press "Push" again once Owlery is open. A work item that was still being made is either gone, and you make it again, or it stands in the list. A file that was not yet copied into its folder is named in the work item's view. Records that a settle had taken out and not yet committed are put back, unless git hangs there too or takes longer than two seconds.
- **It ends also where something stops answering while it closes**, as a folder on a network drive that goes away at that moment. The programs it had started then end with it.
- **What you had just pressed still gets its few seconds.** A commit, a push or a press that opens a pull request has three seconds to finish, as before.
- **A work item's folder that is being removed is let finish.** The process then stays until the removal has ended, at most about ten minutes. It waits so for a folder that is still being made too, where something else stopped answering. Where that takes longer than 15 seconds, Owlery says that the background process did not stop.
- **"Quit Owlery Completely…" can take longer.** Where something hangs, it takes up to fourteen seconds. Owlery waits 15 seconds before it says that the process did not stop, where it said so after five.
- **A git that hangs while Owlery is open no longer holds up your work until you restart.** Owlery ends it after ten minutes at the latest, and what you had pressed has then failed and names the git command. Press it again once the folder answers. Before, some reads waited for good, as the one of a work item's records whose folder is gone.

## What to know

- Where git hangs while Owlery reads what a settle would remove, or reads a release that closes, it can still hold up all of Owlery with no end, and the background process may not end where you quit or restart then. The next part of this work changes that.
- Where a folder that does not answer, as one on a network drive that is gone, holds the background process already before you quit or restart, the process can still hang and has to be ended with "Force Quit" in Activity Monitor (#2173).
- The copying of files into a new work item's folder still has no limit where a folder stops answering, and ends only where you quit or restart.
- The first quit or restart after this update still stops the older process, which can hang as before.
- Where Owlery had to cut something, a lock file of git's can be left in the repository. Git then names the lock file at your next commit.
