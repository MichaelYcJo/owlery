# Changelog: a merge a person gave Owlery waits while the release of its branch closes

Issue #1739: while Owlery closed a release, it went on merging the pull requests a person had given it into the same branch, so the tree under the close changed after the close had judged it. Owlery now holds those merges until the release's tag stands.

- **A merge a person gave Owlery waits while the release of its branch closes.** The hold begins before Owlery starts the settle of the release, where the repository has it do so, and at the latest before it opens or takes the release's pull request into the default branch. It ends once the tag stands.
- **The work item says what it waits for.** Its view names the release and the tag, says where the window tells what the close waits for, and names the ways to go ahead sooner. Once the release's pull request has merged and the tag is missing, it says that instead.
- **A person can go ahead at any time.** "Merge" and a merge on GitHub are not held. Closing the settle's or the release's pull request without a merge stops the close and lifts the hold, and opening it again begins the hold again.
- **The pull requests that waited are read at once when the hold ends.** They merge in the order of Owlery's other merges, and a branch that lacks what merged before it is brought up to its base first.
- **The hold outlives a restart.** It is kept with the release, and a close that fails keeps it. A release that already reads `closing` when this version first starts holds the merges from then on.
