Closes #474.

- "A heavy run takes the machine's turn before vitest starts, and holds it until vitest has exited." (`frame/design.md` *Scope* item 2)
- "A run that waits says so." (`frame/design.md` *Scope* item 3)
- "A launcher started inside a run takes no turn." (`frame/design.md` *Scope* item 6)
- "A turn that cannot be taken does not stop the run." (`frame/design.md` *Scope* item 7)
- "(a) for the launcher's own run, and (b) for the code's arm in `takeTurn`. Not (c)." (`frame/questions.md` Q1, *Default until answered*)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
