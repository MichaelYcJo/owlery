# Changelog: Owlery puts back what an agent of its chain changed in the records of a work item's decisions, route and reviews

Issue #2037, its first part: Owlery's chain runs an agent for each stage of a work item. Such an agent could change a file that only Owlery or you should write, such as `decisions.md`. Owlery then committed the change with the stage's work and read it as its own decision or as your word. A question that nobody had judged could read as judged, and a step you still had to take could read as taken. Where the agent committed the file itself, a changed route or an inspection's verdict was followed too, and a merge you had given Owlery could go on from it.

- **Once the agent has ended, Owlery puts such a file back before it reads or commits anything of the stage.** The files are the work item's `routing.md`, `issue.md`, `decisions.md`, `inspection.md` and everything under `trail/`, but for the record that the agent of a build writes of its own phase. The frame's design, plan and questions are among them too, at every stage but the ones whose agents write them, which are the frame and a fix pass. An agent that merges the base branch still settles a conflict in any of these files.
- **You are told.** The work item's view shows a heavy decision by Owlery. It names the stage and the files, and for `decisions.md` the decisions, questions and steps that were added, changed or removed. Past twenty names it gives the count of the rest. A merge you gave Owlery waits until you have read it.
- **The text that Owlery took out of the worktree is kept.** The decision says where, by a path such as `taken-back/7/1/files` inside the folder `run` of Owlery's application data. There each file stands at its path from the top of the worktree. Deleting the work item removes these copies, and the dialog that asks you first lists them.
- **An agent's own commit of such a file stays on the branch, and Owlery's next commit gives the file back.** That holds where the stage failed too. The chain then goes on with the step it would have taken without the agent's commit.
- **A build is no longer refused for what an earlier agent committed.** Where the agent of a build commits a change of such a file, that build still fails. Before, each later start of the phase failed for the same commit. Now, start the chain again and the phase is built again.
- **What you do in Owlery's window during a stage stays.** A decision you reverse, a step you mark taken and an answer you give are kept, also where the agent changed the same file. A mark you give to a step that the agent itself had made up goes away with that step.

**Your own edit by hand is put back too, where you make it while an agent of the chain works.** Nothing tells your change of the file from the agent's. The same holds for a commit you make by hand in the worktree. The decision says what was put back. Make the change again in Owlery's window, or by hand once the stage has ended. An edit you make while no agent of the chain works counts as yours, as before, and so does one you make while a stage still waits for its turn on the machine. If you had staged a change of a file that Owlery puts back, stage it again.

**When the chain stops over such a file**

- **Git can refuse the commit that gives a file back,** because of a hook of the repository for example. Owlery keeps that commit and tries it again at the chain's next start, before anything else. Where you press "Merge", or gave Owlery the merge, Owlery makes that commit first and does not merge at that moment. Until the commit stands, the branch still holds the agent's change. A push you make by hand sends it, and the commands of a pane's chain read it.
- **Owlery may be unable to put a file back, or git may be unable to say what the agent committed.** The stage then fails, Owlery commits nothing of it, and the chain stops with the reason. Put the files right before you start the chain again, because the chain then takes them as they stand.
- **A file that Owlery could not read before the agent started,** such as a link, stays as the agent left it, and the decision says so.

**What the second part of this work brings.** These still behave as before:

- **If Owlery's background part ends while an agent works, nothing is put back.** What the agent had changed in these files stands as it left it. Read them before you start the chain again.
- **A word you give in the window can still commit a change of `routing.md` that somebody else left there, and an answer to a framer's question can commit one of the frame's `questions.md`.** Look at these files before you reverse a decision, mark a step or answer a question.

**The session in a Claude Code pane is not held to this.** What it writes in these files is followed as before.

**Until the running Owlery has restarted on this build, its older background part puts nothing back.** An older build that takes over a commit git had refused makes it without giving the agent's file back.
