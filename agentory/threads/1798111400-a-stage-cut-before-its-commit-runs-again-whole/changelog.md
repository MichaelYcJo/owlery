# Changelog: a stage that ends in its commit is not run a second time

Issue #1940: when Owlery closed or crashed while it was committing what an agent had just finished, it ran that agent again from the start at the next launch. You paid for the stage twice and found the same step left for you twice. When it was the build that was cut, the work item stopped until you cleaned up its worktree by hand. A commit takes as long as your repository's hooks do, so this could happen within minutes.

## What changes

- **Owlery finishes the commit at its next launch and starts no agent for it.** This holds for the frame, each phase of a build, a review round, each kind of fix pass, a merge of the base that the crafter resolved, and the inspection. The step left for you stands once. A question the agent asked still gets its answer, and what you wrote on the work item in the meantime stays.
- **A commit that git or a hook refuses is tried again.** The work item stops and shows the hook's words. Once you have fixed what the hook complains about, start its chain again: Owlery makes that commit before it starts any agent, with the record as you or the hook left it. Where that record can no longer be read, the chain stops and says why.
- **A record that you committed yourself counts.** Where you committed the stage's record by hand, in your own words too, Owlery commits what is left of the stage and goes on. The step left for you stays.
- **Where the commit cannot be made, Owlery takes it back and says why.** That is so where it is refused a second time, where the branch was rewritten without it, where someone changed the same record before the commit was ever refused, and where a file the agent left was removed or put back. Owlery removes its own text and runs the stage again. Your answers and the steps you marked taken stay, and so does each step a commit of the branch already holds. If you had written in the record that the stage writes, a copy of your text is kept in Owlery's run folder, and the failed stage in the work item's chain gives its whole path. Where you changed the plan of a build and did not commit it, the chain stops and names the plan, and nothing is taken back. The reason stands among the work item's decisions, under "Answer not committed". A merge of the base that is still on the branch is not made a second time: it stays without its record, with the steps and questions its agent left, and the next review round reads it.
- **Owlery waits for a git command that an earlier Owlery left running** in the worktree, instead of failing on its lock.

## What to know

- Work in a pane is unchanged: there, a refused commit puts the committed record back, as before.
- If the framer has to run again after you answered its questions, you are asked only what it did not ask before, and the build waits for that answer.
- When a stage runs again, a step that still waits for you is not left a second time in the same words. It can appear beside the first where the agent words it otherwise, and where you had marked the first one taken.
- If Owlery ends right after it finished the commit and before it answered a question the agent had asked, that question is lost.
