Closes #1155. Closes #1277. Two cases asked for something before the pane had printed what they read, and failed on a loaded machine. Owlery loses nothing there: it keeps a pane's last output at an archive and at an exit. The change is in the tests and in the testing document, and nothing the app does changes.

- The case of an archive with a pane asks for the archive once the pane's line has reached a client. It used to ask at once, so the line had sometimes not been printed yet.
- The case of a client that left waits for the pane's second line, in place of a fixed 500 ms.
- A new case holds that a kill loses no output: a process prints, nothing reads it, the process is killed, and its output still arrives before its exit.
- `docs/testing.md` and its Korean edition name the one kind of case that has to wait outside the suite's wait module, and how it does.

Both changed cases were seen to fail as reported when the print was delayed by a second, and pass so now.

#1277 needed no further change: its stand-in editors already write their note whole, since #1599. #1757 stays open for its count of hosted jobs, and what ended its child was removed in #1776.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
