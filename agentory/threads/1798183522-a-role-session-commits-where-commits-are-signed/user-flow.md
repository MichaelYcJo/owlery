# User flow: a work item you hand to Owlery where your git signs commits

```mermaid
flowchart TD
    hands["You hand a work item to Owlery, in a repository where your git settings sign every commit"] --> stage["A stage of the chain works. Its agent commits, and git signs none of those commits"]
    stage --> first{"Does the work item's record tell of the unsigned commits already?"}
    records{"Does your git sign Owlery's own commit of the stage's record?"}
    records -->|"No, since it cannot reach your key"| stops["The chain stops, and the line says git's words"]
    stops --> mends["You make the key reachable and start the chain again"]
    mends --> records
    records -->|"Yes"| goesOn["The chain goes on to the review, the inspection and the pull request"]
    first -->|"No"| told["Owlery adds one heavy decision to the work item: the commits of the chain's agents are not signed, Owlery's own are, and reversing the decision signs none"]
    first -->|"Yes"| goes["Nothing is added"]
    told --> records
    goes --> records
    goesOn --> gave{"Did you give Owlery the merge?"}
    gave -->|"Yes"| looked{"Have you looked at the work item since the decision came?"}
    looked -->|"No"| waits["The merge waits. You open the work item and read the decision with its grounds"]
    waits --> rule
    looked -->|"Yes"| rule{"Does a rule of the base require signed commits?"}
    gave -->|"No, you merge it yourself"| rule
    rule -->|"No"| merged["The pull request can merge, with both kinds of commit on its branch"]
    rule -->|"Yes"| refused["GitHub refuses the commits of the chain's agents there. You sign them yourself, which gives each a new id, or you change the rule"]
```
