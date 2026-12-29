# Changelog: a merge you gave Owlery and a release it closes go on after you quit, and you are told where Owlery stops waiting

Issue #2049, its second part. Since release 0.22.0 Owlery's background process stays after you quit while a check runs, while a build waits for other work, and while what you pressed just before is under way. A merge you had given Owlery still stood until you opened Owlery again, unless a check of its pull request ran, and so did the close of a release. Both now go on. Where one still waits after six hours, a notification says that Owlery stopped waiting for it.

## What goes on after you quit

- **A merge you gave Owlery is made.** The background process stays while the merge waits for something that comes without you: a check, a workflow run, a new commit of the base that Owlery merges in, another merge into the same base, GitHub's merge queue, or a release that Owlery closes. The work item's inspection has to be cleared at the pull request's last commit. Owlery makes the merge at the first look that finds nothing in its way, which can come up to five minutes later.
- **A release Owlery closes is closed.** Where you gave Owlery the release's merge and all of its work has merged, the background process stays until the release is closed: through its settle, the checks of its pull requests, its merge and its tag. A merge you gave Owlery that waits for that release goes on after the tag.
- **What Owlery shows as waiting for you keeps nothing running**, but for the cases *What to know* names. Such a merge is one of a draft, one whose check failed, one a review asks changes of, one that waits for a commit git refused, and one whose chain was stopped or waits for your answers. Such a release is one whose merge you kept, one with work still to merge, and one that stopped for you. Owlery reads them again when you open it.

The six hours are the ones a check and a build already had. They count from when you quit or the last agent finished, whichever came later.

## What you see of it

- **A notification says where Owlery stopped waiting.** Where the six hours end while a merge still waits, one titled with the work item says: "Owlery stopped waiting for the merge in the background after six hours. The merge goes on once Owlery is open". A click opens the work item. For a release, the title names the release and its repository, the words name the release's close, and a click opens the dialog "Open a release" of that repository. Where more than three merges and releases still wait, one notification says that Owlery stopped waiting and counts them in place of naming each, such as "Owlery stopped waiting for 3 merges and 1 release in the background after six hours. Open Owlery to go on". None comes for a work item whose notifications are muted.
- **The background process runs for some hours after you quit more often than before**, with no window and no agent. In a measurement on 2026-12-30 it held about 28 MB of memory while it waited. It asks GitHub about your pull requests and your releases as often as it does with the window open. By calculation that is about 120 times an hour for a pull request whose check runs, and about 240 where you also gave Owlery its merge. GitHub allows 5,000 an hour.
- **To end it at once**, choose "Quit Owlery Completely…" from the menu in place of a plain Quit. No merge you gave Owlery is made after that until you open Owlery again, and no notification says that one waits.

## What to know

- Where the six hours end while a check runs, a build waits or something you pressed is under way, still no notification says so. Owlery reads the checks and the builds again when you open it.
- If notifications are off for Owlery, you see a merge or a release that still waits only once you open the window.
- A release that waits for a pull request into its branch that is no work item's keeps the process for the six hours too, since somebody else can merge or close it. The notification then says that the close still waits for that pull request, so opening Owlery alone does not move it on.
- Where you open Owlery with no network and quit it again, the process stays for a merge you gave Owlery too, and makes it once the network is back within the six hours. The work item's inspection has to be cleared at the last commit Owlery knows of the pull request, and nothing Owlery showed before may wait for you. Where the merge waited for a check that GitHub had not listed yet when Owlery last looked, or the branch holds a commit that is not on the pull request yet, the process ends after a minute, no notification says so, and the merge waits until you open Owlery again.
- While your Mac sleeps, no merge is made and the six hours go on. Owlery looks again at the wake, also where the six hours have passed by then. Where the network is not back about five minutes after such a wake, the process ends, and the notification comes then.
- If the background process is ended from outside, crashes, or the Mac restarts, no merge is made and no release goes on until you open Owlery, and no notification says so.
- In the rare case that git itself hangs on a read that has no limit, the background process still does not end by itself, at the six hours either.
