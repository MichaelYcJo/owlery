# Changelog: you can start work that waits, or stop it, from its view

Issue #1248: a work item can wait for other work to merge before its build starts. Handed over together with others, it can also wait for their open questions and plans. Until now the window had no button to get past the first wait or to stop either.

- **The view says what the build waits for.** While a work item's chain waits for other work, the foot of its view lists each issue the build waits for, with why: its pull request has not merged, for instance, or Owlery holds no work item for that issue.
- **"Start without…" takes issues off that list.** You choose which ones and say why. Owlery takes them out of the work item's plan, writes your reason into its `routing.md`, and commits those two files. Where the work gets an inspection, the inspector reads it there. Once nothing on the list is left, the chain goes on. If it cannot, it stops and says why.
- **The dialog keeps up while it is open.** Work can merge, or another window can take an issue off, while you type. The dialog then says which issue the build no longer waits for, or that the wait is over, and keeps your reason.
- **"Stop" ends the wait.** The button stands there for both kinds of wait. When what the work item waited for then happens, nothing starts. You are not notified of your own stop, but the work item's line says "Needs you", because only you can take it on from there. "Continue chain" does that, or "New inspection" where that stands in its place: the chain waits again, goes on if the wait has ended, or says what keeps it from going on. If the work item has open questions of its own, answer them first.
- **"Continue chain" also works on a stopped work item whose request still waits.** It was refused before. Now the chain goes back to waiting, and starts when that wait ends.
- **A commit of yours that changes what the plan waits for is noticed.** Owlery reads the plan again when it sees the new commit, which it looks for while a window is open. With no window open, it notices the next time it checks the wait or once you open one.

What to know:

- "Start without…" is refused, for instance, while an agent works in the work item, while its broad gate runs or waits its turn, or while `frame/plan.md` or `routing.md` holds a change that is not committed. The dialog then says why, and nothing is written.
- A commit hook of yours can refuse the commit. Nothing starts then, and Owlery puts both files back. If the hook changed words in one of them first, or you did, Owlery leaves that file alone. The dialog then names it and says which line there is Owlery's, and what a line it changed read before. Undo that line, or take the file back, before you commit.
- The work item's line in the inbox does not say that its build waits. Only its view does.
- If Owlery is killed in the moment between writing the two files and committing them, the change stays there uncommitted, and the next "Start without…" is refused and names the files. Commit them or take the change back.
