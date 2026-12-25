# Questions for the planner: a later release merges from the integration branch

What the issue left open and the tree answered:

- Which condition replaces "the head holds the default branch's tip": `frame/plan.md` *Alternatives considered*, its first row.
- Whether GitHub's `behind_by` counts as git does: `frame/grounding.md` *Facts*, "GitHub's comparison, the issue's question".
- Whether a hotfix written again on the release's branch should go on: `frame/grounding.md` *Alternatives dropped*, its first row.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | who merges a second release on GitHub itself | Who takes the run in which Owlery merges a second release's pull request on GitHub, with no stand-in for `gh`? It writes two releases, their pull requests and their tags in a repository on GitHub under a person's login, so no agent of the run takes it. The issue's *Done when* asks for the case on a bare remote and not for this run. | a person | **The owner's run, under #1239**: the owner's walk of a release in the built app, which already holds a second release on `release/next`, also answers that Owlery merges and tags it; nothing waits for it. **A scratch repository in this run**: the owner names a repository the orchestrator may write to, and the pull request waits for that run | **The owner's run, under #1239** | open |
