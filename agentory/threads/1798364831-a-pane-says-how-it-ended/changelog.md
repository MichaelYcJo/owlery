# Changelog: a pane says while an agent it left behind still works, and how its program ended

Issue #2076: a Claude Code session can end its turn and leave an agent it started working in the background. Its work item could then read as finished while that agent still worked, and closing the pane could end the agent without a question.

- **A pane is at work while its session works or an agent the session started has not ended.** Its work item's line then says "Working", unless something else of the work item waits for you. Where the agent ends after the session's turn, the notification "Finished" waits for the turn the session starts on its report, and for 5 seconds at most where none starts.
- **An agent that asks you makes its pane wait for you.** Where an agent the session started asks for a permission, or asks a question, the pane says what the agent asks. It goes back to what its session does at the agent's next step.
- **The tab of a pane at work carries the working mark.** The tab's tooltip and its item in "More tabs" say "Working" too. The mark makes the tab wider while it stands, so the tabs after it move aside as it comes and goes.
- **Closing a pane at work asks first, also where only an agent works.** The dialog then says "An agent that Claude Code started is still working. Closing the pane ends that agent." If the work ends while the dialog is open, the dialog says so.
- **Other dialogs that name such a pane say it too.** Before an archive, a delete, a repository's removal, "Restart Daemon…", "Quit Owlery Completely…" and an update's restart, the pane's name is followed by "(an agent it started is still working)". The dialog that changes a pane's account says that such an agent is cut with the turn.
- **A pane that ended beside such an agent says that work was cut.** The bar that offers "Resume" says that the pane ended with work under way, and the resumed pane prints that the work was cut. The work does not start again by itself.

What you can still meet:

- After you allow what an agent or the session asked, the pane goes on waiting for you until the allowed tool has ended. Where you allowed the session to start an agent, the wait ends as that agent starts.
- An agent that asks while another of its own calls still runs can read as at work before you answered, once that other call ends. It waits for you again if Claude Code sends its own notification of the ask, until the session's or an agent's next step.
- Where a session asks you two things at once and you answer the first, the pane can say "Working" while the second question still stands in it.
- Where a turn was interrupted or ended in an API error, and nothing told Owlery that an agent had ended, the pane reads as at work until its session finishes a later turn.
- Where an agent that a workflow runs asks you, the pane stops waiting for you once the session's turn ends, unless Claude Code sends its own notification of the ask.
- Where an agent asks while its session works too, the dialogs name the agent alone.
- A work item's line follows its newest Claude Code pane that runs. An agent left behind in an older pane shows on that pane's tab, and not on the line.

Issue #1843: when a program in a pane was killed, for example by you or because the Mac ran out of memory, the pane's last line said `[process exited with code 0]`. An agent that was cut off read like one that had finished.

- **The last line of an ended pane says how its program ended.** It says `[process ended by SIGKILL]` where a signal ended the program, with that signal's name. It says `[process exited with code 0]` where the program itself exited with that code and Owlery had not told it to end. A program that catches a signal another program sent, and then exits by itself, still reads so, since nothing tells Owlery of that signal.
- **A pane that Owlery ended says so where its program gave a code of its own.** Some programs catch the signal Owlery ends a pane with, `SIGHUP`, and close down by themselves, for example when you archive their work item. The line then gives that code and says that Owlery ended it, as in `[process exited with code 129 after Owlery ended it]`. A program that does not catch the signal gets `[process ended by SIGHUP]`.
- **A stage of the chain and a refresh of an account's usage name the signal too.** Where a signal ended their session before it gave a result, they said that it exited with code 1, a code no program gave. They now say, for example, "the signal SIGKILL ended the session before it gave a result".

**A program you start inside a shell pane is the shell's to tell.** If that program is killed, the pane goes on, and once the shell exits, the line gives the shell's own code, which can be 137 for a killed program.

**You need the new background part for all of this.** Until the running Owlery has restarted on this build, a pane counts as at work by its session's state alone, and the last line of an ended pane reads as before.
