# User flow: a question asked before the work starts, and where you answer it

```mermaid
flowchart TD
    picked["You make a work item on a branch you picked, and name no issue"] --> holds{"Do the records on that branch hold an open question asked before the work starts?"}
    holds -->|"No"| none["Owlery asks you no question before the work starts. The route stands as it was chosen or judged, and what the frame would ask stands in its table with its defaults"]
    holds -->|"Yes"| own["Owlery gives the work item a request of its own"]
    pane["A session in a pane writes such a question into the records of a work item made from no issue"] --> own
    issues["You hand over one issue or several, and the work items from them make one request"] --> framed["Each of those work items has its questions, or has none to ask"]
    framed --> asks{"Does one of them ask you something?"}
    asks -->|"No"| starts["The work goes on"]
    asks -->|"Yes"| view["The work item's view says 'Waiting for your answers' and offers 'Answer the questions'"]
    own --> view
    view --> screen["The question screen lists the request, headed by when its last question was asked, as 'Asked 12 min ago'"]
    sidebar["You press 'Questions' in the sidebar"] --> screen
    screen --> choose{"Does the default of each question suit you?"}
    choose -->|"Yes"| send["You send the answers"]
    choose -->|"No"| other["You choose another option, or type an answer where the question takes one"]
    other --> send
    send --> recorded["Owlery writes your answers into the records, and an answer about the route changes the route"]
    recorded --> resumed["The work that waited for your answers goes on by them"]
```
