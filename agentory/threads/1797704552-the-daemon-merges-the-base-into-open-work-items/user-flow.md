# User flow: the daemon merges the base into open work items

```mermaid
flowchart TD
    merged["A pull request merges into the release branch, and another work item's pull request into it now lacks the base's tip"]
    keeps{"Who keeps that work item's merge, by its routing?"}
    yours["Owlery merges nothing into the branch: the person merges the base by hand and pushes, as before"]
    tip["The pull request says its head lacks commits of the base, and Owlery merges once the head holds them"]
    local{"Is the base a branch of this clone?"}
    localSays["The pull request says the base is a local branch Owlery does not move, and the merge is the person's"]
    fetch{"Does the fetch of the base succeed?"}
    fetchSays["The pull request says the fetch failed and why; the next read of the watch fetches again"]
    test{"Can git merge the fetched base into the head alone?"}
    conflict["The pull request names the base and each path in conflict, and says the merge is the person's"]
    resolve["The person resolves the merge by hand and pushes"]
    untested["The pull request says Owlery could not test the merge and why, and merged nothing"]
    ahead{"Does another work item of the base hold its turn?"}
    waits["The pull request names the work item ahead, which was made first; this one waits"]
    freed["The work item ahead merges, closes, stops, fails a check, loses its cleared inspection, reads its checks passed with no merge, or is archived"]
    tried{"Did a merge at this head and this base commit already fail?"}
    again["The pull request keeps the tip's sentence until the head or the base moves, the person starts the chain, or the daemon starts again"]
    pane{"Does a pane of the work item run a stage?"}
    paneSays["The pull request says a pane runs a stage, so Owlery merges nothing until the stage ends"]
    run["The work item's chain starts and merges the base into the branch in one commit of its own"]
    gate{"Did the merge bring a path of the broad gate's input?"}
    broad["The broad gate runs at the merged head"]
    handsOver{"Does the chain hand the failure to a crafter's fix pass? Only where the route takes review rounds, the gate's command started and exited by itself with a failing code, with no request, time limit, daemon close or signal ending it, and then either the check's open failure record still holds at the head, at the ceiling of rounds too, or the last round is under the ceiling and no earlier failure of the check repeats its cases, was rejected or no longer holds"}
    fixPass["A crafter's fix pass answers the failure and a review round reads the fix; the chain keeps running, and the watch reads no pull request of a running chain, so the work item keeps its turn of the base while the chain runs the steps its order owes at the fixed head, the gate among them"]
    gateFails["The chain stops with the gate's sentence on the work item's line, and the next work item of the base takes its turn; the merged head stays unpushed, so the pull request says its head is not the branch's head and Owlery does not merge it"]
    push["The pull request stage pushes the merged head, and GitHub runs the checks"]
    checks{"Do the head's checks pass?"}
    checkFails["The pull request shows the failed check, and the next work item of the base takes its turn"]
    baseAgain{"Does the base still stand at the commit the watch read, read again right before the merge?"}
    merge["Owlery merges the pull request into the base, and the next work item that waits is brought up"]

    merged --> keeps
    keeps -- "the person" --> yours
    keeps -- "Owlery" --> tip
    tip --> local
    local -- "yes" --> localSays
    local -- "no, a remote's branch" --> fetch
    fetch -- "no" --> fetchSays
    fetchSays --> fetch
    fetch -- "yes" --> test
    test -- "no, a conflict" --> conflict
    conflict --> resolve
    resolve --> checks
    test -- "git gave no answer" --> untested
    test -- "yes" --> ahead
    ahead -- "yes" --> waits
    waits --> freed
    freed --> ahead
    ahead -- "no" --> tried
    tried -- "yes" --> again
    again --> local
    tried -- "no" --> pane
    pane -- "yes" --> paneSays
    paneSays --> local
    pane -- "no" --> run
    run --> gate
    gate -- "yes" --> broad
    broad -- "fails" --> handsOver
    handsOver -- "yes" --> fixPass
    fixPass --> broad
    handsOver -- "no" --> gateFails
    broad -- "passes" --> push
    gate -- "no" --> push
    push --> checks
    checks -- "a check fails" --> checkFails
    checks -- "they pass" --> baseAgain
    baseAgain -- "no, it moved" --> tip
    baseAgain -- "yes" --> merge
```
