# Changelog: a work item merged in parts keeps its rounds

Issue #1824: a work item can merge in more than one pull request. After the first one merged by a squash or a rebase, the pull request check refused every later one, because the fixes the earlier review rounds name stood on the first branch alone. A session then had to join the first branch's commits to the later branch by hand.

- **The pull request check passes the later part of a work item.** It takes an earlier fix as closed where the base already holds the same round record with the same close. A close the base does not hold still needs its commit on the branch.
- **Owlery's chain takes a later part through its stages.** It goes on with the numbers of the review rounds, on a machine that never had the first branch too, where it used to stop because it could not find a commit. A round reads the later part's own changes, without other work the base gained meanwhile. Changes that are small get no new round: the inspector confirms the last round's fixes.
- **The later part runs the broad gate and the inspection again.** Owlery's chain no longer takes a gate run of the first branch for a later part whose files happen to be the same.

A connected repository gets the check's part once its inspection workflow names a version of Owlery that holds it.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-25 | Where one work item merges in more than one pull request, each later branch is cut from the integration branch after the earlier one merged, and keeps the work item's directory, with the new branch named in `routing.md`. Its rounds stand as they are. A session joins the earlier branch's commits only where the check of its own release of the AgenticSeal plugin refuses the later branch. | A later part of a work item was refused after a squash, and nothing said how such a work item goes on. | #1824, `docs/roadmap.md` *Releases and the tracker* |
