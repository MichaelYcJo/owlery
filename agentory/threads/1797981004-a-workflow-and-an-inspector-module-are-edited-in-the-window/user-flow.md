# User flow: a workflow and an inspector module are edited in the window

```mermaid
flowchart TD
    view["Open a work item's view"] --> way{"How is the file opened?"}
    way -->|"From the facts at the right"| fact["Press Open file beside Workflow or Inspector module"]
    way -->|"From the Files tab"| tree["Press the file in the tree"]
    fact --> head["The Files tab shows the text, and the head says what Owlery reads of it"]
    tree --> head
    head --> held{"Is something at work in the work item?"}
    held -->|"Yes"| readonly["The file is read-only and its menus are disabled until that ends"]
    readonly --> held
    held -->|"No"| reads{"Does Owlery read the text?"}
    reads -->|"No"| refused["The head says the refusal, and where the refusal points at a line of the text, that line is marked"]
    reads -->|"Yes"| read["The head names the skeleton and the inspector module, or the checks of a module"]
    refused --> change{"What next?"}
    read --> change
    change -->|"Type in the text"| reads
    change -->|"Choose a provider, a model or an inspector module in a menu"| written["The choice is written into the text"]
    written --> reads
    change -->|"Save"| who["Read in the head which work items a save changes"]
    who --> commits{"Does a save of this file commit?"}
    commits -->|"Yes"| message["Write a message and press Save"]
    commits -->|"No"| plain["Press Save, and no work item changes until the file is committed"]
    message --> runs{"Does this work item run the file?"}
    runs -->|"Yes"| next["The work item runs the new text at its next step"]
    runs -->|"No"| none["No work item changes now"]
    next --> others["Other work items read what their own branches hold until the commit reaches them"]
    none --> others
```
