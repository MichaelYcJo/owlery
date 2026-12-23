Closes #1878. Closes #1877. When a person archived a work item and had its folder removed, the archived screen lost its decisions, questions and steps once Owlery's background process started again. When a person removed a work item's folder by hand, the work item lost its issue. A release's row could then offer "Hand over" for that issue again, and a press made a second work item for it.

An archive that removes the folder now also keeps a copy of the work item's own records, committed or not, without its screenshots. The archived screen reads them there, so they stay after a restart, and after the branch is deleted and git has dropped the archived commit. Archives made before this change get their copy at a start of the background process, while git still holds the commit.

While an archive runs, a reversal, an answer or a step marked as taken is refused. The refusal asks the person to restore the work item once the archive has ended, if it is archived, and to send the word again. An answer to a batch of questions needs that restore also where the archive kept the folder. Before this change, a reversal, an answer or a step sent while the folder was being copied could be lost at the restore. Until a work item whose folder was removed is restored, a reversal, an answer or a step marked as taken on it is refused, with the request to restore it first. An answer to a batch of questions that names such a work item is refused whole, and the batch's other work items can still be answered without it.

A work item whose folder a person removed keeps its issue while the background process runs. After a restart the issue is the one committed on the work item's branch. Where the branch does not show it, the work item names no issue, as before.

All of these reads at a start share one limit of five seconds. What git has not answered by then is missing until a later start.

The decisions, questions and steps of a work item whose folder was removed by hand are still not kept.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
