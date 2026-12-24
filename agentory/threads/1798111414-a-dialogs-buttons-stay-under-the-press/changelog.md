# Changelog: a repository's settings and its records dialog keep their buttons still

Issue #1645: a repository's settings and the dialog "Records and check…" open at once and read their contents from the daemon. When the contents came, the dialog grew and its buttons moved, so a press on "Cancel" or "Not now" at that moment could miss and do nothing.

- **The buttons stay where you first see them.** Each of the two dialogs opens at one height and keeps it until it closes. "Cancel", "Save" and "Not now" work from the first moment, whatever is still being read. A long content scrolls behind the buttons, and a short one leaves room above them. Where the records dialog has nothing to commit, "Close" stands exactly where "Not now" stood.
- **What arrives while you press waits for your click.** If the contents arrive while the mouse button is down in either dialog, they are drawn after the click, so the click does what you saw under it.
- **The records dialog says that it is reading.** Until its contents are there, it says "Reading the records place…".
