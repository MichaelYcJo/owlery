# Changelog: a chain that stopped reads as it is

## Merged work no longer asks for you over its chain (#2074)

A pull request can merge while its work item's chain has stopped or waits, as where you merge it on GitHub yourself. The work item's line then stayed under "Needs you" or "Working", though the chain had nothing left to do. Where the chain waited, the view still offered "Start now", "Start without…" or "Stop".

- **The line of merged work stands under "Finished", and the bell does not count it.** This holds whether the chain stopped, or waits for the usage limit, for other work or for the work items made together with it. A chain that still runs, an agent's pane that works or waits for you, and an open question of the work item that you can answer now still come first.
- **A step left for you still counts on the line of merged work.** The line reads "1 step for you" until you mark the step taken. Before, only a step that files an issue counted there once the pull request merged. A finding kept in the list still counts on no line.
- **The view of merged work no longer offers those three presses.** Where the chain stopped, the view still says why. Owlery refuses any of the three that still reaches it after it has read the merge, and changes nothing.
- **A chain that stops on merged work no longer sends you "Needs you".** Where the chain still ran, or had stopped or waited, as Owlery read the merge, you get one "Finished" for that merge once the line stands under "Finished". As before, none comes for a work item you muted or whose view you have in front.

**What to know.**

- Owlery has to read the merge on GitHub first. Until then the line asks as before.
- A chain that stopped before Owlery read the merge can have sent "Needs you" already. "Finished" then follows it.
- Where an open question or an agent's pane holds the line once the merge is read and the chain no longer runs, no "Finished" follows later for the merge. An agent that finishes its turn is still told by itself. Where Owlery's background part ends between the read of the merge and the chain's end, none comes for the merge either.
- An open question you cannot answer yet, because another work item made together with this one is still being framed, does not hold the line of merged work. The line comes back under "Needs you" once you can answer it.
- "Route…", "Send comments" and "Hand to the crafter" can still be pressed on merged work, and Owlery refuses each of them (#2121).

Until the running Owlery has restarted on this build, its older background part keeps such a line where it stood. The new window leaves the three presses out already.

## A word you give around a build no longer stops the chain (#2026)

A word is a decision you turn over, an answer you give or a step you mark taken. Given while a chain started, between its stages or during a build, it stopped the next build or the one at work, with "the worktree holds a change no commit holds to a record the build does not write".

- **A word that waits when a build comes next is committed first.** It gets a commit of its own, and the build's session starts at the head that holds it.
- **A word you give while a build's session works goes into the commit of that build's record.** The session at work is not told of it. The next build or review round is given the record that holds it.
- **Where git or a hook refuses the commit of a word before a build, the build goes on.** The work item's line and view say that the word is not committed, and the view says why. The commit of the build's record then carries it.
- **A chain that runs is no longer listed as stopped because a second start was refused.** This happened where a chain ran to bring its branch up to the base, and you changed the route or marked a step taken at that moment.

**What to know.**

- A build is still refused over any other change of those records, such as a decision a session wrote there itself. Where a word of yours waits when a build comes next, though, its commit takes `decisions.md` as it stands, and with it `routing.md` where that file changed too, and the frame's `questions.md` where your word answers a question of the framer's. A change that stands in them beside your word then goes in with it, and the build is not refused over it.
- Where a build's session commits `decisions.md` in a commit of its own, the build still stops, and so does each later start of that phase, until that change is out of the branch (#2037).
- Where your answer also changed `routing.md`, as one that chooses the route does, and its commit was refused, the build stops over that file. Once a commit holds the file, "Continue chain" goes on.

These hold once the running Owlery has restarted on this build.
