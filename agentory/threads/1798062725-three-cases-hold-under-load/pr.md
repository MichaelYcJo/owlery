Closes #1707, closes #1772 and closes #1808. Cases of the desktop app's suite failed now and then under load. Each took for granted an order in which calls or processes end, and load can turn that order round. The app did what its rules say in each failure that was reproduced, so only the suite changes.

- **The release dialog's kept plan (#1707).** The case counted calls of `gh` that a plan makes, and the plan the dialog asks as it opens could add its call after the count. The plan the case is about never makes that call, because the daemon refuses it while another release is open, so the old count could not catch a dropped plan either. The case now counts what the window asks for the version typed, and it fails where a read of the milestone drops that plan.
- **The failed broad gate (#1772).** The case waits to read that the second pull request is held behind the first. The gate is now held until the case has read it, since the hold ends when the gate fails. A case that fails early leaves no gate running.
- **The release's hold during a merge (a comment of #1707).** The case no longer asserts what the second work item compared, which depends on when that work item is read. A new case holds the fact behind it: a hold that begins while GitHub compares a head with its base goes before the sentence about the base's tip.
- **The pull request check beside the daemon (#1808).** The case is split in two. One asks both about each file name in one call, and the other reads the inspection end to end at four heads. That one took 2.4 s, where the old case took 8.6 s.
- **The snapshot's cleanup.** It takes a process that ended by itself for ended, where it could fail before.

With one answer delayed at will, the first three cases failed as they stood and pass with the change. Each new case was also seen failing with the code it covers broken.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
