# User flow: 1798364833-a-reversal-reads-applied-once-it-is

```mermaid
flowchart TD
    reverse["You press #quot;Reverse#quot; on a decision made without asking, heavy or not, and say why"]
    merged{"Has the work merged?"}
    waits["The row reads #quot;Reversed#quot; and says that no fix pass has answered it yet, or on a route with no review that none answers it and how to get one. A merge you gave Owlery waits"]
    commit{"Does git take the commit of your reversal?"}
    refused["The view says why your words are not committed. Where you gave Owlery the merge, the line stands under #quot;Needs you#quot;, and one notification says that a commit the merge waits for was refused"]
    mended["You put right what refused the commit, and Owlery tries it again by itself"]
    cleared{"Had an inspection cleared the work?"}
    lapsed["The inspection reads as lapsed, and you press #quot;New inspection#quot;"]
    goes["The chain goes on, or you start it again where it stopped"]
    review{"Does the work item's route have a review?"}
    ran{"Has a review round run?"}
    first["The first review round runs"]
    pass["A fix pass gets your reversal"]
    says{"What does the pass say of your reversal?"}
    ruled["That question is ruled on first, and the next pass gets your reversal"]
    applied["The row reads #quot;Applied in#quot; with the commit the pass named"]
    returned["The row reads #quot;Reversed, and not carried out#quot; with why, and offers #quot;Reverse#quot;. A step for you stands under #quot;Steps for you#quot;"]
    told["In a pane, the session tells you what became of your reversal and why"]
    step{"What do you do about it?"}
    again["You press #quot;Reverse#quot; on the decision and say it in other words. The step reads #quot;Taken#quot;"]
    mark["You press #quot;Mark taken#quot; on the step. The decision stays as it was made, and an inspection that stands cleared stays so"]
    left["The step stays. Once the inspection clears, a merge you gave Owlery waits for it: the line stands under #quot;Needs you#quot;, and one notification says that a step left for you holds the merge"]
    given{"Did you give Owlery the merge?"}
    merges["Once the inspection is cleared and nothing else holds the merge, Owlery merges the pull request"]
    inspected["The chain goes on to an inspection with no fix pass, and the inspection clears"]
    persons{"Did you give Owlery the merge?"}
    held["The line stands under #quot;Needs you#quot;, and one notification says that no fix pass answered your reversal. The pull request in the view says why the merge waits and names two ways on"]
    way{"Which way do you take?"}
    route["You choose a route with a review and an inspection with #quot;Route…#quot;, and leave the merge with Owlery. Owlery commits the change"]
    byhand["You merge the pull request yourself, which waits for no reversal and no step"]
    record{"What does the commit that merged hold?"}
    nothing["Nothing more is asked of you"]
    settle["#quot;Settle the records…#quot; keeps the work item's records. Its row gives your words, and why where the pass did not carry them out"]
    ends{"Which press do you take there?"}
    gone["The row is gone, and once no other row keeps the records, #quot;Settle#quot; removes them"]
    same{"Does the commit that merged hold these words with no fix pass's answer?"}
    late["The row says that the commit that merged does not hold this reversal, or that Owlery cannot tell, and offers #quot;Carry to an issue…#quot;"]
    issue["You press it. The issue holds your words, and the record says that the decision went to it"]

    reverse --> merged
    merged -->|"no"| waits --> commit
    commit -->|"no"| refused --> mended --> commit
    commit -->|"yes"| cleared
    cleared -->|"yes"| lapsed --> review
    cleared -->|"no"| goes --> review
    review -->|"yes"| ran
    ran -->|"no"| first --> pass
    ran -->|"yes"| pass --> says
    says -->|"nothing yet, since it asks a question first"| ruled --> pass
    says -->|"the branch holds all of it"| applied --> given
    says -->|"it is not carried out, or in part, or nothing"| returned --> step
    returned -->|"in a pane"| told --> step
    step -->|"say it again"| again --> merged
    step -->|"let it be"| mark --> given
    step -->|"nothing yet"| left
    left -->|"you answer the step"| step
    left -->|"you merge it yourself"| byhand
    given -->|"yes"| merges
    given -->|"no"| byhand
    review -->|"no, and it has no inspection either"| byhand
    review -->|"no, an inspection alone"| inspected --> persons
    persons -->|"yes"| held --> way
    persons -->|"no"| byhand
    way -->|"another route"| route --> lapsed
    way -->|"your own merge"| byhand
    byhand --> record
    merges --> record
    record -->|"a reversal carried out, or a step you marked taken"| nothing
    record -->|"not your reversal, which the branch alone holds"| late
    record -->|"a reversal no pass answered, or one not carried out whose step is left"| settle --> ends
    ends -->|"#quot;Mark taken#quot;, on one not carried out"| gone
    ends -->|"#quot;Carry to an issue…#quot;"| issue
    settle -->|"you press #quot;Reverse#quot; in the view, on one not carried out"| again
    merged -->|"yes"| same
    same -->|"yes"| settle
    same -->|"no, or Owlery cannot tell"| late --> issue

    %% The nodes below read false: no run in the built app showed what the
    %% node says, whole, on the path of a reversal. The decisions carry no mark.
    %% false: waits
    %% false: refused
    %% false: mended
    %% false: lapsed
    %% false: goes
    %% false: first
    %% false: ruled
    %% false: mark
    %% false: left
    %% false: merges
    %% false: inspected
    %% false: held
    %% false: route
    %% false: byhand
    %% false: nothing
    %% false: gone
```
