# User flow: 1798642573-the-window-draws-the-path-of-each-work-item

```mermaid
flowchart TD
    where{"Where do you look at a work item?"}
    preview["In the inbox, in the history or among the archived work items. The preview shows the same path under the approval line, and you cannot press its nodes there"]
    whole["You point at a node and read it as a whole sentence"]
    view["In its view. The path stands under the four places of the approval line"]
    reads{"What do its committed records give?"}
    none["No record yet, and the work has not ended: no path stands, and the four places say how far it came"]
    gone["The records cannot be read, or the work ended and left none: a sentence stands in place of the path and says so"]
    part["Some records did not read: the path stands, and a line under it says how many. Point at it for their names"]
    long{"Are there more than 12 steps?"}
    every["Every step stands, and those whose order is not known as one group you can press"]
    short["Phases and reviews that follow each other stand together, such as #quot;Phases 1–4#quot;"]
    all["You press #quot;Show every step#quot;, and #quot;Show fewer steps#quot; takes you back"]
    group["You press one group, and its steps stand under it until you press it again"]
    step["You press a step"]
    line{"Has the step a line on the inspection sheet?"}
    sheet["The sheet comes in front at that line, with the step's record open"]
    top["The record opens at the top of the sheet, as for a question. #quot;Hide the record#quot; takes you back to the step"]
    ends{"What does the path end in now?"}
    step2["Its last step. Nothing happens now"]
    unread["#quot;Fixes not read yet#quot; or #quot;Inspection lapsed#quot;, beside whatever else happens now"]
    works["The stage at work, such as #quot;Building phase 2#quot;, also while it waits for the machine"]
    needs["#quot;Needs you#quot; with the question, or with what else waits for you"]
    act["You answer or do what it names. A press on the node opens GitHub only where the pull request waits for you"]
    waits["#quot;Waits for#quot; the work this one is built after"]
    known{"Does Owlery hold one work item for it?"}
    title["It stands there by its title. You press it, and its view opens"]
    number["The number of its issue stands there, and it is no button"]
    others["#quot;Usage limit#quot; with when the work goes on, or #quot;Waits for#quot; the rest of its request. It goes on by itself, or once the questions of its request are answered"]
    stopped["#quot;Stopped#quot; with where it stopped. You start the chain again with the button at the foot of the view, where one stands"]
    pull["The pull request, how often GitHub ran the same run of a workflow there, its checks, and what holds the merge"]
    github["You press one of them, and the pull request opens on GitHub"]
    merged["#quot;Merged#quot;"]
    archived["The work item is archived. Its path stands while its branch does, and of what happens now the pull request alone"]
    moves["The work goes on. What happens now changes with the work item's line, and the path is read again once the branch has a new commit"]

    where -->|"a list"| preview --> whole
    where -->|"you open it"| view --> reads
    preview -->|"you open it"| view
    reads -->|"none yet"| none --> moves
    reads -->|"none that can be read"| gone
    reads -->|"some"| part --> long
    reads -->|"all"| long
    long -->|"no"| every
    long -->|"yes"| short
    short --> all --> step
    short --> group --> step
    short --> step
    every --> step
    view --> whole
    step --> line
    line -->|"yes"| sheet
    line -->|"no"| top
    every --> ends
    short --> ends
    ends -->|"nothing"| step2
    ends -->|"a lapsed inspection, or fixes no review read"| unread --> moves
    ends -->|"an agent or a run of the tests"| works --> moves
    ends -->|"you"| needs --> act --> moves
    ends -->|"other work"| waits --> known
    known -->|"yes"| title --> moves
    known -->|"no, or more than one"| number --> moves
    ends -->|"time, or its request"| others --> moves
    ends -->|"a chain that stopped"| stopped --> moves
    ends -->|"a pull request"| pull --> github --> moves
    pull -->|"it merges"| merged -->|"you archive it"| archived
    moves --> reads
```
