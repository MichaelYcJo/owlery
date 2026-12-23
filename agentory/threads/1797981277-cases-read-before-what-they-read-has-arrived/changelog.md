# Changelog: two cases wait for the line their pane prints, and a new case holds that a kill keeps unread output

Issue #1155: a case of the archive asked for the archive before the pane had printed, and failed under load. Owlery keeps a pane's last output at an archive and at an exit, so the change is in the tests and the testing document, and nothing in the app changes.

- **The archive case waits for the pane's line.** It asks for the first archive once the daemon has sent a client the line.
- **The case of a client that left waits for the print.** It waited a fixed 500 ms for the pane to print its second line. The case now lets the pane print once the first client has left, and connects the second client once the line is printed.
- **A new case holds that a kill loses no output.** A process prints, nothing reads it, and the process is killed. The output arrives before the exit is reported.
- **The testing rule names that kind of case.** `docs/testing.md` *Waits* and its Korean edition say that a case which has to keep its own thread busy waits outside the suite's wait module, with the same bound and a comment that says why.

Two issues of the same kind need no change here:

- Issue #1277: pull request #1599 made both stand-in editors write their note whole by a rename, so no case reads a note that is still empty.
- Issue #1757: pull request #1776 removed what ended the child that the case read as ended. The chain's gate ended no child that it should have left. The issue stays open for its count of hosted jobs in a row.
