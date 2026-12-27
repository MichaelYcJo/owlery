# Changelog: a work item's view reads again after its folder went and came back

Issues #1225 and #2087: the folder of a work item can be away for a moment, as where you move it and put it back. Owlery looks for it every three seconds. A folder that was gone for less than that could leave the Files tab stuck: the tree said that the folder was gone, the open file took no typing, and a workflow file's head said that it could not be read. It stayed so until you pressed "Refresh" or something else of the work item changed. In the Changes tab, the lines of a file and a finding's file stayed so after any absence, however long, and so did the inspection sheet.

- **Owlery says that the folder is gone as soon as the Files tab, the Changes tab or the inspection sheet asks for something in it.** The next time Owlery looks and finds the folder back, it says that too, and the window reads again what it could not read. You press nothing.
- **The Changes tab reads again each file whose lines it could not read, and a finding's file with its fix.** Before, only the list of files was read again.
- **The inspection sheet reads its records again, and so does a record you opened with "Show the record".** Before, they said that the folder was gone until you left the sheet and came back, or hid the record and showed it again.
- **A file is no longer called read-only because its folder went away while Owlery read it.** The tab says that the folder is gone. Where the folder is back by then, Owlery reads the file again and shows it. The same holds where a folder further above went and came back.
- **The inspection sheet no longer says that the branch holds no such record because the folder went away while Owlery read it.** It says that the folder is gone.

**What still needs a press or a change.** A file that git could not read for another reason, with its folder in place, stays read-only until you press "Refresh" or the work item changes. Where the folder stays gone, the sheet can say so although Owlery has found the records on the branch since: leave the sheet and come back to see them.

**Until the running Owlery has restarted on this build, its older background part does none of this.** The new window with that older part reads again only once Owlery itself has said that the folder went or came back.
