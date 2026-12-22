# User flow: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

```mermaid
flowchart TD
    end1["A check's command ends: it passed, it failed, or it was stopped at a request or at its time limit"] --> q1{"Is a process of the run still there?"}
    q1 -- "no" --> none["The record or the failure says nothing of processes"]
    q1 -- "the processes were not read" --> unread["The record or the failure says that they were not read, and why"]
    q1 -- "yes" --> q2{"Does the group of the command's shell, the environment or the descent show that the run started it?"}
    q2 -- "yes" --> q3{"Does a run that still runs need it: is it that run's own, or does that run stand on it?"}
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
    end1 -- "it failed while the machine was over its load, so it runs once more" --> q6{"Had earlier runs left processes?"}
    q6 -- "no, or the processes were not read" --> again["The sentence of the run again says so"]
    q6 -- "yes" --> q7{"Has its run ended, does its environment or its descent show that run, and does no run that still runs and not Owlery itself need it?"}
    q7 -- "yes" --> endsearlier["Owlery ends it before the second run asks for its turn"]
    q7 -- "no" --> counted["It keeps running, and is counted"]
    endsearlier --> again2["The person reads in the sentence of the run again how many ran, the ids of the five that used the most, and the id of each one Owlery ended or that did not end"]
    counted --> again2
    ends -- "the daemon closes or a signal ends a pane's gate meanwhile" --> cut["Owlery sends no further signal"]
    endsearlier -- "the daemon closes or a signal ends a pane's gate meanwhile" --> cut
    cut --> says["The person reads in the daemon's log, or on the error output of the pane's gate, what became of each"]
```
