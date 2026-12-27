# Changelog: the approval line reads a build and a frame from the work item's branch

Issue #590. The approval line in a work item's view and preview could show a build where there was none: once the branch had merged its base, the base's commits counted at the crafter's place. The framer's place could say "Framed" of a frame that nobody had committed.

**The crafter's place**

- **A merge of the base no longer counts as a build.** A new work item whose branch holds only its records and a merge of its base reads "Not started" there, or "Your session" where your own session builds it.
- **The number counts the branch's own commits that change something outside the records.** Commits of the base and merge commits are left out, so a number you have seen before can be lower now. Where a finished build has no commit to count, the place says "Built".
- **A build does not look finished while the crafter's plan has a phase left.** Where no stage of the crafter's runs, failed or waits, the words of the place's mark, which you see under the pointer, end in "not finished". This ends with the last phase, with the commit of the first review round, or once the pull request has merged.
- **"Not read" says that Owlery could not read whether a build stands.** Until now the place showed a number or "Not started" there. An archived work item reads "Not read" once Owlery's background part has started again, or "Built" where Owlery knows of a review round, a passed gate, a verdict or a merged pull request.

**The framer's place**

- **A frame that nobody has committed no longer reads "Framed".** It does once a commit of the branch holds it. An uncommitted edit or deletion of that file then changes nothing at the place.

**What still reads otherwise**

- The crafter's place can say "Not started" of finished work whose base took it by hand, where Owlery knows of no review round, passed gate, verdict or merged pull request. It does after a fast-forward, unless the commits name the work item in an `AICD-Routing` trailer, and after a squash or a rebase that the branch then merged back.
- Finished work that reads "Built" after a fast-forward between the branch and its base reads "Not started" once a commit of the records follows, whatever Owlery knows of it.
- Once the base branch is deleted, what the branch merged from it counts as the work item's own.
- A frame that nobody has committed still reads "Framed" on an archived work item. On any other it does until Owlery has read the branch, and where git fails at that read.

**Until the running Owlery has restarted on this build, its older background part still counts the base's commits and still reads an uncommitted frame as "Framed".**
