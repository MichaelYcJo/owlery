# Changelog: a start of the chain writes over no verdict you did not commit, and does not run beside an agent of your pane

Issues #2054, #2055 and #2050: three things could go wrong around the start of a work item's chain. The start could write over an inspection verdict that nobody had committed. Owlery could take the files of a merged base branch for the work's own, where that branch's name holds a character such as `+`. And the chain could start while an agent that your Claude Code session had left in the background still changed the same files.

**A record that no commit holds**

- **A start of the chain is refused where it would write over a record that nobody committed.** This holds for the inspection's verdict, the gate's record and the records of review rounds, comments, gate failures and merges. Owlery names the file and leaves it as it stands. Commit the file or take it back, and start again.
- **The commands with which a pane's session starts the chain and asks for its next step refuse the same thing.** "Send comments" is refused only where a file already stands at the place it would write the comments to, and your comments stay pending then. Beside another such record, such as a verdict nobody committed, the comments are sent and committed. Where Owlery runs the work item's chain, the chain does not start then, and Owlery says why.
- **A record that a stage of Owlery's own left behind when it was cut short is taken up again at the next start in Owlery**, as before. Where the copy Owlery kept of that stage no longer reads, the start can be refused over the record. The commands of a pane's session are refused over it too.
- **The work item's view shows the verdict your branch holds.** A verdict that stands only as an uncommitted file is not shown. On a route that takes an inspection, where the branch holds a build and no commit of it holds a verdict, the view offers "First inspection", or "Continue chain" where the chain stopped. Once you commit a verdict that withholds, or that is undecided, the view offers "New inspection", and the new verdict is written after the one that stood.

**A base branch with an unusual name**

- **Owlery reads your branch against the base branch, whatever its name.** Before, a name such as `release/1.0+rc` made Owlery read the branch against the commit the work had started from. After a merge of the base, the view could then say that a file of the base had changed after the cleared commit, and a pane's chain could count the merge as a build.

**An agent your session left in the background**

- **Owlery starts no chain for a work item while an agent that the Claude Code session in one of its panes started still works, even where that session's own turn has ended.** Owlery says so when you press. The chain can start once the agent has ended, and closing the pane ends the agent.
- **A running chain waits for such an agent before its next stage** and goes on by itself. Sending comments is refused while the agent works, and so are staging, committing and saving a file in the work item's view. Owlery commits your answers and a changed route once it has ended. Each of these says that a session of the work item, or an agent it started, is working.
- **A chain that was to start by itself, such as a build whose wait has just ended, stops instead and says why.** Start it again from the work item's view once the agent has ended. Two starts wait instead. A merge of the base into your open pull request's branch is tried again at Owlery's next read of the pull request, which says meanwhile why it waits. After you change the route, the chain starts once Owlery has committed the change.
- **The Mac stays awake for such an agent too**, where "Keep awake" is set to "While an agent works".
- **The refusal does not last for good.** It ends when the agent ends. Where the agent was stopped, it ends once the session next finishes a turn. A turn that you interrupt, or that ends on an API error, does not count as finished. The refusal also ends when you close the pane or change its account, when its program ends, and when you clear the session or open another conversation in the pane. If you interrupt a turn, an agent that the session had not left in the background no longer counts. An agent that goes on after an interruption or a cleared session counts again from its next tool call.

**What Owlery still does not see.** A record you change while the chain already runs can still be written over by the stage that writes it. So can a change of your own to the very record that a stage left when it was cut short. An agent of a `claude` session that you typed into a terminal pane does not hold the chain back, and neither does a command in the background that itself runs an agent. Where someone force-pushed a base branch with such a name off the commit that the first review round recorded, Owlery reads the branch against that commit, as before.

**Until the running Owlery has restarted on this build, its older background part does none of this.**
