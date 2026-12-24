# Changelog: no resume Owlery would refuse, and a pull request read again after a run

Issues #1788 and #1008: two answers of Owlery came from a moment that had passed. A pane an archive had just ended could still offer to start its conversation again, and a pull request read while the work item's chain ran could be read again only minutes later.

- **While Owlery archives a work item, an ended pane of it offers no resume.** An archive ends the work item's running panes before it is complete. In that moment the pane could show a resume that Owlery refused when it was pressed. The pane now reads as archived from the moment it ends. Where Owlery then refuses the archive, the pane offers the resume again if its conversation can still start.
- **A read of a pull request that ends while the work item's chain runs no longer puts off the next one.** Owlery stores nothing of such a read, but it still waited its usual time before it asked GitHub again: 30 seconds while the checks run or GitHub does not hold the pushed commit yet, and five minutes otherwise. A merge that Owlery owed the pull request could come that much later. Owlery now reads the pull request again as the run ends, unless the run read it itself and set the next read, or the pull request is one Owlery no longer follows.

Where Owlery reads the pull request again as a run ends, it calls the person's `gh` once more than before.

While a work item is deleted, or its repository is removed from Owlery, an ended pane of it can still offer a resume for a moment, and Owlery refuses the press.
