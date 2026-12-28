# User flow: 1798364830-a-question-for-the-person-is-not-dropped

```mermaid
flowchart TD
    ends["A role of the chain ends its stage, and its answer holds what looks like a block that asks a question or leaves a step"]
    quoted{"Does the answer only show it: in a comment, in a longer block around it, or as the empty form of a step, of a problem met or of a close?"}
    nothing["Nothing comes of it"]
    found{"Does Markdown show it as a block that Owlery takes from that role?"}
    reads{"Do its lines read?"}
    fails["The stage fails and its sentence names the line of the answer. In the daemon's chain you start the chain again, and in a pane the session hands the answer over again once the block is mended"]
    kind{"What does it hand over?"}
    where{"Where does the chain run?"}
    decided["The orchestrator decides it, and the decision stands in the work item's view"]
    pane{"The session hears it from a review round, a fix pass or the pass over your line comments. Can only you answer it?"}
    session["The session decides it from the code and the documents"]
    stops{"Does the run stop for questions, or can no default be taken?"}
    asked["The session asks you in the pane, and the chain waits for your answer"]
    default["The session goes on by the question's default and writes the question into the work item's frame/questions.md"]
    act["The step stands in the work item's view, and in a pane the session tells you of it"]
    take["You take the step"]
    told["A step in the work item's view names the role and the line of its answer, holds the lines and says why Owlery did not read them. In a pane the session tells you of it"]
    asks{"Do the lines ask something of you?"}
    answer["You act on them"]
    mark["You mark the step taken"]
    merge["The step holds a merge you gave Owlery no longer"]

    ends --> quoted
    quoted -- "yes" --> nothing
    quoted -- "no" --> found
    found -- "no" --> told
    found -- "yes" --> reads
    reads -- "no" --> fails
    reads -- "yes" --> kind
    kind -- "a question" --> where
    kind -- "a step" --> act
    where -- "in Owlery" --> decided
    where -- "in a pane" --> pane
    pane -- "no" --> session
    pane -- "yes" --> stops
    stops -- "yes" --> asked
    stops -- "no" --> default
    act --> take
    take --> mark
    told --> asks
    asks -- "yes" --> answer
    asks -- "no, it is an example" --> mark
    answer --> mark
    mark --> merge

    plan["A framer's plan names work the build waits for, in a list or another place Owlery does not read"]
    committed{"Is the plan committed?"}
    refused["Owlery commits no frame, and the chain stops with the line"]
    again["You start the chain again, and the next framer is told why"]
    stopped["The chain stops before its next build with the line"]
    correct["You correct the plan, commit it on the work item's branch and start the chain again"]
    waits["The build waits for that work"]

    plan --> committed
    committed -- "no" --> refused
    committed -- "yes" --> stopped
    refused --> again
    stopped --> correct
    correct --> waits
```
