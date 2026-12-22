# User flow: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

```mermaid
flowchart TD
    round["A review round in Owlery's chain leaves should findings open"]
    weighed{"Is the fix of the finding small?"}
    fixed["The fix pass fixes the finding"]
    sent["Owlery closes the finding as deferred and leaves the person one step that files the follow-up issues"]
    reads["The work item's line shows 1 step for you, and its view lists the step under Steps for you with Mark taken"]
    opened["The inspector clears the work item and the pull request opens, with the step listed under Read before merging"]
    who{"Who merges the pull request?"}
    owlery{"Is a heavy decision unread, or any other step left?"}
    held["The view says that Owlery holds the merge until the person has read the heavy decisions and taken the steps, and that it does not wait for a step that files follow-up issues"]
    merges["Owlery merges the pull request once every other condition of its merge holds"]
    press["The person presses Merge in the work item's view"]
    line["The work item's line reads Merged and still shows 1 step for you"]
    files["The person files the follow-up issues on GitHub from the round's record"]
    taken["The person presses Mark taken in the work item's view"]
    done["The line shows no step"]

    round --> weighed
    weighed -->|"yes"| fixed --> opened
    weighed -->|"no, or it cannot be told"| sent --> reads --> opened
    opened --> who
    who -->|"Owlery, as the person chose"| owlery
    owlery -->|"yes"| held -->|"the person reads and takes them"| owlery
    owlery -->|"no"| merges --> line
    who -->|"the person"| press --> line
    line --> files --> taken --> done
```
