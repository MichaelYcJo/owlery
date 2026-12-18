# Changelog: the view offers "Merge" only where the branch's head is GitHub's head

Issue #1474: after the way back to a cleared inspection under `Destination` "stop before the pull request", Owlery pushes nothing, so the branch's head is a cleared commit GitHub does not hold, and the view offered "Merge" pressable where the press then refused with the two heads.

- **"Merge" stands disabled where the branch's head is not the pull request's head on GitHub as Owlery last read it, and the sentence says to push the branch.** The daemon sends the head of its reading of the branch with the work item, and the merge offer refuses at a cleared head and on a hotfix branch alike. Where the chain stopped at a failed pull request stage, the stage's sentence stands first, since a retry pushes the head. After a push, the view keeps the sentence until the watch reads the pull request again, up to 5 minutes. The press stays as it was.
- **The documents say so.** `docs/product.md` *The inspection* and `docs/design.md` *Components and their states*, with their Korean editions, state that the button stands disabled there.
- **The screenshot run shows each view as it showed it.** The view of a hotfix branch's merge has the daemon read the pull request before it waits for the button, as the view of a conflict does, and its restore reads it again.
