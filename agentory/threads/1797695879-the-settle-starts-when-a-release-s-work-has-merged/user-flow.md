# User flow: the settle starts when a release's work has merged (#239)

```mermaid
flowchart TD
    settings["The person opens a repository's menu, chooses Settings, ticks Settle a release once its work has merged, reads the sentence under it, and saves; against a daemon of an earlier build the box is not drawn"]
    release["The person opens a release of the repository with Open a release…"]
    read["The daemon reads the release's close at its start, after a merge of one of the release's work items, and at its interval: it fetches the tip of the release's branch and lists the pull requests into it, save in the read before the person's merge with the setting off, which reads neither. While the release reads open the read is the close's own; once the release's pull request into the default branch is open, it is the read before Owlery's merge of that pull request, or the read before the person's merge where the person keeps the merge"]
    on{"Is the repository's setting on?"}
    owed{"Is a work item of the release left that is not archived, has each such work item merged, and does the tip hold a directory the close waits for?"}
    others{"Is a pull request open into the release's branch other than the settle's of this tip, a settle's of an earlier tip among them?"}
    isopen{"Is the settle's pull request of this tip, from the branch settle/v plus the version, a dash and the tip's first seven characters, open?"}
    removes{"Does the removal, read at the tip, remove a directory?"}
    keeps["The release's row names each directory the close waits for that the settle keeps, with the reasons it keeps it, and says to mend or remove them by hand; before the person's merge it says to do so before that merge and then says that the release's pull request waits for the person's merge. No branch is pushed"]
    state{"Does a settle's pull request of this tip stand?"}
    push["The daemon makes the settle's commit from git's objects and pushes it as the settle's branch, never by force, or takes a branch that already holds the settle of the tip; no checkout of the person's changes"]
    other["The row says a branch of that name holds another commit, that Owlery pushed nothing over it, and to remove the branch or settle the records by hand"]
    open["The daemon opens the pull request chore: settle the records of release, with the version, into the release's branch, or takes the one another daemon opened"]
    failed["The row says Owlery could not start the settle, with the words of the push, the gh call or the git that failed, and that it tries again at the next read"]
    waits["The release's row says Owlery opened the settle's pull request to settle the release and that it waits for the person's merge into the release's branch"]
    review["The person reads the pull request on GitHub: why the settle started, each directory it removes, each it keeps with the rows that keep it, and that it writes no rule change"]
    merge{"Does the person merge the settle's pull request?"}
    closed["The row says the settle's pull request was closed without a merge, so the settle stopped for this tip: reopen it, or settle the records by hand"]
    settled["The merge moves the tip, which the next read fetches and reads settled"]
    work{"Is a work item of the release left that is not archived, and has each such work item merged?"}
    nothing["The release's row says no work item of the release is left that is not archived, so there is nothing to close"]
    workleft["The release's row says Waits for the work to merge, naming each work item that has not merged and what holds it: no pull request, an open one, or one closed without a merge"]
    openinto{"Is a pull request open into the release's branch?"}
    opensays["The release's row says Waits for the pull requests open into the release's branch to merge or close, naming each"]
    unsettled{"Does the tip hold a directory the close waits for the settle to remove?"}
    byhand["The release's row says Waits for the settle of the release, naming the directories that stand on the branch, and with the setting off the person settles the records by hand"]
    goes["The close goes on as before this work: in its own read the daemon opens the release's pull request into the default branch, or takes the one that stands, and the release reads closing; before Owlery's merge, Owlery merges that pull request where the merge's other conditions hold"]
    person["The release's row says the release's pull request waits for the person's merge into the default branch, then for the release's tag on its merge commit, and names no pull request open into the release's branch"]
    later["While the release's pull request into the default branch waits for its merge, by the person or by Owlery, the daemon reads the release again, and with the setting on it reads the settle again, so a work item that merged later into the release's branch gets a settle of the new tip"]

    settings --> release --> read --> on
    on -- "no, in the close's own read or before Owlery's merge" --> work
    on -- "no, before the person's merge" --> person
    on -- "yes" --> owed
    owed -- "no, in the close's own read or before Owlery's merge" --> work
    owed -- "no, before the person's merge" --> person
    owed -- "yes" --> others
    others -- "yes, in the close's own read or before Owlery's merge" --> opensays
    others -- "yes, before the person's merge" --> person
    others -- "no" --> isopen
    isopen -- "yes" --> waits
    isopen -- "no" --> removes
    removes -- "no" --> keeps
    removes -- "yes" --> state
    state -- "closed without a merge" --> closed
    state -- "merged" --> settled
    state -- "none" --> push
    push -- "the branch holds another commit" --> other
    push -- "pushed or taken" --> open --> waits
    push -- "a call failed" --> failed
    open -- "a call failed" --> failed
    failed -- "the next read" --> read
    waits --> review --> merge
    merge -- "yes" --> settled
    merge -- "closed without a merge" --> closed
    settled -- "the next read" --> read
    work -- "none is left" --> nothing
    work -- "one has not merged" --> workleft
    work -- "each has merged" --> openinto
    openinto -- "yes" --> opensays
    openinto -- "no" --> unsettled
    unsettled -- "yes" --> byhand
    unsettled -- "no" --> goes
    goes --> later
    person --> later
    later --> read
```
