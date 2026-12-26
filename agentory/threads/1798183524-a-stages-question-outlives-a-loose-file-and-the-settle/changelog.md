# Changelog: a question an agent asked is no longer lost when its stage fails

Issue #2009: an agent of a chain can ask a question that the code and the documents do not answer, and the orchestrator rules on it. Where the agent's stage failed after it asked, for instance over a file it left uncommitted, the question was lost. And a settle removed the records of a merged work item while a question in them had no ruling.

- **A question outlives the stage that asked it.** When a build, a review round or a fix pass answers and then fails, Owlery now keeps its question in the work item's `decisions.md`. The orchestrator rules on the question before the stage runs again. The chain still stops where it stopped before, and Owlery leaves the file that stopped it as it is.
- **The same question gets one ruling.** A stage that runs again and asks the same thing on the same grounds is not ruled on twice.
- **A question also stays when Owlery takes back a stage's record**, for instance after a git hook refused its commit twice.
- **A settle keeps the records of a work item that holds a question nobody ruled on**, and names the question. No chain runs on merged work, so read the question, and then remove the folder in a commit of your own.

The first settle after the update can keep a folder for a question that an earlier version left without a ruling.
