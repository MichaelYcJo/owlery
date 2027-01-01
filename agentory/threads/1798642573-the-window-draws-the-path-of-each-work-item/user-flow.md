# User flow: 1798642573-the-window-draws-the-path-of-each-work-item

```mermaid
flowchart TD
    where{"Where do you look at a work item?"}
    preview["In the inbox, in the history or among the archived work items. The preview shows the same path under the approval line, and you cannot press its nodes there"]
    whole["You point at a node and read it as a whole sentence. In the view and on the board a node the keyboard stands on shows it too. So do the counts at the end of a board's lane, which Tab reaches and the arrow keys pass by"]
    view["In its view. The path stands under the four places of the approval line"]
    pull{"Does the description Owlery wrote hold the path?"}
    folded["One line says how many phases and reviews the work took, how many problems the reviews found and how the last inspection ended"]
    drawing["You open the line and see the steps as a drawing. Past 60 steps, older ones stand together in groups"]
    source["You read the same steps as lines of text"]
    without["The description goes without the path"]
    before{"Did you look at it lately in this window?"}
    kept["The path stands at once as you left it, with the steps you opened. Where the branch moved since, Owlery reads it again"]
    late["The rest of the view stands first, and the path comes in with its answer. What you point at then stays under the pointer, where the column can scroll"]
    reads{"What do its committed records give?"}
    none["No record yet, and the work has not ended: no path stands, and the four places say how far it came"]
    gone["The records cannot be read, or the work ended and left none: a sentence stands in place of the path and says so"]
    older["Owlery's background process is of an earlier build and does not know the path: no path stands and no error"]
    part["Some records did not read: the path stands, and a line under it says how many. Point at it for their names"]
    long{"Are there more than 12 steps?"}
    every["Every step stands. Those of a part that merged before stand as one group you can press, and so do those whose order is not known"]
    short["The plan and the last steps stand, and older ones stand together in groups, such as #quot;Phases 1–4#quot;. A group says how many of its questions are open and how many of its runs of the tests failed"]
    all["You press #quot;Show every step#quot;, and #quot;Show fewer steps#quot; takes you back"]
    group["You press one group, and its steps stand under it until you press it again"]
    step["You press a step"]
    line{"Has the step a line on the inspection sheet?"}
    sheet["The sheet comes in front at that line, with the step's record open"]
    top["The record opens at the top of the sheet, as for a question. #quot;Hide the record#quot; takes you back to the step"]
    refused["The sheet comes in front and says why it cannot read the records"]
    text["You read the record's text, or its first part where it is very long, or why it cannot be read"]
    ends{"What does the path end in now?"}
    last["Its last step. Nothing stands after it"]
    unread["#quot;Fixes not read yet#quot; or #quot;Inspection lapsed#quot;, beside whatever else happens now"]
    works["The stage at work, such as #quot;Building phase 2#quot;, also while it waits for the machine"]
    needs["#quot;Needs you#quot; with the question, or with what else waits for you"]
    act["You answer or do what it names. A press on the node opens GitHub only where the pull request waits for you"]
    waits["#quot;Waits for#quot; the work this one is built after"]
    ring["#quot;Waits for#quot; a work item that waits for this one in turn, straight or through others, so none of them starts while they wait. A notification names them all once Owlery finds them so, unless you muted every one of them"]
    ends2["You change the plan of one of them so that it waits for none of the others, and commit it, or you press #quot;Start without…#quot; once one has come to its build. The ring ends at the next read"]
    known{"Do the lists hold one work item for it?"}
    title["It stands there by its title. You press it, and its view opens"]
    number["The number of its issue stands there, and it is no button"]
    others["#quot;Usage limit#quot; with when the work goes on, or #quot;Waits for#quot; the rest of its request. It goes on by itself, or once the questions of its request are answered"]
    stopped["#quot;Stopped#quot;, with the stage that failed, by you or at the usage limit where one of these stopped it. You start the chain again with the button at the foot of the view, where one stands"]
    request["The pull request, how often GitHub ran the same run of a workflow there, its checks, and what holds the merge"]
    github["You press one of them, and the pull request opens on GitHub"]
    merged["#quot;Merged#quot;"]
    archived["The work item is archived. Its path stands while its branch does, and of what happens now the pull request alone"]
    moves["The work goes on. What happens now changes with the work item's line, and the path is read again once the branch has a new commit. Until the answer comes its steps stand as they were, and you can press them"]

    board["You press #quot;Board#quot; in the sidebar. Owlery asks GitHub for the open milestones of the repositories the sidebar shows"]
    milestones{"Are there milestones to pick?"}
    nomilestone["The board says that none is open, that there is no repository yet, that the sidebar hides every one and where to show one again, or why GitHub's answer could not be read. It says that last one while a milestone is picked too"]
    pick["You pick one in the menu, and Owlery asks for its issues. It stays picked while the window is open and Owlery keeps its repository"]
    issues{"Could its issues be read?"}
    again["A sentence says why, with #quot;Read again#quot;. The release's work items stand, where Owlery opened the release"]
    lanes["One lane stands for each work item, by its issue's number, the archived ones too. It shows the path in the short form and ends in what happens now. You scroll it sideways, and the arrow keys move between lanes and along one"]
    noitem["An issue with no work item has a line that says so. You press its title, and the issue opens on GitHub"]
    lanepress["You press a title, a step, a group or the pull request of a work item that is not archived"]
    named{"What does the board hold of the work the plan names?"}
    waiting["An arrow leads from work that comes first to each open work item that waits for it. Whole, it is a build that begins once that work has merged. Broken, it is the order of two merges, which Owlery holds nothing back for. The lane that waits names the work by its title, or by its issue's number where it is archived or nobody started on it. The other lane says how many wait for it, in a colour of its own where its chain stopped or its pull request was closed"]
    unnamed["No arrow stands. The lane says #quot;Builds after#quot; with the number of the issue until its build begins or Owlery holds it, and then #quot;Waits for#quot; says what it is held for. Where the plan only has that work merge first, the lane says #quot;Waits for the merge of#quot; with the number, as long as an open work item of that issue is on the board and no arrow from one says so already"]
    inturn["The lane says so once, among what happens now: #quot;Waits for#quot; the other work, by its title or its issue's number, which waits for this one. It names beside it whatever else the work waits for. The arrows stand as for any build, so two lanes can have one each way. It says so too where no arrow stands, as where the other work has no one lane here"]
    pressed{"Does the wait name a work item by its title, or an issue by its number?"}
    issuepage["The issue opens on GitHub"]
    nowait["The plan gives no arrow and no words for it. Where Owlery still holds the build, the lane says #quot;Waits for#quot; all the same, with an arrow where the issue is closed, one lane stands for the work and Owlery knows of no merge"]
    unreadorder["No arrow stands. The lane counts the orders Owlery could not read"]
    putaway["You press a step or a group of an archived work item, which has no view. The step's record opens over the board, and a group opens with its steps and the record of the first. Its title is no button"]
    release["The last lane says whether the release's records are settled, how far its pull request and its tag are, and what its close waits for"]
    unopened["Where Owlery opened no release for the milestone, that lane says so and nothing more"]

    where -->|"a list"| preview --> whole
    where -->|"beside the other work of its milestone"| board --> milestones
    milestones -->|"no"| nomilestone
    milestones -->|"yes"| pick --> issues
    issues -->|"no"| again -->|"you press it"| issues
    issues -->|"yes"| lanes
    issues -->|"yes"| noitem
    issues -->|"yes"| release
    release -->|"Owlery opened none for it"| unopened
    lanes --> lanepress
    lanes --> whole
    lanes -->|"its plan names other work"| named
    named -->|"work that waits for this one in turn, where Owlery finds the two on a ring"| inturn
    named -->|"one lane, or an issue nobody started on"| waiting
    named -->|"several open work items of its issue, of which Owlery does not say which goes on, several archived ones with none open, work that goes to another branch, or no lane"| unnamed
    named -->|"it merged, its issue is closed on GitHub and Owlery finds the two on no ring, or an order of two merges names work that is archived"| nowait
    lanes -->|"its plan states an order of two merges in another form than the numbers of issues or #quot;this work#quot;, or both ways round"| unreadorder
    unreadorder --> whole
    lanes -->|"it is archived"| putaway --> text
    putaway -->|"you press its pull request instead"| github
    waiting -->|"you press it"| pressed
    pressed -->|"its title, and the view of that work item opens"| view
    pressed -->|"a number whose address the board knows, as it does for each issue of the milestone"| issuepage
    pressed -->|"any other number, and the view of the lane's own work item opens"| view
    inturn -->|"you press it"| pressed
    inturn --> ends2
    unnamed -->|"you press it"| pressed
    nowait -->|"you press that #quot;Waits for#quot;"| pressed
    lanepress -->|"a title or a group"| view
    lanepress -->|"a step, in the view"| line
    lanepress -->|"the pull request"| github
    release -->|"you press its pull request"| github
    where -->|"you open it"| view --> before
    preview -->|"you open it"| view
    where -->|"its pull request on GitHub, once the inspection cleared"| pull
    pull -->|"yes"| folded
    pull -->|"no, since it would be too long for GitHub or the records could not be read"| without
    folded -->|"GitHub draws it"| drawing
    folded -->|"no drawing is shown, as in a mail"| source
    before -->|"yes"| kept --> reads
    before -->|"no"| late --> reads
    reads -->|"none yet"| none --> moves
    reads -->|"none that can be read"| gone
    reads -->|"nothing, since an earlier build answers"| older
    reads -->|"some"| part --> long
    reads -->|"all"| long
    gone -->|"the read was refused, and you come back later"| reads
    long -->|"no"| every
    long -->|"yes"| short
    short --> all --> step
    short --> group --> step
    short --> step
    every --> group
    every --> step
    view --> whole
    step --> line
    line -->|"yes"| sheet --> text
    line -->|"no"| top --> text
    line -->|"the sheet has no records to show"| refused
    every --> ends
    short --> ends
    ends -->|"nothing of these"| last
    ends -->|"a lapsed inspection, or fixes not read yet"| unread --> moves
    ends -->|"an agent or a run of the tests"| works --> moves
    ends -->|"you"| needs --> act --> moves
    ends -->|"other work"| waits --> known
    ends -->|"work that waits for this one too"| ring --> known
    ring --> ends2 --> moves
    known -->|"yes"| title --> moves
    known -->|"no, or several and the daemon does not say which goes on"| number --> moves
    ends -->|"time, or its request"| others --> moves
    ends -->|"a chain that stopped"| stopped --> moves
    ends -->|"a pull request"| request --> github --> moves
    request -->|"it merges"| merged -->|"you archive it"| archived
    moves --> reads
    moves -->|"you archive it"| archived
```
