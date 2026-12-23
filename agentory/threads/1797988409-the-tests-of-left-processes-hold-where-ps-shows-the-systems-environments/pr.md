Closes #1848. Four cases of the processes a check's run leaves behind failed in the hosted job of release 0.17.1's pull request into `main`, and passed on every Mac before it. They took for granted that `ps` shows no environment of macOS's own programs. GitHub's runner shows them, since System Integrity Protection is off there. Owlery ended a process the run had started, as its rule says, and the cases expected it to be left. Nothing the app does changes.

- The process these cases leave with nothing that shows its run now starts with an empty environment, so it is left on either kind of machine, and the cases expect what they expected before.
- The case that reads the environments holds on both kinds of machine, and still fails where an environment is read as a part of the command line.
- The architecture document, in both editions, and two comments say that macOS hides them only where System Integrity Protection is on.

The four hosted jobs passed on a draft pull request into `main` (#1849), closed unmerged. The hosted runner's condition was also made on a Mac that hides the environments: without the change five cases failed there, two of them in a file the hosted run had not reached, and with it all passed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
