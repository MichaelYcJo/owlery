# Changelog: the tests of what a run left hold on a Mac that shows the environment of macOS's own programs

Issue #1848: four cases failed on GitHub's runner, where `ps` shows the environment of `/bin/sh`. They took for granted that macOS hides it, which it does where System Integrity Protection is on. Owlery ended a process the run had started, as its rule says, and the cases expected it to be left. Nothing in the app changes.

- **The child these cases leave has an empty environment.** So nothing shows that the run started it, on either kind of machine, and the cases expect what they expected before.
- **The case of the environments' reading takes both kinds of machine.** It also holds that the environment is never read as a part of the command line.
- **The architecture document says what the hiding rests on.** `docs/architecture.md` and its Korean edition name System Integrity Protection where they say that macOS shows no environment of its own programs.
