# Changelog: a person opens a release from a milestone's issues

Issue #919. Opening a release took a person's hands at several places: cutting the release branch, making the release's milestone, moving its issues into it and handing each issue over, and nothing kept the answers the release was opened with.

- **A repository's menu offers "Open a release…".** It stands where the repository holds a place for work records. The dialog does the following:
  - It lists the repository's open milestones and the open issues of the one shown, and keeps the picks in the order they were picked across a change of milestone. "Earlier" moves a pick up.
  - It takes the version, the issue whose pull request moves the version, the order written into the milestone's description, the route of the release's work items, where each one's run ends, and who merges the release and tags it.
  - Before the press, it says what the opening would cut or take, make or take, and run.
- **The press opens the release through the person's own git and `gh`, at that press alone.**
  - The daemon cuts `release/v<version>` from the remote's default branch, pushing the commit it read by its id and never by force. A branch of that name that already stands is taken as it is.
  - It takes the open milestone `release: <version>` or makes it, and its description gains one paragraph naming the day, the branch, the issues and the answers.
  - It moves each picked issue that is not in the milestone into it, one at a time.
  - It hands the issues over from the release branch as one request, whose questions reach the person as one batch.
  - Merging each work item into the release branch is offered only where that branch is none of the branches the person merges. The answer on who merges the release grants nothing yet.
- **An opening that stops is continued, and nothing it made is removed.** The daemon keeps each release in `releases.json` of its run folder, with how far its opening came. A step that fails, or the daemon's end, stops the opening at that step with one sentence of why. The dialog lists the release with that sentence and "Continue". The release's row shows what the continue takes and the setup each work item runs, as read after the release last moved: at once where the release's version is typed, and otherwise at the first press. "Continue with this setup" then runs the steps left with that setup, and hands no issue over twice. A second press of "Open the release" for that version continues the opening only where it names the same issues and answers, and is refused with why otherwise. A `releases.json` the daemon cannot read is kept aside under another name, and the dialog says so.
- **Each work item of a release knows its release.** Its `routing.md` ends *Why this way* with the release's version and branch, the day of the opening and the person's answers. The work item of the issue named for the version's move is told, in its routing and in its frame stage's prompt, that its pull request moves the repository's version.
- **The dialog is a view of the screenshot run.** The stand-in for `gh` the run uses answers the read of the milestones.
