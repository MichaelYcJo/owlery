# User flow: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

```mermaid
flowchart TD
    end1["A check's command ends: it passed, it failed, or it was stopped at a request or at its time limit"] --> q1{"Is a process of the run still there?"}
    q1 -- "no" --> none["The record or the failure says nothing of processes"]
    q1 -- "the processes were not read" --> unread["The record or the failure says that they were not read, and why"]
    q1 -- "yes" --> q2{"Does the group of the command's shell, the environment or the descent show that the run started it?"}
    q2 -- "yes" --> q3{"Does it belong to a run that still runs?"}
    q2 -- "no, as for an editor or a tail a person opened on the run's folder" --> kept["It keeps running"]
    q3 -- "yes" --> kept
    q3 -- "no" --> ends["Owlery ends it, and sends SIGKILL where it goes on after two seconds"]
    ends --> q4{"Did it end?"}
    q4 -- "by itself, before a signal" --> unnamed["It is not named"]
    q4 -- "yes" --> ended["Named with 'ended by Owlery' or 'ended by Owlery with SIGKILL'"]
    q4 -- "no" --> notended["Named with 'not ended:' and why"]
    kept --> notended
    ended --> read["The person reads each process in trail/gate.md for a run that passed, and in the failure's sentence for one that did not"]
    notended --> read
    read --> q5{"Is one named 'not ended'?"}
    q5 -- "no" --> done["Nothing is left to do"]
    q5 -- "yes" --> act["The person reads why, and ends it by its id or leaves it"]
```
