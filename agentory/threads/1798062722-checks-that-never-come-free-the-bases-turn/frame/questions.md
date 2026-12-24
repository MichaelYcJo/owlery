# Questions for the planner: a work item whose checks never come gives its base's turn on

Judgments the issue left open that the tree or a probe answered:

- What ends the turn with no check listed, and where GitHub fails for one pull request: `frame/plan.md` *Alternatives considered*, the second row.
- What ends it where a check never ends: the same table, the third row.
- Whether a turn given up too early lets a stale head merge: `frame/grounding.md` F5.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | How long a running check may hold the other work items back | A check that never ends and a long one look the same on GitHub, so a length of time decides. The tree cannot say which wait the owner would rather bear, and no probe can either | a person | **Six hours**: no job on a GitHub-hosted runner runs longer, so an early end needs a wait for a runner or a check from elsewhere. **One hour**: a stuck check frees the others sooner, and a repository whose checks take over an hour runs extra gates and hosted runs | Six hours | open |
| Q2 | Whether the hand-over is seen on GitHub before the merge | The probes used a stand-in for `gh`. A run on GitHub needs a pull request in conflict on a connected repository, whose branch and base would be pushed, and no agent pushes | a person | **Stand on the documentation**: GitHub states that no `pull_request` workflow runs in conflict, and the daemon cases hold the rest. **Run it first**: the owner opens such a pull request on a repository for trials and reads that the chain starts | Stand on the documentation | open |
