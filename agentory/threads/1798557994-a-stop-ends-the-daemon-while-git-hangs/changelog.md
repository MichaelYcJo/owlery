# Changelog: Owlery's background process ends when you quit or restart it, also while git hangs

Issue #2156, its first three parts. Git can hang, as on a file it has to read that never answers. When you then chose "Quit Owlery Completely…" or "Restart Daemon…", the background process did not end. Owlery said that it did not stop, and did not open again until you ended the process yourself in Activity Monitor.

- **The background process now ends within fourteen seconds**, but for the cases named below, whatever asked it to: "Quit Owlery Completely…", "Restart Daemon…", or its own end with nothing left to do. Owlery opens again after it, and you end nothing by hand.
- **A git that hangs is ended, and what waited for it has failed.** A push whose check of the files hangs sends nothing, so press "Push" again once Owlery is open. A work item that was still being made is either gone, and you make it again, or it stands in the list. A file that was not yet copied into its folder is named in the work item's view. Records that a settle had taken out and not yet committed are put back, unless git hangs there too or takes longer than two seconds.
- **It ends also where something stops answering while it closes**, as a folder on a network drive that goes away at that moment. The programs it had started then end with it, where the system lists them within two seconds.
- **What you had just pressed still gets its few seconds.** A commit, a push or a press that opens a pull request has three seconds to finish, as before.
- **A work item's folder that is being removed is let finish.** The process then stays until the removal has ended, at most about ten minutes. It waits so for a folder that is still being made too, where something else stopped answering. Where that takes longer than 15 seconds, Owlery says that the background process did not stop.
- **"Quit Owlery Completely…" can take longer.** Where something hangs, it takes up to fourteen seconds. Owlery waits 15 seconds before it says that the process did not stop, where it said so after five.
- **A git that hangs while Owlery is open no longer holds up your work until you restart.** Owlery ends it after ten minutes at the latest, and what you had pressed has then failed and names the git command. Press it again once the folder answers. Before, some reads waited for good, as the one of a work item's records whose folder is gone.
- **A git that hangs while Owlery reads the records of a settle or of a release no longer holds up everything else.** Your panes, the other work items and the window go on. The list of what a settle would remove, its commit and a carry from it then fail with the name of the git command, and nothing is removed or committed. A release whose close met such a git says so in its row, is read again, and is not merged, tagged or closed on that read.
- **A settle no longer removes what you just committed.** Where a commit lands in the checkout, or its branch changes, while Owlery still reads the records for the removal, nothing is removed. Owlery says that the checkout changed, and you read the plan again. A commit that lands in the moment between that last look and git's removal is still not seen.

## What to know

- A release that closes goes on after you quit. Where git hangs at each read of it, the background process stays, reads it again after each ten minutes, and stops for you after thirteen failed reads, or after six hours at the latest.
- Where a folder that does not answer, as one on a network drive that is gone, holds the background process already before you quit or restart, the process can still hang and has to be ended with "Force Quit" in Activity Monitor (#2173).
- The copying of files into a new work item's folder still has no limit where a folder stops answering, and ends only where you quit or restart.
- The first quit or restart after this update still stops the older process, which can hang as before.
- Where Owlery had to cut something, a lock file of git's can be left in the repository. Git then names the lock file at your next commit.
