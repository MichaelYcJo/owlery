Closes #1706. The row of an open release no longer offers "Hand over" for an issue whose work item was archived with its folder removed. Until now the lists lost that issue once Owlery's background process started again, so a press could make a second work item beside one that a person can still restore.

The archive now keeps the issue with what it stores, so the work item counts as one of the release until a person deletes it. The same answer holds for the refusal of a press, for the step that hands over a release's issues, and for a build that waits for that work item. A build that waits also no longer takes an archived work item for another issue's where new work took its old branch name.

An archive an earlier version made holds no issue. Owlery reads it at its start from the files and the commit that archive kept. That read has five seconds in all, and a repository whose git does not answer keeps no other repository from its share. An issue it did not reach is offered again until a later start reads it. #1888 holds one state in which a repository whose git hangs still slows the others down.

In two rare cases an archive of an earlier version gives another work item's issue, and "Hand over" is then missing for an issue that has no work item. The release note names both cases and what helps.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
