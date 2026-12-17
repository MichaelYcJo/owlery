# Questions for the planner: #1373, a base change to `agentory/config.json` fails a pull request's records and inspection

The ticket left these open, and the tree answered them:

- Where the refusal comes from, this repository's check or the plugin's: `frame/design.md` G1 to G4.
- Whether a change of the base lapses the branch's gate run: `frame/plan.md` *Alternatives considered*, the `chosen` row of the checkout of H1, with `frame/design.md` G6 and G7.
- Whether the daemon's pull request stage merges the base before it opens or updates a pull request: `frame/plan.md` *Alternatives considered*, the second row, and `frame/design.md` *Scope*, Out.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | The `records` job's result on a pull request from a fork | With H1, the job checks out the commit a fork's pull request names as its head. Does GitHub's runner fetch that commit, so the check runs as it does today, or does the job now fail at its checkout? GitHub posts no `inspection` check on a fork's pull request either way (`README.md` *The inspection check on GitHub*). The tree cannot show it, and no probe of the run can: only a pull request from a fork, opened by another account on GitHub, starts such a run, and no party of the run holds another account. | a person | **As framed**: the job checks out the event's head on every pull request, and a fork's pull request keeps no `inspection` check, as `README.md` states. Where the job fails at the checkout, the fork's pull request also shows a failed `records`, which a required `inspection` already holds. **Refs of the pull request**: the checkout names `refs/pull/<number>/head`, which the base repository holds for a fork too, and the job may then judge a commit pushed after the event, one the check does not post on. | As framed | open |
