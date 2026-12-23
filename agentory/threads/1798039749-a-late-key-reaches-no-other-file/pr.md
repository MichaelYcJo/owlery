Closes #1876. A key typed just as a pane ended could be written into another file. The library Owlery uses for terminals hands each write to a pool of threads by the terminal's file number, and that number could belong to another open file, such as a record of Owlery's own, by the time the write ran.

Owlery now writes what you type itself, on the one thread that also closes the terminal, and checks before each write that the terminal is still open. So a key reaches the pane it was typed into, or nothing. What still waits when a terminal closes is dropped, and the pane does not say so.

Two things follow from the same queue. The resume that Owlery sends when you close a pane now comes after every key typed before it, so a Control-S typed just before the close no longer holds the process, unless the program reads no input until its terminal is full or has set its terminal to ignore the resume. And a program that reads no input no longer keeps a processor core busy while keys wait: Owlery tries again after a pause that grows to a twentieth of a second.

A paste of 1 MB arrived whole and in order in each of 13 runs. Twelve took 83 to 177 ms and the first 747 ms, against 202 to 536 ms before.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
