# User flow: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

```mermaid
flowchart TD
    runs["The person runs the gate in a pane, and its check's command goes on, or has ended and is not recorded yet"] --> signal["The person interrupts it, closes the pane, or a program sends it SIGTERM or SIGHUP"]
    signal --> first["At once, the pane says that the gate ends the check's command, the processes the run left and the run's folder, and that an interrupt or SIGTERM from now on ends it at once"]
    first --> q1{"Did the run leave processes?"}
    q1 -- "no" --> done["The folder is removed, and the gate ends by the signal"]
    q1 -- "they were not read" --> unread["The pane says that they were not read, and why. The folder is removed, and the gate ends by the signal"]
    unread --> look["The person looks for processes that may still run"]
    q1 -- "yes" --> q2{"Is any of them shown to come from the run, and needed by no run that still runs?"}
    q2 -- "no" --> named
    q2 -- "yes" --> sends["The pane names each one Owlery sends SIGTERM"]
    sends --> waits["The person waits until each has gone, two seconds at most, and up to two more for those that then get SIGKILL"]
    waits --> named["The pane names each process the run left, as ended by Owlery, as ended with SIGKILL, or as not ended and why"]
    named --> done
    first -- "the signal came while Owlery ended what earlier runs left, before a second run" --> earlier["That ending goes on to its end, and the pane also says how many of them ran and which ended. No second run starts"]
    earlier --> done
    first -- "at any point from here until the gate ends, the person interrupts again" --> cut["The gate ends at once. Each process Owlery had ended is already named"]
    first -- "at any point from here until the gate ends, the person closes the pane" --> closed["Nothing is cut. The gate ends the processes, removes the folder and ends, with nobody reading"]
    cut --> later["The folder and what had not ended stay. A later run removes the folder and may name or end the processes"]
    done --> q3{"Is one named as not ended?"}
    q3 -- "no" --> nothing["Nothing is left to do, and no run is recorded unless its commit already stood"]
    q3 -- "yes" --> act["The person reads why, and ends it by its id or leaves it"]
```
