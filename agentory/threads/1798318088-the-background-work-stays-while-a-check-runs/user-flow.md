# User flow: 1798318088-the-background-work-stays-while-a-check-runs

```mermaid
flowchart TD
    quit["You quit Owlery. No agent works any more"]
    left{"What still goes on?"}
    none["Nothing Owlery knows of. After a minute the background process looks once more at each pull request it follows, for a push you made just before"]
    check["A check runs on a pull request Owlery follows, also beside one that failed. The background process stays"]
    build["A build waits for other work. The background process stays"]
    act["Something you pressed, or a change Owlery makes, is under way. The background process stays"]
    merge["A merge you gave Owlery waits for something that comes without you. The background process stays"]
    release["A release whose merge you gave Owlery closes, and all of its work has merged. The background process stays"]
    person["The merge or the release waits for you now, and Owlery shows why when you open it"]
    over["The background process ends"]
    failed["The check fails, and a notification says so"]
    passed["The last check passes. A notification can say that the work has finished"]
    made["Owlery makes the merge"]
    closed["Owlery closes the release: its settle, its pull requests, its merge and its tag"]
    starts["The other work merges, and the build starts"]
    done["It is finished, or it failed at its own limit"]
    ends["A minute after nothing goes on any more, the background process looks once more in the same way, and ends where it finds nothing"]
    limit["Six hours pass. The background process looks once more, again each minute where GitHub does not answer, six times at most, and ends"]
    waits{"Does a merge or a release still wait?"}
    told["A notification for each says that Owlery stopped waiting for it, and that it goes on once Owlery is open, or, of a release that waits for a pull request Owlery does not merge, that it waits for that one. More than three become one notification that says how many merges and releases Owlery stopped waiting for. None comes for a muted work item, or where notifications are off"]
    untold["No notification says that a check, a build or something under way was left"]
    click["You click the notification. Owlery opens at the work item, or at the dialog Open a release"]
    completely["You choose Quit Owlery Completely… in place of a plain Quit, and confirm. What Owlery was in the middle of can be stopped before it is done, and the background process ends"]
    open["You open Owlery again"]
    version{"Did you update Owlery, and is the older background process still there?"}
    same["The window shows what became of the work, and what still waits goes on"]
    middle{"Does an agent, a chain or a change work in it?"}
    replaced["It is replaced with no question, and the new one follows what it waited for"]
    kept["It goes on. The status line says that it is from another build and names Restart Daemon…"]
    later["You open Owlery once that has finished"]

    quit --> left
    completely --> open
    left -- "nothing" --> none
    left -- "a check" --> check
    left -- "a build that waits" --> build
    left -- "something under way" --> act
    left -- "a merge you gave Owlery" --> merge
    left -- "a release Owlery closes" --> release
    none -- "a check of that push runs" --> check
    none -- "nothing, or GitHub does not answer" --> over
    check -- "it fails" --> failed
    check -- "it passes" --> passed
    build -- "the other work merges" --> starts
    act --> done
    failed --> ends
    passed --> ends
    starts -- "its chain ends" --> ends
    done --> ends
    merge -- "nothing is in its way any more" --> made
    release -- "each of its checks passes" --> closed
    closed -- "a merge you gave Owlery waited for the release" --> merge
    merge -- "a check fails, a review asks for changes, or the like" --> person
    release -- "it stops for you" --> person
    made --> ends
    closed --> ends
    person --> ends
    merge -- "it still waits" --> limit
    release -- "it still waits" --> limit
    check -- "it still runs" --> limit
    build -- "it still waits" --> limit
    act -- "it has no end" --> limit
    over --> open
    ends -- "a check of a push runs" --> check
    ends -- "nothing, or GitHub does not answer" --> open
    limit --> waits
    waits -- "yes" --> told
    waits -- "no" --> untold
    told --> click
    click --> version
    told -- "you do not click it" --> open
    untold --> open
    check -- "you open Owlery meanwhile" --> open
    build -- "you open Owlery meanwhile" --> open
    act -- "you open Owlery meanwhile" --> open
    merge -- "you open Owlery meanwhile" --> open
    release -- "you open Owlery meanwhile" --> open
    open --> version
    version -- "no" --> same
    version -- "yes" --> middle
    middle -- "no" --> replaced
    middle -- "yes" --> kept
    replaced --> same
    kept --> later
    later --> replaced
```
