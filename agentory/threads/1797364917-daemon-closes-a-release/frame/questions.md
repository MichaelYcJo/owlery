# Questions for the planner: the daemon closes a release: the release pull request into the default branch, its merge and the tag (#1107)

The judgments the issue left open that the tree answered, each with the row that holds its grounds:

- Which party of the daemon takes the settle: `frame/plan.md` *Alternatives considered* rows 2 to 6.
- Whether the close waits for #239's trigger or reads the release's own record: `frame/plan.md` *Alternatives considered* rows 7 and 8.
- Whether this pull request closes the issue (`#1107`) while the settle stays #239's: `frame/plan.md` *Alternatives considered* row 6. The orchestrator decides the issue's cut, as `docs/roadmap.md` *Releases and the tracker* gives it the cut.
- Whether the daemon opens the release's pull request where the person kept the merge: `frame/plan.md` *Alternatives considered* row 10.
- Whether the tag goes with the merge's answer: `frame/plan.md` *Alternatives considered* row 11.
- Which issues the release's pull request closes: `frame/design.md` G7, and `frame/plan.md` *Alternatives considered* rows 13 to 15.
- Whether an archived work item holds the close: `frame/plan.md` *Alternatives considered* row 16.
- Whether an answer kept under words that said Owlery closes no release grants the close's merge and tag: `frame/plan.md` *Alternatives considered* rows 29 to 31.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | The first real close of a release on GitHub | Does a release the daemon opened close on GitHub as `frame/design.md` A5, A7 and A8 say: its pull request merged into the default branch by a merge commit, the tag `v<version>` pushed on that commit, and the package workflow's draft then shown by #811? The merge and the tag leave the machine and cannot be taken back, so no party of the run makes them on this repository, and no stand-in shows GitHub's merge, its run at a pushed tag or the draft. | a person | **Run it with #1239**: the person opens a release from the built app (#1239), answers that Owlery merges and tags it, lets the close run, and reads the merge commit, the tag, the package run and the draft in the inbox. **Run it on a scratch repository**: the person runs the same on a repository of their own made for it, with a default branch, a release branch and a package workflow of its own. | The build holds the promises with daemon cases against a stand-in `gh` and a bare remote, and phase 2's read-only run against this repository; the release ships with this row open, quoted in the pull request's body. | open |
