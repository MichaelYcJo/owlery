# Changelog: a check that still runs and a build that waits are followed after you quit Owlery, and what you pressed just before is finished

Issue #2049, its first part. Owlery's background process keeps your agents at work after you quit. It used to end about a minute after the last of them had finished, whatever else was still going on. A check that failed after that was told to nobody. A build that waited for other work stood still, though that work had merged. A press you made just before you quit could be cut half way, such as the making of a work item with a slow git hook.

## What goes on after you quit

- **A check that still runs is followed.** Where Owlery follows a pull request of which a check runs, the background process stays until the last one has ended, also where another check has failed already. It looks once more half a minute later, for a check that GitHub lists only then. A check that failed is told by a notification, as it is while an agent works with no window open. A push you made just before you quit counts too, from the Changes tab or from a terminal. Before the process ends, it looks once more at each pull request it follows.
- **A build that waits for other work starts once that work has merged.** Owlery sees the merge at its next look, which can come up to five minutes later.
- **What you pressed is finished**, and so is what Owlery was in the middle of: a work item it makes, archives or deletes, a commit, a rename, a release it opens or a draft it publishes. A hook that does not end, a git that may run one and a call to GitHub are each ended at a limit of their own, at most about eleven minutes. The press has then failed, as it would with the window open. Some of git's reads have no limit: *What to know* says what happens where one hangs.
- **It stays for at most six hours.** They count from when you quit or the last agent finished, whichever came later. After that the process looks once more, goes on with what it finds, and otherwise ends. Where GitHub does not answer, it looks again each minute, six times in all. With nothing left to wait for it ends after a minute, as before, once it has looked again at each pull request it follows.

## What you see of it

- **The background process can still run for some hours after you quit**, with no window and no agent. It asks GitHub about your pull requests as often as it does with the window open, and again before it ends.
- **A second check that fails is told sooner, with the window open too.** Owlery now reads a pull request every half minute while a check of it runs, also where another has failed already. It used to read such a one every five minutes.
- **To end it at once**, choose "Quit Owlery Completely…" from the menu in place of a plain Quit. Nothing is followed after that until you open Owlery again.
- **After an update**, a background process that only waits is replaced by the new version when Owlery's window opens, with no question, and the new one goes on with what the old one waited for. One that is in the middle of something is left to finish. The window then says: "Owlery's background process is from another build. Choose "Restart Daemon…" from the menu to replace it." You need not do so. The next time you open Owlery once it has finished, it is replaced.

## What to know

- While your Mac sleeps, nothing is read, and the six hours go on. Owlery looks again at the wake, also where the six hours have passed by then, as after a night with the laptop closed. Within the six hours, a wake with no network ends nothing: a check or a build that was waited for is looked for again until they have passed. Once they have, the process ends where the network is not back about five minutes after the wake, and Owlery looks again when you open it. Waiting keeps the Mac awake only where you chose "Always" for that.
- Where the six hours end while a check runs, a build waits or an act hangs, no notification says so. An act still under way is then cut, unless git hangs in it on a read that has no limit. The checks and the builds are read again when you open Owlery.
- If notifications are off for Owlery, you see a check that failed only once you open the window.
- If the background process is ended from outside, crashes, or the Mac restarts, nothing goes on until you open Owlery.
- The look for a push you made just before you quit is made once. Where GitHub does not answer it, as with no network, the process ends, and you see the checks of that push when you open Owlery.
- A pull request that you or an agent in a terminal opened outside Owlery is followed only once Owlery has found it. Where you quit before that, the process does not stay for it.
- A build that only you can free, as where two builds wait for each other, also keeps the process for the six hours. So does a check that waits for somebody's approval on GitHub.
- "Quit Owlery Completely…" and "Restart Daemon…" name the sessions they end. For anything else Owlery is in the middle of, they say that it can be stopped before it is done, and do not name it. A commit, a change of a repository, a push from the Changes tab and a press that opens a pull request get up to three seconds to finish and are then cut, while the removal of a work item's folder is let finish. A press that merges a pull request, publishes a draft or opens a release is cut at once. A work item that was still being made is then gone, and you make it again.
- Where a check runs only after another has ended, a notification can say that the work has finished between the two, as it can with the window open.
- In the rare case that git itself hangs on a read that has no limit, the background process does not end by itself, not at the six hours either. "Quit Owlery Completely…" and "Restart Daemon…" then answer that it did not stop, with its process number. Where Owlery cannot open again for that reason, its window names the process to end with "Force Quit" in Activity Monitor.
- The first update to this version can still cut a press. The older process does not tell the new window that it is in the middle of one, so let what you pressed finish before you update.

## What comes with the second part

- The process does not yet stay for a merge you gave Owlery that waits for something other than a running check, nor for the close of a release. Both go on when you open Owlery, as before.
- A notification where the six hours end while a merge still waits.
- What the waiting process costs in memory and in calls to GitHub, measured.
