# Questions for the planner: the daemon merges the base into open work items (#683)

The issue left these judgments open, and the tree, the tracker or a probe answered each. None is a row below.

- Which work items take the base, each open one or the one whose merge waits: `frame/plan.md` *Alternatives considered* rows 1 and 2, and `frame/design.md` *Grounding* G1.
- Whether several that wait are brought up together: rows 3 to 5 there, and H4 of `frame/design.md` *Data & interfaces*.
- How the daemon learns that git can make the merge before anything is written: rows 10 and 11 there, and G5.
- Who makes the merge commit, and that it is never a rebase: rows 6 to 9 there, and H3.
- Where the gate's run after the merge comes from: G3, which shows the chain's order already owes it only where its input changed.
- What happens where the daemon ends between the merge and the push: rows 12 and 13 there, and G8.
- What a merge git cannot make leaves: `frame/design.md` *Scope*, *Out, and why*, item 3, and A4.
- What a local base leaves: *Out, and why*, item 7, and G11.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | The run against GitHub itself, with two cleared pull requests into one branch | Phase 2's cases hold the merge of the base on a repository with a bare remote, real git and a stand-in for `gh`. The same run with no stand-in needs two work items of a repository on GitHub, each cleared, with its merge delegated and chosen in the window, and one merge into their base: the daemon then merges the base into the second's branch, pushes it, and merges its pull request once its checks pass. It pushes branches and merges pull requests on GitHub, which leaves the machine, so no agent of the run takes it, and neither the tree nor a probe of the framer's can stand in for GitHub's own answers to the pushed head. Does the work wait for that run? | a person | **Ship on the cases**: the work merges on phase 2's and phase 3's cases, and the run is taken at the first release whose merges a person delegates to a daemon of this build, which can be the owner's run of #1249, with what it showed written on that issue. **Run it before the merge**: the person runs the built app of this branch on a repository on GitHub with two handed-over work items before this work's pull request merges, which holds the pull request for that run. | Ship on the cases. | open |
