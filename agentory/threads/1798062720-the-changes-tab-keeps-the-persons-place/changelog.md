# Changelog: the Changes tab keeps your place when the changes are read again

Issues #1301, #962, #961, #1000, #952 and #958: the Changes tab reads its changes again after a commit, after a staging button and at "Refresh". Each time it emptied itself and drew each file anew. The list moved under you, and the button or the text that had the keyboard, and what you had selected, were gone. Your next Enter then did nothing.

- **The files stay while the changes are read again.** A file whose diff did not change keeps its drawing, and with it the keyboard, your selection and a comment you are writing. So do the commit message, the chooser and "Refresh".
- **You stay where you were reading.** Where files come or go above you, the file you were reading keeps its place on the screen. Where that file itself changed, the line at the top stays there, and where the line is gone, the ones around it do. A tab you have not scrolled stays at its top.
- **The keyboard stays with its line or button in a file that changed.** The button that comments on a line keeps it where the new diff still holds the line. After you stage or unstage a hunk, the hunk now in its place gets it, also in a long file.
- **Scrolling away no longer takes the keyboard for good.** When you scroll back, the comment button or the hunk's staging button that had it gets it again, unless you clicked somewhere or another part of the window took the keyboard meanwhile.
- **The second press of a double click on a staging button does not stage twice.** The button waits until the file was read again after the answer.
- **The tab recovers when a work item's folder comes back.** Where it said that the folder was gone, it now draws the changes once Owlery sees the folder again, with no press of "Refresh".
- **A new commit no longer disappears from the window for a moment.** A slow read of a branch that began before the commit could end after a newer one, and the window then showed the older state until the next read.
- **An added file of fewer than 2,000 lines no longer moves the files below it when it is first drawn.** Owlery kept too little room for it, 8 pixels a file. A file that changed while it was off the screen no longer keeps the room of its old diff.
- **What stays as it was:** the first time a file with unchanged lines around its changes, or with changes in several places, is drawn, the files below it can still move and the scroll bar can jump, since Owlery keeps room for the changed lines alone until then. Leaving the tab, or choosing other changes in it, starts at the top again.
