# Changelog: a merge a person gave Owlery waits while the release of its branch closes

Issue #1739: while Owlery closed a release, it went on merging the pull requests a person had given it into the same branch, so the tree under the close changed after the close had judged it. Owlery now holds those merges until the release's tag stands.

- **A merge a person gave Owlery waits while the release of its branch closes.** The hold begins before Owlery starts the settle of the release, where the repository has it do so, and at the latest before it opens or takes the release's pull request into the default branch. It ends once the tag stands.
- **The work item says what it waits for.** Its view names the release and the tag, says where the window tells what the close waits for, and names the ways to go ahead sooner. Once the release's pull request has merged and the tag is missing, it says that instead.
- **A person can go ahead at any time.** "Merge" and a merge on GitHub are not held. Closing the settle's or the release's pull request without a merge stops the close and lifts the hold, and opening it again begins the hold again. Where the release needs nothing more from its settle, closing the settle's pull request stops nothing: the close goes on to the release's pull request, and the hold stands until the tag.
- **The pull requests that waited are read at once when the hold ends.** They merge in the order of Owlery's other merges, and a branch that lacks what merged before it is brought up to its base first.
- **The hold outlives a restart.** It is kept with the release, and a close that fails keeps it. A release that already reads `closing` when this version first starts holds the merges from then on.
- **The release closes beside the work it holds back.** While it holds, the settle, the release's number, its pull request and its merge no longer wait for a merge the person gave Owlery, or for that work's open pull request. That work ships in a later release. Work whose merge the person kept still holds the close, as before.
- **A release that holds takes on no issue.** "Hand over" is refused with a sentence that says the release is closing.
