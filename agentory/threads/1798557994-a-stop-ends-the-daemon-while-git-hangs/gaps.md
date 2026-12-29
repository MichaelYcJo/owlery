# Closing memo: 1798557994-a-stop-ends-the-daemon-while-git-hangs

## Not verified

```aicd
unverified: 1
item: The whole suite, the test files among it that tests-reading.mjs prints for the changed paths and phase 1 did not run, which trail/phases/phase-1.md names by their search
answerer: the broad run: the broad gate
state: open
```

## Not done

The three cases of `frame/design.md` *Cases left out*, none of which the first pull request handles:

- **A folder that does not answer the daemon itself**, as on a network drive that is gone. The daemon's thread stands still, runs no timer, and so does not come to the stop's bound. The second pull request takes it, with #2173. `changelog.md` names it as a limit.
- **A git that removes a worktree when the stop comes.** The stop waits for it for up to ten minutes, as before, and the app says after 15 seconds that the process did not stop. A removal cut in its middle leaves a folder that no git command removes. The case is deferred with nothing owed.
- **A daemon of a build before this work**, as at the first start after the update. It hangs as it did, and is gone after the first restart on the new build. The case is deferred with nothing owed.

What the second part of the work item takes beside that, phases 2 and 3 of `frame/plan.md`: a limit for the reads of git that have none, and the reads of a settle and of a release that closes off the daemon's thread. Until then the first kind is left at work where it hangs at the bound, and the second kind holds the stop.
