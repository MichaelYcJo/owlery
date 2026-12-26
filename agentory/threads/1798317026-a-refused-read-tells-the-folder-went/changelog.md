# Changelog: the Files tab reads again after a work item's folder went and came back

Issue #1225: the folder of a work item can be away for a moment, as where you move it and put it back. Owlery looks for it every three seconds. A folder that was gone for less than that could leave the Files tab stuck: the tree said that the folder was gone, the open file took no typing, and a workflow file's head said that it could not be read. It stayed so until you pressed "Refresh" or something else of the work item changed.

- **Owlery says that the folder is gone as soon as the Files or the Changes tab asks for something in it.** The next time Owlery looks and finds the folder back, it says that too, and the Files tab reads again what it could not read, as the Changes tab does with its list of files. You press nothing.
- **A file is no longer called read-only because its folder went away while Owlery read it.** The tab says that the folder is gone. Where the folder is back by then, Owlery reads the file again and shows it.

**What still needs a press or a change.** Where the lines of one file in the Changes tab could not be read, they say so until the tab reads its list again, and a finding's file says so until you open the finding again. A file that git could not read for another reason, with its folder in place, stays read-only until you press "Refresh" or the work item changes. Where a folder further above the work item's own goes and comes back within one read, Owlery does not notice, and a file read then can be called read-only.

**Until the running Owlery has restarted on this build, its older background part does none of this.**
