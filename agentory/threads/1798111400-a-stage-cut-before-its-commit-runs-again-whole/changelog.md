# Changelog: a stage that ends in its commit is not run a second time

Issue #1940: when Owlery closed or crashed while it was committing what an agent had just finished, it ran that agent again from the start at the next launch. You paid for the stage twice and found the same step left for you twice. When it was the build that was cut, the work item stopped until you cleaned up its worktree by hand. A commit takes as long as your repository's hooks do, so this could happen within minutes.

## What changes

- **Owlery finishes the commit at its next launch and starts no agent for it.** This holds for the frame, each phase of a build, a review round, each kind of fix pass, a merge of the base that the crafter resolved, and the inspection. The step left for you stands once. A question the agent asked still gets its answer, and what you wrote on the work item in the meantime stays.
- **A commit that git or a hook refuses is tried again.** The work item stops and shows the hook's words. Once you have fixed what the hook complains about, start its chain again: Owlery makes the same commit before it starts any agent.
- **Where the commit cannot be made, Owlery takes it back and says why.** That is so where it is refused a second time, where the branch was rewritten, and where someone changed the same record. Owlery removes its own text, keeps what you wrote, and runs the stage again. The reason stands among the work item's decisions, under "Answer not committed". A merge of the base is not made a second time: it stays on the branch without its record, and the next review round reads it.
- **Owlery waits for a git command that an earlier Owlery left running** in the worktree, instead of failing on its lock.

## What to know

- Work in a pane is unchanged: there, a refused commit puts the committed record back, as before.
- If Owlery ends right after it finished the commit and before it answered a question the agent had asked, that question is lost.
