# Changelog: a work item's folder that comes back is told to every window

Issue #1225: when a work item's folder was moved away and came back, a window could go on saying that the folder was gone, and its files stayed read-only until something else about the work item changed. This happened where you switched away from Owlery just after the folder came back, or where only one of two windows had heard of the return. Now every open window is told within a few seconds, and your files take typing again without a press.
