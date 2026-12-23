# Changelog: a work item whose checks never come no longer holds the others back

Issue #1903: where you gave Owlery the merge of several work items into one base branch, Owlery brings one of them up to the base at a time, and the others wait for that one's checks on GitHub. Where those checks never came, never ended, or could not be read, the others waited with no end.

## What changes

- **A pull request in conflict with its base gets the merge of the base.** GitHub starts no `pull_request` workflow for such a pull request, so a check that merge needs can stay missing. Where that missing check is all that holds the checks back, Owlery now goes on to merge the base into the branch. Where git cannot make that merge alone, it goes to the work item's crafter on a route with review rounds, and stays yours on a route without them, as for any other merge of the base.
- **A pull request with no check, or one GitHub does not answer for, gives the turn on.** The turn goes on when Owlery has read the pull request twice in a row and found no check and no workflow run under way, or got no answer, and GitHub answered for another waiting work item between the two reads. One such read changes nothing.
- **Checks that do not end give the turn on after six hours.** Owlery counts from its first read that found them running at the same commit. A read made six hours or more after that one, which still does not find them ended, gives the turn on.
- **The pull request that was passed over says so.** After the reason it is not merged, it names the base, and says that this work item no longer holds the turn, and why. It says the same where no other work item waits. Owlery goes on reading it. Once its checks have passed, the sentence is gone, and Owlery judges its merge as for any other work item. If the base has moved on, it waits for the turn again.

## What stays

- Owlery merges a pull request only at a head that holds the newest commit of its base. A turn that goes on too early costs one more run of the checks and merges nothing out of date.
- Owlery starts no missing check again, and pushes no empty commit to make GitHub start one.

## What this does not cover

- The six hours are the longest a job runs on a runner GitHub hosts, and there is no setting for them. A repository whose checks take longer can see a turn go on while they still run.
- Owlery keeps the turn, the reads and the six hours in memory. After its daemon starts again, no work item holds a turn, and both counts start from none once one takes it.
- Owlery reads a pull request with no check about every five minutes, and at once when a window connects, so the turn goes on some minutes after the checks failed to come.
