# User flow: the inbox names a case that the broad gates of several branches failed on this machine (#1587)

```mermaid
flowchart TD
    gate["A work item's broad gate fails on its branch, and the suite keeps the failed run's record in the repository's shared git folder"]
    read["The daemon reads the records when a window connects, at the refresh, when a repository is added, and after each record written while a window is connected"]
    counts{"Did the broad gates of two branches or more fail the same case, or fail outside every case of the same file?"}
    none["The inbox shows no row for it"]
    narrowed{"Is a state chosen in the filter, or a word typed in the search?"}
    hidden["The inbox shows no group Failing on this machine"]
    group["The inbox shows the group Failing on this machine, with its count, after the groups of the states and before Draft releases"]
    row["Each row names the case, or Outside a case, its file, its repository, the age of its newest failure, Failed in the broad gates of N branches: with each branch, and the first line of its newest message"]
    press{"Does the person press Copy issue?"}
    copied["The clipboard holds a title and a body: the case and its file, each branch with its commit and the start of its newest failed run, the first line of the newest message, and that Owlery did not read what makes the case fail"]
    status["The status line: An issue for the case is on the clipboard."]
    paste["The person pastes the issue where they file issues; Owlery files none"]
    stays["The row stays while the kept records name the case"]
    aged["When the suite keeps a later failed run, it removes each record written more than 14 days before; once too few of the case's records stand, the case leaves the group at the daemon's next read"]

    gate --> read --> counts
    counts -- "no" --> none
    counts -- "yes" --> narrowed
    narrowed -- "yes" --> hidden
    narrowed -- "no" --> group --> row --> press
    press -- "yes" --> copied --> status --> paste
    press -- "no" --> stays
    paste --> stays --> aged
```
