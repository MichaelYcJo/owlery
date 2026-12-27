# Changelog: a pane that was killed no longer says that it exited with code 0

Issue #1843: when a program in a pane was killed, for example by you or because the Mac ran out of memory, the pane's last line said `[process exited with code 0]`. An agent that was cut off read like one that had finished.

- **The last line of an ended pane says how its program ended.** It says `[process ended by SIGKILL]` where a signal ended the program, with that signal's name. It says `[process exited with code 0]` only where the program ended by itself.
- **A pane that Owlery ended says so where its program gave a code of its own.** Some programs catch the signal Owlery ends a pane with, `SIGHUP`, and close down by themselves, for example when you archive their work item. The line then says `[process exited with code 0 after Owlery ended it]`. A program that does not catch the signal gets `[process ended by SIGHUP]`.
- **A stage of the chain and a refresh of an account's usage name the signal too.** Where a signal ended their session before it gave a result, they said that it exited with code 1, a code no program gave. They now say, for example, "the signal SIGKILL ended the session before it gave a result".

**A program you start inside a shell pane is the shell's to tell.** If that program is killed, the pane goes on, and once the shell exits, the line gives the shell's own code, which can be 137 for a killed program.

Until the running Owlery has restarted on this build, its older background part writes the lines as before.
