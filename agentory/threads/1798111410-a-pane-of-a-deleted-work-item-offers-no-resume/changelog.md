# Changelog: a pane of a deleted work item offers no resume

Issue #1952: when you deleted a work item or removed its repository, a pane that ended first could show "Resume" for a moment, although the press was refused, or made the removal fail.

- **No "Resume" while a work item is being deleted or its repository is being removed.** An ended pane shows no bar until it leaves the window with its work item. A pane of an archived work item still says that it is archived.
- **Nothing starts in the work items of a repository you are removing.** This now also holds where you keep the work items on disk: a pane or an agent asked for meanwhile is refused with "the repository of work item 1 is being removed", with the work item's number, and the removal goes on. Before, it could start and the removal failed. A chain that comes to its next step meanwhile stops with the same reason.
- **"Resume" comes back where the delete or the removal is refused,** as where a session does not end in time, and works again.

Issue #1961: a case of Owlery's own test suite could fail while the machine was busy. It now waits for the lists it reads. Nothing of the app changes with it.
