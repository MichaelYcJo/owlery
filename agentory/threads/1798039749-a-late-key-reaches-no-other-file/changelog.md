# Changelog: a late key reaches no other file

Issue #1876: a key typed just as a pane ended could land in a file that Owlery had opened in the meantime, such as one of its records.

- **What you type into a pane reaches that pane or nothing.** Owlery's background process now writes your keys itself, and checks before each write that the pane's terminal is still open. Keys that the terminal has not taken when it closes are dropped, and the pane does not say so.
- **A Control-S typed just before you close a pane no longer holds its process.** The resume that Owlery sends at the close now follows every key you typed before it. A program that leaves its input unread until its terminal is full still holds the resume back, until its terminal takes input again, and a program can still set its terminal to ignore the resume.
- **Typing or pasting into a program that reads no input no longer keeps a processor core busy.** The keys wait, and Owlery tries again after a short pause that grows to at most a twentieth of a second.

Where the background process is of an older version, its panes write keys as before until it is replaced.
