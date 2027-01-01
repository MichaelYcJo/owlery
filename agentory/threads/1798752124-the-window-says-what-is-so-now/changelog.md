# Changelog: the window says what is so now

Issue #2192.

- **If you open Owlery and its background process does not answer, the window now connects by itself once the process does (#2192).** A disk or a network folder that does not answer can hold the process up. Until now the window asked for the process only as it opened, so you had to quit Owlery and open it again, even after the process went on. Now the status line still says what is wrong, and the window looks for the process about once a second. Once it answers, the line goes away and your work items appear. The look stops nothing and starts nothing.
  - If the process that the status line names ends, the window says so. It starts no new process by itself: you quit Owlery and open it again. If Owlery could not tell which process it is, or macOS has given the process's number to another program meanwhile, the window does not notice the end and keeps what it said before.
  - If the window opened while "Quit Owlery Completely…" was waiting for the process, and Owlery then did not quit, the window says why.
  - The dialog that offers to end a process that does not answer now says who starts a new one if you press "Cancel" instead. A connected window does it by itself. In one that is not connected, you quit Owlery and open it again if your work items do not appear.
