# User flow: the settle starts when a release's work has merged (#239)

```mermaid
flowchart TD
    settings["The person opens a repository's menu, chooses Settings, ticks Settle a release once its work has merged, reads the sentence under it, and saves; against a daemon of an earlier build the box is not drawn"]
    release["The person opens a release of the repository with Open a release…"]
    read["The daemon reads the release's close at its start, after a merge of one of the release's work items, and at its interval: it fetches the tip of the release's branch and lists the pull requests into it"]
    on{"Is the repository's setting on?"}
    byhand["The release's row says the close's sentence, Waits for the settle of the release, naming the directories that stand on the branch, and the person settles the records by hand"]
    owed{"Has every work item of the release that is not archived merged, and does the tip hold a directory the close waits for?"}
    close["The close goes on as before this work: its own sentence, or the release's pull request into the default branch"]
    others{"Is a pull request open into the release's branch other than the settle's of this tip, a settle's of an earlier tip among them?"}
    othersays["The release's row says the close's sentence that names each pull request open into the branch"]
    isopen{"Is the settle's pull request of this tip, from the branch settle/v plus the version, a dash and the tip's first seven characters, open?"}
    removes{"Does the removal, read at the tip, remove a directory?"}
    keeps["The release's row names each directory the close waits for that the settle keeps, with the reasons it keeps it, and says to mend or remove them by hand; no branch is pushed"]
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
    later["While the release's pull request into the default branch waits for its merge, by the person or by Owlery, the daemon reads the settle again, so a work item that merged later into the release's branch gets a settle of the new tip"]

    settings --> release --> read --> on
    on -- "no" --> byhand
    on -- "yes" --> owed
    owed -- "no" --> close
    owed -- "yes" --> others
    others -- "yes" --> othersays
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
    settled --> close --> later --> read
```
