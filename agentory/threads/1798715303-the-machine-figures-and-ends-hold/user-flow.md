# User flow: the machine figures and ends hold

```mermaid
flowchart TD
    cut["Owlery's background process ends while a stage of a chain works, by a crash or a restart of the Mac"]
    next["You open Owlery, and a new background process starts"]
    mac{"Has the Mac restarted since the stage started?"}
    left{"Does a program of the stage still run?"}
    ends["Owlery ends it where the Mac shows it as the stage's own, and otherwise waits ten seconds for it to end by itself"]
    gone{"Has it ended?"}
    goes["The chain starts again by itself, from the work item's records"]
    held["The chain stays stopped. The work item says that a program was still running when Owlery last looked, names its process group, and says how to list it and what to do"]
    later{"Has the Mac restarted meanwhile?"}
    list["You list the process group in a terminal, with the command the work item gives"]
    endIt["You end what the stage left there"]
    nothing["You end nothing, since nothing of the stage is left. The sentence still stands in the work item and says so"]
    press["You start the chain again with its button in the work item, such as Continue chain"]
    still{"Does a program of the stage still run?"}
    refused["After a wait of ten seconds, or twenty where Owlery ends the stage's own program, the work item says the same again, and nothing starts"]
    runs["The chain runs again, from the work item's records"]

    cut --> next
    next --> mac
    mac -->|"Yes"| goes
    mac -->|"No"| left
    left -->|"No"| goes
    left -->|"Yes"| ends
    ends --> gone
    gone -->|"Yes"| goes
    gone -->|"No"| held
    held --> later
    later -->|"No"| list
    later -->|"Yes"| nothing
    list --> endIt
    endIt --> press
    nothing --> press
    press --> still
    still -->|"No"| runs
    still -->|"Yes"| refused
    refused --> list

    menu["You choose Restart Daemon… or Quit Owlery Completely… in the Owlery menu"]
    names["A dialog names the sessions that run, which end, and those that wait for the machine"]
    asks["You press Restart or Quit, and Owlery asks its background process to stop"]
    hears{"Does the process answer?"}
    stands["After 15 seconds the dialog says that the process did not stop and can still stop by itself within eleven minutes. Where it does not, or where the Mac gives no list of what it had started, an agent can go on with no window that shows it. A restart of the Mac ends them all"]
    then{"What do you do?"}
    known{"Can Owlery tell which process it is?"}
    untold["The dialog says that Owlery cannot tell which process it is and ended nothing. You try again, or restart the Mac"]
    offer["The dialog says that the process does not answer, names it, and offers to end it by force"]
    choice{"Do you end it by force?"}
    cancel["You press Cancel, and eject or disconnect the disk or the network folder that holds it up. The process then stops by itself, and the running sessions end"]
    force["You press End It and Restart or End It and Quit"]
    lists{"Does the Mac list what the process had started?"}
    nothing2["Nothing is ended. The dialog says so above its buttons, and that an agent could have gone on with no window that shows it"]
    what{"What do you do?"}
    reboot["You restart the Mac, which ends the process and everything it had started. You open Owlery again, and a new background process starts"]
    ended["The process ends, and what it had started with it, but a git that removes or makes a worktree"]
    entry{"Which one did you choose?"}
    anew["Owlery starts a new background process, and the window shows your work items again"]
    quits["Owlery quits"]

    menu --> names
    names --> asks
    asks --> hears
    hears -->|"Yes, and it stops, or it has ended since your last press"| entry
    hears -->|"Yes, and it does not stop"| stands
    hears -->|"No"| known
    known -->|"No"| untold
    known -->|"Yes"| offer
    offer --> choice
    choice -->|"No"| cancel
    choice -->|"Yes"| force
    force --> lists
    lists -->|"Yes"| ended
    lists -->|"No"| nothing2
    nothing2 --> what
    what -->|"Press again once the Mac is less busy"| force
    what -->|"Restart the Mac"| reboot
    stands --> then
    then -->|"Press Restart or Quit again later"| asks
    then -->|"Restart the Mac"| reboot
    ended --> entry
    entry -->|"Restart Daemon…"| anew
    entry -->|"Quit Owlery Completely…"| quits
```
