# User flow: 1798364828-a-pull-request-says-what-moves-it

```mermaid
flowchart TD
    gave["The person gave Owlery the merge, and the pull request is open"] --> route{"Does the work item's route take an inspection?"}
    route -->|"no"| uninspected["Once nothing of the work item runs, the line stands under 'Needs you': the route takes no inspection, so the merge is yours"]
    uninspected --> github["The person merges on GitHub"]
    route -->|"yes, and the inspection is cleared"| step["A step left for the person holds the merge, and the line says so"]
    step --> take["The person does the step and presses 'Mark taken'. Owlery commits the mark"]
    take --> apart{"What does the branch hold that GitHub lacks?"}
    apart -->|"another commit, or GitHub holds one the branch lacks"| push["The line says that the pull request is not at the branch's commit, and the view asks for a push"]
    push --> pushed["The person pushes the branch, or brings GitHub's commit into it"]
    pushed --> goes
    apart -->|"marks of steps alone"| other{"Does anything else Owlery judges itself hold the merge?"}
    other -->|"another step"| step
    other -->|"a draft, a decision to read, a release that closes, a running chain"| names["The view names that hold, and says that Owlery pushes the marks once nothing holds the merge"]
    names -->|"it ends"| sends
    other -->|"no"| sends["Owlery pushes the marks and writes the inspection into the pull request's body"]
    sends -->|"it fails once"| again["The view says why, and that Owlery tries again by itself"]
    again -->|"a try at least five minutes later goes"| goes
    again -->|"it fails again"| calls["The line stands under 'Needs you', and one notification says so. Owlery goes on trying"]
    calls -->|"the person puts it right, and a later try goes"| goes
    calls -->|"the person pushes the branch"| goes
    sends -->|"it goes"| goes["GitHub's checks run at the new commit"]
    goes -->|"they pass, and nothing else holds the merge"| merged["Owlery merges the pull request"]
```

```mermaid
flowchart TD
    view["The person reads the pull request section of a work item whose route takes no inspection"] --> state{"What stands on the branch?"}
    state -->|"a hotfix branch, or a cleared inspection at its head"| press["The section offers 'Open pull request', as on any route"]
    state -->|"'Direct, no records', nothing built"| nothing["It says that no inspection comes, that Owlery opens no pull request, and that nothing is built yet"]
    nothing --> state
    state -->|"'Direct, no records', built"| byhand["It says that the pane's agent or the person opens the pull request with gh or on GitHub"]
    state -->|"'Review only', or judged direct by the orchestrator"| kept["It says that a pull request opened by hand fails the check inspection, and that 'Route…' gives a route that takes one"]
    kept -->|"'Route…'"| inspected["The work item takes a route with an inspection"]
    kept -->|"by hand"| opened
    byhand --> opened["Owlery shows the open pull request, where its branch has the same name in this repository. 'Merge' is off, and says to merge on GitHub"]
    opened -->|"it closes unmerged"| closed["The section keeps its rows, and says that it is reopened, or another opened, in the same way"]
```
