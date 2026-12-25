# User flow: what happens after you quit Owlery is notified, and a click opens it

```mermaid
flowchart TD
    start["You start Owlery"] --> asked{"Did macOS ever ask you whether Owlery may send notifications?"}
    asked -->|"No"| ask["macOS asks you, once"]
    asked -->|"Yes"| works["Agents, checks and merges go on"]
    ask --> works
    works --> leave{"How do you leave Owlery?"}
    leave -->|"You close its window"| hidden["The window is hidden, and tells you itself"]
    leave -->|"Quit Owlery Completely…"| ended["The background work ends too, and nothing is told"]
    leave -->|"You quit it"| kept{"Does an agent, an open pane or a chain still go on?"}
    kept -->|"No, or once the last of them ended"| over["The background work ends about a minute later, and nothing is told from then on. Checks and merges are read again, and a merge you gave Owlery goes on, once you open Owlery"]
    kept -->|"Yes"| goes["Its background work goes on"]
    goes --> happens["Something happens that needs you or that you wait for: an agent waits or finished, a check failed, GitHub did not make a merge you gave Owlery"]
    happens --> muted{"Is the work item muted?"}
    muted -->|"Yes"| silent["Nothing is told. The work item's line shows it once you open Owlery"]
    muted -->|"No"| gathers["Owlery waits 5 seconds for more, or until a minute after the last notifications"]
    gathers --> back{"Do you open Owlery before that?"}
    back -->|"Yes"| window["Its window tells you what was not told yet"]
    back -->|"No"| program["Owlery tells you without a window"]
    window --> allowed
    program --> allowed{"May Owlery send notifications?"}
    allowed -->|"No"| silent
    allowed -->|"Yes"| many{"How much happened?"}
    many -->|"Up to three things"| each["One notification for each, titled with the work item"]
    many -->|"More, in up to three work items"| grouped["One notification for each work item, with the first thing and how many more came"]
    many -->|"More, in more than three work items"| counted["One notification titled 'Owlery' that says how many things happened and in how many work items"]
    each --> click{"Do you click it?"}
    grouped --> click
    counted -->|"You click it"| front["Owlery opens or comes to the front"]
    click -->|"Yes"| opens["Owlery opens or comes to the front, at the work item, with the pane in front that the notification is about, or at the questions that wait for you"]
    click -->|"No, you open Owlery later"| later["Owlery does not tell it again. The work item's line shows it"]
```
