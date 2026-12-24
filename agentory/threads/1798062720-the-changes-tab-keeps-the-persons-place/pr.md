Closes #1301. Closes #962. Closes #961. Closes #1000. Closes #952. Closes #958. The Changes tab reads its changes again after a commit, after a staging button and at "Refresh". Each time it emptied itself and drew each file anew. The list moved under the person who was reading it, and the keyboard and the selection went with the old elements. A person who reads a diff while an agent commits lost their place at each commit.

The tab now keeps what stands. The new list takes files out and puts files in, and a file is drawn again only where its diff differs. A file that did not change keeps the keyboard, the selection and a comment being written in it.

What the person reads stays at its height on the screen. Where files change above it, the file at the top keeps its distance to the bar. Where that file itself changed, its line at the top does. The line is found by its text and the lines around it, since its number moves with each line added above. Where it is gone, the place among the lines around it stands there. A tab that is not scrolled stays at its top.

The keyboard follows its control in a file that changed: a line's comment button by its line, and a hunk's staging button by its place among the hunks. A scroll that takes such a button out of the drawn lines no longer loses the keyboard. The button takes it back once it is drawn again, unless the person pressed the pointer or another element took the keyboard meanwhile.

Three more changes come with the kept list:

- A staging button waits until its file was read again after the answer, so the second press of a double click does not send the act again.
- A tab that said the work item's folder was gone reads the changes again once the daemon sees the folder.
- The daemon no longer writes an older reading of a branch over a newer one. A slow read that began before a commit could end after a newer read, and the window showed the older state until the next read.

#1000's case is fixed. A file that was never drawn was held 8 px shorter than its drawing, since its place left out the editor's own padding, and three such files add up to the 24 px the issue reports. An added file of fewer than 2,000 lines is now held at the height it is drawn at. A file that changed while it was off the screen is held by its new counts, and no longer at the height of its old diff.

A file with lines of context or several hunks can still be held too short, since the list does not count those rows. Its first drawing then moves the files below it and the scroll bar. An exact height would need the whole patch from git at each read of the list, and `frame/questions.md` holds that choice as Q1 for the owner.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
