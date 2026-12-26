# Changelog: a heavy decision counts as read where the work item's view showed it to you

Issue #548: a heavy decision is one that is costly to undo, and a merge you gave Owlery waits until you have read each one. Owlery took a heavy decision as read once its window had listed the work item. You could leave the window with ten work items in it, and Owlery could then merge each of them on decisions you never opened.

- **A heavy decision counts as read once the work item's view showed it to you.** Its text has to stand in sight for a second, in a window that has the keyboard. A work item in a list, the preview beside the list, a view you only pass through, and a window behind the one you work in all leave it unread. A decision taller than the view is read once you have scrolled through all of it.
- **A decision that arrives while its view already stands open needs a sign of you.** It counts once you moved the pointer, pressed a key, scrolled or came back to the window.
- **Opening a work item brings its first unread heavy decision into sight,** once for each decision. "2 heavy" on the line now counts the heavy decisions you have not read, where it counted the ones that were new since you last looked.
- **A merge that waits for your read says so.** The work item stands under "Needs you", the pull request in its view says how many heavy decisions you have not read and where they are, and you get one notification. Once you have read them, Owlery judges the merge again at once.
- **A new pull request says it too.** Where you gave Owlery the merge, each heavy decision you had not read when Owlery opened the pull request says under "Read before merging" that the merge waits until you have read it in the work item's view, as long as the decision stands as written, and that you can still merge by hand. Where the merge is yours, it says nothing of this.
- **A line of the decisions Owlery cannot read now holds a merge you gave it.** A heavy decision written in a wrong form used to be passed over, and so was one whose first line only looks like the start of a decision, as with a space too many. The work item now stands under "Needs you" and gives the line and the reason. Once that text is mended or taken out, Owlery judges the merge again at once. Where the last commit holds it too, commit the mended file. That commit lapses the inspection, so press "New inspection" after it. The pull request says which of the two it takes.
- **A merge you gave Owlery is held on what the last commit holds too.** The merge takes that commit, and the view shows the file in the worktree. Where the commit holds a heavy decision you have not read and that file is gone, emptied or worded otherwise, Owlery holds the merge and says how to bring the file back so that you can read it. It holds it too where it cannot tell which folder is the work item's. A decision you read with the commit's own words stays read, whatever becomes of the file.
- **The view says of each heavy decision whether you have read it.** "Not read yet" under it turns to "Read" once the view showed it to you.
- **Large text covers no decision.** Zoomed in, the tabs and the buttons of a work item's view ran over the column that holds the decisions, and a decision in plain sight stayed unread. They now scroll in their own strips.

**After the update, each heavy decision that stands already waits for your read once more.** Owlery cannot tell which of them you opened before. A merge you gave it waits until you open that work item's view.

**Reading a decision on GitHub does not count.** GitHub does not tell Owlery that you opened a page. A box to tick there would not tell your tick from one an agent made, because an agent in a pane uses your login. If you read the decision on GitHub, merge there, or open the work item's view.

**A pull request keeps the words it was opened with.** One that was open before the update does not say that the merge waits, and nor does one you opened before you gave Owlery the merge. One that says it goes on saying it after you have read the decision. The work item's line and its view say what holds the merge now.

**Until the running Owlery has restarted on this build, its older background part still merges by the old rule.** A window of this build keeps that part from taking an unopened decision as read. The summary of what changed since you last looked then shows you some things again until you open the view. A window of an earlier build beside that part does not hold the merge.

**Owlery knows a decision by its form.** One written in `decisions.md` as plain text, in a block with another or a misspelt name, or inside another block is none to Owlery, so it holds nothing and the view does not name it.

**Owlery reads what its own window shows, and not what covers it.** A window of another program that floats over Owlery's while you type in Owlery, and a part of Owlery's window that hangs off the screen, still count as in sight.
