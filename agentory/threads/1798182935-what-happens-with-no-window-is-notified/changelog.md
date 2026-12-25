# Changelog: what happens while Owlery's window is gone is notified

Issue #1266: after you quit Owlery, its agents go on working in the background. Until now nothing told you when one of them needed you, when a check failed or when a pull request merged, because only an open or a closed window raised notifications.

- **Owlery notifies you after you quit it.** What the window would have told you of is told as a notification of macOS, under Owlery's name, a merge you gave Owlery that GitHub did not make among it. A muted work item stays silent.
- **A click opens the work item.** It works whether Owlery is quit, running or hidden. A notification of a pane opens the work item with that pane in front.
- **Nothing is told twice.** When you open Owlery again, it does not repeat what you were already told.
- **Things that happen close together are told together.** Notifications wait 5 seconds for others, and after some were shown the next ones come a minute later at the soonest. Where more than three come together, those of one work item become one, which names the first and says how many more came, and opens that work item. Where more than three work items have something, one notification says how many things happened and in how many work items.

macOS asks once whether Owlery may send notifications, when you start Owlery, where it was never asked before. If you do not allow them, you can change that in System Settings.

## What to know

- "Quit Owlery Completely…" ends the background work too, so nothing is told after it.
- A background process that an earlier version of Owlery started tells you nothing while Owlery is quit. "Restart Daemon…" in Owlery's menu replaces it, and ends the sessions it runs.
