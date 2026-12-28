# User flow: 1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere

```mermaid
flowchart TD
    waits["A work item's build waits, since its plan names issues whose work has to be in the base first"]
    other{"Does something else of the work item wait for you, such as a question?"}
    ends{"Will something on this machine end the wait for each issue?"}
    asks["Its line stands under #quot;Needs you#quot; and says what else waits for you"]
    needs["Its line stands under #quot;Needs you#quot; and reads #quot;Build waits for#quot; and the issues' numbers"]
    works["Its line stands under #quot;Working#quot; and reads #quot;Build waits for#quot; and the issues' numbers"]
    view["You open the work item. Its view lists each issue with what holds it, and offers #quot;Start without…#quot; and #quot;Stop#quot;"]
    does{"What do you do?"}
    dialog["The dialog #quot;Start the build without this work?#quot; opens with each issue ticked"]
    start["You keep the issues to start without ticked, write #quot;Why#quot; and press #quot;Start#quot;"]
    taken{"Does Owlery take it?"}
    refused["The dialog stays open and says why not"]
    word["Owlery takes the issues out of the plan and records your reason"]
    left{"Does another issue still hold the build?"}
    stopped["The chain stops, its line stands under #quot;Needs you#quot;, and the end of the wait starts nothing"]
    stays["The build goes on waiting"]
    done["The last issue it waits for is finished: its work item here merged into the base, or the base holds a commit made elsewhere that closes the issue"]
    look["Owlery finds a merge of its own work item here at once, and the rest when it looks again: every five minutes while its background part runs, and as you open a window"]
    goes["The chain starts again by itself and goes on to the build, or stops under #quot;Needs you#quot; where git cannot merge the base into the branch alone"]

    waits --> other
    other -- "yes" --> asks
    other -- "no" --> ends
    ends -- "no: nothing here works on one of them, its work item stopped, their plans wait for each other, or only you can move that work on" --> needs
    ends -- "yes, also while the work item that goes on with it here waits for you on its own line" --> works
    asks --> view
    needs --> view
    works --> view
    view --> does
    does -- "press Start without…" --> dialog
    dialog --> start
    start --> taken
    taken -- "no" --> refused
    taken -- "yes" --> word
    word --> left
    left -- "yes" --> stays
    left -- "no" --> goes
    does -- "press Stop" --> stopped
    does -- "leave it" --> stays
    stays --> done
    done --> look
    look -- "nothing pressed" --> goes
```
