# Changelog: Owlery's background process ends when you quit or restart it, also while git hangs in most of what you press

Issue #2156, its first part. Git can hang, as on a file it has to read that never answers. When you then chose "Quit Owlery Completely…" or "Restart Daemon…", the background process did not end. Owlery said that it did not stop, and did not open again until you ended the process yourself in Activity Monitor.

- **The background process now ends within ten seconds**, but for the cases named below, whatever asked it to: "Quit Owlery Completely…", "Restart Daemon…", or its own end with nothing left to do. Owlery opens again after it, and you end nothing by hand.
- **A git that hangs is ended, and what waited for it has failed.** A push whose check of the files hangs sends nothing, so press "Push" again once Owlery is open. A work item that was still being made is either gone, and you make it again, or it stands in the list. A file that was not yet copied into its folder is named in the work item's view. Records that a settle had taken out and not yet committed are put back, unless git hangs there too or takes longer than two seconds.
- **What you had just pressed still gets its few seconds.** A commit, a push or a press that opens a pull request has three seconds to finish, as before.
- **A work item's folder that is being removed is let finish.** The process then stays until the removal has ended, at most about ten minutes. Where that takes longer than 15 seconds, Owlery says that the background process did not stop.
- **"Quit Owlery Completely…" can take longer.** Where something hangs, it takes up to ten seconds. Owlery waits 15 seconds before it says that the process did not stop, where it said so after five.

## What to know

- Where git hangs while Owlery reads what a settle would remove, or reads a release that closes, the background process may still not end. The second part of this work changes that.
- Where the folder itself does not answer at all, as one on a network drive that is gone, the background process can still hang and has to be ended with "Force Quit" in Activity Monitor (#2173).
- A git that hangs while Owlery is open still holds up what waits for it: for ten minutes, or for a few reads until Owlery restarts.
- The first quit or restart after this update still stops the older process, which can hang as before.
- A git that reads a work item's records from its branch, as where the work item's folder is gone, can still be left running where it hangs.
- Where Owlery had to cut something, a lock file of git's can be left in the repository. Git then names the lock file at your next commit.
