# User flow: a chain that waits for disk space, and how you let it go on

```mermaid
flowchart TD
    due["You handed work over, and the next stage of its chain is due to run an agent"] --> limit{"Does the chain rest on its account's usage limit?"}
    limit -->|"Yes"| rests["The view says so and offers 'Start now'. That press, or the reset, ends the wait for the limit and no wait for the disk"]
    rests --> enough
    limit -->|"No"| enough{"Is less of the worktrees' disk free than 'Disk kept free' in the Machine dialog?"}
    enough -->|"No, or the disk cannot be read"| cap{"Does the cap on agents leave a place?"}
    cap -->|"Yes"| runs["The stage starts"]
    cap -->|"No"| machine["The work item's line says 'Waiting for the machine', and the stage starts once a place is free"]
    enough -->|"Yes"| line["The work item's line says 'Waiting for disk space'. Agents that already run go on"]
    line --> open["You open the work item"]
    open --> foot["The foot of its view says how much is free, not counting what macOS can clear by itself, how much is kept free, and what you can do"]
    foot --> choose{"What do you do?"}
    choose -->|"You free space"| read["Owlery reads the disk again every 15 seconds, with the window open or closed"]
    read --> enough
    choose -->|"You lower the number"| dialog["You open the Machine dialog, which lists each waiting session under 'Waiting for disk space', type a lower number at 'Disk kept free' and press 'Save'. At 0 the disk holds nothing back"]
    dialog --> enough
    choose -->|"You stop it"| stop["You press 'Stop' on the waiting session's line in the view"]
    stop --> stopped["The chain stops, and nothing of it starts when space is free again. The foot of the view says that the session was stopped"]
    choose -->|"You drop the work"| gone["You archive or delete the work item, and its session leaves the queue"]
    release["You ask Owlery for a release's number and order, or Owlery is due to judge a release's number or settle"] --> held{"Is less of the disk free than is kept free?"}
    held -->|"No"| judged["The session starts once the cap on agents leaves a place"]
    held -->|"Yes"| said["The dialog 'Open a release' says the same sentence of that session, under the button you asked with or in the release's row"]
    said --> ways{"What do you do?"}
    ways -->|"You free space or lower the number"| held
    ways -->|"For your own ask alone, you press 'Withdraw the ask' or close the dialog"| withdrawn["Owlery takes the ask back, and no session starts for it"]
```
