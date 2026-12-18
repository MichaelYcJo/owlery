# Questions for the planner: a stranger's fork pull request taken for the work item's (#1510)

The ticket left these open, and the tree, a probe or a document answered each:

- Whether `gh pr create --head <name>` opens the work item's pull request where a fork's pull request of that name is open: `frame/design.md` G2.
- Which fork's pull request the sending still takes as the work item's: `frame/plan.md` *Alternatives considered*, the row of the pull request the work item follows.
- Whether a person's own fork is told from a stranger's: `frame/plan.md` *Alternatives considered*, the row of the head repository's owner.
- Which branch the push goes to: `frame/design.md` *Scope* *Out* item 1, and G4.
- Where the case of *Done when* stands: `frame/plan.md` *Alternatives considered*, the rows of its file.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | A fork in another account for the run on the real path | The run on the real path of *Done when*'s first item (`frame/plan.md` *Phases* row 1) needs an open pull request from a fork of the repository in another account or organization, whose branch bears the probe work item's branch name. The run's own account cannot fork its own repository, and the repository had no fork on 2026-12-18 (`frame/design.md` G11). Making a public fork under another account is an act that leaves the machine, which the run leaves for the person. Will the person make that fork and its draft pull request, so the orchestrator takes the run? | a person | **The person makes the fork**: the person forks the repository into an account or organization they hold, pushes a branch of the name the orchestrator gives, and opens a draft pull request from it into the repository. The orchestrator then takes the run as the *Verified by* cell states, and the person deletes the fork after it. **The case alone**: no run on the real path. The case of *Done when*, whose stand-in for `gh` lists the fork's pull request as GitHub lists one (`frame/design.md` G2), holds the promise, and the run's row of `gaps.md` stays open for the person. | **The case alone** | open |
