# Changelog: the daemon names a merge of an unmerged branch

Issue #457.

### Added

- **The daemon names a branch that took another work item's commits before its base held them, at the commit that took them.** At each move of a branch's head the daemon reads the commits the head holds and the work item's base does not. It names the oldest one that is no merge, was committed by its author, and carries an `IADD-Routing:` or `Seal-Routing:` trailer naming a work item other than the one whose `routing.md` names the branch. It names it with the commit of the branch's first-parent line that took it: the merge whose other side brought it, or the commit itself where the branch fast-forwarded onto it. These are the commits the pull request check refuses once that work item's `routing.md` stands in the base, and they stay on the branch after that work's squash merge, so merging the base later does not repair the branch.
- **The work item's line waits and says how to take that work.** The line stands with the work items that need the person, and its second row comes after a question the work item is parked with and the sentence of a chain that stopped. Its sentence says the commit that took the work, the commit it took and that commit's work item, that the pull request check refuses its trailer, and to rebuild the branch without that commit, read that work with `git show <branch>:<path>`, and merge the base once that work has squash-merged. The line shows as much of the sentence as its width holds, and the line's preview and the work item's view show it whole after the approval line, in the colour of a failure, where the person can select it. Once the work item's pull request has merged, the line takes the merged pull request's state, and the preview and the view no longer show the sentence.
- **Both chains refuse such a branch.** The daemon's chain and `owl chain`'s subcommands that read the base refuse to start with the same sentence, where they refuse a branch that left its base.
- **The prompts say the rule.** The frame stage's prompt and the fix pass's prompt, and the inspection skill of a pane on the Owl Chain, say that no other work item's branch is merged before it has squash-merged into the base, that such work is read with `git show`, and that it is taken by merging the base once it has squash-merged.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-11-30 | `CLAUDE.md` *Work items across sessions and machines*: a frame may read the branch of the work it stands on with `git show`, no work item merges that branch, and the build takes that work by merging the base once it has squash-merged | The work items of #220 and #52 merged another work item's unmerged branch and were rebuilt, since that branch's routing trailers stay after its squash merge and the pull request check refuses them | [57fd7535](https://github.com/MichaelYcJo/owlery/commit/57fd7535e95eb72bea89434e6fbb15f926f135b0) |
